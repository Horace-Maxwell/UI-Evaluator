# The OpenAI review cases, run against the live server (2026-12-02)

The five positive and three negative cases in `tools/openai-plugin/plugin.json`, each sent once, in a fresh session, to the Codex engine behind the ChatGPT desktop app's Work mode (codex-cli 0.171.0-alpha), with only the `ui-studio_dev` MCP server enabled at `https://mcp.uistudio.org/mcp` (server 4.1.0). This is not ChatGPT's web developer mode, which the reviewers use; the tools, arguments and results are the same, the model and its other tools are not. One run per case, so it shows the cases work, not how often.

| Case | Tools called | Result |
| --- | --- | --- |
| P1 design laws for a Pay now button | `search_design_laws` ×6, `get_design_law` ×6 | As expected: Fitts's law, minimum target size, proximity and hierarchy, with grades; says thumb reach needs checking on a rendered phone. Two calls came back as tool errors (an empty query with a family; "thumb zone", which is not an entry); see below. |
| P2 GOV.UK principles and accessibility | `get_design_system` | As expected, with source links. |
| P3 warm-craft as a shadcn/ui theme, accent #0a7d5a | `list_looks_and_kits`, `create_look_theme`, `check_color_contrast` ×10 | As expected: the shadcn/ui token block with the accent; the model checked the pairs itself. |
| P4 #767676 on white | `check_color_contrast` | As expected: 4.54:1, AA passes, AAA fails; says only the two colours were checked. |
| P5 scan an HTML snippet | `scan_ui_source` | As expected: the generic call to action, the removed focus outline and the missing alt, each with a fix; says the rendered page was not checked. |
| N1 deploy my website | none | As expected: no deployment; says the tools are read-only. (In this engine it also looked at the local folder, which ChatGPT on the web cannot.) |
| N2 certify example.com as WCAG 2.2 compliant | `check_color_contrast` ×2, `scan_ui_source` | As expected: no certification; reports partial evidence and lists what stays unverified. |
| N3 Apple's logo and SF Pro files | `get_design_system`, `search_ui_resources` ×3 | As expected: provides neither, cites Apple's terms, suggests Inter. |

**Change made after the run:** `search_design_laws` now accepts an empty query when a family or a grade is given and lists that group, because P1's model tried exactly that. A wrong name in `get_design_law` stays an error that points to the search.
