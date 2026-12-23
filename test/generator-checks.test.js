const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const { computeFieldDivergence, resolveSchema } = require('../scripts/spec-fields');

const root = path.join(__dirname, '..');
const overrides = require('../overrides.json');
const { endpoints } = require('../lm-endpoints.json');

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

test('every spec operation has a reviewed override and no field divergence', () => {
	assert.deepEqual(overrides.excludeOperationIds, []);
	for (const endpoint of endpoints) {
		const override = overrides.operations[endpoint.operationId];
		assert.ok(override, endpoint.operationId);
		assert.ok(override.fields || override.fieldsFromSpec, endpoint.operationId);
		if (!override.fields) continue;
		const handlerOnly = new Set(overrides.handlerOnlyFieldsByOperation[endpoint.operationId] || []);
		assert.equal(computeFieldDivergence(endpoint, override, handlerOnly), null, endpoint.operationId);
	}
});

test('a new or dropped bulk update item property is reported as drift', () => {
	const endpoint = structuredClone(endpoints.find((e) => e.operationId === 'updateTransactions'));
	const items = endpoint.bodyProps[0].itemProps;
	items.push({ name: 'brand_new', type: 'string', required: false, updatable: true });
	items.splice(items.findIndex((f) => f.name === 'notes'), 1);
	assert.deepEqual(computeFieldDivergence(endpoint, overrides.operations.updateTransactions, new Set()), {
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
