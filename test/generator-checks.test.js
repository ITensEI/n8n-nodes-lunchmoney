const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { computeFieldDivergence, resolveSchema } = require('../scripts/spec-fields');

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
