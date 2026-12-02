# UI-Studio MCP server

The UI-Studio tools for hosts that have no shell, such as ChatGPT ([ADR-046](../docs/framework/DECISIONS.md)). Ten read-only tools that reuse the skills' own code and data:

| Tool | What it does |
| --- | --- |
| `search_design_laws`, `get_design_law` | The 89 design laws, principles and heuristics, with evidence grades |
| `list_design_systems`, `get_design_system` | The 21 design-system summaries, with sources and first steps |
| `search_ui_resources` | The catalogue of 1,288 UI resources |
| `list_looks_and_kits`, `create_look_theme` | The ten looks, written as tokens, a DESIGN.md and themes for 16 component libraries |
| `theme_from_design_md` | Any DESIGN.md as component-library themes, with the pairs under 4.5:1 |
| `check_color_contrast` | The WCAG contrast ratio of two colours |
| `scan_ui_source` | The static lint rules on one source file; nothing is rendered |

Node.js 20 or newer, no dependencies, no account. Streamable HTTP in its stateless form: one JSON-RPC message per `POST /mcp`, a JSON reply, no session and no event stream (`GET /mcp` answers 405). The server writes no request log.

```bash
node mcp-server/server.mjs --port 8766          # http://127.0.0.1:8766/mcp, health at /healthz
```

Environment: `UI_STUDIO_MCP_ALLOWED_HOSTS` (Host names allowed to reach `/mcp`; others get 421), `UI_STUDIO_MCP_ALLOWED_ORIGINS` (browser Origins allowed; others get 403; a request without Origin is allowed), `UI_STUDIO_MCP_CHALLENGE_FILE` (the plugin directory's domain-verification token, served at `/.well-known/openai-apps-challenge` and read on every request).

## Hosting

The public server runs as a container behind a Cloudflare tunnel:

```bash
docker build -f mcp-server/Dockerfile -t ui-studio-mcp:<version> .
bash mcp-server/deploy/run_container.sh <public host> ui-studio-mcp:<version> 8766
bash mcp-server/deploy/check.sh <public host> 8766 --public
```

The container listens on `127.0.0.1` only, read-only, as a non-root user with no capabilities; route the tunnel's public host to `http://127.0.0.1:8766`. The address in `tools/openai-plugin/mcp.json` cannot change once the plugin is listed.

## Changing a tool

The plugin directory scans the tool definitions every day. Keep a tool's name, inputs and outputs compatible, or add a new tool; update its description when its behaviour changes, and keep the description to what it does and what it does not check. The privacy policy's table of inputs is generated from the definitions (`site/legal.mjs`), so a new field appears there by itself; a new kind of data needs new words in the policy too. `npm test` runs `tests/core/mcp-server.test.mjs`.
