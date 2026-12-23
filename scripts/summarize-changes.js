#!/usr/bin/env node
// Builds a Markdown summary of what changed in this spec-sync run, for use as
// the sync PR's body. Run after fetch-spec.js and generate-node.js, so
// lm-endpoints.json is the new state and .new-operations.json /
// .field-divergence.json (if present) reflect it. Compares against the
// previously-committed lm-endpoints.json (HEAD) as the "before" state.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO_ROOT = path.join(__dirname, '..');
const overrides = JSON.parse(
	fs.readFileSync(path.join(REPO_ROOT, 'overrides.json'), 'utf8'),
);

function readJson(p) {
	try {
		return JSON.parse(fs.readFileSync(p, 'utf8'));
	} catch {
		return null;
	}
}

function previousEndpoints() {
	try {
		const raw = execFileSync('git', ['show', 'HEAD:lm-endpoints.json'], {
			cwd: REPO_ROOT,
			encoding: 'utf8',
			shell: true,
		});
		return JSON.parse(raw).endpoints;
	} catch {
		return [];
	}
}

function fieldNames(list) {
	return list.map((f) => f.name).sort().join(',');
}

// Allowed values per field, with fields of list entries as "list.field".
function allowedValues(fields, prefix = '') {
	const values = new Map();
	for (const field of fields) {
		const name = prefix + field.name;
		if (field.enum || field.itemEnum) values.set(name, field.enum || field.itemEnum);
		for (const [key, list] of allowedValues(field.itemProps || [], `${name}.`)) values.set(key, list);
	}
	return values;
}

function diffValues(oldEndpoint, newEndpoint) {
	const names = (endpoint) => [...endpoint.params, ...endpoint.bodyProps];
	const before = allowedValues(names(oldEndpoint));
	const after = allowedValues(names(newEndpoint));
	const differences = [];
	for (const name of new Set([...before.keys(), ...after.keys()])) {
		const old = before.get(name);
		const now = after.get(name);
		if (!old || !now) {
			differences.push({ name, limited: !!now });
			continue;
		}
		const added = now.filter((value) => !old.includes(value));
		const removed = old.filter((value) => !now.includes(value));
		if (added.length || removed.length) differences.push({ name, added, removed });
	}
	return differences;
}

function diffEndpoints(oldEndpoints, newEndpoints) {
	const oldById = new Map(oldEndpoints.map((e) => [e.operationId, e]));
	const newById = new Map(newEndpoints.map((e) => [e.operationId, e]));

	const added = [...newById.keys()].filter((id) => !oldById.has(id));
	const removed = [...oldById.keys()].filter((id) => !newById.has(id));
	const changed = [];
	for (const [id, newEp] of newById) {
		const oldEp = oldById.get(id);
		if (!oldEp) continue;
		const paramsChanged = fieldNames(oldEp.params) !== fieldNames(newEp.params);
		const bodyChanged = fieldNames(oldEp.bodyProps) !== fieldNames(newEp.bodyProps);
		const values = diffValues(oldEp, newEp);
		if (paramsChanged || bodyChanged || values.length) {
			changed.push({
				operationId: id,
				method: newEp.method,
				path: newEp.path,
				paramsBefore: oldEp.params.map((p) => p.name),
				paramsAfter: newEp.params.map((p) => p.name),
				bodyBefore: oldEp.bodyProps.map((p) => p.name),
				bodyAfter: newEp.bodyProps.map((p) => p.name),
				values,
			});
		}
	}
	return { added, removed, changed };
}

// Semver bump for a sync that changed the generated node. Removing an
// operation breaks workflows that use it (major); adding one is a feature
// (minor); anything else is a fix to existing operations (patch).
function releaseType({ added, removed }) {
	if (removed.length) return 'major';
	if (added.length) return 'minor';
	return 'patch';
}

function formatAddedEndpoint(endpoint, generatedOperation, operationOverride) {
	const operationLabel = `\`${endpoint.method} ${endpoint.path}\` (\`${endpoint.operationId}\`)`;

	if (operationOverride) {
		const fieldMode = operationOverride.fieldsFromSpec
			? 'fields remain spec-derived'
			: 'fields use reviewed UI metadata';
		return `- ${operationLabel} - generated as **${operationOverride.name}** under \`${operationOverride.resource}\` using a reviewed override; ${fieldMode}.\n`;
	}

	if (generatedOperation) {
		return `- ${operationLabel} - auto-generated as **${generatedOperation.name}** under \`${generatedOperation.resourceKey}\`. Name/fields are best-effort; review before relying on it.\n`;
	}

	return `- ${operationLabel} - not wired to any resource. Add a tag mapping in \`overrides.json\` if it belongs in the node.\n`;
}

function formatChangedEndpoint(c) {
	let md = `- **${c.operationId}** (\`${c.method} ${c.path}\`)\n`;
	if (c.paramsBefore.join() !== c.paramsAfter.join()) {
		md += `  - params: \`${c.paramsBefore.join(', ') || '(none)'}\` -> \`${c.paramsAfter.join(', ') || '(none)'}\`\n`;
	}
	if (c.bodyBefore.join() !== c.bodyAfter.join()) {
		md += `  - body: \`${c.bodyBefore.join(', ') || '(none)'}\` -> \`${c.bodyAfter.join(', ') || '(none)'}\`\n`;
	}
	for (const { name, limited, added, removed } of c.values) {
		const parts = [];
		if (limited !== undefined) parts.push(limited ? 'the spec now limits them' : 'the spec no longer limits them');
		if (added && added.length) parts.push(`added \`${added.join(', ')}\``);
		if (removed && removed.length) parts.push(`removed \`${removed.join(', ')}\``);
		md += `  - \`${name}\` values: ${parts.join('; ')}\n`;
	}
	return md;
}

function main() {
	const specVersion = fs.readFileSync(path.join(REPO_ROOT, '.spec-version'), 'utf8').trim();
	const { endpoints } = readJson(path.join(REPO_ROOT, 'lm-endpoints.json'));
	const oldEndpoints = previousEndpoints();
	const { added, removed, changed } = diffEndpoints(oldEndpoints, endpoints);

	const newOperations = readJson(path.join(REPO_ROOT, '.new-operations.json')) || [];
	const fieldDivergence = readJson(path.join(REPO_ROOT, '.field-divergence.json')) || [];

	let md = `## Lunch Money v2 spec sync: \`${specVersion}\`\n\n`;
	md += `Automated. Generated node code is included in this PR, not just a change list - review before merging.\n\n`;

	if (added.length) {
		md += `### New spec endpoints (${added.length})\n\n`;
		for (const id of added) {
			const ep = endpoints.find((e) => e.operationId === id);
			const gen = newOperations.find((n) => n.operationId === id);
			md += formatAddedEndpoint(ep, gen, overrides.operations[id]);
		}
		md += '\n';
	}

	if (removed.length) {
		md += `### Removed from spec (${removed.length})\n\n`;
		md += 'These operationIds no longer exist in the live spec. If a node operation still references one, it will fail against the live API.\n\n';
		for (const id of removed) md += `- \`${id}\`\n`;
		md += '\n';
	}

	if (changed.length) {
		md += `### Changed parameters or allowed values on existing spec endpoints (${changed.length})\n\n`;
		for (const c of changed) md += formatChangedEndpoint(c);
		md += '\n';
	}

	if (fieldDivergence.length) {
		md += `### Existing node operations with field drift from the live spec (${fieldDivergence.length})\n\n`;
		md += 'Hand-written `overrides.json` field entries that no longer match the live spec - not auto-fixed. Needs a manual `overrides.json` edit, and possibly a `generateOperationHandler` change if the request shape itself changed, not just a field name.\n\n';
		for (const d of fieldDivergence) {
			md += `- **${d.resourceKey}.${d.value}** (\`${d.operationId}\`)`;
			if (d.missingFromOverride.length) md += ` - spec has \`${d.missingFromOverride.join(', ')}\` not in the node`;
			if (d.staleInOverride.length) md += `${d.missingFromOverride.length ? ';' : ' -'} node has \`${d.staleInOverride.join(', ')}\` not in the spec`;
			if (d.requiredMismatch) md += `; required flag differs on \`${d.requiredMismatch.join(', ')}\``;
			if (d.enumMismatch) md += `; allowed values differ on \`${d.enumMismatch.join(', ')}\``;
			md += '\n';
		}
		md += '\n';
	}

	if (!added.length && !removed.length && !changed.length && !fieldDivergence.length) {
		md += `No structural spec changes or field drift detected since the last sync.\n\n`;
	}

	fs.writeFileSync(path.join(REPO_ROOT, '.pr-body.md'), md);
	fs.writeFileSync(path.join(REPO_ROOT, '.release-type'), releaseType({ added, removed }));
	console.log(md);
}

if (require.main === module) {
	main();
}

module.exports = { diffEndpoints, formatAddedEndpoint, formatChangedEndpoint, releaseType };
