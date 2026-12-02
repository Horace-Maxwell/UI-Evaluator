# Craft: images, speed, motion and modern CSS

Read this when the page has photographs or drawings, moves, or needs to load fast on a phone. It is the finishing knowledge the stills will not show you.

## Images and drawings

- Use the owner's photographs when there are any; ask for them in your reply when there are none. Never hotlink a stock photograph from a site you cannot name the licence of, and never use a photograph of a real person the owner did not supply.
- Without photographs, show real information as the picture (the schedule, the price list, the map of the room) or draw the subject's object in inline SVG [HEUR].
- Drawn icons follow one grid: 24 × 24, 2 px strokes, round caps and joins, at least 1 px padding, coloured with `currentColor`, so they match Lucide [FCRAFT-027].
- Every `<img>` has `width` and `height` (or the media box sets `aspect-ratio`), so nothing jumps when it loads [FCRAFT-003].
- The largest image in the first screen is in the HTML (not inserted by script), has `fetchpriority="high"` and is never `loading="lazy"`; images further down are lazy [FCRAFT-002].
- Serve photographs as AVIF or WebP with `srcset` sizes for 375 and 1280 px; keep the whole page under about 1 MB on first load where you can.

## Speed on a phone

- Aim for the Core Web Vitals at the 75th percentile on mobile: largest content painted within 2.5 s, interactions answered within 200 ms, layout shift under 0.1 [FCRAFT-001].
- Load only the font weights the look uses, with `display=swap`; preconnect to the font host.
- Scripts at the end of the body or `defer`; no framework for a page that does not need one.
- In event handlers, update what the person sees first, then do the rest; never read layout right after writing styles in a loop [FCRAFT-004].

## Motion

- Little and purposeful: state changes of 120–220 ms, ease-out to enter, ease-in to leave; nothing on scroll unless it explains something [DSYS-009]. One orchestrated moment on load at most; a fade-up on every section and a hover lift on every card read as generated.
- Pressed buttons may scale to 0.97; things that appear start from at least 0.9 scale and full position, never fly in from far away [FCRAFT-016].
- Dialogs and popovers can fade and scale in and out with `@starting-style` and `transition-behavior: allow-discrete` [FCRAFT-019].
- Everything stops under `prefers-reduced-motion`: the base stylesheet already does this; do not undo it.

## Modern CSS worth using

All of these work in current browsers; the ones marked as enhancements need a fallback that still works.

- `:has()` for state-driven styling (a choice card that highlights when its radio is checked; the base does this).
- Container queries (`container-type: inline-size; @container (min-width: 30rem)`) for a component that appears at several widths [FCRAFT-007].
- `grid-template-rows: subgrid` to line up titles, prices and buttons across a row of cards without fixed heights [FCRAFT-008].
- `color-mix(in oklch, …)` for a hover or a tint of one look colour instead of new hex values [FCRAFT-015]; mix two different hues `in srgb`, because OKLCH travels round the hue wheel (warning and a blue ground mix to purple).
- Native `popover`, `<dialog>` and `<details name>` accordions before any custom script [FCRAFT-022].
- `text-wrap: balance` on headings and `pretty` on paragraphs (the base sets both) [FCRAFT-011].
- Enhancements only: anchor positioning, scroll-driven animation, `appearance: base-select`, `text-box` trim.

## Hover and touch

- Anything revealed on hover is also reachable by focus and by tap; hover styles sit behind `@media (hover: hover)` [DSYS-001].
- Touch targets of at least 44 px with space between them; on phones the main action sits within thumb reach at the bottom of the first screen or in a sticky bar that never covers form fields.

## Words on the page

- Name things the way visitors do: they book a court, they do not create a reservation entity.
- A button says what happens ("Send my enquiry", "Book Saturday 10:00"), never "Submit"; the action keeps its name through the flow, so "Cancel booking" ends in "Booking cancelled".
- Errors say what went wrong and what to do, without apology; an empty state says what will appear and offers the action that fills it.
- Sentence case, plain verbs, no filler; each line on the page does one job. Copy can read as templated as a layout, so read the page aloud once.
