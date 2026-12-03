// The UI-Studio tools a remote host (ChatGPT, Codex, any MCP client) can call. Each one is read-only, keeps nothing
// between calls and works on its own: it searches the knowledge the skills ship (design laws, design systems, the UI
// resources catalogue), writes a look or a DESIGN.md as component-library themes, measures a colour pair, or scans one
// source file with the static lint rules. Nothing here renders a page, opens a browser or reaches another server.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './validate.mjs';
import { parseColor, contrastRatio, composite, toHex } from '../../skills/ui-evaluator/scripts/lib/util/color.mjs';
import { buildLook } from '../../skills/ui-evaluator/scripts/lib/looks/generate.mjs';
import { KITS, KIT_IDS, kitTheme, designTheme, themeProblems } from '../../skills/ui-evaluator/scripts/lib/looks/kits.mjs';
import { customise } from '../../skills/ui-evaluator/scripts/lib/commands/look.mjs';
import { lawScore } from '../../skills/ui-evaluator/scripts/lib/commands/laws.mjs';
import { score as resourceScore } from '../../skills/ui-evaluator/scripts/lib/commands/kits.mjs';
import { parseDesign } from '../../skills/ui-evaluator/scripts/lib/tokens/design.mjs';
import { lint, RULE_META } from '../../skills/ui-evaluator/scripts/lib/lint/index.mjs';
import { loadProjectContext } from '../../skills/ui-evaluator/scripts/lib/lint/files.mjs';

const SKILLS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'skills');
const readJson = (...p) => JSON.parse(fs.readFileSync(path.join(SKILLS, ...p), 'utf8'));
const LAWS = readJson('ui-studio', 'knowledge', 'laws.json');
const SYSTEMS = readJson('ui-studio', 'knowledge', 'systems.json');
const CATALOG = readJson('ui-build', 'kits', 'catalog.json');
const LOOKS = readJson('ui-build', 'looks', 'looks.json');
export const VERSION = readJson('ui-evaluator', 'scripts', 'package.json').version;

const LOOK_IDS = LOOKS.looks.map((l) => l.id);
const CATEGORY_IDS = CATALOG.categories.map((c) => c.id);
const norm = (s) => String(s || '').toLowerCase().trim();
const words = (q) => norm(q).split(/\s+/).filter(Boolean);

/** A tool's own failure: shown to the model as an error result, never as a protocol error. */
export class ToolError extends Error {}

// --- shared schema pieces ----------------------------------------------------------------------------------------
const str = (description, extra = {}) => ({ type: 'string', ...(description ? { description } : {}), ...extra });
const obj = (properties, required = [], description) => ({ type: 'object', ...(description ? { description } : {}), properties, required, additionalProperties: false });
const looseObj = (description) => ({ type: 'object', description, additionalProperties: true });
const arr = (items, description, extra = {}) => ({ type: 'array', ...(description ? { description } : {}), items, ...extra });
const themeFile = obj({
  kit: str('Kit id'),
  file: str('Suggested file name'),
  how: str('How to apply the file in that library'),
  text: str('The theme file itself (CSS or JSON)'),
}, ['kit', 'file', 'how', 'text']);

const lawBrief = (e) => ({ id: e.id, name: e.name, aka: e.aka || [], family: e.family, grade: e.grade, statement: e.statement, do: e.do });
const lawBriefSchema = obj({ id: str(''), name: str(''), aka: arr(str(''), ''), family: str(''), grade: str(''), statement: str(''), do: str('') }, ['id', 'name', 'aka', 'family', 'grade', 'statement', 'do']);

const STOP = new Set('a an the of on in at to for and or with by from about how what which when where why should does do is are be can my our your this that these those it its page screen app website site ui design'.split(' '));
const stem = (x) => (x.length > 4 && x.endsWith('ies') ? `${x.slice(0, -3)}y` : x.length > 4 && x.endsWith('es') && !x.endsWith('ses') ? x.slice(0, -2) : x.length > 3 && x.endsWith('s') && !x.endsWith('ss') ? x.slice(0, -1) : x);
const lawHay = (e) => norm([e.id, e.name, ...(e.aka || []), e.family, e.statement, e.do, e.check, e.misuse].join(' '));
// A word found in few entries says more than one found in many (inverse document frequency).
const startsWord = (hay, k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(hay);
const rarity = (k) => Math.log((LAWS.laws.length + 1) / (LAWS.laws.filter((e) => startsWord(lawHay(e), k)).length + 1));
function partialScore(e, keys, weight) {
  const name = norm([e.id, e.name, ...(e.aka || [])].join(' '));
  const hay = lawHay(e);
  let s = 0;
  for (const k of keys) if (startsWord(hay, k)) s += weight.get(k) * (startsWord(name, k) ? 3 : 1);
  return s ? s + ({ A: 0.4, B: 0.3, C: 0.1, D: 0 }[e.grade] || 0) / 10 : 0;
}

function findLaw(q) {
  const n = norm(q);
  const L = LAWS.laws;
  const w = words(q);
  return L.find((x) => norm(x.id) === n) || L.find((x) => norm(x.name) === n) || L.find((x) => (x.aka || []).some((a) => norm(a) === n)) || L.find((x) => norm([x.name, ...(x.aka || [])].join(' ')).includes(n)) || L.find((x) => w.every((y) => norm([x.id, x.name, ...(x.aka || [])].join(' ')).includes(y)));
}
function findSystem(q) {
  const n = norm(q);
  const S = SYSTEMS.systems;
  const w = words(q);
  return S.find((s) => norm(s.id) === n) || S.find((s) => norm(s.name) === n) || S.find((s) => norm(`${s.name} ${s.owner}`).includes(n)) || S.find((s) => w.every((x) => norm(`${s.id} ${s.name} ${s.owner}`).includes(x)));
}
function startSteps(s) {
  const steps = [];
  if (s.official_library) steps.push(`On ${s.name}'s own platform or stack, use its library (${s.official_library}) and its tokens as they are.`);
  if (s.closest_look) steps.push(`For a website in its manner, start from the look "${s.closest_look}"${s.closest_kit ? ` on the kit "${s.closest_kit}"` : ''} (create_look_theme) with the product's own accent colour.`);
  steps.push(`Keep its touch target (${s.tokens?.touch_target_min || 'at least 44 px'}) and focus style.`);
  if (s.ideas_only) steps.push('Ideas only: borrow its principles, not its text, components, icons or assets.');
  steps.push("Never use the company's logo, product names, product photographs or fonts the product cannot license.");
  return steps;
}

// The project context of an empty folder: a scanned snippet is judged on its own, with no DESIGN.md or PRODUCT.md.
let emptyProject = null;
async function blankProject() {
  if (emptyProject) return emptyProject;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-studio-mcp-'));
  emptyProject = { root, project: await loadProjectContext(root, { fast: false }) };
  return emptyProject;
}

const LINT_EXT = { html: 'html', css: 'css', jsx: 'jsx', tsx: 'tsx', vue: 'vue', svelte: 'svelte', astro: 'astro' };
const NOT_CHECKED = 'A static scan of the source text only. Not checked: anything that needs the page rendered (contrast as drawn, layout and overflow, focus order and keyboard use, touch-target size, motion as played, screen-reader output). Run the UI-Studio browser checks locally, or test by hand, before calling a page accessible.';

// --- the tools --------------------------------------------------------------------------------------------------
export const TOOLS = [
  {
    name: 'search_design_laws',
    title: 'Search design laws',
    description: `Search UI-Studio's catalogue of ${LAWS.laws.length} design laws, principles and heuristics (Fitts's law, Hick's law, Gestalt grouping, memory limits, Nielsen's heuristics, Norman's principles and more). Each result has an evidence grade (A replicated HCI law or normative standard, B reliable effect, C contested, D rule of thumb), a one-line statement and what to do on a page. Use it when someone asks which principle applies to a design question, or wants the reasoning behind a layout choice. Entries holding every word of the query (in names, aliases and text) come first; when none holds them all, entries holding the most of them are returned with a note. With an empty query and a family or grade, lists that whole group. Use get_design_law for one entry in full.`,
    inputSchema: obj({
      query: str('Words to look for, in English, such as "target size" or "choice overload"; may be empty when a family or grade is given', { maxLength: 200 }),
      family: str('Only this family', { enum: LAWS.families }),
      grade: str('Only this evidence grade', { enum: ['A', 'B', 'C', 'D'] }),
      limit: { type: 'integer', description: 'Most results to return (default 10)', minimum: 1, maximum: 30 },
    }, ['query']),
    outputSchema: obj({ total: { type: 'integer', description: 'How many entries matched' }, results: arr(lawBriefSchema, 'The best matches first'), note: str('Present when no entry matched every word') }, ['total', 'results']),
    run({ query, family, grade, limit = 10 }) {
      const w = words(query);
      if (!w.length && !family && !grade) throw new ToolError('Give a query, a family or a grade.');
      const order = { A: 0, B: 1, C: 2, D: 3 };
      const pool = LAWS.laws.filter((e) => (!family || e.family === family) && (!grade || e.grade === grade));
      let hits = pool.map((e) => ({ e, s: w.length ? lawScore(e, w) : 4 - (order[e.grade] ?? 4) })).filter((h) => h.s > 0).sort((a, b) => b.s - a.s);
      if (hits.length || !w.length) return { total: hits.length, results: hits.slice(0, limit).map((h) => lawBrief(h.e)) };
      // No entry holds every word: rank by how many of the meaningful words each entry holds.
      const keys = [...new Set(w.filter((x) => !STOP.has(x)).map(stem))];
      const weight = new Map(keys.map((k) => [k, rarity(k)]));
      hits = pool.map((e) => ({ e, s: partialScore(e, keys, weight) })).filter((h) => h.s > 0).sort((a, b) => b.s - a.s);
      return {
        total: hits.length,
        results: hits.slice(0, limit).map((h) => lawBrief(h.e)),
        ...(hits.length ? { note: 'No entry matched every word; these match some of them, the most matched first.' } : {}),
      };
    },
  },
  {
    name: 'get_design_law',
    title: 'Get a design law',
    description: 'One design law, principle or heuristic from the UI-Studio catalogue in full: the statement, what to do on a page, how to check it on a screenshot, how it is commonly misused, any numbers, the evidence grade and the source. Give its id (from search_design_laws) or its name, such as "Fitts\'s law".',
    inputSchema: obj({ law: str('The entry\'s id or name', { minLength: 1, maxLength: 120 }) }, ['law']),
    outputSchema: obj({ law: looseObj('The entry: id, name, aka, family, grade, statement, do, check, misuse, numbers, source') }, ['law']),
    run({ law }) {
      const e = findLaw(law);
      if (!e) throw new ToolError(`No entry matches "${law.slice(0, 120)}". Try search_design_laws with a word from its name.`);
      return { law: e };
    },
  },
  {
    name: 'list_design_systems',
    title: 'List design systems',
    description: `The ${SYSTEMS.systems.length} design systems UI-Studio summarises from each system's own published documentation (Apple Human Interface Guidelines, Material 3, Fluent 2, Carbon, Spectrum 2, Primer, GOV.UK, USWDS, Ant Design, TDesign, Arco, Semi, HarmonyOS, WeChat and others): owner, platforms, whether it lends ideas only, and the closest UI-Studio look and component-library kit. Use get_design_system for one in full.`,
    inputSchema: obj({}),
    outputSchema: obj({
      checked: str('When the summaries were last checked against the sources'),
      systems: arr(obj({
        id: str(''), name: str(''), owner: str(''), kind: str(''), platforms: arr(str(''), ''), ideas_only: { type: 'boolean', description: 'Its text, components and assets are for its own platform; borrow principles only' },
        closest_look: { type: ['string', 'null'] }, closest_kit: { type: ['string', 'null'] }, official_library: { type: ['string', 'null'] },
      }, ['id', 'name', 'owner', 'kind', 'platforms', 'ideas_only', 'closest_look', 'closest_kit', 'official_library']), ''),
    }, ['checked', 'systems']),
    run() {
      return {
        checked: SYSTEMS.checked,
        systems: SYSTEMS.systems.map((s) => ({ id: s.id, name: s.name, owner: s.owner, kind: s.kind, platforms: s.platforms || [], ideas_only: !!s.ideas_only, closest_look: s.closest_look || null, closest_kit: s.closest_kit || null, official_library: s.official_library || null })),
      };
    },
  },
  {
    name: 'get_design_system',
    title: 'Get a design system',
    description: "One design system as UI-Studio summarises it, in the project's own words with links to its sources: principles, published tokens (layout, type scale, radii, motion, touch targets), component, content and accessibility conventions, when to follow it, the closest look and kit, and the first steps for building in its manner. Values that could not be confirmed are listed as unverified. Give its id (from list_design_systems) or its name, such as \"Material 3\" or \"GOV.UK\".",
    inputSchema: obj({ system: str("The system's id or name", { minLength: 1, maxLength: 120 }) }, ['system']),
    outputSchema: obj({ system: looseObj('The summary, with its sources'), start_steps: arr(str(''), 'How to start a build in its manner') }, ['system', 'start_steps']),
    run({ system }) {
      const s = findSystem(system);
      if (!s) throw new ToolError(`No design system matches "${system.slice(0, 120)}". list_design_systems names them all.`);
      return { system: s, start_steps: startSteps(s) };
    },
  },
  {
    name: 'search_ui_resources',
    title: 'Search UI resources',
    description: `Search UI-Studio's catalogue of ${CATALOG.items.length} UI resources: component libraries, animation and effect kits, charts, tables, editors, templates, icons, illustrations, fonts and design-system kits, with their link, stack, install command and the generic-AI-look risks each tends to bring. Descriptions are in Chinese (description_zh); translate them for the person when needed. Use it when someone needs a component, library or asset for a build. Every query word must match; filter by category or stack to narrow.`,
    inputSchema: obj({
      query: str('Words to look for, such as "date picker" or "chart react"; may be empty when a category or stack is given', { maxLength: 200 }),
      category: str('Only this category', { enum: CATEGORY_IDS }),
      stack: str('Only resources for this stack, such as React, Vue, Svelte, HTML, Tailwind, Flutter or SwiftUI', { maxLength: 40 }),
      picks_only: { type: 'boolean', description: "Only the catalogue's own first choices" },
      avoid_ai_tells: { type: 'boolean', description: 'Leave out resources likely to give a page a generic AI look' },
      limit: { type: 'integer', description: 'Most results to return (default 10)', minimum: 1, maximum: 40 },
    }, ['query']),
    outputSchema: obj({
      total: { type: 'integer', description: 'How many entries matched' },
      results: arr(obj({
        id: str(''), name: str(''), category: str(''), stack: arr(str(''), ''), url: str(''), install: { type: ['string', 'null'] },
        description_zh: str('The description, in Chinese'), tags: arr(str(''), ''), first_choice: { type: 'boolean' }, tell_risk: arr(str(''), 'Generic-AI-look tells it tends to trip'),
      }, ['id', 'name', 'category', 'stack', 'url', 'install', 'description_zh', 'tags', 'first_choice', 'tell_risk']), 'The best matches first'),
    }, ['total', 'results']),
    run({ query, category, stack, picks_only, avoid_ai_tells, limit = 10 }) {
      const w = words(query);
      const st = norm(stack);
      if (!w.length && !category && !st) throw new ToolError('Give a query, a category or a stack.');
      const hits = CATALOG.items
        .filter((e) => (!category || e.category === category) && (!st || e.stack.some((s) => norm(s).includes(st))) && (!picks_only || e.pick) && (!avoid_ai_tells || !e.tell_risk.length))
        .map((e) => ({ e, s: w.length ? resourceScore(e, w) : 1 + (e.pick ? 1 : 0) }))
        .filter((h) => h.s > 0)
        .sort((a, b) => b.s - a.s || a.e.name.localeCompare(b.e.name));
      return {
        total: hits.length,
        results: hits.slice(0, limit).map(({ e }) => ({ id: e.id, name: e.name, category: e.category, stack: e.stack, url: e.url, install: e.install || null, description_zh: e.desc_zh || '', tags: e.tags || [], first_choice: !!e.pick, tell_risk: e.tell_risk || [] })),
      };
    },
  },
  {
    name: 'list_looks_and_kits',
    title: 'List looks and kits',
    description: `The ${LOOKS.looks.length} curated looks UI-Studio builds from (what each one fits) and the ${KITS.length} component libraries a look can be written for as a theme (shadcn/ui, Tailwind, daisyUI, Pico, Bootstrap, MUI, Mantine, Ant Design, Ant Design Mobile, TDesign, Arco, Semi, Element Plus, Vant, Nuxt UI, Naive UI). Use it before create_look_theme to choose a look for the subject and a kit for the stack.`,
    inputSchema: obj({}),
    outputSchema: obj({
      looks: arr(obj({ id: str(''), name: str(''), summary: str('What it looks like and what it fits'), dark: { type: 'boolean' } }, ['id', 'name', 'summary', 'dark']), ''),
      kits: arr(obj({ id: str(''), name: str(''), stack: arr(str(''), ''), file: str('The theme file it writes'), how: str('How to apply it') }, ['id', 'name', 'stack', 'file', 'how']), ''),
    }, ['looks', 'kits']),
    run() {
      return {
        looks: LOOKS.looks.map((l) => ({ id: l.id, name: l.name, summary: l.summary, dark: !!l.dark })),
        kits: KITS.map((k) => ({ id: k.id, name: k.name, stack: k.stack, file: `look.${k.id}.${k.ext}`, how: k.how })),
      };
    },
  },
  {
    name: 'create_look_theme',
    title: 'Create a look theme',
    description: "Write one of UI-Studio's curated looks as code: the look's CSS tokens (look.css), its DESIGN.md with placeholders to fill, and, if kits are named, the same look as the theme file of each component library. An accent colour, a ground hue or larger type for older readers can be given; the colours are then solved again so that each mapped text pair reaches a 4.5:1 contrast ratio as computed (check the rendered page too). Returns text for the person to save in their project; nothing is written anywhere.",
    inputSchema: obj({
      look: str('The look id (list_looks_and_kits)', { enum: LOOK_IDS }),
      accent: str("The product's own accent colour as hex, rgb() or oklch(); ignored by dark looks", { maxLength: 60 }),
      ground_hue: { type: 'number', description: 'The hue of the grounds and greys, 0 to 360 (for example 80 for paper, 230 for a cool grey)', minimum: 0, maximum: 360 },
      care: { type: 'boolean', description: 'Larger type and controls for older readers' },
      kits: arr(str('Kit id', { enum: KIT_IDS }), 'Component libraries to write the look for', { maxItems: KIT_IDS.length, uniqueItems: true }),
    }, ['look']),
    outputSchema: obj({
      look: str(''),
      customised: arr(str(''), 'What was changed from the look as published'),
      look_css: str('The tokens, to link after the base stylesheet'),
      design_md: str("The look's DESIGN.md; fill its placeholders"),
      kit_themes: arr(themeFile, ''),
    }, ['look', 'customised', 'look_css', 'design_md', 'kit_themes']),
    run({ look, accent, ground_hue, care, kits = [] }) {
      const base = LOOKS.looks.find((l) => l.id === look);
      let custom;
      try {
        custom = customise(base, { accent, groundHue: ground_hue, care: !!care });
      } catch (err) {
        throw new ToolError(/grey/.test(String(err.message)) ? 'accent is nearly grey: give a colour with some saturation, or leave accent out to keep the look\'s own.' : 'accent is not a colour UI-Studio can read (use hex, rgb(), hsl() or oklch()).');
      }
      const { css, design } = buildLook(custom.look);
      return {
        look,
        customised: custom.notes,
        look_css: css,
        design_md: design,
        kit_themes: kits.map((k) => {
          const { file, text, kit } = kitTheme(k, custom.look);
          return { kit: k, file, how: kit.how, text };
        }),
      };
    },
  },
  {
    name: 'theme_from_design_md',
    title: 'Theme from a DESIGN.md',
    description: "Turn a DESIGN.md in Google's format (a brand's file, an export from a design tool, the project's own) into the theme file of one or more component libraries. Its colours are kept as they are, roles it lacks are filled and listed in notes, and every mapped text pair below a 4.5:1 contrast ratio is reported in problems for the person to fix. Paste the file's text, front matter included. Nothing is stored.",
    inputSchema: obj({
      design_md: str('The DESIGN.md text, with its YAML front matter (colors, typography, rounded)', { minLength: 10, maxLength: 100000 }),
      kits: arr(str('Kit id', { enum: KIT_IDS }), 'Component libraries to write themes for', { minItems: 1, maxItems: KIT_IDS.length, uniqueItems: true }),
    }, ['design_md', 'kits']),
    outputSchema: obj({
      name: str('The design name from the file'),
      notes: arr(str(''), 'Roles the file lacked and how each was filled'),
      problems: arr(str(''), 'Mapped text pairs under 4.5:1'),
      kit_themes: arr(themeFile, ''),
    }, ['name', 'notes', 'problems', 'kit_themes']),
    run({ design_md, kits }) {
      let parsed;
      try {
        parsed = parseDesign(design_md);
      } catch {
        throw new ToolError('The text could not be read as a DESIGN.md. It needs YAML front matter between --- lines.');
      }
      if (!parsed.fm || !parsed.fm.colors) throw new ToolError('The DESIGN.md has no colors in its front matter, so there is nothing to theme.');
      const { theme, notes } = designTheme(parsed.fm, { id: 'design' });
      const problems = [];
      const kit_themes = kits.map((k) => {
        const { file, text, kit } = kitTheme(k, theme);
        problems.push(...themeProblems(k, text));
        return { kit: k, file, how: kit.how, text };
      });
      return { name: theme.name, notes, problems, kit_themes };
    },
  },
  {
    name: 'check_color_contrast',
    title: 'Check colour contrast',
    description: 'The WCAG 2.2 contrast ratio between a text or icon colour and the colour behind it, and which thresholds it meets: 4.5:1 for body text (AA), 3:1 for large text and for icons, borders and focus rings (AA), 7:1 and 4.5:1 for the AAA levels. Accepts hex, rgb(), hsl() and oklch(); a translucent foreground is composited over the background. This measures two colours as given, not a rendered page.',
    inputSchema: obj({
      foreground: str('The text or icon colour', { minLength: 3, maxLength: 60 }),
      background: str('The colour behind it (opaque)', { minLength: 3, maxLength: 60 }),
    }, ['foreground', 'background']),
    outputSchema: obj({
      foreground: str('As hex'), background: str('As hex'), ratio: { type: 'number', description: 'The contrast ratio, rounded to two decimals' },
      passes: obj({
        text_aa: { type: 'boolean', description: 'Body text, 4.5:1 (WCAG 1.4.3)' }, large_text_aa: { type: 'boolean', description: 'Large text, 3:1 (WCAG 1.4.3)' },
        non_text_aa: { type: 'boolean', description: 'Icons, borders, focus rings, 3:1 (WCAG 1.4.11)' }, text_aaa: { type: 'boolean', description: 'Body text, 7:1 (WCAG 1.4.6)' }, large_text_aaa: { type: 'boolean', description: 'Large text, 4.5:1 (WCAG 1.4.6)' },
      }, ['text_aa', 'large_text_aa', 'non_text_aa', 'text_aaa', 'large_text_aaa']),
    }, ['foreground', 'background', 'ratio', 'passes']),
    run({ foreground, background }) {
      const f = parseColor(foreground);
      const b = parseColor(background);
      if (!f) throw new ToolError('foreground is not a colour UI-Studio can read (use hex, rgb(), hsl() or oklch()).');
      if (!b) throw new ToolError('background is not a colour UI-Studio can read (use hex, rgb(), hsl() or oklch()).');
      if (b.alpha !== undefined && b.alpha < 1) throw new ToolError('background must be opaque: give the colour as it shows after everything behind it.');
      const shown = f.alpha !== undefined && f.alpha < 1 ? composite(f, b) : f;
      const raw = contrastRatio(f, b);
      const ratio = Math.floor(raw * 100) / 100;
      return {
        foreground: toHex(shown), background: toHex(b), ratio,
        passes: { text_aa: raw >= 4.5, large_text_aa: raw >= 3, non_text_aa: raw >= 3, text_aaa: raw >= 7, large_text_aaa: raw >= 4.5 },
      };
    },
  },
  {
    name: 'scan_ui_source',
    title: 'Scan UI source',
    description: "Scan one UI source file (HTML, CSS, JSX, TSX, Vue, Svelte or Astro) with UI-Studio's static rules: accessibility mistakes visible in the source (images without alt text, focus outlines removed with no replacement, positive tabindex, click handlers with no keyboard support, zoom locked, paste blocked), animation with no reduced-motion fallback, generic AI-look patterns (default indigo-violet accents, gradient text, glows, emoji as icons, uniform entrance animation), placeholder or invented copy and buzzwords, and colour and spacing literals that are not tokens. Each hit has a rule id, a level (gate, soft, advisory, possible), the line, the snippet and a fix. It reads the text only: nothing is rendered, so contrast as drawn, layout, labels computed by the browser, keyboard use and touch-target size are not checked. The source is not stored.",
    inputSchema: obj({
      source: str('The file text', { minLength: 1, maxLength: 200000 }),
      file_type: str('The kind of file', { enum: Object.keys(LINT_EXT) }),
    }, ['source', 'file_type']),
    outputSchema: obj({
      summary: obj({ gate: { type: 'integer', description: 'Hits that fail a quality gate' }, soft: { type: 'integer', description: 'Soft tells that need a decision' }, advisory: { type: 'integer', description: 'Reported, never gating' }, possible: { type: 'integer', description: 'Experimental, never counted' } }, ['gate', 'soft', 'advisory', 'possible']),
      hits: arr(obj({
        rule: str(''), level: str('', { enum: ['gate', 'soft', 'advisory', 'possible'] }), title: str(''), line: { type: ['integer', 'null'] },
        snippet: str(''), fix: str(''), wcag: arr(str(''), 'WCAG success criteria it relates to'),
      }, ['rule', 'level', 'title', 'line', 'snippet', 'fix', 'wcag']), 'Gate-level hits first'),
      shown: { type: 'integer', description: 'How many hits are listed (at most 60)' },
      not_checked: str('What a static scan cannot see'),
    }, ['summary', 'hits', 'shown', 'not_checked']),
    async run({ source, file_type }) {
      const { root, project } = await blankProject();
      const rel = `snippet.${LINT_EXT[file_type]}`;
      const res = lint({ root, files: [{ abs: path.join(root, rel), rel, text: source, nonShipped: false }], fonts: [], project, version: VERSION });
      const all = res.hits.map((h, i) => {
        const raw = res.raws[i];
        const meta = RULE_META[raw.id] || {};
        return {
          rule: raw.id, level: h.level, title: h.title, line: raw.line ?? null, snippet: String(raw.snippet || '').slice(0, 200), fix: String(h.recommendation || ''),
          wcag: [...new Set([...(meta.wcag || []), ...(meta.criterion?.kind === 'wcag' ? [meta.criterion.id] : [])])],
        };
      });
      const { gate, soft, advisory, possible } = res.summary;
      const hits = all.slice(0, 60);
      return { summary: { gate, soft, advisory, possible }, hits, shown: hits.length, not_checked: NOT_CHECKED };
    },
  },
];

const NOAUTH = [{ type: 'noauth' }];

/** The descriptors tools/list returns. Every tool is read-only, idempotent and closed-world. */
export function toolDescriptors() {
  return TOOLS.map((t) => ({
    name: t.name,
    title: t.title,
    description: t.description,
    inputSchema: t.inputSchema,
    outputSchema: t.outputSchema,
    annotations: { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    securitySchemes: NOAUTH,
    _meta: { securitySchemes: NOAUTH },
  }));
}

/** Run one tool: a CallToolResult, with isError for bad arguments and the tool's own failures. */
export async function callTool(name, args) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return null;
  const input = args ?? {};
  const problems = validate(tool.inputSchema, input);
  if (problems.length) return errorResult(`Invalid arguments: ${problems.join('; ')}.`);
  try {
    const out = await tool.run(input);
    return { content: [{ type: 'text', text: JSON.stringify(out) }], structuredContent: out };
  } catch (err) {
    if (err instanceof ToolError) return errorResult(err.message);
    return errorResult('The tool failed on this input. Nothing was stored; try a smaller or simpler input.');
  }
}

const errorResult = (text) => ({ content: [{ type: 'text', text }], isError: true });
