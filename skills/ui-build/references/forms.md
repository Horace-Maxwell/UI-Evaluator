# Forms people must get right

Read this for sign-up, booking, application, enquiry and checkout forms. The aim: people finish on the first try, and nobody is left wondering whether it worked.

## Before the first field

- Say what the form is for, how long it takes, and what people need to hand ("Have your membership number ready"). If there is a deadline or a fee, it goes here, not at the end.
- One column. Fields in the order people think of the answers, not the order the database stores them.
- Ask only what the next step needs. Every optional field says "(optional)"; required fields carry no asterisk legend.

## Each field

- The label above the field, always visible; never a placeholder as the only label, never a floating label that shrinks into the border.
- A one-sentence hint under the label where people would hesitate ("We only use this to confirm your place").
- Width matched to the answer: a postcode or a short code at `w-10ch`, a phone number at `w-20ch`, a name at `w-30ch`; full width only for free text [FCRAFT-023].
- Numbers that are not quantities (phone, card, postcode, membership number) use `type="text" inputmode="numeric"` with `autocomplete`, never `type="number"`, whose spinner and scroll-wheel change the value [FCRAFT-023].
- `autocomplete` on every field that has a token (`name`, `tel`, `email`, `postal-code`, `bday`), `spellcheck="false"` on codes and email, `autocapitalize="off"` on email.
- A text area grows with its content (`field-sizing: content` in the base) and keeps a sensible minimum height [FCRAFT-024].
- Limits count what people see: count characters with `Intl.Segmenter`, so a Chinese character or an emoji counts once [DSYS-018].

## Choices

- Two to six options: radio buttons or checkboxes as choice cards (`choices`, `choice`), with the option's real detail inside the card (the time, the price, who it suits).
- Seven or more: a native `<select>`, styled only as an enhancement; never a select rebuilt from divs [FCRAFT-025].
- Dates and times: show the real available ones as choices; free text only for dates in the past (a birthday), in three separate fields for day, month and year.
- Never preselect an option that costs money or signs people up.

## Errors

- Validate when the person submits, not on every keystroke; check a field on leaving it only for format mistakes that are certain (an email without `@`).
- On submit with errors: an error summary at the top (`error-summary`, focused, `role="alert"`) that links to each field, and the same message next to the field, starting with the field's name ("Phone number: enter 11 digits") [DSYS-020].
- Messages say what to do, in the person's words: "Enter a date in the future", never "Invalid input".
- Keep everything typed; never clear a field because another one failed.
- Mark the field with `aria-invalid="true"` and link the message with `aria-describedby`.

## After submitting

- Disable the button while sending and say what is happening ("Sending…"); a second press must not send twice.
- The confirmation says what happens next and when ("We will text you by Friday to confirm"), repeats the key details (the date, the class, the reference), and what to do if nothing arrives.
- When the form cannot send yet (no address to post to in a brief), never show a success message for a submission that went nowhere. Tell visitors in their own terms what to do instead ("Online booking opens soon: please book at the front desk for now"), keep the details they typed, and tell the owner in your reply what to connect. Words about code or configuration never appear on the page.
- Long forms: one question or one group per page, a "Check your answers" page with a Change link per answer, and a reference number at the end.

## Accessibility that forms break most often

- Every control has a programmatic name (the `<label for>`); groups of radios sit in a `<fieldset>` with a `<legend>`.
- Focus moves only when the person acts; the error summary takes focus on submit.
- Targets at least 44 px; in the care mode or for older people, 56–60 px with space between them.
- Nothing appears on hover only: a tooltip with help text is also reachable by focus and tap [DSYS-001].
