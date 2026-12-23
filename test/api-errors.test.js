const assert = require('node:assert/strict');
const test = require('node:test');

const { NodeApiError } = require('n8n-workflow');
const {
	lunchMoneyApiRequest,
	lunchMoneyApiRequestMultipart,
} = require('../dist/nodes/LunchMoney/GenericFunctions.js');

const NODE = { name: 'Lunch Money', type: 'n8n-nodes-lunch-money.lunchMoney' };

// Response bodies as returned by the mock server.
const SEVERAL_ENTRIES = {
	message: 'Invalid Request Body',
	errors: [
		{ errMsg: 'transactions[0] is missing a date.', transaction_index: 0 },
		{ errMsg: 'transactions[0] is missing an amount.', transaction_index: 0 },
	],
};
const ONE_ENTRY = {
	message: 'Not Found',
	errors: [{ errMsg: 'There is no transaction with the id 1.' }],
};

// What n8n 3.6.8 rejects with: its own NodeApiError around the HTTP error, which carries
// the parsed response body as `error`. There is no `response.body` on either of them.
function n8nError(status, body) {
	const httpError = new Error(`${status} - ${JSON.stringify(body)}`);
	Object.assign(httpError, {
		status,
		statusCode: status,
		error: body,
		response: { headers: {}, status, statusText: '' },
	});
	return new NodeApiError(NODE, httpError);
}

// The shape 1.1.0 was written for.
function responseBodyError(body) {
	return Object.assign(new Error('Request failed'), { response: { body } });
}

async function thrownBy(rejection, send = lunchMoneyApiRequest) {
	const context = {
		getCredentials: async () => ({ useMockServer: true }),
		getNode: () => NODE,
		helpers: {
			requestWithAuthentication: async () => {
				throw rejection;
			},
		},
	};
	try {
		await send.call(context, 'POST', '/transactions', { transactions: [] });
	} catch (error) {
		assert.ok(error instanceof NodeApiError);
		return error;
	}
	assert.fail('The request should have thrown');
}

const SEVERAL_MESSAGE =
	'Invalid Request Body: transactions[0] is missing a date.; transactions[0] is missing an amount.';

for (const send of [lunchMoneyApiRequest, lunchMoneyApiRequestMultipart]) {
	test(`${send.name} reports every errors entry of an n8n error`, async () => {
		const error = await thrownBy(n8nError(400, SEVERAL_ENTRIES), send);

		assert.equal(error.message, SEVERAL_MESSAGE);
		assert.equal(error.description, undefined);
		assert.equal(error.httpCode, '400');
	});
}

test('a message and one entry are both reported', async () => {
	const error = await thrownBy(n8nError(404, ONE_ENTRY));

	assert.equal(error.message, 'Not Found: There is no transaction with the id 1.');
});

test('a response with only a message reads as that message', async () => {
	const error = await thrownBy(n8nError(400, { message: 'Only a message here' }));

	assert.equal(error.message, 'Only a message here');
});

test('entries without a message are all reported', async () => {
	const one = await thrownBy(n8nError(400, { errors: [{ errMsg: 'first' }] }));
	const two = await thrownBy(n8nError(400, { errors: [{ errMsg: 'first' }, { errMsg: 'second' }] }));

	assert.equal(one.message, 'first');
	assert.equal(two.message, 'first; second');
});

test('repeated entries and entries without errMsg are skipped', async () => {
	const error = await thrownBy(
		n8nError(400, {
			message: 'Bad',
			errors: [{ errMsg: 'Bad' }, { errMsg: 'first' }, {}, null, { errMsg: 'first' }],
		}),
	);
	const empty = await thrownBy(n8nError(400, { message: 'Bad', errors: [{}] }));

	assert.equal(error.message, 'Bad: first');
	assert.equal(empty.message, 'Bad');
});

test('a body that is not JSON keeps the n8n error text', async () => {
	const error = await thrownBy(n8nError(404, '<pre>Cannot GET</pre>'));

	assert.equal(error.message, 'The resource you are requesting could not be found');
	assert.equal(error.description, '<pre>Cannot GET</pre>');
});

test('the response.body shape is still read, parsed or as text', async () => {
	for (const body of [SEVERAL_ENTRIES, JSON.stringify(SEVERAL_ENTRIES)]) {
		const error = await thrownBy(responseBodyError(body));
		assert.equal(error.message, SEVERAL_MESSAGE);
	}

	const text = await thrownBy(responseBodyError('upstream unavailable'));
	assert.equal(text.message, 'upstream unavailable');
});

test('an error with no response keeps its own message', async () => {
	const error = await thrownBy(new Error('socket hang up'));

	assert.equal(error.message, 'socket hang up');
});
