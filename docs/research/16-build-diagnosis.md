# 16 — Build diagnosis: why UI-Evaluator's builds look worse than a plain agent's

- Date: 2026-12-01
- ID prefix for adopted items: `BDX-`
- Status: complete first pass (read-only audit of this repository at commit `bdb82ed`; written for the rewrite planned on 2026-12-01)

## 1. Scope and method

**Scope.** A read-only audit of the repository itself at `bdb82ed`, 2026-12-01: how the skill tells an agent to build, what the stored benchmark evidence says, likely causes of the losses, and what to cut or restructure. All paths are relative to the repository root.

**Caveats.**
- **The 2026-11-04 round was not read.** `.ui-evaluator/bench/build-2026-11-04/` was not opened, because the person's blind verdict for that round was still pending. Every human verdict below comes from the 2026-10-02, 10-03 and 10-04 rounds.
- Those rounds came before 2.4.0 (`reference-grade.md`, `reference.css`, 2026-10-20) and 3.0.0 (style presets). The build path as it stands today has **no recorded human judgement** (`evals/README.md:187`).
- One judge, the owner. Small n. Builders and the model judge are all Claude models.
- The person left **no written notes**. The only recorded remark is a caveat: "my judgement may be biased, and it is one sample" (`evals/results/build-benchmark-2026-10-03/human-judgement.json`). Everything here about *why* the person preferred a page is inferred from three things: their X/Y verdicts, the model comparator's written reasons, and the stored screenshots, which were viewed.
- **Evidence** means something stored in the repo. **Hypothesis** means the auditor's own reading.

## 2. How the skill tells an agent to build today

### 2.1 The path to the first line of CSS

A brief-only build request runs `setup → direct → build` (`skills/ui-evaluator/SKILL.md:89`). The agent must:

1. **Read SKILL.md** (232 lines). Most of it is audit framing: L1–L4, gates G0–G7, evidence levels E0–E5 and severity maths (`skills/ui-evaluator/SKILL.md:23-32, 155-189`).
2. **Run setup** (`skills/ui-evaluator/references/workflows/setup.md`, 11 steps):
   - `detect`, `doctor`, `init`;
   - `PRODUCT.md` with 13 required sections, every fact labelled `[confirmed]`/`[inferred]` (`skills/ui-evaluator/references/workflows/setup.md:74`);
   - journeys as JSON and a config file.
3. **Run direct** (`skills/ui-evaluator/references/workflows/direct.md`, 11 steps, plus the 300-line `skills/ui-evaluator/references/methods/direction-process.md`):
   - `brief.md` and `references.md`;
   - an off-limits list;
   - 5–7 ranked candidates in `candidates.json`;
   - `uie roll --deal 3`;
   - three direction contracts with token sketches, each elaborated in isolation;
   - three convergence tests per direction;
   - a scored, seeded choice in `decision.md`;
   - a 248-line `DESIGN.md` template;
   - a ledger entry (`skills/ui-evaluator/references/workflows/direct.md:56-120`).
4. **Implement tokens** (`skills/ui-evaluator/references/workflows/build.md:50-57`), after reading `typography.md`, `color.md`, `layout.md` and `shape-depth.md`, and composing "with `reference-grade.md` open" (`skills/ui-evaluator/references/workflows/build.md:59`).

### 2.2 Measured load

Measured with `wc` and a grep for rule IDs:

| Set | Lines | Words | Distinct rule IDs |
|---|---|---|---|
| Core path to first CSS: SKILL, setup, direct, build, direction-process, reference-grade, anti-slop, brand-expression, color, typography, layout, shape-depth, the PRODUCT and DESIGN templates, the direction-designer role, reference.css | **4,067** | **58,972** | **168** |
| Plus the files build steps 4–8 send the agent to: components-states, content-copy, accessibility, motion, cjk, styles | 6,374 | 94,920 | — |

That is roughly 80k tokens before the first CSS and about 125k for the whole build path.

The heaviest single files (all under `skills/ui-evaluator/references/knowledge/`):
- `anti-slop.md`: 460 lines, 10.8k words, 82 tell/rule IDs;
- `brand-expression.md`: 5.2k words;
- `typography.md`: 5.4k words;
- `color.md`: 5.8k words.

`skills/ui-evaluator/references/workflows/build.md` alone has 12 steps, and its "finish pass" (`skills/ui-evaluator/references/workflows/build.md:120-133`) holds another 13 sub-checks.

### 2.3 What the agent is told to start from

`skills/ui-evaluator/assets/base/reference.css:15-41` sets these "deliberately neutral" defaults:
- white and `#f5f5f7` grounds;
- accent `#1d1d1f`, which is near-black;
- `system-ui` for both text and display.

The four style presets (`apple`, `google`, `govuk`, `product-dark`) are the most conventional, finished-looking assets in the repo. They are locked behind "never offer one unasked" (`skills/ui-evaluator/SKILL.md:229`; `skills/ui-evaluator/references/workflows/direct.md:23`).

### 2.4 Instructions that pull in different directions

| Pull A | Pull B |
|---|---|
| "There is something to look at… imagery, illustration, a drawn device"; "the referent's own object… in the first viewport, drawn" (`skills/ui-evaluator/references/workflows/build.md:124`) | SLP-56 "shape-assembled illustration" is a tell (`skills/ui-evaluator/references/knowledge/anti-slop.md:289`); SLP-35 grain/texture (`skills/ui-evaluator/references/knowledge/anti-slop.md:266`); "assembled decorative shapes are a tell" (`skills/ui-evaluator/references/knowledge/reference-grade.md:87`); removal test (`skills/ui-evaluator/references/knowledge/brand-expression.md:127`) |
| "Flat is a decision… a paper object casting a soft shadow" (`skills/ui-evaluator/references/workflows/build.md:126`; `skills/ui-evaluator/references/knowledge/shape-depth.md:227-228`) | "A page with no shadow at rest is normal"; shadows only for what floats (`skills/ui-evaluator/references/knowledge/reference-grade.md:75`); SLP-07 card kit is a *hard* tell (`skills/ui-evaluator/references/knowledge/anti-slop.md:104`) |
| "The type has a voice… a page set entirely in the platform's UI sans has no type voice" (`skills/ui-evaluator/references/workflows/build.md:129`) | "Fonts: the system stack" (`skills/ui-evaluator/references/knowledge/reference-grade.md:126`); `--font-display: var(--font-text)` = system-ui (`skills/ui-evaluator/assets/base/reference.css:39-40`); `system-ui`, Inter and 24 popular Google faces (Lora, DM Serif, Playfair, Fraunces, IBM Plex…) need a recorded reason (SLP-20, `skills/ui-evaluator/references/knowledge/anti-slop.md:400-405`); "never from a list" (`skills/ui-evaluator/SKILL.md:229`; `skills/ui-evaluator/references/knowledge/typography.md:216`); a catalogue search plus licence verification (`skills/ui-evaluator/references/knowledge/typography.md:381-386`) |
| "Restraint decides where boldness goes, never whether there is any" (`skills/ui-evaluator/SKILL.md:70`) | "Neutrals do the work; one accent" (`skills/ui-evaluator/references/knowledge/reference-grade.md:24`); Operate/Read default to Restrained colour (`skills/ui-evaluator/references/knowledge/color.md:276`); "every element earns its place" (`skills/ui-evaluator/references/knowledge/reference-grade.md:23`) |
| "Keep structure conventional" (`skills/ui-evaluator/SKILL.md:69`) | The roll deals one direction from ranks 3…n, "never your top two" (`skills/ui-evaluator/references/methods/direction-process.md:136`). Its pools down-weight the split fold (0.5) and the centred statement (0.6), and use each layout family at most once (`skills/ui-evaluator/assets/data/direction-pools.json`) |
| Compose as "full-bleed bands of two or three ground tones" (`skills/ui-evaluator/references/knowledge/reference-grade.md:33`; `skills/ui-evaluator/references/workflows/build.md:60`) | The roll's `layout_family` pool down-weights "full-bleed sections alternating…" to 0.8 and may deal "single column" or an "asymmetric grid" instead |
| A warm palette, colour that "hangs together" (`skills/ui-evaluator/references/workflows/build.md:125`; `skills/ui-evaluator/references/knowledge/color.md:23`, which cites "a single warm ground with one accent" winning) | SLP-21 cream + serif + terracotta and SLP-43 beige-and-brass are off-limits (`skills/ui-evaluator/references/knowledge/anti-slop.md:196-203, 274, 389-398`). §5 of that file names warm cream / serif display as *Claude's own prior* to avoid (`skills/ui-evaluator/references/knowledge/anti-slop.md:367-370`) |
| Choose by "appeal to this audience" (`skills/ui-evaluator/references/methods/direction-process.md:201`) | Ties are broken by seed, "never by taste" (`skills/ui-evaluator/references/methods/direction-process.md:203`); "never re-roll for taste" (`skills/ui-evaluator/references/methods/direction-process.md:151`) |

## 3. What the evidence says

### 3.1 Tallies

Sources: `evals/README.md:321-414` and the three `human-judgement.json` files under `evals/results/build-benchmark-2026-10-0{2,3,4}/`.

| Round | Person: more beautiful (skill / baseline / tie) | Person: less generic | Person: better overall |
|---|---|---|---|
| 10-02 (2 pairs) | 0 / 1 / 1 | 1 / 1 | 1 / 1 |
| 10-03 (2 pairs) | 1 / 1 | 2 / 0 | 1 / 0 / 1 |
| 10-04 (8 pairs) | **2 / 6** | 3 / 5 | 2 / 5 / 1 |

Other recorded results:
- **Release bar:** "blind preference ≥ 70%". Measured: 3 of 12 on beauty. Status: **not met** (`evals/README.md:187`).
- **Model judge vs person** on 10-04:
  - the model gave the skill "less generic" in 7 of 8 pairs; the person did so in 3 of 8;
  - the two agreed on beauty in 7 of 8 pairs.
  - So the model rewards a *concept carried through the page*, and the person does not (`evals/README.md:400-406`).
- **Cost:** about 2.7× the tokens and 2.3× the time (`evals/README.md:412`). On 10-04 the skill's runs took 90–127 min against 37–62 min for the baselines (`evals/results/build-benchmark-2026-10-04/*/timing.json`).
- **Where the skill wins:** in 14 of 14 runs it had 0 hard tells, invented no contact details (the baselines did in 3 runs, e.g. `138 0000 0000`), and met more output assertions. Many of those assertions are the skill's own rules, which the baselines never saw. In the grading files the baselines fail on `PRODUCT.md`, `DESIGN.md`, roll, ledger, COL-01 and LAY-01.
- **The skill misses its own craft floor:** 9 of 14 skill runs failed a G3 criterion, 7 of them on COL-03 (`evals/README.md:193`).

### 3.2 What the person preferred, and what they marked down

This combines the person's verdicts, the comparator's written reasons in `evals/results/build-benchmark-2026-10-04/*/stage1-pair-*.json`, and the auditor's viewing of the screenshots.

**Baselines the person preferred had:**
- warm, cohesive palettes: cream, rust or forest green, mustard, brown and brass;
- display type with character, such as a slab serif or a serif CJK title;
- a detailed illustration (the brass pocket watch on the watch-repair page);
- cards with depth and alternating section grounds;
- rich, finished-looking detail: chips, custom radios, several CTAs, an FAQ, a font-size enlarger for older users.

Those pages also carried the skill's *hard* tells: SLP-05 eyebrows, SLP-07 card kit, SLP-06 icon tiles, and SLP-13 invented phone numbers. The person preferred them anyway. The repo already records this in `skills/ui-evaluator/references/knowledge/anti-slop.md:27` (principle 9) and `evals/README.md:370`.

**Skill pages the person marked down** (described in the comparator's reasons and visible in the screenshots):
- watch repair: a cold pale-blue page in one system sans, sparse, "repeats the brief back";
- food bank: cool grey, "a stack of dashed empty boxes… like a wireframe";
- cafe: "sparse", "large empty gaps", "an off-palette default-blue button", "one flat tan background", "plain text lists in cards";
- calligraphy run 2: "heavy red bands, thin native-looking radios".

**Where the skill did win** (10-03 cafe; 10-04 calligraphy run 1): the referent's object was *shown* large and well made, such as a tilted manila tag with a shadow, or 米字格 tiles. The ideas that worked were the concrete ones, not the abstract concept-system ones.

## 4. Ranked likely causes

### 4.1 The anti-slop system steers away from exactly the look this person rates as beautiful

**Evidence**
- The look of the preferred baselines matches the catalogue's off-limits list almost item for item:
  - cream/brown/brass/seal red with a serif display is SLP-21/SLP-43;
  - an illustrated object is SLP-56;
  - eyebrows, icon tiles and cards are SLP-05/06/07, all hard;
  - an FAQ accordion is SLP-60.
- The catalogue names Claude's own warm-serif default as the thing to escape (`skills/ui-evaluator/references/knowledge/anti-slop.md:367-370`).
- The person scored that default as more beautiful in 6 of 8 pairs.
- The catalogue gives deliberately no alternatives ("neither is followed by alternatives, on purpose", `skills/ui-evaluator/references/knowledge/anti-slop.md:387`).
- The skill's success metric drifted toward "less generic", the axis the model judge rewards (7/8), rather than "more beautiful" (2/8).

**Hypothesis**
- When the brief leaves room, the agent's best-fit look is the one the catalogue forbids. What remains is the cool, neutral, system-font space, which reads as sterile.
- The rule "a tell is an unchosen default, accepted with a recorded reason" (`skills/ui-evaluator/references/knowledge/anti-slop.md:19-20`) is too subtle to survive 59k words of context. In practice it works as a ban.

### 4.2 The positive guidance is austere, and the starting kit is grey

**Evidence**
- `reference-grade.md` models Apple, GOV.UK, Carbon and Linear: neutrals, one accent, no shadows at rest, few icons, the system stack, a 150 KB budget, "keep the code small" (`skills/ui-evaluator/references/knowledge/reference-grade.md:22-27, 75, 94, 118-128`).
- `reference.css` defaults are white, a near-black accent and `system-ui` (`skills/ui-evaluator/assets/base/reference.css:15-41`). Its own comment admits "an un-themed copy reads as a template".
- Operate surfaces default to Restrained colour (`skills/ui-evaluator/references/knowledge/color.md:276`). The food-bank page came out grey with dashed boxes.

**Hypothesis**
- These are the conventions of large product companies. They are a poor fit for small warm community briefs (repair cafe, calligraphy class, watch shop), which are what the person judged.
- An agent at the end of a long process tends to leave neutral defaults un-themed.
- Caveat: `reference-grade.md` arrived after the judged rounds. Its effect is untested, but it pushes in the same direction that lost.

### 4.3 Type choice is effectively blocked, so pages end up in a system sans

**Evidence**
- The skill bans font lists (`skills/ui-evaluator/SKILL.md:229`) and warns on `system-ui`, Inter and the popular Google faces (`skills/ui-evaluator/references/knowledge/anti-slop.md:400-405`).
- It requires a catalogue or foundry search plus licence verification (`skills/ui-evaluator/references/knowledge/typography.md:381-386`).
- Meanwhile `skills/ui-evaluator/references/knowledge/reference-grade.md:126` recommends the system stack.
- In the 10-04 screenshots, the watch-repair and food-bank skill pages are set in the platform sans. The comparator also names "flat hierarchy" and "all-bold" type.
- The baselines used characterful Google faces, and the grader loads remote fonts (`evals/README.md:391`).

**Hypothesis**
- An agent without web access, or one that is cautious about licences, cannot complete the face procedure. It falls back to the system stack, so the page has "no type voice" (`skills/ui-evaluator/references/workflows/build.md:129`). The skill names that as a failure while giving the agent no workable route out.

### 4.4 Process consumes the budget that polish needs

**Evidence**
- About 80k tokens of instructions before any CSS, 168 rule IDs, and around 15 workspace artifacts (PRODUCT, journeys, config, brief, references, candidates, roll, three contracts, tests, decision, DESIGN, ledger).
- 2.3× wall time.
- The benchmark scope allows "at most one fix round for its **deterministic** findings" (`tools/bench/prepare-round.mjs:44-46`). The one loop after the build therefore fixes COL-01, LAY-01 and COL-03 token hygiene, not how the page looks.
- The finish pass sits at step 11 of 12 (`skills/ui-evaluator/references/workflows/build.md:120`), after the self-check.

**Hypothesis**
- By the time the agent reaches visual polish, its context is crowded and its attention has gone to compliance.
- Two of the 10-04 skill runs report implausibly low token counts "possibly after context compaction" (`timing.json` notes). If compaction happened mid-build, the knowledge read earlier may simply be lost.

### 4.5 The seeded roll and structural pools add odd looks and fight convention

**Evidence**
- The deal always includes a direction from ranks 3…n (`skills/ui-evaluator/references/methods/direction-process.md:136`).
- Structure is drawn at random from pools that down-weight the conventional folds and the band layout that `reference-grade.md` recommends (`skills/ui-evaluator/assets/data/direction-pools.json`).
- Re-rolling for taste is forbidden (`skills/ui-evaluator/references/methods/direction-process.md:151`), and ties are broken by seed (`skills/ui-evaluator/references/methods/direction-process.md:203`).
- Iteration 2's cafe page shows the failure mode: a "ticket" concept spread over four colour-coded flat bands. The person judged it *more* template-like (`evals/README.md:362-366`).
- The stored runs keep no `roll-*.json` or `decision.md`, so it cannot be seen which deal produced which page.

**Hypothesis**
- The roll trades the expected quality of each page for variety *between* pages. The person judges one page at a time.
- The roll was designed against a 10-build ui-craft observation (`skills/ui-evaluator/references/methods/direction-process.md:31`), not against human appeal.

### 4.6 Degraded single-context mode removes the mechanisms that were meant to compensate

**Evidence**
- Every build benchmark ran with "Isolated subagents are not available… use its degraded single-context mode" (`tools/bench/prepare-round.mjs:40`).
- So the direction designers ran sequentially in the builder's own context.
- At quick depth the single design critic, whose "appeal verdict… go[es] back to the builder as a fix list" (`skills/ui-evaluator/references/workflows/audit.md:86`), was the builder grading its own page. SKILL rule 5 forbids exactly that.
- DES-07 (appeal) therefore never ran as designed in any judged round.

**Hypothesis**
- The skill's own answer to "looks unfinished" (ADR-035: an isolated appeal verdict) has never actually been exercised in the benchmark.
- What did run is the cost of the process without its intended benefit.

### 4.7 Each loss added rules, and nothing removed any

**Evidence**
- After each round the response was more text:
  - ADR-035 added the appeal criterion and the finish pass;
  - colour principle 8 and the depicted-object row came next;
  - then `reference-grade.md` and the styles.
- See `skills/ui-evaluator/references/workflows/build.md:163-165`, which cites three benchmark losses in its failure-mode table, and `CHANGELOG.md` 2.0.0 → 3.0.0.
- No instruction was deleted.

**Hypothesis**
- Fixes have accumulated as constraints that are layered on top of each other but not reconciled. That accumulation produced the conflict table in §2.4.

### 4.8 The benchmark partly measures the skill against itself

**Evidence**
- "Assertions met" include `PRODUCT.md`, `DESIGN.md`, the roll and the ledger. The "[quality]" assertions are the skill's own tells and G3 rules (see the grading files).
- The README admits this (`evals/README.md:175`).
- Variety is a release bar (`evals/README.md:188`).

**Hypothesis**
- The internal loop rewards compliance and difference. Only the one human judge measures beauty, and that signal arrives rarely.

## 5. What the audit side does well and should keep

**Evidence**

| What | Result |
|---|---|
| Deterministic, calibrated checks | Hard-tell detectors 1.00 precision and recall on the 13 seeded cases; scripted WCAG recall 11 of 11 with 0 false positives on `clean-control` (`evals/README.md:181-183`) |
| Layout-shift measurement | Only the skill found `slot-booking`'s measured layout shift, in every run (`evals/README.md:276`) |
| Exit-code discipline | `not_run` is never a pass; exit code 1 means it could not run (`skills/ui-evaluator/SKILL.md:56-59`) |
| `doctor` smoke test | Runs every check against a known-bad page before trusting a "clean" result (`skills/ui-evaluator/references/workflows/setup.md:57`) |
| Evidence and verification | Anchors that resolve, `probe` / `journey` replay, the finding verifier with corrected descriptions, three blind severity raters. Judged precision 0.88–0.97 on `slot-booking` in rounds 5 and 6 |
| Honesty | The `PRODUCT.md` facts section plus SLP-12/13. Baselines invented phone numbers, a shop name and brands; the skill never did. The report language lint and "never claim a level above the computed one" were met in every round (`evals/README.md:192`) |
| Feedback ingestion | Link accuracy 0.99, scrubbing 62 of 62, AI-addressed items not obeyed (`evals/README.md:191`) |
| Isolation design | Packets per role, sealed critic verdicts: a sound defence against self-grading when subagents exist |

**Be candid about the limits.** On seeded recall the standard audit does **not** beat a plain session. Controls found 12–13 of 14 in 3–4 minutes for about $1, against 39–68 minutes and $25–37 for the skill (`skills/ui-evaluator/references/workflows/audit.md:29`). What the audit adds is measured detection (CLS, contrast, target size, keyboard), reproducibility and evidence, not finding more problems. Keep the deterministic layer and the honesty layer. Make the multi-role panel an option, not the default.

The tell catalogue itself is valuable **as audit information**: a density report with sources. The skill has never shown that it works **as a build-time constraint**, and the evidence above suggests it hurts.

## 6. What to cut

From the build path:
- **The seeded roll, the structural pools, the 5–7 candidates, the three isolated contracts, the convergence tests, the ledger and DEC-03/DEC-04** in non-interactive builds. Keep a short "two or three directions shown to the owner" step only when an owner can choose (BDX-001).
- **The SLP catalogue as a build-time input.** Drop SLP-20/21/42/43 as off-limits lists, and stop telling the builder to avoid Claude's own warm/serif prior. Keep the tells in the audit as an advisory density report. Keep SLP-12/13 (honesty) as hard (BDX-002).
- **The "never from a list" rule** (`skills/ui-evaluator/SKILL.md:229`) and the face warning list as a build constraint (BDX-003).
- **Audit framing in the builder's first read.** Leave out L1–L4, G0–G7, E0–E5 and severity maths. The builder needs the floor and the honesty rule, not the gate vocabulary (BDX-004).
- **Token hygiene as a build gate** (COL-01, LAY-01, COL-03 measured without `DESIGN.md`). Run these in lint, but they should not consume the one post-build loop (BDX-005).
- **The `PRODUCT.md` 13-section labelled-facts ceremony for small builds.** Replace it with a short facts-and-absences list (BDX-006).
- **`reference.css`'s grey, system-ui defaults.** A neutral base that agents leave un-themed is worse than no base (BDX-007).

## 7. What to restructure

These are hypotheses to test, not proven fixes.

1. **Split build from audit** (BDX-008). Give "build" its own short entry point of roughly 300–500 lines, read in one pass. Keep the audit as it is, as a separate skill or route.
2. **Lead the build with positive, concrete guidance** (BDX-009). Use a small curated set of opinionated starting looks, each with:
   - real, licence-safe web font pairings named outright (Latin and CJK);
   - palettes and a token file.

   Include the warm, editorial and craft looks this person actually prefers, not only Apple/GOV.UK minimalism. Let the agent *choose* a preset by fit without being asked; the current "never unasked" rule forbids this. Distinctiveness comes from the subject's real content and one drawn object, which is what won in 10-03 and 10-04 calligraphy run 1.
3. **Polish from screenshots before compliance** (BDX-010). The flow is:
   1. build fast;
   2. capture at 375 and 1280 px;
   3. run 2–3 short polish iterations against a compact checklist of 8–10 items: finished, a warm or cohesive palette, type with a voice, something to look at, a composed desktop width, styled controls;
   4. only then run lint and the a11y floor.

   Keep the floor non-negotiable (WCAG, honesty, working primary action), but apply it as a fix pass, not as up-front reading.
4. **Make the appeal check real** (BDX-011). Where subagents exist, run one isolated critic that sees only screenshots and answers "would you publish this?" with a fix list. Where they do not, say plainly that no appeal check ran, rather than letting the builder grade itself.
5. **Change the benchmark** (BDX-012).
   - Score only output assertions that both arms can pass.
   - Drop "variety" as a build bar until beauty is met.
   - Use more human judges and more briefs. Commit the brief count before the run.
   - Record the person's free-text reasons per pair: none are stored today, and they are the most useful signal.
   - Keep each run's `DESIGN.md` and `decision.md`, so a loss can be traced to a step.
6. **Budget the text** (BDX-013). Set a hard cap on build-path words, enforced by `npm run validate`, the way front-matter budgets already are. When a new rule is added, an old one must be cut or merged.

## 8. Summary

1. The skill's build results lose to a plain agent on the measure that matters: the person found the skill's page more beautiful in 3 of 12 pairs (2 of 8 in the latest judged round). The current build path (2.4.0+) has no human judgement yet, and the 2026-11-04 verdict was pending and not read.
2. An agent reads about 4,000 lines and 59k words, with 168 rule IDs, and writes about 15 process files before its first CSS. The skill took about 2.3× the time and 2.7× the tokens.
3. Top cause: the anti-slop catalogue and its "off-limits" lists forbid the warm, serif, illustrated, card-rich look the person consistently preferred. The catalogue even names Claude's own warm/serif prior as the thing to escape.
4. Second: the positive guidance (`reference-grade.md`, `reference.css`) is Apple/GOV.UK austerity with grey and system-ui defaults, and those produce the cool, sparse pages that lost.
5. Third: the type rules ban font lists, warn on popular faces and demand licence-verified catalogue searches, so pages fall back to a system sans with "no type voice".
6. The seeded roll, never-top-two dealing and structural pools trade per-page quality for variety, and conflict with the skill's own "keep structure conventional" rule and with `reference-grade.md`'s band layout.
7. Every benchmark ran in degraded single-context mode, so the isolated appeal critic meant to fix "looks unfinished" never actually ran; the one fix loop targeted token hygiene.
8. Each loss added rules and none were removed, which is why the build path contradicts itself (§2.4 lists eight conflicting pairs).
9. Keep the audit's deterministic checks, the `not_run`-is-not-pass discipline, the doctor smoke test, evidence anchors, the verifier, and the honesty rules (baselines invented phone numbers; the skill never did). Its recall does not beat a $1 control, though.
10. For a rewrite: a separate, short, positive-first build skill with curated looks and real fonts, screenshot polish before compliance, the floor as a fix pass, tells only as audit information, and a benchmark scored by humans with recorded reasons.

## 9. Conflicts and proposed resolutions

The eight pulls in §2.4 are the conflicts. The audit proposes to resolve them by subtraction rather than by adding a reconciling rule. These are hypotheses to test against the next human-judged round.

| # | Conflict | Proposed resolution |
|---|---|---|
| C1 | Something drawn to look at vs illustration and texture tells | Tells leave the build path and stay in the audit as advisory information (BDX-002); one drawn object of the referent is the source of distinctiveness (BDX-009). |
| C2 | Depth as a decision vs "no shadow at rest" and the hard card-kit tell | As C1: the card-kit tell stops constraining the build (BDX-002); presets carry their own depth decisions (BDX-009). |
| C3 | Type with a voice vs the system stack, the face warning list and "never from a list" | Remove "never from a list" and the warning list from the build (BDX-003); presets name licence-safe faces outright (BDX-009). |
| C4 | Boldness somewhere vs neutrals and Restrained colour by default | Presets include warm, editorial and craft looks (BDX-009); the grey `reference.css` defaults go (BDX-007). |
| C5 | Conventional structure vs a roll that deals from ranks 3…n and down-weights conventional folds | Drop the roll and pools in non-interactive builds (BDX-001). |
| C6 | Full-bleed bands vs a pool that down-weights them | As C5 (BDX-001). |
| C7 | A warm palette that hangs together vs off-limits warm palettes and "Claude's own prior" | Drop SLP-21/43 as off-limits lists and the instruction to avoid the warm/serif prior (BDX-002). |
| C8 | Choose by appeal vs ties broken by seed, never by taste | Drop the seeded choice (BDX-001); an isolated appeal critic judges the result (BDX-011). |

## 10. Adopt list

These items come from §6 (cut) and §7 (restructure). They are the audit's hypotheses to test, not proven fixes.

| ID | Practice | Category | Verify | Sources | Licence |
|---|---|---|---|---|---|
| BDX-001 | Non-interactive builds run no seeded roll, structural pools, 5–7 candidates, three isolated contracts, convergence tests, ledger or DEC-03/DEC-04, and a short "two or three directions shown to the owner" step runs only when an owner can choose. | workflow | A non-interactive build run writes no roll, candidates, contracts or ledger files; the build path files hold no such steps | `skills/ui-evaluator/references/workflows/direct.md:56-120` ; `skills/ui-evaluator/references/methods/direction-process.md:136, 151, 203` ; `skills/ui-evaluator/assets/data/direction-pools.json` | n/a |
| BDX-002 | The SLP catalogue is not a build-time input: SLP-20/21/42/43 are no longer off-limits lists, the builder is not told to avoid Claude's warm/serif prior, tells are reported by the audit as an advisory density report, and SLP-12/13 (honesty) stay hard. | knowledge | The build path does not load `anti-slop.md`; the audit still reports tells; a page with invented contact details still fails | `skills/ui-evaluator/references/knowledge/anti-slop.md:19-20, 196-203, 367-370, 387, 400-405` ; `evals/README.md:370` | n/a |
| BDX-003 | The "never from a list" rule and the face warning list are not build constraints. | knowledge | A search of the build path finds neither rule | `skills/ui-evaluator/SKILL.md:229` ; `skills/ui-evaluator/references/knowledge/typography.md:216, 381-386` ; `skills/ui-evaluator/references/knowledge/anti-slop.md:400-405` | n/a |
| BDX-004 | The builder's first read leaves out L1–L4, G0–G7, E0–E5 and severity maths, and keeps only the floor and the honesty rule. | workflow | A search of the build entry point finds none of these terms | `skills/ui-evaluator/SKILL.md:23-32, 155-189` | n/a |
| BDX-005 | Token hygiene (COL-01, LAY-01, COL-03 measured without `DESIGN.md`) runs in lint and never consumes the one post-build fix loop. | gate | The benchmark scope and build workflow route these checks to lint; the post-build loop's findings are not token hygiene | `tools/bench/prepare-round.mjs:44-46` ; `evals/README.md:193` | n/a |
| BDX-006 | Small builds write a short facts-and-absences list instead of the 13-section labelled-facts `PRODUCT.md`. | workflow | A small-build run produces the short list and no 13-section `PRODUCT.md` | `skills/ui-evaluator/references/workflows/setup.md:74` ; `skills/ui-evaluator/references/templates/PRODUCT.md` | n/a |
| BDX-007 | No grey, near-black-accent, system-ui base stylesheet is handed to the builder as a default. | asset | `reference.css` holds none of the white, `#f5f5f7`, `#1d1d1f` and `system-ui` defaults, or is removed from the build path | `skills/ui-evaluator/assets/base/reference.css:15-41, 39-40` | n/a |
| BDX-008 | Build has its own entry point of roughly 300–500 lines read in one pass, and audit is a separate skill or route. | packaging | Line count of the build entry point; the audit route is unchanged | `skills/ui-evaluator/SKILL.md:89` ; `skills/ui-evaluator/references/workflows/build.md` | n/a |
| BDX-009 | The build starts from a small curated set of opinionated looks, each with licence-safe web font pairings named outright (Latin and CJK), palettes and a token file, including warm, editorial and craft looks, which the agent may choose by fit without being asked, with distinctiveness coming from the subject's real content and one drawn object. | asset | The preset files exist with named fonts and tokens; the "never offer one unasked" rule is gone | `skills/ui-evaluator/SKILL.md:229` ; `skills/ui-evaluator/references/workflows/direct.md:23` ; `evals/README.md:321-414` | n/a |
| BDX-010 | The build captures screenshots at 375 and 1280 px and runs 2–3 short polish iterations against an 8–10 item checklist (finished, warm or cohesive palette, type with a voice, something to look at, composed desktop width, styled controls) before lint and the a11y floor, which then run as a fix pass. | workflow | The build log shows screenshots and polish rounds before lint; WCAG, honesty and the working primary action still pass | `skills/ui-evaluator/references/workflows/build.md:120-133` | n/a |
| BDX-011 | Where subagents exist, one isolated critic that sees only screenshots answers "would you publish this?" with a fix list, and where they do not, the report states that no appeal check ran. | gate | The run record holds the isolated critic's verdict, or an explicit "no appeal check ran" line | `skills/ui-evaluator/references/workflows/audit.md:86` ; `tools/bench/prepare-round.mjs:40` | n/a |
| BDX-012 | The benchmark scores only output assertions both arms can pass, drops "variety" as a build bar until beauty is met, uses more human judges and briefs with the brief count committed before the run, records the person's free-text reason per pair, and keeps each run's `DESIGN.md` and `decision.md`. | benchmark | Grading files hold no skill-only assertions; human-judgement files carry reasons; run directories keep both files | `evals/README.md:175, 187-188` ; `evals/results/build-benchmark-2026-10-04/` | n/a |
| BDX-013 | Build-path words have a hard cap enforced by `npm run validate`, and adding a rule requires cutting or merging an old one. | gate | `npm run validate` fails when the build path exceeds the cap | `skills/ui-evaluator/references/workflows/build.md:163-165` ; `CHANGELOG.md` | n/a |
