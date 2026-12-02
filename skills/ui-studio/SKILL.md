---
name: ui-studio
description: The front door for all user-interface and user-experience work, from research to hand-over. Use it first whenever the user wants to design, build, redesign, restyle, prototype, review, audit, test or improve a website, web app, mobile screen, mini program, dashboard, form or component; asks for a whole product designed end to end; names a style or design system (Apple, Material, Fluent, Carbon, Ant Design, TDesign, GOV.UK) or a component library (shadcn, daisyUI, Element Plus, Vant); asks about design laws such as Fitts, Hick or Gestalt, about UI components or effects, or about a design system or tokens; or wants user research, a usability test or feedback turned into fixes. It finds the stage, sends the work to the engine for it (ui-build builds, ui-evaluator audits and studies), and brings in Claude Design, Figma and other design tools when they are present.
license: Apache-2.0
compatibility: Routes to the ui-build and ui-evaluator skills, which ship beside it. Their uie command needs Node.js 20 or newer; screenshots need Chromium, installed on request.
metadata:
  version: "4.1.0"
  author: "Horace-Maxwell"
  repository: "https://github.com/Horace-Maxwell/UI-Studio"
---

# UI-Studio

One entry for the whole design process. Decide which stage the request is at, then do that stage with the engine built for it. The engines hold the procedures; this file holds the map, the knowledge they share and the outside tools.

The `uie` command ships with the ui-evaluator skill beside this one: run it as `node <skills folder>/ui-evaluator/scripts/uie.mjs`, from the project's own folder. Below, `uie` means that command.

## 1. Find the stage

Read the request and the project (is there code, a PRODUCT.md, a DESIGN.md, a design system, user feedback?). Say in one line which stage you are in and which engine you will use, then open only that engine's file.

| The request | Stage | Do it with |
|---|---|---|
| Build, design, restyle or polish one page or screen | Build | [ui-build](../ui-build/SKILL.md), its steps 1–8 |
| A product with several screens or flows, or "from scratch, properly" | Full process | ui-build's [process](../ui-build/references/process.md): discover, define, structure, wireframe, visual design, prototype, validate, deliver |
| "In the style of Apple / Material / Fluent / Ant Design / GOV.UK…", or a product on one platform | Build on a design system | `uie systems start <id>`, then ui-build with that look and kit |
| A named component library, a ready-made part (calendar, chart, editor) or an effect | Build on a kit | ui-build's [kits](../ui-build/references/kits.md) |
| Review, critique, audit, "is it accessible", "is it ready to ship" | Audit | [ui-evaluator](../ui-evaluator/SKILL.md), audit workflow |
| Fix known problems, or fix after an audit | Fix | ui-evaluator, fix workflow |
| User research, interviews, a usability test, a survey, analytics | Study | ui-evaluator, study workflow |
| Feedback, reviews, support tickets, test notes to turn into work | Ingest | ui-evaluator, ingest workflow |
| A design system or tokens for a product | System | a look (`uie look`) as the base, the kit themes, DESIGN.md; [outside tools](references/integrations.md) to publish it |
| Hand over to developers or a design tool | Deliver | ui-build's process, stage 8, and the [outside tools](references/integrations.md) |

When a request spans stages ("design and build our booking app, then check it"), run them in order: define and structure first, build, then audit the build with ui-evaluator. A build never grades itself: its stills go to an independent critic, and its assurance level comes from ui-evaluator.

## 2. What every stage shares

Files: `PRODUCT.md` (facts, audience, the target level), `DESIGN.md` (the design contract in the Google design.md format), `SITEMAP.md` for several screens, and `.ui-evaluator/` for runs, findings and evidence. Each engine reads what the earlier stage wrote; never start a stage by re-asking what these files already say.

Knowledge, searched rather than read in full:

- **Design laws:** `uie laws search <words>` and `uie laws show <id>`: the laws, principles and heuristics (Fitts, Hick, Gestalt, memory, decision, Norman, Shneiderman, Nielsen, Rams and more), each with an evidence grade, what to do on the page and how to see it on screenshots. ui-build's [laws](../ui-build/references/laws.md) is the core every build reads.
- **Design systems:** `uie systems`, `uie systems show <id>`, `uie systems start <id>`: 21 major systems (Apple, Google, Microsoft, IBM, Adobe, GitHub, Salesforce, Shopify, Atlassian, Vercel, GOV.UK, the US government, the NHS, Australia's agriculture department, Radix, Ant Design, TDesign, Arco, Semi, HarmonyOS, WeChat), with their principles, published tokens, conventions and the closest look and kit.
- **Looks:** ten curated looks in ui-build's [catalogue](../ui-build/looks/README.md), written into a project with `uie look <id>`.
- **Components and elements:** `uie kits search <words>`: 1,288 libraries, effects, working parts, templates, icons, illustrations and design systems; `uie look <id> --kit <kit>` writes a look as the theme of sixteen component libraries; `uie kits preview` lets the owner choose a look and a kit side by side.

**Without a shell.** Where the host has the UI-Studio tools instead of a command line, the same knowledge comes from them: `search_design_laws` and `get_design_law` for `uie laws`; `list_design_systems` and `get_design_system` for `uie systems`; `search_ui_resources` for `uie kits search`; `list_looks_and_kits`, `create_look_theme` and `theme_from_design_md` for `uie look`; `check_color_contrast` for one colour pair; `scan_ui_source` for a static scan of one file. None of them renders a page: say which checks did not run, and never report a page as passing the browser checks.

## 3. Choosing a system, a look and a kit

1. The project's own design system, tokens, DESIGN.md or Figma variables come first. A look or a kit only fills what they leave open. `uie look --from <DESIGN.md> --kit <kit>` turns any DESIGN.md into a kit's theme and reports the pairs that fail contrast.
2. A product that lives on a platform follows that platform: an iOS app the Apple guidelines, an Android app Material, a Windows app Fluent, a WeChat mini program WeChat's rules, a HarmonyOS app Huawei's. `uie systems show <id>` gives the targets, type and conventions to keep.
3. A website in the manner of a company borrows the way of composing through the closest look, never its identity: no logo, product name, product photograph, device frame or unlicensed font. Systems marked ideas only lend principles, not text, components or assets.
4. Otherwise ui-build chooses the look for the subject. A kit follows the stack the project already has; a static page stays plain HTML unless the brief needs more.

## 4. Outside tools

Look at what this session has: its skills list, its tools and connectors. Use an outside tool for the part it does best, and keep DESIGN.md as the one record of decisions. When none is present, the engines do everything themselves. Read [references/integrations.md](references/integrations.md) before using any of them: Claude Design and Claude's Design System artifacts, Figma, the design plugin's skills (critique, UX copy, accessibility review, design system, hand-over, user research, research synthesis), and the frontend-design skill.

## 5. The bar, in every stage

- **Honest:** never invent a fact, a review, a count or a person; mark what is missing.
- **The floor:** WCAG 2.2 AA contrast, keyboard, labels, targets, no sideways scroll at 320 px, reduced motion.
- **Evidence:** say what was checked and how; state the assurance level ui-evaluator measured (L1 machine-verified to L4 user-validated), never a level that was not reached.
- **Taste is not proof:** a model's or your own preference is not people's preference. Say who judged.

Hand over with: what was made and where, the stage reached, the system, look and kit and why, every placeholder, what was checked, and the next stage.
