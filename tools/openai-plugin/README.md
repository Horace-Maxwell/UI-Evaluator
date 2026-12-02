# The OpenAI plugin directory package

UI-Studio is submitted to the plugin directory that ChatGPT and Codex share as a **Skills only** plugin. This folder holds what the repository's Claude Code plugin does not: the portable manifest (`plugin.json`, with the `com.openai` extension), the icons and the build.

```
node tools/openai-plugin/build.mjs verify          # stage dist/openai-plugin/ui-studio/ and check it
node tools/openai-plugin/build.mjs build [--out d] # also write dist/openai-plugin/ui-studio-<version>.zip
```

What the build does:

- copies the three skills from their tracked files only (no `node_modules`), plus `LICENSE`, `NOTICE.md` and a short README;
- leaves out what a skills-only plugin may not carry: `hooks/` (lifecycle hooks are not allowed in the public directory), `commands/`, `agents/` and `.claude-plugin/`; every workflow already runs without subagents and says so (ADR-002);
- rewords the few instructions written for one host ("In Claude Code with the plugin…") for any host; facts about models and tools stay as written;
- checks the manifest against the portal's limits (name, 30-character display name and short description, 4,000-character long description, category, at most 20 capabilities and 3 prompts, https URLs, square icons) and the package (front matter, size, file count, no home paths, placeholders or secrets).

The publisher pages that the manifest links (`privacy.html`, `terms.html`, `support.html`) are written by `site/legal.mjs` into the live site. Their publisher must be the identity that submits the plugin; `tests/core/openai-plugin.test.mjs` checks that it matches `developerName`.

Bump `plugin.json`'s version with every release (it must equal the Claude Code plugin's) and upload a new ZIP: metadata and skill changes reach the directory only through a new version in the portal.
