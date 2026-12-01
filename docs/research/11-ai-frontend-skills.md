# 11 — AI frontend skills: what teaches agents UI design on 2026-12-01

- Date: 2026-12-01
- ID prefix for adopted items: `AIFE-`
- Status: complete first pass (survey addendum to notes 00, 01, 02, 07 and 09; written for the rewrite planned on 2026-12-01)

## 1. Scope and method

**Scope.** What exists on 2026-12-01 for teaching AI agents frontend and UI design: design skills, vendor prompting guidance, leaked builder prompts, and the benchmarks that test them.

**Builds on.** Notes [00](00-landscape-survey.md), [01](01-impeccable-and-anthropic-frontend-design.md), [02](02-design-skills-landscape.md), [07](07-anti-slop-and-visual-craft.md) and [09](09-agent-skills-packaging.md), all dated 2026-10-01. Those notes already cover in depth the Anthropic `frontend-design` skill v1–v3, Impeccable v4.4, gstack's design catalogue, UI UX Pro Max, Vercel's guidelines, taste-skill, Hallmark, Emil Kowalski, ibelick, DESIGN.md, the anti-slop tell catalogue, and the GPT-5.4 frontend blog post. This note does not repeat them. It adds what is **new since 2026-10-01** or **missing** from them.

**Method.** Star counts, push dates and licences come from `gh api repos/<r>` on 2026-12-01. Releases, commits and skill files were read on GitHub; vendor pages were fetched directly.

**Evidence levels used below:**
- **E0** claim only;
- **E1** author demo or before/after, not controlled;
- **E2** author-run comparison with a control or baseline;
- **E3** independent or peer-reviewed measurement.

## 2. Bottom line

1. **Each big skill now gates its output with code.** In Q4 2026 the three most-used design skills (Impeccable, taste-skill, gstack) all moved from advice written in prose to real-browser checks that run as hooks before the agent may finish:
   - taste-skill 2.5.1 added a Stop-hook `gate.mjs` ([commit](https://github.com/Leonxlnx/taste-skill/commit/b900a8075fd7a2449bd6f414a2ae79657e95363c));
   - Impeccable reworked its Stop hook and added per-edit hooks for Cursor, Codex and Hermes ([releases](https://github.com/pbakaus/impeccable/releases));
   - gstack added motion lint and a crowded-screen text check ([commit](https://github.com/garrytan/gstack/commit/b2e9522b2fbb892d0fafbdf6fb311ff9889f1f6a)).

   UI-Evaluator's gate design is now the mainstream approach, not a niche one.
2. **New idea: learn taste from corrections.** Two independent sources shipped skills that turn a user's design corrections into durable rules within three weeks of each other: Emil Kowalski's `/learn-taste` (2026-11-12) and gstack's `/learn taste` (2026-12-01). Neither appears in the repo's earlier research.
3. **Vendors now publish concrete, checkable rules instead of mood words.**
   - OpenAI's GPT-5.5 "Frontend prompt instructions" page gives rules such as letter-spacing 0, no viewport-scaled fonts, card radius ≤8px, no nested cards, and verifying with Playwright screenshots and canvas-pixel checks ([OpenAI](https://developers.openai.com/api/docs/guides/frontend-prompt)).
   - Anthropic's Opus 5.5 page says that "avoid a generic AI look" mostly swaps one default style for another. It advises naming the specific patterns to avoid and iterating ([Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5#frontend-design-defaults)).
4. **Evidence that design skills improve visual quality is still thin, and the measured gains are small.**
   - The only controlled comparison with a no-skill arm is published by a competing skill vendor. Four skills averaged 86.7–88.0/100 against 84.3 for no skill, with n = 3 runs per arm ([Oil UI test](https://ui.oiloil.org/en/guide/ui-design-skills-tested/)).
   - The clearer difference was **functional**: 3/3 builds passed with each skill, against 1/3 with no skill.
   - General skill research says curated, focused skills help (+16.6 points on average) and that bundles of three modules or fewer beat exhaustive ones ([SkillsBench](https://arxiv.org/abs/2602.12670)).
5. **Platform vendors now ship official design skills:**
   - Google `stitch-skills`, including a `taste-design` port of taste-skill's dials ([repo](https://github.com/google-labs-code/stitch-skills));
   - shadcn's official skill, which gained a DESIGN.md workflow on 2026-10-09 ([repo](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn));
   - Microsoft `frontend-design-review` ([repo](https://github.com/microsoft/skills/tree/main/.github/skills/frontend-design-review));
   - OpenAI's curated Figma skills ([repo](https://github.com/openai/skills/tree/main/skills/.curated)).

## 3. Source table

Stars and push dates are as of 2026-12-01; "(Oct: n)" is the count the repo recorded on 2026-10-01.

| Source | ★ / last push | Licence | What it teaches (new since Oct in bold) | Evidence |
|---|---|---|---|---|
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | 120,138 (Oct 73.6k) / 12-01 | Apache-2.0 | Skill v4.12.1, engine 0.1.33. New: **`detect --github` PR annotations; `--cdp` scans of Electron/WebView apps; `straggler`/`unbalanced-heading` checks; hard-offset shadow downgraded to an advisory; inline `data-impeccable-ignore`; DESIGN.md as a compact map looked up on demand; rules loaded per output type (web/slides/motion); a named product (e.g. Linear) sets the quality bar, not the style; app screens built code-first** ([releases](https://github.com/pbakaus/impeccable/releases)) | E2 (internal blind ratings, unpublished data); third-party E2 on activation (impeccable#744, already in note 01) |
| [garrytan/gstack](https://github.com/garrytan/gstack) design skills | 143,173 / 12-01 | MIT | `design-consultation`, `design-shotgun`, `design-html`, `design-motion`, `design-review`, `plan-design-review`, `ios-design-review`. New: **live coded variants with a one-line choice id; `/learn taste`; a shared motion table for build and review; motion lint; a `full_house` crowded-screen fixture; `/qa worst-case`; eval-plan rules (three-family judge panels, ≤15% "can't tell", smoke test under $25 before evals over $500)** ([v1.106 release](https://github.com/garrytan/gstack/commit/1be3d56d091bbdba65d284052efe21fbbcf157c3), [eval-plan](https://github.com/garrytan/gstack/commit/0d4898081ddb8396891d2dcbea75240cd1d0a954)) | E1 (motivating incidents in commit messages) |
| [anthropics/skills](https://github.com/anthropics/skills) `frontend-design` | 203,121 / 11-16 | Apache-2.0 (skill's own LICENSE.txt; licences vary per skill) | No change since v3 (2026-09-03, [commits](https://github.com/anthropics/skills/commits/main/skills/frontend-design)) | E1 (blog before/after) |
| [Anthropic, Prompting Opus 5.5 §Frontend design defaults](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5#frontend-design-defaults) | n/a | docs | Opus 5.5 defaults: cream background, italic accent words, "01/02/03" labels, mono labels, pill buttons. **Generic "avoid AI look" swaps one default for another; check which style replaced it and extend the ban list** | E0/E1 (vendor statement) |
| [OpenAI "Frontend prompt instructions" (GPT-5.5)](https://developers.openai.com/api/docs/guides/frontend-prompt) | undated | docs | **Domain tailoring (operational tools quiet and dense); a control-type map; no explanatory in-app copy; real bitmaps over SVG; ≤8px card radius; no nested or floating section cards; letter-spacing 0; no viewport-scaled type; stable dimensions; avoid one-note palettes incl. cream/sand and slate; Playwright screenshots plus canvas-pixel checks at desktop and mobile** | E0 |
| [OpenAI cookbook "Frontend with GPT-5"](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_frontend) | archived | docs | Stack defaults (Next.js, Tailwind, shadcn, Lucide, Motion); steering by short mood prompts; matching a screenshot's theme | E1 (screenshots only) |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | 124,031 (Oct 91.8k) / 11-26 | MIT | v2.5.0/2.5.1 (2026-11-05/07): **rebuilt around 100+ real-browser checks at 1440/1024/768/390; a Stop-hook finish gate (3 rounds, 5 waivers); copy-lint; licensed stand-in photos instead of renders; palettes by trade** ([commit](https://github.com/Leonxlnx/taste-skill/commit/b900a8075fd7a2449bd6f414a2ae79657e95363c)) | E1 (author's "44-site test", data not published) |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 156,841 (Oct 132k) / 12-01 | MIT | Adds motion "ambient" presets and a PySide6/Qt stack; **corrected WCAG claims in its brand skills (#612)** | E0 |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | 61,793 (Oct 42.7k) / 11-29 | MIT | New: **`break-ui` (plausible, schema-backed worst-case data behind a dev-only toggle; report before fixing), `learn-taste`, `remove-animations`, `animation-performance`, `gestures`, `ask-emil` router; packaged as a Claude Code plugin** | E0 |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | 64,165 / 11-11 | MIT | Maintenance only (sloplint, capture fixes) | E1 |
| [miqdadbadjuber/anti-slop](https://github.com/miqdadbadjuber/anti-slop) | 10,584 (Oct 4.2k) / 11-29 | MIT | v4.0.0 adds `antislop-pixel`, a seventh skill; 23 more AI-writing patterns | E0 |
| [shadcn-ui/ui `skills/shadcn`](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) | 129,652 / 12-01 | MIT | **Injects live project context (`!npx shadcn info --json`); "Critical rules" each linked to Incorrect/Correct code pairs; ships `evals/evals.json`; DESIGN.md → theme tokens → variants → design-system page → verify (2026-10-09)** | E0 (evals exist; results not published) |
| [vercel-labs/agent-skills `web-design-guidelines`](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | 35,296 / 11-20 | MIT (README) | **Since 2026-10-29: a pinned guideline snapshot with commit plus SHA-256 instead of fetching from `main`**; output in `file:line` format | E0 |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills) | 15,167 / 12-01 | Apache-2.0 | `taste-design` (DESIGN.md with density, variance and motion scales; bans), `stitch-loop` (a baton file `.stitch/next-prompt.md` + `SITE.md` for multi-page loops), `extract-design-md`, `code-to-design`, `enhance-prompt` | E0 |
| [microsoft/skills `frontend-design-review`](https://github.com/microsoft/skills/tree/main/.github/skills/frontend-design-review) | 3,292 / 12-01 | MIT | Review mode vs create mode; three pillars (frictionless insight-to-action, quality craft, trustworthy); the create mode is derived from Anthropic's skill | E0 |
| [openai/skills `.curated/figma-*`](https://github.com/openai/skills/tree/main/skills/.curated) | 29,254 / 10-28 | per-skill LICENSE.txt | Figma MCP → code, design-system rules, Code Connect | E0 |
| [oil-oil/oil-ui](https://github.com/oil-oil/oil-ui) (new, 2026-09-30) | 4,170 / 11-30 | MIT (paid "Pro" tier closed) | **Name 2–3 distinctive peers and what to keep or break; directions start from a material or setting, not adjectives; compared directions share at most one trait; squint test; isolated reviewer; subtraction pass** | E2 (self-published, conflicted; see §5) |
| [diego3g/craft](https://github.com/diego3g/craft) (new, 2026-11-15) | 544 / — | MIT (+ obra/superpowers hook files, MIT) | Brief first; **list every state the screen can be in**; reuse design-system pieces; self-check; a session-start routing hook plus an AGENTS.md routing table for harnesses without hooks | E0 |
| [abdiraimov-otabek/dashboard-design-skill](https://github.com/abdiraimov-otabek/dashboard-design-skill) (new, 2026-10-20) | 1,253 | MIT | **Name the screen's one question and 3–6 numbers; write problem rules as numbers; seed a fixture that triggers every problem; bullet graphs over gauges; ≤6 series; round ticks; screenshots at three widths plus a words audit and a salience test; totals checked against values computed outside the page** | E1 |
| [mocasus/unprompted](https://github.com/mocasus/unprompted) (new, 2026-11-29) | 485 | MIT | 40 rules; 6 WCAG-checked archetype DESIGN.mds; zero-dependency `slop-audit` (22 rules) and a hue-preserving contrast solver; MCP server; **before/after ablation: filter alone vs DESIGN.md alone vs both** | E1 |
| [superdesigndev/superdesign](https://github.com/superdesigndev/superdesign) + [superdesign-skill](https://github.com/superdesigndev/superdesign-skill) | 7,660 / 1,107 | AGPLv3 + commercial files / MIT | Design agent; skill tied for first in Skill Arena | E2 (third-party, weak) |
| Leaked builder prompts: [v0](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools/tree/main/v0%20Prompts%20and%20Tools), [Lovable](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools/tree/main/Lovable), [Same.dev](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools/tree/main/Same.dev), [Orchids](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools/tree/main/Orchids.app) | repo 144,951 | repo GPL-3.0; prompt text is the vendors' | See §4.3. Authenticity cannot be verified; the v0 file was last updated 2026-05-10 | E0 |
| [Cursor Design Mode](https://cursor.com/docs/agent/design-mode) | — | product | Annotate an element, area or text in the running app → agent (Cursor ≥3.24.18) | E0 |
| [Claude Design](https://www.anthropic.com/news/claude-design-anthropic-labs) (2026-04-17) | — | product | Builds a team design system from the codebase and design files during onboarding; canvas iteration | E0 |
| [Happycapy Skill Arena](https://happycapy.ai/skill-arena) | — | — | Skill vs skill on one model, 3 tasks, two blind AI judges | E2 (weak: one run; baseline score not shown) |
| [SkillsBench](https://arxiv.org/abs/2602.12670) (Li et al., v4 2026-06-14) | — | arXiv | Curated skills: pass rate 33.9% → 50.5%; focused skills with ≤3 modules beat exhaustive bundles | E3 (not frontend-specific) |
| [FullFront](https://arxiv.org/abs/2505.17399), [DesignBench](https://arxiv.org/abs/2506.06251), [WebVR](https://arxiv.org/abs/2603.13391), [WebCoderBench](https://arxiv.org/abs/2601.02430) | — | arXiv | MLLMs are weak at fine-grained alignment, sizing and spacing (FullFront); generate/edit/repair tasks (DesignBench); judging interaction from execution video (WebVR) | E3 (benchmarks of models, not of skills) |
| Awesome lists: [awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) "Design & UI/UX", [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills), [PatrickJS/awesome-cursorrules](https://github.com/PatrickJS/awesome-cursorrules) | 59k / 37.7k / 41.2k (last push 2026-05-30) | CC BY-NC-ND 4.0 / MIT / CC0 | Discovery only. The cursorrules collection has had no updates since May and its frontend rules are stack conventions, not design method | — |

**Checked and not relevant:** `NB-Corp/gpt-with-taste` (981★) is about writing style, not UI.

**Not found:** an official Google frontend-aesthetics prompting guide for Gemini 3/3.1. Searches returned only third-party articles. Stitch's prompt guide is at `stitch.withgoogle.com/docs/learn/prompting/`, but its text could not be read, so it is **[unverified]**.

## 4. What is new since 2026-10-01, or missing from the earlier notes

### 4.1 New mechanisms

- **Learning taste from corrections** (AIFE-001, AIFE-002).
  - **Emil's `learn-taste`** ([SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/learn-taste/SKILL.md)) mines five signals: explicit correction, silent edit (a diff against what the agent wrote), repeated nudge (record where the user landed), revert or rejection, and a confirmed non-obvious choice.
  - It filters with a decision tree: would a fresh agent repeat this on a *different* component? If an existing rule says the same thing, the rule failed, so rewrite it stricter. If it conflicts, ask the user.
  - It never invents a "why" (an inferred reason is marked as such and confirmed first) and writes only what the user approves.
  - It prefers a lint check over a sentence: "A check runs every time."
  - **gstack's `/learn taste`** ([commit](https://github.com/garrytan/gstack/commit/98c278f0e466d84b682096f0d215c1beaa5bc5aa)) does the same into DESIGN.md.
  - The earlier notes have only static memory (tastemaker's `decisions.log`, note 02).
- **Adversarial worst-case data** (AIFE-003, AIFE-004).
  - Emil's `break-ui` ([SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/break-ui/SKILL.md)) maps every rendered value to its source and its limit from the schema, DB column or `maxLength`. "No limit found" is itself a finding.
  - It builds one plausible worst-case fixture through the same boundary as the demo data, adds empty / one / huge states, puts them behind a dev-only toggle, and reports before fixing.
  - gstack adds a `full_house` fixture: a party game passed with 3 players and broke with 8 ([commit](https://github.com/garrytan/gstack/commit/b2e9522b2fbb892d0fafbdf6fb311ff9889f1f6a)).
  - Note 01 has hardening fixtures (IMP-048) but not the schema-backed plausibility rule, the toggle, or the crowded-screen fixture.
- **Live coded variants and choice ids** (AIFE-015).
  - gstack `design-shotgun live` builds 2–5 coded versions behind a switcher. The user pastes back one line, for example `share-menu-7k2m: V2 (use V3 header)`, with a fresh id each round ([commit](https://github.com/garrytan/gstack/commit/7cb17c339b2f719e7e832f6174eb6f51810a8113)).
  - Impeccable v4.5.2 moved app screens and docs to code-first sketches because generated images of those surfaces "scored well below code builds" in blind ratings ([release](https://github.com/pbakaus/impeccable/releases/tag/skill-v4.5.2)).
- **Bounded finish gates** (AIFE-006, AIFE-007).
  - taste-skill's Stop-hook gate allows 3 rounds and 5 waivers.
  - Impeccable's Stop hook (v4.8.1) has the agent fix *or skip with a reason* each finding and ask the user only when it cannot decide.
  - Impeccable found that on Codex, which writes mostly through the shell, the end-of-turn scan saw nothing in about half of sessions. It now diffs every UI file changed since the session began ([v4.9.0](https://github.com/pbakaus/impeccable/releases/tag/skill-v4.9.0)).
- **One shared table for build and review** (AIFE-014). gstack's motion table is read by both `/design-motion` and `/design-review motion`, so both give the same advice ([commit](https://github.com/garrytan/gstack/commit/fac7592da211cbc6890cd6caeedd2a711a1aadd2)).
- **Supply-chain hygiene for rule files** (AIFE-022).
  - Vercel now bundles a pinned guideline snapshot with commit plus SHA-256 instead of fetching from `main` ([SKILL.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md)).
  - Impeccable checks engine downloads against digests committed beside the skill ([v4.8.0](https://github.com/pbakaus/impeccable/releases/tag/skill-v4.8.0)).
- **Telemetry and accounts.** Since v4.9.0, a signed-in Impeccable CLI uploads DESIGN.md and critique reports, with per-feature off switches ([v4.9.0](https://github.com/pbakaus/impeccable/releases/tag/skill-v4.9.0)). This is a privacy difference UI-Evaluator should *not* copy.

### 4.2 Vendor guidance not in the earlier notes

- **OpenAI GPT-5.5 frontend prompt** ([page](https://developers.openai.com/api/docs/guides/frontend-prompt)). Note 07 covers only the GPT-5.4 blog. Rules that can be turned into checks (AIFE-008, AIFE-010, AIFE-018):
  - letter-spacing 0, never negative;
  - no font size scaled with viewport width;
  - text fits its container and never overlaps (called "extremely important");
  - stable dimensions for boards, toolbars, icon buttons and counters, so hover or dynamic content does not shift layout;
  - card radius ≤8px; cards only for repeated items, modals and framed tools; no nested cards;
  - page sections as full-width bands;
  - no gradient orbs or bokeh;
  - "scan CSS colors before finalizing" against one-note palettes, including cream/sand, slate and espresso;
  - a control-type map: segmented controls for modes, toggles for binary settings, swatches for colour, sliders or steppers for numbers;
  - no visible text explaining how to use the app;
  - the usable app is the first screen, not a landing page.

  Some rules conflict with Anthropic's guidance and with common practice: the hero H1 must be the brand or a literal offer; heroes are full-bleed images, not split layouts (see §9).
- **Anthropic Opus 5.5** ([page](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5#frontend-design-defaults)). Note 01 already captures the default list (IMP-054/055). The procedural point is new: look at which style the first result fell back to, and extend the ban list.

### 4.3 Leaked builder prompts (authenticity unverified; ideas only, do not copy)

- **v0** ([file](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools/blob/main/v0%20Prompts%20and%20Tools/Prompt.txt)):
  - colour: 3–5 colours total (1 primary, 2–3 neutrals, 1–2 accents); no prominent purple unless asked; avoid gradients, and if used, analogous hues only with ≤3 stops;
  - type: ≤2 font families; body line-height 1.4–1.6; body text ≥14px;
  - code: never mix margin or padding with `gap` on one element; `text-balance` or `text-pretty` on titles; semantic tokens only;
  - content: no emoji icons; no decorative blobs; maps via a library, never hand-drawn SVG paths.
- **Lovable** ([file](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools/blob/main/Lovable/Agent%20Prompt.txt)): define the design system first, with no ad-hoc component styles and semantic tokens only. It also tells the model to "wow" users with gradient and glow tokens, which is a likely *cause* of slop.
- **Same.dev** ([file](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools/blob/main/Same.dev/Prompt.txt)): never ship default shadcn; avoid purple, indigo and blue unless specified; review the screenshots returned after each version.
- **Bolt:** no internal prompt was found. The line "beautiful, not cookie cutter … worthy for production" recurs in many projects' `.bolt/prompt` files ([GitHub code search](https://github.com/search?q=%22beautiful%2C+not+cookie+cutter%22&type=code)). That it is Bolt's default is **[unverified]**.

### 4.4 Benchmarks the earlier notes do not cite

- **FullFront** ([arXiv 2505.17399](https://arxiv.org/abs/2505.17399)) reports that MLLMs are deficient at fine-grained alignment, sizing and spacing. Spacing and alignment should therefore be measured from DOM geometry, not judged by eye from screenshots (AIFE-009).
- **WebVR** ([arXiv 2603.13391](https://arxiv.org/abs/2603.13391)) judges interaction from execution video, because static pixel or DOM metrics miss interaction flows.
- **DesignBench** ([arXiv 2506.06251](https://arxiv.org/abs/2506.06251)) splits tasks into generate / edit / repair. That split maps onto UI-Evaluator's build / fix modes.

## 5. Evidence that these approaches work, kept separate from claims

| Claim | Evidence | Strength |
|---|---|---|
| Design skills raise visual quality | Oil UI blind test: frontend-design 88.0, Impeccable 4.7.0 88.0, Oil UI 87.0, UI UX Pro Max 86.7, no skill 84.3. One brief, one model (kimi-1021-preview), n = 3 per arm, Chromium only, published by a competitor ([page](https://ui.oiloil.org/en/guide/ui-design-skills-tested/)) | Weak. The gap is about 3–4 points and within the run-to-run spread (Oil UI's own runs ranged 83–90) |
| Skills raise functional correctness | Same test: Playwright acceptance passed 3/3 for every skill vs 1/3 with no skill (the failures were an exact toast-text mismatch) | Weak but suggestive |
| Skills differ from each other | Skill Arena: three-way tie at 8.0/10 (frontend-design, design-taste-frontend, superdesign); baseline score not shown; one run; host also sells skills ([page](https://happycapy.ai/skill-arena)) | Very weak |
| Curated, focused skills help agents generally | SkillsBench: +16.6 points on average (range +4.1 to +25.7 across 18 configurations); focused skills with ≤3 modules beat exhaustive bundles ([arXiv](https://arxiv.org/abs/2602.12670)) | Strong, but not frontend-specific |
| Code-first beats image comps for app screens | Impeccable's internal blind ratings ([v4.5.2](https://github.com/pbakaus/impeccable/releases/tag/skill-v4.5.2)); data not published | Claim with a described method |
| Filter and direction are both needed | unprompted's ablation screenshots: the filter alone gives a neutral page; DESIGN.md alone still pastes fake stat boxes ([README](https://github.com/mocasus/unprompted)) | Author demo (E1) |
| Long reference files get read | impeccable#744 found 0/35 reference files opened (note 01). Impeccable's response was to load rules per output type and DESIGN.md as a map (v4.10/v4.11) | Third-party E2 (negative) |
| Taste-skill 2.5 meets "the figma.com and x.ai bar" | Author's "44-site test", data not published ([commit](https://github.com/Leonxlnx/taste-skill/commit/822e0b9d872e10deb931afad2c6c2bd943cf4c7b)) | Claim |
| Tessl "impact 1.35×" for frontend-design skills | Registry pages; method not documented (e.g. [Tessl](https://tessl.io/registry/skills/github/block/agent-skills/frontend-design/evals)) | Claim, [unverified] |

**Implication.** Nobody has published an independent, controlled, multi-model test showing that a frontend design skill improves *human-judged* quality. UI-Evaluator can stand out by measuring itself with the protocol gstack's `/eval-plan` now requires (AIFE-020).

## 6. Ideas considered and rejected

- Lovable-style "wow" instructions: they produce gradient and glow tokens.
- Impeccable-style cloud upload of critiques: a privacy cost.
- Google `taste-design`'s fixed font picks (Geist, Outfit, Satoshi), which become a new default: the same "swap one default for another" trap Anthropic describes.

## 7. Licences that forbid or restrict copying

| Source | Licence | Consequence |
|---|---|---|
| Leaked v0 / Lovable / Same / Orchids prompts ([x1xhlol repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools)) | Repo GPL-3.0, but the text belongs to the vendors and authenticity is unverified | Paraphrase ideas only; never copy text |
| [awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code/blob/main/LICENSE) | CC BY-NC-ND 4.0 | Link to it; do not redistribute a modified list |
| [superdesign](https://github.com/superdesigndev/superdesign) | AGPLv3, with some files under a commercial licence (`@license Enterprise`) | Do not vendor its code (its *skill* repo is MIT) |
| Oil UI Pro / Impeccable "worlds" (account-gated) | Proprietary or service terms | Out of scope |
| [anthropics/skills](https://github.com/anthropics/skills) | No repo-wide licence; per-skill `LICENSE.txt`. `frontend-design` is Apache-2.0 | Copying is allowed with notice and a statement of changes; check every other skill separately |
| [openai/skills](https://github.com/openai/skills) | Per-skill `LICENSE.txt`, no root licence | Check each before reuse |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT stated in the README; no LICENSE file (GitHub reports none) | Probably fine; keep attribution |
| Impeccable, Google stitch-skills | Apache-2.0 | Copying is allowed with NOTICE and a record of changes (gstack's NOTICE.md is a model, per note 07) |
| From earlier notes (still in force) | transitions.dev (no redistribution), senlindesign/taste-skill (no licence), agentation (PolyForm Shield), signs-of-ai-design (CC BY-SA) | Unchanged |

## 8. Not verified, or not found

- The full text of Google's Stitch prompt guide. No official Gemini frontend-aesthetics guide was found; only third-party articles.
- Whether Bolt's built-in prompt contains the "not cookie cutter" line.
- Current Design Arena leaders. Secondary sites disagree: [BenchLM](https://benchlm.ai/benchmarks/designArenaWebsite) (Muse Spark 1.3, 2026-09-27) vs [LLM Stats](https://llm-stats.com/best-ai-for-ui-design) (GPT-5.6 Sol). designarena.ai itself was not opened.
- Numbers behind Impeccable's code-first blind ratings and taste-skill's 44-site test. Neither is public.
- The OpenAI GPT-5.5 frontend page shows no date.

## 9. Conflicts and proposed resolutions

| # | Conflict | Positions | Proposed resolution for UI-Evaluator |
|---|---|---|---|
| C1 | **Hero rules** | OpenAI GPT-5.5: the hero H1 must be the brand or a literal offer, and heroes are full-bleed images, not split layouts. Anthropic's guidance and common practice allow other hero forms | [proposal] Do not turn these two hero rules into gates. Take only OpenAI's rules that are checkable and uncontested (AIFE-008, AIFE-010). |
| C2 | **Ban lists vs swapped defaults** | Vendors and skills keep adding "avoid" lists; Anthropic's Opus 5.5 page says a generic "avoid AI look" swaps one default for another; Google `taste-design` ships fixed font picks that become the new default | Name specific patterns, look at which style the first result fell back to, and extend the list from that (Anthropic). No fixed recommended-font list (§6). |
| C3 | **Telemetry** | Impeccable uploads DESIGN.md and critiques for signed-in users; UI-Evaluator keeps work local | Do not copy the upload (§6). |

## 10. Adopt list

| ID | Practice | Category | Verify | Sources | Licence |
|---|---|---|---|---|---|
| AIFE-001 | Learned taste comes only from user corrections (explicit correction, silent edit, repeated nudge, revert, confirmed choice) that a fresh agent would repeat on a different component, a failed rule is rewritten rather than duplicated, no reason is invented, and only user-approved rules are written. | memory | Review the learned-rules file: each rule records its signal type and the user's approval, and none duplicates an existing rule | https://github.com/emilkowalski/skills/blob/main/skills/learn-taste/SKILL.md ; https://github.com/garrytan/gstack/commit/98c278f0e466d84b682096f0d215c1beaa5bc5aa | MIT, notice |
| AIFE-002 | When a learned rule can be matched in code, it is emitted as a lint, token restriction or test with a one-line rationale instead of a sentence. | gate | Every learned rule has a matching check, or a recorded reason why none is possible | https://github.com/emilkowalski/skills/blob/main/skills/learn-taste/SKILL.md | MIT, notice |
| AIFE-003 | Worst-case fixtures are plausible and schema-backed: limits come from Zod, the DB or `maxLength`, one mixed dataset goes through the same data boundary as the demo data, empty, one and huge states are covered, a dev-only toggle switches it on, and "no limit found" is reported as a finding. | workflow | The fixture exists behind a dev-only toggle, and each rendered value maps to a source limit or to a "no limit found" finding | https://github.com/emilkowalski/skills/blob/main/skills/break-ui/SKILL.md | MIT, notice |
| AIFE-004 | A "full house" fixture fills the most crowded screen with the most items, longest names and widest numbers, and overlap and clipping checks run on it. | gate | Runtime overlap and clipping checks pass with the full-house fixture loaded | https://github.com/garrytan/gstack/commit/b2e9522b2fbb892d0fafbdf6fb311ff9889f1f6a | MIT, notice |
| AIFE-005 | Every state the screen can be in is listed before the screen is designed. | workflow | The brief or design file holds a state list, and "missing states" findings are checked against it | https://github.com/diego3g/craft | MIT, notice |
| AIFE-006 | The finish gate runs as a Stop hook with at most N rounds and K waivers, each finding is fixed or waived with a reason, and the user is asked only when the agent cannot decide. | gate | Hook config sets the round and waiver limits; the gate log shows every finding fixed or waived with a reason | https://github.com/Leonxlnx/taste-skill/commit/b900a8075fd7a2449bd6f414a2ae79657e95363c ; https://github.com/pbakaus/impeccable/releases/tag/skill-v4.8.1 | MIT, notice; Apache-2.0, notice |
| AIFE-007 | The end-of-turn scan covers every UI file changed since the session began, not only files seen through editor write events. | gate | Test: a UI file written through the shell is still scanned at the end of the turn | https://github.com/pbakaus/impeccable/releases/tag/skill-v4.9.0 | Apache-2.0, notice |
| AIFE-008 | Body text has letter-spacing ≥0, no font size is set in `vw` alone, text never overflows or overlaps, dynamic controls have reserved dimensions, and cards are never nested. | gate | DOM checks on computed styles and element boxes | https://developers.openai.com/api/docs/guides/frontend-prompt | ideas only |
| AIFE-009 | Alignment, spacing and size are measured from computed DOM boxes, and the vision model judges composition only. | gate | Alignment and spacing findings cite DOM measurements, never a screenshot judgement | https://arxiv.org/abs/2505.17399 | ideas only |
| AIFE-010 | Canvas pixels are sampled at desktop and mobile widths to confirm that each canvas or WebGL scene is non-blank, framed and moving. | gate | Pixel-sampling check at two widths fails on a blank canvas fixture | https://developers.openai.com/api/docs/guides/frontend-prompt | ideas only |
| AIFE-011 | Each rule has an advisory or failure tier, and an element can waive a named rule inline (`data-*-ignore="rule"`), with stylistic choices that can be deliberate (e.g. a neobrutalist hard shadow) tiered as advisory. | gate | The rule table lists a tier per rule; a waived element is skipped and reported as waived | https://github.com/pbakaus/impeccable/releases/tag/skill-v4.8.0 | Apache-2.0, notice |
| AIFE-012 | Findings can be emitted as pull-request annotations, and the tool can list every rule it runs. | tooling | A CI run produces PR annotations; the list-rules command prints every rule | https://github.com/pbakaus/impeccable/releases/tag/skill-v4.8.0 | Apache-2.0, notice |
| AIFE-013 | Desktop apps (Electron, WebView2) can be audited read-only over CDP. | tooling | An audit runs against an Electron fixture over CDP and makes no writes | https://github.com/pbakaus/impeccable/releases/tag/skill-v4.7.0 | Apache-2.0, notice |
| AIFE-014 | Motion guidance lives in one table read by both build and review, and review returns a Block or Approve verdict from it. | knowledge | Build and review cite the same table file; no motion rule exists in only one of them | https://github.com/garrytan/gstack/commit/fac7592da211cbc6890cd6caeedd2a711a1aadd2 | MIT, notice |
| AIFE-015 | App screens are explored as 2–5 coded variants behind a switcher, the user answers with a one-line choice id such as `<id>: V2 (use V3 header)`, and image comps are kept for persuasive pages. | workflow | A variant switcher exists, and the user's reply parses to a choice id and variant | https://github.com/garrytan/gstack/commit/7cb17c339b2f719e7e832f6174eb6f51810a8113 ; https://github.com/pbakaus/impeccable/releases/tag/skill-v4.5.2 | MIT, notice; Apache-2.0, notice |
| AIFE-016 | Any two directions offered share at most one of layout, type, colour and key imagery, and one is redone if a squint comparison shows them alike. | gate | A pairwise trait comparison of the directions shows at most one shared trait | https://github.com/oil-oil/oil-ui | MIT, notice |
| AIFE-017 | A named reference product sets the quality bar, not the style. | knowledge | The brief records the reference as a quality bar, and review checks that its style was not copied | https://github.com/pbakaus/impeccable/releases/tag/skill-v4.9.0 | Apache-2.0, notice |
| AIFE-018 | Operational tools stay quiet and dense with the usable app as the first screen and no hero, card mosaic or explanatory copy, and dashboards name one question and 3–6 numbers, write problem thresholds as numbers and seed fixtures that trigger every problem. | knowledge | The register is recorded in the brief; DOM check for heroes and explanatory copy on operational screens; the dashboard fixture triggers each threshold | https://developers.openai.com/api/docs/guides/frontend-prompt ; https://github.com/abdiraimov-otabek/dashboard-design-skill | ideas only; MIT, notice |
| AIFE-019 | Live project context is injected into the skill at load time (e.g. `!npx shadcn info --json`), and each critical rule is paired with Incorrect and Correct code. | knowledge | The skill loads the context command's output; each critical rule links a code pair | https://github.com/shadcn-ui/ui/tree/main/skills/shadcn | MIT, notice |
| AIFE-020 | UI-Evaluator's own eval has a no-skill control arm, functional Playwright acceptance beside blind visual review, judges from three model families other than the builder's, at most 15% "can't tell" answers, a smoke test under $25 before any eval over $500, and pre-registered PROCEED, REVISE or KILL outcomes. | benchmark | The eval plan holds each element before the run starts | https://github.com/garrytan/gstack/commit/0d4898081ddb8396891d2dcbea75240cd1d0a954 ; https://ui.oiloil.org/en/guide/ui-design-skills-tested/ | MIT, notice; ideas only |
| AIFE-021 | At most three focused modules are loaded per task, chosen by output type, and DESIGN.md is read as a map with tokens looked up on demand. | packaging | A run trace shows ≤3 modules loaded and DESIGN.md not read whole | https://arxiv.org/abs/2602.12670 ; https://github.com/pbakaus/impeccable/releases | ideas only; Apache-2.0, notice |
| AIFE-022 | External rule sources are pinned by commit plus SHA-256, and downloaded binaries are verified against committed digests. | tooling | A changed upstream file or binary fails the digest check | https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md ; https://github.com/pbakaus/impeccable/releases/tag/skill-v4.8.0 | MIT, notice; Apache-2.0, notice |
