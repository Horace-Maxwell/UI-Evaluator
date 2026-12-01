# 14 — Frontend craft references: what a hand-built HTML/CSS/JS page needs

- Date: 2026-12-01
- ID prefix for adopted items: `FCRAFT-`
- Status: complete first pass (survey; written for the rewrite planned on 2026-12-01)

## 1. Scope and method

**Scope.** The craft references that make plain hand-written pages look and behave professionally, compared with UI-Evaluator's knowledge files (`skills/ui-evaluator/references/knowledge/{typography,layout,color,motion,shape-depth,components-states,cjk}.md`) and `skills/ui-evaluator/assets/base/reference.css`. "Repo" below means those files as read on 2026-12-01.

**Method.** Each practice was checked against its primary source and against the repo files. Baseline statuses come from the web-features explorer (web-platform-dx), fetched 2026-12-01, unless stated otherwise. **[unverified]** marks single-source, secondary-source or conflicting claims. Coverage key: **Covered**, **Partial** (the idea is there but the numbers or mechanism are missing), **Gap**.

**Headline.** The repo's typography, colour roles, motion timing, CJK and form-copy rules are already deep, and most of Butterick, Kowalski, Rauno, clreq and GOV.UK is in them. What it lacks is the **platform layer**: Core Web Vitals budgets, intrinsic layout primitives, fluid space, and the 2024–2026 CSS features that change which tasks are easy without JavaScript. `reference.css` is written in a 2022 idiom: duplicated dark-mode token blocks, media-query breakpoints for component layout, and stepped band padding.

## 2. Concrete, checkable practices (27)

### 2.1 Performance and loading

**FCRAFT-001. Meet the Core Web Vitals at the 75th percentile.** LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1, measured at p75 of page loads, separately for mobile and desktop. INP replaced FID as a stable metric in 2024. "Poor" starts above 4.0 s for LCP and above 500 ms for INP. Sources: https://web.dev/articles/vitals, https://web.dev/articles/optimize-inp. **Repo: Gap.** No file states these budgets; CLS appears only in the font-swap rule (TYP-18).

**FCRAFT-002. Make the LCP image discoverable and high-priority.**
- Put its `src`/`srcset` in the initial HTML, never in JS-inserted markup or `data-src`.
- Add `fetchpriority="high"` to that image, and to no more than one or two images per page.
- Never put `loading="lazy"` on the LCP image.
- Use `fetchpriority="low"` for early but hidden images, such as off-screen carousel slides.
- Serve it from the page's own origin where possible, in AVIF or WebP, at the size it renders.
- If CSS or JS references the image, add `<link rel="preload" as="image" fetchpriority="high">`.
- Rough subpart split: TTFB about 40%, load delay under 10%, load duration about 40%, render delay under 10%.

Source: https://web.dev/articles/optimize-lcp. **Repo: Gap.**

**FCRAFT-003. Reserve space for everything that loads late.**
- Set `width` and `height` on every `<img>` and `<video>`, with `height: auto` in CSS. Where that is impossible, use `aspect-ratio`.
- Give every `srcset` candidate the same aspect ratio. Put dimensions on `<picture><source>` when art direction changes the crop.
- Give embeds, iframes and banners a `min-height` or `aspect-ratio` sized to the smallest expected content. Keep a placeholder when the slot comes back empty.
- Put late content lower on the page. Make the page eligible for bfcache.

Source: https://web.dev/articles/optimize-cls. **Repo: Partial.** "Every image has width, height and alt" is in `reference-grade.md`. Same-ratio `srcset`, embed reservation and bfcache are missing. `aspect-ratio`, `srcset` and `fetchpriority` appear nowhere in the knowledge files.

**FCRAFT-004. Keep interactions responsive (INP).**
- Update the UI first, then yield: `requestAnimationFrame(() => setTimeout(work, 0))`.
- Never write styles and then read layout in the same task (layout thrashing).
- Use `content-visibility` for long off-screen sections.
- Keep the DOM flat. Defer non-visual work (saving, counting) until after the paint.

Source: https://web.dev/articles/optimize-inp. The source gives no numeric DOM-size or long-task limit. **Repo: Gap.**

**FCRAFT-005. Self-host fonts when the audience includes mainland China.** Several practitioner and vendor sources report that `fonts.googleapis.com` and `fonts.gstatic.com` are blocked or unreliable there. The usual fix is self-hosted WOFF2 subsets, or system stacks (https://github.com/joway/fonts, https://www.hongkiat.com/blog/google-fonts-china/, https://appinchina.co/does-google-fonts-api-work-in-china). **[unverified: no first-party source; the status changes over time.]** **Repo: Partial.** `cjk.md` covers licensing, `unicode-range` slicing and system families, but not whether the font host can be reached.

### 2.2 Layout and space

**FCRAFT-006. Use intrinsic layout primitives for components, not viewport breakpoints.** Every Layout argues that viewport media queries respond to the window, not to the space a component actually has. Its primitives use content-based thresholds instead (https://every-layout.dev/layouts/):

- **Sidebar.** Sidebar: `flex-basis: 20rem; flex-grow: 1`. Main: `flex-basis: 0; flex-grow: 999; min-inline-size: 50%`. Wrap and `gap` on the parent. The pair stacks when the main column would fall to 50% or less (https://every-layout.dev/layouts/sidebar/).
- **Switcher.** `flex-basis: calc((var(--threshold) - 100%) * 999)` with `--threshold: 30rem`. A quantity query, `> :nth-last-child(n+5), > :nth-last-child(n+5) ~ *`, forces a stack above 4 items (https://every-layout.dev/layouts/switcher/).
- **Others.** Stack, Box, Center, Cluster, Cover (vertically centred hero with header and footer), Grid, Frame (cropped media), Reel (horizontal scroller), Imposter, Icon and Container.

**Repo: Partial.** `reference.css` already uses the Grid primitive (`repeat(auto-fit, minmax(min(100%, 260px), 1fr))`), Cluster and Stack. But `.split` switches at a `900px` media query, and LAY-08 frames layout as "one declared set of breakpoints". `layout.md` never names Sidebar, Switcher, Cover or Reel.

**FCRAFT-007. Use container queries for components that appear at several widths.** Size queries are Baseline Widely available since 2025-08-14 (https://web-platform-dx.github.io/web-features-explorer/features/container-queries). Style queries, `@container style(--x: y)`, are Newly available since 2026-05-19 with Firefox 151 (https://web-platform-dx.github.io/web-features-explorer/features/container-style-queries). **Repo: Partial.** LAY-08 allows container queries but gives no pattern, and the statuses are not recorded.

**FCRAFT-008. Use subgrid so card internals line up across a row.** Titles, prices and buttons in sibling cards align when each card is `grid-row: span N; grid-template-rows: subgrid`. Subgrid is Widely available since 2026-03-15 (https://web-platform-dx.github.io/web-features-explorer/features/subgrid). **Repo: Gap.** The word does not appear anywhere.

**FCRAFT-009. Make space fluid with Utopia space pairs, not stepped breakpoints.**
- Defaults: viewport 360 → 1240 px; base step `s` 18 → 20 px.
- Multipliers: 3xs 0.25, 2xs 0.5, xs 0.75, s 1, m 1.5, l 2, xl 3, 2xl 4, 3xl 6.
- A pair such as `s-l` runs 18 → 40 px in one `clamp()`, for example `--space-s-l: clamp(1.125rem, 0.5625rem + 2.5vw, 2.5rem)`.
- Section padding and gutters use pairs. Component-internal spacing uses single steps.

Source: https://utopia.fyi/space/calculator/. **Repo: Partial.** TYP-11 cites Utopia for type. `reference.css` steps `--band-pad` 64/96/128 px and `--gutter` 20/32 px through two media queries. LAY-01 ("≥ 90% of values on the 4 px scale") would also flag fluid values as off-scale unless clamp-generated tokens are exempted.

### 2.3 Typography

**FCRAFT-010. Butterick's body-text ranges.**
- Size and spacing: 15–25 px on the web; line spacing 120–145% of the size; 45–90 characters per line.
- Paragraphs: a first-line indent of 1–4× the size *or* 4–10 pt between paragraphs, never both.
- Caps: all-caps only for runs under one line, tracked 5–12%. Kerning always on.
- Emphasis: bold or italic, never both, never underline. One space between sentences. Real `…`, dashes, curly quotes and © ™ characters.

Source: https://practicaltypography.com/summary-of-key-rules.html. **Repo: Covered** (TYP-02/03/04/16/20, I18N-12). One tension to record: TYP-03's long-form target of 1.5–1.6 sits above Butterick's 1.2–1.45. That is defensible (WCAG 1.4.8 asks for 1.5) but should be stated as a choice (§5, C1).

**FCRAFT-011. `text-wrap: balance` on headings is now Widely available (2026-11-13).** Chromium balances only blocks of six wrapped lines or fewer (https://developer.chrome.com/docs/css-ui/css-text-wrap-balance; https://web-platform-dx.github.io/web-features-explorer/features/text-wrap-balance). `text-wrap: pretty` is still Limited: Chrome 117 and Safari 26 support it, Firefox does not (https://web-platform-dx.github.io/web-features-explorer/features/text-wrap-pretty). **Repo: Covered** (TYP-15, `reference.css`). Add the ≤ 6-line limit and the statuses.

**FCRAFT-012. Trim text boxes for optical vertical centring.** `text-box: trim-both cap alphabetic` removes the half-leading above the cap height and below the baseline, so text sits optically centred in buttons, badges and icon rows without hand-tuned padding. Status: Limited (Chrome 133, Safari 18.2, no Firefox), so use it only as an enhancement (https://web-platform-dx.github.io/web-features-explorer/features/text-box). **Repo: Gap.**

**FCRAFT-013. Hanging punctuation is not portable.** The explorer lists `hanging-punctuation` as Safari-only (26.5) (https://web-platform-dx.github.io/web-features-explorer/features/hanging-punctuation). Hang a pull-quote's opening mark with a negative `text-indent`, and only in display settings. **Repo: Gap**, minor. **[unverified: the explorer's "Safari 26.5" may refer to a sub-value; older Safari versions supported some values.]**

### 2.4 Colour

**FCRAFT-014. Define each theme token once with `light-dark()`.** `color-scheme: light dark` plus `--ink: light-dark(#1d1d1f, #f5f5f7)` replaces the duplicated `@media (prefers-color-scheme: dark)` token block. With `color-scheme` set on an element, a forced-theme section can also flip its subtree. Widely available since 2026-11-13 (https://web-platform-dx.github.io/web-features-explorer/features/light-dark). **Repo: Gap.** `reference.css` repeats 17 tokens in a dark media block, and `light-dark` appears nowhere.

**FCRAFT-015. Derive states from one accent instead of hand-picking hex values.**
- `color-mix(in oklch, var(--accent) 85%, black)` gives a hover shade. `color-mix()` is Widely available since 2025-11-09 (https://web-platform-dx.github.io/web-features-explorer/features/color-mix).
- Relative colour, `oklch(from var(--accent) calc(l - 0.08) c h)`, does the same. Newly available since 2024-09-16 (https://web-platform-dx.github.io/web-features-explorer/features/relative-color).
- `contrast-color()` picks black or white text for an arbitrary background. Newly available since 2026-04-10 (https://web-platform-dx.github.io/web-features-explorer/features/contrast-color). It only chooses between two colours, so measure the resulting ratio anyway.

**Repo: Partial.** COL-05 asks for OKLCH role tokens, but the derived roles in `reference.css` (`--accent-hover`, `--accent-tint`) are fixed hex values that go stale when the accent changes.

### 2.5 Motion

**FCRAFT-016. Kowalski's small-interaction numbers.**
- Pressed buttons scale to `0.97`.
- Entrances start at scale ≥ 0.9 (his example uses 0.93), never 0.
- Use `ease-out`, preferably a custom curve, for elements entering and exiting.
- Keep UI motion under 300 ms; a 180 ms select feels faster than 400 ms.
- Set `transform-origin` at the trigger.
- Once one tooltip is open, open its neighbours instantly.
- Use `filter: blur(2px)` only as a last resort to hide a rough crossfade.

Source: https://emilkowal.ski/ui/7-practical-animation-tips. **Repo: Covered** (MOT-02/06/10/12/16). The one mismatch: `reference.css` `.btn:active` uses `translateY(1px)` instead of a scale.

**FCRAFT-017. Rauno's interaction physics.**
- Apply the gesture delta immediately; animate only after a threshold.
- Light, reversible actions may trigger mid-gesture; destructive ones only on release.
- Animations must respond to a reversed gesture immediately.
- Don't animate high-frequency actions such as command menus and context menus.
- Animate from the source element.

Source: https://rauno.me/craft/interaction-design. **Repo: Covered** (MOT-08/15/18).

**FCRAFT-018. Write springs and bounces in CSS with `linear()`.** Generate the stops with a tool (Archibald and Argyle's generator, or Easing Wizard). Put a `cubic-bezier` fallback in a custom property and override it inside `@supports (animation-timing-function: linear(0, 1))`; a duplicated `transition` declaration will not fall back, because `var()` is validated by syntax only. Three large springs cost about 1.3 kB gzipped. CSS cannot carry velocity through an interruption, so springs that must retarget still need JS (https://www.joshwcomeau.com/animation/linear-timing-function/). `linear()` is Widely available since 2026-06-11 (https://web-platform-dx.github.io/web-features-explorer/features/linear-easing). **Repo: Partial.** MOT-18 governs when springs are allowed, but `linear(` does not appear.

**FCRAFT-019. Animate entry and exit of top-layer elements in pure CSS.** `@starting-style` (Newly available since 2024-08-06, https://web-platform-dx.github.io/web-features-explorer/features/starting-style) plus `transition-behavior: allow-discrete` on `display` and `overlay` animates a popover or dialog both in and out without JS. Animating to `height: auto` with `interpolate-size: allow-keywords` is Chromium-only (Limited, https://web-platform-dx.github.io/web-features-explorer/features/interpolate-size), so an accordion's height animation must be an enhancement. **Repo: Gap.**

**FCRAFT-020. Page-to-page transitions on a plain multi-page site.**
- Both pages opt in with `@view-transition { navigation: auto; }`.
- Same-origin only; no cross-origin redirects in between.
- Chrome skips the transition if navigation takes longer than 4 s.
- `pageswap` and `pagereveal` events customise the transition. `<link rel="expect" blocking="render">` can hold the first paint, but Chrome warns against render-blocking unless CWV impact is measured.

Source: https://developer.chrome.com/docs/web-platform/view-transitions/cross-document. Status: same-document view transitions are Newly available (since 2025-10-14, Firefox 144). Cross-document is still Limited because Firefox lacks it, which is harmless: browsers without it just navigate (https://web-platform-dx.github.io/web-features-explorer/features/view-transitions, https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions). **Repo: Partial.** Durations are in MOT-10; the mechanism, the reduced-motion wrapper (`@media (prefers-reduced-motion: no-preference)`) and the CWV caveat are not.

**FCRAFT-021. Scroll-driven animations are now cross-browser, so gate them.** `animation-timeline: view()` and `scroll()` became Newly available on 2026-10-27 with Firefox 159 (https://web-platform-dx.github.io/web-features-explorer/features/scroll-driven-animations). Wrap them in `@supports (animation-timeline: view())` and a reduced-motion query, and author the at-rest state as fully visible. **[unverified: single source; earlier forum reports said the feature was behind a Firefox pref.]** **Repo: Partial.** MOT-05 and MOT-21 already require visible-at-rest and ban scroll-listener state; the status date should be updated.

### 2.6 Components and forms

**FCRAFT-022. Prefer native interactive primitives.**
- `popover`: Newly available since 2025-01-27.
- Invoker commands (`<button commandfor="dlg" command="show-modal">`): Newly available since 2025-12-12.
- Exclusive accordions with `<details name="faq">`: Newly available since 2024-09-03.
- `<dialog closedby="any">`: Limited, Safari lacks it.
- Anchor-positioned tooltips: see the conflict note in §5.

Together these replace most toggle, menu and modal JavaScript, with focus and Esc handled by the browser. Sources: https://web-platform-dx.github.io/web-features-explorer/features/popover, https://web-platform-dx.github.io/web-features-explorer/features/invoker-commands, https://web-platform-dx.github.io/web-features-explorer/features/details-name, https://web-platform-dx.github.io/web-features-explorer/features/dialog-closedby. **Repo: Partial.** `popover` and `<dialog>` are mentioned; invoker commands, `details[name]` and `closedby` are not.

**FCRAFT-023. Size fields to the expected answer and pick the right input mechanics.**
- Fixed widths are set in characters (GOV.UK `width-2/3/4/5/10/20`), for postcodes, phone numbers and similar.
- Use `inputmode="numeric"` with `type="text"`. Avoid `type="number"`: it increments on scroll and gives no feedback for non-numeric text.
- Set `spellcheck="false"` on names, emails and reference numbers.

Source: https://design-system.service.gov.uk/components/text-input/.

Adam Silver adds:
- Inputs at least 44 px tall. No floating labels. A single column.
- Don't disable the submit button, don't use live validation, and don't use `maxlength` to block input.
- Use a select box only as a last resort, and avoid `datalist`.
- Turn off autocapitalize and autocorrect on email fields.
- Provide a check-answers step before final submission.

Source: https://adamsilver.io/blog/form-design-from-zero-to-hero-all-in-one-blog-post/. **Repo: Partial.** CMP-16/17/18 and `reference-grade.md` already cover labels, hints, optional marking, validate-on-submit, error summary, one thing per page, "don't disable submit", width matched to the answer and `inputmode`. Missing: `type="number"`, `spellcheck`/`autocapitalize`, `maxlength`, floating labels, `datalist`, check-answers, and the GOV.UK width classes as numbers.

**FCRAFT-024. Auto-grow text fields with `field-sizing: content`.** Cap the growth with `max-block-size` and keep a `min-block-size`. This replaces JS autosize scripts. Newly available in mid-2026 with Firefox 152 and Safari 26.2 (https://web.dev/blog/baseline-digest-jun-2026). **Repo: Gap.**

**FCRAFT-025. Style a native `<select>` only as an enhancement.** `appearance: base-select` gives a fully styleable native select, but it is Limited: Chrome 135 and Safari 27 support it, Firefox does not (https://web-platform-dx.github.io/web-features-explorer/features/customizable-select). Never rebuild a select in `div`s for looks. **Repo: Gap.**

**FCRAFT-026. Scope component styles with `@scope` in single-file pages.** `@scope (.card) to (.card__body) { … }` limits selectors to a subtree, with an optional lower boundary ("donut scope"). It removes the need for BEM-length selectors in hand-written pages. Newly available since 2025-12-09 (https://web-platform-dx.github.io/web-features-explorer/features/scope). **Repo: Gap.**

### 2.7 Imagery, icons and labels

**FCRAFT-027. Information first: icon geometry, purposeful images, labels as a last resort.**

- **Hand-drawn SVG icons on Lucide's grid.** 24 × 24 canvas, ≥ 1 px padding, 2 px centred strokes, round joins and caps, corner radius 2 px (1 px under 8 px), ≥ 2 px between elements, pixel-grid aligned. A blur test checks weight against the circle and square reference icons (https://lucide.dev/guide/design/icon-design-guide). Refactoring UI also advises against enlarging icons drawn small, per a secondary summary (https://readmedium.com/7-practical-tips-for-cheating-at-design-40c736799886) **[unverified wording]**.
- **Images.** NN/g found that users study images that carry information (staff portraits, detailed product shots) and ignore filler stock. On Amazon, 82% of viewing time went to text and only 18% to photos (https://www.nngroup.com/articles/photos-as-web-content/).
- **Labels.** "Labels are a last resort": let format and context identify a value, merge label and value ("12 left in stock"), de-emphasise any labels that remain, and emphasise labels only on spec sheets people scan by label (https://www.refactoringui.com/previews/labels-are-a-last-resort).

**Repo: Partial.** One family, one stroke weight and no emoji are in brand-expression §3.7; image purpose is in §3.6. Icon construction geometry and the label/value pattern are missing.

## 3. Modern CSS: 2026 status and what each replaces

Status is from the web-features explorer, fetched 2026-12-01. Widely = Widely available; Newly = Newly available.

| Feature | Status (date) | Replaces | In repo? |
|---|---|---|---|
| Container size queries | Widely (2025-08-14) | Viewport media queries for components | Named in LAY-08 |
| Container style queries | Newly (2026-05-19) | Modifier classes for themed variants | No |
| `:has()` | Widely (2026-06-19) | JS that adds parent state classes | Used in `reference.css` (`.choice:has(input:checked)`) |
| Subgrid | Widely (2026-03-15) | Fixed heights or JS to align card internals | No |
| `light-dark()` | Widely (2026-11-13) | Duplicated dark-mode token blocks | No |
| `color-mix()` | Widely (2025-11-09) | Hand-picked hover and tint hex values; Sass `darken()` | No |
| Relative colour (`oklch(from …)`) | Newly (2024-09-16) | Same as above, with per-channel control | No |
| `contrast-color()` | Newly (2026-04-10) | JS or precomputed on-colour tokens | No |
| `text-wrap: balance` | Widely (2026-11-13) | Manual `<br>` in headings, Balance-Text JS | Yes (TYP-15) |
| `text-wrap: pretty` | Limited (no Firefox) | Manual `&nbsp;` against widows | Yes, as enhancement |
| `text-box` (trim) | Limited (no Firefox) | Asymmetric padding hacks for optical centring | No |
| `@scope` | Newly (2025-12-09) | BEM naming, deep descendant selectors | No |
| `@starting-style` | Newly (2024-08-06) | JS class toggles on the next frame for enter animations | No |
| `popover` | Newly (2025-01-27) | JS dropdowns and menus, z-index stacks | Mentioned |
| Invoker commands | Newly (2025-12-12) | `onclick` that opens a dialog or popover | No |
| `<details name>` | Newly (2024-09-03) | JS exclusive accordions | No |
| `<dialog closedby>` | Limited (no Safari) | JS light-dismiss | No |
| Anchor positioning | Conflicting (see §5) | Floating UI and Popper JS for tooltips and menus | Not as a feature |
| Same-document view transitions | Newly (2025-10-14) | FLIP animation libraries | Durations only |
| Cross-document view transitions | Limited (no Firefox; degrades safely) | SPA routers adopted only for page transitions | Durations only |
| Scroll-driven animations | Newly (2026-10-27) **[unverified]** | Scroll listeners, GSAP ScrollTrigger for simple reveals | Mentioned in MOT-21 |
| `linear()` easing | Widely (2026-06-11) | JS spring libraries, for non-interruptible cases | No |
| `interpolate-size` | Limited (Chromium only) | `max-height` hacks, JS height measurement | No |
| `field-sizing: content` | Newly (mid-2026, Firefox 152) | JS textarea autosize | No |
| Customizable select | Limited (no Firefox) | Fully custom `div` selects | No |
| `text-spacing-trim` | Limited (Chromium only) | Negative margins on CJK opening punctuation | Yes, as enhancement (cjk.md) |
| `text-autospace` | Conflicting (see §5) | Typed spaces between Han and Latin text | Yes, as Baseline (cjk.md I18N-11) |
| `hanging-punctuation` | Limited (Safari only) | Negative `text-indent` | No |

Older properties that hand-built pages often miss and the repo does not name: `aspect-ratio` (FCRAFT-003), `content-visibility` (FCRAFT-004), `fetchpriority` (FCRAFT-002), and `srcset`/`sizes` (FCRAFT-002, FCRAFT-003).

## 4. Galleries: what they can and cannot teach

- **Godly.** `godly.website` now redirects (HTTP 301) to `recent.design` (observed 2026-12-01). Recent is a feed of design shots, motion pieces, OG images and app icons, not a catalogue of whole sites (http://recent.design/?ref=godly). That makes it weak as a reference for page composition. `brand-expression.md` still names Godly as a site gallery; update it.
- **Minimal Gallery.** Hand-picked since 2013. By tag count it is dominated by Portfolio (about 1,000), Personal (about 830) and Agency (about 780); E-commerce (145) and Startup (133) are far smaller (https://minimal.gallery/). It therefore skews towards one-person and studio sites, not small-business service pages.
- **Land-book** returned 403. **Mobbin** was not fetched, in line with the repo's own terms-of-service rule.
- **Composition trends.** "Type as hero", oversized type and broken grids come from agency and vendor trend posts (https://www.manypixels.co/blog/web-design/trends, https://tilda.education/en/web-design-trends-2026). **[unverified, low quality; do not turn into rules.]** One recurring claim is that AI tools are making polished pages look alike (https://www.designrush.com/agency/website-design-development/trends/web-design-trends). That matches the repo's anti-slop stance.
- **Recommendation.** Keep galleries as owner-picked references (the repo's §3.8 already says "extract DNA, not assets"). No gallery gives checkable composition numbers.

**Small businesses without photos.** No authoritative source was found. Practitioner posts say real faces build trust and staged stock backfires (https://www.leadpages.com/blog/small-business-website-design), which agrees with NN/g in FCRAFT-027. A defensible rule, labelled as a repo heuristic **[HEUR]** rather than a cited finding:
1. Use real information as the visual: hours, a map, a price list, a menu set in type.
2. Use one typographic or colour-field system.
3. Leave labelled slots for the owner's own photos.
4. Never use generated people.

The repo already has items 3 and 4 (brand-expression §3.6, SLP-12, SLP-37). Items 1 and 2 are missing.

## 5. Conflicts and items needing a recheck

| # | Conflict | Positions | Proposed resolution |
|---|---|---|---|
| C1 | **Body line height** | TYP-03's long-form target is 1.5–1.6; Butterick gives 1.2–1.45 (FCRAFT-010) | Keep 1.5–1.6 (WCAG 1.4.8 asks for 1.5), but state it as a choice in `typography.md`. |
| C2 | **Anchor positioning status** | web.dev's January 2026 roundup says Firefox 147 made it Baseline Newly available (https://web.dev/blog/web-platform-01-2026). The explorer, fetched 2026-12-01, shows "Limited… blocked since November 2026 by Firefox", with Chrome listed at 157 (https://web-platform-dx.github.io/web-features-explorer/features/anchor-positioning). The likely cause is that the feature definition grew to include newer sub-features **[unverified]** | Treat the core (`anchor-name`, `position-anchor`, `position-area`, `position-try`) as usable with a fallback position, and do not depend on the newest parts. |
| C3 | **`text-autospace` status** | MDN shows "Baseline 2025, Newly available since November 2025" (https://developer.mozilla.org/en-US/docs/Web/CSS/text-autospace). The explorer says Limited, "blocked since September 2026 by Chromium", with Chrome not supported (https://web-platform-dx.github.io/web-features-explorer/features/text-autospace). `cjk.md` I18N-11 relies on the Baseline claim | Recheck before the rewrite, and keep typed spaces as the fallback where the content style uses them. |
| C4 | **Scroll-driven animations in Firefox 159** | Single source (the explorer). Older forum threads say the feature was behind a pref | Gate with `@supports` and keep content visible at rest (FCRAFT-021); recheck the status. |
| C5 | **clreq section numbers** | clreq has a new Group Note Draft dated 2026-11-04 (https://www.w3.org/TR/2026/DNOTE-clreq-20261104/). `cjk.md` cites section numbers (§5.4.1, §6.3.2, §7.1). The fetched portion confirmed: pause and stop marks are one em wide; the dash and ellipsis are two em wide and unbreakable; the interpunct is half-width in Mainland China and full-width in Hong Kong and Taiwan; and rules are chosen by region, not by script. These all match the repo | Recheck the cited section numbers against the 2026-11-04 draft. |
| C6 | **Refactoring UI "7 practical tips"** | The Medium article returned 403. Its contents (weight and colour over size, offset shadows, fewer borders, don't enlarge small icons) are known here only from a secondary summary | Keep the repo's citations of Refactoring UI as paraphrases of chapter headings, which is the right level of confidence. |

### 5.1 Gaps in the repo's knowledge files, ranked by impact on hand-built pages

1. **No performance file or rules.** Add FCRAFT-001 to FCRAFT-004: CWV budgets; LCP image rules with `fetchpriority`, no lazy-loading and AVIF/WebP; responsive images with `srcset`/`sizes` and same-ratio candidates; embed reservation; INP yielding; `content-visibility`. These are measurable with Lighthouse or Playwright traces, so they fit the repo's G-gates.
2. **No intrinsic-layout vocabulary.** `layout.md` should name Stack, Cluster, Sidebar, Switcher, Cover, Grid, Frame and Reel with their thresholds (FCRAFT-006), add container-query and subgrid patterns (FCRAFT-007, FCRAFT-008), and loosen LAY-08 so content-based thresholds count as conforming. `reference.css` `.split` should become a Sidebar or Switcher.
3. **No fluid space.** Add Utopia space pairs (FCRAFT-009). Teach LAY-01 to accept clamp tokens generated from the scale. Turn `--band-pad` and `--gutter` into single `clamp()` tokens.
4. **`reference.css` predates 2024–2026 CSS.** Rewrite the tokens with `light-dark()` (FCRAFT-014). Derive `--accent-hover` and `--accent-tint` with `color-mix()` or relative colour (FCRAFT-015). Add `@starting-style` for overlays (FCRAFT-019), `field-sizing` on `textarea` (FCRAFT-024), and an opt-in cross-document view transition under `prefers-reduced-motion: no-preference` (FCRAFT-020). Consider `scale(0.97)` on `:active` (FCRAFT-016).
5. **No feature-status table.** Several rules depend on browser support, and two of the repo's claims now conflict with the explorer (§5). One dated table (§3), checked at each release, would keep statuses out of the individual rules.
6. **Native components.** Add invoker commands, `details[name]`, `dialog[closedby]`, customizable select and anchor positioning as preferred over JS (FCRAFT-022, FCRAFT-025), with fallbacks.
7. **Form mechanics.** Add `type="number"` avoidance, `spellcheck`/`autocapitalize`, `maxlength`, no floating labels, no `datalist`, check-answers, and GOV.UK character-width classes (FCRAFT-023).
8. **Icon construction and label/value craft.** Add Lucide-style geometry for hand-drawn SVG (FCRAFT-027), `text-box` trim for optical centring (FCRAFT-012), and Refactoring UI's label/value patterns (FCRAFT-027). Data-display and spec layouts are where hand-built pages most often fall back to "Label: value" lists.
9. **Imagery for owners without photos.** Add the information-as-visual and typographic-system defaults (§4) next to brand-expression §3.6.
10. **China delivery.** Add font-host reachability to `cjk.md` (FCRAFT-005), marked unverified until a first-party source is found.
11. **Housekeeping.** The Godly reference now redirects to `recent.design`. clreq has a 2026-11-04 draft. The `text-autospace` Baseline claim conflicts with the explorer.

Already strong, so no new research is needed: type scale, measure, tracking and characters (Butterick); motion durations, easing, origin and interruption (Kowalski, Rauno); CJK punctuation, kinsoku, line height and Han–Latin spacing (clreq); form copy, validation timing and error summaries (GOV.UK); shadows and concentric radii (Comeau, Refactoring UI).

## 6. Adopt list

| ID | Practice | Category | Verify | Sources | Licence |
|---|---|---|---|---|---|
| FCRAFT-001 | At p75 of page loads, measured separately for mobile and desktop, LCP is ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. | gate | Lighthouse or Playwright trace at mobile and desktop profiles | https://web.dev/articles/vitals ; https://web.dev/articles/optimize-inp | ideas only |
| FCRAFT-002 | The LCP image's `src`/`srcset` is in the initial HTML, it carries `fetchpriority="high"` (at most one or two such images per page), it is never `loading="lazy"`, it is served same-origin in AVIF or WebP at its rendered size, and it is preloaded when only CSS or JS references it. | gate | Trace identifies the LCP element; static check of its attributes, format and size | https://web.dev/articles/optimize-lcp | ideas only |
| FCRAFT-003 | Every `<img>` and `<video>` has `width` and `height` (or `aspect-ratio`), all `srcset` candidates share one aspect ratio, embeds and banners reserve a `min-height` or `aspect-ratio`, and the page is bfcache-eligible. | gate | Static attribute scan; measured CLS; bfcache eligibility check in DevTools or a trace | https://web.dev/articles/optimize-cls | ideas only |
| FCRAFT-004 | Interaction handlers update the UI first and then yield, never write styles and read layout in the same task, defer non-visual work until after paint, and long off-screen sections use `content-visibility`. | gate | INP measured in a trace; static scan for layout reads after style writes | https://web.dev/articles/optimize-inp | ideas only |
| FCRAFT-005 | When the audience includes mainland China, fonts are self-hosted WOFF2 subsets or system stacks, never loaded from `fonts.googleapis.com` or `fonts.gstatic.com` [unverified]. | knowledge | Static scan for Google Fonts hosts when the locale is zh-CN | https://github.com/joway/fonts ; https://www.hongkiat.com/blog/google-fonts-china/ ; https://appinchina.co/does-google-fonts-api-work-in-china | ideas only |
| FCRAFT-006 | Component layout uses intrinsic primitives with content-based thresholds (Stack, Cluster, Sidebar, Switcher, Cover, Grid, Frame, Reel), not viewport media queries. | knowledge | Static scan for component-level `@media` width queries; `reference.css` `.split` replaced by a Sidebar or Switcher | https://every-layout.dev/layouts/ ; https://every-layout.dev/layouts/sidebar/ ; https://every-layout.dev/layouts/switcher/ | ideas only |
| FCRAFT-007 | Components that appear at several widths respond to their container with size queries, and style queries are used only as an enhancement. | knowledge | Static scan for `@container` on multi-width components | https://web-platform-dx.github.io/web-features-explorer/features/container-queries ; https://web-platform-dx.github.io/web-features-explorer/features/container-style-queries | ideas only |
| FCRAFT-008 | Sibling cards align titles, prices and buttons with `grid-template-rows: subgrid`, not fixed heights or JS. | knowledge | Runtime: matching internal row offsets across sibling cards | https://web-platform-dx.github.io/web-features-explorer/features/subgrid | ideas only |
| FCRAFT-009 | Section padding and gutters use Utopia space pairs in one `clamp()` each (viewport 360 → 1240 px, base 18 → 20 px), component spacing uses single steps, and LAY-01 accepts clamp tokens generated from the scale. | knowledge | Static scan: `--band-pad` and `--gutter` are single `clamp()` tokens; LAY-01 passes on them | https://utopia.fyi/space/calculator/ | ideas only |
| FCRAFT-010 | Body text is 15–25 px with 45–90 characters per line, paragraphs use an indent or a gap but never both, all-caps runs are under one line and tracked 5–12%, emphasis is bold or italic but never both or underlined, and real typographic characters are used. | knowledge | Computed styles and a copy scan for straight quotes, double spaces and fake ellipses | https://practicaltypography.com/summary-of-key-rules.html | ideas only |
| FCRAFT-011 | Headings use `text-wrap: balance` (effective only up to six lines in Chromium), and `text-wrap: pretty` is used only as an enhancement. | knowledge | Static scan of heading styles | https://developer.chrome.com/docs/css-ui/css-text-wrap-balance ; https://web-platform-dx.github.io/web-features-explorer/features/text-wrap-balance ; https://web-platform-dx.github.io/web-features-explorer/features/text-wrap-pretty | ideas only |
| FCRAFT-012 | Buttons, badges and icon rows may use `text-box: trim-both cap alphabetic` for optical centring, only as an enhancement with a working fallback. | knowledge | Static scan: `text-box` appears only alongside fallback padding | https://web-platform-dx.github.io/web-features-explorer/features/text-box | ideas only |
| FCRAFT-013 | Hanging punctuation is done with a negative `text-indent` on display pull-quotes only, never relying on `hanging-punctuation`. | knowledge | Static scan for `hanging-punctuation` without a fallback | https://web-platform-dx.github.io/web-features-explorer/features/hanging-punctuation | ideas only |
| FCRAFT-014 | Each theme colour token is defined once with `light-dark()` under `color-scheme: light dark`, not in a duplicated dark-mode media block. | knowledge | Static scan: no token is redefined inside `@media (prefers-color-scheme: dark)` | https://web-platform-dx.github.io/web-features-explorer/features/light-dark | ideas only |
| FCRAFT-015 | Hover, tint and on-colour roles are derived from the accent with `color-mix()`, relative colour or `contrast-color()`, and the resulting contrast is still measured. | knowledge | Static scan: derived roles reference the accent token; computed contrast of each derived pair | https://web-platform-dx.github.io/web-features-explorer/features/color-mix ; https://web-platform-dx.github.io/web-features-explorer/features/relative-color ; https://web-platform-dx.github.io/web-features-explorer/features/contrast-color | ideas only |
| FCRAFT-016 | Pressed buttons scale to 0.97, entrances start at scale ≥ 0.9, enter and exit use ease-out, UI motion stays under 300 ms with `transform-origin` at the trigger, and neighbouring tooltips open instantly once one is open. | knowledge | Static CSS scan of `:active`, keyframes, durations and origins | https://emilkowal.ski/ui/7-practical-animation-tips | ideas only |
| FCRAFT-017 | Gestures apply the delta immediately and animate only past a threshold, destructive gesture actions fire only on release, reversed gestures reverse at once, high-frequency menus are not animated, and animations start from the source element. | knowledge | Manual or scripted gesture test | https://rauno.me/craft/interaction-design | ideas only |
| FCRAFT-018 | Springs are written with generated `linear()` stops behind `@supports (animation-timing-function: linear(0, 1))` with a `cubic-bezier` fallback in a custom property, and springs that must retarget mid-flight use JS. | knowledge | Static scan: every `linear(` easing has a fallback | https://www.joshwcomeau.com/animation/linear-timing-function/ ; https://web-platform-dx.github.io/web-features-explorer/features/linear-easing | ideas only |
| FCRAFT-019 | Popovers and dialogs animate in and out with `@starting-style` and `transition-behavior: allow-discrete`, and height animation with `interpolate-size` is an enhancement only. | knowledge | Static scan of overlay styles; the page works with the enhancement disabled | https://web-platform-dx.github.io/web-features-explorer/features/starting-style ; https://web-platform-dx.github.io/web-features-explorer/features/interpolate-size | ideas only |
| FCRAFT-020 | Multi-page sites may opt in to cross-document view transitions with `@view-transition { navigation: auto; }` inside `@media (prefers-reduced-motion: no-preference)`, and never render-block without measuring CWV impact. | knowledge | Static scan for the reduced-motion wrapper and for `blocking="render"` | https://developer.chrome.com/docs/web-platform/view-transitions/cross-document ; https://web-platform-dx.github.io/web-features-explorer/features/view-transitions ; https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions | ideas only |
| FCRAFT-021 | Scroll-driven animations sit inside `@supports (animation-timeline: view())` and a reduced-motion query, with the at-rest state fully visible. | gate | Static scan of the wrappers; screenshot with the feature disabled shows all content | https://web-platform-dx.github.io/web-features-explorer/features/scroll-driven-animations | ideas only |
| FCRAFT-022 | Toggles, menus and modals use native primitives (`popover`, invoker commands, `<details name>`, `<dialog>`) before custom JavaScript, with fallbacks where support is Limited. | knowledge | Static scan for JS-driven toggles where a native primitive fits | https://web-platform-dx.github.io/web-features-explorer/features/popover ; https://web-platform-dx.github.io/web-features-explorer/features/invoker-commands ; https://web-platform-dx.github.io/web-features-explorer/features/details-name ; https://web-platform-dx.github.io/web-features-explorer/features/dialog-closedby | ideas only |
| FCRAFT-023 | Fixed-format fields are sized in characters, numbers use `inputmode="numeric"` with `type="text"` (never `type="number"`), names, emails and references set `spellcheck="false"`, email fields turn off autocapitalize and autocorrect, inputs are ≥ 44 px tall, and forms avoid floating labels, `datalist`, blocking `maxlength`, live validation and disabled submit, with a check-answers step before final submission. | gate | Static scan of form markup; runtime height measurement | https://design-system.service.gov.uk/components/text-input/ ; https://adamsilver.io/blog/form-design-from-zero-to-hero-all-in-one-blog-post/ | OGL v3, attribution; ideas only |
| FCRAFT-024 | Text areas auto-grow with `field-sizing: content`, capped by `max-block-size` and floored by `min-block-size`, instead of JS autosize. | knowledge | Static scan of `textarea` styles | https://web.dev/blog/baseline-digest-jun-2026 | ideas only |
| FCRAFT-025 | A native `<select>` is styled with `appearance: base-select` only as an enhancement, and selects are never rebuilt from `div`s for looks. | gate | Static scan for `div`-based select widgets | https://web-platform-dx.github.io/web-features-explorer/features/customizable-select | ideas only |
| FCRAFT-026 | Single-file pages scope component styles with `@scope`, including a lower boundary where needed, instead of BEM-length selectors. | knowledge | Static scan of selector depth and `@scope` use | https://web-platform-dx.github.io/web-features-explorer/features/scope | ideas only |
| FCRAFT-027 | Hand-drawn SVG icons follow Lucide's grid (24 × 24, ≥ 1 px padding, 2 px strokes, round joins and caps), images carry information rather than filler stock, and labels are a last resort, with label and value merged where format makes the value clear. | knowledge | Static SVG geometry check; manual review of image purpose and label/value lists | https://lucide.dev/guide/design/icon-design-guide ; https://www.nngroup.com/articles/photos-as-web-content/ ; https://www.refactoringui.com/previews/labels-are-a-last-resort ; https://readmedium.com/7-practical-tips-for-cheating-at-design-40c736799886 | ideas only |
