---
description: "Explore several visual directions for the owner to choose from, then build with the chosen one"
argument-hint: "[surface or product to design]"
---

Use the UI-Evaluator skill (`${CLAUDE_PLUGIN_ROOT}/skills/ui-evaluator/SKILL.md`) and run its **direct** workflow, which is optional since ADR-042: use it when the owner wants to compare directions. Read `${CLAUDE_PLUGIN_ROOT}/skills/ui-evaluator/references/workflows/direct.md` and follow it step by step, then build with the ui-build skill (`${CLAUDE_PLUGIN_ROOT}/skills/ui-build/SKILL.md`). Run the `uie` CLI as `node "${CLAUDE_PLUGIN_ROOT}/skills/ui-evaluator/scripts/uie.mjs"`.

Request: $ARGUMENTS
