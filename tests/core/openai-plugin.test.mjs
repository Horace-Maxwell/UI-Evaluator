// The OpenAI plugin directory package (tools/openai-plugin): the manifest meets the portal's limits, the package holds
// the skills and one remote MCP server entry and no host-specific wording, the review cases name real tools, and the
// publisher pages name the same publisher as the manifest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { verifyManifest, verifyPackage, NEUTRAL, PluginError, PENDING } from '../../tools/openai-plugin/build.mjs';
import { PUBLISHER, legalPages, toolFields } from '../../site/legal.mjs';
import { TOOLS } from '../../mcp-server/lib/tools.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'tools/openai-plugin');
const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'plugin.json'), 'utf8'));

test('the package builds and verifies: skills and one MCP server, within the limits, same version as the plugin', () => {
  const r = spawnSync(process.execPath, [path.join(SRC, 'build.mjs'), 'verify'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /verified: ui-studio \d+\.\d+\.\d+, \d+ files, 3 skills/);
  const stage = path.join(ROOT, 'dist/openai-plugin/ui-studio');
  for (const d of ['hooks', 'commands', 'agents', 'mcp-server']) assert.ok(!fs.existsSync(path.join(stage, d)), d);
  assert.ok(fs.existsSync(path.join(stage, 'mcp.json')));
  assert.doesNotMatch(fs.readFileSync(path.join(stage, 'skills/ui-evaluator/SKILL.md'), 'utf8'), /Claude Code/);
  assert.equal(manifest.version, JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin/plugin.json'), 'utf8')).version);
});

test('the manifest check refuses what the portal refuses', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uie-oa-'));
  try {
    fs.cpSync(path.join(SRC, 'assets'), path.join(dir, 'assets'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'skills/ui-studio'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'skills/ui-studio/SKILL.md'), '---\nname: ui-studio\ndescription: x\n---\n');
    const write = (m) => fs.writeFileSync(path.join(dir, 'plugin.json'), JSON.stringify(m));
    const mcp = fs.readFileSync(path.join(SRC, 'mcp.json'), 'utf8');
    const writeMcp = (t) => fs.writeFileSync(path.join(dir, 'mcp.json'), t);
    writeMcp(mcp);
    write(manifest);
    assert.equal(verifyManifest(dir, { draft: true }).name, 'ui-studio');
    // A ZIP for submission refuses the pending placeholders; a draft lists them.
    const pendingNow = PENDING.filter((ph) => JSON.stringify(manifest).includes(ph) || mcp.includes(ph));
    if (pendingNow.length) {
      assert.throws(() => verifyManifest(dir), /--draft/);
      assert.deepEqual(verifyManifest(dir, { draft: true }).pending.sort(), pendingNow.sort());
    }
    for (const [url, re] of [['http://mcp.example.org/mcp', /https/], ['https://localhost:8766/mcp', /public/], ['https://mcp.example.org/api', /\/mcp/]]) {
      writeMcp(JSON.stringify({ mcpServers: { s: { type: 'streamable-http', url } } }));
      assert.throws(() => verifyManifest(dir, { draft: true }), re, url);
    }
    writeMcp(JSON.stringify({ mcpServers: { a: { type: 'streamable-http', url: 'https://a.example.org/mcp' }, b: { type: 'streamable-http', url: 'https://b.example.org/mcp' } } }));
    assert.throws(() => verifyManifest(dir, { draft: true }), /exactly one/);
    writeMcp(mcp);
    const bad = (edit, re) => {
      const m = structuredClone(manifest);
      edit(m.extensions['com.openai'].interface, m);
      write(m);
      assert.throws(() => verifyManifest(dir, { draft: true }), (e) => e instanceof PluginError && re.test(e.message));
    };
    bad((i) => { i.shortDescription = 'A short description far over thirty'; }, /shortDescription/);
    bad((i) => { i.category = 'Design'; }, /category/);
    bad((i) => { i.defaultPrompt = ['a', 'b', 'c', 'd']; }, /defaultPrompt/);
    bad((i) => { i.privacyPolicyURL = 'http://example.org/privacy'; }, /privacyPolicyURL/);
    bad((i, m) => { m.name = 'UI Studio'; }, /^name/);
    bad((i, m) => { m.extensions['com.openai'].review.test_cases.negative.pop(); }, /5 positive and 3 negative/);
    bad((i, m) => { m.extensions['com.openai'].review.test_cases.positive[0].tools_triggered = 'render_page'; }, /does not have/);
    bad((i, m) => { m.extensions['com.openai'].review.commerce = true; }, /commerce/);
    fs.mkdirSync(path.join(dir, 'hooks'));
    assert.throws(() => verifyPackage(dir), /hooks\//);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the publisher pages exist and name the manifest\'s publisher; host wording is neutralised', () => {
  const pages = legalPages();
  assert.deepEqual(Object.keys(pages).sort(), ['privacy.html', 'support.html', 'terms.html']);
  assert.equal(manifest.extensions['com.openai'].interface.developerName, PUBLISHER);
  for (const html of Object.values(pages)) assert.ok(html.includes(PUBLISHER) && html.includes('<html lang="en">'));
  for (const [k, file] of [['privacyPolicyURL', 'privacy.html'], ['termsOfServiceURL', 'terms.html'], ['supportURL', 'support.html']]) assert.ok(manifest.extensions['com.openai'].interface[k].endsWith(file), k);
  const sample = 'In Claude Code with the UI-Evaluator plugin, use the agents `ui-evaluator:<role>`.';
  assert.doesNotMatch(NEUTRAL.reduce((t, [re, by]) => t.replace(re, by), sample), /Claude/);
});

test('the privacy policy lists every field every tool receives, and says nothing is kept', () => {
  const html = legalPages()['privacy.html'];
  assert.equal(toolFields().length, TOOLS.length);
  for (const t of TOOLS) {
    assert.ok(html.includes(`<code>${t.name}</code>`), t.name);
    for (const f of Object.keys(t.inputSchema.properties || {})) assert.ok(html.includes(`<code>${f}</code>`), `${t.name}.${f}`);
  }
  assert.match(html, /no request log/);
  assert.doesNotMatch(html, /It has no server/);
});
