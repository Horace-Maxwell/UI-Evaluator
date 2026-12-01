// The ui-build templates (skills/ui-build/templates/): every page passes the quick audit with no gate-level hit, and
// the behaviour the templates promise works: validation with an error summary, the booking steps, the dashboard's
// undo, and an honest confirmation when nothing was sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { browserAvailable, serveInChild, ROOT, UIE } from './helpers.mjs';

const env = await browserAvailable();
const skip = env.ok ? false : env.reason;
const BUILD = path.join(ROOT, 'skills/ui-build');
const PAGES = { landing: 'persuade', booking: 'persuade', signup: 'persuade', dashboard: 'operate', catalogue: 'read', article: 'read', pricing: 'persuade', index: 'persuade' };

test('templates: every page passes the quick audit with no gate-level hit', { skip, timeout: 400000 }, (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uie-templates-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(BUILD, dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), '{"name":"templates"}');
  const run = (...args) => spawnSync(process.execPath, [UIE, ...args], { encoding: 'utf8', cwd: dir });
  assert.equal(run('init', '--page', 'templates/landing.html').status, 0);
  const cfgPath = path.join(dir, '.ui-evaluator/config.json');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  cfg.routes = Object.entries(PAGES).map(([p, mode]) => ({ path: `${p}.html`, surface: p, mode, states: [{ name: 'default', actions: [] }] }));
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
  assert.equal(run('run', 'new', '--label', 'templates').status, 0);
  const audit = run('audit', '--quick');
  assert.ok([0, 2].includes(audit.status), audit.stdout + audit.stderr);
  const runs = fs.readdirSync(path.join(dir, '.ui-evaluator/runs')).filter((d) => /^\d{8}-/.test(d)).sort();
  const findings = fs.readFileSync(path.join(dir, '.ui-evaluator/runs', runs.at(-1), 'tool-findings.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const gate = findings.filter((f) => f.gate && !f.advisory).map((f) => `${f.scope.route} ${f.scope.viewport.width}: ${f.title}`);
  assert.deepEqual(gate, []);
  const lint = run('lint', 'templates');
  assert.equal(lint.status, 0, lint.stdout);
});

test('templates: forms validate, the booking flow reaches a reference, the dashboard undoes', { skip, timeout: 120000 }, async (t) => {
  const srv = await serveInChild(BUILD);
  const browser = await env.deps.playwright.chromium.launch();
  t.after(async () => { await browser.close(); await srv.stop(); });
  const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
  const base = srv.url.replace(/\/$/, '');

  // Sign-up: an empty submit shows a focused summary linking to every problem; a valid one says nothing was sent.
  await page.goto(`${base}/templates/signup.html`);
  await page.click('#submit');
  const summary = page.locator('[data-error-summary]');
  assert.equal(await summary.isVisible(), true);
  assert.equal(await page.evaluate(() => document.activeElement.matches('[data-error-summary]')), true);
  assert.equal(await summary.locator('a').count(), 5, 'name, email, evenings, experience, agreement');
  assert.equal(await page.getAttribute('#email', 'aria-invalid'), 'true');
  assert.match(await page.getAttribute('#email', 'aria-describedby'), /email-error/);
  await page.fill('#name', 'Test Person');
  await page.fill('#email', 'person@test.invalid');
  await page.check('input[name="days"][value="thu"]');
  await page.check('input[name="experience"][value="none"]');
  await page.check('#consent');
  await page.click('#submit');
  assert.equal(await page.isVisible('#done'), true);
  assert.equal(await page.isVisible('#prototype-note'), true, 'an unconnected form says that nothing was sent');

  // Booking: forward needs an answer, back never complains, check-your-answers lists them, the end has a reference.
  await page.goto(`${base}/templates/booking.html`);
  await page.click('[data-step="1"] [data-next="2"]');
  assert.equal(await page.isVisible('[data-error-summary]'), true);
  assert.equal(await page.locator('input[name="date"]:disabled').count(), 1, 'a full evening cannot be chosen');
  await page.locator('input[name="date"]:not(:disabled)').first().check();
  await page.check('input[name="places"][value="2"]');
  await page.click('[data-step="1"] [data-next="2"]');
  assert.equal(await page.textContent('#progress'), 'Step 2 of 3');
  await page.fill('#name', 'Test Person');
  await page.fill('#email', 'person@test.invalid');
  await page.fill('#phone', '07700 900 123');
  await page.click('[data-step="2"] [data-next="3"]');
  assert.equal(await page.isVisible('#phone-error'), false, 'spaces in a phone number are accepted');
  assert.match(await page.textContent('#review'), /Test Person/);
  assert.equal(await page.textContent('#total'), '£70');
  await page.click('#confirm');
  assert.match(await page.textContent('#ref'), /^RC-[A-Z0-9]{5}$/);

  // Dashboard: marking a booking changes the numbers; Undo restores them.
  await page.goto(`${base}/templates/dashboard.html`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const unpaid = async () => page.textContent('#stat-unpaid');
  const before = await unpaid();
  await page.locator('button', { hasText: 'Mark paid' }).first().click();
  assert.equal(Number(await unpaid()), Number(before) - 1);
  await page.click('#toast button');
  assert.equal(await unpaid(), before);
  await page.click('#clear-sample');
  assert.equal(await page.isVisible('#empty'), true, 'with the examples removed, the empty state shows');
});
