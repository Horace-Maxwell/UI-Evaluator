# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Cursor, …) working in this repository. To use the skill on your own project, see the README's [Quick start](README.md#quick-start); this file is about changing the skill itself.

## Setup and checks

```bash
npm test                  # core unit and end-to-end tests: Node.js 20+ only, no install
npm run test:lint         # lint-layer tests
npm run validate          # front matter, budgets, links, CLI names in guidance, versions, generated files, traceability
npm run demo              # the offline demo: lints the bundled example page, no browser, no network
```

All four must pass before you call a change done. `npm run test:browser` needs the browser runtime (`node skills/ui-evaluator/scripts/uie.mjs doctor --install`, about 110 MB of Chromium); run it when you touch `scripts/lib/browser/` or a detector that renders the page.

## Layout

- `skills/ui-evaluator/`: the portable skill and the source of truth for agent-facing behaviour. `SKILL.md` routes to `references/` (workflows, methods, knowledge, evaluator roles, templates); `scripts/uie.mjs` is the CLI; `assets/` holds schemas, rules, data and the base stylesheet with its style presets.
- `docs/framework/`: the specification. Normative text lives here; the skill restates it for agents. Change the framework first, then the skill files that restate it.
- `agents/` is generated from `references/evaluators/` (`node tools/sync-agents.mjs`); `skills/ui-evaluator/assets/data/rules.json` is generated from `QUALITY-BAR.md` (`node tools/build-rules.mjs`). Don't edit generated files by hand.
- `.claude-plugin/` and `.codex-plugin/` package the skill; `commands/` and `hooks/` are the Claude Code slash commands and the optional lint hook.
- `evals/`: fixtures, prompts and assertions; `evals/results/` holds every benchmark round. `tools/bench/` runs the build benchmark.
- `docs/assets/`: the README images, drawn by `node tools/readme-media/build.mjs` from the stored runs. `site/` is the live demo, built by `node site/build.mjs` and deployed to GitHub Pages on every push to main.

## Rules

- The core CLI (`scripts/lib` outside `browser/`) has no dependencies. Keep it that way.
- A threshold, gate or status vocabulary changes only with a decision record in `docs/framework/DECISIONS.md`.
- Every statistic or threshold is computed in one tested function, never re-implemented in a command.
- A practice backed by research cites its adopt ID in square brackets, e.g. `[CRAFT-018]`; `node tools/check-traceability.mjs` checks it.
- Fixture product names and seeded defects in `evals/` never appear in `skills/`, so the skill cannot learn the test (`npm run validate` checks this).
- Claims need evidence. A benchmark result goes into `evals/results/` with its caveats, and a loss is reported as plainly as a win. A picked example says that it was picked.
- Keep the versions in `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, `SKILL.md` metadata and `skills/ui-evaluator/scripts/package.json` equal (`npm run validate` checks this).
- No personal data, credentials or home-directory paths in the repository. Examples use reserved domains and fictional numbers.

[CONTRIBUTING.md](CONTRIBUTING.md) has the full rules, and [AUTHORING.md](docs/framework/AUTHORING.md) the voice and ID schemes.
