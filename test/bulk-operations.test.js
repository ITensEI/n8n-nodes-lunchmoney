const assert = require('node:assert/strict');
const test = require('node:test');

const { LunchMoney } = require('../dist/nodes/LunchMoney/LunchMoney.node.js');

const BASE = 'https://api.lunchmoney.dev/v2';

// The generator takes the batch size from the spec, so the tests do too.
const BATCH = require('../lm-endpoints.json')
	.endpoints.find((e) => e.operationId === 'deleteTransactions')
	.bodyProps.find((f) => f.name === 'ids').maxItems;

// One parameter object per input item. `respond` answers each request.
async function run(items, { continueOnFail = false, respond = () => ({}) } = {}) {
	const requests = [];
	const context = {
		continueOnFail: () => continueOnFail,
		getCredentials: async () => ({ useMockServer: false }),
		getInputData: () => items.map(() => ({ json: {} })),
		getNode: () => ({ name: 'Lunch Money' }),
		getNodeParameter(name, item, ...fallback) {
			if (name in items[item]) return structuredClone(items[item][name]);
			if (fallback.length) return fallback[0];
			throw new Error(`Missing test parameter: ${name}`);
		},
		helpers: {
			constructExecutionMetaData: (data, { itemData }) =>
				data.map((entry) => ({ ...entry, pairedItem: itemData.item })),
			returnJsonArray: (data) => (Array.isArray(data) ? data : [data]).map((json) => ({ json })),
			async requestWithAuthentication(_credential, options) {
				const request = structuredClone({
					method: options.method,
					path: options.uri.replace(BASE, ''),
					qs: options.qs,
					body: options.body,
				});
				requests.push(request);
				return respond(request, requests.length - 1);
			},
		},
	};
	try {
		const [output] = await new LunchMoney().execute.call(context);
		return { output, requests };
	} catch (error) {
		error.requests = requests;
		throw error;
	}
}

const many = (count, build) => Array.from({ length: count }, (_, i) => build(i));

const create = (extra = {}, inBulk = true) => ({
	resource: 'transaction',
	operation: 'create',
	...(inBulk === null ? {} : { createInBulk: inBulk }),
	date: '2024-01-15',
	amount: '25.00',
	payee: 'Payee',
	additionalFields: {},
	...extra,
});
const update = (id, additionalFields = { notes: 'n' }) => ({
	resource: 'transaction',
	operation: 'updateMany',
	transactionId: id,
	additionalFields,
});
const remove = (ids) => ({ resource: 'transaction', operation: 'deleteMany', ids });

const echoUpdate = (request) => ({ transactions: request.body.transactions.map(({ id }) => ({ id })) });
const failRequest = (index, respond = () => ({})) => (request, n) => {
	if (n === index) throw new Error(`request ${n} failed`);
	return respond(request);
};

for (const [count, sizes] of [
	[1, [1]],
	[BATCH, [BATCH]],
	[BATCH + 1, [BATCH, 1]],
	[2 * BATCH + 1, [BATCH, BATCH, 1]],
]) {
	test(`Create in Bulk sends ${count} item(s) as ${sizes.length} request(s)`, async () => {
		const { output, requests } = await run(
			many(count, (i) => create({ payee: `p${i}` })),
			{ respond: (request) => ({ transactions: request.body.transactions, skipped_duplicates: [] }) },
		);
		assert.deepEqual(requests.map((r) => r.body.transactions.length), sizes);
		assert.equal(requests.flatMap((r) => r.body.transactions)[count - 1].payee, `p${count - 1}`);
		assert.equal(output.length, sizes.length);
		assert.deepEqual(output[0].json.skipped_duplicates, []);
		assert.deepEqual(
			output.flatMap((o) => o.pairedItem.map((p) => p.item)),
			many(count, (i) => i),
		);
	});

	test(`Update Many sends ${count} item(s) as ${sizes.length} request(s)`, async () => {
		const { output, requests } = await run(
			many(count, (i) => update(String(i + 1))),
			{ respond: echoUpdate },
		);
		assert.deepEqual(requests.map((r) => r.body.transactions.length), sizes);
		assert.ok(requests.every((r) => r.method === 'PUT' && r.path === '/transactions'));
		assert.equal(output.length, count);
		assert.ok(output.every((o) => o.json.id === o.pairedItem.item + 1));
	});

	test(`Delete Many sends ${count} item(s) as ${sizes.length} request(s)`, async () => {
		const { output, requests } = await run(many(count, (i) => remove(String(i + 1))));
		assert.deepEqual(requests.map((r) => r.body.ids.length), sizes);
		assert.ok(requests.every((r) => r.method === 'DELETE' && r.path === '/transactions'));
		assert.equal(output.length, count);
		assert.deepEqual(output[count - 1], {
			json: { deleted: true, ids: [count] },
			pairedItem: { item: count - 1 },
		});
	});
}

for (const inBulk of [false, true]) {
	test(`Create sends no payee when Payee is empty (in bulk: ${inBulk})`, async () => {
		for (const payee of ['', null, undefined]) {
			const { requests } = await run([create({ payee }, inBulk)]);
			assert.equal(requests.length, 1);
			assert.deepEqual(requests[0].body.transactions, [{ date: '2024-01-15', amount: '25.00' }]);
		}
		const { requests } = await run([create({ payee: 'Shop' }, inBulk)]);
		assert.equal(requests[0].body.transactions[0].payee, 'Shop');
	});
}

test('Supported Currencies sends the picked codes, still reads JSON text, and drops an empty pick', async () => {
	const settings = (value) => ({
		resource: 'user',
		operation: 'updateAccountSettings',
		additionalFields: { locale: 'en-US', supported_currencies: value },
	});
	for (const [value, sent] of [
		[['usd', 'cad'], ['usd', 'cad']],
		['["usd"]', ['usd']],
		[[], undefined],
		['', undefined],
	]) {
		const { requests } = await run([settings(value)]);
		assert.equal(requests[0].body.locale, 'en-US');
		assert.deepEqual(requests[0].body.supported_currencies, sent);
	}
});

const everyOption = {
	apply_rules: true,
	skip_duplicates: false,
	skip_balance_update: true,
	external_id: '123',
	category_id: '42',
	manual_account_id: '7',
	recurring_id: '9',
	tag_ids: '1, 2',
	notes: '',
	original_name: null,
	custom_metadata: '{"a":"1"}',
};

test('Create in Bulk off sends one request per item and reads false when absent', async () => {
	for (const inBulk of [false, null]) {
		const items = [create({ additionalFields: everyOption }, inBulk), create({}, inBulk)];
		if (inBulk === null) assert.equal('createInBulk' in items[0], false);
		const { requests, output } = await run(items);
		assert.equal(requests.length, 2);
		assert.equal(requests[1].body.transactions.length, 1);
		assert.equal(output.length, 2);
	}
});

test('a transaction is built the same with Create in Bulk off and on', async () => {
	const off = await run([create({ additionalFields: everyOption }, false)]);
	const on = await run([create({ additionalFields: everyOption }, true)]);
	assert.equal(JSON.stringify(on.requests[0].body), JSON.stringify(off.requests[0].body));
	assert.deepEqual(off.requests[0].body, {
		transactions: [
			{
				date: '2024-01-15',
				amount: '25.00',
				payee: 'Payee',
				external_id: '123',
				category_id: 42,
				manual_account_id: 7,
				recurring_id: 9,
				tag_ids: [1, 2],
				original_name: null,
				custom_metadata: { a: '1' },
			},
		],
		apply_rules: true,
		skip_duplicates: false,
		skip_balance_update: true,
	});
});

test('Create in Bulk refuses differing request-level options before sending', async () => {
	for (const second of [{ apply_rules: false }, {}]) {
		for (const continueOnFail of [false, true]) {
			await assert.rejects(
				run(
					[
						create({ additionalFields: { apply_rules: true } }),
						create({ additionalFields: second }),
					],
					{ continueOnFail },
				),
				(error) => /items 0 and 1 differ on "Apply Rules"/.test(error.message) && error.requests.length === 0,
			);
		}
	}
});

const badCases = [
	['Create in Bulk', () => create(), () => create({ additionalFields: { custom_metadata: '{' } }), new RegExp(`Item ${2 * BATCH}: Invalid JSON`)],
	['Update Many (ID)', (i) => update(i + 1), () => update('12a'), new RegExp(`Item ${2 * BATCH}: Transaction ID must be a whole number, got "12a"`)],
	['Update Many (no field)', (i) => update(i + 1), () => update(5 * BATCH, { notes: '' }), new RegExp(`Item ${2 * BATCH}: No field to update`)],
	['Update Many (same ID)', (i) => update(i + 1), () => update(1), new RegExp(`Item ${2 * BATCH}: Transaction ID 1 is already updated by item 0`)],
	['Delete Many', (i) => remove(i + 1), () => remove('3, 12a'), new RegExp(`Item ${2 * BATCH}: Transaction ID must be a whole number, got " 12a"`)],
];

for (const [label, good, bad, message] of badCases) {
	test(`${label}: a bad item throws before the first request`, async () => {
		const items = [...many(2 * BATCH, good), bad()];
		await assert.rejects(run(items), (error) => message.test(error.message) && error.requests.length === 0);
	});

	test(`${label}: with Continue On Fail the bad item errors and the rest are sent`, async () => {
		const items = [...many(2 * BATCH, good), bad()];
		const { output, requests } = await run(items, {
			continueOnFail: true,
			respond: (request) =>
				request.method === 'PUT' ? echoUpdate(request) : {},
		});
		assert.equal(requests.length, 2);
		const errors = output.filter((o) => o.json.error);
		assert.equal(errors.length, 1);
		assert.match(errors[0].json.error, message);
		assert.deepEqual(errors[0].pairedItem, { item: 2 * BATCH });
	});
}

for (const [label, build, respond] of [
	['Create in Bulk', () => create(), (request) => ({ transactions: request.body.transactions })],
	['Update Many', (i) => update(i + 1), echoUpdate],
	['Delete Many', (i) => remove(i + 1), () => ({})],
]) {
	test(`${label}: a failed request stops the node`, async () => {
		await assert.rejects(
			run(many(2 * BATCH + 1, build), { respond: failRequest(1, respond) }),
			(error) => error.requests.length === 2,
		);
	});

	test(`${label}: with Continue On Fail a failed batch errors per item and later ones run`, async () => {
		const { output, requests } = await run(many(2 * BATCH + 1, build), {
			continueOnFail: true,
			respond: failRequest(1, respond),
		});
		assert.equal(requests.length, 3);
		const errors = output.filter((o) => o.json.error);
		assert.equal(errors.length, BATCH);
		assert.deepEqual(errors[0].pairedItem, { item: BATCH });
		assert.deepEqual(errors[BATCH - 1].pairedItem, { item: 2 * BATCH - 1 });
		assert.ok(output.length > errors.length);
	});
}

test('Delete Many combines, de-duplicates and pairs IDs', async () => {
	const { output, requests } = await run([
		remove('3, 1,3,'),
		remove([1, '2']),
		remove(3),
	]);
	assert.deepEqual(requests.map((r) => r.body), [{ ids: [3, 1, 2] }]);
	assert.deepEqual(output, [
		{ json: { deleted: true, ids: [3, 1] }, pairedItem: { item: 0 } },
		{ json: { deleted: true, ids: [1, 2] }, pairedItem: { item: 1 } },
		{ json: { deleted: true, ids: [3] }, pairedItem: { item: 2 } },
	]);
});

test('Delete Many sends nothing for any value that is not a whole number', async () => {
	for (const value of ['12a', '1.5', '-1', '1e3', '0x10', '', ' , ', 1.5, -1, NaN, null, undefined, true, {}, [], [''], ['1,2'], [1, '12a'], '9007199254740993']) {
		await assert.rejects(
			run([remove('1'), { resource: 'transaction', operation: 'deleteMany', ids: value }]),
			(error) => /Item 1: /.test(error.message) && error.requests.length === 0,
			`accepted ${String(value)}`,
		);
	}
});

test('Delete Many never reports an item deleted when one of its IDs was not', async () => {
	const ids = many(BATCH + 1, (i) => i + 1);
	const { output } = await run([remove(ids.slice(0, BATCH - 1)), remove([BATCH, BATCH + 1])], {
		continueOnFail: true,
		respond: failRequest(1),
	});
	assert.equal(output[0].json.deleted, true);
	assert.equal(output[1].json.deleted, undefined);
	assert.match(output[1].json.error, new RegExp(`already deleted from this item: ${BATCH}`));
});

test('Update Many has the Update handling without update_balance, and keeps null', async () => {
	const { requests } = await run(
		[
			update(' 5 ', {
				category_id: null,
				notes: null,
				external_id: '123',
				amount: '4.50',
				recurring_id: '9',
				tag_ids: '1,2',
				additional_tag_ids: '3',
				custom_metadata: '{"a":1}',
				payee: '',
			}),
		],
		{ respond: echoUpdate },
	);
	assert.deepEqual(requests[0].body, {
		transactions: [
			{
				id: 5,
				category_id: null,
				notes: null,
				external_id: '123',
				amount: '4.50',
				recurring_id: 9,
				tag_ids: [1, 2],
				additional_tag_ids: [3],
				custom_metadata: { a: 1 },
			},
		],
	});
	const names = new LunchMoney().description.properties
		.find((p) => p.name === 'additionalFields' && p.displayOptions.show.operation.includes('updateMany'))
		.options.map((o) => o.name);
	assert.equal(names.includes('update_balance'), false);
	assert.equal(names.length, 14);
});

test('numeric text is converted only for fields the spec types as numbers', async () => {
	const cases = [
		['42', 42],
		['-3', -3],
		['12.5', '12.5'],
		['12a', '12a'],
		[' 42', ' 42'],
		['9007199254740993', '9007199254740993'],
		[null, null],
		[7, 7],
	];
	for (const [input, sent] of cases) {
		const { requests } = await run([
			{ resource: 'transaction', operation: 'update', transactionId: 1, additionalFields: { category_id: input, external_id: '123', amount: '5' } },
		]);
		assert.deepEqual(requests[0].body, { category_id: sent, external_id: '123', amount: '5' }, String(input));
	}
});

test('numeric text is converted on the other JSON bodies with number fields', async () => {
	const cases = [
		[{ resource: 'category', operation: 'create', name: 'n', additionalFields: { group_id: '3', order: '4' } }, { name: 'n', group_id: 3, order: 4 }],
		[{ resource: 'category', operation: 'update', categoryId: 1, additionalFields: { group_id: '3', order: '4' } }, { group_id: 3, order: 4 }],
		[{ resource: 'user', operation: 'updateUserAccountSettings', additionalFields: { default_manual_account_id: '8' } }, { default_manual_account_id: 8 }],
		[{ resource: 'transaction', operation: 'createGroup', date: '2024-01-15', payee: 'p', ids: '1,2', additionalFields: { category_id: '3' } }, { date: '2024-01-15', payee: 'p', ids: [1, 2], category_id: 3 }],
		[{ resource: 'budget', operation: 'upsert', start_date: '2024-01-01', category_id: '3', amount: '10', additionalFields: {} }, { start_date: '2024-01-01', category_id: 3, amount: '10' }],
	];
	for (const [parameters, body] of cases) {
		const { requests } = await run([parameters]);
		assert.deepEqual(requests[0].body, body, `${parameters.resource}.${parameters.operation}`);
	}
});

test('Include Files and Keep History are sent only when added', async () => {
	for (const [operation, resource, idName, option] of [
		['get', 'transaction', 'transactionId', 'include_files'],
		['deleteManual', 'crypto', 'cryptoId', 'keep_history'],
	]) {
		// A saved 1.1.0 workflow has no additionalFields at all here.
		const old = await run([{ resource, operation, [idName]: 5 }]);
		assert.equal(old.requests[0].qs, undefined);
		const unset = await run([{ resource, operation, [idName]: 5, additionalFields: {} }]);
		assert.equal(unset.requests[0].qs, undefined);
		for (const value of [true, false]) {
			const set = await run([{ resource, operation, [idName]: 5, additionalFields: { [option]: value } }]);
			assert.deepEqual(set.requests[0].qs, { [option]: value });
		}
	}
});

test('Create Cryptocurrency posts the CoinGecko URL', async () => {
	const coingecko_url = 'https://www.coingecko.com/en/coins/cardano';
	const { requests } = await run([{ resource: 'crypto', operation: 'createCryptocurrency', coingecko_url }]);
	assert.deepEqual(requests[0], { method: 'POST', path: '/cryptocurrencies', qs: undefined, body: { coingecko_url } });
});

test('gathered operations reject tag text that is not a whole number', async () => {
	for (const [name, value] of [
		['tag_ids', 'abc'],
		['tag_ids', '12a'],
		['tag_ids', '1, 2b'],
		['tag_ids', ','],
		['tag_ids', [1, '']],
		['tag_ids', true],
		['additional_tag_ids', '1.5'],
	]) {
		for (const items of [[update(1, { [name]: value })], [create({ additionalFields: { [name]: value } })]]) {
			await assert.rejects(
				run(items, { respond: () => ({ transactions: [] }) }),
				(error) =>
					error.message.startsWith(`Item 0: Tag IDs (${name}) `) && error.requests.length === 0,
				`accepted ${JSON.stringify(value)}`,
			);
		}
	}
});

test('gathered operations take tag IDs as a number, text or array', async () => {
	for (const [value, sent] of [
		[5, [5]],
		['1, 2,', [1, 2]],
		[[3, '4'], [3, 4]],
		[[], []],
	]) {
		const { requests } = await run([update(1, { tag_ids: value, additional_tag_ids: value })], {
			respond: echoUpdate,
		});
		assert.deepEqual(requests[0].body.transactions, [{ id: 1, tag_ids: sent, additional_tag_ids: sent }]);
	}
	const { requests } = await run([update(1, { tag_ids: '', notes: 'n' })], { respond: echoUpdate });
	assert.deepEqual(requests[0].body.transactions, [{ id: 1, notes: 'n' }]);
});

for (const [label, verb, build, respond] of [
	['Create in Bulk', 'created', () => create(), (request) => ({ transactions: request.body.transactions })],
	['Update Many', 'updated', (i) => update(i + 1), echoUpdate],
	['Delete Many', 'deleted', (i) => remove(i + 1), () => undefined],
]) {
	test(`${label}: an error after a successful request says what was already ${verb}`, async () => {
		const failure = async (failing) => {
			try {
				await run(many(2 * BATCH + 1, build), { respond: failRequest(failing, respond) });
			} catch (error) {
				return error;
			}
			assert.fail('did not throw');
		};
		const first = await failure(0);
		assert.doesNotMatch(first.message, /already|rolled back/);
		const third = await failure(2);
		assert.equal(third.constructor.name, 'NodeApiError');
		assert.ok(
			third.message.endsWith(
				` (${2 * BATCH} transaction(s) were already ${verb} by earlier requests and are not rolled back)`,
			),
			third.message,
		);
	});
}

test('Update Many returns a success response without a transactions list as it is', async () => {
	const { output } = await run([update(1), update(2)], { respond: () => ({ ok: true }) });
	assert.deepEqual(output, [{ json: { ok: true }, pairedItem: [{ item: 0 }, { item: 1 }] }]);
});

for (const [label, build, respond, order] of [
	['Create in Bulk', () => create(), (request) => ({ transactions: request.body.transactions }), [[0, 2], 1]],
	// The response lists the transactions the other way round.
	['Update Many', (i) => update(i + 1), (request) => ({ transactions: echoUpdate(request).transactions.reverse() }), [0, 1, 2]],
	['Delete Many', (i) => remove(i + 1), () => undefined, [0, 1, 2]],
]) {
	test(`${label}: outputs follow the order of the input items`, async () => {
		const bad = { ...build(1), transactionId: 'x', ids: 'x', additionalFields: { tag_ids: 'x' } };
		const { output } = await run([build(0), bad, build(2)], { continueOnFail: true, respond });
		assert.deepEqual(
			output.map(({ pairedItem }) =>
				Array.isArray(pairedItem) ? pairedItem.map((p) => p.item) : pairedItem.item,
			),
			order,
		);
	});
}
