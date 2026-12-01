# Fonts

Every face below is free to use on a website, including commercial sites. Faces on Google Fonts are served from Google's CDN by default; you may also self-host them (download the files and serve them with the page), which the open licences allow.

## The looks' faces

| Look | Display | Text | Licence | `<link>` query (after `https://fonts.googleapis.com/css2?`) |
|---|---|---|---|---|
| warm-craft | Fraunces | Source Sans 3 | SIL OFL 1.1 | `family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Source+Sans+3:wght@400;600&display=swap` |
| editorial | Instrument Serif | Inter | SIL OFL 1.1 | `family=Instrument+Serif:ital@0;1&family=Inter:wght@400;600&display=swap` |
| bold-community | Bricolage Grotesque | Figtree | SIL OFL 1.1 | `family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;600&display=swap` |
| ink-heritage | Noto Serif | Noto Sans | SIL OFL 1.1 | `family=Noto+Serif:wght@600;700&family=Noto+Sans:wght@400;600&display=swap` |
| nature-calm | Cormorant Garamond | Nunito Sans | SIL OFL 1.1 | `family=Cormorant+Garamond:wght@600;700&family=Nunito+Sans:wght@400;600&display=swap` |
| modern-bright | Plus Jakarta Sans | Plus Jakarta Sans | SIL OFL 1.1 | `family=Plus+Jakarta+Sans:wght@400;600;800&display=swap` |
| product-clean | the platform face | the platform face | nothing loaded | none |
| friendly-material | Roboto Flex | Roboto Flex | SIL OFL 1.1 | `family=Roboto+Flex:opsz,wght@8..144,400;8..144,500;8..144,600&display=swap` |
| civic-plain | Arial | Arial | system face | none |
| product-dark | Inter | Inter | SIL OFL 1.1 | `family=Inter:wght@400;500;600&display=swap` |

In `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Source+Sans+3:wght@400;600&display=swap">
```

Load only the weights the look uses. `display=swap` shows text at once in the fallback face.

## Chinese pages

- **Faces:** Noto Serif SC (思源宋体) for display in the serif looks, Noto Sans SC (思源黑体) for text and for display in the sans looks; both are SIL OFL 1.1 (the same family as Adobe's Source Han). LXGW WenKai (霞鹜文楷, OFL) is a warm, hand-written alternative for headings in `warm-craft` and `ink-heritage`; it is not on Google Fonts in Simplified Chinese, so self-host it (the `lxgw-wenkai-webfont` package on npm carries the split files).
- **Link:** add `&family=Noto+Serif+SC:wght@600;700` and `&family=Noto+Sans+SC:wght@400;600` to the query; Google serves Chinese faces in small slices, so a page downloads only the characters it uses.
- **Mainland China:** Google's font servers are often slow or blocked there. For an audience in mainland China, either self-host subset files, or load no web font and rely on the fallback stacks in the look (PingFang SC, Hiragino Sans GB, Microsoft YaHei; Songti SC, STSong, SimSun for serif). Never let the page wait for a font: `display=swap` and the fallbacks keep it readable.
- **Size and spacing:** Chinese body text at 16 px minimum, 18 px for older readers; line height about 0.2 taller than Latin text (the base stylesheet does this under `:lang(zh)`); no letter-spacing on Chinese text.
- **Set `lang="zh-CN"`** on `<html>`, so browsers pick Simplified Chinese glyphs and the base stylesheet applies its Chinese rules.

## Faces to be careful with

- **San Francisco** and **PingFang** are Apple's and may not be loaded from the web; use them only through `system-ui` and named fallbacks, as `product-clean` does.
- **HarmonyOS Sans** and **MiSans** carry their makers' own licences; read them before using either on a site.
- **Fontshare** faces (Satoshi, General Sans, Clash) use the ITF free font licence: free for commercial use, but not open source; keep the licence with the files.
- **Paid faces** (from foundries or Adobe Fonts) only when the owner has a licence for web use.
