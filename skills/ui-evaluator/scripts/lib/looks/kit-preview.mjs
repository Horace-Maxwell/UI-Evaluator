// The choice card of ADR-043 as a page: the same specimen (a heading, text, two buttons, a labelled field, a card and
// a notice) in each chosen look on each chosen kit, so the owner can point at one cell ("warm-craft × daisyUI").
// Kits that need a build step (shadcn, Tailwind, MUI, Ant Design, Nuxt UI, Naive UI) cannot be shown from a
// published stylesheet and are listed by name. The page loads the kits' stylesheets and the fonts from public CDNs.
import { KITS, kitTheme, lookTheme } from './kits.mjs';
import { buildLook } from './generate.mjs';

// Published stylesheets, pinned. The plain kit is the skill's own base.css with look.css.
export const PREVIEW_CDN = {
  plain: null,
  pico: 'https://cdn.jsdelivr.net/npm/@picocss/pico@2.0.6/css/pico.min.css',
  bootstrap: 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
  daisyui: 'https://cdn.jsdelivr.net/npm/daisyui@5.0.0/daisyui.css',
  'element-plus': 'https://cdn.jsdelivr.net/npm/element-plus@2.8.4/dist/index.css',
  vant: 'https://cdn.jsdelivr.net/npm/vant@4.9.6/lib/index.css',
  tdesign: 'https://cdn.jsdelivr.net/npm/tdesign-vue-next@1.10.1/dist/tdesign.min.css',
  arco: 'https://cdn.jsdelivr.net/npm/@arco-design/web-react@2.66.0/dist/css/arco.min.css',
  semi: 'https://cdn.jsdelivr.net/npm/@douyinfe/semi-ui@2.69.0/dist/css/semi.min.css',
};
export const PREVIEW_KITS = Object.keys(PREVIEW_CDN);

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const S = {
  title: 'Heading in the look', text: 'Body text at reading size, the way a visitor meets it on the page.',
  primary: 'Primary action', secondary: 'Secondary', label: 'Email address', card: 'A card holds one object people can pick.', notice: 'Saved. You can change it any time.',
};

// Specimen markup per kit, in each library's own classes.
const MARKUP = {
  plain: () => `<main class="container stack"><h2>${S.title}</h2><p>${S.text}</p><div class="cluster"><button class="btn" type="button">${S.primary}</button><button class="btn btn--secondary" type="button">${S.secondary}</button></div><div class="field"><label for="e">${S.label}</label><input class="input" id="e" type="email"></div><div class="card"><p>${S.card}</p></div><p class="chip">${S.notice}</p></main>`,
  pico: () => `<main class="container"><h2>${S.title}</h2><p>${S.text}</p><div role="group"><button type="button">${S.primary}</button><button type="button" class="secondary outline">${S.secondary}</button></div><label for="e">${S.label}<input id="e" type="email"></label><article>${S.card}</article><p><ins>${S.notice}</ins></p></main>`,
  bootstrap: () => `<main class="container py-3"><h2>${S.title}</h2><p>${S.text}</p><p class="d-flex gap-2"><button class="btn btn-primary" type="button">${S.primary}</button><button class="btn btn-outline-secondary" type="button">${S.secondary}</button></p><div class="mb-3"><label class="form-label" for="e">${S.label}</label><input class="form-control" id="e" type="email"></div><div class="card mb-3"><div class="card-body">${S.card}</div></div><div class="alert alert-success" role="status">${S.notice}</div></main>`,
  daisyui: () => `<main class="p-4" style="display:grid;gap:1rem"><h2 class="text-2xl">${S.title}</h2><p>${S.text}</p><div style="display:flex;gap:.5rem"><button class="btn btn-primary" type="button">${S.primary}</button><button class="btn btn-outline" type="button">${S.secondary}</button></div><label class="form-control" style="display:grid;gap:.25rem"><span>${S.label}</span><input class="input" type="email"></label><div class="card bg-base-200"><div class="card-body">${S.card}</div></div><div role="status" class="alert alert-success">${S.notice}</div></main>`,
  'element-plus': () => `<main style="display:grid;gap:1rem;padding:16px"><h2>${S.title}</h2><p>${S.text}</p><div><button class="el-button el-button--primary" type="button"><span>${S.primary}</span></button><button class="el-button" type="button"><span>${S.secondary}</span></button></div><label for="e">${S.label}</label><div class="el-input"><div class="el-input__wrapper"><input class="el-input__inner" id="e" type="email"></div></div><div class="el-card is-always-shadow"><div class="el-card__body">${S.card}</div></div><div class="el-alert el-alert--success is-light" role="status"><div class="el-alert__content"><span class="el-alert__title">${S.notice}</span></div></div></main>`,
  vant: () => `<main style="display:grid;gap:1rem;padding:16px"><h2>${S.title}</h2><p>${S.text}</p><div style="display:flex;gap:8px"><button class="van-button van-button--primary van-button--normal" type="button"><div class="van-button__content"><span class="van-button__text">${S.primary}</span></div></button><button class="van-button van-button--default van-button--normal" type="button"><div class="van-button__content"><span class="van-button__text">${S.secondary}</span></div></button></div><div class="van-cell-group van-cell-group--inset"><div class="van-cell van-field"><div class="van-cell__title van-field__label"><label for="e">${S.label}</label></div><div class="van-cell__value van-field__value"><div class="van-field__body"><input class="van-field__control" id="e" type="email"></div></div></div><div class="van-cell"><div class="van-cell__title">${S.card}</div></div></div><p class="van-notice-bar" role="status">${S.notice}</p></main>`,
  tdesign: () => `<main style="display:grid;gap:1rem;padding:16px"><h2>${S.title}</h2><p>${S.text}</p><div style="display:flex;gap:8px"><button class="t-button t-button--theme-primary t-button--variant-base" type="button"><span class="t-button__text">${S.primary}</span></button><button class="t-button t-button--theme-default t-button--variant-outline" type="button"><span class="t-button__text">${S.secondary}</span></button></div><label for="e">${S.label}</label><div class="t-input"><input class="t-input__inner" id="e" type="email"></div><div class="t-card t-card--bordered"><div class="t-card__body">${S.card}</div></div><div class="t-alert t-alert--success" role="status"><div class="t-alert__content"><div class="t-alert__message">${S.notice}</div></div></div></main>`,
  arco: () => `<main style="display:grid;gap:1rem;padding:16px"><h2>${S.title}</h2><p>${S.text}</p><div style="display:flex;gap:8px"><button class="arco-btn arco-btn-primary arco-btn-size-default arco-btn-shape-square" type="button"><span>${S.primary}</span></button><button class="arco-btn arco-btn-outline arco-btn-size-default arco-btn-shape-square" type="button"><span>${S.secondary}</span></button></div><label for="e">${S.label}</label><input class="arco-input arco-input-size-default" id="e" type="email"><div class="arco-card arco-card-size-default arco-card-bordered"><div class="arco-card-body">${S.card}</div></div><div class="arco-alert arco-alert-success" role="status"><div class="arco-alert-content-wrapper"><div class="arco-alert-content">${S.notice}</div></div></div></main>`,
  semi: () => `<main style="display:grid;gap:1rem;padding:16px"><h2>${S.title}</h2><p>${S.text}</p><div style="display:flex;gap:8px"><button class="semi-button semi-button-primary semi-button-size-default" type="button"><span class="semi-button-content">${S.primary}</span></button><button class="semi-button semi-button-tertiary semi-button-size-default semi-button-light" type="button"><span class="semi-button-content">${S.secondary}</span></button></div><label for="e">${S.label}</label><div class="semi-input-wrapper semi-input-wrapper-default"><input class="semi-input semi-input-default" id="e" type="email"></div><div class="semi-card semi-card-bordered"><div class="semi-card-body">${S.card}</div></div><div class="semi-banner semi-banner-success semi-banner-in-container" role="status"><div class="semi-banner-content"><div class="semi-banner-content-body">${S.notice}</div></div></div></main>`,
};

// The ground and ink each library paints the page with, and the display face on headings.
const PAGE = {
  plain: '',
  pico: '',
  bootstrap: '',
  daisyui: 'body { background: var(--color-base-100); color: var(--color-base-content); font-family: var(--font-sans); }',
  'element-plus': 'body { background: var(--el-bg-color); color: var(--el-text-color-primary); }',
  vant: 'body { background: var(--van-background-2); color: var(--van-text-color); font-family: var(--van-base-font); }',
  tdesign: 'body { background: var(--td-bg-color-container); color: var(--td-text-color-primary); font-family: var(--td-font-family); }',
  arco: 'body { background: var(--color-bg-1); color: var(--color-text-1); }',
  semi: 'body { background: var(--semi-color-bg-0); color: var(--semi-color-text-0); }',
};

/** daisyUI's @plugin theme block as plain custom properties, for its published stylesheet (no build step). */
export function daisyForCdn(text) {
  const body = (text.match(/@plugin "daisyui\/theme" \{([\s\S]*?)\n\}/) || [])[1] || '';
  const lines = body.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('--') || l.startsWith('color-scheme'));
  const rest = text.slice(text.indexOf('\n}', text.indexOf('@plugin')) + 2);
  return `:root {\n  ${lines.join('\n  ')}\n}${rest}`;
}

/** Files for the preview: { 'index.html': text, 'cells/<look>--<kit>.html': text, … }. Pure; exported for tests. */
export function buildPreview(looks, kits, { baseCss }) {
  const files = {};
  for (const look of looks) {
    const t = lookTheme(look);
    const fonts = t.gf ? `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.gf}&display=swap">` : '';
    for (const kit of kits) {
      let themeHref;
      if (kit === 'plain') {
        files[`cells/${look.id}.look.css`] = buildLook(look).css;
        files['cells/base.css'] = baseCss;
        themeHref = ['base.css', `${look.id}.look.css`];
      } else {
        const { text } = kitTheme(kit, look);
        files[`cells/${look.id}.${kit}.css`] = kit === 'daisyui' ? daisyForCdn(text) : text;
        themeHref = [`${look.id}.${kit}.css`];
      }
      const cdn = PREVIEW_CDN[kit] ? `<link rel="stylesheet" href="${PREVIEW_CDN[kit]}">` : '';
      const head = `${t.display}`;
      files[`cells/${look.id}--${kit}.html`] = `<!doctype html>
<html lang="en" data-theme="${t.dark ? 'dark' : 'light'}"${kit === 'tdesign' && t.dark ? ' theme-mode="dark"' : ''}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(look.name)} on ${esc(kit)}</title>
${fonts}${cdn}${themeHref.map((h) => `<link rel="stylesheet" href="${h}">`).join('')}
<style>${PAGE[kit]} h2 { font-family: ${head}; font-size: 1.75rem; line-height: 1.2; margin: 0; } p { margin: 0; }</style></head>
<body>${MARKUP[kit]()}</body></html>
`;
    }
  }
  const name = (k) => (k === 'plain' ? 'plain HTML (base.css)' : KITS.find((x) => x.id === k)?.name || k);
  const unshown = KITS.map((k) => k.id).filter((k) => !PREVIEW_CDN[k] && !(k in PREVIEW_CDN));
  const rows = looks.map((look) => `<section><h2>${esc(look.name)} <span>${esc(look.id)}</span></h2><div class="row">${kits.map((k) => `<figure><iframe src="cells/${look.id}--${k}.html" title="${esc(look.name)} on ${esc(name(k))}" loading="lazy"></iframe><figcaption><strong>${esc(look.id)} × ${esc(k)}</strong><code>uie look ${look.id}${k === 'plain' ? '' : ` --kit ${k}`}</code></figcaption></figure>`).join('')}</div></section>`).join('\n');
  files['index.html'] = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Looks on kits</title>
<style>
:root { --bg: #f6f5f2; --fg: #1d1c1a; --muted: #55524c; --line: #d8d5cf; color-scheme: light; }
@media (prefers-color-scheme: dark) { :root { --bg: #171614; --fg: #f1efea; --muted: #b9b5ad; --line: #3a3833; color-scheme: dark; } }
body { margin: 0; padding: 24px 16px 48px; background: var(--bg); color: var(--fg); font: 16px/1.5 system-ui, sans-serif; }
header, section { max-width: 120rem; margin: 0 auto 32px; }
h1 { font-size: 1.75rem; margin: 0 0 8px; } h2 { font-size: 1.25rem; margin: 0 0 12px; } h2 span { color: var(--muted); font-weight: 400; font-size: 1rem; }
p { max-width: 70ch; margin: 0 0 8px; color: var(--muted); }
.row { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
figure { margin: 0; display: grid; gap: 8px; }
iframe { width: 100%; height: 460px; border: 1px solid var(--line); border-radius: 8px; background: #fff; }
figcaption { display: grid; gap: 2px; font-size: 0.875rem; } code { color: var(--muted); overflow-wrap: anywhere; }
</style></head>
<body><header><h1>Looks on kits</h1>
<p>The same specimen in each look on each component library. Reply with the cell you want, for example "${esc(looks[0]?.id || 'warm-craft')} × ${esc(kits[1] || kits[0] || 'plain')}"; the command under each cell writes that look as the kit's theme.</p>
<p>Not shown, because they need a build step: ${unshown.map((k) => esc(name(k))).join(', ')}. Their themes come from the same colours (uie look &lt;look&gt; --kit &lt;kit&gt;).</p></header>
${rows}
</body></html>
`;
  return files;
}
