// The built node must offer what the spec describes: every field, with the same
// required flag and the same values. This reads the node's own description, not
// overrides.json, so a field the generator drops is caught as well.
const assert = require('node:assert/strict');
const test = require('node:test');

const { LunchMoney } = require('../dist/nodes/LunchMoney/LunchMoney.node.js');
const { endpoints } = require('../lm-endpoints.json');
const overrides = require('../overrides.json');
const { computeFieldDivergence, specFieldCandidates } = require('../scripts/spec-fields');

// The sync job runs the tests before it opens its PR, with a new spec and the old
// dist. Drift must not stop that PR: it is listed there, and CI fails on the PR.
const skip = process.env.GITHUB_WORKFLOW === 'Spec sync' ? 'drift is reported in the sync PR' : false;

const { properties } = new LunchMoney().description;

function shownFields(resource, operation) {
	const fields = new Map();
	for (const property of properties) {
		const show = property.displayOptions?.show;
		if (!show?.operation?.includes(operation) || !show.resource?.includes(resource)) continue;
		const list = property.name === 'additionalFields' ? property.options : [property];
		for (const field of list) {
			assert.ok(!fields.has(field.name), `${resource}.${operation} shows "${field.name}" twice`);
			fields.set(field.name, field);
		}
	}
	return fields;
}

function differences(operationId, override, endpoint) {
	const fields = shownFields(override.resource, override.value);
	const found = [];
	const pathParams = endpoint.params.filter((param) => param.in === 'path' && fields.has(param.name));
	for (const spec of [...specFieldCandidates(endpoint, override), ...pathParams]) {
		const field = fields.get(spec.name);
		if (!field) {
			found.push(`${operationId}.${spec.name}: not in the node`);
			continue;
		}
		if (!!field.required !== spec.required) {
			found.push(`${operationId}.${spec.name}: required is ${!!field.required}, spec says ${spec.required}`);
		}
		const isList = ['options', 'multiOptions'].includes(field.type);
		const offered = isList ? field.options.map(({ value }) => value).sort() : null;
		const values = spec.enum || spec.itemEnum;
		const allowed = values ? [...values].sort() : null;
		if ((field.type === 'multiOptions') !== !!spec.itemEnum) {
			found.push(`${operationId}.${spec.name}: is ${field.type}, spec ${spec.itemEnum ? 'takes' : 'does not take'} several values`);
		}
		if (JSON.stringify(offered) !== JSON.stringify(allowed)) {
			found.push(`${operationId}.${spec.name}: offers ${JSON.stringify(offered)}, spec says ${JSON.stringify(allowed)}`);
		}
	}
	return found;
}

test('every operation offers the spec fields, required flags and enum values', { skip }, () => {
	const found = [];
	for (const endpoint of endpoints) {
		const override = overrides.operations[endpoint.operationId];
		assert.ok(override, `${endpoint.operationId} has no entry in overrides.json`);
		found.push(...differences(endpoint.operationId, override, endpoint));
	}
	assert.deepEqual(found, []);
});

test('overrides.json has no drift from the spec', { skip }, () => {
	const found = [];
	for (const endpoint of endpoints) {
		const override = overrides.operations[endpoint.operationId];
		if (!override.fields) continue;
		const handlerOnly = new Set(overrides.handlerOnlyFieldsByOperation[endpoint.operationId] || []);
		const divergence = computeFieldDivergence(endpoint, override, handlerOnly);
		if (divergence) found.push({ operationId: endpoint.operationId, ...divergence });
	}
	assert.deepEqual(found, []);
});

test('a required flag or enum that differs from the spec is reported as drift', () => {
	const field = (name, extra = {}) => ({ name, type: 'string', required: false, ...extra });
	const endpoint = {
		params: [field('kind', { in: 'path', required: true, enum: ['a', 'b'] })],
		bodyProps: [
			field('payee'),
			field('amount', { required: true }),
			field('type', { enum: ['x', 'y'] }),
			field('currency', { enum: ['usd'] }),
			field('status', { enum: ['on', 'off'] }),
			field('plain'),
			field('from_spec', { enum: ['p', 'q'] }),
		],
	};
	const override = {
		fields: {
			required: [{ name: 'kind', type: 'options', options: ['a'] }, { name: 'payee', type: 'string' }],
			optional: [
				{ name: 'amount', type: 'string' },
				{ name: 'type', type: 'options', options: ['x', 'z'] },
				{ name: 'currency', type: 'string' },
				{ name: 'status', type: 'options', options: ['off', 'on'] },
				{ name: 'plain', type: 'options', options: ['made up'] },
				{ name: 'from_spec', type: 'options' },
			],
		},
	};
	assert.deepEqual(computeFieldDivergence(endpoint, override, new Set(['kind'])), {
		missingFromOverride: [],
		staleInOverride: [],
		requiredMismatch: ['payee', 'amount'],
		enumMismatch: ['type', 'currency', 'plain', 'kind'],
	});
});
