# 15 — Evidence on what makes AI-generated web UIs good or bad, and how to measure it

- Date: 2026-12-01
- ID prefix for adopted items: `EVID-`
- Status: complete first pass (evidence review; written for the rewrite planned on 2026-12-01)

## 1. Scope and method

**Scope.** Benchmarks and arenas, generation and critique-loop papers, homogeneity, human preference studies, and how to run blind judgements. The note builds on, and does not repeat, [note 06](06-hci-evaluation-methodology.md) §2.F (LLM-as-evaluator reliability) and [note 07](07-anti-slop-and-visual-craft.md) §2 and §4.4 (tells, computational aesthetics).

**Method.** Numbers marked **(derived)** are calculations made for this note. Where a source gives no number, the note says so. Most 2026 arXiv items were read at abstract or HTML level; papers read in full text are marked [full text].

## 2. Bottom line

1. **People disagree with each other about UI taste far more than most benchmarks assume.** Twenty professional designers agreed on binary preferences between generated UIs only 62.4% of the time (Krippendorff's α = 0.248). A single judge's verdict is weak evidence ([DesignPref](https://arxiv.org/html/2511.20513v1)).
2. **Model judges are as good as an arbitrary other designer, not better.** On those pairs, zero-shot GPT-5 predicted an individual designer's binary choice 57.7% of the time, against 62.4% agreement between designers ([DesignPref](https://arxiv.org/html/2511.20513v1)). On web-app pairs, the best LLM judge agreed with experts 70.3% of the time, against 84.6% for humans ([WebDevJudge](https://arxiv.org/html/2510.18560v3)).
3. **Screenshot feedback loops measurably help, but only when they are structured and gated.** Unstructured self-refinement often ends worse than the first draft.
4. **Unfamiliar designs are judged uglier.** Low prototypicality lowers first-impression beauty ([Tuch et al. 2012](https://research.google/pubs/pub38315/)). Typicality and novelty jointly predict preference ([Hekkert et al. 2003](https://research.vu.nl/en/publications/most-advanced-yet-acceptable-typicality-and-novelty-as-joint-pred/)). This matches the skill's own pattern: "less generic but less beautiful".
5. **The skill's 2-of-8 beauty result is not yet a measured effect.** The Wilson 95% CI is 7–59% and the two-sided binomial p = 0.29 **(derived)**. Detecting a true 70% preference needs about 49 independent judgements at 80% power, and about 90–110 once judgements are clustered by brief and judge **(derived; §9.3)**.

## 3. Benchmarks and arenas: what they measure and what they found

| Benchmark | What is judged, by whom | Scale | Findings relevant here |
|---|---|---|---|
| **WebDev Arena → Code Arena** ([blog](https://arena.ai/blog/webdev-arena); [leaderboard](https://arena.ai/leaderboard/code/webdev)) | Crowd pairwise votes on running Next.js/Tailwind single-file apps; Bradley-Terry | >80k votes at the blog; the leaderboard page shows 1,047,754 votes (page dated Nov 23, 2026) | 26% ties. 18% of votes were "both bad", mostly build failures. **Unstructured output beat structured JSON output for every model, by +12.98 to +88.76 Arena points.** Top of the board on the fetched page: Claude Fable 5.2 (1,822) and Claude Opus 5.5 (1,820), then Gemini 4 Carbon (1,769) and GPT-6 Astra (1,764). Third-party snapshots disagree ([Developers Digest](https://www.developersdigest.tech/benchmarks/lmarena), [llmrun](https://llmrun.dev/benchmark/lmarena-webdev?show=all)), so rankings are volatile. The board places no emphasis on design ([Design Arena launch HN](https://hn.svelte.dev/item/44878257)). |
| **Design Arena** ([about](https://designarena.ai/about)) | Crowd tournament of 4 models, Bradley-Terry | 47k users in 4 weeks ([YC](https://www.ycombinator.com/launches/O5h-design-arena-1-benchmark-for-ai-design)) | **No published findings on what wins.** Its paying customers are the labs it ranks ([Sacra](https://sacra.com/chat/h/82db263c-eb7d-460b-83cd-21556926a03d/)). |
| **UI-Bench** ([arXiv 2508.20410](https://arxiv.org/abs/2508.20410)) [full text] | 194 vetted experts, blinded forced choice: "Which project would you be more likely to deliver to a client?"; full-view requirement; no tie option; TrueSkill | 10 tools, 30 prompts, 300 sites, 4,000+ judgements, 60 votes per expert in two sessions | Orchids 67.5% win rate, Figma Make 57.1%, Lovable 54.8%. Losers "converged on generic templates": generic blue CTAs, repetitive card grids, minimal interaction, weak responsiveness. Winners had "distinctive typography systems, coherent color programs, higher-quality imagery, and multi-section narratives", plus working controls and fewer broken states. Automated image proxies (CLIP, FID) were rejected as primary metrics. No inter-rater agreement is reported. |
| **ArtifactsBench** ([HTML v2](https://arxiv.org/html/2507.04952v2)) | MLLM judge with a per-task checklist, run on temporal screenshots plus code | 1,825 tasks, >30 models | Judge–human pairwise agreement up to 90.95% on 280 instances. 94.4% rank consistency with WebDev Arena. Visual and code scores correlate strongly. Longer inference and longer outputs score higher, "concise ... outputs can remain competitive". |
| **WebGen-Bench** ([arXiv 2505.03733](https://arxiv.org/abs/2505.03733v2)) | Functional test cases plus a GPT-4o appearance score (1–5) | 101 sites, 647 tests | Best functional accuracy at launch was 27.8%. Appearance is judged by a model, not by people. |
| **Design2Code** ([v1 abstract](https://arxiv.org/abs/2403.03163v1)) | Humans compared a GPT-4V page with the original real page | 484 pages | GPT-4V pages could replace the original in **49%** of cases and were judged **better in 64%**. Generated pages beat average real pages, which shows the "competent average" is already above the web median. |
| **FrontendBench** ([arXiv 2506.13832](https://arxiv.org/html/2506.13832v2)) | Sandbox test scripts | 148 prompts | 90.54% agreement with experts, on functional behaviour, not taste. |
| **WebDevJudge** ([HTML v3](https://arxiv.org/html/2510.18560v3)) | Meta-benchmark of judges against expert pairwise labels | 654 pairs | Expert–expert agreement was **92.0% with rubrics and 65.0% without** (counting ties). The best judge, GPT-4.1 pairwise, reached 70.34%. **Agentic, interacting judges did not beat plain ones** (60.55%). Single-answer grading trailed pairwise by >8 points. Position bias persisted. |
| **2026 benchmarks, abstract-level only** | — | — | FigmaEval ([2611.32321](https://arxiv.org/abs/2611.32321)): 84 tasks, 22 rubrics, a designer pairwise arena, "substantial agreement" with no number given. WebCoderBench ([2601.02430](https://arxiv.org/abs/2601.02430)): 1,572 requirements, 24 metrics, "no single model dominates". WebViSE ([2610.33929](https://arxiv.org/abs/2610.33929)): a skill library mined from real sites improves visual quality, with no magnitude in the abstract. |
| **21st.dev model design benchmark** ([blog, 2026-10-21](https://21st.dev/blog/model-design-benchmark)), vendor | Implicit preference: developers opening AI vs human hero sections in a live feed; Bradley-Terry | 48 heroes, 12 models, 4 briefs | AI sections performed **about as well as human-made cards**. GPT-6.1 Sol came first, but no model clearly led within the margins. "**The brief mattered more than the slot**." On most briefs, models converged on similar layouts. **More reasoning produced longer code, not more varied designs.** |

**What the arenas say about which models and prompts are preferred.** At the frontier, the model matters less than the harness and the brief. Shared models give widely different UI-Bench results ("prompt handling, template libraries, agent orchestration... asset pipelines"). Briefs dominate in 21st.dev. On WebDev Arena, constraining output format costs a lot. No arena publishes a feature-level analysis of why pages win. Arena's style control shows that length and formatting shift chat votes ([style control](https://arena.ai/blog/style-control/)), but **no WebDev-specific style-control analysis was found.**

## 4. What is known with evidence

### 4.1 Human judges disagree, and how you ask changes agreement

- **DesignPref** ([arXiv 2511.20513](https://arxiv.org/html/2511.20513v1)). 20 professional designers (≥1 year of experience) each rated 600 pairs, about 12,000 comparisons. The pairs were 400 mobile-screen HTML designs from GPT-5 and Gemini-2.5-Pro.
  - Binary agreement: α = 0.248, mean pairwise agreement 0.624.
  - Four-level agreement: α = 0.104.
  - 28.5% of pairs had ≥96% pairwise disagreement.
  - Agreement was highest for forms (about 72%) and lowest for login and media screens (about 54–57%).
  - Disagreement had four themes: (1) information density; (2) light/neutral vs dark/saturated/premium style; (3) decorative imagery vs focused utility; (4) a single primary action vs richer layouts.
- **Wu et al., CHI '26** ([arXiv 2509.16779](https://arxiv.org/abs/2509.16779), DOI 10.1145/3772318.3791567) [full text]. Six HCI researchers judged preference pairs blind, and their choices matched those of 21 designers on only **61.7%** of pairs (695 ratings).
  - Agreement by how the pair was produced: pairs from ranking **49.2%** (chance); pairs from designers' direct revisions **76.1%**; pairs from sketch annotations 63.6%; pairs from comments 57.3%.
  - Fine-tuning on the ranking data *degraded* the model.
- **WebDevJudge.** For experts, the rubric is what produces agreement: 92.0% with rubrics vs 65.0% without (ties counted) ([HTML v3](https://arxiv.org/html/2510.18560v3)).
- **UI-Bench** framed the question as "deliver to a client" on purpose, to keep personal taste out ([arXiv 2508.20410](https://arxiv.org/abs/2508.20410)). It cites expert taste as correlating only moderately with lay appeal, but **reports no agreement statistic of its own**.
- **Comparative judgement in education** reaches rank reliability (scale separation reliability, SSR) of .70 at about 10–14 comparisons per item, and .90 at about 26–37 ([Verhavert et al. 2019](https://research.vu.nl/en/publications/a-meta-analysis-on-the-reliability-of-comparative-judgement/); figures cited secondhand via [Frontiers 2022](https://www.frontiersin.org/articles/10.3389/feduc.2021.785919/pdf)). A 2025 meta-analysis of 101 datasets recommends .80 ([Kinnear et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC12246014)).

### 4.2 What model judges can and cannot do on UI aesthetics

- **Predicting a designer's choice.** Best binary accuracy was about 57–60% for any model (DesignPref Table 1): GPT-5 zero-shot 57.70%; GPT-5 with personalized retrieval-augmented few-shot prompting (8-shot) 58.89%; personalized UIClip 60.16%; pretrained [UIClip](https://arxiv.org/abs/2404.12500v1) 55.07%. That is at or just below the 62.4% human–human ceiling.
- **Functional/visual checklists are a different matter.** Agreement there is high: 90.95% (ArtifactsBench) and 90.54% (FrontendBench). Checklists measure whether required things exist, not whether the page is beautiful.
- **Predicting real A/B-test winners from screenshots** is near chance, with order-consistent accuracy of about 30–35% against 25% chance (WiserUI-Bench, see note 06 §2.F.1(10)).
- **Self-preference.** LLM evaluators favour their own generations, and the strength of the bias tracks their ability to recognise their own output ([Panickssery et al., NeurIPS 2024](https://arxiv.org/abs/2404.13076)). That evidence comes from summarisation. **No UI-specific self-preference measurement was found.** The skill's Claude-judges-Claude setup is therefore an untested risk, not a demonstrated one.
- **Positional bias** persists even when judges are told to ignore order: GPT-4.1 preferred the second position in 15.8% of cases ([WebDevJudge](https://arxiv.org/html/2510.18560v3)).

### 4.3 How generated pages compare with human pages

- **Design2Code.** GPT-4V pages were preferred to the real pages in 64% of cases ([abstract](https://arxiv.org/abs/2403.03163v1)).
- **"Usable but Conventional"** ([arXiv 2605.15124](https://arxiv.org/html/2605.15124), SEMISH 2026). 92 students, almost all in computer science, rated 10 prototypes on UEQ-S, 5 from AI tools and 5 from one human UX researcher.
  - Pragmatic quality was positive; hedonic quality was mostly negative.
  - The best-rated prototype was AI-made (UX Pilot, UEQ-S 0.720), with a human prototype close behind (0.702).
  - Friedman χ² = 47.8, p < .001.
  - **No AI-vs-human group test and no effect sizes are reported.**
- **Hedonic quality is where the shortfall lies.** AI pages are not worse on usability, but they are rated conventional, and UI-Bench's losers are "technically correct but sterile pages without brand voice".
- **A 62-participant study** of human vs raw-AI vs prompt-optimised UIs, with raw-AI task accuracy at 63% vs 100%, is reported only secondhand ([HackerNoon](https://hackernoon.com/where-ai-generated-design-breaks-ux-laws)). **The original could not be found; do not cite its numbers.**

### 4.4 Homogeneity and "slop"

**Measured:**
- LLM design solutions were less diverse than 100 crowd solutions per topic on all five topics (4,000 LLM solutions; [Ma et al. 2405.02345](https://arxiv.org/abs/2405.02345)).
- LLM creative outputs resemble each other more than human outputs do, across models ([Wenger & Kenett 2501.19361](https://arxiv.org/abs/2501.19361); text tasks, no numbers in the abstract).
- 21st.dev observed layout convergence on 3 of 4 briefs.
- Two measurements are summarised in note 07 §2.2:
  - Krebs: 1,590 Show HN pages, 22% with 4+ patterns, an estimated 5–10% false positives ([blog](https://www.adriankrebs.ch/blog/design-slop/)).
  - A Reddit lexicon study: "screams AI" in 6.4% of comments and "all looks the same" in 6.1% ([repo](https://github.com/JCarterJohnson/vibecoded-design-tells)).

**Argued, not measured:**
- "Interrogating Design Homogenization in Web Vibe Coding" ([2603.13036](https://arxiv.org/html/2603.13036v1)) contains **no empirical measurement**; its authors say future work should provide it.
- Mine-Sample-Render ([2610.21185](https://arxiv.org/abs/2610.21185)) reports that sampling a schema mined from real sites raises webpage diversity. **The webpage numbers are not in the abstract.**

### 4.5 Distinctiveness has a cost in first impressions

- Visual complexity and prototypicality affect appeal within 17 ms, and "low prototypicality" sites are judged uglier even when they are simple ([Tuch et al. 2012](https://research.google/pubs/pub38315/); [Google blog](https://research.google/blog/users-love-simple-and-familiar-designs-why-websites-need-to-make-a-great-first-impression/)).
- Typicality and novelty jointly explain 56% of preference in product design (the MAYA principle, "most advanced yet acceptable"), with the balance varying by category ([Hekkert et al. 2003](https://research.vu.nl/en/publications/most-advanced-yet-acceptable-typicality-and-novelty-as-joint-pred/); figures via [summary](https://www.jimdavies.org/summaries/HekkertSneldersVanwieringen2003.html)). Replications are mixed.
- **Implication.** "Less template-like" and "more beautiful" can trade off. The skill's iteration-4 pattern (model judge: less template-like 7/8 but more beautiful 1/8) is what this literature predicts if distinctiveness is pushed past "acceptable". The goal is novelty *within* the genre's prototype, not away from it.

## 5. Interventions that measurably improved generated UI quality

| Intervention | Evidence | Effect size | Judged by | Caveats |
|---|---|---|---|---|
| **Screenshot feedback in the agent loop** (EVID-001) | WebGen-Agent ablation ([2509.22644](https://arxiv.org/html/2509.22644v1)) | Appearance **3.0 → 3.6** (1–5) when screenshot feedback was added to execution-only. Full system: Claude-3.5-Sonnet **3.0 → 3.9** appearance and 26.4 → 51.9% accuracy vs Bolt.diy | GPT-4o | Model-judged; no human appearance study |
| **VLM critic over three refinement cycles** (EVID-002) | Sansford et al. ([2604.05839](https://arxiv.org/abs/2604.05839)), on WebDev Arena prompts | **Up to +17.8%** over 3 cycles. LoRA distillation recovers about 25% of that gain | Automated | Workshop paper; per-round curve not in the abstract |
| **Rubric-targeted repair** (one prioritised fix per round, with a history of past fixes) (EVID-003) | RubSE ([2608.24138](https://arxiv.org/html/2608.24138v1)), 6 VLMs × 3 benchmarks | **+1.20 overall** (0–100) over naive refinement at round 10; +1.90 for frontier models; better on best round in 14/18 settings | VLM judge | Small absolute gains; replication tasks (UI-to-code), not open briefs |
| **Self-critique loops for GUI generation** (EVID-004) | Kolthoff et al. ([2412.11328](https://arxiv.org/html/2412.11328v1)), 101 crowd workers with UI/UX experience, 3,000 annotations | Self-critique (SCGG) was the most effective approach. Gains on Visual Appeal and Complete App, but **p-values only, no effect sizes** | Humans | Token-expensive; most extra-loop comparisons were not significant |
| **Retrieving more examples** (k = 7 vs k = 1) (EVID-005) | Same paper | Significant on all 8 items, e.g., Visual Appeal p = .002 (N = 45) | Humans | k = 1 vs k = 3 mostly not significant |
| **Generating real content instead of placeholders** (EVID-006) | Same paper | Visual Appeal improved for all four approaches (p = .019 to < .001) | Humans | Effect sizes not reported |
| **Expert few-shot and visual prompting for critique** (EVID-007) | UICrit ([2407.08850](https://arxiv.org/abs/2407.08850)) | **+55%** in LLM feedback quality | Design experts | Improves critique, not generation; the metric is not specified in the abstract |
| **Training on designers' sketches and revisions** (EVID-008) | Wu et al. CHI '26 [full text] | A reward model trained on **181 sketch annotations** improved every base model significantly. Qwen3-Coder + sketch reward was **significantly preferred over GPT-5** | 6 blind HCI judges, 405 pairwise comparisons, Bradley-Terry with Wald tests | Not an inference-time technique, but evidence that **localised, grounded critique beats a holistic ranking signal** |
| **Revised frontend-design skill** (each "NEVER" paired with an alternative; concrete typography and colour rules) (EVID-009) | Wetch ([blog](https://www.justinwetch.com/blog/improvingclaudefrontend)) | Won **21/28** decisive comparisons vs the original skill; Wilson CI 57–87% **(derived)** | **Claude Opus 4.5 judging Claude output** | Self-preference risk; author-run; skill vs skill, not vs no skill |
| **Free-form output vs forced JSON output** (EVID-010) | WebDev Arena ([blog](https://arena.ai/blog/webdev-arena)) | **+13 to +89 Arena points** for free-form, for every model | Crowd | Format constraint, not a design constraint |

**Common thread:** the gains come from *rendered, localised, targeted* feedback, real content, and grounded examples. The UI-Evaluator skill already does the first of these. None of these papers shows a gain from a long list of prohibitions.

## 6. Interventions that did not help, or hurt

- **Naive self-refinement degrades** ([RubSE preliminary study](https://arxiv.org/html/2608.24138v1)):
  - GPT-5.4 on UI2Code-Real peaked at +2.15 in round 2, then ended at −0.20.
  - GPT-5.2 on Design2Code scored below its first draft in all 15 rounds (ending at −2.73).
  - At round 10, naive refinement was below direct generation for GPT-5.2 on Design2Code (86.4 → 83.9).
  - Cause: the "visual repair coupling" failure mode, where fixing one region breaks others.
- **Functional GUI-agent testing lowered appearance**, 3.6 → 3.4 ([WebGen-Agent](https://arxiv.org/html/2509.22644v1)). Backtracking and select-best recovered it to 3.8. This is direct evidence that **function-fixing rounds can cost looks unless the loop keeps the best version.**
- **Ranking-based preference data hurt.** Fine-tuning on designers' rankings gave the worst model, with label agreement at chance (Wu et al. CHI '26).
- **More reasoning ≠ more variety** (21st.dev). OpenAI recommends *low* reasoning effort for simple sites, but gives no data ([OpenAI](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4)). ArtifactsBench found the opposite tendency for scores.
- **Agentic, interacting judges** did not beat plain LLM judges on web-app preference (60.55% vs 70.34%; [WebDevJudge](https://arxiv.org/html/2510.18560v3)).
- **Some critique loops are flat.** Most extra self-critique loops and retrieval at k = 1 vs 3 showed no significant effect ([Kolthoff](https://arxiv.org/html/2412.11328v1)).
- **Automated aesthetic proxies** (CLIP, FID, NIMA-style) were judged poorly aligned with expert preference and excluded ([UI-Bench](https://arxiv.org/abs/2508.20410)).

## 7. Claimed without evidence (as of this survey)

| Claim | Source | Status |
|---|---|---|
| The frontend-design skill "dramatically improves" output; extreme weight and size contrast helps | [Anthropic blog](https://claude.com/blog/improving-frontend-design-through-skills) | Before/after examples only; no raters, no counts |
| Low reasoning effort, mood boards, two typefaces, one accent, a fixed narrative order, and Playwright verification produce better pages | [OpenAI GPT-5.4 blog](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4) | No measurement |
| Grounding in a design system or component library improves generated UI | Vendor blogs ([MUI](https://recipes.mui.com/blog/ai-design-system-trends), [Telefónica](https://www.telefonica.com/en/communication-room/reports/generative-ai-applied-design-systems/), [Figma](https://www.figma.com/resource-library/llm-context-design/)) | **No controlled study found.** Its plausible benefit is consistency, not beauty |
| Multi-agent designer + critic generation beats a single agent | Frontend Diffusion ([2502.03788](https://arxiv.org/html/2502.03788v2)), n = 13 user study | No controlled comparison. CritiqueCrew ([2602.01796](https://arxiv.org/abs/2602.01796), N = 48) shows multi-perspective *critique* helps designers; its secondary-source numbers are [unverified] |
| Lists of tells (impeccable, Hallmark, taste-skill, gstack) prevent slop | note 07 §2.2 | Detector precision is measured in one case (Krebs, 5–10% false positives). **No study shows that avoiding tells raises human preference** |
| Vibe coding homogenises design | [2603.13036](https://arxiv.org/html/2603.13036v1) | Argument only |
| Design Arena reveals what makes designs win | — | No published analysis |
| Raw AI UIs have 63% task accuracy | HackerNoon secondhand | Original not found |

## 8. Implications for UI-Evaluator's own results

- **The iteration-4 beauty result is a signal, not yet an effect.** The skill won 2 of 8 (one judge, one order, briefs repeated across runs). That is p = 0.29 against no difference, with a 95% CI of 7–59% **(derived)**. The human and the model agreed on beauty in 7 of 8 pairs, which makes the direction more credible but does not add independent judges.
- **The literature suggests three likely causes.** These are hypotheses to test, not conclusions.
  1. **Atypicality penalty** (§4.5). The skill pushes away from the genre prototype and pays for it at first glance.
  2. **Richness.** Baselines had more features, more sections and warmer palettes. UI-Bench winners had "multi-section narratives" and curated imagery. ArtifactsBench scores rise with output length. Richness and length should be *measured as covariates* (Arena-style control, EVID-018), not left to confound beauty.
  3. **Function-first fix rounds lower appearance unless the best version is kept** (WebGen-Agent; RubSE).
- **The skill's verifiable wins are real and consistent with the literature.** It produces no fabricated contact details, honest content, WCAG passes and fewer tells. But no study shows that these move blind beauty votes. Report them as a separate axis.

## 9. Recommended measurement for the skill's benchmark

### 9.1 Protocol

1. **The question and its framing** (EVID-011).
   - Use the primary question UI-Bench uses: "Which would you deliver to the client?", forced choice.
   - Ask "more beautiful" and "less template-like" as secondary questions, with the client frame kept for all three.
   - Allow an explicit "no preference" only on the secondary questions. Arena data show ties are common: 26%, many "both bad".
2. **Stimuli** (EVID-012).
   - Show the full page at 1280 px and 375 px. UI-Bench required full-page viewing before a vote.
   - Load web fonts; strip comments and identifying metadata.
   - Randomise left/right per judgement.
   - Give model judges both orders, and count only consistent verdicts.
3. **Judges** (EVID-013).
   - Use ≥3 humans per pair: ideally 2 designers and 1 lay target user, because expert taste only moderately tracks lay appeal.
   - None of them should have seen a previous key.
   - Have each judge do ≤30 pairs per session, following UI-Bench's split sessions.
4. **Rubric** (EVID-014). Give judges a short shared rubric. Without one, expert agreement drops from 92% to 65% ([WebDevJudge](https://arxiv.org/html/2510.18560v3)). Use the client-delivery frame plus 4–5 named aspects: hierarchy, type, colour, finish/detail, fit to brief.
5. **Model judges for screening only** (EVID-015).
   - Use a cross-family panel (at least one non-Claude model), both orders.
   - Report agreement with humans each round.
   - Expect a ceiling of about 60–70% on taste; above that on checklists.
6. **Pre-register** the primary endpoint, the analysis and the stopping rule before unblinding (EVID-016).

### 9.2 Analysis

- **Primary endpoint** (EVID-017): the share of judgements preferring the skill's page.
  - Fit a mixed-effects logistic model, `prefer_skill ~ 1 + (1|brief) + (1|judge)`, or Bradley-Terry with the same random effects.
  - Use a **cluster bootstrap over briefs** for the CI. Report per-brief results too.
- **Covariates (style control)** (EVID-018). Following [Arena's style control](https://arena.ai/blog/style-control/), add the differences between the two pages in:
  - page height and number of sections
  - number of interactive features
  - imagery present
  - palette warmth/lightness
  - a prototypicality score, i.e., similarity to genre exemplars

  Then report raw and adjusted preference. This separates "the skill makes worse-looking pages" from "the skill makes shorter, sparser pages".
- **Reliability** (EVID-019).
  - Report Krippendorff's α among judges, and compare it with DesignPref's 0.25.
  - If α < 0.2, the judges are disagreeing about taste, and a "win" is mostly judge composition.
  - For ranking many variants, use comparative judgement with ≥10–14 comparisons per page (SSR ≥ .70) and aim for SSR ≥ .80.
- **Diversity** (EVID-020). Keep the DOM macrostructure Jaccard. Add an image-embedding diversity score (Vendi Score, as in [MSR](https://arxiv.org/abs/2610.21185)) across briefs, per arm.

### 9.3 How many pairs (derived)

**Independent judgements, two-sided exact binomial, α = .05:**

| True preference | n for 80% power | n for 90% power | 95% CI half-width at that n |
|---|---|---|---|
| 60% | 199 | 263 | ±6.8% |
| 65% | 90 | 114 | ±9.9% |
| **70%** | **49** | **65** | ±12.8% |
| 75% | 30 | 42 | ±15.5% |
| 80% | 20 | 28 | ±17.5% |

**Judgements are not independent.** They cluster by brief and by judge. With m judgements per brief and an intraclass correlation (ICC) ρ, multiply n by 1 + (m − 1)ρ:

- for 70%, ρ = 0.2: 69 judgements at m = 3, 89 at m = 5
- for 70%, ρ = 0.3: 79 judgements at m = 3, 108 at m = 5

**Simulation** with a true 70% preference, brief-level logit SD 0.5, run-level SD 0.5, and a test on brief means (power):

| Briefs × runs per arm × judges | Judgements | Power |
|---|---|---|
| 4 × 3 × 1 (close to the current design) | 12 | **0.23** |
| 10 × 3 × 1 | 30 | 0.44 |
| 10 × 2 × 3 | 60 | 0.62 |
| **10 × 3 × 3** | **90** | **0.75** |
| **12 × 3 × 3** | **108** | **0.85** |
| 16 × 2 × 3 | 96 | 0.86 |

**Recommendation** (EVID-021):
- Use **12 briefs × 3 runs per arm × 3 human judges**, about 108 judgements, about 36 pairs each seen by 3 people, to detect a 70% preference.
- Detecting a 60% preference, which is plausible given designer disagreement, needs about 200–260 effective judgements.
- **Breadth of briefs buys more power than repeating runs.**
- With 8 judgements, as now, only an 8/8 split is significant at α = .05 (two-sided p = .070 at 7/8, .008 at 8/8; **derived**). So the current design can only detect very large effects.

### 9.4 What to report every round (EVID-022)

- n per brief, run, judge and order
- the judges' expertise and prior exposure
- agreement (α) and model–human agreement
- raw and style-controlled preference with cluster-bootstrap CIs
- the separate verifiable-quality axis: tells, WCAG, honesty
- cost (tokens, time)
- diversity across briefs

## 10. Sources not found or unverifiable

- No WebDev-specific feature analysis of votes.
- No Design Arena methodology paper.
- No controlled study of design-system grounding or of multi-agent generation versus a single agent.
- No UI-specific self-preference study.
- The original 62-participant AI-UI study could not be found.
- No full-paper numbers for Mine-Sample-Render, WebViSE, FigmaEval, ReLook or Vision-Guided Refinement beyond their abstracts.

## 11. Conflicts and proposed resolutions

| # | Conflict | Positions | Proposed resolution for UI-Evaluator |
|---|---|---|---|
| C1 | **Distinctiveness vs first-impression beauty** | Anti-slop sources push away from category defaults; Tuch 2012 and Hekkert 2003 find low prototypicality lowers appeal; the model judge rewards "less generic" (7/8) while the person rewards beauty (2/8 for the skill) | Aim for novelty *within* the genre's prototype (§4.5); measure prototypicality as a covariate (EVID-018). |
| C2 | **Reasoning effort** | OpenAI recommends low reasoning effort for simple sites, without data; ArtifactsBench finds longer inference and longer outputs score higher; 21st.dev finds more reasoning gives longer code, not more variety | No default either way; record effort and output length as covariates (EVID-018). |
| C3 | **Who judges** | Model judges agree with checklists ~90% but with designers' taste only ~57–60% (DesignPref) or ~70% (WebDevJudge); agentic judges do worse than plain ones | Model judges screen only; humans decide the primary endpoint (EVID-013, EVID-015). |
| C4 | **Refinement rounds** | Screenshot and critic loops help (EVID-001, EVID-002); naive self-refinement and function-first rounds lower appearance | Use targeted, one-fix-per-round repair with a history, and always keep the best version (EVID-003). |

## 12. Adopt list

| ID | Practice | Category | Verify | Sources | Licence |
|---|---|---|---|---|---|
| EVID-001 | The build loop feeds rendered screenshots back to the agent as feedback, not only execution results. | workflow | The loop log shows a screenshot-based critique in each round | https://arxiv.org/html/2509.22644v1 | ideas only |
| EVID-002 | A VLM critic reviews the rendered page for up to three refinement cycles. | workflow | The loop log shows at most three critic cycles, each with findings and the changes made | https://arxiv.org/abs/2604.05839 | ideas only |
| EVID-003 | Each repair round targets one prioritised rubric item, carries a history of earlier fixes, and the best-scoring version so far is kept rather than the last one. | workflow | The loop log records one target per round, the fix history and which version was kept | https://arxiv.org/html/2608.24138v1 ; https://arxiv.org/html/2509.22644v1 | ideas only |
| EVID-004 | Generation includes a self-critique step on the rendered GUI, bounded to avoid token cost without gain. | workflow | The loop log shows the self-critique step and its round limit | https://arxiv.org/html/2412.11328v1 | ideas only |
| EVID-005 | Generation retrieves several grounded examples (k around 7, not 1) as references. | workflow | The run record lists the retrieved examples and their count | https://arxiv.org/html/2412.11328v1 | ideas only |
| EVID-006 | Pages are generated with real content, never placeholder text. | gate | Static scan for lorem ipsum and placeholder strings | https://arxiv.org/html/2412.11328v1 | ideas only |
| EVID-007 | LLM critique is prompted with expert few-shot exemplar critiques and visual prompting (annotated regions). | workflow | The critic prompt holds exemplars and region annotations | https://arxiv.org/abs/2407.08850 | ideas only |
| EVID-008 | Critique is localised and grounded in specific regions, the way sketch annotations are, not a holistic ranking of whole pages. | workflow | Every critic finding names an element or region | https://arxiv.org/abs/2509.16779 | ideas only |
| EVID-009 | Every prohibition in the build guidance is paired with a concrete alternative, and typography and colour rules state numbers. | knowledge | Lint over the guidance files: no "never" rule without an alternative | https://www.justinwetch.com/blog/improvingclaudefrontend | ideas only |
| EVID-010 | Page generation is not forced into a structured output format such as JSON. | workflow | Review of the build prompt and output contract | https://arena.ai/blog/webdev-arena | ideas only |
| EVID-011 | The benchmark's primary question is "Which would you deliver to the client?" as a forced choice, with "more beautiful" and "less template-like" as secondary questions under the same frame, and "no preference" allowed only on the secondary questions. | benchmark | The judging form shows the three questions and the tie option only on the secondaries | https://arxiv.org/abs/2508.20410 ; https://arena.ai/blog/webdev-arena | ideas only |
| EVID-012 | Judges see the full page at 1280 px and 375 px with web fonts loaded, comments and identifying metadata stripped, and left/right randomised per judgement, and model judges see both orders with only consistent verdicts counted. | benchmark | The stimulus build script and the judgement log show each condition | https://arxiv.org/abs/2508.20410 | ideas only |
| EVID-013 | Each pair is judged by at least three humans (ideally two designers and one lay target user) who have not seen a previous key, each doing at most 30 pairs per session. | benchmark | The judge roster and session log | https://arxiv.org/abs/2508.20410 | ideas only |
| EVID-014 | Judges get a short shared rubric: the client-delivery frame plus 4–5 named aspects (hierarchy, type, colour, finish and detail, fit to brief). | benchmark | The rubric file is attached to every judging session | https://arxiv.org/html/2510.18560v3 | ideas only |
| EVID-015 | Model judges are used for screening only, as a cross-family panel with at least one non-Claude model, in both orders, with their agreement with humans reported every round. | benchmark | The round report includes model–human agreement and the panel's model families | https://arxiv.org/html/2511.20513v1 ; https://arxiv.org/html/2510.18560v3 ; https://arxiv.org/abs/2404.13076 | ideas only |
| EVID-016 | The primary endpoint, analysis and stopping rule are pre-registered before unblinding. | benchmark | A dated pre-registration file exists before the key is opened | https://arxiv.org/abs/2508.20410 | ideas only |
| EVID-017 | The primary endpoint is the share of judgements preferring the skill's page, fitted with a mixed-effects logistic or Bradley-Terry model with random intercepts for brief and judge, with a cluster-bootstrap CI over briefs and per-brief results. | benchmark | The analysis script and report show the model, the bootstrap and per-brief results | https://arena.ai/blog/style-control/ | ideas only |
| EVID-018 | Preference is reported raw and adjusted for differences in page height, section count, interactive features, imagery, palette warmth and lightness, and a prototypicality score. | benchmark | The report shows both raw and style-controlled preference with the covariates listed | https://arena.ai/blog/style-control/ ; https://research.google/pubs/pub38315/ | ideas only |
| EVID-019 | Krippendorff's α among judges is reported against DesignPref's 0.25, a "win" with α below 0.2 is treated as judge composition, and ranking many variants uses comparative judgement with at least 10–14 comparisons per page (SSR ≥ .70, aiming for ≥ .80). | benchmark | The report shows α and, for rankings, SSR | https://arxiv.org/html/2511.20513v1 ; https://research.vu.nl/en/publications/a-meta-analysis-on-the-reliability-of-comparative-judgement/ ; https://pmc.ncbi.nlm.nih.gov/articles/PMC12246014 | ideas only |
| EVID-020 | Diversity across briefs is reported per arm as DOM macrostructure Jaccard plus an image-embedding Vendi Score. | benchmark | The report includes both diversity numbers per arm | https://arxiv.org/abs/2610.21185 | ideas only |
| EVID-021 | A benchmark meant to detect a 70% preference uses about 12 briefs × 3 runs per arm × 3 human judges (about 108 judgements), with the brief count committed before the run and breadth of briefs preferred over repeated runs. | benchmark | The pre-registration states the design; the simulated power is ≥ 0.8 | `docs/research/15-generated-ui-evidence.md` §9.3 (derived) | n/a |
| EVID-022 | Every round reports n per brief, run, judge and order, judge expertise and prior exposure, α and model–human agreement, raw and style-controlled preference with cluster-bootstrap CIs, a separate verifiable-quality axis (tells, WCAG, honesty), cost in tokens and time, and diversity across briefs. | benchmark | A report template check: every field is present | `docs/research/15-generated-ui-evidence.md` §9.4 | n/a |
