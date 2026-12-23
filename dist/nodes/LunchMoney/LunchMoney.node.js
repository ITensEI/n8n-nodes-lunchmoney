"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LunchMoney = void 0;
const n8n_workflow_1 = require("n8n-workflow");
const GenericFunctions_1 = require("./GenericFunctions");
const BulkFunctions_1 = require("./BulkFunctions");
const descriptions_1 = require("./descriptions");
class LunchMoney {
    constructor() {
        this.description = {
            displayName: 'Lunch Money',
            name: 'lunchMoney',
            icon: 'file:lunchMoney.svg',
            group: ['transform'],
            version: 1,
            subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
            description: 'Interact with the Lunch Money personal finance API (v2)',
            defaults: {
                name: 'Lunch Money',
            },
            inputs: [n8n_workflow_1.NodeConnectionTypes.Main],
            outputs: [n8n_workflow_1.NodeConnectionTypes.Main],
            credentials: [
                {
                    name: 'lunchMoneyApi',
                    required: true,
                },
            ],
            properties: [
                {
                    displayName: 'Resource',
                    name: 'resource',
                    type: 'options',
                    noDataExpression: true,
                    options: [
                        { name: 'User', value: 'user' },
                        { name: 'Category', value: 'category' },
                        { name: 'Transaction', value: 'transaction' },
                        { name: 'Tag', value: 'tag' },
                        { name: 'Recurring Item', value: 'recurringItem' },
                        { name: 'Budget', value: 'budget' },
                        { name: 'Manual Account', value: 'manualAccount' },
                        { name: 'Plaid Account', value: 'plaidAccount' },
                        { name: 'Crypto', value: 'crypto' },
                        { name: 'Balance History', value: 'balanceHistory' },
                    ],
                    default: 'transaction',
                },
                ...descriptions_1.userOperations,
                ...descriptions_1.userFields,
                ...descriptions_1.categoryOperations,
                ...descriptions_1.categoryFields,
                ...descriptions_1.transactionOperations,
                ...descriptions_1.transactionFields,
                ...descriptions_1.tagOperations,
                ...descriptions_1.tagFields,
                ...descriptions_1.recurringItemOperations,
                ...descriptions_1.recurringItemFields,
                ...descriptions_1.budgetOperations,
                ...descriptions_1.budgetFields,
                ...descriptions_1.manualAccountOperations,
                ...descriptions_1.manualAccountFields,
                ...descriptions_1.plaidAccountOperations,
                ...descriptions_1.plaidAccountFields,
                ...descriptions_1.cryptoOperations,
                ...descriptions_1.cryptoFields,
                ...descriptions_1.balanceHistoryOperations,
                ...descriptions_1.balanceHistoryFields,
            ],
        };
    }
    async execute() {
        const items = this.getInputData();
        const returnData = [];
        const resource = this.getNodeParameter('resource', 0);
        const operation = this.getNodeParameter('operation', 0);
        if (resource === 'transaction' && operation === 'create' && this.getNodeParameter('createInBulk', 0, false) === true) {
            return [await BulkFunctions_1.createInBulk.call(this, { "method": "POST", "path": "/transactions", "batchSize": 500, "numericFields": { "category_id": "integer", "manual_account_id": "integer", "plaid_account_id": "integer", "recurring_id": "integer" }, "requestFields": { "apply_rules": "Apply Rules", "skip_duplicates": "Skip Duplicates", "skip_balance_update": "Skip Balance Update" } })];
        }
        if (resource === 'transaction' && operation === 'updateMany') {
            return [await BulkFunctions_1.updateManyInBulk.call(this, { "method": "PUT", "path": "/transactions", "batchSize": 500, "numericFields": { "recurring_id": "integer", "category_id": "integer", "manual_account_id": "integer", "plaid_account_id": "integer" } })];
        }
        if (resource === 'transaction' && operation === 'deleteMany') {
            return [await BulkFunctions_1.deleteManyInBulk.call(this, { "method": "DELETE", "path": "/transactions", "batchSize": 500 })];
        }
        for (let i = 0; i < items.length; i++) {
            try {
                let responseData;
                if (resource === 'user') {
                    if (operation === 'get') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/me`);
                    }
                    if (operation === 'getSummary') {
                        const qs = {};
                        qs.start_date = this.getNodeParameter('start_date', i);
                        qs.end_date = this.getNodeParameter('end_date', i);
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/summary`, {}, qs);
                    }
                    if (operation === 'getAccountSettings') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/me/account/settings`);
                    }
                    if (operation === 'updateAccountSettings') {
                        const body = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        if (additionalFields.supported_currencies && typeof additionalFields.supported_currencies === 'string') {
                            try {
                                additionalFields.supported_currencies = JSON.parse(additionalFields.supported_currencies);
                            }
                            catch {
                                throw new Error('Invalid JSON in "Supported Currencies"');
                            }
                        }
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/me/account/settings`, body);
                    }
                    if (operation === 'getUserSettings') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/me/user/settings`);
                    }
                    if (operation === 'updateUserSettings') {
                        const body = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/me/user/settings`, body);
                    }
                    if (operation === 'getUserAccountSettings') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/me/user/account/settings`);
                    }
                    if (operation === 'updateUserAccountSettings') {
                        const body = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        (0, BulkFunctions_1.coerceNumericFields)(body, { default_manual_account_id: 'integer' });
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/me/user/account/settings`, body);
                    }
                }
                if (resource === 'category') {
                    if (operation === 'create') {
                        const body = {};
                        body.name = this.getNodeParameter('name', i);
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        if (additionalFields.children && typeof additionalFields.children === 'string') {
                            try {
                                additionalFields.children = JSON.parse(additionalFields.children);
                            }
                            catch {
                                throw new Error('Invalid JSON in "Children (JSON)"');
                            }
                        }
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        (0, BulkFunctions_1.coerceNumericFields)(body, { group_id: 'integer', order: 'integer' });
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/categories`, body);
                    }
                    if (operation === 'delete') {
                        const id = this.getNodeParameter('categoryId', i);
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/categories/${id}`, {}, qs);
                    }
                    if (operation === 'get') {
                        const id = this.getNodeParameter('categoryId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/categories/${id}`);
                    }
                    if (operation === 'getAll') {
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/categories`, {}, qs);
                        responseData = responseData.categories || responseData;
                    }
                    if (operation === 'update') {
                        const id = this.getNodeParameter('categoryId', i);
                        const body = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        if (additionalFields.children && typeof additionalFields.children === 'string') {
                            try {
                                additionalFields.children = JSON.parse(additionalFields.children);
                            }
                            catch {
                                throw new Error('Invalid JSON in "Children (JSON)"');
                            }
                        }
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        (0, BulkFunctions_1.coerceNumericFields)(body, { group_id: 'integer', order: 'integer' });
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/categories/${id}`, body);
                    }
                }
                if (resource === 'transaction') {
                    if (operation === 'create') {
                        const body = {};
                        body.date = this.getNodeParameter('date', i);
                        body.amount = this.getNodeParameter('amount', i);
                        body.payee = this.getNodeParameter('payee', i);
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        if (additionalFields.custom_metadata && typeof additionalFields.custom_metadata === 'string') {
                            try {
                                additionalFields.custom_metadata = JSON.parse(additionalFields.custom_metadata);
                            }
                            catch {
                                throw new Error('Invalid JSON in "Custom Metadata (JSON)"');
                            }
                        }
                        if (additionalFields.tag_ids) {
                            additionalFields.tag_ids = additionalFields.tag_ids.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
                        }
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        (0, BulkFunctions_1.coerceNumericFields)(body, { category_id: 'integer', manual_account_id: 'integer', plaid_account_id: 'integer', recurring_id: 'integer' });
                        const requestBody = { transactions: [body] };
                        if (body.apply_rules !== undefined) {
                            requestBody.apply_rules = body.apply_rules;
                            delete body.apply_rules;
                        }
                        if (body.skip_duplicates !== undefined) {
                            requestBody.skip_duplicates = body.skip_duplicates;
                            delete body.skip_duplicates;
                        }
                        if (body.skip_balance_update !== undefined) {
                            requestBody.skip_balance_update = body.skip_balance_update;
                            delete body.skip_balance_update;
                        }
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/transactions`, requestBody);
                    }
                    if (operation === 'createGroup') {
                        const body = {};
                        body.date = this.getNodeParameter('date', i);
                        body.payee = this.getNodeParameter('payee', i);
                        const idsStr = this.getNodeParameter('ids', i);
                        body.ids = idsStr.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        if (additionalFields.tag_ids) {
                            additionalFields.tag_ids = additionalFields.tag_ids.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
                        }
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        (0, BulkFunctions_1.coerceNumericFields)(body, { category_id: 'integer' });
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/transactions/group`, body);
                    }
                    if (operation === 'delete') {
                        const id = this.getNodeParameter('transactionId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/transactions/${id}`);
                    }
                    if (operation === 'deleteAttachment') {
                        const fileId = this.getNodeParameter('fileId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/transactions/attachments/${fileId}`);
                    }
                    if (operation === 'deleteGroup') {
                        const groupId = this.getNodeParameter('groupId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/transactions/group/${groupId}`);
                    }
                    if (operation === 'get') {
                        const id = this.getNodeParameter('transactionId', i);
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/transactions/${id}`, {}, qs);
                    }
                    if (operation === 'getAttachment') {
                        const fileId = this.getNodeParameter('fileId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/transactions/attachments/${fileId}`);
                    }
                    if (operation === 'getAll') {
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        const returnAll = this.getNodeParameter('returnAll', i);
                        if (returnAll) {
                            responseData = await GenericFunctions_1.lunchMoneyApiRequestAllItems.call(this, 'GET', `/transactions`, {}, qs, 2000, 'transactions');
                        }
                        else {
                            qs.limit = this.getNodeParameter('limit', i);
                            responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/transactions`, {}, qs);
                        }
                        responseData = responseData.transactions || responseData;
                    }
                    if (operation === 'split') {
                        const id = this.getNodeParameter('transactionId', i);
                        const body = {};
                        const childTransactionsRaw = this.getNodeParameter('child_transactions', i);
                        try {
                            body.child_transactions = JSON.parse(childTransactionsRaw);
                        }
                        catch {
                            throw new Error('Invalid JSON in "Child Transactions (JSON)"');
                        }
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/transactions/split/${id}`, body);
                    }
                    if (operation === 'unsplit') {
                        const id = this.getNodeParameter('transactionId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/transactions/split/${id}`);
                    }
                    if (operation === 'update') {
                        const id = this.getNodeParameter('transactionId', i);
                        const body = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        if (additionalFields.custom_metadata && typeof additionalFields.custom_metadata === 'string') {
                            try {
                                additionalFields.custom_metadata = JSON.parse(additionalFields.custom_metadata);
                            }
                            catch {
                                throw new Error('Invalid JSON in "Custom Metadata (JSON)"');
                            }
                        }
                        if (additionalFields.tag_ids) {
                            additionalFields.tag_ids = additionalFields.tag_ids.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
                        }
                        if (additionalFields.additional_tag_ids) {
                            additionalFields.additional_tag_ids = additionalFields.additional_tag_ids.split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n));
                        }
                        const mutationQs = {};
                        if (additionalFields.update_balance !== undefined) {
                            mutationQs.update_balance = additionalFields.update_balance;
                            delete additionalFields.update_balance;
                        }
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        (0, BulkFunctions_1.coerceNumericFields)(body, { category_id: 'integer', recurring_id: 'integer', manual_account_id: 'integer', plaid_account_id: 'integer' });
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/transactions/${id}`, body, mutationQs);
                    }
                    if (operation === 'uploadAttachment') {
                        const txId = this.getNodeParameter('uploadTransactionId', i);
                        const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i);
                        const binaryData = this.helpers.assertBinaryData(i, binaryPropertyName);
                        const fileBuffer = await this.helpers.getBinaryDataBuffer(i, binaryPropertyName);
                        const multipartBody = {
                            file: {
                                value: fileBuffer,
                                options: { filename: binaryData.fileName || 'file', contentType: binaryData.mimeType },
                            },
                        };
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const key of Object.keys(additionalFields)) {
                            if (additionalFields[key] === '')
                                delete additionalFields[key];
                        }
                        Object.assign(multipartBody, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequestMultipart.call(this, 'POST', `/transactions/${txId}/attachments`, multipartBody);
                    }
                }
                if (resource === 'tag') {
                    if (operation === 'create') {
                        const body = {};
                        body.name = this.getNodeParameter('name', i);
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/tags`, body);
                    }
                    if (operation === 'delete') {
                        const id = this.getNodeParameter('tagId', i);
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/tags/${id}`, {}, qs);
                    }
                    if (operation === 'get') {
                        const id = this.getNodeParameter('tagId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/tags/${id}`);
                    }
                    if (operation === 'getAll') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/tags`);
                        responseData = responseData.tags || responseData;
                    }
                    if (operation === 'update') {
                        const id = this.getNodeParameter('tagId', i);
                        const body = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/tags/${id}`, body);
                    }
                }
                if (resource === 'recurringItem') {
                    if (operation === 'get') {
                        const id = this.getNodeParameter('recurringItemId', i);
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/recurring_items/${id}`, {}, qs);
                    }
                    if (operation === 'getAll') {
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/recurring_items`, {}, qs);
                        responseData = responseData.recurring_items || responseData;
                    }
                }
                if (resource === 'budget') {
                    if (operation === 'getSettings') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/budgets/settings`);
                    }
                    if (operation === 'remove') {
                        const qs = {};
                        qs.start_date = this.getNodeParameter('start_date', i);
                        qs.category_id = this.getNodeParameter('category_id', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/budgets`, {}, qs);
                    }
                    if (operation === 'upsert') {
                        const body = {};
                        body.start_date = this.getNodeParameter('start_date', i);
                        body.category_id = this.getNodeParameter('category_id', i);
                        body.amount = this.getNodeParameter('amount', i);
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        (0, BulkFunctions_1.coerceNumericFields)(body, { category_id: 'integer' });
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/budgets`, body);
                    }
                }
                if (resource === 'manualAccount') {
                    if (operation === 'create') {
                        const body = {};
                        body.name = this.getNodeParameter('name', i);
                        body.type = this.getNodeParameter('type', i);
                        body.balance = this.getNodeParameter('balance', i);
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        if (additionalFields.custom_metadata && typeof additionalFields.custom_metadata === 'string') {
                            try {
                                additionalFields.custom_metadata = JSON.parse(additionalFields.custom_metadata);
                            }
                            catch {
                                throw new Error('Invalid JSON in "Custom Metadata (JSON)"');
                            }
                        }
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/manual_accounts`, body);
                    }
                    if (operation === 'delete') {
                        const id = this.getNodeParameter('accountId', i);
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/manual_accounts/${id}`, {}, qs);
                    }
                    if (operation === 'get') {
                        const id = this.getNodeParameter('accountId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/manual_accounts/${id}`);
                    }
                    if (operation === 'getAll') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/manual_accounts`);
                        responseData = responseData.manual_accounts || responseData;
                    }
                    if (operation === 'update') {
                        const id = this.getNodeParameter('accountId', i);
                        const body = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        if (additionalFields.custom_metadata && typeof additionalFields.custom_metadata === 'string') {
                            try {
                                additionalFields.custom_metadata = JSON.parse(additionalFields.custom_metadata);
                            }
                            catch {
                                throw new Error('Invalid JSON in "Custom Metadata (JSON)"');
                            }
                        }
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/manual_accounts/${id}`, body);
                    }
                }
                if (resource === 'plaidAccount') {
                    if (operation === 'fetch') {
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/plaid_accounts/fetch`, {}, qs);
                    }
                    if (operation === 'get') {
                        const id = this.getNodeParameter('plaidAccountId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/plaid_accounts/${id}`);
                    }
                    if (operation === 'getAll') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/plaid_accounts`);
                        responseData = responseData.plaid_accounts || responseData;
                    }
                }
                if (resource === 'crypto') {
                    if (operation === 'createManual') {
                        const body = {};
                        body.name = this.getNodeParameter('name', i);
                        body.symbol = this.getNodeParameter('symbol', i);
                        body.balance = this.getNodeParameter('balance', i);
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/crypto/manual`, body);
                    }
                    if (operation === 'deleteManual') {
                        const id = this.getNodeParameter('cryptoId', i);
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/crypto/manual/${id}`, {}, qs);
                    }
                    if (operation === 'getManual') {
                        const id = this.getNodeParameter('cryptoId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/crypto/manual/${id}`);
                    }
                    if (operation === 'getAllManual') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/crypto/manual`);
                        responseData = responseData.crypto || responseData;
                    }
                    if (operation === 'getAllSynced') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/crypto/synced`);
                        responseData = responseData.crypto || responseData;
                    }
                    if (operation === 'getSynced') {
                        const id = this.getNodeParameter('cryptoId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/crypto/synced/${id}`);
                    }
                    if (operation === 'getSyncedBySymbol') {
                        const id = this.getNodeParameter('cryptoId', i);
                        const symbol = this.getNodeParameter('cryptoSymbol', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/crypto/synced/${id}/${symbol}`);
                    }
                    if (operation === 'refreshSynced') {
                        const id = this.getNodeParameter('cryptoId', i);
                        const body = {};
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/crypto/synced/${id}/refresh`, body);
                    }
                    if (operation === 'updateManual') {
                        const id = this.getNodeParameter('cryptoId', i);
                        const body = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/crypto/manual/${id}`, body);
                    }
                    if (operation === 'getAllLegacy') {
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/cryptocurrencies`);
                        responseData = responseData.crypto || responseData;
                    }
                    if (operation === 'createCryptocurrency') {
                        const body = {};
                        body.coingecko_url = this.getNodeParameter('coingecko_url', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'POST', `/cryptocurrencies`, body);
                    }
                }
                if (resource === 'balanceHistory') {
                    if (operation === 'deleteEntry') {
                        const entryId = this.getNodeParameter('entryId', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/balance_history/entries/${entryId}`);
                    }
                    if (operation === 'deleteForAccount') {
                        const accountType = this.getNodeParameter('account_type', i);
                        const accountId = this.getNodeParameter('account_id', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/balance_history/${accountType}/${accountId}`);
                    }
                    if (operation === 'getAll') {
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/balance_history`, {}, qs);
                    }
                    if (operation === 'getForAccount') {
                        const accountType = this.getNodeParameter('account_type', i);
                        const accountId = this.getNodeParameter('account_id', i);
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/balance_history/${accountType}/${accountId}`, {}, qs);
                    }
                    if (operation === 'updateForAccount') {
                        const accountType = this.getNodeParameter('account_type', i);
                        const accountId = this.getNodeParameter('account_id', i);
                        const body = {};
                        const balancesRaw = this.getNodeParameter('balances', i);
                        try {
                            body.balances = JSON.parse(balancesRaw);
                        }
                        catch {
                            throw new Error('Invalid JSON in "Balance Entries (JSON)"');
                        }
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/balance_history/${accountType}/${accountId}`, body);
                    }
                    if (operation === 'getCryptoSynced') {
                        const csAccountId = this.getNodeParameter('cryptoSyncedAccountId', i);
                        const csSymbol = this.getNodeParameter('cryptoSyncedSymbol', i);
                        const qs = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(qs, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'GET', `/balance_history/crypto_synced/${csAccountId}/${csSymbol}`, {}, qs);
                    }
                    if (operation === 'updateCryptoSynced') {
                        const csAccountId = this.getNodeParameter('cryptoSyncedAccountId', i);
                        const csSymbol = this.getNodeParameter('cryptoSyncedSymbol', i);
                        const body = {};
                        const balancesRaw = this.getNodeParameter('balances', i);
                        try {
                            body.balances = JSON.parse(balancesRaw);
                        }
                        catch {
                            throw new Error('Invalid JSON in "Balance Entries (JSON)"');
                        }
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/balance_history/crypto_synced/${csAccountId}/${csSymbol}`, body);
                    }
                    if (operation === 'deleteCryptoSynced') {
                        const csAccountId = this.getNodeParameter('cryptoSyncedAccountId', i);
                        const csSymbol = this.getNodeParameter('cryptoSyncedSymbol', i);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'DELETE', `/balance_history/crypto_synced/${csAccountId}/${csSymbol}`);
                    }
                    if (operation === 'updateDeletedDetails') {
                        const delAccountId = this.getNodeParameter('deletedAccountId', i);
                        const body = {};
                        const additionalFields = this.getNodeParameter('additionalFields', i, {});
                        for (const k of Object.keys(additionalFields)) {
                            if (additionalFields[k] === '')
                                delete additionalFields[k];
                        }
                        Object.assign(body, additionalFields);
                        responseData = await GenericFunctions_1.lunchMoneyApiRequest.call(this, 'PUT', `/balance_history/deleted/${delAccountId}/details`, body);
                    }
                }
                const executionData = this.helpers.constructExecutionMetaData(this.helpers.returnJsonArray(responseData), { itemData: { item: i } });
                returnData.push(...executionData);
            }
            catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({
                        json: { error: error.message },
                        pairedItem: i,
                    });
                    continue;
                }
                throw error;
            }
        }
        return [returnData];
    }
}
exports.LunchMoney = LunchMoney;
//# sourceMappingURL=LunchMoney.node.js.map