// The UI-Studio MCP server (mcp-server/): the stateless Streamable HTTP transport, the descriptors a plugin directory
// reads (read-only annotations, noauth security schemes, output schemas that match), every tool on a real input, and
// the refusals (bad Host, foreign Origin, GET, batches, unknown tools, invalid arguments that are never echoed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp, INSTRUCTIONS, PROTOCOL_VERSIONS } from '../../mcp-server/lib/app.mjs';
import { TOOLS, VERSION, callTool, toolDescriptors } from '../../mcp-server/lib/tools.mjs';
import { validate } from '../../mcp-server/lib/validate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const handle = createApp({ allowedHosts: ['mcp.example.org'], allowedOrigins: ['https://chatgpt.com'], challenge: 'token-123' });
const H = { host: 'mcp.example.org', 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
const post = (body, headers = {}) => handle({ method: 'POST', path: '/mcp', headers: { ...H, ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const rpc = async (method, params, id = 1) => JSON.parse((await post({ jsonrpc: '2.0', id, method, params })).body);
const call = async (name, args) => (await rpc('tools/call', { name, arguments: args })).result;

test('initialize negotiates the version and carries the key instructions in the first 512 characters', async () => {
  const r = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  assert.equal(r.result.protocolVersion, '2025-06-18');
  assert.equal(r.result.serverInfo.version, VERSION);
  assert.deepEqual(r.result.capabilities, { tools: { listChanged: false } });
  assert.equal((await rpc('initialize', { protocolVersion: '1999-01-01' })).result.protocolVersion, PROTOCOL_VERSIONS[0]);
  const head = INSTRUCTIONS.slice(0, 512);
  assert.match(head, /read-only and keep nothing/);
  assert.match(head, /renders nothing/);
  for (const t of TOOLS) assert.ok(head.includes(t.name), `${t.name} named in the first 512 characters`);
});

test('every tool is read-only, closed-world, noauth, with a title, a description and an output schema', async () => {
  const { tools } = (await rpc('tools/list')).result;
  assert.equal(tools.length, TOOLS.length);
  assert.equal(new Set(tools.map((t) => t.name)).size, tools.length);
  for (const t of tools) {
    assert.match(t.name, /^[a-z][a-z_]+$/);
    assert.ok(t.title && t.description.length > 80, t.name);
    assert.deepEqual(t.annotations, { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false });
    assert.deepEqual(t.securitySchemes, [{ type: 'noauth' }]);
    assert.deepEqual(t._meta.securitySchemes, [{ type: 'noauth' }]);
    assert.equal(t.inputSchema.type, 'object');
    assert.equal(t.inputSchema.additionalProperties, false);
    assert.equal(t.outputSchema.type, 'object');
    assert.doesNotMatch(t.description, /\b(best|official|guarantee[sd]?)\b/i, `${t.name}: no promotional or guarantee words`);
  }
});

// One real input per tool; each result must satisfy the tool's own output schema.
const SAMPLES = {
  search_design_laws: { query: 'target size' },
  get_design_law: { law: "Fitts's law" },
  list_design_systems: {},
  get_design_system: { system: 'GOV.UK' },
  search_ui_resources: { query: 'date picker' },
  list_looks_and_kits: {},
  create_look_theme: { look: 'warm-craft', accent: '#0a7d5a', kits: ['shadcn', 'antd'] },
  theme_from_design_md: { design_md: '---\nname: Demo\ncolors:\n  primary: "#ffcc00"\n  surface: "#ffffff"\n  on-surface: "#222222"\n---\n# Demo\n', kits: ['shadcn'] },
  check_color_contrast: { foreground: '#767676', background: '#ffffff' },
  scan_ui_source: { file_type: 'html', source: '<html lang="en"><body><img src="a.png"><h1>Unlock the power of seamless synergy</h1></body></html>' },
};

test('every tool answers a real input with structured content that matches its output schema', async () => {
  assert.deepEqual(Object.keys(SAMPLES).sort(), TOOLS.map((t) => t.name).sort());
  for (const t of toolDescriptors()) {
    const r = await call(t.name, SAMPLES[t.name]);
    assert.ok(!r.isError, `${t.name}: ${r.content?.[0]?.text}`);
    assert.deepEqual(JSON.parse(r.content[0].text), r.structuredContent, `${t.name}: text is the serialised structured content`);
    assert.deepEqual(validateOutput(t.outputSchema, r.structuredContent), [], t.name);
  }
});

// The validator's subset plus nullable types, for output schemas.
function validateOutput(schema, value, where = 'out') {
  if (Array.isArray(schema.type)) {
    if (value === null && schema.type.includes('null')) return [];
    return validateOutput({ ...schema, type: schema.type.find((x) => x !== 'null') }, value, where);
  }
  if (schema.type === 'object' && schema.additionalProperties !== false) return value && typeof value === 'object' && !Array.isArray(value) ? [] : [`${where} must be an object`];
  if (schema.type === 'object') {
    const out = validate({ ...schema, properties: Object.fromEntries(Object.keys(schema.properties).map((k) => [k, {}])) }, value, where);
    for (const [k, sub] of Object.entries(schema.properties)) if (value[k] !== undefined) out.push(...validateOutput(sub, value[k], `${where}.${k}`));
    return out;
  }
  if (schema.type === 'array') return Array.isArray(value) ? value.flatMap((x, i) => validateOutput(schema.items, x, `${where}[${i}]`)) : [`${where} must be an array`];
  return validate(schema, value, where);
}

test('the results are the knowledge and measurements themselves', async () => {
  const motor = (await call('search_design_laws', { query: '', family: 'motor', limit: 30 })).structuredContent;
  assert.ok(motor.total > 0 && motor.results.every((r) => r.family === 'motor'), 'an empty query with a family lists the family');
  const phrase = (await call('search_design_laws', { query: 'Pay now button size placement mobile checkout' })).structuredContent;
  assert.ok(phrase.total > 0 && phrase.note, 'a natural phrase no entry holds in full still returns the closest entries, with a note');
  assert.equal(phrase.results[0].id, 'rule-target-size', 'the entry holding the rarest words ranks first');
  const exact = (await call('search_design_laws', { query: 'target size' })).structuredContent;
  assert.ok(exact.total > 0 && !exact.note, 'an all-words match carries no note');
  const laws = (await call('search_design_laws', { query: 'target size' })).structuredContent;
  assert.ok(laws.results.some((r) => r.id === 'rule-target-size'));
  const sys = (await call('get_design_system', { system: 'material 3' })).structuredContent;
  assert.match(sys.system.name, /Material/);
  assert.ok(sys.start_steps.some((s) => /logo/.test(s)));
  const look = (await call('create_look_theme', SAMPLES.create_look_theme)).structuredContent;
  assert.match(look.look_css, /--/);
  assert.deepEqual(look.kit_themes.map((k) => k.kit), ['shadcn', 'antd']);
  assert.deepEqual(look.customised, ['accent from #0a7d5a (hue 165)']);
  const c = (await call('check_color_contrast', { foreground: '#767676', background: '#fff' })).structuredContent;
  assert.equal(c.ratio, 4.54);
  assert.equal(c.passes.text_aa, true);
  assert.equal(c.passes.text_aaa, false);
  const half = (await call('check_color_contrast', { foreground: 'rgba(0, 0, 0, 0.5)', background: '#ffffff' })).structuredContent;
  assert.equal(half.foreground, '#808080');
  assert.equal(half.passes.text_aa, false);
  const design = (await call('theme_from_design_md', SAMPLES.theme_from_design_md)).structuredContent;
  assert.deepEqual(design.problems, [], 'on-primary chosen by lightness reads on a yellow primary');
  assert.ok(design.notes.some((n) => /on-primary/.test(n)));
  const white = SAMPLES.theme_from_design_md.design_md.replace('  surface:', '  on-primary: "#ffffff"\n  surface:');
  const bad = (await call('theme_from_design_md', { design_md: white, kits: ['shadcn'] })).structuredContent;
  assert.ok(bad.problems.some((p) => /primary-foreground on --primary/.test(p)), 'white on yellow is reported, not fixed silently');
  const scan = (await call('scan_ui_source', SAMPLES.scan_ui_source)).structuredContent;
  assert.ok(scan.hits.some((h) => h.rule === 'WCAG-1.1.1'));
  assert.ok(scan.hits.some((h) => h.rule === 'SLP-14'));
  assert.match(scan.not_checked, /nothing is rendered|renders nothing|rendered/);
});

test('bad arguments come back as tool errors that name the field and never echo the value', async () => {
  const secret = 'sk-not-a-real-key-1234567890';
  const cases = [
    ['search_design_laws', {}],
    ['search_design_laws', { query: '' }],
    ['search_design_laws', { query: 'x', grade: 'Z' }],
    ['create_look_theme', { look: 'warm-craft', accent: secret }],
    ['create_look_theme', { look: secret }],
    ['check_color_contrast', { foreground: secret, background: '#fff' }],
    ['check_color_contrast', { foreground: '#000', background: 'rgba(0,0,0,0.5)' }],
    ['scan_ui_source', { source: 'x', file_type: 'html', extra: secret }],
    ['theme_from_design_md', { design_md: `no front matter ${secret}`, kits: ['shadcn'] }],
    ['get_design_law', { law: 'zzzz-no-such-law' }],
  ];
  for (const [name, args] of cases) {
    const r = await call(name, args);
    assert.equal(r.isError, true, `${name} ${JSON.stringify(args)}`);
    assert.ok(!r.content[0].text.includes(secret), `${name}: the value is not echoed`);
  }
  const unknown = await rpc('tools/call', { name: 'no_such_tool', arguments: {} });
  assert.equal(unknown.error.code, -32602);
});

test('the transport: stateless POST only, Host and Origin checked, one message per request', async () => {
  assert.equal((await handle({ method: 'GET', path: '/mcp', headers: H })).status, 405);
  assert.equal((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { host: 'evil.example' })).status, 421);
  assert.equal((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { origin: 'https://chatgpt.com' })).status, 200);
  assert.equal((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { 'mcp-protocol-version': '1999-01-01' })).status, 400);
  assert.equal((await post({ jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202);
  const batch = JSON.parse((await post([{ jsonrpc: '2.0', id: 1, method: 'ping' }])).body);
  assert.equal(batch.error.code, -32600);
  assert.equal(JSON.parse((await post('{nope')).body).error.code, -32700);
  assert.equal((await rpc('resources/list')).error.code, -32601);
  const r = await post({ jsonrpc: '2.0', id: 1, method: 'ping' });
  assert.equal(r.headers['mcp-session-id'], undefined, 'no session');
});

test('health and the domain-verification token', async () => {
  const health = await handle({ method: 'GET', path: '/healthz', headers: {} });
  assert.deepEqual(JSON.parse(health.body), { ok: true, version: VERSION, tools: TOOLS.length });
  const ch = await handle({ method: 'GET', path: '/.well-known/openai-apps-challenge', headers: {} });
  assert.equal(ch.body, 'token-123');
  assert.match(ch.headers['content-type'], /^text\/plain/);
  const none = createApp({});
  assert.equal((await none({ method: 'GET', path: '/.well-known/openai-apps-challenge', headers: {} })).status, 404);
});

test('the server runs over a real socket and refuses an oversized body', async () => {
  const port = 18766 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.join(ROOT, 'mcp-server/server.mjs'), '--port', String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((resolve, reject) => {
      child.stdout.on('data', (d) => /tools on/.test(String(d)) && resolve());
      child.on('exit', (c) => reject(new Error(`exited ${c}`)));
      setTimeout(() => reject(new Error('no start')), 5000);
    });
    const url = `http://127.0.0.1:${port}/mcp`;
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 7, method: 'tools/list' }) });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal((await res.json()).result.tools.length, TOOLS.length);
    const big = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: 'x'.repeat(600 * 1024) });
    assert.equal(big.status, 413);
  } finally {
    child.kill();
  }
});

test('callTool is the same path the transport uses', async () => {
  const r = await callTool('list_looks_and_kits', {});
  assert.equal(r.structuredContent.kits.length, 16);
  assert.equal(await callTool('nope', {}), null);
});
