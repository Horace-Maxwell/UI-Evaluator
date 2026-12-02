#!/usr/bin/env node
// Unblind a round and store it in the repository:
//   node tools/bench/record-round.mjs <round-dir> --date <YYYY-MM-DD> [--out <dir>]
//        [--human "<the line from judge.html>" --judge "<who judged>"] [--caveat "<text>" …]
// Reads pairs.json and each pair's stage1.json (the model comparators, unblinded with the A/B keys) and, with --human,
// the person's line (unblinded with judge-key.json). Writes to evals/results/build-benchmark-<date>/ (or --out):
//   runs.json                     every graded run: output and process assertions kept apart, tells, failed criteria, cost
//   pairs.json, judge-key.json    the keys
//   <eval>/<config>/run-<n>/      grading.json, timing.json (when the harness gave one), screen-375.png, screen-1280.png
//   <eval>/stage1-pair-<n>.json   each comparator's verdict as written
//   variety.json                  when the round has one (variety.mjs --out <round>/variety.json): cross-brief variety
//   human-judgement.json          with --human: the verdicts, the tally, the comparators' verdicts and the agreement
//   model-judgement.json          without --human: the comparators' verdicts and their tally
// Several judges (the protocol of 2026-12-01): put each judge's line in <round>/verdicts/<judge>.txt beside the
// judge-key-<judge>.json that judge-page.mjs --judge wrote, and the roster in <round>/judges.json
// ({"<judge>": {"expertise": "…", "prior_exposure": "…"}}). Then human-judgement.json holds every judge's verdicts,
// analysis.json the pre-registered analysis (tools/bench/analyse.mjs) and report.md the round's report (EVID-022).
// Comparators run in both orders (comparator-prompts.mjs --both-orders) count only when the two orders agree.
import fs from 'node:fs';
import path from 'node:path';
import { QUESTIONS_V2, ROOT, listRuns, parseArgs, parseVerdictLine, readJson, scoreOf, tally, usage, writeJson } from './lib.mjs';
import { clusterBootstrapShare, judgeAlpha, pilotDecision, randomInterceptLogit, sharesBy, styleControlled } from './analyse.mjs';
import { STYLE_COVARIATES } from './style-covariates.mjs';

const { pos, opts } = parseArgs(process.argv.slice(2), { repeat: ['caveat'] });
const round = pos[0] && path.resolve(pos[0]);
if (!round || !/^\d{4}-\d{2}-\d{2}$/.test(String(opts.date)) || !fs.existsSync(path.join(round, 'pairs.json'))) {
  usage('usage: node tools/bench/record-round.mjs <round-dir> --date <YYYY-MM-DD> [--out <dir>] [--human "<line>" --judge "<who>"] [--caveat "<text>" …]', opts.help);
}
if (opts.human === true) usage('--human needs the line the judging page produced, in quotes');
const out = path.resolve(typeof opts.out === 'string' ? opts.out : path.join(ROOT, 'evals/results', `build-benchmark-${opts.date}`));
const pairs = readJson(path.join(round, 'pairs.json'));
const copy = (from, to) => {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
};

// The comparators' verdicts, unblinded: A and B become configurations; a tie stays a tie.
const model = [];
for (const p of pairs.filter((x) => x.ready)) {
  const file = path.join(round, p.eval, 'pairs', `pair-${p.pair}`, 'stage1.json');
  if (!fs.existsSync(file)) {
    console.warn(`no comparator verdict for ${p.eval} pair ${p.pair}`);
    continue;
  }
  const s = readJson(file);
  const unblind = (winner) => p.key[winner] || winner;
  const byConfig = (field) => ({ [p.key.A]: s.scores?.A?.[field], [p.key.B]: s.scores?.B?.[field] });
  const v = { eval: p.eval, pair: p.pair, more_beautiful: unblind(s.more_beautiful?.winner), less_generic: unblind(s.less_generic?.winner), visual: byConfig('visual'), distinct: byConfig('distinct') };
  if (s.deliver) v.deliver = unblind(s.deliver.winner);
  copy(file, path.join(out, p.eval, `stage1-pair-${p.pair}.json`));
  // The swapped order: its A is the pair's B. A verdict counts only when both orders give it (EVID-012).
  const swappedFile = path.join(path.dirname(file), 'stage1-swapped.json');
  if (fs.existsSync(swappedFile)) {
    const w = readJson(swappedFile);
    const back = (winner) => (winner === 'A' ? p.key.B : winner === 'B' ? p.key.A : winner);
    for (const q of ['deliver', 'more_beautiful', 'less_generic']) {
      if (!v[q] && !w[q]) continue;
      const other = back(w[q]?.winner);
      v[`${q}_orders`] = [v[q], other];
      v[q] = v[q] === other ? v[q] : 'inconsistent';
    }
    copy(swappedFile, path.join(out, p.eval, `stage1-pair-${p.pair}-swapped.json`));
  }
  model.push(v);
}

// Every graded run, with its stills.
const runs = [];
for (const r of listRuns(round)) {
  const grading = readJson(path.join(r.dir, 'grading.json'), null);
  if (!grading) {
    console.warn(`${r.eval}/${r.config}/run-${r.run} is not graded; left out`);
    continue;
  }
  const dst = path.join(out, r.eval, r.config, `run-${r.run}`);
  copy(path.join(r.dir, 'grading.json'), path.join(dst, 'grading.json'));
  const timing = readJson(path.join(r.dir, 'timing.json'), null);
  if (timing) copy(path.join(r.dir, 'timing.json'), path.join(dst, 'timing.json'));
  for (const w of [375, 1280]) {
    const still = path.join(r.dir, 'screens', `root_default_${w}-light-audit.png`);
    if (fs.existsSync(still)) copy(still, path.join(dst, `screen-${w}.png`));
  }
  runs.push({
    eval: r.eval,
    config: r.config,
    run: r.run,
    output: scoreOf(grading, 'output'),
    process: scoreOf(grading, 'process'),
    hard_tells: grading.metrics?.hard_tells || [],
    criteria_failed: grading.metrics?.counts || {},
    tokens: timing?.total_tokens ?? null,
    seconds: timing?.total_duration_seconds ?? null,
  });
}
writeJson(path.join(out, 'runs.json'), runs);
copy(path.join(round, 'pairs.json'), path.join(out, 'pairs.json'));
if (fs.existsSync(path.join(round, 'judge-key.json'))) copy(path.join(round, 'judge-key.json'), path.join(out, 'judge-key.json'));
if (fs.existsSync(path.join(round, 'variety.json'))) copy(path.join(round, 'variety.json'), path.join(out, 'variety.json'));

const caveats = opts.caveat || [];
let human = null;
if (typeof opts.human === 'string') {
  const key = readJson(path.join(round, 'judge-key.json'));
  const verdicts = parseVerdictLine(opts.human, key).map(({ pid, ...v }) => v);
  const agreement = Object.fromEntries(['more_beautiful', 'less_generic'].map((q) => [q, verdicts.filter((v) => model.find((m) => m.eval === v.eval && m.pair === v.run)?.[q] === v[q]).length]));
  human = { tally: tally(verdicts), agreement };
  writeJson(path.join(out, 'human-judgement.json'), {
    schema: 'human-blind-judgement',
    date: opts.date,
    judge: typeof opts.judge === 'string' ? opts.judge : 'one person',
    caveats,
    judge_page_key: key,
    verdicts,
    tally: human.tally,
    llm_stage1: model,
    agreement_with_llm: agreement,
  });
} else if (model.length) {
  writeJson(path.join(out, 'model-judgement.json'), { schema: 'model-blind-judgement', date: opts.date, caveats, verdicts: model, tally: tally(model, ['more_beautiful', 'less_generic']) });
}

// Several judges, each with a page of their own (judge-page.mjs --judge).
const verdictDir = path.join(round, 'verdicts');
let panel = null;
if (fs.existsSync(verdictDir)) {
  const roster = readJson(path.join(round, 'judges.json'), {});
  const judges = fs.readdirSync(verdictDir).filter((f) => f.endsWith('.txt')).map((f) => f.slice(0, -4)).sort();
  const verdicts = [];
  for (const judge of judges) {
    const key = readJson(path.join(round, `judge-key-${judge}.json`));
    const line = fs.readFileSync(path.join(verdictDir, `${judge}.txt`), 'utf8').trim();
    for (const { pid, ...v } of parseVerdictLine(line, key)) verdicts.push({ judge, ...v });
    copy(path.join(verdictDir, `${judge}.txt`), path.join(out, 'verdicts', `${judge}.txt`));
    copy(path.join(round, `judge-key-${judge}.json`), path.join(out, `judge-key-${judge}.json`));
  }
  if (verdicts.length) {
    const primary = verdicts.map((v) => ({ brief: v.eval, pair: `${v.eval}#${v.run}`, judge: v.judge, y: v.deliver === 'with_skill' ? 1 : 0 }));
    // Style differences per pair (skill − baseline) from style-covariates.mjs.
    const diffs = {};
    for (const p of pairs.filter((x) => x.ready)) {
      const st = (config) => readJson(path.join(round, p.eval, config, `run-${p.pair}`, 'style.json'), null);
      const [a, b] = [st('with_skill'), st('without_skill')];
      if (a && b) diffs[`${p.eval}#${p.pair}`] = Object.fromEntries(STYLE_COVARIATES.map((c) => [c, Number.isFinite(a[c]) && Number.isFinite(b[c]) ? a[c] - b[c] : null]));
    }
    // The comparators against the judges' majority on each pair, for the questions both answered.
    const majority = (pairId, q) => {
      const vs = verdicts.filter((v) => `${v.eval}#${v.run}` === pairId && v[q] && v[q] !== 'tie');
      const skill = vs.filter((v) => v[q] === 'with_skill').length;
      return skill * 2 > vs.length ? 'with_skill' : skill * 2 < vs.length ? 'without_skill' : 'tie';
    };
    const modelAgreement = Object.fromEntries(QUESTIONS_V2.map((q) => {
      const usable = model.filter((m) => m[q] && m[q] !== 'inconsistent' && m[q] !== 'tie');
      return [q, { agree: usable.filter((m) => majority(`${m.eval}#${m.pair}`, q) === m[q]).length, of: usable.length, inconsistent: model.filter((m) => m[q] === 'inconsistent').length }];
    }));
    const analysis = {
      schema: 'build-round-analysis',
      preregistration: typeof opts.prereg === 'string' ? opts.prereg : null,
      primary: clusterBootstrapShare(primary),
      model: randomInterceptLogit(primary),
      by_brief: sharesBy(primary, 'brief'),
      by_judge: sharesBy(primary, 'judge'),
      alpha_primary: judgeAlpha(primary),
      style_controlled: styleControlled(primary, diffs, STYLE_COVARIATES),
      decision: pilotDecision(primary),
      secondary: tally(verdicts, ['more_beautiful', 'less_generic']),
      model_screening: { verdicts: model.length, agreement_with_judges_majority: modelAgreement, families: ['Claude'] },
    };
    writeJson(path.join(out, 'analysis.json'), analysis);
    writeJson(path.join(out, 'human-judgement.json'), { schema: 'human-blind-judgement-v2', date: opts.date, judges: Object.fromEntries(judges.map((j) => [j, roster[j] || {}])), caveats, verdicts, llm_stage1: model });
    panel = { judges, analysis, verdicts, kinds: Object.fromEntries(judges.map((j) => [j, roster[j]?.kind || 'person'])) };
  }
}

const range = (config) => {
  const rates = runs.filter((r) => r.config === config && r.output.total).map((r) => r.output.passed / r.output.total);
  return rates.length ? `${Math.round(Math.min(...rates) * 100)}–${Math.round(Math.max(...rates) * 100)}%` : 'no runs';
};
console.log(`stored ${runs.length} run(s) in ${out.startsWith(`${ROOT}${path.sep}`) ? path.relative(ROOT, out) : out}`);
console.log(`output assertions met: with the skill ${range('with_skill')}, without ${range('without_skill')}`);
if (model.length) console.log(`comparators: ${JSON.stringify(tally(model, ['more_beautiful', 'less_generic']))}`);
if (human) console.log(`person: ${JSON.stringify(human.tally)}; agreement with the comparators: ${JSON.stringify(human.agreement)}`);
if (panel) {
  const a = panel.analysis;
  const pct = (x) => `${Math.round(x * 100)}%`;
  console.log(`judges: ${panel.judges.join(', ')}; primary: ${a.primary.n ? `${Math.round(a.primary.share * a.primary.n)} of ${a.primary.n} for the skill (${pct(a.primary.share)}, 95% ${pct(a.primary.lo)}–${pct(a.primary.hi)})` : 'none'}; α ${a.alpha_primary.toFixed(2)}; decision ${a.decision.decision}`);
  fs.writeFileSync(path.join(out, 'report.md'), roundReport({ date: opts.date, runs, panel, model, caveats }));
}

/** The round's report: every field EVID-022 asks for. */
function roundReport({ date, runs: rs, panel: pn, model: md, caveats: cv }) {
  const a = pn.analysis;
  const pct = (x) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : 'n/a');
  const arm = (config) => {
    const list = rs.filter((r) => r.config === config);
    const sum = (f) => list.reduce((s, r) => s + (f(r) || 0), 0);
    const crit = (g) => sum((r) => r.criteria_failed?.[g] || 0);
    const timed = list.filter((r) => r.tokens);
    return `| ${config} | ${list.length} | ${sum((r) => r.output.passed)} of ${sum((r) => r.output.total)} | ${crit('G1')} / ${crit('G2')} / ${crit('G3')} | ${sum((r) => r.hard_tells.length)} | ${timed.length ? Math.round(sum((r) => r.tokens) / timed.length / 1000) : 'n/a'}k | ${timed.length ? Math.round(sum((r) => r.seconds) / timed.length / 60) : 'n/a'} min |`;
  };
  const rows = (obj) => Object.entries(obj).map(([k, v]) => `| ${k} | ${v.skill} of ${v.n} | ${pct(v.share)} |`).join('\n');
  const n = (q) => pn.verdicts.filter((v) => v[q]).length;
  return `# Build round ${date}

Generated by \`tools/bench/record-round.mjs\` from the judges' lines and the keys. Pre-registration: ${a.preregistration || 'not given'}.

## Who judged, and how much

${pn.judges.length} judge(s): ${pn.judges.map((j) => (pn.kinds?.[j] === 'model' ? `${j} (a model)` : j)).join(', ')} (expertise and prior exposure in human-judgement.json). ${pn.verdicts.length} pair verdicts; ${n('deliver')} on the primary question.${pn.judges.every((j) => pn.kinds?.[j] === 'model') ? ' **No person judged this round**: every figure below is a model verdict on the pages, not people\'s preference.' : ''}

## Primary: which would you deliver to the client?

- **${Math.round(a.primary.share * a.primary.n)} of ${a.primary.n} judgements (${pct(a.primary.share)}) chose the ui-build page**, 95% cluster-bootstrap interval over ${a.primary.briefs} briefs ${pct(a.primary.lo)}–${pct(a.primary.hi)}.
- Random-intercept logistic model (brief and judge): ${a.model ? `${pct(a.model.share)} (95% ${pct(a.model.lo)}–${pct(a.model.hi)}), SD brief ${a.model.sd_brief}, SD judge ${a.model.sd_judge ?? 'n/a'}` : 'not fitted'}.
- Krippendorff's α (nominal) among judges: ${Number.isFinite(a.alpha_primary) ? a.alpha_primary.toFixed(2) : 'n/a'} (DesignPref reports 0.25).
- Style-controlled share: ${a.style_controlled ? `${pct(a.style_controlled.adjusted_share)} (raw ${pct(a.style_controlled.raw_share)}, covariates: ${Object.keys(a.style_controlled.covariates).join(', ')})` : 'not computed (no style.json)'}.
- **Pre-registered decision: ${a.decision.decision}**${a.decision.reasons.length ? ` (${a.decision.reasons.join('; ')})` : ''}${a.decision.scaled_to ? `; ${a.decision.scaled_to}` : ''}.

| Brief | For ui-build | Share |
|---|---|---|
${rows(a.by_brief)}

| Judge | For ui-build | Share |
|---|---|---|
${rows(a.by_judge)}

## Secondary questions

${['more_beautiful', 'less_generic'].map((q) => `- ${q}: ui-build ${a.secondary[q].with_skill}, about the same ${a.secondary[q].tie}, baseline ${a.secondary[q].without_skill}`).join('\n')}

## Quality, honesty and cost (not part of the preference)

| Arm | Runs | Output assertions met | G1 / G2 / G3 criteria failed | Hard tells | Mean tokens | Mean time |
|---|---|---|---|---|---|---|
${arm('with_skill')}
${arm('without_skill')}

## Model screening

${md.length} comparator verdicts (${a.model_screening.families.join(', ')} only). Agreement with the judges' majority, counting only verdicts consistent across both orders: ${Object.entries(a.model_screening.agreement_with_judges_majority).map(([q, v]) => `${q} ${v.agree} of ${v.of} (${v.inconsistent} inconsistent)`).join('; ')}.

## Caveats

${cv.length ? cv.map((c) => `- ${c}`).join('\n') : '- none recorded'}
`;
}
