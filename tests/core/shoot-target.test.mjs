// uie shoot serves a page from the project folder when the page lies inside it, so links that go up a folder
// (../assets/base.css, as the ui-build templates use) resolve; outside a project it serves the page's own folder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { resolveTarget } = await import(pathToFileURL(path.resolve(HERE, '../../skills/ui-evaluator/scripts/lib/commands/shoot.mjs')).href);

test('shoot target: served from the project root when inside it, else from its own folder', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uie-shoot-target-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'site/pages'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'site/pages/a.html'), '<!doctype html><title>a</title>');
  fs.writeFileSync(path.join(dir, 'site/pages/index.html'), '<!doctype html><title>i</title>');

  const inside = resolveTarget('site/pages/a.html', dir, dir);
  assert.equal(inside.serveRoot, path.resolve(dir));
  assert.equal(inside.file, 'site/pages/a.html');
  assert.equal(inside.name, 'a');

  const folder = resolveTarget('site/pages', dir, dir);
  assert.equal(folder.file, 'site/pages/index.html');

  const noRoot = resolveTarget('site/pages/a.html', dir, null);
  assert.equal(noRoot.serveRoot, path.join(dir, 'site/pages'));
  assert.equal(noRoot.file, 'a.html');

  const outside = resolveTarget(path.join(dir, 'site/pages/a.html'), dir, path.join(dir, 'other'));
  assert.equal(outside.serveRoot, path.join(dir, 'site/pages'), 'a page outside the project is served from its folder');
  assert.equal(resolveTarget('http://127.0.0.1:3000/x.html', dir, dir).url, 'http://127.0.0.1:3000/x.html');
});
