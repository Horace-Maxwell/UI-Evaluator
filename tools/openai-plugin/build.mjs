#!/usr/bin/env node
// Build and check the submission ZIP for the OpenAI plugin directory (shared by ChatGPT and Codex), "With MCP" type:
// the three skills plus one remote MCP server (mcp-server/, deployed separately at the URL in mcp.json).
//   node tools/openai-plugin/build.mjs [verify|build] [--draft] [--out <dir>]
// `verify` checks the manifest against the portal's limits that can be checked offline (lengths, categories, https URLs,
// square icons, prompts, the onboarding skill, one streamable-http server, exactly 5 positive and 3 negative review
// cases that name real tools) and the staged package (no hooks, commands or agents; no host-specific wording in the
// instructions; no home paths, placeholders or secrets; under the size limits).
// `build` stages dist/openai-plugin/ui-studio/ from the tracked skill files and writes ui-studio-<version>.zip next to
// it (and copies it to --out). Until the server's host and the demo video exist, `--draft` lets their two
// placeholders through and says so; a ZIP for submission is built without it. The Claude Code plugin is untouched.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'tools/openai-plugin');
const DIST = path.join(ROOT, 'dist/openai-plugin');
const STAGE = path.join(DIST, 'ui-studio');
const SKILLS = ['ui-studio', 'ui-build', 'ui-evaluator'];
const CATEGORIES = new Set(['Productivity', 'Creativity', 'Developer Tools', 'Business & Operations', 'Data & Analytics', 'Communication', 'Education & Research', 'Security', 'Finance', 'Healthcare', 'Travel', 'Entertainment', 'Other']);
const LIMITS = { name: 64, displayName: 30, shortDescription: 30, longDescription: 4000, developerName: 80, capabilities: [20, 120], defaultPrompt: [3, 128], keywords: 25, skillDescription: 1024, zipBytes: 100 * 1024 * 1024, zipEntries: 5000, image: 5 * 1024 * 1024 };
const SECRET = /((?<![\w-])sk-(?:proj-)?[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|ghp_[A-Za-z0-9]{20,})/;
const PLACEHOLDER = /<[A-Z_]{3,}>/;
// Filled in once the host is bought and the video recorded; only --draft (and the tests) may leave them.
export const PENDING = ['<MCP_HOST>', '<DEMO_RECORDING_URL>'];
const DRAFT_FILL = { '<MCP_HOST>': 'mcp.example.org', '<DEMO_RECORDING_URL>': 'https://example.org/demo' };
const TOOL_NAMES = new Set((await import('../../mcp-server/lib/tools.mjs')).TOOLS.map((t) => t.name));
const readFilled = (file, draft, pending) => {
  let t = fs.readFileSync(file, 'utf8');
  for (const ph of PENDING) {
    if (!t.includes(ph)) continue;
    if (!draft) fail(`${path.basename(file)} still holds ${ph}; fill it in, or build with --draft`);
    pending.push(ph);
    t = t.split(ph).join(DRAFT_FILL[ph]);
  }
  return JSON.parse(t);
};

// Instructions written for one host are reworded for any host in the package; facts about models and tools stay.
export const NEUTRAL = [
  [/In Claude Code with the [\w-]+ plugin, use the agents `ui-evaluator:<role>`\./g, 'Where the host provides named subagents for these roles, use them.'],
  [/In Claude Code with the plugin, use the named agents\./g, 'Where the host provides the named agents, use them.'],
  [/In Claude Code with the plugin, the lint hook reports hard tells and floor violations after each edit\./g, 'Where the host runs the lint hook after each edit, it reports hard tells and floor violations.'],
];

export class PluginError extends Error {}
const fail = (msg) => { throw new PluginError(msg); };

function https(url, label) {
  if (typeof url !== 'string' || !url.startsWith('https://') || url.split('//')[1].split('/')[0].includes('@') || url.length > 1024) fail(`${label}: an https URL without credentials, at most 1024 characters`);
}
function squareSvg(file) {
  const t = fs.readFileSync(file, 'utf8').slice(0, 4000);
  const w = t.match(/width="(\d+)/);
  const h = t.match(/height="(\d+)/);
  if (!w || !h || w[1] !== h[1] || Number(w[1]) < 48) fail(`${path.basename(file)}: a square SVG of at least 48x48`);
}

/** Check the manifest; `dir` holds plugin.json, mcp.json, assets/ and skills/. Returns the manifest (with .pending). */
export function verifyManifest(dir, { version, draft = false } = {}) {
  const pending = [];
  const p = readFilled(path.join(dir, 'plugin.json'), draft, pending);
  const raw = JSON.stringify(p);
  if (PLACEHOLDER.test(raw)) fail('plugin.json still holds a placeholder');
  if (SECRET.test(raw)) fail('plugin.json holds something that looks like a secret');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.name || '') || p.name.length > LIMITS.name) fail('name: lowercase letters, digits and single hyphens, at most 64 characters');
  if (!/^\d+\.\d+\.\d+$/.test(p.version || '')) fail('version: MAJOR.MINOR.PATCH');
  if (version && p.version !== version) fail(`version ${p.version} differs from the plugin's ${version}`);
  if (!p.description) fail('description is required');
  if ((p.keywords || []).length > LIMITS.keywords) fail('keywords: at most 25');
  https(p.homepage, 'homepage');
  const oa = p.extensions?.['com.openai'] || {};
  const i = oa.interface || {};
  for (const k of ['displayName', 'shortDescription', 'longDescription', 'developerName']) {
    if (typeof i[k] !== 'string' || !i[k].trim() || i[k].length > LIMITS[k]) fail(`interface.${k}: required, at most ${LIMITS[k]} characters`);
    if ((k === 'displayName' || k === 'shortDescription') && i[k].includes('\n')) fail(`interface.${k}: one line`);
  }
  if (!CATEGORIES.has(i.category)) fail('interface.category: not one of the portal categories');
  const caps = i.capabilities || [];
  if (!Array.isArray(caps) || caps.length > LIMITS.capabilities[0] || caps.some((c) => typeof c !== 'string' || !c || c.length > LIMITS.capabilities[1])) fail('interface.capabilities: at most 20 strings of at most 120 characters');
  const prompts = i.defaultPrompt || [];
  if (!Array.isArray(prompts) || prompts.length > LIMITS.defaultPrompt[0] || new Set(prompts).size !== prompts.length || prompts.some((x) => typeof x !== 'string' || !x.trim() || x.includes('\n') || x.length > LIMITS.defaultPrompt[1] || x.includes('@'))) fail('interface.defaultPrompt: at most 3 unique one-line prompts of at most 128 characters, without @');
  for (const k of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) https(i[k], `interface.${k}`);
  for (const k of ['composerIcon', 'composerIconDark', 'logo', 'logoDark']) {
    const ref = i[k];
    if (!ref || !ref.startsWith('./')) fail(`interface.${k}: a ./ path is required`);
    const f = path.join(dir, ref.slice(2));
    if (!fs.existsSync(f)) fail(`interface.${k}: ${ref} is missing`);
    if (f.endsWith('.svg')) squareSvg(f);
    else if (!/\.(png|jpe?g|webp)$/i.test(f)) fail(`interface.${k}: unsupported image type`);
    if (fs.statSync(f).size > LIMITS.image) fail(`interface.${k}: larger than 5 MiB`);
  }
  const ob = oa.onboardingSkill || '';
  if (!/^\.\/skills\/[\w-]+\/SKILL\.md$/.test(ob) || !fs.existsSync(path.join(dir, ob.slice(2)))) fail('onboardingSkill: ./skills/<name>/SKILL.md that exists');
  if (!oa.publication?.release_notes) fail('publication.release_notes is required');
  verifyReview(oa.review);
  const mcp = readFilled(path.join(dir, 'mcp.json'), draft, pending);
  const servers = Object.entries(mcp.mcpServers || {});
  if (servers.length !== 1) fail('mcp.json: exactly one MCP server');
  const [[sname, server]] = servers;
  if (server.type !== 'streamable-http' || !/\/mcp$/.test(server.url || '')) fail(`mcp.json: ${sname} must be streamable-http with a URL ending in /mcp`);
  https(server.url, `mcp.json ${sname}.url`);
  if (/\/\/(localhost|127\.|\[::1\]|[^/]*\.(local|test|localhost))(:|\/)/.test(server.url)) fail('mcp.json: the server must be public, not a local or test host');
  for (const f of ['.mcp.json', '.app.json']) if (fs.existsSync(path.join(dir, f))) fail(`${f} must not be in the package`);
  p.pending = [...new Set(pending)];
  return p;
}

/** Exactly 5 positive and 3 negative review cases; positive ones name tools the server has. */
function verifyReview(review) {
  const tc = review?.test_cases;
  if (!tc || tc.positive?.length !== 5 || tc.negative?.length !== 3) fail('review.test_cases: exactly 5 positive and 3 negative cases');
  for (const c of tc.positive) {
    for (const k of ['description', 'prompt', 'tools_triggered', 'expected_behavior']) if (typeof c[k] !== 'string' || !c[k].trim()) fail(`review: a positive case lacks ${k}`);
    for (const t of c.tools_triggered.split(/,\s*/)) if (!TOOL_NAMES.has(t)) fail(`review: "${c.description}" names ${t}, which the server does not have`);
  }
  for (const c of tc.negative) for (const k of ['description', 'prompt', 'expected_behavior']) if (typeof c[k] !== 'string' || !c[k].trim()) fail(`review: a negative case lacks ${k}`);
  https(review.demo_recording_url, 'review.demo_recording_url');
  if (review.commerce !== false) fail('review.commerce: false (UI-Studio sells nothing)');
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

/** Check the staged package beyond the manifest. Returns { files, notes }. */
export function verifyPackage(dir) {
  for (const d of ['hooks', 'commands', 'agents', '.claude-plugin', 'mcp-server']) if (fs.existsSync(path.join(dir, d))) fail(`${d}/ must not be in the package`);
  const files = walk(dir);
  if (files.length > LIMITS.zipEntries) fail(`${files.length} files (limit 5000)`);
  const notes = [];
  for (const f of files) {
    const rel = path.relative(dir, f);
    if (!/\.(md|mjs|js|json|css|html|csv|yaml|yml|txt|svg)$|^LICENSE$/.test(rel)) continue;
    const t = fs.readFileSync(f, 'utf8');
    if (/\/Users\/|\/home\/[a-z]|C:\\Users\\/.test(t) && !/tests?\//.test(rel)) fail(`${rel}: a home-directory path`);
    if (SECRET.test(t)) fail(`${rel}: something that looks like a secret`);
    if (t.includes('${CLAUDE_PLUGIN_ROOT}')) fail(`${rel}: a host-specific path variable`);
    if (rel.endsWith('.md') && /Claude Code/.test(t)) notes.push(`${rel}: mentions Claude Code`);
  }
  for (const s of fs.readdirSync(path.join(dir, 'skills'))) {
    const t = fs.readFileSync(path.join(dir, 'skills', s, 'SKILL.md'), 'utf8');
    const fm = t.match(/^---\n([\s\S]*?)\n---\n/);
    if (!fm) fail(`skills/${s}/SKILL.md: front matter missing`);
    const name = (fm[1].match(/^name:\s*(.+)$/m) || [])[1]?.trim();
    const desc = (fm[1].match(/^description:\s*(.+)$/m) || [])[1]?.trim();
    if (name !== s) fail(`skills/${s}/SKILL.md: name must be ${s}`);
    if (!desc || desc.length > LIMITS.skillDescription) fail(`skills/${s}/SKILL.md: description of 1–1024 characters`);
    if (/Claude Code/.test(t)) fail(`skills/${s}/SKILL.md: names Claude Code; reword it for any host`);
  }
  return { files: files.length, notes };
}

function stage() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(STAGE, { recursive: true });
  for (const f of ['plugin.json', 'mcp.json']) fs.copyFileSync(path.join(SRC, f), path.join(STAGE, f));
  fs.cpSync(path.join(SRC, 'assets'), path.join(STAGE, 'assets'), { recursive: true });
  const tracked = spawnSync('git', ['ls-files', ...SKILLS.map((s) => `skills/${s}`)], { cwd: ROOT, encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
  for (const rel of tracked) {
    const to = path.join(STAGE, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (rel.endsWith('.md')) {
      let t = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      for (const [re, by] of NEUTRAL) t = t.replace(re, by);
      fs.writeFileSync(to, t);
    } else fs.copyFileSync(path.join(ROOT, rel), to);
  }
  for (const f of ['LICENSE', 'NOTICE.md']) fs.copyFileSync(path.join(ROOT, f), path.join(STAGE, f));
  const p = JSON.parse(fs.readFileSync(path.join(SRC, 'plugin.json'), 'utf8'));
  fs.writeFileSync(path.join(STAGE, 'README.md'), `# UI-Studio ${p.version}\n\n${p.description}\n\nStart with \`skills/ui-studio/SKILL.md\`. The UI-Studio tools are a read-only remote MCP server (see mcp.json). Where the host can run commands, the local checks run \`node skills/ui-evaluator/scripts/uie.mjs\` (Node.js 20 or newer); the browser checks install Chromium into a local cache only when you agree.\n\nSource, documentation and issues: ${p.repository}\n`);
}

function main() {
  const args = process.argv.slice(2);
  const mode = args.find((a) => !a.startsWith('--')) || 'build';
  const outIdx = args.indexOf('--out');
  const draft = args.includes('--draft') || mode === 'verify';
  const version = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin/plugin.json'), 'utf8')).version;
  stage();
  const p = verifyManifest(STAGE, { version, draft });
  const { files, notes } = verifyPackage(STAGE);
  console.log(`verified: ${p.name} ${p.version}, ${files} files, ${SKILLS.length} skills`);
  for (const n of notes) console.log(`  note: ${n}`);
  for (const ph of p.pending) console.log(`  pending: ${ph} is not filled in yet (draft only, not for submission)`);
  if (mode === 'verify') return;
  const zip = path.join(DIST, `ui-studio-${p.version}${p.pending.length ? '-draft' : ''}.zip`);
  const r = spawnSync('zip', ['-r', '-X', '-q', zip, '.'], { cwd: STAGE, encoding: 'utf8' });
  if (r.status !== 0) fail(`zip failed: ${r.stderr || r.error}`);
  const size = fs.statSync(zip).size;
  if (size > LIMITS.zipBytes) fail(`ZIP is ${size} bytes (limit 100 MiB)`);
  const sha = crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex');
  console.log(`wrote ${path.relative(ROOT, zip)} (${(size / 1024 / 1024).toFixed(2)} MiB, sha256 ${sha.slice(0, 16)}…)`);
  if (outIdx >= 0 && args[outIdx + 1]) {
    const out = path.resolve(args[outIdx + 1]);
    fs.mkdirSync(out, { recursive: true });
    fs.copyFileSync(zip, path.join(out, path.basename(zip)));
    console.log(`copied to ${path.join(out, path.basename(zip))}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (e) {
    if (e instanceof PluginError) {
      console.error(`openai-plugin: ${e.message}`);
      process.exit(2);
    }
    throw e;
  }
}
