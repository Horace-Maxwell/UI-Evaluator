// uie shoot — screenshots of one page at a few widths, for a builder to look at its own work between polish rounds.
// No run, config or project setup: give it an HTML file, a folder with an index.html, or a local URL. For each width
// and theme it writes a full-page still and a first-screen still (the viewport as a visitor first sees it), and it
// reports what a look at the pictures can miss: a page wider than the screen, console errors, failed requests and
// fonts that did not load. Stills are taken with reduced motion and animations disabled, like `uie capture`.
import fs from 'node:fs';
import path from 'node:path';
import { ensureDir, writeJson } from '../util/fs.mjs';
import { UsageError } from '../util/args.mjs';
import { isoNow } from '../util/time.mjs';
import { pageState, BrowserSession } from '../browser/pages.mjs';
import { launchBrowser, assertAllowedUrl } from '../browser/launch.mjs';
import { captureStill, settlePage } from '../browser/capture.mjs';
import { serveStatic } from '../browser/static-server.mjs';
import { loadDeps, nextNumberedDir, parseWidths, parseThemes, toolVersions } from '../browser/command-kit.mjs';

export const argSpec = { boolean: ['json', 'quiet', 'allow-remote', 'no-fold'] };

export const help = `uie shoot <page.html | folder | url> [--widths 375,1280] [--themes light] [--height 900]
          [--out <dir>] [--no-fold] [--allow-remote] [--json]

Screenshots of one page, for looking at your own work while you build. For each width × theme:
  <name>-<width>-<theme>.png        the whole page, from the top
  <name>-<width>-<theme>-fold.png   the first screen only (what a visitor sees before scrolling; --no-fold skips it)
and shoot.json with, per still: page height, whether the page is wider than the screen (horizontal overflow),
console errors, failed requests and fonts that did not load.

A file or folder is served on 127.0.0.1 from the project folder when it lies inside one (else from its own folder),
so relative links to CSS, images and fonts work, including links that go up a folder (../assets/base.css). Font
services and CDNs the page links to are loaded. Only local URLs are opened unless --allow-remote is passed.
Stills go to --out, or to .ui-evaluator/shots/<n>/ in the project (the nearest folder with .ui-evaluator/ or
package.json, or the page's own folder).
Exit codes: 0 every still taken and nothing to report · 2 something to report (overflow, errors, failed fonts or an
invalid still) · 1 could not run.`;

const slugOf = (s) => String(s).replace(/\.[a-z0-9]+$/i, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'page';

/** What to open: a URL as given, or a file or folder served from the project root when the page is inside it
 *  (so links that go up a folder resolve), otherwise from the page's own folder. */
export function resolveTarget(raw, cwd = process.cwd(), root = null) {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) return { url: raw, name: slugOf(new URL(raw).pathname.split('/').filter(Boolean).pop() || 'page') };
  const abs = path.resolve(cwd, raw);
  if (!fs.existsSync(abs)) throw new UsageError(`no such file or folder: ${raw}`);
  let dir = path.dirname(abs), file = path.basename(abs);
  if (fs.statSync(abs).isDirectory()) {
    if (!fs.existsSync(path.join(abs, 'index.html'))) throw new UsageError(`${raw} is a folder without an index.html; name the page file`);
    dir = abs; file = 'index.html';
  }
  const name = slugOf(path.basename(abs));
  const rel = root ? path.relative(path.resolve(root), path.join(dir, file)) : '';
  if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) return { serveRoot: path.resolve(root), file: rel.split(path.sep).join('/'), name };
  return { serveRoot: dir, file, name };
}

/** Facts about the rendered page a still alone can hide. */
async function pageFacts(page) {
  return page.evaluate(() => {
    const de = document.documentElement;
    const overflow = Math.max(de.scrollWidth, document.body ? document.body.scrollWidth : 0) - de.clientWidth;
    return { height: Math.max(de.scrollHeight, document.body ? document.body.scrollHeight : 0), overflow_px: overflow > 1 ? overflow : 0, title: document.title || '' };
  });
}

export async function run(args, ctx) {
  const raw = args._?.[0];
  if (!raw) throw new UsageError('name a page: uie shoot <page.html | folder | url>');
  const target = resolveTarget(String(raw), process.cwd(), ctx.root);
  const allowRemote = !!args['allow-remote'];
  const widths = parseWidths(args.widths) || [375, 1280];
  const themes = parseThemes(args.themes) || ['light'];
  const height = args.height ? Number(args.height) : 900;
  if (!Number.isInteger(height) || height < 200 || height > 4000) throw new UsageError('--height must be an integer between 200 and 4000');
  const outDir = args.out ? ensureDir(path.resolve(String(args.out))) : ensureDir(nextNumberedDir(ensureDir(path.join(ctx.root || target.serveRoot || process.cwd(), '.ui-evaluator', 'shots'))));
  const deps = await loadDeps(ctx.root);
  const server = target.serveRoot ? await serveStatic(target.serveRoot) : null;
  const url = server ? `${server.url.replace(/\/$/, '')}/${encodeURI(target.file)}` : target.url;
  assertAllowedUrl(url, allowRemote);
  const record = { schema: 'shoot', at: isoNow(), url: target.url || target.file, stills: [] };
  let browser = null;
  try {
    browser = await launchBrowser(deps);
    const session = new BrowserSession({ deps, browser, baseUrl: url, allowRemote, loadTimeout: 30000 });
    for (const theme of themes) {
      for (const width of widths) {
        const routeCfg = { path: url, mode: 'persuade', states: [{ name: 'default', actions: [] }] };
        const ps = pageState({ routeCfg, stateCfg: routeCfg.states[0], width, height, theme, preference: 'default', reducedMotion: 'reduce' });
        const pg = await session.open(ps, { settle: false, recipe: false });
        const entry = { width, theme };
        try {
          if (!pg.load.ok) {
            entry.error = pg.error || `could not load ${url}`;
          } else {
            const { fonts } = await settlePage(pg.page);
            Object.assign(entry, await pageFacts(pg.page));
            const base = `${target.name}-${width}-${theme}`;
            const full = await captureStill(pg.page, { PNG: deps.PNG, fullPage: true, fonts });
            fs.writeFileSync(path.join(outDir, `${base}.png`), full.buffer);
            entry.full = `${base}.png`;
            if (!full.valid) entry.invalid = full.reasons;
            if (!args['no-fold']) {
              const fold = await captureStill(pg.page, { PNG: deps.PNG, fullPage: false, fonts });
              fs.writeFileSync(path.join(outDir, `${base}-fold.png`), fold.buffer);
              entry.fold = `${base}-fold.png`;
            }
            entry.fonts_failed = fonts?.failed || [];
          }
          entry.console_errors = pg.console.map((c) => c.text).slice(0, 20);
          entry.page_errors = pg.pageErrors.slice(0, 10);
          entry.failed_requests = pg.failedRequests.slice(0, 20);
        } finally {
          await pg.close();
        }
        record.stills.push(entry);
      }
    }
    record.tools = toolVersions(deps, browser.version());
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server) await server.close();
  }
  writeJson(path.join(outDir, 'shoot.json'), record);
  const notes = (s) => [
    s.error && `could not load: ${s.error}`,
    s.overflow_px && `wider than the screen by ${s.overflow_px} px`,
    s.invalid && `invalid still: ${s.invalid.join('; ')}`,
    s.fonts_failed?.length && `fonts not loaded: ${s.fonts_failed.join(', ')}`,
    s.console_errors?.length && `${s.console_errors.length} console error(s): ${s.console_errors[0]}`,
    s.page_errors?.length && `${s.page_errors.length} script error(s)`,
    s.failed_requests?.length && `${s.failed_requests.length} failed request(s)`,
  ].filter(Boolean);
  const rel = (p) => {
    const r = path.relative(process.cwd(), p);
    return r && !r.startsWith('..') ? r : p;
  };
  const problems = record.stills.filter((s) => notes(s).length);
  ctx.result({ dir: rel(outDir), stills: record.stills.map((s) => ({ ...s, full: s.full && rel(path.join(outDir, s.full)), fold: s.fold && rel(path.join(outDir, s.fold)) })), problems: problems.length });
  ctx.print(`shoot: ${record.stills.length} still(s) in ${rel(outDir)}`);
  for (const s of record.stills) {
    const n = notes(s);
    ctx.print(`  ${s.width}px ${s.theme}: ${s.full || '-'}${s.height ? ` (${s.height} px tall)` : ''}${n.length ? `\n    ${n.join('\n    ')}` : ''}`);
  }
  return problems.length ? 2 : 0;
}
