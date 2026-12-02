---
name: ui-build
description: Builds web pages and app screens that look finished, fit their subject and stay honest — landing pages, small-business and community sites, sign-up and booking forms, simple tools and dashboards, in English or Chinese. Use when the user asks to build, design, redesign, restyle or polish a page, screen or component, or to make one look professional, modern, warm, like Apple, like Google or like a government service. Starts from a curated look with licensed fonts, writes real content, polishes from screenshots, then checks accessibility and honesty. To review or audit an existing UI, or to reach an assurance level, use the ui-evaluator skill.
license: Apache-2.0
compatibility: Writes plain HTML and CSS by default and follows the project's own stack when there is one. Screenshots and checks use the uie command from the ui-evaluator skill (Node.js 20 or newer, Chromium installed on request).
metadata:
  version: "3.0.1"
  author: "Horace-Maxwell"
  repository: "https://github.com/Horace-Maxwell/UI-Evaluator"
---

# UI-Build

Build the page a client would be glad to pay for: it looks finished, it is clearly about this subject, it tells the truth, and anyone can use it. Work in this order, because the order is what the evidence supports: pick a look and write real content first, polish what you see in screenshots, then fix the accessibility and honesty floor without undoing the look. Rules lists do not make pages beautiful; looking at the page and fixing the biggest visible gap does.

For one page, the steps below are the whole process. For a product with several screens or flows (a booking system, a member area, an app), run the stages in [references/process.md](references/process.md) (discover, define, structure, wireframe, visual design, prototype, validate, deliver); the steps below are how each screen is built inside them.

## The tool

The `uie` command ships with the ui-evaluator skill, which sits next to this one: run it as `node <skills folder>/ui-evaluator/scripts/uie.mjs`, from the project's own folder. Below, `uie` means that command.

- `uie shoot <page.html | folder | url>` takes a full-page and a first-screen still at 375 and 1280 px and reports a page wider than the screen, console errors, failed requests and fonts that did not load. Exit 2 means something to read.
- `uie doctor` says whether the browser runtime is installed. If it is not, ask the owner before `uie doctor --install` (about 110 MB). Without it, take screenshots with any browser tool you have, and say that the floor check did not run.

## The steps

### 1. Facts, before anything else

List what the brief gives: the name, what it is, who it is for, where and when, prices, contact details, what people must be able to do. List what it does not give. Write both into `PRODUCT.md` from [assets/PRODUCT.md](assets/PRODUCT.md): one or two lines per section, every fact labelled `[confirmed: the brief]` or `[inferred: why]`. The Facts section is what the page may claim; everything else on the page is either one of those facts or a marked placeholder.

If the user can answer questions, ask at most three, and only about facts that change the page (the address, the booking rule, the language). If they cannot, infer, label it, and go on.

Done when: PRODUCT.md exists, and you know which facts are missing.

### 2. Choose a look

Read the catalogue in [looks/README.md](looks/README.md) and choose the look that fits the subject and the people who will use the page. Choosing is your job: the owner asked for a good page, not for a menu. Say in one line which look you chose and why. When the owner names a look or a company ("like Apple", "Google style", "像政府网站那样朴素"), use the matching look. When the project already has a design system, a tokens file, a DESIGN.md or Figma variables, use those; a look only fills what they leave open.

When the owner can choose and the brief leaves the look open, you may build the first screen in two or three looks behind a switcher and let them pick with one line ("look 2, with the header from look 1"). Do this only when they are there to answer.

When the owner names a component library (shadcn, daisyUI, Ant Design, Vant…), wants to choose one, or asks for an effect or a ready-made part such as a calendar or chart, read [references/kits.md](references/kits.md); the look still sets colour and type.

Write the look into the project with `uie look <id>`: it writes `look.css` and `DESIGN.md`. Give it the owner's brand colour with `--accent`, or a colour from the subject (a tea house's jade, a club's kit colour), so that two products in the same look do not look alike; `--ground-hue` sets the temperature of the grounds and `--care` the larger type for older readers. The colours are solved again, so they still pass. Then fill the DESIGN.md placeholders: the name, a one-sentence description, an overview paragraph about this product, and one sentence on why the look fits.

Before any code, add a short plan to DESIGN.md: the one thing a visitor will remember (spend the page's boldness there and keep the rest quiet), the first screen as an ASCII sketch at 1280 and 375 px, and where the accent goes. Then ask of each part: would I produce this for any similar page? Change the part that would, and note what changed. The defaults generated pages fall into are listed in [looks/README.md](looks/README.md#defaults-to-steer-away-from).

Done when: DESIGN.md names the look, says why it fits this subject, and holds the plan.

### 3. Draft the page fast

1. Read [references/laws.md](references/laws.md) once: the design laws (Fitts, Hick, Gestalt, working memory, peak–end and the rest) as things to do on the page and to see on the stills.
2. Start from the closest page in [templates/](templates/README.md) (landing, booking, sign-up, dashboard, price list, article, plans): each is accessible, works on a phone and has its states and behaviour built in. Copy it with `prototype.js`, keep its structure and attributes, and replace every line of its sample. Without a close template, start from the base classes.
3. Link `assets/base.css` (copy it into the project), then `look.css`, then the page's own stylesheet. Add the look's font link from [references/fonts.md](references/fonts.md). Plain HTML and CSS unless the project has a framework, the owner chose a kit, or the brief needs behaviour; a form posts to a named setting or shows what happens next, and a server is added only when the brief or the project needs one.
4. Structure the page for its job using [references/page-types.md](references/page-types.md): a page that persuades, a form people must complete, a tool people operate, a page people read. Then read only the modules this page needs, at most three: [forms.md](references/forms.md) for a form, [tools.md](references/tools.md) for a tool or dashboard, [chinese.md](references/chinese.md) for a Chinese page, older visitors or WeChat, [craft.md](references/craft.md) for images, speed and motion.
5. Write the real content from the facts: real names, times, prices, places, steps. Never invent a missing fact. Write around it where the page can do without it, and leave out optional extras the brief does not give (Wi-Fi, a photo gallery, opening hours on a menu). Show a placeholder (`<span class="placeholder">电话：待店主提供</span>`) only where visitors need that fact to act, such as how to contact or find the place, and keep placeholders out of the first screen and off the main action. List every missing fact in your reply.
6. Put the subject's real thing in the first screen: a photograph the owner supplied, the timetable itself, the price list, or a drawn object from the subject's world (a bread tag tied with string, a seed packet, a pottery glaze tile, a tram route line), drawn in inline SVG in the look's colours. Every section shows something real; an icon in a tile is not content.
7. Use the base classes: `band` sections in two or three grounds (`band--alt`, `band--accent`, `band--inverse`), `container`, `split`, `grid`, `stack`, `cluster`, `card` for objects only, `facts`, `list-divided`, `steps`, `stats`, `chips`, `price-list`, `review-list`, `btn`, `field`, `choice`, `error-summary`. One icon family, drawn inline: Lucide (ISC) by default.

Done when: every section has real content, and the page opens without errors.

### 4. Look at it

Run `uie shoot <page>`. Open the four stills and look at them as the client will, first screens first. Score the page against [the finish checklist](#the-finish-checklist) and write down the three biggest gaps, most visible first. Fix anything `uie shoot` reported (overflow, errors, fonts not loaded) before judging the look.

### 5. Polish: one gap per round, at most three rounds

1. Before a round, copy the page's files to `.ui-evaluator/best/` if this version is the best so far. Keep a short log in `.ui-evaluator/polish.md`: for each round, the gap, the fix, and whether the stills got better or worse; read it before choosing the next fix, so you never undo an earlier one.
2. Fix the single biggest gap, and only what that fix needs. Typical first fixes: the first screen does not show the subject; the type is too timid (display larger, tighter, the look's display face); the 1280 layout is one narrow column with empty sides; sections all look the same; a control looks like the browser default.
3. Run `uie shoot` again and compare with the previous stills. If the page got worse, or fixing one area broke another, restore `.ui-evaluator/best/` and try a different fix.
4. Stop when the checklist passes or after three rounds. In the last round take one thing away: the decoration that serves the brief least. Keep the best version, not the last one.

### 6. The floor

Now make the page safe without undoing the look; see [The floor](#the-floor). Fix within the look: darken a colour along its own hue rather than switching hue, enlarge a target rather than redesigning the control. Run `uie shoot` once more afterwards to see that nothing visible broke.

### 7. A second pair of eyes

If you can start a subagent, give it only the brief, the four stills of the final page and [references/critic.md](references/critic.md) (no code, no DESIGN.md, nothing from your reasoning); do not read it yourself. Make the changes that are real and cheap, and say which you did not make and why. If you cannot start a subagent, say in your reply that no independent look check ran; do not grade your own page as if it had.

### 8. Hand over

Tell the owner, in a few lines: what you built and where; the look and why; every placeholder and inferred fact they must confirm; what the floor check found and fixed, and what it could not check; and that a full review with an assurance level is the ui-evaluator skill's job. Never call the page accessible, finished or ready to ship: say what was checked.

## The finish checklist

A page passes when a client glancing at it would believe a good studio made it for them. Check each item on the stills.

1. **The first screen says what this is and what to do**, and shows the subject's real thing, at both widths.
2. **The type has a voice**: the look's display face, set large with the look's tracking; body text comfortable to read; one heading weight.
3. **The colour hangs together**: grounds from one family, the accent kept for actions and one emphasis, nothing in a default browser blue that the look did not choose.
4. **The 1280 layout uses the width**: a split, a grid or a composed band, not one narrow column floating in empty space; the 375 layout is designed, not just stacked: the main action is within reach, and a drawing that would shrink below about 160 px wide moves below the text or goes.
5. **There is rhythm**: bands change ground tone, sections differ in shape, and space above a heading is larger than below it.
6. **Every section shows something real**: facts, times, prices, the object, the steps; no filler sentences, no stand-in icons.
7. **Controls look designed**: buttons, inputs, radios and links styled in the look, 48 px tall, with hover, focus and pressed states.
8. **The details are finished**: aligned edges, one radius family, spacing from the scale, no single word alone on a heading's last line, nothing clipped or overlapping.
9. **Depth and imagery fit the look**: something to look at beyond text; shadows only where the look uses them.
10. **Nothing is invented**, and every placeholder is visible as one.
11. **The words do their job**: each button says what happens, an action keeps its name through the flow ("Book" leads to "Booked"), errors say what to do, sentence case; no meta strings joined with dots, no arrow appended to links.

## Honesty: never invent

These outrank the look and the brief.

- Never invent a phone number, address, email, price, opening time, name, review, rating, count ("500+ happy customers"), award, logo or photograph of a real person. Use a visible placeholder and list it in your reply.
- Never show placeholder identities ("Jane Doe", "Acme", `example.com`) outside clearly labelled demo data.
- Never fake liveness: no ticking counters or "3 people are booking now" unless the data is real.
- Never borrow a company's identity: a look takes a way of composing, never a logo, product name, product photograph, device frame or font the product cannot license.

## The floor

Fix these after polishing, then confirm they hold. They are not negotiable, and none of them requires a plain page.

- Text contrast 4.5:1 (3:1 for large text); borders of controls and focus indicators 3:1. The looks' tokens already pass; your own colours must too.
- Every control reachable and usable by keyboard, with a visible focus indicator; a skip link on pages with navigation.
- Every input has a visible label; errors say what to do, sit next to the field and are summarised at the top; nothing relies on colour alone.
- Touch targets at least 44 px (the base makes controls 48 px); in the care mode or for older audiences, 56–60 px.
- No horizontal scrolling at 320 px; text resizes to 200% without loss.
- `lang` on the page (`zh-CN` for Simplified Chinese); headings in order; images with real `alt` text or `alt=""` when decorative.
- Motion respects `prefers-reduced-motion`; nothing flashes.
- Images have width and height or an aspect ratio; the first-screen image is not lazy-loaded; fonts load with `display=swap`.

To check, set up the project once and run the quick audit:

```
uie init --page index.html
uie run new --label build-check
uie audit --quick
uie lint
```

`--page` points the checks at a page made of files (add `--mode operate` for a tool); for a project with a dev server, run `uie init` and set `app.start` and `app.base_url` in `.ui-evaluator/config.json` instead. Fix every hit in contrast, keyboard, layout, axe and console; read the others. The `tells` hits are information about generic patterns: change one only if you agree it makes the page worse.
