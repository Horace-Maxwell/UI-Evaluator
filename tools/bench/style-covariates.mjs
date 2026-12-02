#!/usr/bin/env node
// Style covariates per graded run, for the style-controlled preference (EVID-018):
//   node tools/bench/style-covariates.mjs <round-dir>
// For every run with blind-site/ (from grade-build.mjs), renders the landing page at 1280 × 900 with reduced motion and
// measures: page height (px), sections (top-level blocks of the macrostructure, variety.mjs), interactive controls
// (visible links, buttons and form fields), images (visible img, picture, video, canvas and svg at least 48 × 48 px,
// and elements with a background image), and from the 1280 still: mean lightness and warmth (OKLab L and b, ×100).
// Writes <run>/style.json. Prototypicality is not measured. Needs the browser runtime.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SKILL_DIR, findServerApp, listRuns, parseArgs, startServerApp, usage, writeJson } from './lib.mjs';
import { outlineInPage } from './variety.mjs';

export const STYLE_COVARIATES = ['height', 'sections', 'controls', 'images', 'lightness', 'warmth'];
const FEATURE_ORDER = ['h1', 'heading', 'cols2', 'cols3', 'form', 'cards', 'items', 'list', 'table', 'faq', 'deflist', 'quote', 'media', 'action', 'text'];
const lib = (p) => import(pathToFileURL(path.join(SKILL_DIR, 'scripts/lib', p)).href);

/** sRGB 0–255 to OKLab (L 0–1, a and b about ±0.4). */
export function oklab(r, g, b) {
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

/** Mean OKLab lightness and warmth (b) of a PNG, sampled on a grid, both × 100. */
export function paletteOf(png, step = 4) {
  let L = 0;
  let B = 0;
  let n = 0;
  for (let y = 0; y < png.height; y += step) {
    for (let x = 0; x < png.width; x += step) {
      const i = (png.width * y + x) * 4;
      const [l, , b] = oklab(png.data[i], png.data[i + 1], png.data[i + 2]);
      L += l;
      B += b;
      n += 1;
    }
  }
  return { lightness: (L / n) * 100, warmth: (B / n) * 100 };
}

function countsInPage() {
  const shown = (el) => {
    if (el.closest('[aria-hidden="true"],[hidden],dialog:not([open])')) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width >= 2 && r.height >= 2;
  };
  const big = (el) => {
    const r = el.getBoundingClientRect();
    return r.width >= 48 && r.height >= 48;
  };
  const controls = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary')].filter(shown).length;
  const media = [...document.querySelectorAll('img,picture,video,canvas,svg')].filter((el) => !el.parentElement?.closest('svg') && shown(el) && big(el)).length;
  const backgrounds = [...document.querySelectorAll('body *')].filter((el) => getComputedStyle(el).backgroundImage.includes('url(') && shown(el) && big(el)).length;
  return { height: document.documentElement.scrollHeight, controls, images: media + backgrounds };
}

async function main() {
  const { pos, opts } = parseArgs(process.argv.slice(2));
  const round = pos[0] && path.resolve(pos[0]);
  if (!round || opts.help || !fs.existsSync(round)) usage('usage: node tools/bench/style-covariates.mjs <round-dir>', Boolean(opts.help));
  const { loadBrowserDeps } = await lib('deps.mjs');
  const { launchBrowser, newGuardedContext } = await lib('browser/launch.mjs');
  const { serveStatic } = await lib('browser/static-server.mjs');
  const deps = await loadBrowserDeps();
  const browser = await launchBrowser(deps);
  let done = 0;
  try {
    for (const run of listRuns(round)) {
      // The blind copy when the site is static; the project's own server when it has one (as variety.mjs does).
      const blind = path.join(run.dir, 'blind-site');
      const project = path.join(run.dir, 'outputs/project');
      const app = !fs.existsSync(path.join(blind, 'index.html')) && fs.existsSync(project) ? findServerApp(project) : null;
      if (!fs.existsSync(path.join(blind, 'index.html')) && !app) {
        console.warn(`${run.eval}/${run.config}/run-${run.run}: no blind-site/index.html and no server; skipped`);
        continue;
      }
      const srv = app ? await startServerApp(project, app) : await serveStatic(blind);
      const context = await newGuardedContext(browser, { width: 1280, height: 900, reducedMotion: 'reduce' });
      try {
        const page = await context.newPage();
        await page.goto(srv.url, { waitUntil: 'load', timeout: 20000 });
        await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
        const counts = await page.evaluate(countsInPage);
        const outline = await page.evaluate(outlineInPage, FEATURE_ORDER);
        const still = path.join(run.dir, 'screens', 'root_default_1280-light-audit.png');
        const palette = fs.existsSync(still) ? paletteOf(deps.PNG.sync.read(fs.readFileSync(still))) : { lightness: null, warmth: null };
        writeJson(path.join(run.dir, 'style.json'), { ...counts, sections: outline.sections.length, ...palette, measured: 'landing page at 1280 × 900, reduced motion; palette from the 1280 still' });
        done += 1;
      } finally {
        await context.close();
        await srv.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`style.json written for ${done} run(s)`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await main();
