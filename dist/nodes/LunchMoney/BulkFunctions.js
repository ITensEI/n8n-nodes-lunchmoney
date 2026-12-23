"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.coerceNumericFields = coerceNumericFields;
exports.parseIdList = parseIdList;
exports.parseTagFields = parseTagFields;
exports.createInBulk = createInBulk;
exports.updateManyInBulk = updateManyInBulk;
exports.deleteManyInBulk = deleteManyInBulk;
const n8n_workflow_1 = require("n8n-workflow");
const GenericFunctions_1 = require("./GenericFunctions");
function coerceNumericFields(body, fields) {
    for (const [name, type] of Object.entries(fields)) {
        const value = body[name];
        const pattern = type === 'integer' ? /^-?\d+$/ : /^-?\d+(\.\d+)?$/;
        if (typeof value !== 'string' || !pattern.test(value))
            continue;
        const converted = Number(value);
        if (Math.abs(converted) <= Number.MAX_SAFE_INTEGER)
            body[name] = converted;
    }
}
function parseId(value, what = 'Transaction ID must be a whole number') {
    var _a;
    const text = typeof value === 'string' ? value.trim() : '';
    const id = typeof value === 'number' ? value : /^\d+$/.test(text) ? Number(text) : NaN;
    if (!Number.isSafeInteger(id) || id < 0) {
        throw new Error(`${what}, got ${(_a = JSON.stringify(value)) !== null && _a !== void 0 ? _a : 'nothing'}`);
    }
    return id;
}
function parseIdList(value) {
    let parts;
    if (Array.isArray(value))
        parts = value;
    else if (typeof value === 'string')
        parts = value.split(',').filter((part) => part.trim() !== '');
    else
        parts = [value];
    if (parts.length === 0 || parts[0] === undefined || parts[0] === '') {
        throw new Error('No Transaction ID given');
    }
    return parts.map((part) => parseId(part));
}
function parseTagIds(value, name) {
    const what = `Tag IDs (${name}) must be whole numbers`;
    let parts;
    if (Array.isArray(value))
        parts = value;
    else if (typeof value === 'string') {
        parts = value.split(',').filter((part) => part.trim() !== '');
        if (parts.length === 0)
            throw new Error(`${what}, got ${JSON.stringify(value)}`);
    }
    else
        parts = [value];
    return parts.map((part) => parseId(part, what));
}
function parseTagFields(fields) {
    for (const name of ['tag_ids', 'additional_tag_ids']) {
        const value = fields[name];
        if (value === undefined || value === null)
            continue;
        if (typeof value === 'string' && value.trim() === '') {
            delete fields[name];
            continue;
        }
        fields[name] = parseTagIds(value, name);
    }
}
function transactionFields(additionalFields) {
    const fields = { ...additionalFields };
    if (fields.custom_metadata && typeof fields.custom_metadata === 'string') {
        try {
            fields.custom_metadata = JSON.parse(fields.custom_metadata);
        }
        catch {
            throw new Error('Invalid JSON in "Custom Metadata (JSON)"');
        }
    }
    parseTagFields(fields);
    for (const name of Object.keys(fields)) {
        if (fields[name] === '' || fields[name] === undefined)
            delete fields[name];
    }
    return fields;
}
function errorItem(message, item) {
    return { json: { error: message }, pairedItem: { item } };
}
function inInputOrder(results) {
    const first = ({ pairedItem }) => [pairedItem].flat()[0].item;
    return results.sort((a, b) => first(a) - first(b));
}
function prepareItems(context, build) {
    const ready = [];
    const failed = new Map();
    const count = context.getInputData().length;
    for (let item = 0; item < count; item++) {
        try {
            ready.push({ item, value: build(item) });
        }
        catch (error) {
            const message = `Item ${item}: ${error.message}`;
            if (!context.continueOnFail()) {
                throw new n8n_workflow_1.NodeOperationError(context.getNode(), message, { itemIndex: item });
            }
            failed.set(item, message);
        }
    }
    return { ready, failed };
}
function noteProgress(error, done, verb) {
    if (done > 0) {
        error.message +=
            ` (${done} transaction(s) were already ${verb} by earlier requests and are not rolled back)`;
    }
    return error;
}
function inBatches(entries, size) {
    const batches = [];
    for (let start = 0; start < entries.length; start += size) {
        batches.push(entries.slice(start, start + size));
    }
    return batches;
}
async function createInBulk(options) {
    const { ready, failed } = prepareItems(this, (item) => {
        const transaction = {
            date: this.getNodeParameter('date', item),
            amount: this.getNodeParameter('amount', item),
        };
        const payee = this.getNodeParameter('payee', item, '');
        if (payee)
            transaction.payee = payee;
        const additionalFields = this.getNodeParameter('additionalFields', item, {});
        Object.assign(transaction, transactionFields(additionalFields));
        coerceNumericFields(transaction, options.numericFields);
        const request = {};
        for (const name of Object.keys(options.requestFields)) {
            if (transaction[name] !== undefined)
                request[name] = transaction[name];
            delete transaction[name];
        }
        return { transaction, request };
    });
    for (const entry of ready) {
        for (const [name, label] of Object.entries(options.requestFields)) {
            if (entry.value.request[name] !== ready[0].value.request[name]) {
                throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Create in Bulk: items ${ready[0].item} and ${entry.item} differ on "${label}". It applies to a whole request, so it must be the same on every item. Nothing was sent.`, { itemIndex: entry.item });
            }
        }
    }
    const results = [...failed].map(([item, message]) => errorItem(message, item));
    let done = 0;
    for (const batch of inBatches(ready, options.batchSize)) {
        try {
            const response = (await GenericFunctions_1.lunchMoneyApiRequest.call(this, options.method, options.path, {
                transactions: batch.map((entry) => entry.value.transaction),
                ...batch[0].value.request,
            }));
            results.push({ json: response, pairedItem: batch.map(({ item }) => ({ item })) });
            done += Array.isArray(response === null || response === void 0 ? void 0 : response.transactions) ? response.transactions.length : batch.length;
        }
        catch (error) {
            if (!this.continueOnFail())
                throw noteProgress(error, done, 'created');
            results.push(...batch.map(({ item }) => errorItem(error.message, item)));
        }
    }
    return inInputOrder(results);
}
async function updateManyInBulk(options) {
    const seen = new Map();
    const { ready, failed } = prepareItems(this, (item) => {
        const id = parseId(this.getNodeParameter('transactionId', item));
        const additionalFields = this.getNodeParameter('additionalFields', item, {});
        const fields = transactionFields(additionalFields);
        if (Object.keys(fields).length === 0)
            throw new Error('No field to update');
        const first = seen.get(id);
        if (first !== undefined) {
            throw new Error(`Transaction ID ${id} is already updated by item ${first}`);
        }
        seen.set(id, item);
        coerceNumericFields(fields, options.numericFields);
        return { id, ...fields };
    });
    const results = [...failed].map(([item, message]) => errorItem(message, item));
    let done = 0;
    for (const batch of inBatches(ready, options.batchSize)) {
        try {
            const response = (await GenericFunctions_1.lunchMoneyApiRequest.call(this, options.method, options.path, {
                transactions: batch.map((entry) => entry.value),
            }));
            done += batch.length;
            const wholeBatch = batch.map((entry) => ({ item: entry.item }));
            const transactions = response === null || response === void 0 ? void 0 : response.transactions;
            if (!Array.isArray(transactions)) {
                results.push({ json: response !== null && response !== void 0 ? response : {}, pairedItem: wholeBatch });
                continue;
            }
            for (const transaction of transactions) {
                const item = seen.get(transaction.id);
                results.push({
                    json: transaction,
                    pairedItem: item === undefined ? wholeBatch : { item },
                });
            }
        }
        catch (error) {
            if (!this.continueOnFail())
                throw noteProgress(error, done, 'updated');
            results.push(...batch.map(({ item }) => errorItem(error.message, item)));
        }
    }
    return inInputOrder(results);
}
async function deleteManyInBulk(options) {
    const { ready, failed } = prepareItems(this, (item) => [
        ...new Set(parseIdList(this.getNodeParameter('ids', item))),
    ]);
    const allIds = [...new Set(ready.flatMap((entry) => entry.value))];
    const notDeleted = new Map();
    let done = 0;
    for (const batch of inBatches(allIds, options.batchSize)) {
        try {
            await GenericFunctions_1.lunchMoneyApiRequest.call(this, options.method, options.path, { ids: batch });
            done += batch.length;
        }
        catch (error) {
            if (!this.continueOnFail())
                throw noteProgress(error, done, 'deleted');
            for (const id of batch)
                notDeleted.set(id, error.message);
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
//# sourceMappingURL=BulkFunctions.js.map