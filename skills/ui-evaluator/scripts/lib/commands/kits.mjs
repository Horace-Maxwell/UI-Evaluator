// uie kits — search the UI elements the ui-build skill can offer (ADR-043): component libraries, effect and
// animation kits, functional components (charts, tables, editors, calendars…), templates, icons, illustrations,
// design systems, the shadcn registry index, an effect vocabulary and style recipes. The data lives in
// skills/ui-build/kits/*.json (tools/sync-kits.mjs); nothing here installs anything. Each hit says which AI tells it
// is likely to trip, so the builder can tell the owner before choosing it.
import fs from 'node:fs';
import path from 'node:path';
import { UsageError, intOpt } from '../util/args.mjs';
import { KITS } from '../looks/kits.mjs';
import { buildPreview, PREVIEW_KITS } from '../looks/kit-preview.mjs';
import { ensureDir } from '../util/fs.mjs';

export const argSpec = { boolean: ['json', 'quiet', 'pick', 'safe'] };

export const help = `uie kits                         what is in the catalogue: counts, categories, the theme kits
uie kits search <words…> [--category <id>] [--stack <name>] [--pick] [--safe] [--limit <n>]
uie kits show <id or name>        one entry in full
uie kits categories               the categories and how many entries each has
uie kits effects [<words>]        the effect vocabulary: names to ask for, what each looks like, how it is built
uie kits styles                   the style recipes: what fits, the visual traits, what to avoid
uie kits registries <words…>      the shadcn registry index (npx shadcn@latest add @<registry>/<item>)
uie kits preview [--looks <a,b,c>] [--kits <x,y>] [--out <dir>]
                                  a page with the same specimen in each look on each kit, for the owner to choose
                                  (kits shown: ${PREVIEW_KITS.join(', ')}; default out: .ui-evaluator/kits-preview)

Search matches every word (any language) against names, descriptions, tags, stacks and categories.
  --pick       only the catalogue's own first choices
  --safe       leave out entries likely to trip an AI tell (tell_risk not empty)
  --stack      React, Vue, Svelte, HTML, Tailwind, shadcn, Flutter, SwiftUI…
To theme a component library with a look: uie look <look> --kit <kit> (uie look --kits).`;

function load(ctx, file) {
  const p = path.join(ctx.skillDir, '..', 'ui-build', 'kits', file);
  if (!fs.existsSync(p)) throw new UsageError(`the ui-build skill is not installed next to this one (kits/${file} not found)`);
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

const norm = (s) => String(s || '').toLowerCase();
/** Score an entry against query words: every word must match somewhere; name hits count most. Pure; for tests. */
export function score(entry, words) {
  const name = norm(entry.name);
  const hay = norm([entry.id, entry.name, entry.desc_zh, entry.desc, entry.category, entry.zh, entry.looks_like_zh, entry.how, entry.group, ...(entry.tags || []), ...(entry.stack || [])].join(' '));
  let s = 0;
  for (const w of words) {
    if (!hay.includes(w)) return 0;
    s += name.includes(w) ? 3 : 1;
  }
  return s + (entry.pick ? 1 : 0);
}

const risk = (e) => (e.tell_risk?.length ? `  [tell risk: ${e.tell_risk.join(', ')}]` : '');
function line(e) {
  const head = `${e.pick ? '★ ' : ''}${e.name}  (${e.category}; ${(e.stack || []).join(', ') || 'any stack'})${risk(e)}`;
  return [head, `    ${e.url}`, e.install ? `    install: ${e.install}` : '', `    ${e.desc_zh}`].filter(Boolean).join('\n');
}

export async function run(args, ctx) {
  const [sub = '', ...rest] = args._ || [];
  const words = rest.map(norm).filter(Boolean);
  const limit = intOpt(args.limit, '--limit', { min: 1, max: 500, fallback: 20 });

  if (!sub) {
    const cat = load(ctx, 'catalog.json');
    const reg = load(ctx, 'registries.json');
    const eff = load(ctx, 'effects.json');
    const sty = load(ctx, 'styles.json');
    ctx.print(`${cat.count} resources in ${cat.categories.length} categories, ${reg.count} shadcn registries, ${eff.count} named effects, ${sty.count} style recipes (source: ${cat.source.name} ${cat.source.commit}, ${cat.source.licence})`);
    ctx.print(`theme kits (uie look <look> --kit <kit>): ${KITS.map((k) => k.id).join(', ')}`);
    ctx.print('next: uie kits categories, or uie kits search <words>');
    ctx.result({ resources: cat.count, categories: cat.categories.length, registries: reg.count, effects: eff.count, styles: sty.count, theme_kits: KITS.map((k) => k.id), source: cat.source });
    return 0;
  }
  if (sub === 'categories') {
    const cat = load(ctx, 'catalog.json');
    const n = {};
    for (const i of cat.items) n[i.category] = (n[i.category] || 0) + 1;
    const rows = cat.categories.map((c) => ({ ...c, count: n[c.id] || 0 }));
    for (const r of rows) ctx.print(`${r.id.padEnd(22)} ${String(r.count).padStart(4)}  ${r.title_zh}`);
    ctx.result({ categories: rows });
    return 0;
  }
  if (sub === 'search' || sub === 'show') {
    const cat = load(ctx, 'catalog.json');
    if (sub === 'show') {
      const q = norm(rest.join(' '));
      if (!q) throw new UsageError('uie kits show <id or name>');
      const e = cat.items.find((i) => norm(i.id) === q) || cat.items.find((i) => norm(i.name) === q) || cat.items.find((i) => norm(i.name).includes(q));
      if (!e) throw new UsageError(`no entry "${q}"; try uie kits search ${q}`);
      ctx.print(line(e));
      if (e.tags.length) ctx.print(`    tags: ${e.tags.join(', ')}`);
      ctx.result({ entry: e });
      return 0;
    }
    if (!words.length && !args.category && !args.stack) throw new UsageError('uie kits search <words…> (or --category / --stack)');
    const stack = args.stack && args.stack !== true ? norm(args.stack) : '';
    const category = args.category && args.category !== true ? String(args.category) : '';
    let hits = cat.items
      .filter((e) => (!category || e.category === category) && (!stack || e.stack.some((s) => norm(s).includes(stack))) && (!args.pick || e.pick) && (!args.safe || !e.tell_risk.length))
      .map((e) => ({ e, s: words.length ? score(e, words) : 1 + (e.pick ? 1 : 0) }))
      .filter((h) => h.s > 0)
      .sort((a, b) => b.s - a.s || a.e.name.localeCompare(b.e.name));
    const total = hits.length;
    hits = hits.slice(0, limit);
    for (const h of hits) ctx.print(line(h.e));
    ctx.print(`${total} match${total === 1 ? '' : 'es'}${total > hits.length ? `, first ${hits.length} shown (--limit)` : ''}`);
    ctx.result({ total, hits: hits.map((h) => h.e) });
    return 0;
  }
  if (sub === 'effects') {
    const eff = load(ctx, 'effects.json').effects;
    const hits = words.length ? eff.filter((e) => score(e, words) > 0) : eff;
    let group = '';
    for (const e of hits) {
      if (e.group !== group) ctx.print(`\n${(group = e.group)}`);
      ctx.print(`  ${e.name}${e.zh ? ` (${e.zh})` : ''}: ${e.looks_like_zh}${e.how ? ` — ${e.how}` : ''}${risk(e)}`);
    }
    ctx.result({ effects: hits });
    return 0;
  }
  if (sub === 'styles') {
    const sty = load(ctx, 'styles.json').styles;
    for (const s of sty) ctx.print(`${s.title_zh}${risk(s)}\n  适合: ${s.fits_zh}\n  特征: ${s.traits_zh}${s.avoid_zh ? `\n  避免: ${s.avoid_zh}` : ''}`);
    ctx.result({ styles: sty });
    return 0;
  }
  if (sub === 'registries') {
    const reg = load(ctx, 'registries.json').registries;
    const hits = (words.length ? reg.filter((r) => words.every((w) => norm(`${r.name} ${r.desc} ${r.homepage}`).includes(w))) : reg).slice(0, limit);
    for (const r of hits) ctx.print(`${r.name}  ${r.homepage}${r.items ? `  (${r.items} items)` : ''}${risk(r)}\n    ${r.desc}`);
    ctx.print(`next: npx shadcn@latest list ${hits[0]?.name || '@<registry>'}, then npx shadcn@latest add ${hits[0]?.name || '@<registry>'}/<item>`);
    ctx.result({ registries: hits });
    return 0;
  }
  if (sub === 'preview') {
    const spec = JSON.parse(fs.readFileSync(path.join(ctx.skillDir, '..', 'ui-build', 'looks', 'looks.json'), 'utf8'));
    const pickList = (v, all, what) => {
      if (!v || v === true) return all;
      const ids = String(v).split(',').map((x) => x.trim()).filter(Boolean);
      for (const id of ids) if (!all.includes(id)) throw new UsageError(`--${what}: no ${what.slice(0, -1)} "${id}"; choose from ${all.join(', ')}`);
      return ids;
    };
    const lookIds = pickList(args.looks, spec.looks.map((l) => l.id), 'looks');
    const kitIds = pickList(args.kits, PREVIEW_KITS, 'kits');
    const baseCss = fs.readFileSync(path.join(ctx.skillDir, '..', 'ui-build', 'assets', 'base.css'), 'utf8');
    const files = buildPreview(lookIds.map((id) => spec.looks.find((l) => l.id === id)), kitIds, { baseCss });
    const out = path.resolve(args.out && args.out !== true ? String(args.out) : path.join(ctx.root || process.cwd(), '.ui-evaluator', 'kits-preview'));
    for (const [rel, text] of Object.entries(files)) {
      ensureDir(path.dirname(path.join(out, rel)));
      fs.writeFileSync(path.join(out, rel), text);
    }
    const index = path.join(out, 'index.html');
    ctx.print(`${lookIds.length} look(s) × ${kitIds.length} kit(s): ${index}`);
    ctx.print('  open it (it loads the kits and fonts from public CDNs) or shoot it: uie shoot ' + index);
    ctx.result({ index, looks: lookIds, kits: kitIds, files: Object.keys(files).length });
    return 0;
  }
  throw new UsageError(`unknown subcommand "${sub}"\n${help}`);
}
