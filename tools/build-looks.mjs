#!/usr/bin/env node
// Generate the ui-build looks from skills/ui-build/looks/looks.json:
//   looks/<id>.css        tokens for assets/base.css (colours, faces, fluid type steps, radii, shadows)
//   looks/<id>.DESIGN.md  a DESIGN.md in the Google format with the ui-evaluator extension, valid under DEC-02 once
//                         the builder fills its three marked placeholders (name, description, the product overview)
// Colours are 12-step OKLCH ramps, lightest first, kept inside sRGB; the steps that carry text, borders and action
// fills are solved for WCAG contrast, so every text pair reaches 4.5:1 and every border and focus pair 3:1.
//   node tools/build-looks.mjs           write the files
//   node tools/build-looks.mjs --check   exit 1 when a generated file is out of date (npm run validate)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLook } from '../skills/ui-evaluator/scripts/lib/looks/generate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'skills/ui-build/looks');
const SPEC = JSON.parse(fs.readFileSync(path.join(DIR, 'looks.json'), 'utf8'));

// --- main ------------------------------------------------------------------------------------------------------
const outputs = new Map();
for (const look of SPEC.looks) {
  const { css, design } = buildLook(look);
  outputs.set(path.join(DIR, `${look.id}.css`), css);
  outputs.set(path.join(DIR, `${look.id}.DESIGN.md`), design);
}
const check = process.argv.includes('--check');
let stale = 0;
for (const [file, text] of outputs) {
  const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (cur === text) continue;
  if (check) {
    stale += 1;
    process.stderr.write(`out of date: ${path.relative(ROOT, file)} (run node tools/build-looks.mjs)\n`);
  } else fs.writeFileSync(file, text);
}
if (check && stale) process.exit(1);
if (!check) process.stdout.write(`looks: ${SPEC.looks.length} look(s), ${outputs.size} file(s) written to ${path.relative(ROOT, DIR)}\n`);
