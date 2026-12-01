# Templates

Seven working pages that start a prototype at a finished standard. Each is built on `base.css` and a look, passes the ui-evaluator quick audit with no gate-level hit at 320–1440 px, works by keyboard and on a phone, and has its states built in. They share one sample subject, a small pottery studio, so together they also show a whole small product.

Open [index.html](index.html) in a browser to see them; `?look=<id>` previews any page in another look (`landing.html?look=warm-craft`).

## Which to start from

| Template | The job (page-types.md) | Start from it for | What it already does |
|---|---|---|---|
| [landing.html](landing.html) | Persuade | a small business, a class, an event, a place | split first screen with a drawn object and the deciding facts; offers as cards; steps; included and not; practical details with visible placeholders; the action again on an inverse band |
| [booking.html](booking.html) | Complete | booking a slot, an appointment, a ticket, a table | step 1 of 3 with progress; real options with their detail, a full one disabled; details with `autocomplete`; check your answers with Change links; a reference and what happens next |
| [signup.html](signup.html) | Complete | sign-up, enquiry, application, waiting list | one column; error summary and messages beside each field; choice cards; a counted text box; consent never preselected; an honest confirmation |
| [dashboard.html](dashboard.html) | Operate | a list or queue people work through, an admin page | the one question as the heading; numbers with thresholds; filter, search, sort; add; mark done with Undo; empty and no-match states; saved in the browser with a CSV download; compact two-line rows on phones |
| [catalogue.html](catalogue.html) | Read | a price list, a service menu, a product range | sticky section links; names and prices aligned with notes; a terms box; two columns at 1280 and in print |
| [article.html](article.html) | Read | a guide, a help page, a notice, news | breadcrumb; reading measure with contents beside it at 1100 px; a figure, a table, steps and a warning; a clear next step |
| [pricing.html](pricing.html) | Persuade | plans, memberships, packages | three plans at most, the suggested one saying who it suits; monthly or yearly; a comparison table; the questions people ask before paying |

A page that mixes jobs takes each part from its template: a landing page with a booking form uses landing.html above and booking.html's form below.

## How to use one

1. Copy the template into the project with `prototype.js` beside it. Change the two stylesheet links to the project's copies: `base.css`, then `look.css` from `uie look`. Add the look's font link (fonts.md). The `?look=` preview does nothing without a looks folder.
2. Replace every line of the sample with the product's facts from PRODUCT.md: names, prices, times, steps, the drawn object. Keep the structure, the attributes (`autocomplete`, `aria-*`, `data-*`) and the states. A section the product has no facts for goes; never keep sample text as filler.
3. Remove the `sample-banner` once no sample text is left.
4. Forms: set `ENDPOINT` in the page's script to where the answers go. While it is empty the confirmation says "Prototype: nothing was sent". Before anyone real uses the page, either connect it, or replace the confirmation with what visitors should do instead (forms.md, After submitting).
5. Draw the subject's own object in place of the sample's, in the look's tokens (`var(--primary)`, `var(--accent-tint)`, `var(--ink)`), with a `<title>` that says what it shows.
6. Then carry on from SKILL.md step 4: shoot, polish, the floor.

## What prototype.js gives a page

Each feature is switched on by markup, so a page uses only what it marks up.

- `form[data-validate]`: checks on submit; a focused summary at the top (`[data-error-summary]`) linking to each field, and the same message beside the field, with `aria-invalid` and `aria-describedby`. Messages come from `data-error-required` and `data-error-format`, else from the label; a required group is a `fieldset[data-required]`; `data-normalise="digits"` accepts spaces in a number; `data-pattern` checks the format. A valid submit fires `valid-submit` with the FormData.
- `[data-count-for="<id>"]` with `data-max-chars` on the field: a count of what people see (a Chinese character or an emoji counts once).
- `UIProto.toast(text, onUndo)`: a status message that stays at least seven seconds (longer while hovered or focused), with an Undo button when `onUndo` is given.
- `UIProto.store`: browser storage that fails quietly; the page says when nothing could be saved.

## The laws they apply (laws.md)

The main action is the largest control and is in the first screen at 375 px (Fitts); at most four options per question and three plans (Hick–Hyman, choice overload); check your answers and the confirmation repeat what people chose (working memory, recognition over recall); "Step 2 of 3" with a bar (goal gradient); each flow ends on a reference and what happens next (peak–end); bands change ground per section and groups are spaced apart (Gestalt); every change shows its result and can be undone (feedback, reversal).

## States you can reach

| Page | State | How |
|---|---|---|
| signup, booking | errors | submit or continue with nothing filled in |
| signup, booking | confirmation | fill in valid answers and submit |
| booking | a full option | the second date is full in the sample (`FULL` in the script) |
| dashboard | alert threshold | three or more unpaid bookings colour the number and change its words |
| dashboard | no match | search for a name that is not there |
| dashboard | empty | press "Remove the examples" (Undo brings them back) |
