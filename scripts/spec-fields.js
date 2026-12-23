function resolveRef(ref, root) {
	const parts = ref.replace(/^#\//, '').split('/');
	let node = root;

	for (const part of parts) {
		node = node[part];
	}

	return node;
}

function resolveSchema(schema, root) {
	if (!schema) return schema;
	if (schema.$ref) return resolveSchema(resolveRef(schema.$ref, root), root);

	if (schema.allOf) {
		const { allOf, ...ownProperties } = schema;
		const members = [...allOf.map((member) => resolveSchema(member, root)), ownProperties];
		const merged = Object.assign({}, ...members);
		// Object.assign alone would keep only the last member's properties and
		// required list, dropping e.g. the bulk update item's required `id`.
		if (members.some((member) => member.properties)) {
			merged.properties = {};
			for (const member of members) {
				for (const [name, property] of Object.entries(member.properties || {})) {
					merged.properties[name] = { ...merged.properties[name], ...property };
				}
			}
		}
		if (members.some((member) => member.required)) {
			merged.required = [...new Set(members.flatMap((member) => member.required || []))];
		}
		return merged;
	}

	return schema;
}

function schemaType(schema) {
	if (schema.oneOf || schema.anyOf) return 'unknown';
	return schema.type || 'unknown';
}

function extractSchemaFields(schema, root, arrayFieldName) {
	const resolvedSchema = resolveSchema(schema, root);
	if (!resolvedSchema || !resolvedSchema.properties) return [];

	const requiredFieldNames = new Set(resolvedSchema.required || []);

	return Object.entries(resolvedSchema.properties).map(([name, propertySchema]) => {
		const resolvedProperty = resolveSchema(propertySchema, root);
		const field = {
			name,
			type: schemaType(resolvedProperty),
			required: requiredFieldNames.has(name),
			description: resolvedProperty.description || '',
			nullable: !!resolvedProperty.nullable,
		};

		if (resolvedProperty.format) field.format = resolvedProperty.format;
		if (resolvedProperty.enum) field.enum = resolvedProperty.enum;
		if (resolvedProperty.maxItems !== undefined) field.maxItems = resolvedProperty.maxItems;
		if (resolvedProperty['x-updatable'] !== undefined) {
			field.updatable = resolvedProperty['x-updatable'];
		}

		if (
			name === arrayFieldName &&
			resolvedProperty.type === 'array' &&
			resolvedProperty.items
		) {
			const itemProps = extractSchemaFields(resolvedProperty.items, root);
			if (itemProps.length > 0) field.itemProps = itemProps;
		}

		return field;
	});
}

function extractBodyProps(operation, root, operationOverride = {}) {
	const content = operation.requestBody && operation.requestBody.content;
	if (!content) return [];

	// JSON is the normal request shape. Multipart is also retained so adapters
	// such as the transaction attachment upload can be checked against the spec.
	const media = content['application/json'] || content['multipart/form-data'];
	const arrayFieldName = operationOverride.bodyAdapter?.arrayField;
	return media ? extractSchemaFields(media.schema, root, arrayFieldName) : [];
}

function specFieldCandidates(endpoint, operationOverride = {}) {
	const nonPathParams = endpoint.params.filter((param) => param.in !== 'path');
	let bodyProps = endpoint.bodyProps.filter((field) => field.updatable !== false);
	const bodyAdapter = operationOverride.bodyAdapter || {};

	if (bodyAdapter.arrayField) {
		const arrayField = bodyProps.find((field) => field.name === bodyAdapter.arrayField);
		if (arrayField && arrayField.itemProps) {
			bodyProps = [
				// The item's own ID is supplied by the node's resource ID field, and
				// properties the API ignores are not offered as inputs.
				...arrayField.itemProps.filter(
					(field) =>
						field.name !== bodyAdapter.idProperty &&
						(field.updatable !== false || field.required),
				),
				...bodyProps.filter((field) => field.name !== bodyAdapter.arrayField),
			];
		}
	}

	if (bodyAdapter.fieldAliases) {
		bodyProps = bodyProps.map((field) => {
			const alias = bodyAdapter.fieldAliases[field.name];
			return alias ? { ...field, name: alias } : field;
		});
	}

	return [...nonPathParams, ...bodyProps];
}

// Node options must be exactly the spec's enum. An options field without its own
// list gets the values from the spec, so it cannot differ.
function enumDiffers(specField, nodeField) {
	const isOptions = nodeField.type === 'options';
	if (!specField.enum) return isOptions;
	if (!isOptions) return true;
	if (!nodeField.options) return false;
	const allowed = new Set(specField.enum);
	return (
		allowed.size !== new Set(nodeField.options).size ||
		nodeField.options.some((value) => !allowed.has(value))
	);
}

function computeFieldDivergence(endpoint, operationOverride, handlerOnlyFields) {
	const candidates = specFieldCandidates(endpoint, operationOverride);
	const overrideFields = [
		...(operationOverride.fields.required || []),
		...(operationOverride.fields.optional || []),
	];
	const overrideFieldNames = new Set(overrideFields.map((field) => field.name));
	const candidateFieldNames = new Set(candidates.map((field) => field.name));

	const missingFromOverride = candidates
		.filter((field) => !overrideFieldNames.has(field.name))
		.map((field) => field.name);
	const staleInOverride = overrideFields
		.filter(
			(field) =>
				!handlerOnlyFields.has(field.name) && !candidateFieldNames.has(field.name),
		)
		.map((field) => field.name);

	// Path parameters are compared only when the node field keeps the spec's name.
	const byName = new Map(overrideFields.map((field) => [field.name, field]));
	const requiredNames = new Set((operationOverride.fields.required || []).map((field) => field.name));
	const comparable = [
		...candidates,
		...endpoint.params.filter((param) => param.in === 'path'),
	].filter((field) => byName.has(field.name));
	const requiredMismatch = comparable
		.filter((field) => !!field.required !== requiredNames.has(field.name))
		.map((field) => field.name);
	const enumMismatch = comparable
		.filter((field) => enumDiffers(field, byName.get(field.name)))
		.map((field) => field.name);

	const divergence = { missingFromOverride, staleInOverride };
	if (requiredMismatch.length) divergence.requiredMismatch = requiredMismatch;
	if (enumMismatch.length) divergence.enumMismatch = enumMismatch;
	return Object.values(divergence).some((names) => names.length) ? divergence : null;
}

module.exports = {
	computeFieldDivergence,
	extractBodyProps,
	resolveSchema,
	schemaType,
	specFieldCandidates,
};
