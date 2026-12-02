# Kits: component libraries, effects and ready-made parts

Read this when the owner names a component library or a stack, wants to choose one, or asks for an effect or a ready-made part (a calendar, a chart, a rich-text editor).

## The look decides, the kit supplies parts

Choose the look first (step 2), then the kit. A library's own defaults are the generic page the client has already seen a thousand times, and the audit reports them (SLP-31 a framework's default accent, SLP-39 an untouched kit). So never ship a kit's default theme: write the look as the kit's theme.

```
uie look <look> --kit <kit> [--accent … --ground-hue … --care]
```

It writes `look.<kit>.css` or `.json` next to `look.css` with the look's colours (solved for contrast), faces, radii and, with `--care`, larger sizes; the file says where it goes. `uie look --kits` lists them:

| Kit | Stack | Fits |
|---|---|---|
| plain (no kit) | HTML | the default: one page, no build step, `assets/base.css` and the templates |
| `pico`, `bootstrap` | HTML | a static page that wants ready widgets without a build step |
| `tailwind`, `daisyui` | Tailwind | a Tailwind project; daisyUI for ready component classes |
| `shadcn` | React, Tailwind | a React or Next project: the default there |
| `mui`, `mantine` | React | an app already on Material UI or Mantine |
| `antd`, `tdesign`, `arco`, `semi` | React, Vue | Chinese admin and back-office tools; TDesign also mini programs |
| `element-plus`, `naive-ui` | Vue | Vue admin tools |
| `vant`, `antd-mobile` | Vue, React | Chinese mobile pages and WeChat H5 |
| `nuxt-ui` | Nuxt | a Nuxt project |

For a library not listed, map the roles of `look.css` by hand (surface, ink, ink-2, line, primary and on-primary, focus, the status pairs) and check every text pair at 4.5:1.

Never add a framework to a static page only to use a kit. If the brief does not need one, say what it would cost (a build step, a bundle, a dependency to keep) and stay plain unless the owner insists.

## Letting the owner choose

When the owner wants to choose, run `uie kits preview --looks <a,b,c> --kits <kits their stack can run>`: one page with the same specimen in each look on each kit. Send it with one line per cell worth considering, and let them answer in one line ("warm-craft × daisyui"). Then build the first screen in their pick.

## Finding parts

`uie kits search <words>` searches 1,288 entries in any language: component libraries, animation and effect kits, functional components (charts, data tables, rich-text editors, calendars, drag and drop, maps, uploads, players, flow diagrams), templates and blocks, icons, illustrations, 3D and media assets, design systems (Ant Design, TDesign, Arco, Vant, uni-app, Taro among them), native and mobile kits, inspiration, MCP servers and design skills. Add `--stack vue`, `--pick` for the catalogue's first choice, `--safe` to leave out risky effects; `uie kits show <name>` prints one entry. Also: `uie kits registries <words>` (548 shadcn registries, `npx shadcn@latest add @<registry>/<item>`), `uie kits effects [<words>]` (83 named effects: what to ask for and how each is built) and `uie kits styles` (11 style recipes). Descriptions are in Chinese.

For a working part (a sortable table, a date picker, a chart, an editor), take the ★ pick for the project's stack rather than writing your own; on a plain page, the templates' parts come first.

## Effects carry a risk

Each entry lists `tell_risk`: the ui-evaluator tells it tends to trip, such as SLP-08 glow, SLP-34 glass, SLP-11 marquee or SLP-57 stock effect components. Before using one, tell the owner in one line that many viewers read it as AI-made. If they still want it: use it once, in the look's colours, where it shows something real; record it under `accepted_tells` in DESIGN.md with the owner's reason; keep `prefers-reduced-motion`. Never stack two.

## Licence and install

The catalogue gives no licence per entry: read it on the library's site before installing, prefer MIT, Apache-2.0 or ISC, and note paid tiers (the `price` field). Ask the owner before adding a dependency, and install only in a project with a package manager. Fonts still come from [fonts.md](fonts.md).

## Checks

A kit page goes through steps 4 to 8 and the floor like any other. A kit's components still need visible labels, visible focus and 44 px targets: check them on the page, never assume them. For a dev server, set `app.start` and `app.base_url` before `uie audit --quick`.
