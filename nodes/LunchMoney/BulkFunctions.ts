// Hand-written. Operations that send many input items in one request, and the
// conversions they share with the generated per-item operations.
import { NodeOperationError } from 'n8n-workflow';
import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	INodeExecutionData,
} from 'n8n-workflow';

import { lunchMoneyApiRequest } from './GenericFunctions';

export type NumericFields = Record<string, 'integer' | 'number'>;

export interface BulkOptions {
	method: IHttpRequestMethods;
	path: string;
	/** Most entries the API accepts in one request (spec maxItems). */
	batchSize: number;
}

export interface UpdateManyOptions extends BulkOptions {
	numericFields: NumericFields;
}

export interface CreateInBulkOptions extends UpdateManyOptions {
	/** Body properties sent once per request, as API name to display name. */
	requestFields: Record<string, string>;
}

interface Prepared<T> {
	item: number;
	value: T;
}

/**
 * Converts numeric text to a number for fields the spec types as numbers.
 * Anything else, including unsafe integers, is left as it is.
 */
export function coerceNumericFields(body: IDataObject, fields: NumericFields): void {
	for (const [name, type] of Object.entries(fields)) {
		const value = body[name];
		const pattern = type === 'integer' ? /^-?\d+$/ : /^-?\d+(\.\d+)?$/;
		if (typeof value !== 'string' || !pattern.test(value)) continue;
		const converted = Number(value);
		if (Math.abs(converted) <= Number.MAX_SAFE_INTEGER) body[name] = converted;
	}
}

// Strict on purpose: parseInt would read "12a" as 12 and act on the wrong transaction.
function parseId(value: unknown, what = 'Transaction ID must be a whole number'): number {
	const text = typeof value === 'string' ? value.trim() : '';
	const id = typeof value === 'number' ? value : /^\d+$/.test(text) ? Number(text) : NaN;
	if (!Number.isSafeInteger(id) || id < 0) {
		throw new Error(`${what}, got ${JSON.stringify(value) ?? 'nothing'}`);
	}
	return id;
}

// One ID, a comma-separated list, or an array from an expression. Repeats are kept.
export function parseIdList(value: unknown): number[] {
	let parts: unknown[];
	if (Array.isArray(value)) parts = value;
	else if (typeof value === 'string') parts = value.split(',').filter((part) => part.trim() !== '');
	else parts = [value];
	if (parts.length === 0 || parts[0] === undefined || parts[0] === '') {
		throw new Error('No Transaction ID given');
	}
	return parts.map((part) => parseId(part));
}

// A number, a comma-separated text, or an array from an expression. An empty
// array is kept: on update it clears the tags.
function parseTagIds(value: unknown, name: string): number[] {
	const what = `Tag IDs (${name}) must be whole numbers`;
	let parts: unknown[];
	if (Array.isArray(value)) parts = value;
	else if (typeof value === 'string') {
		parts = value.split(',').filter((part) => part.trim() !== '');
		if (parts.length === 0) throw new Error(`${what}, got ${JSON.stringify(value)}`);
	} else parts = [value];
	return parts.map((part) => parseId(part, what));
}

// Replaces the tag fields with ID lists, in place. Text that is not a list of IDs
// is an error, never an empty list.
export function parseTagFields(fields: IDataObject): void {
	for (const name of ['tag_ids', 'additional_tag_ids']) {
		const value = fields[name];
		// null is passed on as it is, and empty text is dropped as unset.
		if (value === undefined || value === null) continue;
		if (typeof value === 'string' && value.trim() === '') {
			delete fields[name];
			continue;
		}
		fields[name] = parseTagIds(value, name);
	}
}

function transactionFields(additionalFields: IDataObject): IDataObject {
	const fields: IDataObject = { ...additionalFields };
	if (fields.custom_metadata && typeof fields.custom_metadata === 'string') {
		try {
			fields.custom_metadata = JSON.parse(fields.custom_metadata);
		} catch {
			throw new Error('Invalid JSON in "Custom Metadata (JSON)"');
		}
	}
	parseTagFields(fields);
	for (const name of Object.keys(fields)) {
		if (fields[name] === '' || fields[name] === undefined) delete fields[name];
	}
	return fields;
}

function errorItem(message: string, item: number): INodeExecutionData {
	return { json: { error: message }, pairedItem: { item } };
}

// Orders outputs by the first input item they are paired with. The sort is
// stable, so several outputs of one input item keep their order.
function inInputOrder(results: INodeExecutionData[]): INodeExecutionData[] {
	const first = ({ pairedItem }: INodeExecutionData) =>
		([pairedItem].flat()[0] as { item: number }).item;
	return results.sort((a, b) => first(a) - first(b));
}

// Reads every input item before anything is sent, so that without Continue On
// Fail a bad item stops the node before the first request.
function prepareItems<T>(
	context: IExecuteFunctions,
	build: (item: number) => T,
): { ready: Array<Prepared<T>>; failed: Map<number, string> } {
	const ready: Array<Prepared<T>> = [];
	const failed = new Map<number, string>();
	const count = context.getInputData().length;
	for (let item = 0; item < count; item++) {
		try {
			ready.push({ item, value: build(item) });
		} catch (error) {
			const message = `Item ${item}: ${(error as Error).message}`;
			if (!context.continueOnFail()) {
				throw new NodeOperationError(context.getNode(), message, { itemIndex: item });
			}
			failed.set(item, message);
		}
	}
	return { ready, failed };
}

// Earlier batches stay applied, so a re-run would repeat them. The message of the
// same error object is extended.
function noteProgress(error: unknown, done: number, verb: string): unknown {
	if (done > 0) {
		(error as Error).message +=
			` (${done} transaction(s) were already ${verb} by earlier requests and are not rolled back)`;
	}
	return error;
}

function inBatches<T>(entries: T[], size: number): T[][] {
	const batches: T[][] = [];
	for (let start = 0; start < entries.length; start += size) {
		batches.push(entries.slice(start, start + size));
	}
	return batches;
}

export async function createInBulk(
	this: IExecuteFunctions,
	options: CreateInBulkOptions,
): Promise<INodeExecutionData[]> {
	const { ready, failed } = prepareItems(this, (item) => {
		const transaction: IDataObject = {
			date: this.getNodeParameter('date', item) as string,
			amount: this.getNodeParameter('amount', item) as string,
		};
		const payee = this.getNodeParameter('payee', item, '') as string;
		if (payee) transaction.payee = payee;
		const additionalFields = this.getNodeParameter('additionalFields', item, {}) as IDataObject;
		Object.assign(transaction, transactionFields(additionalFields));
		coerceNumericFields(transaction, options.numericFields);

		const request: IDataObject = {};
		for (const name of Object.keys(options.requestFields)) {
			if (transaction[name] !== undefined) request[name] = transaction[name];
			delete transaction[name];
		}
		return { transaction, request };
	});

	// These options exist once per request. Unset and false differ: unset is not sent.
	for (const entry of ready) {
		for (const [name, label] of Object.entries(options.requestFields)) {
			if (entry.value.request[name] !== ready[0].value.request[name]) {
				throw new NodeOperationError(
					this.getNode(),
					`Create in Bulk: items ${ready[0].item} and ${entry.item} differ on "${label}". It applies to a whole request, so it must be the same on every item. Nothing was sent.`,
					{ itemIndex: entry.item },
				);
			}
		}
	}

	const results = [...failed].map(([item, message]) => errorItem(message, item));
	let done = 0;
	for (const batch of inBatches(ready, options.batchSize)) {
		try {
			const response = (await lunchMoneyApiRequest.call(this, options.method, options.path, {
				transactions: batch.map((entry) => entry.value.transaction),
				...batch[0].value.request,
			})) as IDataObject;
			results.push({ json: response, pairedItem: batch.map(({ item }) => ({ item })) });
			// Skipped duplicates are not in the list, so count what came back.
			done += Array.isArray(response?.transactions) ? response.transactions.length : batch.length;
		} catch (error) {
			if (!this.continueOnFail()) throw noteProgress(error, done, 'created');
			results.push(...batch.map(({ item }) => errorItem((error as Error).message, item)));
		}
	}
	return inInputOrder(results);
}

export async function updateManyInBulk(
	this: IExecuteFunctions,
	options: UpdateManyOptions,
): Promise<INodeExecutionData[]> {
	// The API rejects a whole request that names one transaction twice.
	const seen = new Map<number, number>();
	const { ready, failed } = prepareItems(this, (item) => {
		const id = parseId(this.getNodeParameter('transactionId', item));
		const additionalFields = this.getNodeParameter('additionalFields', item, {}) as IDataObject;
		const fields = transactionFields(additionalFields);
		if (Object.keys(fields).length === 0) throw new Error('No field to update');
		const first = seen.get(id);
		if (first !== undefined) {
			throw new Error(`Transaction ID ${id} is already updated by item ${first}`);
		}
		seen.set(id, item);
		coerceNumericFields(fields, options.numericFields);
		return { id, ...fields } as IDataObject;
	});

	const results = [...failed].map(([item, message]) => errorItem(message, item));
	let done = 0;
	for (const batch of inBatches(ready, options.batchSize)) {
		try {
			const response = (await lunchMoneyApiRequest.call(this, options.method, options.path, {
				transactions: batch.map((entry) => entry.value),
			})) as IDataObject | undefined;
			done += batch.length;
			const wholeBatch = batch.map((entry) => ({ item: entry.item }));
			const transactions = response?.transactions;
			// The write worked, so an unexpected shape is returned rather than thrown on.
			if (!Array.isArray(transactions)) {
				results.push({ json: response ?? {}, pairedItem: wholeBatch });
				continue;
			}
			for (const transaction of transactions as IDataObject[]) {
				const item = seen.get(transaction.id as number);
				results.push({
					json: transaction,
					pairedItem: item === undefined ? wholeBatch : { item },
				});
			}
		} catch (error) {
			if (!this.continueOnFail()) throw noteProgress(error, done, 'updated');
			results.push(...batch.map(({ item }) => errorItem((error as Error).message, item)));
		}
	}
	return inInputOrder(results);
}

export async function deleteManyInBulk(
	this: IExecuteFunctions,
	options: BulkOptions,
): Promise<INodeExecutionData[]> {
	const { ready, failed } = prepareItems(this, (item) => [
		...new Set(parseIdList(this.getNodeParameter('ids', item))),
	]);

	// Batches are cut from the combined, de-duplicated IDs, not from the items.
	const allIds = [...new Set(ready.flatMap((entry) => entry.value))];
	const notDeleted = new Map<number, string>();
	let done = 0;
	for (const batch of inBatches(allIds, options.batchSize)) {
		try {
			await lunchMoneyApiRequest.call(this, options.method, options.path, { ids: batch });
			done += batch.length;
		} catch (error) {
			if (!this.continueOnFail()) throw noteProgress(error, done, 'deleted');
			for (const id of batch) notDeleted.set(id, (error as Error).message);
		}
	}

	const results = [...failed].map(([item, message]) => errorItem(message, item));
	for (const { item, value: ids } of ready) {
		const bad = ids.find((id) => notDeleted.has(id));
		if (bad === undefined) {
			results.push({ json: { deleted: true, ids }, pairedItem: { item } });
			continue;
		}
		const deleted = ids.filter((id) => !notDeleted.has(id));
		const partial = deleted.length
			? ` (already deleted from this item: ${deleted.join(', ')})`
			: '';
		results.push(errorItem(`${notDeleted.get(bad)}${partial}`, item));
	}
	return inInputOrder(results);
}
