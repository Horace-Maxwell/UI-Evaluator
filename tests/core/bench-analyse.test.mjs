// The analysis of a judged build round (tools/bench/analyse.mjs): cluster bootstrap, per-group shares, agreement,
// the random-intercept logistic model, style control and the pre-registered decision.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const A = await import(pathToFileURL(path.resolve(HERE, '../../tools/bench/analyse.mjs')).href);

/** 6 briefs × 2 pairs × 3 judges; `pick(brief, pair, judge)` returns y. */
const make = (pick, briefs = 6, pairs = 2, judges = ['a', 'b', 'c']) => {
  const out = [];
  for (let b = 0; b < briefs; b += 1) for (let p = 1; p <= pairs; p += 1) for (const j of judges) out.push({ brief: `b${b}`, pair: `b${b}#${p}`, judge: j, y: pick(b, p, j) });
  return out;
};

test('cluster bootstrap: the share, and an interval that resamples briefs', () => {
  const all = A.clusterBootstrapShare(make(() => 1), { reps: 500 });
  assert.equal(all.share, 1);
  assert.equal(all.lo, 1);
  assert.equal(all.hi, 1);
  // Half the briefs all for, half all against: share 0.5, and a wide interval because briefs are the unit.
  const split = A.clusterBootstrapShare(make((b) => (b < 3 ? 1 : 0)), { reps: 2000 });
  assert.equal(split.share, 0.5);
  assert.ok(split.lo <= 0.25 && split.hi >= 0.75, `${split.lo}–${split.hi}`);
  // The same seed gives the same interval.
  assert.deepEqual(A.clusterBootstrapShare(make((b) => (b < 3 ? 1 : 0)), { reps: 2000 }), split);
});

test('shares by brief and by judge', () => {
  const s = A.sharesBy(make((b, p, j) => (j === 'a' ? 1 : 0)), 'judge');
  assert.deepEqual(s.a, { skill: 12, n: 12, share: 1 });
  assert.equal(s.b.share, 0);
});

test('judge agreement: Krippendorff α (nominal) over pairs', () => {
  assert.equal(A.judgeAlpha(make((b, p) => (p === 1 ? 1 : 0))), 1);
  const disagree = A.judgeAlpha(make((b, p, j) => (j === 'a' ? 1 : 0)));
  assert.ok(disagree < 0, `α ${disagree}`);
});

test('random-intercept logistic: recovers the overall preference', () => {
  // 3 of 4 judgements for the skill, spread evenly over briefs and judges.
  const j = make((b, p, g) => ((b + p + 'abc'.indexOf(g)) % 4 === 0 ? 0 : 1));
  const fit = A.randomInterceptLogit(j);
  const raw = j.reduce((s, x) => s + x.y, 0) / j.length;
  assert.ok(Math.abs(fit.share - raw) < 0.08, `share ${fit.share} vs raw ${raw}`);
  assert.ok(fit.lo < fit.share && fit.share < fit.hi);
  assert.equal(fit.briefs, 6);
  assert.equal(fit.judges, 3);
  // Unanimous judgements stay finite.
  const one = A.randomInterceptLogit(make(() => 1));
  assert.ok(Number.isFinite(one.beta) && one.share > 0.9);
});

test('style control: a preference explained by a covariate shrinks towards one half', () => {
  // The skill's page is taller in 9 of 12 pairs and is chosen exactly when it is taller.
  const heights = {};
  const judgements = make((b, p) => {
    const tall = !(b < 3 && p === 1);
    heights[`b${b}#${p}`] = { height: tall ? 800 : -800 };
    return tall ? 1 : 0;
  });
  const sc = A.styleControlled(judgements, heights, ['height', 'missing']);
  assert.equal(sc.raw_share, 0.75);
  assert.ok(sc.adjusted_share < sc.raw_share, `${sc.adjusted_share}`);
  assert.ok(sc.covariates.height.coef_per_sd > 0);
  assert.equal(sc.covariates.missing, undefined, 'a covariate with no values is left out');
});

test('the pre-registered decision', () => {
  // 7 of 12 pairs for the skill (one per brief, and a second in one brief), all three judges agreeing: 21 of 36.
  const proceed = A.pilotDecision(make((b, p) => (p === 1 || b === 0 ? 1 : 0)));
  assert.equal(proceed.skill, 21);
  assert.equal(proceed.decision, 'PROCEED');
  assert.equal(A.pilotDecision(make((b, p) => (b * 2 + p <= 5 ? 1 : 0))).decision, 'REVISE', '15 of 36, and briefs all against');
  assert.equal(A.pilotDecision(make((b, p) => (b * 2 + p <= 4 ? 1 : 0))).decision, 'KILL', '12 of 36');
  // Enough judgements for, but the judges do not agree: REVISE.
  const noisy = A.pilotDecision(make((b, p, j) => (j === 'c' ? (b % 2) : 1)));
  assert.ok(noisy.skill >= 21);
  assert.equal(noisy.decision, 'REVISE');
  assert.match(noisy.reasons.join(' '), /α/);
});
