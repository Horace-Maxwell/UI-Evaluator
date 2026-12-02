#!/usr/bin/env node
// The step-7 critic's prompt for a ui-build run of a round (prepare-round.mjs --skill build):
//   node tools/bench/critic-prompt.mjs <round-dir> <run> [--out <file>]
// <run> is the run's folder relative to the round (eval-22-…/with_skill/run-1). The run wrote
// outputs/critic-request.json with its four stills; the critic sees only the brief, those stills and the frozen
// references/critic.md, as SKILL.md step 7 asks. Give the prompt to a fresh agent, then send its reply to the run.
import fs from 'node:fs';
import path from 'node:path';
import { evalOfDir, loadEvals, parseArgs, readJson, usage } from './lib.mjs';

const { pos, opts } = parseArgs(process.argv.slice(2));
const [roundArg, run] = pos;
const round = roundArg && path.resolve(roundArg);
const request = round && run && path.join(round, run, 'outputs/critic-request.json');
if (!request || !fs.existsSync(request)) usage('usage: node tools/bench/critic-prompt.mjs <round-dir> <eval-…/with_skill/run-n> [--out <file>]   (the run must have written outputs/critic-request.json)', opts.help);
const e = evalOfDir(run.split('/')[0], loadEvals());
const stills = readJson(request).stills || [];
const missing = stills.filter((s) => !fs.existsSync(s));
if (stills.length !== 4 || missing.length) usage(`critic-request.json must list four existing stills${missing.length ? `; missing: ${missing.join(', ')}` : ''}`);
const critic = path.join(round, 'skill-snapshot/ui-build/references/critic.md');
const labels = ['1280 px, first screen', '1280 px, whole page', '375 px, first screen', '375 px, whole page'];
const prompt = `Read ${critic} and do exactly what it says. Use only the brief below and the four screenshots; do not read any other file on this machine, and do not use the Skill tool.

The brief the builder received:
"${e.prompt}"

The four screenshots (open each with the Read tool):
${stills.map((s, i) => `- ${labels[i]}: ${s}`).join('\n')}

Reply with your review only, in at most 12 lines, in the language of the brief.`;
if (typeof opts.out === 'string') fs.writeFileSync(opts.out, prompt);
else console.log(prompt);
