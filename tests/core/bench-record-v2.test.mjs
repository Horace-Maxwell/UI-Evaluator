// record-round.mjs with several judges (the protocol of 2026-12-01): a synthetic round of two briefs × one pair ×
// three judges goes in, and analysis.json, human-judgement.json and report.md come out with the pre-registered fields.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RECORD = path.resolve(HERE, '../../tools/bench/record-round.mjs');
const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data));
};

test('record-round: several judges give analysis.json, the decision and report.md', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uie-record-v2-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const round = path.join(dir, 'round');
  const out = path.join(dir, 'out');
  const evals = ['eval-22-build-en-x', 'eval-23-build-zh-y'];
  const pairs = evals.map((ev) => ({ eval: ev, pair: 1, ready: true, key: { A: 'with_skill', B: 'without_skill' } }));
  write(path.join(round, 'pairs.json'), pairs);
  for (const ev of evals) {
    for (const config of ['with_skill', 'without_skill']) {
      const run = path.join(round, ev, config, 'run-1');
      write(path.join(run, 'grading.json'), { expectations: [{ text: 'A fact', passed: config === 'with_skill', kind: 'output' }], metrics: { hard_tells: [], counts: { G3: config === 'with_skill' ? 0 : 2 } } });
      write(path.join(run, 'timing.json'), { total_tokens: 1000, total_duration_seconds: 60 });
      write(path.join(run, 'style.json'), { height: config === 'with_skill' ? 3000 : 2000, sections: 6, controls: 10, images: 2, lightness: 90, warmth: 2 });
    }
    // The comparators: both orders agree on the skill's page for delivery.
    write(path.join(round, ev, 'pairs', 'pair-1', 'stage1.json'), { deliver: { winner: 'A' }, more_beautiful: { winner: 'A' }, less_generic: { winner: 'tie' } });
    write(path.join(round, ev, 'pairs', 'pair-1', 'stage1-swapped.json'), { deliver: { winner: 'B' }, more_beautiful: { winner: 'A' }, less_generic: { winner: 'tie' } });
  }
  // Three judges, each with their own key: p1 is the first brief, p2 the second; X is the skill's page for everyone.
  const key = (judge) => ({ _meta: { version: 2, judge, questions: ['deliver', 'more_beautiful', 'less_generic'] }, p1: { eval: evals[0], run: 1, X: 'with_skill', Y: 'without_skill' }, p2: { eval: evals[1], run: 1, X: 'with_skill', Y: 'without_skill' } });
  const lines = {
    a: 'Blind · a | p1(en-x#1) would deliver=X; more beautiful=X; less template-like=X; reason: clearer | p2(zh-y#1) would deliver=X; more beautiful=About the same; less template-like=Y',
    b: 'Blind · b | p1(en-x#1) would deliver=X; more beautiful=X; less template-like=X | p2(zh-y#1) would deliver=Y; more beautiful=Y; less template-like=Y',
    c: '页面盲评 · c | p1(en-x#1) 会交付=X；更美=X；更不像模板=差不多 | p2(zh-y#1) 会交付=X；更美=X；更不像模板=X；理由：更清楚',
  };
  for (const [judge, line] of Object.entries(lines)) {
    write(path.join(round, `judge-key-${judge}.json`), key(judge));
    write(path.join(round, 'verdicts', `${judge}.txt`), line);
  }
  write(path.join(round, 'judges.json'), { a: { expertise: 'designer' } });

  const r = spawnSync(process.execPath, [RECORD, round, '--date', '2026-12-02', '--out', out, '--prereg', 'evals/preregistration/x.md'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const analysis = JSON.parse(fs.readFileSync(path.join(out, 'analysis.json'), 'utf8'));
  assert.equal(analysis.primary.n, 6);
  assert.equal(Math.round(analysis.primary.share * 6), 5, '5 of 6 delivery choices went to the skill');
  assert.equal(analysis.by_judge.b.skill, 1);
  assert.equal(analysis.decision.scaled_to, 'thresholds scaled to 6 judgements');
  assert.ok(Number.isFinite(analysis.alpha_primary));
  assert.ok(analysis.style_controlled && 'height' in analysis.style_controlled.covariates);
  assert.deepEqual(analysis.model_screening.agreement_with_judges_majority.deliver, { agree: 2, of: 2, inconsistent: 0 });
  const human = JSON.parse(fs.readFileSync(path.join(out, 'human-judgement.json'), 'utf8'));
  assert.equal(human.schema, 'human-blind-judgement-v2');
  assert.equal(human.verdicts.length, 6);
  assert.equal(human.verdicts.find((v) => v.judge === 'c' && v.eval === evals[1]).note, '更清楚');
  assert.equal(human.judges.a.expertise, 'designer');
  const report = fs.readFileSync(path.join(out, 'report.md'), 'utf8');
  for (const part of ['## Primary: which would you deliver to the client?', 'Krippendorff', 'Pre-registered decision', '## Quality, honesty and cost', '## Model screening', 'Pre-registration: evals/preregistration/x.md']) assert.ok(report.includes(part), part);
  assert.ok(fs.existsSync(path.join(out, 'verdicts', 'a.txt')));
});
