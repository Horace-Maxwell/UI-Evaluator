// The ui-build looks (ADR-042): generated files are current, every look's DESIGN.md passes the audit's own DESIGN.md
// and token checks once its placeholders are filled, and every look sets the colour tokens the base stylesheet uses.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseDesign } from '../../skills/ui-evaluator/scripts/lib/tokens/design.mjs';
import { checkTokens } from '../../skills/ui-evaluator/scripts/lib/tokens/check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LOOKS = path.join(ROOT, 'skills/ui-build/looks');
const spec = JSON.parse(fs.readFileSync(path.join(LOOKS, 'looks.json'), 'utf8'));

const fill = (text) => text
  .replace('<product name>', 'Riverside bakery')
  .replace('<one sentence: the product, its audience and the pages this file governs>', 'The bakery\'s one-page site for neighbours.')
  .replace(/\[Write one paragraph[^\]]*\]/, 'A neighbourhood bakery; people check what is baked today on their phones.')
  .replace(/\[say in one sentence[^\]]*\]/, 'the look suits bread made by hand')
  .replace(/\[Date:[^\]]*\]/, '2026-12-01: look chosen.');

test('generated look files are up to date with looks.json', () => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/build-looks.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('every look DESIGN.md is unfinished until filled, then passes DEC-02 and the token checks with no warning', () => {
  for (const look of spec.looks) {
    const raw = fs.readFileSync(path.join(LOOKS, `${look.id}.DESIGN.md`), 'utf8');
    assert.ok(parseDesign(raw, { work: 'new' }).problems.length > 0, `${look.id}: the unfilled template must not pass`);
    const d = parseDesign(fill(raw), { work: 'new' });
    assert.deepEqual(d.problems, [], `${look.id}: ${d.problems.join('; ')}`);
    assert.deepEqual(d.warnings, [], `${look.id}: ${d.warnings.join('; ')}`);
    assert.equal(d.uie.look, look.id);
    const k = checkTokens(d, { surfaces: [{ id: 'home', mode: 'persuade' }] });
    assert.deepEqual(k.errors, [], `${look.id}: ${k.errors.join('; ')}`);
    assert.deepEqual(k.warnings, [], `${look.id}: ${k.warnings.join('; ')}`);
  }
});

test('every look sets each colour token the base stylesheet declares', () => {
  const base = fs.readFileSync(path.join(ROOT, 'skills/ui-build/assets/base.css'), 'utf8');
  const rootBlock = base.slice(base.indexOf(':root {'), base.indexOf('}', base.indexOf(':root {')));
  const colourTokens = [...rootBlock.matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-f]{3,8}|var\(--(?!space)[a-z0-9-]+\))/gi)].map((m) => m[1]);
  assert.ok(colourTokens.length >= 25);
  for (const look of spec.looks) {
    const css = fs.readFileSync(path.join(LOOKS, `${look.id}.css`), 'utf8');
    const missing = colourTokens.filter((t) => !css.includes(`${t}:`));
    assert.deepEqual(missing, [], `${look.id} does not set ${missing.join(', ')}`);
  }
});
