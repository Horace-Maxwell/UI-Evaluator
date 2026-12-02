// uie laws — the design laws, principles and heuristics catalogue of the ui-studio skill (ADR-044): each with an
// evidence grade, what to do on a page and how to see it on screenshots. The data is skills/ui-studio/knowledge/laws.json;
// the ui-build skill's references/laws.md is the short core that a builder always reads.
import fs from 'node:fs';
import path from 'node:path';
import { UsageError } from '../util/args.mjs';

export const argSpec = { boolean: ['json', 'quiet'] };

export const help = `uie laws                          the families and how many entries each has
uie laws search <words…> [--family <f>] [--grade <A|B|C|D>]
uie laws show <id or name>        one entry in full: statement, what to do, how to check, misuse, source
uie laws list [--family <f>] [--grade <g>]

Grades: A a law replicated many times in HCI; B a reliable effect that plausibly transfers to interfaces;
C contested; D a maxim. Build on A and B; C and D are reminders, never reasons to override a person's evidence.`;

export function loadKnowledge(ctx, file) {
  const p = path.join(ctx.skillDir, '..', 'ui-studio', 'knowledge', file);
  if (!fs.existsSync(p)) throw new UsageError(`the ui-studio skill is not installed next to this one (knowledge/${file} not found)`);
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

const norm = (s) => String(s || '').toLowerCase();
/** Every query word must appear; name hits count most. Pure; exported for tests. */
export function lawScore(e, words) {
  const name = norm([e.name, ...(e.aka || [])].join(' '));
  const hay = norm([e.id, e.name, ...(e.aka || []), e.family, e.statement, e.do, e.check, e.misuse].join(' '));
  let s = 0;
  for (const w of words) {
    if (!hay.includes(w)) return 0;
    s += name.includes(w) ? 3 : 1;
  }
  return s + ({ A: 0.4, B: 0.3, C: 0.1, D: 0 }[e.grade] || 0);
}

const brief = (e) => `${e.id.padEnd(30)} ${e.grade}  ${e.name}${e.aka?.length ? ` (${e.aka.join(', ')})` : ''}\n${' '.repeat(34)}${e.do}`;

export async function run(args, ctx) {
  const data = loadKnowledge(ctx, 'laws.json');
  const laws = data.laws;
  const [sub = '', ...rest] = args._ || [];
  const fam = args.family && args.family !== true ? String(args.family) : '';
  const grade = args.grade && args.grade !== true ? String(args.grade).toUpperCase() : '';
  const keep = (e) => (!fam || e.family === fam) && (!grade || e.grade === grade);
  if (!sub) {
    const by = {};
    for (const e of laws) by[e.family] = (by[e.family] || 0) + 1;
    for (const [f, n] of Object.entries(by)) ctx.print(`${f.padEnd(24)} ${n}`);
    ctx.print(`${laws.length} entries; next: uie laws search <words>, or uie laws list --family <family>`);
    ctx.result({ count: laws.length, families: by });
    return 0;
  }
  if (sub === 'list' || sub === 'search') {
    const words = rest.map(norm).filter(Boolean);
    if (sub === 'search' && !words.length) throw new UsageError('uie laws search <words…>');
    const hits = laws.filter(keep).map((e) => ({ e, s: words.length ? lawScore(e, words) : 1 })).filter((h) => h.s > 0).sort((a, b) => b.s - a.s);
    for (const h of hits) ctx.print(brief(h.e));
    ctx.print(`${hits.length} match${hits.length === 1 ? '' : 'es'}`);
    ctx.result({ total: hits.length, hits: hits.map((h) => h.e) });
    return 0;
  }
  if (sub === 'show') {
    const q = norm(rest.join(' '));
    const e = laws.find((x) => norm(x.id) === q) || laws.find((x) => norm(x.name) === q) || laws.find((x) => norm([x.name, ...(x.aka || [])].join(' ')).includes(q));
    if (!e) throw new UsageError(`no entry "${q}"; try uie laws search ${q}`);
    const lines = [`${e.name} — grade ${e.grade} (${e.family})`, `  ${e.statement}`, `  do: ${e.do}`, `  check: ${e.check}`];
    if (e.misuse) lines.push(`  misuse: ${e.misuse}`);
    if (e.numbers) lines.push(`  numbers: ${e.numbers}`);
    lines.push(`  source: ${e.source}`);
    if (e.repo_ref) lines.push(`  in the skill: ${e.repo_ref}`);
    ctx.print(lines.join('\n'));
    ctx.result({ entry: e });
    return 0;
  }
  throw new UsageError(`unknown subcommand "${sub}"\n${help}`);
}
