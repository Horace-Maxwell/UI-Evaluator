// A small validator for the JSON Schema subset the UI-Studio tools use: object (properties, required,
// additionalProperties: false), string (minLength, maxLength, enum), integer and number (minimum, maximum), boolean,
// array (items, minItems, maxItems, uniqueItems). It returns the problems as short sentences that name the field,
// never the value, so a tool error never echoes what a person sent.

const typeOf = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : Number.isInteger(v) ? 'integer' : typeof v);

/** Problems with `value` against `schema`, as an array of strings (empty when valid). */
export function validate(schema, value, where = 'arguments') {
  const out = [];
  const t = typeOf(value);
  const want = schema.type;
  const typeOk = want === 'number' ? t === 'number' || t === 'integer' : want === t;
  if (want && !typeOk) {
    out.push(`${where} must be ${want === 'integer' ? 'an integer' : want === 'array' || want === 'object' ? `an ${want}` : `a ${want}`}`);
    return out;
  }
  if (schema.enum && !schema.enum.includes(value)) out.push(`${where} must be one of ${schema.enum.join(', ')}`);
  if (t === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) out.push(`${where} must have at least ${schema.minLength} character${schema.minLength === 1 ? '' : 's'}`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength) out.push(`${where} must have at most ${schema.maxLength} characters`);
  }
  if (t === 'integer' || t === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) out.push(`${where} must be at least ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) out.push(`${where} must be at most ${schema.maximum}`);
  }
  if (t === 'array') {
    if (schema.minItems !== undefined && value.length < schema.minItems) out.push(`${where} must have at least ${schema.minItems} item${schema.minItems === 1 ? '' : 's'}`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) out.push(`${where} must have at most ${schema.maxItems} items`);
    if (schema.uniqueItems && new Set(value.map((x) => JSON.stringify(x))).size !== value.length) out.push(`${where} must not repeat an item`);
    if (schema.items) value.forEach((x, i) => out.push(...validate(schema.items, x, `${where}[${i}]`)));
  }
  if (t === 'object') {
    for (const k of schema.required || []) if (value[k] === undefined) out.push(`${where}.${k} is required`);
    for (const [k, v] of Object.entries(value)) {
      const sub = schema.properties?.[k];
      if (!sub) {
        if (schema.additionalProperties === false) out.push(`${where}.${k} is not a field of this tool`);
        continue;
      }
      out.push(...validate(sub, v, `${where}.${k}`));
    }
  }
  return out;
}
