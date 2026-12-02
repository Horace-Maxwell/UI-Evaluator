# Outside design tools

Use a tool only when this session has it: check the skills list, the tools and the connectors. One procedure drives a page (ui-build to build, ui-evaluator to judge); an outside tool does a part of it, and its result is written back into DESIGN.md, PRODUCT.md or the findings so the next stage sees it. Never let two procedures each restyle the same page.

## Claude Design and Claude's design artifacts

Claude Design now lives in Claude as artifact types: a **Design System** type for a product's tokens, components and guidance, and a **Design** type for a visual design or prototype on a canvas. Standalone claude.ai/design closes on 14 December 2026.

- **Publishing the system.** When the host's Artifact tool lists a Design System type (its quickstart or its types listing says so), the chosen look, the kit themes and DESIGN.md can be published there for the owner to browse, share and comment on. Offer it at the end of the visual-design stage; publish when the owner agrees.
- **Reading the owner's system.** When the owner points to a design system they keep there, read it with the Artifact tool and treat it as the project's design system: it outranks a look. Write its colours, type and radii into DESIGN.md in the Google format, then `uie look --from DESIGN.md --kit <kit>` gives the kit themes and reports any pair under 4.5:1.
- **Syncing a component library.** `/design-sync` keeps a local component library in step with a claude.ai/design design-system project, one component at a time. Only the user starts it.

## Figma

When Figma tools or skills are present (for example figma-use, figma-design-to-code, figma-generate-design, figma-code-connect):

- **Figma as the spec.** Read the owner's frames and variables before building; their variables become the DESIGN.md tokens, and the frames replace the ASCII sketch of ui-build's step 2.
- **Figma as the output.** When the owner wants to keep editing in Figma, generate the design there from DESIGN.md and the built page, after the floor check, and say which parts are placeholders.
- **Code Connect** maps the kit's or the project's components to Figma components, so hand-over names match.
- Never overwrite or delete anything in the owner's files without asking.

## The design plugin's skills

When the session has them (their names start with `design:`):

| Skill | Use it for | It does not replace |
|---|---|---|
| design-critique | a second critique of the stills, with its own lens | ui-evaluator's isolated panel, which is what counts toward a level |
| ux-copy | the words on the page: buttons, errors, empty states | the facts in PRODUCT.md; never invent them to make copy better |
| accessibility-review | a second accessibility pass with a person's eye | `uie audit`, which measures |
| design-system | documenting components and their use | the tokens, which come from the look, the kit theme or the owner's system |
| design-handoff | specs and notes for developers | ui-build's stage-8 hand-over list, which it can format |
| user-research, research-synthesis | planning interviews and synthesising notes | ui-evaluator's study workflow for test plans, samples and the evidence it records |

Write their results back: copy into the page, findings into `.ui-evaluator/`, research into PRODUCT.md.

## Anthropic's frontend-design skill

ui-build already carries its main lessons (subject grounding, plan then review against the generic answer, one signature, restraint; see NOTICE.md). Do not run both on one page. If the user asks for frontend-design by name, follow it, and still run ui-build's floor and an independent critic before calling the page done.

## Other design skills and brand files

`uie kits search --category ui-design-skills` lists about forty more (style libraries, taste guides, platform guides). Read one as a reference when it fits the brief; it never replaces the procedure. Brand DESIGN.md collections show how a company composes; borrow the composition through a look, never the identity, and never ship another company's file as a product's own.

## Browsers and screenshots

`uie shoot` takes the stills every stage judges. A browser tool in the session is for looking around a live site or a dev server; it is not evidence unless its screenshots are saved with the run.
