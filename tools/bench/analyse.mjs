// The analysis of a judged build round (pre-registration evals/preregistration/2026-12-01-build-pilot.md; EVID-017 to
// EVID-019). Pure functions, no I/O; record-round.mjs calls them and tests/core/bench-analyse.test.mjs tests them.
// A judgement is { brief, pair, judge, y }: y is 1 when the judge chose the skill's page on the primary question.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SKILL_DIR, rng } from './lib.mjs';

const { krippendorffAlpha } = await import(pathToFileURL(path.join(SKILL_DIR, 'scripts/lib/study/alpha.mjs')).href);

const sigmoid = (x) => 1 / (1 + Math.exp(-x));
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

/** The share of judgements for the skill, with a percentile interval from resampling briefs (clusters) with replacement. */
export function clusterBootstrapShare(judgements, { reps = 10000, seed = 20261201, conf = 0.95 } = {}) {
  const briefs = [...new Set(judgements.map((j) => j.brief))];
  const byBrief = new Map(briefs.map((b) => [b, judgements.filter((j) => j.brief === b).map((j) => j.y)]));
  const share = mean(judgements.map((j) => j.y));
  if (briefs.length < 2) return { share, lo: NaN, hi: NaN, n: judgements.length, briefs: briefs.length, reps: 0 };
  const random = rng(seed);
  const draws = [];
  for (let r = 0; r < reps; r += 1) {
    let yes = 0;
    let n = 0;
    for (let i = 0; i < briefs.length; i += 1) {
      const ys = byBrief.get(briefs[Math.floor(random() * briefs.length)]);
      for (const y of ys) yes += y;
      n += ys.length;
    }
    draws.push(yes / n);
  }
  draws.sort((a, b) => a - b);
  const at = (q) => draws[Math.min(draws.length - 1, Math.max(0, Math.floor(q * draws.length)))];
  return { share, lo: at((1 - conf) / 2), hi: at(1 - (1 - conf) / 2), n: judgements.length, briefs: briefs.length, reps };
}

/** The share for the skill within each value of a key (brief, judge, …). */
export function sharesBy(judgements, key) {
  const out = {};
  for (const j of judgements) {
    const k = j[key];
    out[k] = out[k] || { skill: 0, n: 0 };
    out[k].skill += j.y;
    out[k].n += 1;
  }
  for (const v of Object.values(out)) v.share = v.skill / v.n;
  return out;
}

/** Krippendorff's α (nominal) among judges, units = pairs. NaN when fewer than two judges rated any pair. */
export function judgeAlpha(judgements) {
  const judges = [...new Set(judgements.map((j) => j.judge))];
  const units = [...new Set(judgements.map((j) => j.pair))];
  const data = units.map((u) => judges.map((g) => judgements.find((j) => j.pair === u && j.judge === g)?.y ?? null));
  return krippendorffAlpha(data, 'nominal');
}

// --- small linear algebra -------------------------------------------------------------------------------------

/** Solve A x = b for a symmetric positive-definite A by Cholesky; also returns log det A. */
function cholesky(A) {
  const n = A.length;
  const L = A.map(() => new Array(n).fill(0));
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k <= i; k += 1) {
      let s = A[i][k];
      for (let m = 0; m < k; m += 1) s -= L[i][m] * L[k][m];
      if (i === k) {
        if (s <= 1e-12) return null;
        L[i][i] = Math.sqrt(s);
      } else L[i][k] = s / L[k][k];
    }
  }
  return L;
}
function cholSolve(L, b) {
  const n = L.length;
  const y = new Array(n);
  for (let i = 0; i < n; i += 1) {
    let s = b[i];
    for (let k = 0; k < i; k += 1) s -= L[i][k] * y[k];
    y[i] = s / L[i][i];
  }
  const x = new Array(n);
  for (let i = n - 1; i >= 0; i -= 1) {
    let s = y[i];
    for (let k = i + 1; k < n; k += 1) s -= L[k][i] * x[k];
    x[i] = s / L[i][i];
  }
  return x;
}
const logDet = (L) => 2 * L.reduce((s, row, i) => s + Math.log(row[i]), 0);

/**
 * Penalised logistic regression by Newton's method: maximise Σ [y η − log(1 + e^η)] − ½ Σ_k θ_k² · prec_k, η = X θ.
 * prec_k = 0 leaves θ_k unpenalised. Returns θ, the negative Hessian's Cholesky factor and the penalised log likelihood.
 */
function fitPenalised(X, y, prec, { iters = 100 } = {}) {
  const p = X[0].length;
  let theta = new Array(p).fill(0);
  let L = null;
  for (let it = 0; it < iters; it += 1) {
    const grad = theta.map((t, k) => -prec[k] * t);
    const H = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, k) => (i === k ? prec[i] : 0)));
    for (let r = 0; r < X.length; r += 1) {
      const eta = X[r].reduce((s, x, k) => s + x * theta[k], 0);
      const mu = sigmoid(eta);
      const w = Math.max(mu * (1 - mu), 1e-10);
      for (let i = 0; i < p; i += 1) {
        if (!X[r][i]) continue;
        grad[i] += (y[r] - mu) * X[r][i];
        for (let k = 0; k < p; k += 1) if (X[r][k]) H[i][k] += w * X[r][i] * X[r][k];
      }
    }
    // A tiny ridge on unpenalised terms keeps a separable sample (every judgement one way) from diverging.
    for (let i = 0; i < p; i += 1) if (!prec[i]) H[i][i] += 1e-6;
    L = cholesky(H);
    if (!L) break;
    const step = cholSolve(L, grad);
    let size = 0;
    theta = theta.map((t, k) => {
      const s = Math.max(-5, Math.min(5, step[k]));
      size = Math.max(size, Math.abs(s));
      return t + s;
    });
    if (size < 1e-8) break;
  }
  let ll = 0;
  for (let r = 0; r < X.length; r += 1) {
    const eta = X[r].reduce((s, x, k) => s + x * theta[k], 0);
    ll += y[r] * eta - Math.log1p(Math.exp(eta));
  }
  ll -= 0.5 * theta.reduce((s, t, k) => s + prec[k] * t * t, 0);
  return { theta, L, ll };
}

/**
 * Logistic model with random intercepts for brief and judge (EVID-017), fitted by the Laplace approximation: for each
 * pair of standard deviations on a grid, the joint mode of (β, u, v) and the approximate marginal likelihood; the best
 * pair is kept. Returns β (log-odds that a judge prefers the skill for a typical brief and judge), its standard error
 * from the joint Hessian, the share sigmoid(β) and the chosen standard deviations.
 */
export function randomInterceptLogit(judgements, { grid = [0.01, 0.25, 0.5, 0.75, 1, 1.5, 2, 3] } = {}) {
  const briefs = [...new Set(judgements.map((j) => j.brief))];
  const judges = [...new Set(judgements.map((j) => j.judge))];
  const p = 1 + briefs.length + judges.length;
  const X = judgements.map((j) => {
    const row = new Array(p).fill(0);
    row[0] = 1;
    row[1 + briefs.indexOf(j.brief)] = 1;
    row[1 + briefs.length + judges.indexOf(j.judge)] = 1;
    return row;
  });
  const y = judgements.map((j) => j.y);
  let best = null;
  for (const sb of grid) {
    for (const sj of judges.length > 1 ? grid : [grid[0]]) {
      const prec = [0, ...briefs.map(() => 1 / sb ** 2), ...judges.map(() => 1 / sj ** 2)];
      const fit = fitPenalised(X, y, prec);
      if (!fit.L) continue;
      // Laplace: log ∫ exp(ℓ − ½ uᵀD⁻¹u) du / √((2π)^q |D|) ≈ ℓ̂ − ½ ûᵀD⁻¹û − ½ log|D| − ½ log|H_uu|. The joint Hessian's
      // log det minus the fixed part's conditional term approximates log|H_uu|; with one fixed effect the difference
      // does not change which grid point wins, so the joint determinant is used.
      const logDetD = briefs.length * Math.log(sb ** 2) + judges.length * Math.log(sj ** 2);
      const marginal = fit.ll - 0.5 * logDetD - 0.5 * logDet(fit.L);
      if (!best || marginal > best.marginal) best = { marginal, fit, sb, sj };
    }
  }
  if (!best) return null;
  const e0 = new Array(p).fill(0);
  e0[0] = 1;
  const v00 = cholSolve(best.fit.L, e0)[0];
  const beta = best.fit.theta[0];
  const se = Math.sqrt(v00);
  return { beta, se, share: sigmoid(beta), lo: sigmoid(beta - 1.96 * se), hi: sigmoid(beta + 1.96 * se), sd_brief: best.sb, sd_judge: judges.length > 1 ? best.sj : null, briefs: briefs.length, judges: judges.length };
}

/**
 * Style control (EVID-018): logistic regression of the judgement on the standardised differences (skill − baseline)
 * between the two pages of each pair, ridge-penalised (λ = 1) because the sample is small. The adjusted share is the
 * preference when the two pages do not differ on any covariate: sigmoid(intercept).
 */
export function styleControlled(judgements, diffs, names) {
  const used = names.filter((n) => judgements.some((j) => Number.isFinite(diffs[j.pair]?.[n])));
  const sd = Object.fromEntries(used.map((n) => {
    const xs = judgements.map((j) => diffs[j.pair]?.[n]).filter(Number.isFinite);
    const m = mean(xs);
    const s = Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
    return [n, s > 0 ? s : 1];
  }));
  const rows = judgements.filter((j) => used.every((n) => Number.isFinite(diffs[j.pair]?.[n])));
  if (!rows.length) return null;
  const X = rows.map((j) => [1, ...used.map((n) => diffs[j.pair][n] / sd[n])]);
  const fit = fitPenalised(X, rows.map((j) => j.y), [0, ...used.map(() => 1)]);
  return { adjusted_share: sigmoid(fit.theta[0]), raw_share: mean(rows.map((j) => j.y)), n: rows.length, covariates: Object.fromEntries(used.map((n, k) => [n, { coef_per_sd: fit.theta[k + 1], sd: sd[n] }])) };
}

/** The pre-registered decision (PROCEED, REVISE, KILL) from the primary judgements. */
export function pilotDecision(judgements, { proceedAt = 21, killAt = 14, alphaFloor = 0.2 } = {}) {
  const skill = judgements.reduce((s, j) => s + j.y, 0);
  const alpha = judgeAlpha(judgements);
  const briefs = sharesBy(judgements, 'brief');
  const allAgainst = Object.entries(briefs).filter(([, v]) => v.skill === 0).map(([b]) => b);
  const scale = judgements.length / 36;
  const reasons = [];
  let decision;
  if (skill <= killAt * scale) decision = 'KILL';
  else if (skill >= proceedAt * scale && !(alpha < alphaFloor) && !allAgainst.length) decision = 'PROCEED';
  else decision = 'REVISE';
  if (alpha < alphaFloor) reasons.push(`α ${alpha.toFixed(2)} is below ${alphaFloor}`);
  if (allAgainst.length) reasons.push(`every judgement against the skill on: ${allAgainst.join(', ')}`);
  return { decision, skill, n: judgements.length, alpha, reasons, scaled_to: judgements.length === 36 ? null : `thresholds scaled to ${judgements.length} judgements` };
}
