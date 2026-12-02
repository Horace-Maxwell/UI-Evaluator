// uie systems — the major design systems as the ui-studio skill knows them (ADR-044): principles, published tokens
// (grid, type, radii, motion, touch targets), component and content conventions, accessibility rules, and the look and
// kit that come closest. Summaries in the project's own words with their sources; systems whose terms restrict reuse
// are marked "ideas only". The data is skills/ui-studio/knowledge/systems.json.
import { UsageError } from '../util/args.mjs';
import { loadKnowledge } from './laws.mjs';

export const argSpec = { boolean: ['json', 'quiet'] };

export const help = `uie systems                       every system: owner, platforms, closest look and kit
uie systems show <id or name>     one system in full: principles, tokens, components, content, accessibility, sources
uie systems start <id or name>    the commands that start a build in that system's manner (look, kit, its own library)

When a product lives on a platform (an iOS app, an Android app, a Windows app, a mini program), follow that platform's
system. When an owner says "like Apple" or "Material style" for a website, borrow the way of composing through the
closest look, never the company's identity. Systems marked ideas only are summarised for their principles; their own
text, components and assets are for products on their platform.`;

const norm = (s) => String(s || '').toLowerCase();
function find(list, q) {
  const n = norm(q);
  return list.find((s) => norm(s.id) === n) || list.find((s) => norm(s.name) === n) || list.find((s) => norm(`${s.name} ${s.owner}`).includes(n));
}

export async function run(args, ctx) {
  const data = loadKnowledge(ctx, 'systems.json');
  const list = data.systems;
  const [sub = '', ...rest] = args._ || [];
  if (!sub || sub === 'list') {
    for (const s of list) ctx.print(`${s.id.padEnd(20)} ${s.name} (${s.owner}; ${(s.platforms || []).join(', ')})${s.ideas_only ? ' [ideas only]' : ''}\n${' '.repeat(21)}look: ${s.closest_look || '—'}; kit: ${s.closest_kit || '—'}${s.official_library ? `; library: ${s.official_library}` : ''}`);
    ctx.print(`${list.length} systems (checked ${data.checked}); next: uie systems show <id>`);
    ctx.result({ count: list.length, systems: list.map(({ id, name, owner, platforms, ideas_only, closest_look, closest_kit }) => ({ id, name, owner, platforms, ideas_only, closest_look, closest_kit })) });
    return 0;
  }
  const s = find(list, rest.join(' '));
  if (!s) throw new UsageError(`no system "${rest.join(' ')}"; uie systems lists them`);
  if (sub === 'show') {
    const t = s.tokens || {};
    const out = [`${s.name} — ${s.owner} (${s.kind}; ${(s.platforms || []).join(', ')})${s.ideas_only ? ' [ideas only: its text, components and assets are for its own platform]' : ''}`, `  docs licence: ${s.docs_licence || 'see the source'}; follow when: ${s.when_to_follow || '—'}`, '  principles:', ...(s.principles || []).map((p) => `    - ${p}`), '  tokens:'];
    for (const [k, v] of Object.entries(t)) out.push(`    ${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`);
    for (const key of ['components', 'content', 'accessibility']) if (s[key]?.length) out.push(`  ${key}:`, ...s[key].map((x) => `    - ${x}`));
    out.push(`  closest look: ${s.closest_look || '—'}; closest kit: ${s.closest_kit || '—'}; official library: ${s.official_library || '—'}`);
    out.push('  sources:', ...(s.sources || []).map((x) => `    ${x.url}${x.what ? ` — ${x.what}` : ''}`));
    if (s.unverified?.length) out.push(`  not verified: ${s.unverified.join('; ')}`);
    ctx.print(out.join('\n'));
    ctx.result({ system: s });
    return 0;
  }
  if (sub === 'start') {
    const steps = [];
    if (s.official_library) steps.push(`On ${s.name}'s own platform or stack, use its library (${s.official_library}) and its tokens as they are.`);
    if (s.closest_look) steps.push(`For a website in its manner: uie look ${s.closest_look}${s.closest_kit && !/\s/.test(s.closest_kit) ? ` --kit ${s.closest_kit}` : ''} --accent <the product's own colour>`);
    steps.push(`Read its conventions with uie systems show ${s.id}, and keep its touch target (${s.tokens?.touch_target_min || 'at least 44 px'}) and focus style.`);
    if (s.ideas_only) steps.push('Ideas only: borrow its principles, not its text, components, icons or assets.');
    steps.push('Never use the company\'s logo, product names, product photographs or fonts the product cannot license.');
    ctx.print(steps.map((x, i) => `${i + 1}. ${x}`).join('\n'));
    ctx.result({ system: s.id, steps });
    return 0;
  }
  throw new UsageError(`unknown subcommand "${sub}"\n${help}`);
}
