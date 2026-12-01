# Tools and dashboards

Read this for screens people operate again and again: logs, lists, queues, trackers, admin pages, dashboards. The aim: the person can do the job at a glance, with no tour and no marketing.

## Before you design

- **Name the one question the screen answers** ("What do we hand out first today?") and the two or three actions people take most. Everything else is secondary.
- **List every state the screen can be in** before drawing it: empty (first use), one item, normal, very many, loading, error, offline or saved-locally, and any state the data can reach (overdue, out of stock, finished) [AIFE-005].
- **Write down the real limits** of the data: the longest name, the largest number, how many items there can be. Design for those, not for the friendly sample [AIFE-003].

## The first screen is the tool

- No hero, no slogan, no card mosaic, no paragraph explaining the page. The working tool, with its main action visible [AIFE-018].
- Open in a realistic working state: example data, clearly labelled as examples, with a way to remove it; or a designed empty state that names what will appear and how to add the first one.
- Summary before detail: 3–6 numbers or short lists that answer the question, each with its threshold written as a number ("fewer than 10", "within 7 days"), then the full list.

## Density and type

- Text 14–16 px, rows 40–48 px tall, dividers between rows rather than boxes around them; tabular figures for every number (`num` class).
- One accent for the primary action. Status uses colour plus a word or icon ("Due today", "Low"), never colour alone.
- Tables: header row on a raised tone, no zebra stripes by default, the row highlighted on hover and focus, numbers right-aligned [DSYS-017].
- Long names wrap or truncate with the full text available on focus, never silently cut.
- On a phone, a list becomes compact rows of two lines (name and the one number that matters, then the detail), never a stack of label-and-value cards; a 300-row stack is a page nobody scrolls.
- The main action and its form fit in the first screen of the device the brief names (a tablet in landscape is about 1024 × 768); banners and summary numbers above it stay short.

## States worth designing

- **Empty:** what will appear here and the one action that fills it.
- **Loading:** a local loader where the data will appear, at most one animated loader per view; for a long load, progress and a way to cancel. Never a full-screen loader for a local action [DSYS-006].
- **Error:** what failed, what was kept, what to do; the rest of the screen still works.
- **Very many:** sorting, a filter that remembers its value, and the count ("128 items").
- **Saved in this browser only:** say so where people will see it, and offer a download or backup.

## Actions

- Actions that change data can be undone for a few seconds ("Undo" in the confirmation), or ask once before they cannot.
- Confirmations of success are short and stay until read or for at least about 5 seconds; errors never appear only in a toast that disappears [DSYS-007].
- Keyboard: the main action reachable without the mouse; for tools used all day, shortcuts shown in `kbd` and listed somewhere findable.
- Hover never carries the only path to an action or a detail [DSYS-001].

## Before you hand over

- Fill the screen with the worst realistic data (the most items, the longest names, the widest numbers) and run `uie shoot` on it: nothing overlaps, nothing is clipped, the layout holds at 375 px [AIFE-004].
- Remove or label every example row, and say in your reply where the data is kept and what happens if the browser's data is cleared.
