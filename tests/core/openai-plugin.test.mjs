// The OpenAI plugin directory package (tools/openai-plugin): the manifest meets the portal's limits, the package holds
// skills only and no host-specific wording, and the publisher pages name the same publisher as the manifest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { verifyManifest, verifyPackage, NEUTRAL, PluginError } from '../../tools/openai-plugin/build.mjs';
import { PUBLISHER, legalPages } from '../../site/legal.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'tools/openai-plugin');
const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'plugin.json'), 'utf8'));

test('the package builds and verifies: skills only, within the limits, same version as the plugin', () => {
  const r = spawnSync(process.execPath, [path.join(SRC, 'build.mjs'), 'verify'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.match(r.stdout, /verified: ui-studio \d+\.\d+\.\d+, \d+ files, 3 skills/);
  const stage = path.join(ROOT, 'dist/openai-plugin/ui-studio');
  for (const d of ['hooks', 'commands', 'agents']) assert.ok(!fs.existsSync(path.join(stage, d)), d);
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
    write(manifest);
    assert.equal(verifyManifest(dir).name, 'ui-studio');
    const bad = (edit, re) => {
      const m = structuredClone(manifest);
      edit(m.extensions['com.openai'].interface, m);
      write(m);
      assert.throws(() => verifyManifest(dir), (e) => e instanceof PluginError && re.test(e.message));
    };
    bad((i) => { i.shortDescription = 'A short description far over thirty'; }, /shortDescription/);
    bad((i) => { i.category = 'Design'; }, /category/);
    bad((i) => { i.defaultPrompt = ['a', 'b', 'c', 'd']; }, /defaultPrompt/);
    bad((i) => { i.privacyPolicyURL = 'http://example.org/privacy'; }, /privacyPolicyURL/);
    bad((i, m) => { m.name = 'UI Studio'; }, /^name/);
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
