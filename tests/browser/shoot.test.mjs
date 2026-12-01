// uie shoot (ADR-042): stills of one page for a builder, with what a look at the pictures can miss.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { browserAvailable, UIE } from './helpers.mjs';

const env = await browserAvailable();
const skip = env.ok ? false : env.reason;

test('shoot: full and first-screen stills per width, overflow and console errors reported, exit 2', { skip, timeout: 120000 }, (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uie-shoot-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'site'));
  fs.writeFileSync(path.join(dir, 'site/index.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Shoot</title><link rel="stylesheet" href="s.css"></head><body><h1>Shoot</h1><div class="wide">wide</div><script>console.error("boom")</script></body></html>');
  fs.writeFileSync(path.join(dir, 'site/s.css'), 'body{margin:0;padding:16px;font:16px system-ui}.wide{width:700px;background:#ddd}');
  const out = path.join(dir, 'out');
  const r = spawnSync(process.execPath, [UIE, 'shoot', path.join(dir, 'site'), '--out', out, '--json'], { encoding: 'utf8', cwd: dir });
  assert.equal(r.status, 2, r.stderr);
  const res = JSON.parse(r.stdout);
  assert.equal(res.stills.length, 2);
  const narrow = res.stills.find((s) => s.width === 375);
  const wide = res.stills.find((s) => s.width === 1280);
  assert.ok(narrow.overflow_px > 300, 'the 700 px box overflows a 375 px screen');
  assert.equal(wide.overflow_px, 0);
  assert.deepEqual(wide.console_errors, ['boom']);
  for (const f of ['site-375-light.png', 'site-375-light-fold.png', 'site-1280-light.png', 'site-1280-light-fold.png', 'shoot.json']) assert.ok(fs.existsSync(path.join(out, f)), f);

  fs.writeFileSync(path.join(dir, 'site/s.css'), 'body{margin:0;padding:16px;font:16px system-ui}.wide{max-width:100%;background:#ddd}');
  fs.writeFileSync(path.join(dir, 'site/index.html'), fs.readFileSync(path.join(dir, 'site/index.html'), 'utf8').replace('<script>console.error("boom")</script>', ''));
  const clean = spawnSync(process.execPath, [UIE, 'shoot', path.join(dir, 'site/index.html'), '--widths', '320', '--out', path.join(dir, 'out2')], { encoding: 'utf8', cwd: dir });
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  assert.equal(spawnSync(process.execPath, [UIE, 'shoot', path.join(dir, 'missing')], { encoding: 'utf8', cwd: dir }).status, 1);
});
