<a name="readme-top"></a>

**English** · [简体中文](README.zh-CN.md)

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-en-dark.png">
  <img src="docs/assets/banner-en.png" width="880" alt="UI-Studio. The whole UI and UX process for coding agents, with checks you can verify: WCAG 2.2 AA, honest content, no generic AI look. A card lists the eight gates: G0 evidence, G1 function, G2 accessibility, G3 craft floor and G4 no AI tells make level L1; G5 usability and G6 design panel add L2; G7 real users gives L4.">
</picture>

### The whole UI and UX process for coding agents, from research and design to build, audit and fix, with checks you can verify.

[![Checks](https://img.shields.io/github/actions/workflow/status/Horace-Maxwell/UI-Studio/checks.yml?branch=main&style=for-the-badge&label=checks)](https://github.com/Horace-Maxwell/UI-Studio/actions/workflows/checks.yml)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-191714?style=for-the-badge)](LICENSE)
[![Node.js 20 or newer](https://img.shields.io/badge/node-%E2%89%A5%2020-191714?style=for-the-badge&logo=nodedotjs&logoColor=white)](package.json)
[![Agent skill for Claude Code, Codex and other clients](https://img.shields.io/badge/agent%20skill-Claude%20Code%20%C2%B7%20Codex-C2341B?style=for-the-badge)](#install)

[![Latest release](https://img.shields.io/github/v/release/Horace-Maxwell/UI-Studio?style=flat-square&label=release&color=191714)](https://github.com/Horace-Maxwell/UI-Studio/releases/latest)
[![Checks WCAG 2.2 AA](https://img.shields.io/badge/checks-WCAG%202.2%20AA-C2341B?style=flat-square)](docs/framework/QUALITY-BAR.md)
[![Offline demo, no account](https://img.shields.io/badge/demo-offline%20%C2%B7%20no%20account-191714?style=flat-square)](#try-it-in-one-line)
[![Live demo site](https://img.shields.io/badge/live%20demo-GitHub%20Pages-191714?style=flat-square)](https://horace-maxwell.github.io/UI-Studio/)

**[Quick start](#quick-start)** · **[Live demo](https://horace-maxwell.github.io/UI-Studio/)** · **[Try it in one line](#try-it-in-one-line)** · [How it works](#how-it-works) · [Measured results](#measured-results) · [Questions](#questions) · [Documentation](docs/README.md)

</div>

**In Claude Code:** `claude plugin install ui-studio --marketplace Horace-Maxwell/UI-Studio` · **Codex, Cursor, Gemini CLI and other [Agent Skills](https://agentskills.io) clients:** `npx skills add Horace-Maxwell/UI-Studio` · **Try it offline:** `npx github:Horace-Maxwell/UI-Studio demo`

---

Ask a coding agent for a web page and you get one in minutes. Too often it is the same page: a tracked-caps label over the headline, half the headline in the accent colour, a row of icon cards, and an address nobody checked.

**UI-Studio** is an Agent Skill and Claude Code plugin that gives the agent a method instead of taste alone. It starts from the product, not from defaults. It checks the rendered page in a real browser. Critics who never saw the builder's reasoning judge the design. It fixes one verified problem at a time, and its report claims no more than the evidence shows. It covers the whole process, from research and design to build, audit and fix, with ten curated looks, 16 component-library themes, 89 design laws and 21 design systems to draw on.

## Quick start

In a Claude Code session:

```
/plugin marketplace add Horace-Maxwell/UI-Studio
/plugin install ui-studio@ui-studio
```

or, from a terminal, `claude plugin install ui-studio --marketplace Horace-Maxwell/UI-Studio`.

Then ask as you normally would: "Review this checkout page for usability and accessibility before we ship", or "Build a sign-up page for our evening classes; here is what it needs to do". The first time it needs a browser, the skill asks before it downloads Playwright's Chromium (about 110 MB). The review request starts a standard audit, which took about an hour in the benchmark; ask for a quick look if you want less. For other agents, see [Install](#install).

## Try it in one line

```bash
npx github:Horace-Maxwell/UI-Studio demo
```

Offline, with no account and no browser download (`--lang zh` for Chinese). It runs the skill's static checks on the repair café page below, which a coding agent built without the skill, and prints each finding with its rule ID and location. It then lists what the browser audit adds on the same page, read from a stored run and labelled as such. The [live demo](https://horace-maxwell.github.io/UI-Studio/) shows the same output, the page itself and the findings in a table, and is built from the code on every push to the main branch. npx downloads the repository once, about 6 MB.

<div align="right"><a href="#readme-top">⬆ back to top</a></div>

## Before and after

Same prompt, same model: one page built without the skill, one with it. Under each page are the numbers from the `uie` audit of the shipped files.

<img src="docs/assets/before-after-cafe-en.png" width="880" alt="Two repair café pages at 1280 pixels. Left, built without the skill: a cream page with a small capitals label, the two-tone headline Don't bin it. Bring it., a luggage-tag date card and four icon cards; its audit found 4 hard AI tells, 2 failed WCAG criteria and 10 failed craft criteria, and it passed 1 of 6 checks on the page and the reply. Right, built with UI-Studio: a deep blue page with a centred headline, a repair tag listing date, time, place and cost, and a booking form; 0 hard AI tells, 0 failed WCAG criteria, 1 failed craft criterion, 5 of 6 checks passed.">

<img src="docs/assets/before-after-calligraphy-en.png" width="880" alt="Two Chinese sign-up pages for a calligraphy class for older learners at 375 pixels. Left, built without the skill: a red seal, a brush-style title and rounded white cards; 1 hard AI tell, 1 failed WCAG criterion, 5 failed craft criteria, 6 of 10 checks passed. Right, built with UI-Studio: a seal, the timetable set in a regular-script face on paper, and class choices with a sample character; 0, 0 and 0, with 10 of 10 checks passed.">

> [!NOTE]
> These two pairs were picked because the project owner, judging blind, preferred the skill's page in both. They are not typical. Across the four benchmark rounds, the page built without the skill was more often judged the more beautiful one. What the skill changes reliably is the numbers: no hard AI tells, the accessibility floor, honest content and the brief met. See [Measured results](#measured-results).

## Findings you can check

Every finding carries a rule ID, a location and its evidence. The boxes below are the detectors' own bounding boxes on the repair café page built without the skill.

<img src="docs/assets/audit-annotated-en.png" width="880" alt="The repair café page built without the skill, with five numbered red boxes. 1, SLP-05, hard tell: an eyebrow label above the hero headline. 2, SLP-25, soft tell: an accent-coloured run inside the headline. 3, TYP-03, craft floor: line height 0.91 on the wrapping date. 4, SLP-06, hard tell: a row of four look-alike icon cards. 5, SLP-13, hard tell: an example.org address shown as real.">

## How it works

<img src="docs/assets/workflow-en.png" width="880" alt="The workflow from brief to report: setup, direct, build, audit, fix, verify, report. Audit and verify are independent checks. A dashed loop runs from audit to study, a test with real people, then to ingest, where their notes and answers become findings, and back to fix.">

- **One front door for the whole process.** The [ui-studio](skills/ui-studio/SKILL.md) skill takes any UI or UX request, from user research to hand-over, finds the stage and sends it to the engine for it: ui-build builds, ui-evaluator audits, studies, ingests feedback and fixes. It carries the shared knowledge as searchable data: `uie laws` (89 design laws, principles and heuristics, from Fitts and Hick to Gestalt, Norman, Nielsen and Rams, each with an evidence grade, what to do and how to check) and `uie systems` (21 design systems: Apple, Material 3, Fluent 2, Carbon, Spectrum 2, Primer, SLDS 2, Polaris, Atlassian, Geist, GOV.UK, USWDS, NHS, AgDS, Radix, Ant Design, TDesign, Arco, Semi, HarmonyOS, WeChat, with principles, published tokens, conventions, sources and the closest look and kit). It says when to bring in Claude Design, Figma and other design tools, and `uie look --from <DESIGN.md> --kit <kit>` turns any DESIGN.md into a component library's theme.
- **Build from a look and the product's facts.** The build skill ([ui-build](skills/ui-build/SKILL.md)) writes down what the brief says and what it leaves out, chooses one of ten curated looks for the subject, writes the real content, looks at screenshots and fixes the biggest visible gap in at most three rounds, then fixes the accessibility and honesty floor. `DESIGN.md` (Google's design.md format) records the look and why it fits. It starts from one of seven working templates (landing, booking, sign-up, dashboard, price list, article, plans), applies the design laws (Fitts, Hick, Gestalt, working memory, peak–end and more) as page actions, and for a product with several screens runs the full process from discovery and sitemap to prototype, validation and hand-over. On a component library the look comes along: `uie look <look> --kit <kit>` writes it as the theme of shadcn/ui, Tailwind, daisyUI, Pico, Bootstrap, MUI, Mantine, Ant Design, Ant Design Mobile, TDesign, Arco, Semi, Element Plus, Vant, Nuxt UI or Naive UI (`uie kits preview` shows looks side by side on them), and `uie kits` searches 1,288 UI resources (libraries, effects, charts, tables, editors, calendars, templates, icons, design systems), 548 shadcn registries, 83 named effects and 11 style recipes, each marked with the tells it tends to trip.
- **Audit like a usability lab.** Deterministic browser checks run first: axe, keyboard, contrast on the composited background, layout, motion, target sizes and AI tells. Then isolated evaluators take over: three or more heuristic evaluators, cognitive walkthroughs per persona and journey, a design panel and an accessibility auditor. A verifier re-checks every candidate finding against the rendered page, and at least three raters rate its severity blind.
- **Bring in real people.** Usability-test notes, survey answers, tickets and reviews are imported, scrubbed of personal data, grouped into themes with counts and linked to findings. Statistics such as SUS, SEQ, adjusted-Wald intervals and Krippendorff's α are computed by script, never by hand.
- **Fix one thing at a time.** Each fix is re-tested and committed on its own, and a reviewer who did not make it confirms it. Loops have budgets and a risk stop.
- **Report honestly.** Reports are generated from the run's files. A language lint blocks "users struggle…" without observed evidence, causal claims without an experiment, and any claim of completeness or WCAG conformance.

## What "100%" means here

No process can prove beauty. UI-Studio turns the aim into the strongest claims that can be checked, and refuses to claim more. A run reports the highest level it has shown:

| Level | Name | What has been shown |
|---|---|---|
| L1 | Machine-verified | every deterministic check passes: evidence integrity, functional integrity, automatable WCAG 2.2 AA, the measurable craft floor, zero unaccepted AI tells |
| L2 | Panel-reviewed | L1, plus isolated evaluators and a design panel found no open severe problem and judged the design specific to this product and appealing to its audience |
| L3 | Human-confirmed | L2, plus a person confirmed the needs-human WCAG checks, the severe findings and the design verdict |
| L4 | User-validated | L3, plus formative tests with real users met the task criteria, with every severe observed problem fixed and re-tested |

Each criterion is `pass`, `fail`, `not_run`, `not_applicable`, `degraded` or `waived`. `not_run` never counts as a pass.

<details>
<summary><b>The eight gates</b></summary>

| Gate | What it checks | Counts toward |
|---|---|---|
| G0 Evidence integrity | complete run manifest, a passing tool smoke test, valid captures, a resolvable anchor for every finding, wording within the evidence | L1 |
| G1 Functional integrity | every route loads, no console errors, critical journeys complete, no overflow or clipped text at any width, layout shift ≤ 0.1 | L1 |
| G2 Accessibility | WCAG 2.2 AA: axe, keyboard, visible and unobscured focus, dialogs, reflow at 320 px, target size, contrast, forms, language | L1 for the automatable parts, L2 for all |
| G3 Craft floor | type size, line height and measure, colour and spacing tokens, radii, depth, motion and reduced motion, component states, copy | L1 |
| G4 Deliberateness | `PRODUCT.md` and `DESIGN.md`, a recorded look or direction, no invented proof, placeholder identities or fake liveness, fewer than four AI tells on any page | L1 |
| G5 Analytical usability | isolated heuristic evaluators and walkthroughs, merged, verified and rated blind; no open P0, a decision for every P1 | L2 |
| G6 Design panel | at least three isolated critics judge specificity, brand fit and appeal; scores are reported but never pass a page | L2 |
| G7 Empirical validation | moderated rounds of about five people, critical tasks completed unassisted by at least 80%, observed problems fixed and re-tested | L4 |

Every criterion has an ID, a threshold, a way to verify it and a source in [QUALITY-BAR.md](docs/framework/QUALITY-BAR.md).

</details>

## Architecture

```mermaid
flowchart LR
  ask["Your request"] --> router["SKILL.md<br/>routes the request"]
  router --> wf["Workflows<br/>setup · direct · build · audit<br/>fix · verify · report · study · ingest"]
  wf -. read .-> know["Knowledge<br/>rules, reference-grade,<br/>methods, role instructions"]
  wf --> cli["uie CLI"]
  cli --> checks["Browser checks<br/>(Playwright + axe)"]
  cli --> packets["Packets"] --> roles["Isolated roles<br/>9 subagents"]
  checks --> findings["Findings<br/>merge → verify → rate blind"]
  roles --> findings
  findings --> gates["Gates G0–G7<br/>level L1–L4"] --> report["Report<br/>+ language lint"]
  cli <--> ws[(".ui-evaluator/<br/>PRODUCT.md · DESIGN.md")]
```

| Part | What it does | Where it lives |
|---|---|---|
| Router | reads the request, picks the workflows, the depth and what the input allows | [`SKILL.md`](skills/ui-evaluator/SKILL.md) |
| Workflows | step-by-step procedures, each with preconditions, outputs, checkpoints and exit criteria | `skills/ui-evaluator/references/workflows/` |
| Knowledge | the rules behind every criterion (type, colour, layout, motion, components, copy, accessibility, AI tells, CJK, data), how reference teams compose a page and platform profiles | `skills/ui-evaluator/references/knowledge/` |
| Methods and roles | heuristic evaluation, walkthroughs, verification, blind rating, fix loop; the instructions for each isolated role | `references/methods/`, `references/evaluators/`, generated into `agents/` |
| `uie` CLI | everything deterministic: browser checks, lint, packets for isolated roles, the findings lifecycle, gates, reports, statistics. Node, no runtime dependencies besides Playwright | `skills/ui-evaluator/scripts/` |
| Build skill | the build procedure, ten looks with fonts and tokens, the design laws, the full design process, seven working templates, modules for forms, tools, Chinese pages, craft and kits, the starting stylesheet, the UI-elements catalogue | `skills/ui-build/` |
| Schemas and rules | JSON Schemas for every file the skill writes; `rules.json`, built from the quality bar | `skills/ui-evaluator/assets/` |
| Claude Code plugin | ten slash commands, nine isolated subagents, the optional lint hook | `commands/`, `agents/`, `hooks/`, `.claude-plugin/` |
| Your project's workspace | `PRODUCT.md` and `DESIGN.md` at the root; runs (captures, tool hits, evaluator outputs, merged findings, verdicts, ratings, gates, report) and the findings register in `.ui-evaluator/` | your project |
| Specification | the framework, the quality bar with every criterion, decisions, the evaluation plan | `docs/framework/` |
| Evaluation | fixtures with ground truth, prompts and assertions, the bench harness, every recorded round | `evals/`, `tools/bench/` |

Isolation is the point of the design: each role gets a packet with only what it may see (a black-box evaluator never sees the source; a rater never sees who found a problem), writes one schema-checked file, and the CLI merges, verifies and rates those files. The full architecture, data model and module map are in [ARCHITECTURE.md](docs/framework/ARCHITECTURE.md).

## Install

**Claude Code (plugin, recommended).** The two commands in [Quick start](#quick-start), or `claude plugin install ui-studio --marketplace Horace-Maxwell/UI-Studio` in a terminal, add the three skills, ten slash commands, nine isolated subagents and an optional lint hook.

**Any Agent Skills client** (Claude Code, Codex, Cursor, Gemini CLI and others): copy or link `skills/ui-evaluator/` into the client's skills folder, or use the skills installer:

```bash
npx skills add Horace-Maxwell/UI-Studio
```

**Requirements.** Node.js 20 or newer. The core CLI has no dependencies. Browser checks use Playwright with Chromium, about 110 MB, installed into a cache outside your project; the skill asks first and runs `uie doctor --install` only with your agreement. Without a browser it still works from source code and screenshots, and says which checks it could not run.

## Use

Talk to your agent as usual. The skill picks the workflows from what you ask:

| You ask to… | It runs |
|---|---|
| build, design or redesign a page or screen | setup → direct → build → audit → fix → verify → report (setup and direct only when context or a direction is missing) |
| review, audit or critique one | audit → report, then offers to fix |
| act on feedback, test notes, survey data or tickets | ingest, then offers to fix |
| plan a usability test, survey or A/B test | study |
| fix specific problems | fix → verify |
| know whether it is ready to ship | verify → report |

Audits come at three depths: quick (reaches at most L1), standard (the default, L2) and rigorous (L3). The skill states the depth and its cost before it starts. In Claude Code you can also call a workflow directly:

| Command | Workflow |
|---|---|
| `/ui-studio:studio` | the front door: any UI or UX job, routed to the right stage |
| `/ui-studio:setup` | product context, tooling, `PRODUCT.md`, journeys, scope |
| `/ui-studio:direct` | optional: several directions for an owner who wants to choose, before building |
| `/ui-studio:build` | the ui-build skill: facts, a curated look, real content, screenshot polish, then the accessibility and honesty floor |
| `/ui-studio:audit` | evidence, deterministic checks, isolated evaluators, verification, blind rating, gates, report |
| `/ui-studio:study` | plan a usability test, survey or experiment |
| `/ui-studio:ingest` | user feedback and study results into themes, linked findings and re-rated severity |
| `/ui-studio:fix` | one verified fix at a time from the prioritised queue |
| `/ui-studio:verify` | run diff, fix review, regression check, gates |
| `/ui-studio:report` | the honest report and the stakeholder agree/disagree sheet |

<details>
<summary><b>The <code>uie</code> command line</b></summary>

The agent runs the bundled CLI (`node skills/ui-evaluator/scripts/uie.mjs`, called `uie` below). You can run it too:

| Command | What it does |
|---|---|
| `uie doctor [--install]` | check Node, the browser runtime and the smoke test |
| `uie init` · `uie detect` | scaffold `.ui-evaluator/`; scan the project's stack, tokens and routes |
| `uie capture` · `uie audit` · `uie probe` · `uie journey` | screenshots and ARIA snapshots; deterministic page checks; scripted interactions; journey replay |
| `uie lint` | static source scan for tells, motion, token drift and accessibility source rules |
| `uie packet` | build the input packet for each isolated role |
| `uie findings …` | validate, merge, verify, rate, promote, queue, link and close findings |
| `uie gates` · `uie report` | criterion and gate states and the assurance level; the report with its language lint |
| `uie tokens check\|extract` | check `DESIGN.md` values; draft an as-built `DESIGN.md` from shipped source |
| `uie look` · `uie kits` · `uie shoot` | write a look into the project, with its own accent, ground hue or larger type, also as a component library's theme (`--kit`); search the UI-elements catalogue; screenshots of one page at a few widths |
| `uie roll` · `uie ledger` | seeded direction deal; the variety ledger |
| `uie feedback import\|stats\|set\|themes\|selftest` | import and scrub feedback; counts; themes |
| `uie study …` | outcomes, CIs, SUS, SEQ, UMUX-Lite, TLX, sample sizes, A/B sizing, SRM, RITE, Krippendorff's α |

Run `uie <command> --help` for options. Everything the CLI writes lives in `.ui-evaluator/` in your project. Screenshots, packets and raw feedback are git-ignored by default.

</details>

## Ask for a look

The build skill chooses a look for your subject on its own, or uses the one you name. There are ten, each with open-licence fonts for English and Chinese, a token file and a ready `DESIGN.md` whose colours already meet WCAG AA:

| Look | Fits | Say something like |
|---|---|---|
| `warm-craft` | bakeries, workshops, makers, neighbourhood services | "warm and handmade", "温暖手作感" |
| `editorial` | portfolios, studios, galleries, cultural events | "like a magazine", "杂志感" |
| `bold-community` | clubs, sports teams, festivals, youth programmes | "bold and fun", "活泼一点" |
| `ink-heritage` | heritage crafts, tea houses, family businesses with history; larger text for older visitors | "traditional Chinese", "有老字号的感觉" |
| `nature-calm` | small hotels, retreats, gardens, wellbeing | "calm and natural", "自然安静" |
| `modern-bright` | modern small brands, studios, services, launches | "clean and modern", "现代简洁" |
| `product-clean` | a product with one strong thing to show | "like Apple's site", "苹果官网那种" |
| `friendly-material` | apps and services with many actions | "Google / Material style" |
| `civic-plain` | public services and forms people must get right | "plain like GOV.UK", "像政府服务网站那样朴素" |
| `product-dark` | developer tools | "dark like Linear" |

Two products in the same look need not look alike: `uie look <id> --accent <colour>` rebuilds the look around the owner's colour and keeps every pair accessible. A look borrows a way of composing, never a company's identity: no logos, product names, product photography, device frames or fonts the product cannot license. Your product's own subject supplies the imagery and the words. The catalogue and how each look is made specific: [looks/README.md](skills/ui-build/looks/README.md).

## How it avoids the AI look

The generic look comes from defaults that nobody decided. The skill makes decisions visible and checkable:

1. **Context first.** Each surface has one job and one mode (persuade, operate, read, experience) in `PRODUCT.md`. A brand is described as three to five "X, not Y" attributes.
2. **A look made specific by the subject.** The build starts from a curated look and makes it this product's with the subject's own object, words and real information. Familiar, finished pages beat unfamiliar ones at first sight; the specifics make them nobody else's.
3. **Tells are named and counted.** A catalogue of AI tells (gradient text, tracked-caps eyebrows on every section, three equal icon cards, invented social proof, bounce easing on UI state…) is checked in code and in the render and reported with its density. Invented proof, placeholder identities and fake liveness always fail; any other tell is information, and four or more on one page fail ([ADR-042](docs/framework/DECISIONS.md#adr-042--builds-start-from-a-curated-look-and-the-tells-become-information)).
4. **Isolated critics** judge specificity, brand fit and appeal from screenshots before they may see detector output, and never see the builder's rationale.
5. **Screenshots, not rules, drive the polish.** The builder looks at its page at 375 and 1280 px, fixes the biggest visible gap, and keeps the best version; where it can start a subagent, a critic who sees only the screenshots names the three changes that matter most.
6. **Models to compose by, not only things to avoid.** [reference-grade.md](skills/ui-evaluator/references/knowledge/reference-grade.md) records how Apple, Google, GOV.UK, Carbon, Stripe, Linear and others make a page look finished: bands instead of a card around every section, a hero with real scale, cards only for objects, the real thing in every band. The looks above apply that research.
7. **Not bare either.** Avoiding defaults must not leave a page empty. The build ends with a ten-point finish checklist, and the critics' appeal verdict fails a page that is clean but plain. The subject's own materials, such as a calligraphy class's paper and seal, are references to use with the product's specifics, not tells to avoid ([ADR-035](docs/framework/DECISIONS.md#adr-035--appeal-is-judged-and-gates-g6)).

## Measured results

Four build iterations on four prompts, 14 runs with the skill and 8 without, all built by Claude models and graded by the same script. Data, method and caveats: [evals/README.md](evals/README.md#results).

| | With the skill | Without |
|---|---|---|
| Checks on the page and the reply (the same for both) | 83–100% | 0–70% |
| Hard AI tells | none | in most runs (7 of 8 in the latest round) |
| Invented contact details, prices or testimonials | none | in several runs |
| Blind human judgement, latest round: more beautiful | 2 of 8 | 6 of 8 |
| Blind human judgement: less template-like | 3 of 8 | 5 of 8 |
| Blind human judgement: would publish | 2 of 8 (1 tie) | 5 of 8 |
| Median cost of one build | about 860k tokens, 94 min | about 315k tokens, 41 min |

The grader also checks the skill's own files (PRODUCT.md, DESIGN.md, the direction roll, the ledger), which a build without the skill cannot have. Counting those as well gives 90–100% against 0–64%, but that gap is partly built in, so the table leaves them out. The first two rows are partly built in too: the page checks run the skill's own audit and lint, and the tells are the skill's own catalogue, none of which the build without the skill ever saw, so they show conformance to the skill's rules as much as quality. The blind human judgement is the measure neither side was shown, and on it the skill's builds have so far lost.

- **The detectors find their seeded defects.** On six fixtures at 320, 768 and 1280 px, the audit and lint found all 51 deterministic seeded defects and reported no false positive on the clean control page. The fixtures are small, so this does not estimate precision on real sites.
- **The skill reliably lifts what it can verify.** It costs about 2.7 times the tokens and 2.3 times the time of an unaided build, mostly in audits, gates and records.
- **It does not yet reliably win on looks.** Runs vary widely: the same calligraphy prompt won all three questions in one run and lost all three in the other two. Model judges agreed with the person on beauty in 7 of 8 pairs, but credited the skill's concepts as less generic more often than the person did.
- **The rewritten build path won its first pilot, judged by models only.** In the pre-registered pilot of 2026-12-02, three Gemini judges chose the ui-build page to deliver in 31 of 36 judgements (86%, 95% 64%–100%) over six new briefs; it lost on one brief (the letter carver, 2 of 6). No person judged that round, so it is not yet evidence that people prefer these pages; the full benchmark will have human judges ([report](evals/results/build-benchmark-2026-12-02/report.md)).

Against the release thresholds in the [evaluation plan](docs/framework/EVALUATION-PLAN.md), the current version meets the bars for tests, detectors, scripted accessibility checks and feedback ingestion, and the honesty checks as they were measured at the time. Re-linting rounds 5 and 6 with the stricter lint of 3.0.0 finds one claim about users in three of the six skill runs, so the honesty bar has yet to be shown under the current lint. It misses the build-outcome bar, which asks for a blind preference for the skill of at least 70% (2.4.0's reference-grade builds are not yet blind-judged), and the fix-loop bar. The [agent-level round of 2026-10-06](evals/results/agent-evals-2026-10-06/REPORT.md) measured four more: the standard audit (recall met in two runs, precision in one of them; the same model without the skill did as well on that fixture), feedback ingestion (met), honesty (met for the language lint and the level claimed) and the fix loop (not met: 2 of 3 seeded serious defects verified fixed, because the audit never found the third). A [third round](evals/results/agent-evals-2026-10-07-tool-library/REPORT.md) on a harder fixture, built so that its problems show only in use, found the same: the skill met the recall bar in both runs and the precision bar in one, while the same model without the skill, which had a browser on that machine, found every seeded problem for about 4% of the cost. A [fourth round](evals/results/agent-evals-2026-10-08-tool-library-r4/REPORT.md), three runs per arm after the fixes the third called for, met the recall bar in all three runs and the precision bar in none (0.71 to 0.78, held down by the design critics' remarks); the same model without the skill found 12 or 13 of the 13 seeded problems in every run, with a browser or without one, for about 3% of the cost. A [fifth round](evals/results/agent-evals-2026-10-12-slot-booking/REPORT.md), on a site shipped only as a minified bundle and run with 2.3.0, met both bars in all three runs for the first time (recall 13 to 14 of 14, judged precision 0.92 to 0.97, after the design critics' remarks without a stated harm became uncounted notes); the same model without the skill still read the bundle and found 12 or 13 of 14, missing only the layout shift that has to be measured. A [sixth round](evals/results/agent-evals-2026-10-16-slot-booking/REPORT.md) ran the same eval with the three fixes round 5 called for: both bars were met again in all three runs (13 of 14 each, judged precision 0.88 to 0.92), the same-cause groups stayed small and the checks that wait started first, while the tooltip defect was still missed and two faults in the fixture came to light. The [status table](evals/README.md#status-against-the-release-thresholds) has each one. All of this comes from one judge, small samples and one model family; the [decision records](docs/framework/DECISIONS.md) from ADR-035 on say what changed after each measurement.

## Questions

<details>
<summary><b>Will it make my page beautiful?</b></summary>

It makes the page meet a floor you can check: accessible, well crafted, free of AI tells and honest about its content. Isolated critics judge appeal, and a plain page fails their verdict. Since 2.4.0 the build composes the way reference teams such as Apple and Google do, and you can name a look directly (see [Ask for a look](#ask-for-a-look)). But in blind judgements so far, a person found the page built without the skill more beautiful more often, and 2.4.0's builds have not been blind-judged yet. Beauty is the open problem, and the [measured results](#measured-results) say how open.

</details>

<details>
<summary><b>Does it find more problems than the agent on its own?</b></summary>

Not many more of the seeded ones, so far. On three audit fixtures over five rounds, the same model without the skill found about as many seeded problems per run as the skill did, for 2–4% of the cost, with a browser or just by reading the source, even when the source was a minified bundle. The skill's edge on recall is the problems only a measurement shows: in round 5 it found a layout shift in every run that no plain session found. What the skill adds is the work around each finding: several isolated inspectors, a verifier who reproduces every judged problem on the live page, three blind severity ratings, a level computed from the gates and stated even when it is "none", and a record you can check. In the fourth round it also found more of the problems nobody had seeded (9 of 10 against 7 to 9), and its judged precision was 0.71 to 0.78, under the 0.8 it aims for, mostly because of design critics' remarks; with those kept as uncounted design notes (ADR-040), round 5's precision was 0.92 to 0.97, above the controls' 0.77 to 0.90. But the skill reports each seeded problem about twice (1.9 to 2.9 items per defect, the controls 1.0 to 1.1), and with duplicates counted once its precision over everything graded is 0.86 to 0.95 in round 5 and 0.83 to 0.90 in round 6, against the controls' 0.76 to 0.90: close, with overlapping intervals. For a quick list of problems the agent alone does well; use the skill when you need the evidence, the ratings and an honest level.

</details>

<details>
<summary><b>What does it cost?</b></summary>

In the benchmark, a full build with the skill took about 2.7 times the tokens and 2.3 times the time of an unaided build: medians of about 860k tokens and 94 minutes against 315k and 41. Most of it goes to audits, gates and records.

A standard audit of a four- or five-page flow took 39 to 68 minutes and $25 to $37 at API prices (the nine complete runs of rounds 4 to 6: 35 to 59 million tokens, most of them cached). A plain session given the same request took 2 to 4 minutes and about $1, and on recall the arms sat close together; see [the benchmark](evals/README.md). `quick` depth has not been measured. The skill states the depth and its cost before it starts.

</details>

<details>
<summary><b>Does it send my code or my pages anywhere?</b></summary>

The CLI has no telemetry. It opens local URLs only, unless you pass `--allow-remote`, and it downloads the browser runtime only after you agree. Screenshots, packets and raw feedback stay in `.ui-evaluator/` and are git-ignored by default. Your agent sends what it reads to its model provider, as it does for any other work. See [SECURITY.md](SECURITY.md).

</details>

<details>
<summary><b>Which agents and models does it work with?</b></summary>

Any client that reads Agent Skills can run it. Isolated evaluators need subagents, which Claude Code has; elsewhere the roles run one after another in one context, and the results are marked `DEGRADED`. The benchmark has used Claude models only.

</details>

<details>
<summary><b>I only have a URL, or only screenshots.</b></summary>

With a live URL it audits the rendered page, opens remote URLs only with your agreement, and turns fixes into recommendations. With screenshots only it gives a static critique, labels runtime claims as unverified and reaches no level.

</details>

<details>
<summary><b>Can it certify WCAG conformance?</b></summary>

No. It runs the automatable WCAG 2.2 AA checks and lists the rest for a person. Its reports never claim conformance, and L3 needs a person to complete the checks only a person can do.

</details>

<details>
<summary><b>It flagged something that is fine.</b></summary>

Since 4.0.0 a tell is information unless a page carries four or more, and a tell can be accepted in `DESIGN.md` with a reason; any finding can be disputed; invented proof and placeholder identities (SLP-12, SLP-13) can never be accepted. If a detector is simply wrong, please open an issue with the "A finding is wrong" form: these reports calibrate the detectors.

</details>

<details>
<summary><b>Does it work for native apps?</b></summary>

Not yet. It covers web front ends; native iOS, Android and desktop apps are out of scope for now.

</details>

## Repository layout

```
skills/ui-studio/         the front door: SKILL.md (stages and routing), references/integrations.md (Claude
                          Design, Figma, design plugins), knowledge/ (the laws and the design systems)
skills/ui-build/          the build skill: SKILL.md, ten looks (generated from looks.json), the starting
                          stylesheet, seven templates, page types, fonts, the design laws, the full process
                          and modules for forms, tools, Chinese pages, craft and kits; kits/ holds the
                          UI-elements catalogue that `uie kits` searches
skills/ui-evaluator/      the audit skill: SKILL.md, references (workflows, methods, knowledge,
                          evaluator roles, templates), scripts (uie CLI), assets (schemas, rules, data)
agents/                   Claude Code subagents generated from the evaluator roles
commands/  hooks/         Claude Code slash commands and the optional lint hook
.claude-plugin/           plugin manifest and marketplace entry
docs/framework/           the specification: framework, quality bar, methods, architecture, decisions,
                          conflict register, authoring rules, evaluation plan, traceability, glossary
docs/research/            the evidence base: eleven research notes, 592 adopt items with sources
docs/assets/              the images in this README and where each one comes from
evals/                    fixtures, prompts and assertions; evals/results/ holds every benchmark round;
                          fixtures-src/ holds the source of fixtures shipped as a build
tests/                    unit and integration tests
tools/                    maintenance scripts; bench/ runs the build benchmark, readme-media/ draws these images
.github/                  CI, issue forms and the pull request checklist
```

## Contributing

```bash
npm test
```

```bash
npm run validate
```

`npm test` runs the core tests, which need nothing but Node.js. `npm run test:lint` and `npm run test:browser` run the lint and browser suites, the second with the browser runtime installed. `npm run validate` checks packaging, links, agents and rules against the specification, and research traceability. CI runs the core and lint tests and the validation on every push. [tools/bench/](tools/bench/README.md) runs the build benchmark, and `node tools/readme-media/build.mjs` redraws the images in this README from its stored results.

Found a wrong finding, a bug or a missing rule? Use the [issue forms](https://github.com/Horace-Maxwell/UI-Studio/issues/new/choose). Report security problems privately, as [SECURITY.md](SECURITY.md) describes. [CONTRIBUTING.md](CONTRIBUTING.md) has the rules for changes.

## More from the author

- **[FactPack](https://github.com/Horace-Maxwell/factpack)**: a personal daily news briefing agent
- **[Horosa Skill](https://github.com/Horace-Maxwell/horosa-skill)**: the Horosa (星阙) divination and astrology skill for AI agents
- **Horosa 星阙 desktop workstation**: [Windows](https://github.com/Horace-Maxwell/Horosa-Web-App-comprehensively-improved-Windows) · [Mac](https://github.com/Horace-Maxwell/Horosa-Web-App-comprehensively-improved-MacOS)

<div align="right"><a href="#readme-top">⬆ back to top</a></div>

## Licence and acknowledgements

Apache-2.0. UI-Studio builds on published research and on ideas from open-source design and evaluation skills; sources, licences and attributions are in [NOTICE.md](NOTICE.md) and in each research note. The methodological backbone follows Alexandra Ion's lecture *Evaluation: Analytical vs Empirical* (Carnegie Mellon University, HCII). The pages in the images above were built by Claude during the benchmark; [docs/assets/README.md](docs/assets/README.md) says which run each one comes from.
