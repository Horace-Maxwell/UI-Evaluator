# The full design process

For one page, the steps in SKILL.md are the process. For a product with several screens or flows (a booking system, a member area, an app), run these stages; each ends with a file the next stage builds on, and the owner sees the result of each stage before the next if they are there to answer. The stages follow the Double Diamond (discover, define, develop, deliver) and the way product teams at large companies work, compressed for an agent.

## 1. Discover: what is true now

- **Who and why:** the people who will use it, what they come to do, where and on what device, what they use today and what goes wrong with it. From the brief, the owner's materials and any feedback; never invented personas.
- **Constraints:** budget, platform, existing brand and design system, legal and accessibility needs, content that exists.
- **Reference:** two or three products the audience already uses for similar jobs, for their conventions (people expect a product to work like the others they use), not to copy their look.
- **Output:** `PRODUCT.md` (facts labelled confirmed or inferred, top tasks, surfaces), and the questions only the owner can answer.

## 2. Define: what the product must do

- **Top tasks:** the three to five jobs that matter most, each as a sentence in the user's words with what "done" means ("Book a slot for Saturday and get a confirmation by text").
- **Success:** how the owner will know it works (fewer phone calls, bookings completed on a phone, no double bookings).
- **Scope:** what is in this version and what is not.
- **Output:** the Top tasks and Principles sections of `PRODUCT.md`, agreed with the owner.

## 3. Structure: information architecture and flows

- **Content inventory:** every piece of information and every action the tasks need, in a list. Missing content is listed for the owner, never invented.
- **Sitemap:** the screens and how they connect; navigation with five or fewer top-level items, named in the visitor's words.
- **User flows:** for each top task, the steps from arrival to done, including the error and empty paths and the way back from each step.
- **States:** for each screen, every state it can be in (empty, loading, error, full, success).
- **Output:** `SITEMAP.md` with the sitemap, the flows as numbered steps and the states per screen.

## 4. Wireframe: structure before style

- Lay out each screen with real content and the base classes only, in grey: the order of sections, what is in the first screen, where the main action sits, how the phone layout differs. Start from the closest page in [../templates/](../templates/README.md).
- Check the structure against [laws.md](laws.md): one job per screen, one decision at a time, groups that read as groups, nothing to remember between screens.
- Walk each top task through the wireframes, asking at every step: will people know what to do, see the control, understand that it does what they want, and see that it worked? (These are the cognitive walkthrough's four questions.)
- **Output:** the wireframe pages, and a list of what changed after the walkthrough.

## 5. Visual design: the look and the system

- Choose the look and give it the product's colour with `uie look` (SKILL.md step 2).
- Apply it to every screen; components (buttons, fields, cards, tables, notices) come from the base and look, styled once and reused, with all their states.
- Make it specific: the subject's object, words and real information (looks/README.md).
- Polish from stills, one gap per round (SKILL.md steps 4 and 5), on the key screens first.
- **Output:** the styled pages and `DESIGN.md`.

## 6. Prototype: make it work

- A working prototype in HTML, CSS and a little JavaScript, not a picture: navigation works, forms validate and show their errors, states can be reached (an example-data switch for full and empty, a slow-network message), data persists in the browser if the brief allows.
- Use realistic example data, labelled as examples, including the worst cases: the longest names, the most items, the empty list.
- **Output:** the prototype, runnable from its folder; how to reach each state is written in a short `README.md` beside it.

## 7. Validate: evidence before claims

- **Floor:** the accessibility and honesty checks (SKILL.md, The floor), on every screen.
- **Inspection:** the screenshot critic (step 7); for anything that ships, the ui-evaluator skill's audit, with isolated heuristic evaluators and a cognitive walkthrough of each top task.
- **People:** when the owner can arrange it, five people from the audience trying the top tasks find most of the problems that block them; the ui-evaluator skill's study workflow plans the session, the tasks and the questions. Simulated users are never evidence.
- Fix what blocks a task first, then what slows it, then what only looks off; re-check each fix.
- **Output:** the audit report and the list of fixes made.

## 8. Deliver: hand over so it can be built and run

- `DESIGN.md` with the tokens, the type scale, the components and their states, and the decisions log.
- The prototype as the reference for behaviour, with the content inventory and the open questions.
- Accessibility notes that code alone cannot carry: the reading order, what each icon means, the language of each page.
- What to measure after launch, from the success criteria in stage 2.
- **Output:** the files above, and a reply that lists what is done, what was checked, what is missing, and what the owner must confirm.
