# 12 — Design systems and official UI guidelines, late 2026: an addendum to note 05

- Date: 2026-12-01
- ID prefix for adopted items: `DSYS-`
- Status: complete first pass (addendum to note 05; written for the rewrite planned on 2026-12-01)

## 1. Scope and method

**Baseline.** [Note 05](05-platform-design-systems.md) (2026-10-01) already covers Apple HIG, Material 3 (with M3 Expressive), Fluent 2, Carbon, Polaris, GOV.UK, Atlassian, Primer, Radix, the Tailwind defaults, Ant Design (v5-era), TDesign, Arco, Semi, clreq and CJK fonts. The knowledge files (`platforms.md`, `typography.md`, `color.md`, `layout.md`, `reference-grade.md`, `styles.md`, `cjk.md` under `skills/ui-evaluator/references/knowledge/`) turn that note into rules. This note does not repeat it.

**Scope.** It adds **Salesforce SLDS 2 (Cosmos), USWDS 3.14, Adobe Spectrum 2, OpenHarmony system resources, WeChat mini-program guidelines and WeUI (including its 关怀/care mode), the Shanghai and MIIT ageing-friendly (适老化) specification, Ant Design 6 and its `DESIGN.md`, the shadcn/ui styles and bases, Base UI, React Aria, Tailwind v4 and Catalyst, and Primer Brand (GitHub's marketing system)**, plus every guideline change since 2026-10-01 that could be verified.

**Method.** Where possible the systems' own token files were read through `gh api`, because their doc sites are client-rendered single-page apps. Contrast arithmetic was run locally with the WCAG 2.x relative-luminance formula; ratios marked "my calculation" come from it. **[unverified]** marks a value that comes only from a secondary source. Bracketed keys such as [S1] point to the source list in §8.

## 2. Numeric conventions compared

Values for the systems note 05 already covers are in its §3.1 and are not repeated. Sizes are in px unless marked vp/fp (HarmonyOS) or pt (WeChat).

| System | Body size / line height | Type scale | Spacing scale | Radius | Motion | Density | Contrast and colour structure |
|---|---|---|---|---|---|---|---|
| **SLDS 2 Cosmos** [S1] | app base **13** (`font-scale-base` 0.8125rem); line height base **1.5** | 10, 12, 14, 16, 20, 24, 28, 32, 40, 48; ratio token **1.15** | 4, 8, 12, 16, 24, 32, 40, 48, 56, 64, 72, 80 | 4, 8, 12, 20, pill (15rem), circle | named: 0 / **50 / 100 / 200 / 400 ms** ("immediately, quickly, promptly, slowly"); toasts **4.8 s / 9.6 s** | **comfy (default) / compact**: steps 2, 3 and 4 shrink one level (16→14, 20→16, 24→20) | accent and surface hooks with light and dark values (e.g. accent-2 `#0250d9` / `#7cb1fe`); shadows written with `light-dark()` |
| **USWDS 3.14** [U1–U4] | no default body size stated; reading line height token 5 = **1.62** | theme 12, 14, 16, 17, 18, 24, 32, 40, 56; targets are **normalised per typeface** | 1, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 72, 80, 120 | not checked | not checked | — | **grade "magic number"**: 40+ grades apart gives AA large text, 50+ gives AA, 70+ gives AAA [U4] |
| **Spectrum 2** [A1, A2] | body-m **16 / 1.5** on desktop; heading line height **1.3**; **CJK body 1.7** | desktop 10–73 (14, 16, 18, 20, 22, 25, 28, 32, 36, 40…); a **mobile scale about 1.2× larger** (16→19) | 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 | 3–10 by component size, 16; **buttons 12/20/24 = half the height (pill)** | no duration tokens in the token package | **desktop / mobile** sets (component heights 24, 32, 40, 48, 56 → 30, 40, 50, 60, 70) | focus indicator **2 px thick with a 2 px gap**; layered backgrounds (base, layer-1, layer-2) |
| **OpenHarmony system resources** [H1] | body1/2/3 = **16 / 14 / 12 fp**; subtitle 18/16/14 fp | headline 18–96 vp | `padding_level` in **2 vp steps** (2…24), then 32, 48, 64, 72 | default xs 4, s 12, m 18, l 24, xl 36; button 20, card 24, dialog 24, panel 32 | focus animation 100 ms | — | text as black alpha **0.9 / 0.6 / 0.4 / 0.2**; disabled alpha **0.4** |
| **WeChat mini-program and WeUI** [W1, W2] | sizes **22 / 17 / 15 / 14 / 12 pt**; WeUI cell and button text **17 px** | — | WeUI cell 56 tall; buttons **48 / 40 / 32** | button 8 | toasts auto-dismiss after **1.5 s** | **care mode** (`data-weui-mode="care"`) | text alpha 0.9 / 0.55 / 0.3; care mode uses `#000`, 0.6 and 0.42; brand `#07C160` darkens to `#018942` |
| **Ant Design 6** [D1] | **14 / 22**; 16/24 for body-lg; 12/20 | 12, 14, 16, 20, 24, 30, 38 (line height = size + 8) | 4, 8, 16, 24, 32; control height **32** | 2, 4, **6 (controls)**, **8 (surfaces)**, 16, full (avatars and badges only) | **100 / 200 / 300 ms**; named easings only | `compactAlgorithm` | text alpha **0.88 / 0.65 / 0.45 / 0.25**; the file itself says some brand pairs fail AA |
| **shadcn/ui** [C1, C2] | style-dependent | — | Tailwind `--spacing` 4 px multiplier | `--radius` 0.625rem; sm/md/lg/xl = 0.6/0.8/1/1.4× | — | **eight styles**: Vega, Nova, Maia, Lyra, Mira, Luma, Rhea, Sera | OKLCH roles with `-foreground` pairs; seven base greys |
| **Primer Brand (marketing)** [P1–P3] | text-200 **16 / 1.5** | display 40 → 56 → 64 at 0 / 768 / 1012 px; line height 1.1 at the largest sizes | box and stack gaps 16 / 24 / 48 | — | control animation **80 ms** | min target **16 fine / 44 coarse** | — |

**Section spacing on marketing pages, from a published token file.** In Primer Brand the `Section` padding token takes three values, at widths below 768, from 768 and from 1024 px. *Condensed* is 16 / 32 / 48, *normal* is 48 / 64 / 96 and *spacious* is 64 / 80 / 128. The container is 1280 px wide [P2]. These are the first published section tokens found that confirm `reference-grade.md`'s observed 96–160 px "Persuade" band (measured on shipped pages).

## 3. Source notes (new material only)

### 3.1 Salesforce SLDS 2 / Cosmos

- SLDS 2 replaces design tokens with **global styling hooks**, CSS custom properties named `--slds-g-*`. Salesforce tells developers to always give an SLDS 1 fallback value, and component hooks (`--slds-c-*`) are not yet supported [S2]. Cosmos became the default theme in February 2025, offering nine new accent options and "adaptable spacing" [S3].
- The flattened Cosmos token file (717 tokens) [S1] contains the values in the table. It also has **content-width tokens** of 20, 45 and 60 ch for content and 20, 25 and 35 ch for headings, and border widths of 1–4 px. Focus is a 2 px brand ring, either inset or outset with a 2 px white separator.
- The February 2025 blog post said dark mode was "not yet available" [S3]. The current token file carries `darkValue`s and `light-dark()` shadows [S1], so the plumbing for dark mode exists. Whether dark mode has shipped to customers was not verified.

### 3.2 USWDS 3.14 (released 2026-08-18)

- Tokens as above [U1–U4]. Measure tokens are **44, 60, 64, 68, 72 and 88 ex**. The documentation's settings example uses token 5 (72 ex), but no default is stated [U3]. Line-height tokens are 1, 1.15, 1.35, 1.5, 1.62 and 1.75. Token 5 (1.62) is for "most reading text" [U2].
- **Font-size tokens are targets normalised per typeface**, so that the same token looks the same size across families [U5]. No other system does this.
- 3.14 changes [U6]:
  - Accordion icons now sit at the **start** by default, because an end icon is hard to find at high zoom.
  - Breadcrumbs **wrap** instead of truncating.
  - When a **modal opens, focus moves to the first enabled button in its footer**.
  - Drag-and-drop wording ("Drag file here") is **hidden on coarse pointers**.
  - A range slider gets a visible hint.
  - Alert headings should **start with the alert type**.

### 3.3 Adobe Spectrum 2

- The token data is Apache-2.0 [A1]. Every size token has a **desktop and a mobile value**, and mobile is about 1.2–1.25× larger. That is a platform scale, not a breakpoint.
- **CJK is a first-class token set.** Body CJK line height is 1.7 (`cjk-line-height-200`) against 1.5 for Latin. **CJK emphasis is extra-bold weight, while Latin emphasis is italic** [A1, A2].
- Headings use extra-bold weight. Button radii are half the button height, so buttons are pills. Medium corners grow with component size: 6, 7, 8, 9, 10 px [A1].

### 3.4 HarmonyOS / OpenHarmony

- Huawei's design site is client-rendered and gave no numbers to the fetcher [H2]. The **OpenHarmony system resource package** is Apache-2.0 and supplies the values in the table [H1]. Two things are notable:
  - The radius scale is large and soft: a 20 vp button and a 24 vp card.
  - Text tiers are expressed as alpha. At 0.4 alpha (tertiary text) black on white is **#999, 2.85:1**, which fails AA (my calculation).
- **[unverified]:**
  - Touch targets of 48 × 48 vp recommended and a 40 × 40 vp floor, reported second-hand by sspai [H3].
  - Breakpoints of sm 320, md 520 and lg 840 vp, from a developer-blog summary [H4].

### 3.5 WeChat mini-program guidelines and WeUI

- Principles: 友好礼貌, 清晰明确, 便捷优雅, 统一稳定 [W1].
- Layout and navigation [W1]:
  - Secondary pages have a back control at top left.
  - The **capsule menu at top right is reserved** and cannot be customised, so nothing interactive may sit next to it.
  - Use **2–5 tabs, preferably no more than 4**, and **only one tab bar per page**.
  - The design baseline width has moved from 375 px with fixed scaling to **390 px with responsive layout**.
  - Touch targets are **7–9 mm**.
- Feedback and loading [W1]:
  - Prefer **local** loading. A modal loader is for global operations only.
  - Long loads get a **cancel action and a progress bar**.
  - Show **no more than one loading animation per page**.
  - Toasts disappear after **1.5 s**, and the icon toast is **never used for errors**.
  - Form errors are explained **at the top of the form, with the failing fields marked**.
- **WeUI care mode** [W2] is a second theme set by `data-weui-mode="care"`, with light and dark variants. It raises the brand green from `#07C160` (**2.38:1** under white text) to `#018942` (**4.51:1**) and blue from `#10AEFF` (2.46:1) to `#007DBB` (4.52:1). Secondary text goes from 0.55 to 0.6 alpha and tertiary from 0.3 to 0.42 (2.12 → 3.03:1). The ratios are my calculation. Care mode is a working example of an "accessible theme" designed to sit just past each threshold.

### 3.6 Ageing-friendly (适老化) specification, a Chinese regulatory floor

- Shanghai issued Notice 沪经信推〔2021〕209号 under MIIT's special action plan, with the 上海市互联网适老化和无障碍设计规范 as Annex 4 [R1]. The Shanghai text was read. **MIIT's national specification itself was not fetched.** Its clauses include:
  - Mobile web offers at least one large-type mode at **≥18 dp/pt**. Ageing-friendly app screens set primary text at **≥18 dp/pt**.
  - Text can be enlarged **to 200%** with no loss.
  - Line spacing is **≥1.3**, and paragraph spacing exceeds line spacing by at least 1.3×.
  - Contrast is **≥4.5:1, or 3:1 above 18 dp/pt**. That is a different large-text threshold from WCAG.
  - In ageing-friendly mode, main targets are **60 × 60 dp/pt**, and **44 × 44** elsewhere.
  - Pop-ups have a close button **only at top-left, top-right or bottom-centre, with a target of at least 44 × 44**.
  - **No ads, random pop-ups or "inducement" buttons** in ageing-friendly mode.
  - Layout is flat, "avoiding shadows, perspective, texture".
- The repo cites GB/T 37668-2019 but has nothing on 适老化.

### 3.7 Ant Design 6 (6.0 in November 2025; 6.7.2 on 2026-11-23)

- v6 turns **CSS variables on by default** and drops IE. Its semantic `classNames`/`styles` slots replace the old per-part style props. `default`/`middle` sizes are renamed `medium`. The blurred mask, on by default in 6.0–6.2, has been **off by default since 6.3** [D2].
- 6.5.0 (2026-06-27) published a **`DESIGN.md` in the Google design.md format**, plus MCP and CLI agent docs. 6.6.0 added a shared `focusOutline` token, and 6.7.0 added a global `variant` [D3].
- The `DESIGN.md` [D1] is directly usable by agents:
  - Four values: Natural, Certain, Meaningful, Growing.
  - Weights **400 and 600 only**, with no 100–300, no 700+ and no italics in chrome. Selected states are shown with colour and stroke, not weight.
  - A **three-layer surface model** (layout `#F5F5F5`, container `#FFF`, elevated `#FFF` with a shadow).
  - Pills are only for avatars, badges and dots, never buttons or tags.
  - "Mixing radii on adjacent elements is a smell."
  - Preset hues are only for tags and charts.
  - One primary per decision.
  - **No zebra striping**: rows highlight on hover.
  - "Don't invent custom cubic-bezier curves."
- The same file says **white on `#1677FF` falls below AA** (4.10:1, my calculation) and tells strict-accessibility projects to darken `colorPrimary`. Its default font stack has **no CJK family** [D1], which confirms I18N-01's rule against relying on Ant's stack.
- Ant Design X 2 is the AI-chat companion for v6 [D4].

### 3.8 shadcn/ui, Base UI, React Aria, Tailwind v4 and Catalyst

- **shadcn admits the default look.** Its December 2025 changelog says: "somewhere along the way, all apps started looking the same" [C3]. `npx shadcn create` now **rewrites component code**, not only colours, into one of **eight styles** [C3–C6]:
  - **Vega:** classic.
  - **Nova:** reduced padding.
  - **Maia:** soft and rounded.
  - **Lyra:** boxy, mono-friendly.
  - **Mira:** dense.
  - **Luma:** "Inspired by macOS Tahoe, minus the glass".
  - **Rhea:** compact Luma.
  - **Sera:** editorial, with serif headings, square corners, uppercase tracking and underlined controls.
- Rhea's rationale is a rule worth copying: density is done by changing component sizes, **never by changing the `--spacing` multiplier**, so that `p-2` means the same thing everywhere [C5].
- **Base UI has been shadcn's default base since 2026-07-02** (Base UI 1.0 shipped on 2025-12-11 and was at 1.9.0 in October 2026). **React Aria became a third base on 2026-07-17** [C7, C8, B1].
- Other shadcn releases [C9–C11]:
  - **Typeset** (2026-07-10) is one CSS file that styles rendered HTML and markdown with three controls: size, leading and flow. Chat uses 1.6/1em, docs 15 px/1.75/1.5em, and it is streaming-safe.
  - **Pointer cursor** (2026-04-25) is an opt-in.
  - **AI Elements, Trace and Code Block** (October 2026).
- Validation timing differs by library:
  - **React Aria** shows errors "after the value is committed (e.g. on blur), or when the form is submitted". Server errors appear on set and clear when the field is edited [B2].
  - **Base UI** defaults to `validationMode: onSubmit` and revalidates on change afterwards [B3].
- **Tailwind v4** [T1] gates `hover:` behind `@media (hover: hover)` and advises treating hover "as an enhancement". Buttons get `cursor: default`, the default ring is 1 px and the default border colour is `currentColor`.
- **Catalyst** targets Tailwind v4 with Headless UI and Motion, and recommends Inter [T2]. It is licensed under Tailwind Plus, which forbids redistributing a UI kit or a public collection of its components [T3].

### 3.9 Apple HIG changes since 2026-10-01

The HIG change log [AP1] has three dated entries after note 05:
- **2026-10-13:** Widgets and Live Activities.
- **2026-10-28:** **touch input on macOS** (Designing for macOS, Gestures, Pointing devices) and app-icon format options.
- **2026-11-06:** resources only.

Two web-relevant rules come from 2026-10-28 [AP2, AP3]:
- Use "larger tap targets and controls that expand on touch… while keeping control size and density the same" for pointer users.
- **Controls revealed on hover need a touch path.** Reveal them on a tap in their general area, hide them again after a few seconds, and put essential ones in a context menu. Do not add touch support for static tooltips.

### 3.10 Other systems since 2026-10-01

- **GOV.UK Frontend 6.6.0** (2026-10-15) added Character count `countType`, which counts user-perceived characters or words with `Intl.Segmenter`. `maxwords` is deprecated [G1].
- **Carbon** shipped v11.118–v11.121 (October–November 2026). Its home page now trails **Carbon v12** ("the next major evolution of Carbon's visual direction") with no date, alongside **Carbon MCP** and **Carbon for AI**, which includes an AI label [K1].
- **TDesign** shipped `@tdesign-react/chat` 1.2.0 (2026-11-30) [TD1].
- **Material 3, Fluent 2, Atlassian, Primer, Polaris:** package releases were found but **no dated guideline change** after 2026-10-01. Fluent's "What's new" page carries no dates [F1], and M3's client-rendered site could not be reached.

## 4. Where they agree: safe defaults

1. **A 4 px base with an 8 px rhythm still holds** in the new systems: SLDS, Spectrum, USWDS and Ant. OpenHarmony uses 2 vp steps up to 24 [S1, A1, U1, D1, H1].
2. **Body line height of 1.5** (SLDS, Spectrum, Primer Brand), headings at **1.1–1.3** shrinking as size grows (Spectrum 1.3, Primer Brand 1.3 → 1.1), and **CJK about 0.2 taller** (Spectrum 1.7 against 1.5) [S1, A1, P1].
3. **Body size depends on context, not on the brand.** Enterprise consoles use **13–14** (SLDS 13, Ant 14). Consumer and mobile use **16–17** (Spectrum body-m 16, OpenHarmony body1 16 fp, WeChat 17 pt) [S1, D1, A1, H1, W1].
4. **Density is a set of tokens switched as a whole**, not ad-hoc padding: SLDS comfy/compact, Spectrum desktop/mobile, Ant `compactAlgorithm`, shadcn styles [S1, A1, D1, C5].
5. **Text tiers are expressed as alpha over the surface** (Ant, WeUI, OpenHarmony). Every system's **tertiary or placeholder tier fails 4.5:1** on white: Ant 0.45 = 3.36, WeUI 0.3 = 2.12, OpenHarmony 0.4 = 2.85 (my arithmetic) [D1, W2, H1]. Only primary and secondary tiers may carry meaning.
6. **Default brand blues and greens often fail under white text.** Ant `#1677FF` is 4.10, WeChat `#07C160` 2.38, WeUI blue 2.46. Accessible variants are darker shades of the same hue (WeUI care mode) [D1, W2].
7. **Hover is an enhancement.** Tailwind v4 gates `hover:`, Apple's October 2026 macOS touch guidance asks for touch paths to hover-revealed controls, and USWDS hides drag wording on coarse pointers [T1, AP3, U6].
8. **Systems now ship agent-facing artefacts**: Ant `DESIGN.md` plus MCP, Carbon MCP, the shadcn MCP and registry [D3, K1, C12]. The skill's DESIGN.md convention matches where the industry is going.
9. **Flat by default, shadows for floating layers.** Ant says it in so many words, and the 适老化 spec asks for flat layouts [D1, R1].
10. **Errors are summarised at the top and marked on the field** (WeChat), matching GOV.UK's error summary [W1].

## 5. What the earlier notes and knowledge files are missing

1. **Four whole systems:** SLDS 2, USWDS, Spectrum 2 and HarmonyOS/OpenHarmony are absent from the knowledge files. USWDS and Spectrum appear only in the landscape and traceability notes.
2. **WeChat and mini-program conventions.** Note 05 mentions mini-programs only in passing. Most Chinese consumer web UI ships inside WeChat, so the capsule reserve, tab-count limits, one tab bar per page, the 390 px baseline, toast rules and the one-loader rule are all missing (DSYS-005, DSYS-006, DSYS-007).
3. **适老化 / care mode.** There is no profile for the most common Chinese regulatory accessibility requirement: 18 dp/pt large type, 60 px elderly-mode targets, fixed close-button positions, and no ads or inducement buttons (DSYS-004).
4. **Ant Design is still described from v5.** The repo misses v6's CSS-variable default, the blurred mask turned off from 6.3, `DESIGN.md`, `focusOutline`, and Ant's own admission that its primary blue fails AA (DSYS-003, DSYS-022).
5. **The shadcn landscape changed after the earlier notes:** the eight styles, Base UI as default, React Aria as a base, and typeset. The anti-slop tells in the repo target the Vega/Radix default look. They should also recognise the other seven styles, which are now equally common defaults (DSYS-021).
6. **Marketing-page section tokens.** `reference-grade.md` relies on observed values. Primer Brand provides MIT-licensed tokens for the same thing (§2; DSYS-013).
7. **Hover-only affordances.** No rule yet requires a non-hover path. Three sources dated 2025–2026 now point the same way (DSYS-001).
8. **Alpha text tiers.** COL rules check contrast, but none warns that tertiary alpha tiers in Chinese systems fail by construction (DSYS-002).
9. **Agent-facing artefacts** (MCP servers, DESIGN.md, llms.txt) are now published by the systems themselves. The skill could read them when a project uses that system (DSYS-022).
10. **Changes since 2026-10-01:** Apple macOS touch input (2026-10-28), GOV.UK Frontend 6.6 `countType`, Carbon's v12 teaser and MCP, and Ant 6.7. USWDS 3.14 predates the window but is not in the repo either.

## 6. Licences for reusing tokens or text

| Source | Licence | Reuse |
|---|---|---|
| Spectrum design data (tokens) | Apache-2.0 [A1] | values with attribution. The doc site's text licence was not checked, so paraphrase it. |
| OpenHarmony system resources | Apache-2.0 (LICENSE file) [H1] | values OK. Huawei's HarmonyOS design site and the HarmonyOS Sans licence are separate (see note 05 §2.16). |
| WeUI | MIT, except listed third-party parts [W2] | values OK. WeChat guideline text: paraphrase. |
| Ant Design incl. `DESIGN.md` | MIT (repo) | values OK. The `DESIGN.md` prose is in an MIT repo, but quote sparingly. |
| SLDS | `salesforce-ux/design-system` is BSD-3-Clause. **`design-system-md-docs` (the Cosmos token JSON) declares no licence** [S1] | take ideas and individually cited values only. Do not copy the file. |
| USWDS | GSA work is public domain in the US and CC0 worldwide. Bundled fonts and icons keep OFL or Apache [U7] | the most reusable text and tokens in this survey |
| Primer Brand | MIT [P1] | values OK |
| shadcn/ui, Base UI | MIT; React Aria/Spectrum code Apache-2.0 | code and values OK |
| Tailwind Plus / Catalyst | commercial. No UI kits and no public redistribution [T3] | never vendor Catalyst code into the skill |
| Shanghai 适老化 notice | government document [R1] | cite and paraphrase |

## 7. Limits and unverified items

- HarmonyOS target sizes and breakpoints are second-hand [H3, H4]. Huawei's design pages are client-rendered and yielded no numbers.
- The 适老化 clauses were read in Shanghai's specification, not in MIIT's national text. The Shanghai notice says it follows MIIT's action plan, but the national clause numbers are [unverified].
- SLDS dark mode: the tokens exist, but the ship status was not confirmed.
- Material 3: m3.material.io could not be reached, so guideline changes after 2026-10-01 cannot be ruled out. The same applies to Atlassian, Primer and Polaris guidance (only package versions were checked).
- WeChat colours, list and form specs are images on the guideline page [W1]. The numbers above come from WeUI source instead.
- The USWDS default body size and the Spectrum doc-site text licence were not stated on the pages read.

## 8. Sources

- **[S1]** SLDS Cosmos global tokens (flat JSON): https://github.com/salesforce-ux/design-system-md-docs/blob/main/docs-site/cosmos.global.tokens.flat.json
- **[S2]** Trailhead, Explore SLDS 2: https://trailhead.salesforce.com/content/learn/modules/salesforce-lightning-design-system-2-for-developers/explore-salesforce-lightning-design-system-2
- **[S3]** Salesforce, "What is SLDS 2" (2025-02-20): https://www.salesforce.com/blog/what-is-slds-2/
- **[U1]** USWDS spacing units: https://designsystem.digital.gov/design-tokens/spacing-units/
- **[U2]** Line height: https://designsystem.digital.gov/design-tokens/typesetting/line-height/
- **[U3]** Measure: https://designsystem.digital.gov/design-tokens/typesetting/measure/
- **[U4]** Colour grades: https://designsystem.digital.gov/design-tokens/color/overview/
- **[U5]** Font tokens: https://designsystem.digital.gov/design-tokens/typesetting/font/
- **[U6]** USWDS 3.14.0 release notes: https://github.com/uswds/uswds/releases/tag/v3.14.0
- **[U7]** USWDS licence: https://github.com/uswds/uswds/blob/develop/LICENSE.md
- **[A1]** Spectrum design data tokens: https://github.com/adobe/spectrum-design-data/tree/main/packages/tokens/src (`layout.json`, `typography.json`, `body.json`, `heading.json`, `color-aliases.json`)
- **[A2]** Spectrum token docs: https://opensource.adobe.com/spectrum-design-data/tokens
- **[H1]** OpenHarmony system resources: https://github.com/openharmony/global_system_resources/blob/master/systemres/main/resources/base/element/float.json
- **[H2]** HarmonyOS design concepts: https://developer.huawei.com/consumer/cn/doc/design-guides/design-concepts-0000001795698445
- **[H3]** sspai (second-hand): https://sspai.com/post/112882
- **[H4]** 51CTO (second-hand): https://ost.51cto.com/posts/22328
- **[W1]** WeChat mini-program design guidelines: https://developers.weixin.qq.com/miniprogram/design/
- **[W2]** WeUI theme variables, including care mode: https://github.com/Tencent/weui/tree/master/src/style/base (`theme/less-vars/light.less`, `care-light.less`, `theme/index.less`, `variable/weui-button.less`)
- **[R1]** Shanghai 沪经信推〔2021〕209号 with Annex 4 specification (PDF): https://www.sheitc.sh.gov.cn/cmsres/c8/c85e4ab9fffd4e65a5640b2cd5973862/525f164319b1c6a0a6d3ade45dc2ec88.pdf
- **[D1]** Ant Design `DESIGN.md`: https://github.com/ant-design/ant-design/blob/master/DESIGN.md
- **[D2]** antd v6 migration: https://ant.design/docs/react/migration-v6
- **[D3]** antd changelog: https://ant.design/changelog
- **[D4]** Ant Design X v2 migration: https://x.ant.design/docs/react/migration-v2
- **[C1]** shadcn theming: https://ui.shadcn.com/docs/theming
- **[C2]** shadcn changelog: https://ui.shadcn.com/docs/changelog
- **[C3]** `npx shadcn create` (2025-12-12): https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2025-12-shadcn-create.mdx
- **[C4]** Luma: https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-03-luma.mdx
- **[C5]** Rhea: https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-05-rhea.mdx
- **[C6]** Sera: https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-04-sera.mdx
- **[C7]** Base UI as the default: https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-07-base-ui-default.mdx
- **[C8]** React Aria base: https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-07-react-aria.mdx
- **[C9]** Typeset: https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-07-typeset.mdx
- **[C10]** AI Elements: https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-10-ai-elements.mdx
- **[C11]** Pointer cursor: https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-04-pointer-cursor.mdx
- **[C12]** shadcn CLI 3.0 and MCP (August 2025 entry): https://ui.shadcn.com/docs/changelog
- **[B1]** Base UI v1.0.0: https://base-ui.com/react/overview/releases/v1-0-0.md
- **[B2]** React Aria forms: https://react-aria.adobe.com/forms
- **[B3]** Base UI forms: https://base-ui.com/react/handbook/forms
- **[T1]** Tailwind v4 upgrade guide: https://tailwindcss.com/docs/upgrade-guide
- **[T2]** Catalyst docs: https://catalyst.tailwindui.com/docs
- **[T3]** Tailwind Plus licence: https://tailwindcss.com/plus/license
- **[P1]** Primer Brand typography tokens: https://github.com/primer/brand/blob/main/packages/design-tokens/src/tokens/functional/typography/typography-responsive.json and sizes: https://github.com/primer/brand/blob/main/packages/design-tokens/src/tokens/functional/size/size.json
- **[P2]** Primer Brand section tokens: https://github.com/primer/brand/blob/main/packages/design-tokens/src/tokens/functional/components/section/section.json
- **[P3]** Primer Brand Section CSS: https://github.com/primer/brand/blob/main/packages/react/src/Section/Section.module.css
- **[AP1]** Apple HIG change log: https://developer.apple.com/design/whats-new/
- **[AP2]** Designing for macOS: https://developer.apple.com/design/human-interface-guidelines/designing-for-macos
- **[AP3]** Pointing devices: https://developer.apple.com/design/human-interface-guidelines/pointing-devices
- **[G1]** GOV.UK Frontend v6.6.0: https://github.com/alphagov/govuk-frontend/releases/tag/v6.6.0
- **[K1]** Carbon home (v12 teaser, MCP, Carbon for AI): https://www.carbondesignsystem.com/ and releases: https://github.com/carbon-design-system/carbon/releases
- **[TD1]** TDesign React releases: https://github.com/Tencent/tdesign-react/releases
- **[F1]** Fluent 2, What's new: https://fluent2.microsoft.design/get-started/whatisnew

## 9. Conflicts and proposed resolutions

These are choices an agent must make deliberately. Rows are numbered 1–10 so they do not clash with the bracketed source keys.

| # | Choice | Positions | Proposed resolution |
|---|---|---|---|
| 1 | **Button shape** | Pill: Spectrum 2 (radius = half height), HarmonyOS (20 vp), M3. Small radius: Ant 6, SLDS 4–8, Atlassian 6 [A1, H1, D1, S1] | Record it as a profile decision. Never mix pill and rounded-rectangle buttons. Follow Ant's rule that adjacent radii do not clash (DSYS-015). |
| 2 | **Validation timing** | On commit/blur: React Aria. On submit: Base UI, GOV.UK. Errors at the top: WeChat [B2, B3, W1] | Keep the repo's submit-first default (note 05 C4). If the stack is React Aria, override it or note the deviation. |
| 3 | **Toast lifetime** | WeChat 1.5 s; SLDS 4.8 s / 9.6 s [W1, S1] | Toasts never carry errors or the only copy of information (WeChat agrees). Time-limited content needs WCAG 2.2.1 handling, so default to SLDS-length timers or persistence (DSYS-007). |
| 4 | **Large-text threshold** | WCAG 24 px / 18.66 px bold; 适老化 ">18 dp/pt" [R1] | Gate on WCAG, and mark the 适老化 threshold as a zh-CN regulatory profile item (DSYS-004). |
| 5 | **Target floor** | WCAG 24; Apple, Primer Brand coarse and 适老化 general 44; WeChat 7–9 mm; 适老化 elderly mode 60 [R1, P1, W1] | Keep ≥24 absolute and 44 for touch. Add a 60 px "care" profile (DSYS-004). |
| 6 | **Cursor on buttons** | `cursor: default` (Tailwind v4, browsers) vs opt-in pointer (shadcn) [T1, C11] | Either is acceptable. Be consistent, and never use the cursor as the only affordance. |
| 7 | **Modal initial focus** | USWDS: first enabled footer button [U6]; elsewhere usually the first focusable element or the heading | Focus the least destructive control or the dialog heading. Never auto-focus a destructive confirm button (DSYS-019). |
| 8 | **Emphasis in CJK** | Spectrum: extra-bold; repo I18N-08: no italics, emphasis marks or weight [A1] | Consistent with I18N-08. Add Spectrum as a source and allow weight (DSYS-011). |
| 9 | **Measure unit** | ex (USWDS 44–88) vs ch (SLDS 45/60) [U3, S1] | Measure in rendered characters. Unit tokens differ by font (DSYS-012). |
| 10 | **Mobile scale** | Spectrum makes everything ~1.2× larger on mobile; GOV.UK v6 raised small-screen sizes; Ant and SLDS do not scale [A1] | Base it on the input mode (coarse pointers get the larger set), not on viewport width alone (DSYS-023). |

## 10. Adopt list

| ID | Practice | Category | Verify | Sources | Licence |
|---|---|---|---|---|---|
| DSYS-001 | Any control or information revealed only on `:hover` also has a focus or tap path and, where essential, a menu path, and hover styles sit behind `@media (hover: hover)`. | gate | Static CSS scan for `:hover` rules that reveal content via `display`, `visibility` or `opacity`, plus a runtime focus and tap probe | https://developer.apple.com/design/human-interface-guidelines/pointing-devices ; https://tailwindcss.com/docs/upgrade-guide ; https://github.com/uswds/uswds/releases/tag/v3.14.0 | ideas only; MIT; CC0 |
| DSYS-002 | Text at alpha below 0.55 on light surfaces, or any text tier under 4.5:1, is used only for placeholders and decoration, never for labels, help text or values. | gate | Computed contrast per text node, cross-checked against the node's role | https://github.com/ant-design/ant-design/blob/master/DESIGN.md ; https://github.com/Tencent/weui/tree/master/src/style/base ; https://github.com/openharmony/global_system_resources/blob/master/systemres/main/resources/base/element/float.json | MIT; Apache-2.0, notice |
| DSYS-003 | White text on the primary fill reaches 4.5:1, and when it does not the same hue is darkened (WeUI care style) rather than the hue changed. | gate | Computed contrast of text on the primary fill; hue difference between old and new fill | https://github.com/ant-design/ant-design/blob/master/DESIGN.md ; https://github.com/Tencent/weui/tree/master/src/style/base | MIT |
| DSYS-004 | A switchable zh-CN `care` (适老化) profile sets primary text ≥18 px, main targets 60 px, close buttons only at top-left, top-right or bottom-centre and ≥44 px, no ads, pop-ups or inducement buttons, and flat surfaces. | profile | Profile tokens present; runtime target and close-button measurement with the profile on | https://www.sheitc.sh.gov.cn/cmsres/c8/c85e4ab9fffd4e65a5640b2cd5973862/525f164319b1c6a0a6d3ade45dc2ec88.pdf ; https://github.com/Tencent/weui/tree/master/src/style/base | government document, cite and paraphrase; MIT |
| DSYS-005 | A WeChat-hosted profile keeps the top-right capsule area free, uses 2–5 tabs (preferably ≤4) and one tab bar per view, designs at a 390 px baseline, and gives secondary pages a back control. | profile | Layout probe at 390 px: no interactive element in the capsule area, tab count, tab-bar count, back control present | https://developers.weixin.qq.com/miniprogram/design/ | ideas only |
| DSYS-006 | Loaders are local first, at most one animated loader shows per view, long loads offer cancel plus progress, and no full-screen modal loader is used for a local action. | gate | Runtime DOM count of spinners and `aria-busy` regions during a load | https://developers.weixin.qq.com/miniprogram/design/ | ideas only |
| DSYS-007 | Toasts never carry errors or the only copy of information, and auto-dismissing toasts last at least about 5 s or until dismissed. | gate | Static check of toast component props plus copy review of toast messages | https://developers.weixin.qq.com/miniprogram/design/ ; https://github.com/salesforce-ux/design-system-md-docs/blob/main/docs-site/cosmos.global.tokens.flat.json | ideas only |
| DSYS-008 | Compact modes change control heights and gaps through tokens, and the base spacing unit (`--spacing`) is never redefined per mode. | gate | Static check that `--spacing` and the spacing root stay constant across themes and density modes | https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-05-rhea.mdx ; https://github.com/salesforce-ux/design-system-md-docs/blob/main/docs-site/cosmos.global.tokens.flat.json ; https://github.com/ant-design/ant-design/blob/master/DESIGN.md | MIT; ideas only |
| DSYS-009 | Durations come from a small named set (e.g. 50, 100, 200 and 400 ms as in SLDS, or 100, 200 and 300 ms as in Ant), and no custom cubic-bezier is used outside the token set. | gate | Static CSS audit of distinct durations and easings against the token set | https://github.com/salesforce-ux/design-system-md-docs/blob/main/docs-site/cosmos.global.tokens.flat.json ; https://github.com/ant-design/ant-design/blob/master/DESIGN.md | ideas only; MIT |
| DSYS-010 | CJK body line height is at least the Latin body line height plus 0.2 (Spectrum 1.7 against 1.5), supporting I18N-05 with a second source. | knowledge | Computed `line-height` on `:lang(zh)` body text against Latin body text | https://github.com/adobe/spectrum-design-data/tree/main/packages/tokens/src | Apache-2.0, notice |
| DSYS-011 | Emphasis in CJK text may use a heavier weight (Spectrum extra-bold) as an allowed alternative under I18N-08. | knowledge | Static review of emphasis styles on `:lang(zh)` | https://github.com/adobe/spectrum-design-data/tree/main/packages/tokens/src | Apache-2.0, notice |
| DSYS-012 | Prose is 45–60 ch wide and headings 20–35 ch (SLDS), cross-checked against the USWDS 64–72 ex range. | knowledge | Computed width in rendered characters per text block | https://github.com/salesforce-ux/design-system-md-docs/blob/main/docs-site/cosmos.global.tokens.flat.json ; https://designsystem.digital.gov/design-tokens/typesetting/measure/ | ideas only; CC0 |
| DSYS-013 | Marketing sections use a padding ladder of 48 → 64 → 96 ("normal") or 64 → 80 → 128 ("spacious") px at below 768, from 768 and from 1024 px, inside a 1280 px container, giving `reference-grade.md` §2.2 a licensed token source. | knowledge | Computed `padding-block` per section at the three widths | https://github.com/primer/brand/blob/main/packages/design-tokens/src/tokens/functional/components/section/section.json | MIT, notice |
| DSYS-014 | On persuade pages the largest heading scales 40 → 56 → 64 px with line height 1.1–1.15, while body stays at 16/1.5. | knowledge | Computed styles of the largest heading and body at three widths | https://github.com/primer/brand/blob/main/packages/design-tokens/src/tokens/functional/typography/typography-responsive.json | MIT, notice |
| DSYS-015 | Adjacent elements do not mix radius families, pills are reserved for one role (buttons, or avatars and badges, never both), and nested radii are concentric. | gate | Static radius inventory per component tree | https://github.com/ant-design/ant-design/blob/master/DESIGN.md ; https://github.com/adobe/spectrum-design-data/tree/main/packages/tokens/src | MIT; Apache-2.0, notice |
| DSYS-016 | Surfaces come in three layers (layout, container, elevated), elevated surfaces differ by shadow in light themes or tone in dark themes, and no `#fff` or `#fafafa` is hard-coded outside tokens. | gate | Static token-conformance check of surface colours | https://github.com/ant-design/ant-design/blob/master/DESIGN.md | MIT |
| DSYS-017 | Dense tables have no zebra striping by default, highlight the row on hover or focus, and put the header row on a container tone (a project choice, sourced from Ant). | knowledge | Static check of table row styles | https://github.com/ant-design/ant-design/blob/master/DESIGN.md | MIT |
| DSYS-018 | Length limits and counters count user-perceived characters with `Intl.Segmenter`, especially for CJK and emoji. | gate | Runtime: type "👩‍👩‍👧中文" and compare the counter with the grapheme count | https://github.com/alphagov/govuk-frontend/releases/tag/v6.6.0 | MIT |
| DSYS-019 | Breadcrumbs wrap instead of truncating, accordion icons sit at the start, and modals open with focus on a safe control, never a destructive one. | gate | Runtime check at 200% and 400% zoom, plus the focused element after a modal opens | https://github.com/uswds/uswds/releases/tag/v3.14.0 | CC0 |
| DSYS-020 | Alert headings start with the alert type ("Error: …", "Warning: …"), so status is not carried by colour alone. | gate | Copy lint on alert headings | https://github.com/uswds/uswds/releases/tag/v3.14.0 | CC0 |
| DSYS-021 | The anti-slop "default look" signatures cover all eight shadcn styles (Vega, Nova, Maia, Lyra, Mira, Luma, Rhea, Sera), not only Vega/Radix. | knowledge | Fingerprint of class and radius patterns tested against a fixture for each style | https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2025-12-shadcn-create.mdx ; https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-03-luma.mdx ; https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-05-rhea.mdx ; https://github.com/shadcn-ui/ui/blob/main/apps/v4/content/docs/changelog/2026-04-sera.mdx | MIT |
| DSYS-022 | When a project depends on antd, Carbon or shadcn, the system's own `DESIGN.md`, MCP server or registry is read before any token is invented. | workflow | Process review: the run log shows the artefact read before tokens were written | https://github.com/ant-design/ant-design/blob/master/DESIGN.md ; https://ant.design/changelog ; https://www.carbondesignsystem.com/ ; https://ui.shadcn.com/docs/changelog | MIT; ideas only |
| DSYS-023 | On coarse-pointer devices controls take a larger height set (Spectrum 24/32/40/48 → 30/40/50/60), applied progressively with `any-pointer: coarse` (consistent with note 05 C21). | knowledge | Runtime emulation of a coarse pointer and measurement of control heights | https://github.com/adobe/spectrum-design-data/tree/main/packages/tokens/src | Apache-2.0, notice |
| DSYS-024 | Palette authoring may use the USWDS grade-distance shortcut (a grade gap ≥50 means AA text, ≥70 means AAA), while the gate still computes real ratios. | knowledge | Authoring aid only: the contrast gate's computed ratios decide | https://designsystem.digital.gov/design-tokens/color/overview/ | CC0 |
