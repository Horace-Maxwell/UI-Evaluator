// Kits (ADR-043): every look written as every component library's theme keeps its text pairs at 4.5:1, `uie look
// --kit` writes the files, and the catalogue that `uie kits` searches is well formed and searchable.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { KITS, kitTheme, themeValue } from '../../skills/ui-evaluator/scripts/lib/looks/kits.mjs';
import { customise } from '../../skills/ui-evaluator/scripts/lib/commands/look.mjs';
import { score } from '../../skills/ui-evaluator/scripts/lib/commands/kits.mjs';
import { parseColor, contrastRatio } from '../../skills/ui-evaluator/scripts/lib/util/color.mjs';
import { PREVIEW_KITS } from '../../skills/ui-evaluator/scripts/lib/looks/kit-preview.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const UIE = path.join(ROOT, 'skills/ui-evaluator/scripts/uie.mjs');
const KITDIR = path.join(ROOT, 'skills/ui-build/kits');
const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'skills/ui-build/looks/looks.json'), 'utf8'));
const uie = (args, cwd = ROOT) => spawnSync(process.execPath, [UIE, ...args], { encoding: 'utf8', cwd });

test('every look as every kit keeps each mapped text pair at 4.5:1, also with an owner accent and care sizes', () => {
  const variants = spec.looks.flatMap((l) => [l, customise(l, { accent: '#d4a017', groundHue: 200, care: true }).look]);
  for (const look of variants) {
    for (const kit of KITS) {
      const { text, file } = kitTheme(kit.id, look);
      assert.equal(file, `look.${kit.id}.${kit.ext}`);
      if (kit.ext === 'json') assert.doesNotThrow(() => JSON.parse(text), `${look.id}/${kit.id}: not JSON`);
      assert.ok(kit.pairs.length >= 3, `${kit.id}: list the pairs it maps`);
      for (const [fg, bg] of kit.pairs) {
        const a = themeValue(kit, text, fg);
        const b = themeValue(kit, text, bg);
        assert.ok(a && b, `${look.id}/${kit.id}: ${fg} or ${bg} missing`);
        const r = contrastRatio(parseColor(a), parseColor(b));
        assert.ok(r >= 4.5, `${look.id}/${kit.id}: ${fg} on ${bg} is ${r.toFixed(2)}:1`);
      }
    }
  }
});

test('kit themes carry the look: its faces, its corners and its dark scheme', () => {
  const editorial = spec.looks.find((l) => l.id === 'editorial');
  const dark = spec.looks.find((l) => l.dark);
  const shadcn = KITS.find((k) => k.id === 'shadcn');
  assert.match(kitTheme('shadcn', editorial).text, /--font-display: "Instrument Serif"/);
  assert.equal(themeValue(shadcn, kitTheme('shadcn', editorial).text, '--radius'), `${Math.round((editorial.radius.md / 16) * 1000) / 1000}rem`);
  assert.match(kitTheme('shadcn', dark).text, /\n\.dark \{/);
  assert.match(kitTheme('daisyui', dark).text, /color-scheme: dark;/);
  assert.equal(JSON.parse(kitTheme('antd', dark).text)._algorithm, 'darkAlgorithm');
  assert.equal(JSON.parse(kitTheme('mui', editorial).text).palette.mode, 'light');
  assert.throws(() => kitTheme('nope', editorial), /no kit "nope"/);
});

test('uie look --kit writes the theme files next to look.css, and refuses an unknown kit', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uie-kits-'));
  try {
    const r = uie(['look', 'warm-craft', '--kit', 'daisyui,antd', '--out', dir, '--json']);
    assert.equal(r.status, 0, r.stderr);
    for (const f of ['look.css', 'DESIGN.md', 'look.daisyui.css', 'look.antd.json']) assert.ok(fs.existsSync(path.join(dir, f)), f);
    assert.match(fs.readFileSync(path.join(dir, 'look.daisyui.css'), 'utf8'), /@plugin "daisyui\/theme"/);
    const all = uie(['look', 'civic-plain', '--kit', 'all', '--out', dir]);
    assert.equal(all.status, 0, all.stderr);
    assert.equal(fs.readdirSync(dir).filter((f) => f.startsWith('look.') && f !== 'look.css').length, KITS.length);
    const bad = uie(['look', 'warm-craft', '--kit', 'bulma', '--out', dir]);
    assert.notEqual(bad.status, 0);
    assert.match(bad.stderr + bad.stdout, /no kit "bulma"/);
    assert.match(uie(['look', '--kits']).stdout, /element-plus/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the kits catalogue is well formed: unique ids, known categories, links, tell risks that exist', () => {
  const cat = JSON.parse(fs.readFileSync(path.join(KITDIR, 'catalog.json'), 'utf8'));
  const tells = JSON.parse(fs.readFileSync(path.join(ROOT, 'skills/ui-evaluator/assets/data/tells.json'), 'utf8')).tells;
  assert.equal(cat.source.licence, 'MIT');
  assert.equal(cat.count, cat.items.length);
  assert.ok(cat.items.length >= 1000, 'the whole UI part of the source catalogue ships');
  const ids = new Set();
  const cats = new Set(cat.categories.map((c) => c.id));
  for (const e of cat.items) {
    assert.ok(!ids.has(e.id), `duplicate id ${e.id}`);
    ids.add(e.id);
    assert.ok(e.name && /^https?:\/\//.test(e.url), `${e.id}: name and url`);
    assert.ok(cats.has(e.category), `${e.id}: unknown category ${e.category}`);
    for (const t of e.tell_risk) assert.ok(tells[t], `${e.id}: unknown tell ${t}`);
  }
  assert.ok(cat.items.some((e) => e.tell_risk.includes('SLP-57')), 'effect kits are marked');
  for (const [file, key, min] of [['registries.json', 'registries', 500], ['effects.json', 'effects', 50], ['styles.json', 'styles', 8]]) {
    const d = JSON.parse(fs.readFileSync(path.join(KITDIR, file), 'utf8'));
    assert.ok(d[key].length >= min, `${file}: ${d[key].length}`);
    for (const e of d[key]) for (const t of e.tell_risk) assert.ok(tells[t], `${file}: unknown tell ${t}`);
  }
  for (const f of fs.readdirSync(KITDIR)) assert.ok(fs.statSync(path.join(KITDIR, f)).size < 1024 * 1024, `${f} stays under 1 MB`);
});

test('uie kits searches in any language, filters by stack, pick and risk, and shows one entry', () => {
  assert.equal(score({ name: 'FullCalendar', desc_zh: '日程日历', tags: [], stack: [] }, ['calendar']), 3);
  assert.equal(score({ name: 'x', desc_zh: '日程日历', tags: [], stack: [] }, ['日历', 'nothing']), 0);
  const cal = JSON.parse(uie(['kits', 'search', 'calendar', '--json']).stdout);
  assert.ok(cal.total >= 3 && cal.hits.some((h) => /calendar/i.test(h.name)));
  const zh = JSON.parse(uie(['kits', 'search', '日历', '--json']).stdout);
  assert.ok(zh.total >= 1);
  const safe = JSON.parse(uie(['kits', 'search', '--category', 'ui-animated', '--safe', '--limit', '500', '--json']).stdout);
  assert.ok(safe.hits.every((h) => h.tell_risk.length === 0));
  const vue = JSON.parse(uie(['kits', 'search', '--stack', 'vue', '--pick', '--limit', '500', '--json']).stdout);
  assert.ok(vue.total > 0 && vue.hits.every((h) => h.pick && h.stack.some((s) => /vue/i.test(s))));
  const show = uie(['kits', 'show', 'shadcn/ui']);
  assert.equal(show.status, 0, show.stderr);
  assert.match(show.stdout, /ui\.shadcn\.com/);
  assert.match(uie(['kits', 'effects', 'marquee']).stdout, /SLP-11/);
  assert.match(uie(['kits', 'registries', 'magic']).stdout, /@magicui/);
  assert.match(uie(['kits']).stdout, /shadcn registries/);
  assert.notEqual(uie(['kits', 'nope']).status, 0);
});

test('uie kits preview writes one page with every look on every kit it can show, and refuses unknown names', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uie-kits-preview-'));
  try {
    const r = uie(['kits', 'preview', '--looks', 'warm-craft,product-dark', '--out', dir, '--json']);
    assert.equal(r.status, 0, r.stderr);
    const index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    for (const look of ['warm-craft', 'product-dark']) {
      for (const kit of PREVIEW_KITS) {
        assert.ok(index.includes(`cells/${look}--${kit}.html`), `${look} × ${kit} in the index`);
        const cell = fs.readFileSync(path.join(dir, 'cells', `${look}--${kit}.html`), 'utf8');
        assert.match(cell, kit === 'plain' ? /href="base\.css"/ : new RegExp(`href="${look}\\.${kit}\\.css"`));
      }
    }
    assert.match(index, /need a build step: shadcn\/ui/);
    assert.match(fs.readFileSync(path.join(dir, 'cells', 'product-dark--plain.html'), 'utf8'), /data-theme="dark"/);
    const daisy = fs.readFileSync(path.join(dir, 'cells', 'warm-craft.daisyui.css'), 'utf8');
    assert.doesNotMatch(daisy, /@plugin/);
    assert.match(daisy, /:root \{\n  color-scheme: light;\n  --color-base-100:/);
    assert.notEqual(uie(['kits', 'preview', '--looks', 'nope', '--out', dir]).status, 0);
    assert.notEqual(uie(['kits', 'preview', '--kits', 'shadcn', '--out', dir]).status, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
