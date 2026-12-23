const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { computeFieldDivergence, extractBodyProps, fillSpecOptions, resolveSchema } = require('../scripts/spec-fields');
const { diffEndpoints, formatChangedEndpoint } = require('../scripts/summarize-changes');

const root = path.join(__dirname, '..');
const overrides = require('../overrides.json');

test('the generator fails, naming the operation, when an override has neither fields key', () => {
	const broken = structuredClone(overrides);
	delete broken.operations.getMe.fields;
	delete broken.operations.getAllTags.fields;
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lm-gen-'));
	const file = path.join(dir, 'overrides.json');
	fs.writeFileSync(file, JSON.stringify(broken));
	const node = path.join(root, 'nodes', 'LunchMoney', 'LunchMoney.node.ts');
	const before = fs.statSync(node).mtimeMs;
	try {
		const result = spawnSync(process.execPath, [path.join(root, 'scripts', 'generate-node.js')], {
			env: { ...process.env, LM_OVERRIDES_PATH: file },
			encoding: 'utf8',
		});
		assert.equal(result.status, 1);
		assert.match(result.stderr, /getMe, getAllTags/);
		assert.equal(fs.statSync(node).mtimeMs, before);
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
});

test('the node is offered to agents as a tool', () => {
	const { LunchMoney } = require('../dist/nodes/LunchMoney/LunchMoney.node.js');
	assert.equal(new LunchMoney().description.usableAsTool, true);
});

test('every override is comparable with the spec and nothing is excluded', () => {
	// Only overrides.json is asserted on: spec drift is reported in the sync PR
	// and must not fail the tests that run before that PR is opened.
	assert.deepEqual(overrides.excludeOperationIds, []);
	for (const [operationId, override] of Object.entries(overrides.operations)) {
		assert.ok(override.fields || override.fieldsFromSpec, operationId);
	}
});

test('a new or dropped bulk update item property is reported as drift', () => {
	const item = (name, extra = {}) => ({ name, type: 'string', required: false, ...extra });
	const endpoint = {
		params: [],
		bodyProps: [
			{
				name: 'transactions',
				itemProps: [
					item('id', { required: true, updatable: false }),
					item('to_base', { updatable: false }),
					item('payee', { updatable: true }),
					item('brand_new', { updatable: true }),
				],
			},
		],
	};
	const override = {
		bodyAdapter: overrides.operations.updateTransactions.bodyAdapter,
		fields: { optional: [{ name: 'payee' }, { name: 'notes' }] },
	};
	assert.deepEqual(computeFieldDivergence(endpoint, override, new Set()), {
		missingFromOverride: ['brand_new'],
		staleInOverride: ['notes'],
	});
});

test('an options field whose spec list or field is gone becomes text and is reported as drift', () => {
	const override = { fields: { optional: [{ name: 'currency', type: 'options' }] } };
	const withSpec = (bodyProps) => ({ params: [], bodyProps });
	const field = { name: 'currency', type: 'string', required: false };

	const listed = fillSpecOptions(withSpec([{ ...field, enum: ['usd'] }]), override);
	assert.deepEqual(listed.optional, [{ name: 'currency', type: 'options', options: ['usd'] }]);

	const unlisted = withSpec([field]);
	assert.deepEqual(fillSpecOptions(unlisted, override).optional, [{ name: 'currency', type: 'string' }]);
	assert.deepEqual(computeFieldDivergence(unlisted, override, new Set()).enumMismatch, ['currency']);

	const gone = withSpec([]);
	assert.deepEqual(fillSpecOptions(gone, override).optional, [{ name: 'currency', type: 'string' }]);
	assert.deepEqual(computeFieldDivergence(gone, override, new Set()).staleInOverride, ['currency']);
});

test('the sync summary names added and removed allowed values', () => {
	const endpoint = (values, itemValues, nested) => ({
		operationId: 'op',
		method: 'PUT',
		path: '/op',
		params: [],
		bodyProps: [
			{ name: 'currency', enum: values },
			{ name: 'currencies', itemEnum: itemValues },
			{ name: 'transactions', itemProps: [{ name: 'status', enum: nested }] },
		],
	});
	const before = endpoint(['usd', 'cad'], ['usd'], ['on']);
	assert.deepEqual(diffEndpoints([before], [structuredClone(before)]).changed, []);

	const { changed } = diffEndpoints([before], [endpoint(['usd', 'xyz'], ['usd', 'xyz'], ['on', 'off'])]);
	assert.equal(changed.length, 1);
	const text = formatChangedEndpoint(changed[0]);
	assert.match(text, /`currency` values: added `xyz`; removed `cad`/);
	assert.match(text, /`currencies` values: added `xyz`\n/);
	assert.match(text, /`transactions\.status` values: added `off`\n/);

	const [dropped] = diffEndpoints([before], [endpoint(undefined, ['usd'], ['on'])]).changed;
	assert.match(formatChangedEndpoint(dropped), /`currency` values: the spec no longer limits them/);
});

test('allowed values on the entries of a list are kept', () => {
	const schema = { properties: { currencies: { type: 'array', items: { $ref: '#/list' } } } };
	const [field] = extractBodyProps(
		{ requestBody: { content: { 'application/json': { schema } } } },
		{ list: { type: 'string', enum: ['usd'] } },
	);
	assert.deepEqual(field.itemEnum, ['usd']);
});

test('allOf members merge their properties and required lists', () => {
	const merged = resolveSchema(
		{
			allOf: [
				{ required: ['id'], properties: { id: { type: 'integer' } } },
				{ properties: { id: { 'x-updatable': false }, notes: { type: 'string' } } },
			],
		},
		{},
	);
	assert.deepEqual(merged.required, ['id']);
	assert.deepEqual(merged.properties, {
		id: { type: 'integer', 'x-updatable': false },
		notes: { type: 'string' },
	});
});
