# Design laws and principles

The laws and principles that decide whether a page is easy to use, turned into what to do on the page and how to see it on the stills. Read this once per project, before drafting. The grade says how far to trust each one [HCI-074]: **A** a quantitative law replicated many times in HCI, **B** a reliable effect whose transfer to interfaces is plausible, **C** contested, **D** a maxim. Build on A and B; treat C and D as reminders, never as reasons to override a person's evidence. The audit skill's `heuristics.md` holds the full evidence.

## How people find and press things

| Law | Grade | Do this on the page | See it on the stills |
|---|---|---|---|
| Fitts's law: time to hit a target grows with distance and shrinks with size | A | Make the main action large (48 px or more) and close to where the eye and thumb already are; keep frequent actions within thumb reach on phones; never make a primary action a small text link | The main action is the easiest thing to hit at 375 px |
| Hick–Hyman law: choice time grows with the number of equal, unfamiliar options | A / B | Offer the few options people need at that moment; group the rest; mark a sensible default only when it costs nothing | No step asks people to choose among many unranked options at once |
| Response-time limits: 0.1 s feels instant, 1 s keeps the train of thought, 10 s keeps attention [HCI-067] | A | Acknowledge every press within 0.1 s; show progress after 1 s; show how much is done and a way out after 10 s | Buttons have pressed and loading states; nothing waits silently |
| Paradox of the active user: people start using, not reading | B | Make the first action obvious without instructions; put help where people stop, not in a manual | The page works for someone who reads only headings and buttons |

## How people see and group

| Principle | Grade | Do this on the page | See it on the stills |
|---|---|---|---|
| Gestalt proximity | B | Space between groups larger than space within them, at every level: label close to its field, field groups apart | Squint: the groups you meant are the groups you see |
| Gestalt common region | B | Put related controls on one shared ground or in one container; use containers sparingly, never a card in a card | Each region holds one idea |
| Gestalt similarity | B | Things that act alike look alike (all links one style, all buttons one family); things that act differently look different | No link looks like body text; no label looks like a button |
| Alignment and continuity | B | Align to a few strong edges; let lists and grids run in straight lines | Left edges line up from section to section |
| Figure and ground | B | The content people need sits clearly on its ground; decoration stays behind and quiet | Nothing decorative competes with the main text or action |
| Von Restorff (isolation) effect | B | One thing per view stands out: the main action or a critical warning, in the accent | Exactly one element per screen draws the eye first |
| Visual hierarchy: size, weight, colour and space say what matters | B | Three or four levels at most; the most important item is the most obvious one | Read the first screen in five seconds: what it is and what to do are clear |
| Aesthetic–usability effect: attractive pages are perceived as easier | B | Finish the details, because finish earns trust; but never let a polished surface hide a broken flow | The page looks finished, and the flow still works |

## How people remember and decide

| Law | Grade | Do this on the page | See it on the stills |
|---|---|---|---|
| Working memory holds about 4 chunks (Cowan; "7 ± 2" is a misreading) [HCI-072] | B | Never make people carry information from one screen to the next; show the order summary on the payment step; repeat the key details on the confirmation | Nothing asks people to remember what was on a previous step |
| Recognition over recall (Nielsen H6) | B | Visible labels, visible navigation, choices shown rather than typed | No placeholder-only labels, no hover-only actions |
| Serial position: the first and last items are remembered best | B | Put the most important navigation items and list entries first and last | The key link is not buried in the middle |
| Goal gradient: effort rises near the goal | B | Show progress in multi-step flows ("Step 2 of 3"); make the last step short | Long flows show where people are |
| Peak–end rule: an experience is remembered by its peak and its end | B | Design the confirmation and the error recovery with care; end on what happens next | The confirmation repeats the details and the next step |
| Cognitive load: load the design adds harms the task | B | One main task per screen, one decision at a time, rare options tucked away (progressive disclosure) | Each screen has one clear job |
| Choice overload | C | Only for complex, hard-to-compare options: add comparison aids or filters | Plans and products are comparable side by side |

## Principles of interaction (Norman, Shneiderman, Nielsen)

- **Signifiers and affordances:** a button looks pressable, a link looks like a link, a field looks fillable; nothing important relies on hover.
- **Feedback:** every action shows its result where the person is looking (Shneiderman 3, Nielsen H1).
- **Mapping:** controls sit next to what they change and move in the expected direction.
- **Constraints and error prevention:** offer only valid choices, show formats before entry, protect against double submission (Nielsen H5).
- **Easy reversal:** undo for changes, a way back from every step, confirmation only for what cannot be undone (Shneiderman 6, Nielsen H3).
- **Consistency and standards:** follow the platform's and the category's conventions (Jakob's law, grade D, is the same idea as a maxim); be distinctive in the brand layer, not in how controls work.
- **Closure:** every flow ends with a clear "done" and what happens next (Shneiderman 4).
- **Plain language:** the visitor's words, not the system's (Nielsen H2); errors say what went wrong and what to do (H9).

## Maxims worth remembering (grade D)

- **Tesler's law:** every task has some complexity that cannot be removed; the page should carry it for people (good defaults, computed values) rather than pass it to them.
- **Postel's law:** accept input in the forms people type it (spaces in phone numbers, any date format) and normalise it yourself.
- **Occam's razor and Pareto:** when two designs work, keep the simpler; design hardest for the few tasks most people come for.
