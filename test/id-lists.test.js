// ID lists in the per-item operations: Create, Create Group and Update.
const assert = require('node:assert/strict');
const test = require('node:test');

const { LunchMoney } = require('../dist/nodes/LunchMoney/LunchMoney.node.js');

const BASE = 'https://api.lunchmoney.dev/v2';

// One parameter object per input item.
async function run(items, { continueOnFail = false } = {}) {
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
				requests.push(
					structuredClone({
						method: options.method,
						path: options.uri.replace(BASE, ''),
						body: options.body,
					}),
				);
				return {};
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

const create = (additionalFields) => ({
	resource: 'transaction',
	operation: 'create',
	date: '2024-01-15',
	amount: '25.00',
	payee: 'Payee',
	additionalFields,
});
const group = (ids, additionalFields = {}) => ({
	resource: 'transaction',
	operation: 'createGroup',
	date: '2024-01-15',
	payee: 'Payee',
	ids,
	additionalFields,
});
const update = (additionalFields) => ({
	resource: 'transaction',
	operation: 'update',
	transactionId: 1,
	additionalFields,
});

// Label, item for a field value, field name in the request, expected request.
const post = (path, body) => ({ method: 'POST', path, body });
const tagTargets = [
	[
		'Create',
		'tag_ids',
		(value) => create({ tag_ids: value, notes: 'n' }),
		(sent) =>
			post('/transactions', {
				transactions: [{ date: '2024-01-15', amount: '25.00', payee: 'Payee', notes: 'n', ...sent }],
			}),
	],
	[
		'Create Group',
		'tag_ids',
		(value) => group('1,2', { tag_ids: value, notes: 'n' }),
		(sent) =>
			post('/transactions/group', {
				date: '2024-01-15',
				payee: 'Payee',
				ids: [1, 2],
				notes: 'n',
				...sent,
			}),
	],
	...['tag_ids', 'additional_tag_ids'].map((name) => [
		'Update',
		name,
		(value) => update({ [name]: value, notes: 'n' }),
		(sent) => ({ method: 'PUT', path: '/transactions/1', body: { notes: 'n', ...sent } }),
	]),
];

const badText = ['groceries', '12a', '1.5', '1,abc', ',', ' , ,'];

// The bad item comes first, so no request at all is allowed before it.
async function refused(item, message, value) {
	await assert.rejects(
		run([item]),
		(error) => message.test(error.message) && error.requests.length === 0,
		`accepted ${JSON.stringify(value)}`,
	);
	const { output, requests } = await run([item], { continueOnFail: true });
	assert.equal(requests.length, 0, `request sent for ${JSON.stringify(value)}`);
	assert.equal(output.length, 1);
	assert.deepEqual(output[0].pairedItem, 0);
	assert.match(output[0].json.error, message);
}

async function sends(item, expected, value) {
	const { requests } = await run([item]);
	assert.deepEqual(requests, [expected], `for ${JSON.stringify(value)}`);
}

for (const [label, name, build, expected] of tagTargets) {
	const field = `${label} ${name}`;

	test(`${field}: text that is not a list of IDs is an error, nothing is sent`, async () => {
		for (const value of badText) {
			await refused(build(value), new RegExp(`Tag IDs \\(${name}\\) must be whole numbers`), value);
		}
	});

	for (const [kind, value, sent] of [
		['a number', 5, [5]],
		['comma text', '5, 6', [5, 6]],
		['an array', [3, '4'], [3, 4]],
		['empty segments', '12,,13', [12, 13]],
		['an empty array', [], []],
	]) {
		test(`${field}: ${kind} is sent as the right list`, async () => {
			await sends(build(value), expected({ [name]: sent }), value);
		});
	}

	test(`${field}: empty text is dropped`, async () => {
		await sends(build(''), expected({}), '');
	});

	test(`${field}: text of only spaces is dropped`, async () => {
		await sends(build('   '), expected({}), '   ');
	});

	test(`${field}: null passes through`, async () => {
		await sends(build(null), expected({ [name]: null }), null);
	});
}

const grouped = (ids) => post('/transactions/group', { date: '2024-01-15', payee: 'Payee', ids });

test('Create Group ids: anything but whole numbers is an error, nothing is sent', async () => {
	for (const value of [...badText, '', '  ', [], [''], 1.5, [1, '12a'], null, true]) {
		await refused(group(value), /Transaction ID/, value);
	}
});

for (const [kind, value, sent] of [
	['a number', 5, [5]],
	['comma text', '5, 6', [5, 6]],
	['an array', [3, '4'], [3, 4]],
	['empty segments', '12,,13,', [12, 13]],
	['duplicates', '7,7,8', [7, 7, 8]],
]) {
	test(`Create Group ids: ${kind} is sent as the right list`, async () => {
		await sends(group(value), grouped(sent), value);
	});
}
