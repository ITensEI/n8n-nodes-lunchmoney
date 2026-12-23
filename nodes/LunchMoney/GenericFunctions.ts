import type {
	IExecuteFunctions,
	IHookFunctions,
	ILoadOptionsFunctions,
	IDataObject,
	JsonObject,
	INode,
	IHttpRequestMethods,
	IRequestOptions,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

const LIVE_BASE_URL = 'https://api.lunchmoney.dev/v2';
const MOCK_BASE_URL = 'https://mock.lunchmoney.dev/v2';

export async function lunchMoneyApiRequest(
	this: IExecuteFunctions | ILoadOptionsFunctions | IHookFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<any> {
	const credentials = await this.getCredentials('lunchMoneyApi');
	const useMock = credentials.useMockServer as boolean;
	const baseURL = useMock ? MOCK_BASE_URL : LIVE_BASE_URL;

	const options: IRequestOptions = {
		method,
		uri: `${baseURL}${endpoint}`,
		qs,
		body,
		json: true,
	};

	if (Object.keys(body).length === 0) {
		delete options.body;
	}
	if (Object.keys(qs).length === 0) {
		delete options.qs;
	}

	try {
		return await this.helpers.requestWithAuthentication.call(
			this,
			'lunchMoneyApi',
			options,
		);
	} catch (error) {
		throw toNodeApiError(this.getNode(), error);
	}
}

export async function lunchMoneyApiRequestMultipart(
	this: IExecuteFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	formData: IDataObject,
): Promise<any> {
	const credentials = await this.getCredentials('lunchMoneyApi');
	const useMock = credentials.useMockServer as boolean;
	const baseURL = useMock ? MOCK_BASE_URL : LIVE_BASE_URL;

	const options: IRequestOptions = {
		method,
		uri: `${baseURL}${endpoint}`,
		formData,
		json: true,
	};

	try {
		return await this.helpers.requestWithAuthentication.call(
			this,
			'lunchMoneyApi',
			options,
		);
	} catch (error) {
		throw toNodeApiError(this.getNode(), error);
	}
}

export async function lunchMoneyApiRequestAllItems(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
	pageSize: number,
	dataKey?: string,
): Promise<any[]> {
	let responseData: any;
	const returnData: any[] = [];
	const pageQuery: IDataObject = {
		...qs,
		limit: pageSize,
		offset: 0,
	};

	do {
		responseData = await lunchMoneyApiRequest.call(this, method, endpoint, body, pageQuery);
		const items = dataKey ? responseData[dataKey] : responseData;

		if (Array.isArray(items)) {
			returnData.push(...items);
		} else {
			returnData.push(items);
			break;
		}

		if (items.length === 0 || responseData.has_more === false) {
			break;
		}

		pageQuery.offset = (pageQuery.offset as number) + pageSize;
	} while (true);

	return returnData;
}

function toNodeApiError(node: INode, error: any): NodeApiError {
	const apiMessage = parseErrorMessage(error);
	const nodeError = new NodeApiError(node, error as JsonObject, {
		message: apiMessage || error?.message || 'Unknown API error',
	});

	// Inside n8n the request helper has already thrown a NodeApiError. The constructor
	// hands that one back and ignores `message`, so it has to be set on the object.
	if (apiMessage) {
		nodeError.message = apiMessage;
		if (nodeError.description && apiMessage.includes(nodeError.description)) {
			nodeError.description = undefined;
		}
	}

	return nodeError;
}

function parseErrorMessage(error: any): string | undefined {
	const body = error?.response?.body;
	if (body) {
		if (typeof body === 'string') return formatApiErrorText(body) || body;
		return formatApiError(body);
	}

	// n8n's NodeApiError keeps the response body, already parsed, on its cause.
	const causeBody = error?.cause?.error;
	if (typeof causeBody === 'string') return formatApiErrorText(causeBody);
	return formatApiError(causeBody);
}

function formatApiErrorText(text: string): string | undefined {
	try {
		return formatApiError(JSON.parse(text));
	} catch {
		return undefined;
	}
}

// "<message>: <errMsg 1>; <errMsg 2>", or whichever of the two parts the body has.
function formatApiError(body: any): string | undefined {
	const message: string = body?.message || '';
	const details: string[] = [];

	for (const entry of Array.isArray(body?.errors) ? body.errors : []) {
		const detail = entry?.errMsg;
		if (detail && detail !== message && !details.includes(detail)) {
			details.push(detail);
		}
	}

	if (message && details.length > 0) return `${message}: ${details.join('; ')}`;
	return message || details.join('; ') || undefined;
}

export function validateDateFormat(value: string, fieldName: string): void {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
		throw new Error(`${fieldName} must be in YYYY-MM-DD format. Got: "${value}"`);
	}
}

export function validateAmount(value: string, fieldName: string): void {
	if (!/^-?\d+(\.\d{1,3})?$/.test(value)) {
		throw new Error(
			`${fieldName} must be a valid decimal amount (e.g. "25.00"). Got: "${value}"`,
		);
	}
}

export function validateCurrency(value: string, fieldName: string): void {
	if (!/^[a-z]{3}$/.test(value.toLowerCase())) {
		throw new Error(
			`${fieldName} must be a 3-letter ISO 4217 currency code (e.g. "usd"). Got: "${value}"`,
		);
	}
}
