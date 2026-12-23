"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.lunchMoneyApiRequest = lunchMoneyApiRequest;
exports.lunchMoneyApiRequestMultipart = lunchMoneyApiRequestMultipart;
exports.lunchMoneyApiRequestAllItems = lunchMoneyApiRequestAllItems;
exports.validateDateFormat = validateDateFormat;
exports.validateAmount = validateAmount;
exports.validateCurrency = validateCurrency;
const n8n_workflow_1 = require("n8n-workflow");
const LIVE_BASE_URL = 'https://api.lunchmoney.dev/v2';
const MOCK_BASE_URL = 'https://mock.lunchmoney.dev/v2';
async function lunchMoneyApiRequest(method, endpoint, body = {}, qs = {}) {
    const credentials = await this.getCredentials('lunchMoneyApi');
    const useMock = credentials.useMockServer;
    const baseURL = useMock ? MOCK_BASE_URL : LIVE_BASE_URL;
    const options = {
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
        return await this.helpers.requestWithAuthentication.call(this, 'lunchMoneyApi', options);
    }
    catch (error) {
        throw toNodeApiError(this.getNode(), error);
    }
}
async function lunchMoneyApiRequestMultipart(method, endpoint, formData) {
    const credentials = await this.getCredentials('lunchMoneyApi');
    const useMock = credentials.useMockServer;
    const baseURL = useMock ? MOCK_BASE_URL : LIVE_BASE_URL;
    const options = {
        method,
        uri: `${baseURL}${endpoint}`,
        formData,
        json: true,
    };
    try {
        return await this.helpers.requestWithAuthentication.call(this, 'lunchMoneyApi', options);
    }
    catch (error) {
        throw toNodeApiError(this.getNode(), error);
    }
}
async function lunchMoneyApiRequestAllItems(method, endpoint, body = {}, qs = {}, pageSize, dataKey) {
    let responseData;
    const returnData = [];
    const pageQuery = {
        ...qs,
        limit: pageSize,
        offset: 0,
    };
    do {
        responseData = await lunchMoneyApiRequest.call(this, method, endpoint, body, pageQuery);
        const items = dataKey ? responseData[dataKey] : responseData;
        if (Array.isArray(items)) {
            returnData.push(...items);
        }
        else {
            returnData.push(items);
            break;
        }
        if (items.length === 0 || responseData.has_more === false) {
            break;
        }
        pageQuery.offset = pageQuery.offset + pageSize;
    } while (true);
    return returnData;
}
function toNodeApiError(node, error) {
    const apiMessage = parseErrorMessage(error);
    const nodeError = new n8n_workflow_1.NodeApiError(node, error, {
        message: apiMessage || (error === null || error === void 0 ? void 0 : error.message) || 'Unknown API error',
    });
    if (apiMessage) {
        nodeError.message = apiMessage;
        if (nodeError.description && apiMessage.includes(nodeError.description)) {
            nodeError.description = undefined;
        }
    }
    return nodeError;
}
function parseErrorMessage(error) {
    var _a, _b;
    const body = (_a = error === null || error === void 0 ? void 0 : error.response) === null || _a === void 0 ? void 0 : _a.body;
    if (body) {
        if (typeof body === 'string')
            return formatApiErrorText(body) || body;
        return formatApiError(body);
    }
    const causeBody = (_b = error === null || error === void 0 ? void 0 : error.cause) === null || _b === void 0 ? void 0 : _b.error;
    if (typeof causeBody === 'string')
        return formatApiErrorText(causeBody);
    return formatApiError(causeBody);
}
function formatApiErrorText(text) {
    try {
        return formatApiError(JSON.parse(text));
    }
    catch {
        return undefined;
    }
}
function formatApiError(body) {
    const message = (body === null || body === void 0 ? void 0 : body.message) || '';
    const details = [];
    for (const entry of Array.isArray(body === null || body === void 0 ? void 0 : body.errors) ? body.errors : []) {
        const detail = entry === null || entry === void 0 ? void 0 : entry.errMsg;
        if (detail && detail !== message && !details.includes(detail)) {
            details.push(detail);
        }
    }
    if (message && details.length > 0)
        return `${message}: ${details.join('; ')}`;
    return message || details.join('; ') || undefined;
}
function validateDateFormat(value, fieldName) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw new Error(`${fieldName} must be in YYYY-MM-DD format. Got: "${value}"`);
    }
}
function validateAmount(value, fieldName) {
    if (!/^-?\d+(\.\d{1,3})?$/.test(value)) {
        throw new Error(`${fieldName} must be a valid decimal amount (e.g. "25.00"). Got: "${value}"`);
    }
}
function validateCurrency(value, fieldName) {
    if (!/^[a-z]{3}$/.test(value.toLowerCase())) {
        throw new Error(`${fieldName} must be a 3-letter ISO 4217 currency code (e.g. "usd"). Got: "${value}"`);
    }
}
//# sourceMappingURL=GenericFunctions.js.map