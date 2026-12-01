#!/usr/bin/env node
// The package's command: `ui-evaluator demo [--lang zh]` runs the offline demo (bin/demo.mjs); anything else goes to
// the skill's CLI, so `npx github:Horace-Maxwell/UI-Evaluator lint` is `uie lint`.
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
if (args[0] === 'demo') {
  const { demo } = await import('./demo.mjs');
  const lang = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : 'en';
  console.log(demo({ lang, color: process.stdout.isTTY && !process.env.NO_COLOR }).text);
} else {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'skills/ui-evaluator/scripts/uie.mjs'), ...args], { stdio: 'inherit' });
  process.exitCode = r.status ?? 1;
}
