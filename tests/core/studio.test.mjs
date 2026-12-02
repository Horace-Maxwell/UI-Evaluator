// The ui-studio front door (ADR-044): the laws catalogue and the design-system summaries are well formed and searchable,
// `uie look --from` turns a DESIGN.md into kit themes and reports failing pairs, and the front door links to its engines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { KIT_IDS, designTheme, kitTheme, themeProblems } from '../../skills/ui-evaluator/scripts/lib/looks/kits.mjs';
import { lawScore } from '../../skills/ui-evaluator/scripts/lib/commands/laws.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STUDIO = path.join(ROOT, 'skills/ui-studio');
const UIE = path.join(ROOT, 'skills/ui-evaluator/scripts/uie.mjs');
const uie = (args) => spawnSync(process.execPath, [UIE, ...args], { encoding: 'utf8', cwd: ROOT });
const json = (f) => JSON.parse(fs.readFileSync(path.join(STUDIO, 'knowledge', f), 'utf8'));
const LOOKS = JSON.parse(fs.readFileSync(path.join(ROOT, 'skills/ui-build/looks/looks.json'), 'utf8')).looks.map((l) => l.id);

test('the laws catalogue: unique ids, known families, grades A–D, every field an entry needs', () => {
  const d = json('laws.json');
  assert.ok(d.laws.length >= 60, `${d.laws.length} entries`);
  const ids = new Set();
  for (const e of d.laws) {
    assert.ok(!ids.has(e.id), `duplicate ${e.id}`);
    ids.add(e.id);
    assert.ok(d.families.includes(e.family) || d.families.some?.((f) => f.id === e.family), `${e.id}: family ${e.family}`);
    assert.match(e.grade, /^[ABCD]$/, e.id);
    for (const k of ['name', 'statement', 'do', 'check', 'source']) assert.ok(e[k] && String(e[k]).length > 3, `${e.id}: ${k}`);
  }
  for (const id of ['law-fitts', 'law-hick', 'gestalt-proximity', 'law-miller', 'law-jakob', 'set-rams-ten-principles']) assert.ok(ids.has(id), id);
  assert.equal(d.laws.find((e) => e.id === 'law-fitts').grade, 'A');
  assert.equal(lawScore({ name: "Fitts's law", aka: [], statement: 'targets' }, ['fitts']), 3);
});

test('the design systems: sourced, mapped to a real look and kit, ideas-only where the terms say so', () => {
  const d = json('systems.json');
  assert.ok(d.systems.length >= 20);
  const ids = new Set();
  for (const s of d.systems) {
    assert.ok(!ids.has(s.id), `duplicate ${s.id}`);
    ids.add(s.id);
    assert.ok(s.name && s.owner && Array.isArray(s.principles) && s.principles.length, `${s.id}: name, owner, principles`);
    assert.ok(s.sources.length && s.sources.every((x) => /^https:\/\//.test(x.url)), `${s.id}: https sources`);
    assert.ok(s.closest_look === null || LOOKS.includes(s.closest_look), `${s.id}: look ${s.closest_look}`);
    assert.ok(s.closest_kit === null || KIT_IDS.includes(s.closest_kit), `${s.id}: kit ${s.closest_kit}`);
    assert.ok(Array.isArray(s.unverified), `${s.id}: unverified listed`);
  }
  for (const id of ['apple-hig', 'material3', 'fluent2', 'carbon', 'govuk-design-system', 'ant-design-5', 'harmonyos-design', 'wechat-miniprogram-weui']) assert.ok(ids.has(id), id);
  for (const id of ['polaris', 'atlassian']) assert.equal(d.systems.find((s) => s.id === id).ideas_only, true, id);
});

test('uie laws and uie systems search, show and start', () => {
  const hick = JSON.parse(uie(['laws', 'show', 'hick', '--json']).stdout);
  assert.equal(hick.entry.id, 'law-hick');
  const gestalt = JSON.parse(uie(['laws', 'list', '--family', 'perception', '--json']).stdout);
  assert.ok(gestalt.total >= 10 && gestalt.hits.every((h) => h.family === 'perception'));
  assert.ok(JSON.parse(uie(['laws', 'search', 'target', '--json']).stdout).hits.some((h) => h.id === 'law-fitts'));
  assert.match(uie(['systems']).stdout, /material3/);
  assert.match(uie(['systems', 'show', 'carbon']).stdout, /sources:/);
  const start = uie(['systems', 'start', 'material3']).stdout;
  assert.match(start, /uie look friendly-material --kit mui/);
  assert.match(uie(['systems', 'start', 'polaris']).stdout, /Ideas only/);
  assert.notEqual(uie(['systems', 'show', 'nope']).status, 0);
});

test('uie look --from turns any DESIGN.md into kit themes, filling gaps and reporting failing pairs', () => {
  const fm = { name: 'Sample', colors: { background: '#fbf7f2', 'on-background': '#2a1f17', primary: '#e8a33d' }, typography: { body: { fontFamily: 'Inter' } }, rounded: { sm: '4px', md: '10px' } };
  const { theme, notes } = designTheme(fm);
  assert.equal(theme.R.surface, '#fbf7f2');
  assert.equal(theme.radius.md, 10);
  assert.ok(notes.some((n) => /on-primary/.test(n)) && notes.some((n) => /error/.test(n)));
  assert.equal(theme.R['on-primary'], '#111111', 'a light primary gets dark text');
  assert.ok(themeProblems('antd', kitTheme('antd', theme).text).some((p) => /colorLink/.test(p)), 'a pale link colour is reported');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uie-from-'));
  try {
    const r = uie(['look', '--from', path.join(ROOT, 'skills/ui-build/looks/warm-craft.DESIGN.md'), '--kit', 'all', '--out', dir, '--json']);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(JSON.parse(r.stdout).problems.length, 0, 'a look\'s own DESIGN.md passes in every kit');
    assert.equal(fs.readdirSync(dir).length, KIT_IDS.length);
    assert.notEqual(uie(['look', '--from', path.join(ROOT, 'README.md'), '--kit', 'pico', '--out', dir]).status, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the front door links to its engines and its own files', () => {
  const text = fs.readFileSync(path.join(STUDIO, 'SKILL.md'), 'utf8');
  for (const m of text.matchAll(/\]\((\.\.\/[^)#]+|references\/[^)#]+)\)/g)) assert.ok(fs.existsSync(path.join(STUDIO, m[1])), m[1]);
  assert.ok(fs.existsSync(path.join(ROOT, 'commands/studio.md')));
});
