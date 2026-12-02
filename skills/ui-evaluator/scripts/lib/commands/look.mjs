// uie look — write one of the ui-build skill's looks into a project, optionally with the project's own accent colour,
// ground hue or larger type (ADR-042). The colours are solved again, so the result keeps every text pair at 4.5:1 and
// every border and focus pair at 3:1, and its DESIGN.md passes the token checks once its placeholders are filled.
// This is how two products that suit the same look stop looking alike: same composition, their own colour.
import fs from 'node:fs';
import path from 'node:path';
import { ensureDir } from '../util/fs.mjs';
import { UsageError } from '../util/args.mjs';
import { parseColor, toOklch } from '../util/color.mjs';
import { buildLook } from '../looks/generate.mjs';
import { KITS, KIT_IDS, kitTheme, designTheme, themeProblems } from '../looks/kits.mjs';
import { parseDesign } from '../tokens/design.mjs';
import { checkTokens } from '../tokens/check.mjs';

export const argSpec = { boolean: ['json', 'quiet', 'care', 'force', 'list', 'kits'] };

export const help = `uie look <id> [--accent <colour>] [--ground-hue <degrees>] [--care] [--out <dir>] [--force]
uie look <id> --kit <kit>[,<kit>…]
uie look --from <DESIGN.md> --kit <kit>[,<kit>…] [--out <dir>]
uie look --list | --kits

Writes the look's tokens to <out>/look.css and its design file to <out>/DESIGN.md (default --out: the project root).
Link look.css after the ui-build skill's assets/base.css. Fill the DESIGN.md placeholders, then \`uie tokens check\`.
  --accent <colour>     the project's own accent (hex, rgb() or oklch()): its hue and chroma drive the accent ramp;
                        the lightness of each step is solved for contrast, so a pale brand colour still yields a
                        primary button that reads. Ignored by dark looks, whose primary is light ink.
  --ground-hue <deg>    the hue of the grounds and greys (0–360), for example 80 for paper, 230 for a cool blue-grey
  --care                larger type and controls for older readers (body 18–20 px, 56 px controls)
  --force               overwrite an existing DESIGN.md (otherwise the design file is written as DESIGN.look.md)
  --kit <kit>           also write the look as a component library's theme, look.<kit>.css or .json (ADR-043):
                        ${KIT_IDS.join(', ')}; "all" writes every one
  --from <file>         write the kit themes from any DESIGN.md in the Google format (a brand's file, a Claude Design
                        export, the project's own) instead of a look; its colours are kept, and every mapped pair
                        under 4.5:1 is reported as a problem
  --list                the looks and what each fits
  --kits                the component libraries a look can be written for, and how to apply each file`;

function loadSpec(ctx) {
  const file = path.join(ctx.skillDir, '..', 'ui-build', 'looks', 'looks.json');
  if (!fs.existsSync(file)) throw new UsageError('the ui-build skill is not installed next to this one (looks/looks.json not found)');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** A look's spec with the project's overrides applied. Pure; exported for tests. */
export function customise(look, { accent, groundHue, care } = {}) {
  const out = structuredClone(look);
  const notes = [];
  if (accent && !look.dark) {
    const c = parseColor(accent);
    if (!c) throw new UsageError(`--accent: not a colour: ${accent}`);
    const o = toOklch(c);
    if (!Number.isFinite(o.h) || o.c < 0.02) throw new UsageError(`--accent ${accent} is nearly grey; give a colour with some saturation, or keep the look's accent`);
    out.accent = { h: Math.round(o.h), c: Math.min(0.22, Math.max(0.06, o.c)) };
    notes.push(`accent from ${accent} (hue ${out.accent.h})`);
  }
  if (groundHue !== undefined) {
    const h = Number(groundHue);
    if (!Number.isFinite(h) || h < 0 || h > 360) throw new UsageError('--ground-hue must be a number of degrees from 0 to 360');
    out.neutral = { ...out.neutral, h };
    notes.push(`ground hue ${h}`);
  }
  if (care && !look.care) {
    out.care = true;
    out.type = { ...out.type, base_min: Math.max(18, out.type.base_min), base_max: Math.max(20, out.type.base_max), leading_body: Math.max(1.7, out.type.leading_body) };
    notes.push('care: larger type and controls');
  }
  return { look: out, notes };
}

export async function run(args, ctx) {
  const spec = loadSpec(ctx);
  if (args.list) {
    for (const l of spec.looks) ctx.print(`${l.id.padEnd(18)} ${l.name_zh}  ${l.summary}`);
    ctx.result({ looks: spec.looks.map((l) => ({ id: l.id, name: l.name, name_zh: l.name_zh, summary: l.summary })) });
    return 0;
  }
  if (args.kits) {
    for (const k of KITS) ctx.print(`${k.id.padEnd(13)} ${k.name.padEnd(22)} ${k.stack.join(', ')}\n${' '.repeat(14)}${k.how}`);
    ctx.result({ kits: KITS.map((k) => ({ id: k.id, name: k.name, stack: k.stack, file: `look.${k.id}.${k.ext}`, how: k.how })) });
    return 0;
  }
  if (args.from && args.from !== true) {
    const src = path.resolve(String(args.from));
    if (!fs.existsSync(src)) throw new UsageError(`--from: no file ${src}`);
    const parsed = parseDesign(fs.readFileSync(src, 'utf8'));
    if (!parsed.fm || !parsed.fm.colors) throw new UsageError(`--from: ${src} has no colors in its front matter (a DESIGN.md in the Google format)`);
    const kitIds = args.kit && args.kit !== true ? String(args.kit).split(',').map((x) => x.trim()).filter(Boolean) : [];
    if (!kitIds.length) throw new UsageError('--from needs --kit <kit>[,<kit>…] or --kit all');
    const wanted = kitIds.includes('all') ? KIT_IDS : kitIds;
    for (const k of wanted) if (!KIT_IDS.includes(k)) throw new UsageError(`--kit: no kit "${k}"; the kits are ${KIT_IDS.join(', ')}`);
    const { theme, notes } = designTheme(parsed.fm, { id: path.basename(src, '.md').toLowerCase() });
    const outDir = ensureDir(path.resolve(args.out && args.out !== true ? String(args.out) : ctx.root || process.cwd()));
    const problems = [];
    const files = wanted.map((k) => {
      const { file, text, kit } = kitTheme(k, theme);
      fs.writeFileSync(path.join(outDir, file), text);
      problems.push(...themeProblems(k, text));
      return { kit: k, file: path.join(outDir, file), how: kit.how };
    });
    ctx.result({ from: src, kits: files, notes, problems });
    ctx.print(`themes from ${src}: ${files.map((f) => path.basename(f.file)).join(', ')}`);
    for (const n of notes) ctx.print(`  note: ${n}`);
    for (const p of problems) ctx.print(`  problem: ${p}`);
    return problems.length ? 2 : 0;
  }
  const id = args._?.[0];
  if (!id) throw new UsageError(`name a look: uie look <id>, one of ${spec.looks.map((l) => l.id).join(', ')} (uie look --list)`);
  const base = spec.looks.find((l) => l.id === id);
  if (!base) throw new UsageError(`no look "${id}"; the looks are ${spec.looks.map((l) => l.id).join(', ')}`);
  const { look, notes } = customise(base, { accent: args.accent && args.accent !== true ? String(args.accent) : undefined, groundHue: args['ground-hue'], care: !!args.care });
  const { css, design } = buildLook(look);
  const header = notes.length ? `/* Customised for this project with uie look: ${notes.join('; ')}. */\n` : '';
  const outDir = ensureDir(path.resolve(args.out && args.out !== true ? String(args.out) : ctx.root || process.cwd()));
  const cssFile = path.join(outDir, 'look.css');
  fs.writeFileSync(cssFile, header + css);
  const designTarget = path.join(outDir, 'DESIGN.md');
  const designFile = fs.existsSync(designTarget) && !args.force ? path.join(outDir, 'DESIGN.look.md') : designTarget;
  fs.writeFileSync(designFile, design);
  const kitIds = args.kit && args.kit !== true ? String(args.kit).split(',').map((x) => x.trim()).filter(Boolean) : [];
  const wanted = kitIds.includes('all') ? KIT_IDS : kitIds;
  for (const k of wanted) if (!KIT_IDS.includes(k)) throw new UsageError(`--kit: no kit "${k}"; the kits are ${KIT_IDS.join(', ')} (uie look --kits)`);
  const kitFiles = wanted.map((k) => {
    const { file, text, kit } = kitTheme(k, look);
    const full = path.join(outDir, file);
    fs.writeFileSync(full, kit.ext === 'css' ? header + text : text);
    return { kit: k, file: full, how: kit.how };
  });
  // The generated file must pass the same checks an audit runs once its placeholders are filled.
  const filled = design.replace(/<[^<>\n]+>/g, 'x').replace(/\[[^\]\n]+\]/g, 'Filled.');
  const d = parseDesign(filled, { work: 'new' });
  const k = checkTokens(d, { surfaces: [{ id: 'home', mode: 'persuade' }] });
  const problems = [...d.problems, ...k.errors, ...k.warnings];
  const rel = (p) => {
    const r = path.relative(process.cwd(), p);
    return r && !r.startsWith('..') ? r : p;
  };
  ctx.result({ look: id, css: rel(cssFile), design: rel(designFile), kits: kitFiles.map((k) => ({ ...k, file: rel(k.file) })), customised: notes, problems });
  ctx.print(`look ${id}${notes.length ? ` (${notes.join('; ')})` : ''}: ${rel(cssFile)}, ${rel(designFile)}`);
  if (designFile !== designTarget) ctx.print('  DESIGN.md exists, so the design file was written as DESIGN.look.md (--force overwrites)');
  for (const k of kitFiles) ctx.print(`  ${k.kit}: ${rel(k.file)} — ${k.how}`);
  ctx.print(kitFiles.length ? '  next: apply the kit theme as above (look.css keeps the tokens for your own parts), fill the DESIGN.md placeholders, then `uie tokens check`' : '  next: link look.css after base.css, fill the DESIGN.md placeholders, then `uie tokens check`');
  for (const p of problems) ctx.print(`  problem: ${p}`);
  return problems.length ? 2 : 0;
}
