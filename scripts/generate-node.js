const fs = require('fs');
const path = require('path');

const { endpoints } = JSON.parse(
	fs.readFileSync(path.join(__dirname, '..', 'lm-endpoints.json'), 'utf8'),
);
// LM_OVERRIDES_PATH lets the tests run the generator against a broken copy.
const overrides = JSON.parse(
	fs.readFileSync(process.env.LM_OVERRIDES_PATH || path.join(__dirname, '..', 'overrides.json'), 'utf8'),
);
const { computeFieldDivergence, specFieldCandidates } = require('./spec-fields');

// An override with neither key would never be compared with the spec, so a spec
// change on that operation would go unflagged. Checked before anything is written.
const unchecked = Object.entries(overrides.operations)
	.filter(([, override]) => !override.fields && !override.fieldsFromSpec)
	.map(([operationId]) => operationId);
if (unchecked.length) {
	console.error(
		`ERROR: these operations in overrides.json have neither "fields" nor "fieldsFromSpec": ${unchecked.join(', ')}`,
	);
	process.exit(1);
}

const NODES_DIR = path.join(__dirname, '..', 'nodes', 'LunchMoney');
const DESC_DIR = path.join(NODES_DIR, 'descriptions');

fs.mkdirSync(DESC_DIR, { recursive: true });

for (const reportName of ['.new-operations.json', '.field-divergence.json']) {
	fs.rmSync(path.join(__dirname, '..', reportName), { force: true });
}

// -- Resource -> Operation -> Endpoint mapping (derived from lm-endpoints.json + overrides.json) --
//
// RESOURCE_MAP (operation identity: name/value/action/path/method) is fully
// spec-derived - that generalizes cleanly via tag->resource mapping and
// path+method matching (which also self-corrects stale `opId` references).
//
// FIELDS (per-field UI metadata) is loaded VERBATIM from overrides.json rather
// than auto-derived. The hand-written field lists turned out to be 56
// independent editorial decisions, several of which are wrong relative to the
// live spec (see the "Confirmed live bugs" section in the project's vault
// doc) - a general merge algorithm can't faithfully reproduce *and* fix wrong
// decisions at once. Divergence between an override's fields and the live
// spec's query/body params is instead computed and written to
// .field-divergence.json for the sync PR to surface, so real drift (like
// those bugs) stays visible without the generator silently rewriting
// hand-curated field lists. New spec operations with no override entry still
// get mechanically generated - there's nothing hand-written to get wrong yet.

const tagToResource = {};
for (const [resourceKey, resource] of Object.entries(overrides.resources)) {
	for (const tag of resource.tags) tagToResource[tag] = resourceKey;
}

const excludeOperationIds = new Set(overrides.excludeOperationIds);

function handlerOnlyFieldsForOperation(operationId) {
	return new Set(overrides.handlerOnlyFieldsByOperation[operationId] || []);
}

function toTitleCase(snakeName) {
	return snakeName.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// Splits a camelCase operationId into words, e.g. "getAllCryptoManual" -> ['get','All','Crypto','Manual']
function splitCamelCase(id) {
	return id.match(/[A-Z]?[a-z0-9]+|[A-Z]+(?=[A-Z]|$)/g) || [id];
}

// Best-effort fallback for spec operations with no override entry yet.
// Flagged in .new-operations.json for review rather than trusted silently.
function deriveOperationDisplay(endpoint) {
	const words = splitCamelCase(endpoint.operationId);
	const name = words.map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(' ');
	const value = words.map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1))).join('');
	return { name, value, action: endpoint.summary || name };
}

function deriveFieldType(specField) {
	if (specField.enum) return 'options';
	if (specField.type === 'boolean') return 'boolean';
	if (specField.type === 'array' || specField.type === 'object') return 'json';
	return 'string';
}

function deriveField(specField) {
	const field = {
		name: specField.name,
		displayName: toTitleCase(specField.name),
		type: deriveFieldType(specField),
		desc: specField.description || '',
	};
	if (specField.enum) field.options = specField.enum;
	return field;
}

// overrides.json's `operations` key order reflects the original hand-picked
// operation ordering (e.g. Create, Delete, Get, Get Many, Update) - preserved
// here so the generated dropdown order (and its `default` value) doesn't
// silently reshuffle to spec/YAML declaration order.
const operationOrder = new Map(Object.keys(overrides.operations).map((opId, i) => [opId, i]));

const RESOURCE_MAP = {};
const FIELDS = {};
for (const [resourceKey, resource] of Object.entries(overrides.resources)) {
	RESOURCE_MAP[resourceKey] = { displayName: resource.displayName, operations: [] };
	FIELDS[resourceKey] = {};
	if (resource.idField) FIELDS[resourceKey]._idField = resource.idField;
}

// Operations that gather input items take their per-request maximum from the
// spec's maxItems on the list they send.
function batchSizeFor(endpoint, override) {
	if (!override || !(override.gather || override.bulkSwitch)) return undefined;
	const { arrayField, listField } = override.bodyAdapter || {};
	const list = endpoint.bodyProps.find((field) => field.name === (arrayField || listField));
	if (!list || !list.maxItems) {
		console.error(`ERROR: ${endpoint.operationId} has no maxItems on "${arrayField || listField}" in lm-endpoints.json`);
		process.exit(1);
	}
	return list.maxItems;
}

// Body properties the spec types as numbers. The node's fields are text fields,
// so their values are converted before sending.
function numericFieldsFor(endpoint, override) {
	const numeric = {};
	for (const field of specFieldCandidates({ ...endpoint, params: [] }, override || {})) {
		if (field.type === 'integer' || field.type === 'number') numeric[field.name] = field.type;
	}
	return numeric;
}

// An options field without its own list offers the spec's enum.
function withSpecOptions(endpoint, override) {
	const candidates = specFieldCandidates(endpoint, override);
	const fill = (field) => {
		if (field.type !== 'options' || field.options) return field;
		const specField = candidates.find((candidate) => candidate.name === field.name);
		if (!specField || !specField.enum) {
			console.error(`ERROR: ${endpoint.operationId}.${field.name} has no options and the spec has no enum for it`);
			process.exit(1);
		}
		return { ...field, options: specField.enum };
	};
	const fields = { ...override.fields };
	if (fields.required) fields.required = fields.required.map(fill);
	if (fields.optional) fields.optional = fields.optional.map(fill);
	return fields;
}

const newOperations = [];
const fieldDivergence = [];

for (const endpoint of endpoints) {
	if (excludeOperationIds.has(endpoint.operationId)) continue;

	const tag = endpoint.tags[0];
	const resourceKey = tagToResource[tag];
	if (!resourceKey) {
		console.warn(
			`WARNING: tag "${tag}" (operationId=${endpoint.operationId}) has no resource mapping in overrides.json - skipped. Add it under "resources".`,
		);
		continue;
	}

	const override = overrides.operations[endpoint.operationId];
	let name, value, desc, action;
	if (override) {
		({ name, value, desc, action } = override);
	} else {
		({ name, value, action } = deriveOperationDisplay(endpoint));
		desc = endpoint.summary;
		newOperations.push({ resourceKey, operationId: endpoint.operationId, value, name, method: endpoint.method, path: endpoint.path });
	}

	RESOURCE_MAP[resourceKey].operations.push({
		name,
		value,
		opId: endpoint.operationId,
		method: endpoint.method,
		path: endpoint.path,
		desc,
		action,
		bodyAdapter: override && override.bodyAdapter,
		pagination: override && override.pagination,
		bodyProps: endpoint.bodyProps,
		gather: override && override.gather,
		bulkSwitch: override && override.bulkSwitch,
		batchSize: batchSizeFor(endpoint, override),
		numericFields: numericFieldsFor(endpoint, override),
	});

	if (override && override.fields) {
		FIELDS[resourceKey][value] = withSpecOptions(endpoint, override);

		const divergence = computeFieldDivergence(
			endpoint,
			override,
			handlerOnlyFieldsForOperation(endpoint.operationId),
		);
		if (divergence) {
			fieldDivergence.push({
				resourceKey,
				value,
				operationId: endpoint.operationId,
				...divergence,
			});
		}
	} else if (!override || override.fieldsFromSpec) {
		// New operations and explicitly spec-driven reviewed operations derive
		// their fields from the current API contract.
		const candidates = specFieldCandidates(endpoint, override);
		const required = candidates.filter((c) => c.required).map(deriveField);
		const optional = candidates.filter((c) => !c.required).map(deriveField);
		const fieldsEntry = {};
		if (required.length) fieldsEntry.required = required;
		if (optional.length) fieldsEntry.optional = optional;
		if (Object.keys(fieldsEntry).length) FIELDS[resourceKey][value] = fieldsEntry;
	}
}

// New operations (no entry in operationOrder) sort to the end, in the order encountered.
for (const resource of Object.values(RESOURCE_MAP)) {
	resource.operations.sort((a, b) => (operationOrder.get(a.opId) ?? Infinity) - (operationOrder.get(b.opId) ?? Infinity));
}

if (newOperations.length) {
	fs.writeFileSync(
		path.join(__dirname, '..', '.new-operations.json'),
		JSON.stringify(newOperations, null, '\t') + '\n',
	);
	console.log(`${newOperations.length} new operation(s) had no override - auto-derived, see .new-operations.json for review.\n`);
}
if (fieldDivergence.length) {
	fs.writeFileSync(
		path.join(__dirname, '..', '.field-divergence.json'),
		JSON.stringify(fieldDivergence, null, '\t') + '\n',
	);
	console.log(`${fieldDivergence.length} operation(s) have field divergence from the live spec, see .field-divergence.json for review.\n`);
}

// -- Code generators --

function toFieldProp(field, resource, operations) {
	const prop = {
		displayName: field.displayName,
		name: field.name,
		// number -> string: n8n always renders number fields as 0; use string for truly empty inputs
		type: field.type === 'options' ? 'options' : field.type === 'json' ? 'json' : field.type === 'number' ? 'string' : field.type,
		default: field.default !== undefined ? field.default : field.type === 'boolean' ? false : field.type === 'json' ? '[]' : '',
		description: field.desc,
		displayOptions: {
			show: {
				resource: [resource],
				operation: Array.isArray(operations) ? operations : [operations],
			},
		},
	};
	if (field.required) prop.required = true;
	if (field.placeholder) prop.placeholder = field.placeholder;
	if (field.type === 'options' && field.options) {
		prop.options = field.options.map(o => ({ name: o.charAt(0).toUpperCase() + o.slice(1).replace(/_/g, ' '), value: o }));
	}
	return prop;
}

function generateDescriptionFile(resourceKey) {
	const resource = RESOURCE_MAP[resourceKey];
	const fields = FIELDS[resourceKey] || {};
	const varBase = resourceKey.charAt(0).toUpperCase() + resourceKey.slice(1);

	let code = `import type { INodeProperties } from 'n8n-workflow';\n\n`;

	// Operations array
	code += `export const ${resourceKey}Operations: INodeProperties[] = [\n`;
	code += `\t{\n`;
	code += `\t\tdisplayName: 'Operation',\n`;
	code += `\t\tname: 'operation',\n`;
	code += `\t\ttype: 'options',\n`;
	code += `\t\tnoDataExpression: true,\n`;
	code += `\t\tdisplayOptions: {\n`;
	code += `\t\t\tshow: {\n`;
	code += `\t\t\t\tresource: ['${resourceKey}'],\n`;
	code += `\t\t\t},\n`;
	code += `\t\t},\n`;
	code += `\t\toptions: [\n`;
	for (const op of resource.operations) {
		code += `\t\t\t{\n`;
		code += `\t\t\t\tname: '${op.name}',\n`;
		code += `\t\t\t\tvalue: '${op.value}',\n`;
		code += `\t\t\t\tdescription: '${op.desc.replace(/'/g, "\\'")}',\n`;
		code += `\t\t\t\taction: '${op.action.replace(/'/g, "\\'")}',\n`;
		code += `\t\t\t},\n`;
	}
	code += `\t\t],\n`;
	code += `\t\tdefault: '${resource.operations[0].value}',\n`;
	code += `\t},\n`;
	code += `];\n\n`;

	// Fields array
	const withBatchSize = (field, op) =>
		op.batchSize ? { ...field, desc: field.desc.replace('{batchSize}', String(op.batchSize)) } : field;
	code += `export const ${resourceKey}Fields: INodeProperties[] = [\n`;

	// ID field (if exists)
	if (fields._idField) {
		const idF = fields._idField;
		const prop = {
			displayName: idF.displayName,
			name: idF.name,
			type: 'string',
			required: true,
			default: '',
			description: `The ID of the ${resource.displayName.toLowerCase()}`,
			displayOptions: {
				show: {
					resource: [resourceKey],
					operation: idF.ops,
				},
			},
		};
		code += `\t${JSON.stringify(prop, null, '\t').replace(/\n/g, '\n\t')},\n`;
	}

	// Operation-specific fields
	for (const op of resource.operations) {
		const opFields = fields[op.value];
		if (!opFields) continue;
		const optional = opFields.optional || [];
		// Limit and Offset are rendered beside Return All, and a topLevel field
		// beside the required ones.
		const additionalFields = optional.filter(
			(field) => !field.topLevel && !(op.pagination && ['limit', 'offset'].includes(field.name)),
		);

		// Standard n8n pagination controls stay outside Additional Fields.
		if (op.pagination) {
			const returnAll = {
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				default: false,
				description: 'Whether to return all results or only up to a given limit',
				displayOptions: {
					show: {
						resource: [resourceKey],
						operation: [op.value],
					},
				},
			};
			const pageField = (name, defaultValue, typeOptions) => ({
				displayName: optional.find((field) => field.name === name).displayName,
				name,
				type: 'number',
				default: defaultValue,
				description: optional.find((field) => field.name === name).desc,
				typeOptions,
				displayOptions: {
					show: {
						resource: [resourceKey],
						operation: [op.value],
						returnAll: [false],
					},
				},
			});
			const limit = pageField('limit', op.pagination.defaultLimit, {
				minValue: op.pagination.minimumLimit,
				maxValue: op.pagination.pageSize,
			});
			const offset = pageField('offset', 0, { minValue: 0 });
			code += `\t${JSON.stringify(returnAll, null, '\t').replace(/\n/g, '\n\t')},\n`;
			code += `\t${JSON.stringify(limit, null, '\t').replace(/\n/g, '\n\t')},\n`;
			code += `\t${JSON.stringify(offset, null, '\t').replace(/\n/g, '\n\t')},\n`;
		}

		// Required fields
		if (opFields.required) {
			for (const f of opFields.required) {
				const prop = toFieldProp(withBatchSize({ ...f, required: true }, op), resourceKey, op.value);
				code += `\t${JSON.stringify(prop, null, '\t').replace(/\n/g, '\n\t')},\n`;
			}
		}

		for (const f of optional.filter((field) => field.topLevel)) {
			const prop = toFieldProp(f, resourceKey, op.value);
			code += `\t${JSON.stringify(prop, null, '\t').replace(/\n/g, '\n\t')},\n`;
		}

		if (op.bulkSwitch) {
			const bulkSwitch = {
				displayName: op.bulkSwitch.displayName,
				name: op.bulkSwitch.name,
				type: 'boolean',
				noDataExpression: true,
				default: false,
				description: withBatchSize(op.bulkSwitch, op).desc,
				displayOptions: {
					show: {
						resource: [resourceKey],
						operation: [op.value],
					},
				},
			};
			code += `\t${JSON.stringify(bulkSwitch, null, '\t').replace(/\n/g, '\n\t')},\n`;
		}

		// Optional fields (in additional fields collection)
		if (additionalFields.length > 0) {
			// Additional Fields collection
			const collection = {
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: [resourceKey],
						operation: [op.value],
					},
				},
				options: additionalFields.map(f => {
					const o = {
						displayName: f.displayName,
						name: f.name,
						type: f.type === 'options' ? 'options' : f.type === 'number' ? 'string' : f.type,
						default: f.type === 'boolean' ? false : '',
						description: f.desc,
					};
					if (f.placeholder) o.placeholder = f.placeholder;
					if (f.type === 'options' && f.options) {
						o.options = f.options.map(ov => ({
							name: ov.charAt(0).toUpperCase() + ov.slice(1).replace(/_/g, ' '),
							value: ov,
						}));
					}
					return o;
				}),
			};
			code += `\t${JSON.stringify(collection, null, '\t').replace(/\n/g, '\n\t')},\n`;
		}
	}

	code += `];\n`;

	const fileName = `${varBase}Description.ts`;
	fs.writeFileSync(path.join(DESC_DIR, fileName), code);
	console.log(`  Generated ${fileName}`);
	return { varBase, resourceKey };
}

function generateIndex(resources) {
	let code = '';
	for (const { varBase, resourceKey } of resources) {
		code += `export { ${resourceKey}Operations, ${resourceKey}Fields } from './${varBase}Description';\n`;
	}
	fs.writeFileSync(path.join(DESC_DIR, 'index.ts'), code);
	console.log('  Generated index.ts');
}

function generateMainNode(resources) {
	let imports = `import { NodeConnectionTypes } from 'n8n-workflow';\n`;
	imports += `import type {\n\tIExecuteFunctions,\n\tIDataObject,\n\tINodeExecutionData,\n\tINodeType,\n\tINodeTypeDescription,\n} from 'n8n-workflow';\n\n`;
	imports += `import {\n\tlunchMoneyApiRequest,\n\tlunchMoneyApiRequestAllItems,\n\tlunchMoneyApiRequestMultipart,\n} from './GenericFunctions';\n\n`;

	// Import descriptions
	const importNames = [];
	for (const { resourceKey } of resources) {
		importNames.push(`${resourceKey}Operations`, `${resourceKey}Fields`);
	}
	imports += `import {\n\t${importNames.join(',\n\t')},\n} from './descriptions';\n\n`;

	// Resource options for the main resource selector
	const resourceOptions = resources.map(({ resourceKey }) => {
		const rm = RESOURCE_MAP[resourceKey];
		return `\t\t\t\t{ name: '${rm.displayName}', value: '${resourceKey}' },`;
	}).join('\n');

	// Properties spread
	const propsSpread = resources.map(({ resourceKey }) =>
		`\t\t\t...${resourceKey}Operations,\n\t\t\t...${resourceKey}Fields,`
	).join('\n');

	// Execute method - generate the routing logic
	let executeBody = '';
	for (const { resourceKey } of resources) {
		const rm = RESOURCE_MAP[resourceKey];
		executeBody += `\t\t\t\tif (resource === '${resourceKey}') {\n`;
		for (const op of rm.operations) {
			if (!op.gather) executeBody += generateOperationHandler(resourceKey, op);
		}
		executeBody += `\t\t\t\t}\n\n`;
	}

	// Operations that send many input items per request run once, before the
	// per-item loop.
	let gatheredBody = '';
	const bulkImports = new Set();
	for (const { resourceKey } of resources) {
		for (const op of RESOURCE_MAP[resourceKey].operations) {
			if (op.gather) {
				const fn = `${op.gather}InBulk`;
				bulkImports.add(fn);
				gatheredBody += `\t\tif (resource === '${resourceKey}' && operation === '${op.value}') {\n`;
				gatheredBody += `\t\t\treturn [await ${fn}.call(this, ${bulkOptions(resourceKey, op)})];\n\t\t}\n\n`;
			}
			if (op.bulkSwitch) {
				bulkImports.add('createInBulk');
				gatheredBody += `\t\tif (resource === '${resourceKey}' && operation === '${op.value}' && this.getNodeParameter('${op.bulkSwitch.name}', 0, false) === true) {\n`;
				gatheredBody += `\t\t\treturn [await createInBulk.call(this, ${bulkOptions(resourceKey, op)})];\n\t\t}\n\n`;
			}
		}
	}
	bulkImports.add('coerceNumericFields');
	bulkImports.add('parseIdList');
	bulkImports.add('parseTagFields');
	imports = imports.replace(
		`} from './GenericFunctions';\n`,
		`} from './GenericFunctions';\nimport {\n\t${[...bulkImports].sort().join(',\n\t')},\n} from './BulkFunctions';\n`,
	);

	const code = `${imports}export class LunchMoney implements INodeType {
	description: INodeTypeDescription = {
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
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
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
${resourceOptions}
				],
				default: 'transaction',
			},
${propsSpread}
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

${gatheredBody}		for (let i = 0; i < items.length; i++) {
			try {
				let responseData: any;

${executeBody}
				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(responseData as IDataObject | IDataObject[]),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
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
`;

	fs.writeFileSync(path.join(NODES_DIR, 'LunchMoney.node.ts'), code);
	console.log('  Generated LunchMoney.node.ts');
}

function bulkOptions(resourceKey, op) {
	const options = {
		method: op.method,
		path: op.path,
		batchSize: op.batchSize,
	};
	if (op.method !== 'DELETE') options.numericFields = op.numericFields;
	if (op.bulkSwitch) {
		// Options that exist once per request: every body property beside the list.
		const fields = FIELDS[resourceKey][op.value];
		const all = [...(fields.required || []), ...(fields.optional || [])];
		options.requestFields = {};
		for (const prop of op.bodyProps) {
			if (prop.name === op.bodyAdapter.arrayField) continue;
			const field = all.find((f) => f.name === prop.name);
			options.requestFields[prop.name] = field ? field.displayName : toTitleCase(prop.name);
		}
	}
	return JSON.stringify(options);
}

function generateOperationHandler(resourceKey, op) {
	const fields = FIELDS[resourceKey] || {};
	const idField = fields._idField;
	let code = `\t\t\t\t\tif (operation === '${op.value}') {\n`;

	// Build the API path with substitutions
	let apiPath = op.path;
	let needsId = false;

	// Determine parameter gathering. Path-derived fields (the ID field plus
	// names like groupId/entryId/account_type/deletedAccountId) are consumed
	// below for URL substitution only - several live request-body schemas set
	// additionalProperties: false, so including them in body/qs as well gets
	// the whole request rejected by the API.
	const opFields = fields[op.value] || {};
	const handlerOnlyFields = handlerOnlyFieldsForOperation(op.opId);
	const paginationFields = op.pagination ? new Set(['limit', 'offset']) : new Set();
	const bodyRequired = (opFields.required || []).filter((f) => !handlerOnlyFields.has(f.name));
	const bodyOptional = (opFields.optional || []).filter(
		(f) => !handlerOnlyFields.has(f.name) && !paginationFields.has(f.name) && !f.topLevel,
	);
	const bodyTopLevel = (opFields.optional || []).filter((f) => f.topLevel);
	if (bodyTopLevel.length && (!['POST', 'PUT'].includes(op.method) || opFields._useQs)) {
		console.error(`ERROR: ${op.opId} uses topLevel, which only operations with a JSON body support`);
		process.exit(1);
	}
	const hasRequired = bodyRequired.length > 0;
	const hasOptional = bodyOptional.length > 0;

	// Select non-standard path fields before generic placeholder handling so an
	// operation never reads both its dedicated n8n field and a hidden raw field.
	if (op.value === 'deleteGroup') {
		code += `\t\t\t\t\t\tconst groupId = this.getNodeParameter('groupId', i) as number;\n`;
		apiPath = '/transactions/group/${groupId}';
	}
	if (op.value === 'deleteEntry') {
		code += `\t\t\t\t\t\tconst entryId = this.getNodeParameter('entryId', i) as number;\n`;
		apiPath = '/balance_history/entries/${entryId}';
	}
	if (['getCryptoSynced', 'updateCryptoSynced', 'deleteCryptoSynced'].includes(op.value)) {
		code += `\t\t\t\t\t\tconst csAccountId = this.getNodeParameter('cryptoSyncedAccountId', i) as number;\n`;
		code += `\t\t\t\t\t\tconst csSymbol = this.getNodeParameter('cryptoSyncedSymbol', i) as string;\n`;
		apiPath = '/balance_history/crypto_synced/${csAccountId}/${csSymbol}';
	}
	if (op.value === 'updateDeletedDetails') {
		code += `\t\t\t\t\t\tconst delAccountId = this.getNodeParameter('deletedAccountId', i) as number;\n`;
		apiPath = '/balance_history/deleted/${delAccountId}/details';
	}

	// Handle ID substitution from the standard ID field
	if (idField && idField.ops.includes(op.value) && apiPath.includes('{id}')) {
		code += `\t\t\t\t\t\tconst id = this.getNodeParameter('${idField.name}', i) as number;\n`;
		apiPath = apiPath.replace('{id}', '${id}');
		needsId = true;
	}

	// Handle special path parameters
	if (apiPath.includes('{file_id}')) {
		code += `\t\t\t\t\t\tconst fileId = this.getNodeParameter('fileId', i) as number;\n`;
		apiPath = apiPath.replace('{file_id}', '${fileId}');
	}
	if (apiPath.includes('{transaction_id}')) {
		code += `\t\t\t\t\t\tconst txId = this.getNodeParameter('uploadTransactionId', i) as number;\n`;
		apiPath = apiPath.replace('{transaction_id}', '${txId}');
	}
	if (apiPath.includes('{account_type}')) {
		code += `\t\t\t\t\t\tconst accountType = this.getNodeParameter('account_type', i) as string;\n`;
		apiPath = apiPath.replace('{account_type}', '${accountType}');
	}
	if (apiPath.includes('{account_id}')) {
		code += `\t\t\t\t\t\tconst accountId = this.getNodeParameter('account_id', i) as number;\n`;
		apiPath = apiPath.replace('{account_id}', '${accountId}');
	}

	// Handle {symbol} in path
	if (apiPath.includes('{symbol}')) {
		const symbolParam = (op.value === 'getSyncedBySymbol') ? 'cryptoSymbol' : 'cryptoSyncedSymbol';
		code += `\t\t\t\t\t\tconst symbol = this.getNodeParameter('${symbolParam}', i) as string;\n`;
		apiPath = apiPath.replace('{symbol}', '${symbol}');
	}

	// Attachment upload is multipart/form-data with a binary file, not a JSON
	// body - doesn't fit the generic method-based branching below at all.
	if (op.value === 'uploadAttachment' && resourceKey === 'transaction') {
		code += `\t\t\t\t\t\tconst binaryPropertyName = this.getNodeParameter('binaryPropertyName', i) as string;\n`;
		code += `\t\t\t\t\t\tconst binaryData = this.helpers.assertBinaryData(i, binaryPropertyName);\n`;
		code += `\t\t\t\t\t\tconst fileBuffer = await this.helpers.getBinaryDataBuffer(i, binaryPropertyName);\n`;
		code += `\t\t\t\t\t\tconst multipartBody: IDataObject = {\n`;
		code += `\t\t\t\t\t\t\tfile: {\n`;
		code += `\t\t\t\t\t\t\t\tvalue: fileBuffer,\n`;
		code += `\t\t\t\t\t\t\t\toptions: { filename: binaryData.fileName || 'file', contentType: binaryData.mimeType },\n`;
		code += `\t\t\t\t\t\t\t},\n`;
		code += `\t\t\t\t\t\t};\n`;
		if (bodyOptional.length > 0) {
			code += `\t\t\t\t\t\tconst additionalFields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;\n`;
			code += `\t\t\t\t\t\tfor (const key of Object.keys(additionalFields)) { if (additionalFields[key] === '') delete additionalFields[key]; }\n`;
			code += `\t\t\t\t\t\tObject.assign(multipartBody, additionalFields);\n`;
		}
		code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequestMultipart.call(this, '${op.method}', \`${apiPath}\`, multipartBody);\n`;
		code += `\t\t\t\t\t}\n\n`;
		return code;
	}

	// ID list fields, parsed by the strict helpers in BulkFunctions
	const TAG_FIELDS = new Set(['tag_ids', 'additional_tag_ids']);

	// Fields that are query params even on PUT/POST (e.g. update_balance on PUT /transactions/{id})
	const QS_ON_MUTATION = new Set(['update_balance']);

	// Build body for POST/PUT
	if (op.method === 'POST' || op.method === 'PUT') {
		// Some POST/PUT operations use query string for all params (e.g. POST /plaid_accounts/fetch)
		const allParamsAsQs = !!opFields._useQs;

		if (allParamsAsQs) {
			// All fields go to query string, no body
			code += `\t\t\t\t\t\tconst qs: IDataObject = {};\n`;
			if (hasRequired) {
				for (const f of bodyRequired) {
					code += `\t\t\t\t\t\tqs.${f.name} = this.getNodeParameter('${f.name}', i);\n`;
				}
			}
			if (hasOptional) {
				code += `\t\t\t\t\t\tconst additionalFields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;\n`;
				code += `\t\t\t\t\t\tfor (const k of Object.keys(additionalFields)) { if (additionalFields[k] === '') delete additionalFields[k]; }\n`;
				code += `\t\t\t\t\t\tObject.assign(qs, additionalFields);\n`;
			}
			code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`, {}, qs);\n`;
		} else {
			code += `\t\t\t\t\t\tconst body: IDataObject = {};\n`;

			if (hasRequired) {
				for (const f of bodyRequired) {
					if (f.type === 'json') {
						// JSON fields go directly into body under their API key
						const apiKey = f.name === 'child_transactions' ? 'child_transactions' : f.name;
						const varName = f.name.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
						code += `\t\t\t\t\t\tconst ${varName}Raw = this.getNodeParameter('${f.name}', i) as string;\n`;
						code += `\t\t\t\t\t\ttry { body.${apiKey} = JSON.parse(${varName}Raw); } catch { throw new Error('Invalid JSON in "${f.displayName}"'); }\n`;
					} else if (f.name === 'ids') {
						code += `\t\t\t\t\t\tbody.${f.name} = parseIdList(this.getNodeParameter('${f.name}', i));\n`;
					} else {
						code += `\t\t\t\t\t\tbody.${f.name} = this.getNodeParameter('${f.name}', i);\n`;
					}
				}
			}

			for (const f of bodyTopLevel) {
				code += `\t\t\t\t\t\tconst ${f.name} = this.getNodeParameter('${f.name}', i, '') as string;\n`;
				code += `\t\t\t\t\t\tif (${f.name}) body.${f.name} = ${f.name};\n`;
			}

			if (hasOptional) {
				code += `\t\t\t\t\t\tconst additionalFields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;\n`;
				// Parse JSON fields in additionalFields
				const jsonOptFields = bodyOptional.filter(f => f.type === 'json');
				for (const f of jsonOptFields) {
					code += `\t\t\t\t\t\tif (additionalFields.${f.name} && typeof additionalFields.${f.name} === 'string') {\n`;
					code += `\t\t\t\t\t\t\ttry { additionalFields.${f.name} = JSON.parse(additionalFields.${f.name} as string); } catch { throw new Error('Invalid JSON in "${f.displayName}"'); }\n`;
					code += `\t\t\t\t\t\t}\n`;
				}
				// Convert tag lists in additionalFields
				if (bodyOptional.some(f => TAG_FIELDS.has(f.name))) {
					code += `\t\t\t\t\t\tparseTagFields(additionalFields);\n`;
				}
				// Hoist query-string-only fields out of body
				const qsOptFields = bodyOptional.filter(f => QS_ON_MUTATION.has(f.name));
				if (qsOptFields.length > 0) {
					code += `\t\t\t\t\t\tconst mutationQs: IDataObject = {};\n`;
					for (const f of qsOptFields) {
						code += `\t\t\t\t\t\tif (additionalFields.${f.name} !== undefined) { mutationQs.${f.name} = additionalFields.${f.name}; delete additionalFields.${f.name}; }\n`;
					}
				}
				// Strip empty-string values so unset optional fields are not sent
				code += `\t\t\t\t\t\tfor (const k of Object.keys(additionalFields)) { if (additionalFields[k] === '') delete additionalFields[k]; }\n`;
				code += `\t\t\t\t\t\tObject.assign(body, additionalFields);\n`;
			}

			const numericEntries = [...bodyRequired, ...bodyOptional]
				.filter((f) => op.numericFields[f.name])
				.map((f) => `${f.name}: '${op.numericFields[f.name]}'`);
			if (numericEntries.length) {
				code += `\t\t\t\t\t\tcoerceNumericFields(body, { ${numericEntries.join(', ')} });\n`;
			}

			if (op.bodyAdapter && op.bodyAdapter.arrayField) {
				const arrayField = op.bodyAdapter.arrayField;
				const envelopeFields = op.bodyProps.filter((field) => field.name !== arrayField);
				code += `\t\t\t\t\t\tconst requestBody: IDataObject = { ${arrayField}: [body] };\n`;
				for (const field of envelopeFields) {
					code += `\t\t\t\t\t\tif (body.${field.name} !== undefined) { requestBody.${field.name} = body.${field.name}; delete body.${field.name}; }\n`;
				}
				code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`, requestBody);\n`;
			} else {
				const hasQsFields = hasOptional && bodyOptional.some(f => QS_ON_MUTATION.has(f.name));
				if (hasQsFields) {
					code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`, body, mutationQs);\n`;
				} else {
					code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`, body);\n`;
				}
			}
		}
	} else if (op.method === 'GET') {
		if (hasRequired || hasOptional || op.pagination) {
			code += `\t\t\t\t\t\tconst qs: IDataObject = {};\n`;
			if (hasRequired) {
				for (const f of bodyRequired) {
					code += `\t\t\t\t\t\tqs.${f.name} = this.getNodeParameter('${f.name}', i);\n`;
				}
			}
			if (hasOptional) {
				code += `\t\t\t\t\t\tconst additionalFields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;\n`;
				code += `\t\t\t\t\t\tfor (const k of Object.keys(additionalFields)) { if (additionalFields[k] === '') delete additionalFields[k]; }\n`;
				code += `\t\t\t\t\t\tObject.assign(qs, additionalFields);\n`;
			}
			if (op.pagination) {
				code += `\t\t\t\t\t\tconst returnAll = this.getNodeParameter('returnAll', i) as boolean;\n`;
				code += `\t\t\t\t\t\tif (returnAll) {\n`;
				code += `\t\t\t\t\t\t\tresponseData = await lunchMoneyApiRequestAllItems.call(this, '${op.method}', \`${apiPath}\`, {}, qs, ${op.pagination.pageSize}, '${op.pagination.dataKey}');\n`;
				code += `\t\t\t\t\t\t} else {\n`;
				code += `\t\t\t\t\t\t\tqs.limit = this.getNodeParameter('limit', i) as number;\n`;
				code += `\t\t\t\t\t\t\tqs.offset = this.getNodeParameter('offset', i, 0) as number;\n`;
				code += `\t\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`, {}, qs);\n`;
				code += `\t\t\t\t\t\t}\n`;
			} else {
				code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`, {}, qs);\n`;
			}
		} else {
			code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`);\n`;
		}
		// Unwrap array responses
		const dataKeys = {
			'getAllCategories': 'categories',
			'getAllTags': 'tags',
			'getAllManualAccounts': 'manual_accounts',
			'getAllPlaidAccounts': 'plaid_accounts',
			'getAllTransactions': 'transactions',
			'getAllCryptoManual': 'crypto',
			'getAllCryptoSynced': 'crypto',
			'getAllCryptocurrencies': 'crypto',
			'getAllRecurring': 'recurring_items',
		};
		if (dataKeys[op.opId]) {
			code += `\t\t\t\t\t\tresponseData = responseData.${dataKeys[op.opId]} || responseData;\n`;
		}
	} else if (op.method === 'DELETE') {
		if (hasRequired && !needsId) {
			if (opFields._useQs) {
				// DELETE with query string params (e.g. DELETE /budgets)
				code += `\t\t\t\t\t\tconst qs: IDataObject = {};\n`;
				for (const f of bodyRequired) {
					code += `\t\t\t\t\t\tqs.${f.name} = this.getNodeParameter('${f.name}', i);\n`;
				}
				code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`, {}, qs);\n`;
			} else {
				// DELETE with request body
				code += `\t\t\t\t\t\tconst body: IDataObject = {};\n`;
				for (const f of bodyRequired) {
					code += `\t\t\t\t\t\tbody.${f.name} = this.getNodeParameter('${f.name}', i);\n`;
				}
				if (hasOptional) {
					code += `\t\t\t\t\t\tconst additionalFields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;\n`;
					code += `\t\t\t\t\t\tObject.assign(body, additionalFields);\n`;
				}
				code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`, body);\n`;
			}
		} else if (hasOptional) {
			// DELETE with path ID + optional query params (e.g. DELETE /categories/{id}?force=true)
			code += `\t\t\t\t\t\tconst qs: IDataObject = {};\n`;
			code += `\t\t\t\t\t\tconst additionalFields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;\n`;
			code += `\t\t\t\t\t\tfor (const k of Object.keys(additionalFields)) { if (additionalFields[k] === '') delete additionalFields[k]; }\n`;
			code += `\t\t\t\t\t\tObject.assign(qs, additionalFields);\n`;
			code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`, {}, qs);\n`;
		} else {
			code += `\t\t\t\t\t\tresponseData = await lunchMoneyApiRequest.call(this, '${op.method}', \`${apiPath}\`);\n`;
		}
	}

	code += `\t\t\t\t\t}\n\n`;
	return code;
}

function generateCodex() {
	const codex = {
		node: 'n8n-nodes-base.lunchMoney',
		nodeVersion: '1.0',
		codexVersion: '1.0',
		categories: ['Finance & Accounting'],
		resources: {
			primaryDocumentation: [
				{ url: 'https://developers.lunchmoney.app/v2' },
			],
		},
		alias: ['lunch money', 'finance', 'budget', 'transactions', 'personal finance'],
	};

	fs.writeFileSync(
		path.join(NODES_DIR, 'LunchMoney.node.json'),
		JSON.stringify(codex, null, '\t') + '\n',
	);
	console.log('  Generated LunchMoney.node.json');
}

// -- Main --

console.log('Generating n8n Lunch Money node...\n');

console.log('Description files:');
const generatedResources = Object.keys(RESOURCE_MAP).map(key => generateDescriptionFile(key));

console.log('\nIndex file:');
generateIndex(generatedResources);

console.log('\nMain node file:');
generateMainNode(generatedResources);

console.log('\nCodex file:');
generateCodex();

console.log('\nDone! Generated files for', Object.keys(RESOURCE_MAP).length, 'resources with',
	Object.values(RESOURCE_MAP).reduce((sum, r) => sum + r.operations.length, 0), 'operations.');
