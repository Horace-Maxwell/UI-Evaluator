// uie init --page (ADR-042): a page made of files gets a config the audit can run on, without editing JSON.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pageConfig } from '../../skills/ui-evaluator/scripts/lib/commands/init.mjs';

const UIE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../skills/ui-evaluator/scripts/uie.mjs');

test('init --page sets app and routes for a file or a folder and keeps the rest of config.json', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uie-init-page-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'site'));
  fs.writeFileSync(path.join(root, 'site', 'index.html'), '<!doctype html><title>t</title>');
  fs.writeFileSync(path.join(root, 'site', 'menu.html'), '<!doctype html><title>m</title>');
  const folder = pageConfig('site', { root });
  assert.equal(folder.app.base_url, pathToFileURL(path.join(root, 'site') + path.sep).href);
  assert.equal(folder.routes[0].path, 'index.html');
  assert.equal(folder.routes[0].mode, 'persuade');
  assert.equal(pageConfig('site/menu.html', { root, mode: 'read' }).routes[0].path, 'menu.html');
  assert.throws(() => pageConfig('missing', { root }), /no such file/);
  assert.throws(() => pageConfig('site', { root, mode: 'sell' }), /--mode/);

  const r = spawnSync(process.execPath, [UIE, 'init', '--page', 'site/menu.html', '--mode', 'operate', '--root', root], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const cfg = JSON.parse(fs.readFileSync(path.join(root, '.ui-evaluator', 'config.json'), 'utf8'));
  assert.equal(cfg.routes.length, 1);
  assert.equal(cfg.routes[0].mode, 'operate');
  assert.equal(cfg.app.start, null);
  assert.equal(cfg.project.name, path.basename(root), 'other keys are kept');
});
