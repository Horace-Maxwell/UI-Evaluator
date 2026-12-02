#!/usr/bin/env node
// Copy the UI part of the ai-master-prompt catalogue (MIT, same author; NOTICE.md) into skills/ui-build/kits/ as data
// the builder searches with `uie kits` (ADR-043): every UI library, kit, effect collection, functional component and
// template it lists, the shadcn registry index, the effect vocabulary and the style recipes. Nothing is installed or
// vendored: each entry is a name, a link, an install command and a description. Each entry also carries the AI tells
// it is likely to trip (tells.json IDs), so a builder can warn the owner before using it.
//   node tools/sync-kits.mjs <path to an ai-master-prompt checkout>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'skills/ui-build/kits');
const src = process.argv[2];
if (!src || !fs.existsSync(path.join(src, 'data/resources'))) {
  process.stderr.write('usage: node tools/sync-kits.mjs <path to an ai-master-prompt checkout>\n');
  process.exit(2);
}
const read = (p) => JSON.parse(fs.readFileSync(path.join(src, p), 'utf8'));
let commit = 'unknown';
try {
  commit = execFileSync('git', ['-C', src, 'log', '-1', '--format=%h %cs'], { encoding: 'utf8' }).trim();
} catch { /* not a git checkout */ }
const SOURCE = { name: 'ai-master-prompt', url: 'https://github.com/Horace-Maxwell/ai-master-prompt', licence: 'MIT', commit };

// --- the tells an entry is likely to trip (see skills/ui-evaluator/assets/data/tells.json) ---------------------
const RISKS = [
  ['SLP-01', /gradient[- ]text|渐变文字|渐变字|流动渐变/i],
  ['SLP-08', /\bglow|光晕|发光|spotlight|聚光|aurora|极光|border[- ]beam|shine[- ]border|光束|流光|meteor|流星|neon|霓虹/i],
  ['SLP-34', /glass|玻璃|frosted|毛玻璃/i],
  ['SLP-11', /marquee|跑马灯|typewriter|打字机|blink|闪烁|pulsing|脉冲|ticker/i],
  ['SLP-09', /scroll[- ]?reveal|滚动触发|stagger|错峰|fade[- ]?in|blur[- ]?in|入场动画|whileInView/i],
  ['SLP-10', /mockup|样机|device frame|browser frame|iphone frame|safari frame|macbook/i],
  ['SLP-50', /bento/i],
  ['SLP-55', /\bblob|particles?|粒子|floating shapes|漂浮|\borb\b|气泡/i],
  ['SLP-35', /\bgrain\b|噪点|noise texture|grid background|网格背景|dot pattern|点阵背景|blueprint/i],
  ['SLP-63', /carousel|轮播/i],
  ['SLP-26', /hover zoom|tilt|倾斜|magnetic|磁吸|3d card/i],
  ['SLP-30', /number ticker|count[- ]?up|数字滚动/i],
  ['SLP-56', /hand[- ]drawn|手绘|sketch|doodle|涂鸦/i],
  ['SLP-36', /brutalis|粗野/i],
  ['SLP-02', /indigo|violet|靛蓝|紫色渐变/i],
];
const EFFECT_CATEGORIES = new Set(['ui-animated', 'ui-effects']);
function risks(text, category) {
  const out = RISKS.filter(([, re]) => re.test(text)).map(([id]) => id);
  if (EFFECT_CATEGORIES.has(category)) out.push('SLP-57');
  return [...new Set(out)].sort();
}

// --- resources -------------------------------------------------------------------------------------------------
const files = fs.readdirSync(path.join(src, 'data/resources')).filter((f) => /^ui-.*\.json$/.test(f)).sort();
const cats = read('data/categories.json').filter((c) => c.module === 'ui');
const items = [];
const seen = new Set();
for (const f of files) {
  for (const r of read(`data/resources/${f}`)) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    const text = [r.name, r.desc, ...(r.tags || [])].join(' ');
    items.push({
      id: r.id, name: r.name, url: r.url, category: r.category,
      stack: r.stack || [], install: r.ai || '', price: r.price || '', tags: r.tags || [],
      pick: !!r.star, desc_zh: r.desc || '', tell_risk: risks(text, r.category),
    });
  }
}
items.sort((a, b) => a.category.localeCompare(b.category) || Number(b.pick) - Number(a.pick) || a.name.localeCompare(b.name));
const used = new Set(items.map((i) => i.category));
const categories = cats.filter((c) => used.has(c.id)).map((c) => ({ id: c.id, title_zh: c.title, intro_zh: c.intro || '' }));

// --- shadcn registries -----------------------------------------------------------------------------------------
const reg = read('data/registries.json');
const registries = reg.registries.map((r) => ({ name: r.name, homepage: r.homepage, items: r.items ?? null, status: r.status || '', desc: r.desc || '', tell_risk: risks(`${r.name} ${r.desc}`, '') }));

// --- effect vocabulary: the markdown tables of ui/prompts/effect-vocabulary.md --------------------------------
const effects = [];
{
  const md = fs.readFileSync(path.join(src, 'ui/prompts/effect-vocabulary.md'), 'utf8');
  let group = '';
  let head = [];
  for (const line of md.split('\n')) {
    const g = line.match(/^##\s+(.*)$/);
    if (g) { group = g[1].trim(); head = []; continue; }
    if (!line.startsWith('|') || /^\|\s*-/.test(line)) continue;
    const cells = line.split('|').slice(1, -1).map((s) => s.trim());
    if (!head.length) { head = cells; continue; }
    const col = (name) => cells[head.indexOf(name)] ?? '';
    const name = col('名称');
    const e = { name, zh: col('中文'), group, looks_like_zh: col('看起来是什么样') || col('说明'), how: col('推荐实现') };
    e.tell_risk = risks(`${name} ${e.zh} ${e.looks_like_zh}`, '');
    effects.push(e);
  }
}

// --- style recipes: the sections of ui/prompts/style-recipes.md -------------------------------------------------
const styles = [];
{
  const md = fs.readFileSync(path.join(src, 'ui/prompts/style-recipes.md'), 'utf8');
  for (const sec of md.split(/\n(?=## \d+\.)/).slice(1)) {
    const [title, ...rest] = sec.split('\n');
    const body = rest.join('\n').trim();
    const field = (label) => (body.match(new RegExp(`\\*\\*${label}\\*\\*[：:]\\s*([^\\n]+)`)) || [])[1] || '';
    styles.push({ title_zh: title.replace(/^##\s+\d+\.\s*/, '').trim(), fits_zh: field('适合'), traits_zh: field('视觉特征'), avoid_zh: field('避免'), body_zh: body, tell_risk: risks(`${title} ${body}`, '') });
  }
}

// --- write -----------------------------------------------------------------------------------------------------
fs.mkdirSync(OUT, { recursive: true });
const note = 'Generated by tools/sync-kits.mjs from the source below; do not edit. Descriptions are in Chinese as in the source. tell_risk lists the ui-evaluator tells an entry is likely to trip; a risk is a warning to give the owner, not a ban.';
const write = (file, data) => {
  const text = `${JSON.stringify({ _note: note, source: SOURCE, ...data }, null, 1)}\n`;
  fs.writeFileSync(path.join(OUT, file), text);
  return `${file} ${(text.length / 1024).toFixed(0)} KB`;
};
const done = [
  write('catalog.json', { count: items.length, categories, items }),
  write('registries.json', { fetched: reg.fetched || '', count: registries.length, registries }),
  write('effects.json', { count: effects.length, effects }),
  write('styles.json', { count: styles.length, styles }),
];
process.stdout.write(`kits: ${items.length} resources in ${categories.length} categories, ${registries.length} registries, ${effects.length} effects, ${styles.length} style recipes (${commit})\n  ${done.join('\n  ')}\n`);
