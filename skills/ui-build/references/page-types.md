# Page types

Four jobs a page can have. Find the job first; it decides the structure, the density and where the one bold moment goes. A page can mix them (a community site that persuades and takes bookings); give each part the structure of its job.

## Persuade: tell people what this is and get them to act

A small business, a class, an event, a place, a product.

1. **First screen:** what it is in the subject's own words (one statement, not a slogan), the one fact that decides a visit (the next date, the price, where it is), the main action, and the subject's real thing large. At 1280 px use a split (words and object side by side) or a full-width image band; at 375 px put the object or the key fact where the thumb is.
2. **Proof by content, not claims:** what people can do or bring, what it costs, when and where, who runs it. A schedule, a price list or a "what's included / what's not" list says more than any adjective.
3. **How it works:** only if there are real steps; show them as steps people will take ("Choose a time", "Come along", "Take it home").
4. **The action again**, with what happens after it.
5. **Practical details:** address, opening hours, access, contact; large and copyable on phones.

Bands: alternate two grounds; give the section that matters most the accent band; end on the inverse band or a quiet footer. Space between sections 64–128 px on desktop, about 0.6 of that on phones.

## Complete: a form people must get right

Sign-up, booking, application, enquiry.

- Start with what people need to know before they begin: what it is for, how long it takes, what they need to have ready.
- One column, labels above fields, a one-sentence hint where people would hesitate, field widths matched to the answer (`w-10ch` for a phone number, `w-4ch` for a postcode part).
- Choices as large choice cards on native radios (`choices`, `choice`); dates and times as real lists of what is available, not free text.
- Avoid `type="number"` for numbers that are not quantities (phone numbers, codes); use `inputmode="numeric"` and `autocomplete`.
- On submit, validate, then show an error summary at the top that links to each field, and the message next to the field. Keep what people typed.
- After submitting, say plainly what happens next and when ("We will call you to confirm by Friday"), and what to do if it does not.
- Long forms: one question or one group per page, with a check-your-answers step before submitting.

## Operate: a tool people use again and again

An order queue, a client list, a dashboard.

- The first screen is the tool, working, with realistic example data clearly marked as an example; no hero, no marketing copy.
- Name the one question the screen answers; show 3–6 numbers or lists that answer it, each with its threshold written as a number ("more than 3 overdue").
- Dense but calm: 14–16 px text, tight rows with dividers, tabular figures, one accent for the primary action; status shown with a word or icon as well as colour.
- Every list has its empty, loading, error and long-content states designed; test with the longest real names and the largest real numbers.
- Actions that change data can be undone, or ask once before they cannot.

## Read: a page people read

Articles, guides, notices, menus.

- One column at a 38 rem measure (34 rem in Chinese), body 17–19 px, headings that let people scan.
- Tables for data people compare; lists for steps; images with captions only where they inform.
- A clear end: what to do next, or where to ask.

## Mobile first, always

Build the 375 px layout as a design, not as a stack of the desktop one: the main action within thumb reach, tap targets of 48 px with space between them, numbers and contact details large enough to read at arm's length, nothing that needs hover.
