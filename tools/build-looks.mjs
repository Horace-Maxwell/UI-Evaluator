#!/usr/bin/env node
// Generate the ui-build looks from skills/ui-build/looks/looks.json:
//   looks/<id>.css        tokens for assets/base.css (colours, faces, fluid type steps, radii, shadows)
//   looks/<id>.DESIGN.md  a DESIGN.md in the Google format with the ui-evaluator extension, valid under DEC-02 once
//                         the builder fills its three marked placeholders (name, description, the product overview)
// Colours are 12-step OKLCH ramps, lightest first, kept inside sRGB; the steps that carry text, borders and action
// fills are solved for WCAG contrast, so every text pair reaches 4.5:1 and every border and focus pair 3:1.
//   node tools/build-looks.mjs           write the files
//   node tools/build-looks.mjs --check   exit 1 when a generated file is out of date (npm run validate)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseColor, contrastRatio, oklabToLinearSrgb } from '../skills/ui-evaluator/scripts/lib/util/color.mjs';
import { lstar } from '../skills/ui-evaluator/scripts/lib/tokens/check.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'skills/ui-build/looks');
const SPEC = JSON.parse(fs.readFileSync(path.join(DIR, 'looks.json'), 'utf8'));

// --- colour ---------------------------------------------------------------------------------------------------
const r3 = (n) => Math.round(n * 1000) / 1000;
const fmt = ({ l, c, h }) => `oklch(${r3(l)} ${r3(c)} ${Math.round(h)})`;
function inGamut({ l, c, h }) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  return oklabToLinearSrgb([l, a, b]).every((v) => v >= -0.0005 && v <= 1.0005);
}
function clampChroma(col) {
  if (inGamut(col)) return col;
  let lo = 0;
  let hi = col.c;
  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2;
    if (inGamut({ ...col, c: mid })) lo = mid;
    else hi = mid;
  }
  return { ...col, c: lo };
}
const ratio = (a, b) => contrastRatio(parseColor(fmt(a)), parseColor(fmt(b)));
// COL-07 asks for a tone (CIE L*) gap as well as the ratio: 50 for text, 40 for borders and focus.
const gap = (a, b) => Math.abs(lstar(parseColor(fmt(a))) - lstar(parseColor(fmt(b))));
const textOn = (a, b) => ratio(a, b) >= 4.5 + MARGIN && gap(a, b) >= 50.5;
const edgeOn = (a, b) => ratio(a, b) >= 3 + MARGIN && gap(a, b) >= 40.5;
/** Lightest L in [lo, hi] for which test(L) holds (test must hold at lo). */
function lightestPassing(test, lo, hi) {
  if (!test(lo)) throw new Error(`no lightness in [${lo}, ${hi}] passes`);
  if (test(hi)) return hi;
  for (let i = 0; i < 30; i += 1) {
    const mid = (lo + hi) / 2;
    if (test(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}
/** Darkest L in [lo, hi] for which test(L) holds (test must hold at hi). */
function darkestPassing(test, lo, hi) {
  if (!test(hi)) throw new Error(`no lightness in [${lo}, ${hi}] passes`);
  if (test(lo)) return lo;
  for (let i = 0; i < 30; i += 1) {
    const mid = (lo + hi) / 2;
    if (test(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}
const MARGIN = 0.15; // solve to 4.65:1 and 3.15:1, so rounding never lands under the line

/** A light-theme look's neutral ramp: grounds 1–3, borders 6 and 8, secondary text 11, ink 12. */
function neutralRamp({ h, c }) {
  const L = [0.985, 0.965, 0.935, 0.9, 0.86, 0.81, 0.75, 0, 0, 0, 0, 0.23];
  const at = (l) => clampChroma({ l, c, h });
  const s2 = at(L[1]);
  const s3 = at(L[2]);
  L[7] = lightestPassing((l) => edgeOn(at(l), s2), 0.2, 0.74);
  L[10] = lightestPassing((l) => textOn(at(l), s3), 0.2, L[7] - 0.06);
  L[8] = L[7] - (L[7] - L[10]) / 3;
  L[9] = L[7] - (2 * (L[7] - L[10])) / 3;
  return L.map((l) => at(l));
}
/** An accent ramp: tints 1–4, solid fill 9 (white text on it and it on the ground both reach 4.5:1), hover 10. */
function accentRamp({ h, c }, ground) {
  const profile = [0.18, 0.3, 0.45, 0.6, 0.72, 0.82, 0.9, 0.97, 1, 0.95, 0.8, 0.6];
  const at = (l, i) => clampChroma({ l, c: c * profile[i], h });
  const white = { l: 0.995, c: 0, h };
  const l9 = lightestPassing((l) => textOn(white, at(l, 8)) && textOn(at(l, 8), ground), 0.15, 0.8);
  const top = [0.975, 0.95, 0.915, 0.87, 0.81, 0.745, 0.68, 0.62];
  const L = [...top, l9, l9 - 0.07, Math.min(0.4, l9 - 0.13), Math.min(0.27, l9 - 0.2)];
  // Keep the ramp strictly darker step by step when the solved fill is light (yellow hues).
  for (let i = 7; i >= 0; i -= 1) if (L[i] <= L[i + 1] + 0.02) L[i] = Math.min(0.99, L[i + 1] + 0.03);
  return L.map((l, i) => at(l, i));
}
/** A status colour dark enough for white text. */
function statusColor(h, c) {
  const white = { l: 0.995, c: 0, h };
  const l = lightestPassing((x) => textOn(white, clampChroma({ l: x, c, h })), 0.2, 0.75);
  return clampChroma({ l, c, h });
}

/** "neutral.12" | "accent.2" | "oklch(...)" → colour. */
function pick(ref, ramps) {
  const m = String(ref).match(/^(neutral|accent)\.(\d+)$/);
  if (m) return ramps[m[1]][Number(m[2]) - 1];
  const p = parseColor(ref);
  if (!p) throw new Error(`not a colour reference: ${ref}`);
  const mm = String(ref).match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (!mm) throw new Error(`explicit colours are written in oklch(): ${ref}`);
  return { l: Number(mm[1]), c: Number(mm[2]), h: Number(mm[3]) };
}

function lightPalette(look) {
  const neutral = neutralRamp(look.neutral);
  const accent = accentRamp(look.accent, neutral[0]);
  const ramps = { neutral, accent };
  const steps = {
    surface: 'neutral.1', 'surface-container': 'neutral.2', 'surface-container-high': 'neutral.3',
    'outline-variant': 'neutral.6', outline: 'neutral.8', 'on-surface-variant': 'neutral.11', 'on-surface': 'neutral.12',
    primary: 'accent.9', 'primary-hover': 'accent.10', focus: 'accent.9', selection: 'accent.3',
  };
  const roles = Object.fromEntries(Object.entries(steps).map(([k, v]) => [k, pick(v, ramps)]));
  roles['on-primary'] = { l: 0.995, c: 0, h: look.accent.h };
  roles['accent-tint'] = accent[1];
  roles['on-accent-tint'] = accent[11];
  const status = { error: statusColor(27, 0.19), success: statusColor(150, 0.12), warning: statusColor(65, 0.13), info: statusColor(245, 0.12) };
  for (const [k, v] of Object.entries(status)) {
    roles[k] = v;
    roles[`on-${k}`] = { l: 0.995, c: 0, h: v.h };
  }
  roles['band-alt'] = pick(look.band_alt, ramps);
  roles['band-accent'] = pick(look.band_accent.color, ramps);
  roles['on-band-accent'] = pick(look.band_accent.on, ramps);
  roles['band-inverse'] = pick(look.band_inverse, ramps);
  roles['on-band-inverse'] = neutral[0];
  return { ramps, steps, roles, themes: ['light'] };
}

/** A dark look: grounds near black, raised surfaces lighter, light ink, a light primary fill with dark text. */
function darkPalette(look) {
  const { h, c } = look.neutral;
  const at = (l) => clampChroma({ l, c, h });
  const ground = at(0.16);
  const s2 = at(0.2);
  const s3 = at(0.24);
  const ink2 = at(darkestPassing((l) => textOn(at(l), s3) && textOn(at(l), s2), 0.3, 0.95));
  const outline = at(darkestPassing((l) => edgeOn(at(l), s2) && edgeOn(at(l), ground), 0.25, 0.9));
  const ink = at(0.97);
  const ramp = [0.97, 0.9, 0.82, ink2.l + 0.06, ink2.l, (ink2.l + outline.l) / 2, outline.l, 0.32, 0.27, 0.24, 0.2, 0.16].map((l) => at(l));
  const roles = {
    surface: ground, 'surface-container': s2, 'surface-container-high': s3, 'outline-variant': at(0.3), outline,
    'on-surface-variant': ink2, 'on-surface': ink, primary: ink, 'primary-hover': at(0.88), 'on-primary': ground,
    focus: ink, selection: at(0.3), 'accent-tint': at(0.27), 'on-accent-tint': ink,
  };
  const darkStatus = (hh, cc) => {
    const l = darkestPassing((x) => textOn(ground, clampChroma({ l: x, c: cc, h: hh })), 0.3, 0.95);
    return clampChroma({ l, c: cc, h: hh });
  };
  for (const [k, v] of Object.entries({ error: darkStatus(25, 0.17), success: darkStatus(150, 0.13), warning: darkStatus(75, 0.13), info: darkStatus(245, 0.12) })) {
    roles[k] = v;
    roles[`on-${k}`] = ground;
  }
  const ramps = { neutral: ramp };
  roles['band-alt'] = s2;
  roles['band-accent'] = s3;
  roles['on-band-accent'] = ink;
  roles['band-inverse'] = ink;
  roles['on-band-inverse'] = ground;
  return { ramps, steps: null, roles, themes: ['dark'] };
}

// --- type -----------------------------------------------------------------------------------------------------
const VW_MIN = 360;
const VW_MAX = 1240;
const rem = (px) => `${Math.round((px / 16) * 1000) / 1000}rem`;
function typeSteps(t) {
  const out = {};
  for (let i = -1; i <= 6; i += 1) {
    // Display type stops at 6rem (TYP-09).
    const min = Math.min(96, t.base_min * t.ratio_min ** i);
    const max = Math.min(96, t.base_max * t.ratio_max ** i);
    const slope = (max - min) / (VW_MAX - VW_MIN);
    const intercept = min - slope * VW_MIN;
    out[i] = { min, max, css: Math.abs(max - min) < 0.01 ? rem(max) : `clamp(${rem(Math.min(min, max))}, ${rem(intercept)} + ${Math.round(slope * 10000) / 100}vw, ${rem(Math.max(min, max))})` };
  }
  return out;
}

const quoteFamily = (f) => (/^(system-ui|-apple-system|serif|sans-serif|monospace)$/.test(f) ? f : `"${f}"`);
const CJK_SERIF = '"Songti SC", "STSong", "SimSun", serif';
const CJK_SANS = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';

function cssFor(look, pal, steps) {
  const f = look.fonts;
  const R = pal.roles;
  const tok = {
    '--surface': R.surface, '--surface-2': R['surface-container'], '--surface-3': R['surface-container-high'],
    '--ink': R['on-surface'], '--ink-2': R['on-surface-variant'], '--line': R['outline-variant'], '--line-strong': R.outline,
    '--primary': R.primary, '--primary-hover': R['primary-hover'], '--on-primary': R['on-primary'], '--focus': R.focus, '--selection': R.selection,
    '--accent-tint': R['accent-tint'], '--on-accent-tint': R['on-accent-tint'],
    '--error': R.error, '--on-error': R['on-error'], '--success': R.success, '--on-success': R['on-success'],
    '--warning': R.warning, '--on-warning': R['on-warning'], '--info': R.info, '--on-info': R['on-info'],
    '--band-alt': R['band-alt'], '--band-accent': R['band-accent'], '--on-band-accent': R['on-band-accent'],
    '--band-inverse': R['band-inverse'], '--on-band-inverse': R['on-band-inverse'],
  };
  const serifCjk = /Serif/.test(f.display_cjk);
  const radius = look.radius;
  const control = radius.control === 'pill' ? 'var(--radius-pill)' : `var(--radius-${radius.control})`;
  const lines = [
    `/* Look: ${look.name} (${look.name_zh}). Generated by tools/build-looks.mjs from looks.json; do not edit. */`,
    `/* ${look.summary} */`,
    f.gf ? `/* Fonts: <link rel="stylesheet" href="https://fonts.googleapis.com/css2?${f.gf}&display=swap"> in <head>, after a preconnect to fonts.googleapis.com and fonts.gstatic.com. Chinese pages add ${f.display_cjk}${f.text_cjk !== f.display_cjk ? ` and ${f.text_cjk}` : ''}: see references/fonts.md. */` : '/* Fonts: the platform face; nothing to load. */',
    ':root {',
    `  color-scheme: ${pal.themes[0]};`,
    ...Object.entries(tok).map(([k, v]) => `  ${k}: ${fmt(v)};`),
    `  --font-display: ${quoteFamily(f.display)}, ${f.display_fallback};`,
    `  --font-text: ${quoteFamily(f.text)}, ${f.text_fallback};`,
    `  --font-display-cjk: ${quoteFamily(f.display_cjk)}, ${serifCjk ? CJK_SERIF : CJK_SANS};`,
    `  --font-text-cjk: ${quoteFamily(f.text_cjk)}, ${CJK_SANS};`,
    `  --weight-text: ${f.weights.text}; --weight-strong: ${f.weights.strong}; --weight-heading: ${f.weights.heading}; --weight-display: ${f.weights.display};`,
    `  --track-display: ${look.type.track_display}; --leading-body: ${look.type.leading_body}; --leading-display: ${look.type.leading_display};`,
    ...[-1, 0, 1, 2, 3, 4, 5, 6].map((i) => `  --step-${i}: ${steps[i].css};`),
    `  --radius-sm: ${radius.sm}px; --radius-md: ${radius.md}px; --radius-lg: ${radius.lg}px; --radius-control: ${control};`,
    `  --shadow-1: ${look.shadows.s1}; --shadow-2: ${look.shadows.s2};`,
    look.care ? '  --control: 3.5rem;' : '  --control: 3rem;',
    '}',
  ];
  if (look.id === 'civic-plain') {
    lines.push('/* GOV.UK-style focus: a yellow fill with a dark underline on links and buttons, always visible. */');
    lines.push(':is(a, .btn):focus-visible { outline: 3px solid transparent; background: oklch(0.9 0.18 98); color: var(--ink); box-shadow: 0 -2px oklch(0.9 0.18 98), 0 4px var(--ink); text-decoration: none; }');
    lines.push('.btn { box-shadow: 0 2px 0 color-mix(in oklch, var(--primary) 60%, black); }');
  }
  if (look.id === 'bold-community') lines.push('.btn, .card, .choice { border-width: 3px; }');
  if (look.id === 'editorial') lines.push('h2 { border-top: 1px solid var(--ink); padding-top: var(--space-4); }');
  if (look.id === 'ink-heritage') lines.push('.card { border: 1px solid var(--ink); outline: 1px solid var(--line-strong); outline-offset: -6px; }');
  return `${lines.join('\n')}\n`;
}

// --- DESIGN.md --------------------------------------------------------------------------------------------------
const ELEVATION_TEXT = {
  shadows: 'Soft, warm shadows lift the objects people can pick: cards for classes, products or plans. Sections never float; they sit on bands.',
  borders: 'Depth comes from rules and borders, not shadows. A shadow appears only on what floats: menus and dialogs.',
  tonal: 'Raised things sit on a lighter or tinted tone instead of a shadow. A shadow appears only on what floats.',
  flat: 'Flat. Tone changes between bands carry the structure; a shadow appears only on what floats.',
};
const MOTION = {
  calm: { feedback: 120, state: 180, overlay_enter: 220, overlay_exit: 160, scrim: 200, focal: 'none', stagger: 0 },
  balanced: { feedback: 120, state: 200, overlay_enter: 240, overlay_exit: 180, scrim: 200, focal: 400, stagger: 40 },
};

function designFor(look, pal, steps) {
  const R = pal.roles;
  const f = look.fonts;
  const colorKeys = ['surface', 'surface-container', 'surface-container-high', 'on-surface', 'on-surface-variant', 'outline', 'outline-variant', 'primary', 'primary-hover', 'on-primary', 'focus', 'selection', 'error', 'on-error', 'success', 'on-success', 'warning', 'on-warning', 'info', 'on-info', 'band-alt', 'band-accent', 'on-band-accent', 'band-inverse', 'on-band-inverse'];
  const fam = (x) => `"${x}"`;
  const size = (i) => rem(Math.max(steps[i].min, steps[i].max));
  const body = look.type;
  const cjkLine = `${f.display_cjk}${f.text_cjk !== f.display_cjk ? ` for display, ${f.text_cjk} for text` : ''}`;
  const m = MOTION[look.motion];
  const darkOnly = pal.themes[0] === 'dark';
  const rampsYaml = Object.entries(pal.ramps).map(([k, v]) => `    ${k}: [${v.map((c) => `"${fmt(c)}"`).join(', ')}]`).join('\n');
  const stepsYaml = pal.steps ? `  role_steps: {${Object.entries(pal.steps).map(([k, v]) => `${k}: ${v}`).join(', ')}}\n` : '';
  const colorsYaml = colorKeys.map((k) => `  ${k}: "${fmt(R[k])}"`).join('\n');
  const control = look.radius.control === 'pill' ? 'full' : look.radius.control;
  const fm = `---
version: alpha
name: "<product name> interface"
description: "<one sentence: the product, its audience and the pages this file governs>"
colors:
${colorsYaml}
typography:
  display: {fontFamily: ${fam(f.display)}, fontSize: ${size(6)}, fontWeight: ${f.weights.display}, lineHeight: ${body.leading_display}}
  headline: {fontFamily: ${fam(f.display)}, fontSize: ${size(4)}, fontWeight: ${f.weights.heading}, lineHeight: 1.2}
  title: {fontFamily: ${fam(f.text)}, fontSize: ${size(2)}, fontWeight: ${f.weights.heading}, lineHeight: 1.3}
  body: {fontFamily: ${fam(f.text)}, fontSize: ${size(0)}, fontWeight: ${f.weights.text}, lineHeight: ${body.leading_body}}
  label: {fontFamily: ${fam(f.text)}, fontSize: ${size(-1)}, fontWeight: ${f.weights.strong}, lineHeight: 1.3}
rounded: {none: 0px, sm: ${look.radius.sm}px, md: ${look.radius.md}px, lg: ${look.radius.lg}px, full: 9999px}
spacing: {xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px, 3xl: 64px, 4xl: 96px, 5xl: 128px, page-edge: 16px}
components:
  page: {backgroundColor: "{colors.surface}", textColor: "{colors.on-surface}", typography: "{typography.body}"}
  panel: {backgroundColor: "{colors.surface-container}", textColor: "{colors.on-surface}", rounded: "{rounded.lg}", padding: "{spacing.lg}"}
  menu: {backgroundColor: "{colors.surface-container-high}", textColor: "{colors.on-surface}", rounded: "{rounded.md}"}
  meta-text: {backgroundColor: "{colors.surface-container-high}", textColor: "{colors.on-surface-variant}", typography: "{typography.label}"}
  button-primary: {backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", typography: "{typography.label}", rounded: "{rounded.${control}}", padding: "{spacing.lg}", height: ${look.care ? '3.5rem' : '3rem'}}
  button-primary-hover: {backgroundColor: "{colors.primary-hover}", textColor: "{colors.on-primary}"}
  input: {backgroundColor: "{colors.surface}", textColor: "{colors.on-surface}", typography: "{typography.body}", rounded: "{rounded.sm}", height: ${look.care ? '3.5rem' : '3rem'}}
  row-selected: {backgroundColor: "{colors.selection}", textColor: "{colors.on-surface}"}
  focus-ring: {backgroundColor: "{colors.focus}"}
  notice-error: {backgroundColor: "{colors.error}", textColor: "{colors.on-error}"}
  notice-success: {backgroundColor: "{colors.success}", textColor: "{colors.on-success}"}
  notice-warning: {backgroundColor: "{colors.warning}", textColor: "{colors.on-warning}"}
  notice-info: {backgroundColor: "{colors.info}", textColor: "{colors.on-info}"}
  band-alt: {backgroundColor: "{colors.band-alt}", textColor: "{colors.on-surface}"}
  band-accent: {backgroundColor: "{colors.band-accent}", textColor: "{colors.on-band-accent}"}
  band-inverse: {backgroundColor: "{colors.band-inverse}", textColor: "{colors.on-band-inverse}"}
ui-evaluator:
  status: draft
  look: ${look.id}
  surface_choices:
    - {id: home, color_strategy: ${look.id === 'product-clean' || look.id === 'civic-plain' || look.id === 'product-dark' ? 'restrained' : 'committed'}, motion: ${look.motion}}
  brand_attributes:
${look.attributes.map((a) => `    - {is: "${a.is}", not: "${a.not}"}`).join('\n')}
  themes:
    shipped: [${pal.themes[0]}]
    use_scene: "${darkOnly ? 'people who work in dark tools all day, on desktop screens' : 'visitors on phones and laptops in ordinary indoor light'}"
${darkOnly ? `    dark: {colors: {${colorKeys.map((k) => `${k}: "${fmt(R[k])}"`).join(', ')}}}\n` : ''}  ramps:
${rampsYaml}
${stepsYaml}  type:
    scale_ratio: ${look.type.ratio_max}
    fluid: "${look.type.base_min}px to ${look.type.base_max}px body between ${VW_MIN} and ${VW_MAX} px wide; ratio ${look.type.ratio_min} to ${look.type.ratio_max}"
    measure_chars: {latin_min: 45, latin_max: 75, cjk_max: 40}
    families: "${f.text} for text${f.display !== f.text ? `, ${f.display} for display` : ''}"
    cjk_families: "${cjkLine}"
  layout: {breakpoints_px: [768, 880, 1200], density: comfortable, layers: "content, sticky header, menus, dialogs, toasts"}
  elevation: {approach: ${look.elevation}}
  motion:
    duration_ms: {${Object.entries(m).map(([k, v]) => `${k}: ${v}`).join(', ')}}
    easing: {enter: "cubic-bezier(0.2, 0, 0, 1)", exit: "cubic-bezier(0.4, 0, 1, 1)", move: "cubic-bezier(0.2, 0, 0, 1)"}
    springs: none
    reduced_motion: "no spatial motion; colour and opacity feedback up to 150 ms"
  states: {controls: [default, hover, focus-visible, active, disabled, loading, error, success], data_views: [loading, empty, error, partial, stale], focus_style: "${look.id === 'civic-plain' ? 'yellow fill with a dark underline' : '3 px outline in the focus colour, 2 px offset'}"}
  copy:
    case: {buttons: sentence, headings: sentence, navigation: sentence, labels: sentence}
    zh_address: 您
  direction: {chosen: "look:${look.id}"}
  declared_exceptions: []
  accepted_tells: []
  waivers: ".ui-evaluator/waivers.json"
---`;
  const bodyMd = `
# ${look.name} design system

## Overview

[Write one paragraph: the product, who uses it and in what scene, and the one thing from its world the first screen shows.]

Look: **${look.name}** (${look.name_zh}). ${look.summary} Attributes: ${look.attributes.map((a) => `${a.is}, not ${a.not}`).join('; ')}.

## Colors

${darkOnly ? 'One near-black ground with two lighter raised tones; light ink; a light primary fill with dark text. Colour beyond greys appears only in status and in the product\'s own interface.' : `Grounds are the first three neutral steps; ${look.band_accent.color === 'neutral.2' ? 'the second ground marks alternate bands' : 'an accent band colour marks the one section that matters most'}. The accent is used for what can be pressed and for focus, never as decoration across a whole section.`} Status colours carry an icon or a word as well as the colour. Every text pair reaches 4.5:1 and every border and focus pair 3:1 in the shipped theme.

## Typography

${f.display === f.text ? `${f.text} throughout` : `${f.display} for display and headings, ${f.text} for text`}; Chinese pages use ${cjkLine}. Body ${look.type.base_min}–${look.type.base_max} px with ${look.type.leading_body} line height; steps grow by ${look.type.ratio_min}–${look.type.ratio_max} from phone to desktop. Display tracking ${look.type.track_display}.

## Layout

Full-bleed bands in two or three ground tones; content in a container of up to 72 rem with a 16 px edge on phones; text measure 38 rem (34 rem for Chinese). Sections are separated by space and tone, not by boxes.

## Elevation & Depth

${ELEVATION_TEXT[look.elevation]}

## Shapes

Radii ${look.radius.sm}, ${look.radius.md} and ${look.radius.lg} px; controls ${look.radius.control === 'pill' ? 'are pills' : `use the ${look.radius.control} radius`}. Nested corners stay concentric.

## Components

Primary button filled in the accent; secondary button outlined; inputs with a strong 2 px border at ${look.care ? '56' : '48'} px tall; choice cards on native radios; an error summary that takes focus; divided lists for schedules and facts.

## Do's and Don'ts

- Do show the subject's real thing in the first screen: a photograph, a drawn object, the timetable itself.
- Do keep one accent for actions; let the grounds and the type carry the mood.
- Don't invent facts: phone numbers, prices, names and reviews come from the owner or stay marked as placeholders.
- Don't put a card around every section.

## Motion

${look.motion === 'calm' ? 'Calm: feedback and state changes only (120–220 ms), nothing on scroll.' : 'Balanced: feedback and state changes, plus one focal moment on the first screen at most.'} Reduced motion removes all movement and keeps colour feedback.

## Voice and tone

Plain, warm and specific; sentence case; numbers and times written as people say them. Chinese copy addresses the reader as 您 unless the owner says otherwise.

## Direction contract

Look **${look.id}**, chosen for this product's subject and audience: [say in one sentence why this look fits, and what from the product's world makes it specific].

## Decisions log

- [Date: what was decided and why; for example the accent changed to the owner's brand colour.]
`;
  return `${fm}\n${bodyMd}`;
}

// --- main ------------------------------------------------------------------------------------------------------
const outputs = new Map();
for (const look of SPEC.looks) {
  const pal = look.dark ? darkPalette(look) : lightPalette(look);
  const steps = typeSteps(look.type);
  outputs.set(path.join(DIR, `${look.id}.css`), cssFor(look, pal, steps));
  outputs.set(path.join(DIR, `${look.id}.DESIGN.md`), designFor(look, pal, steps));
}
const check = process.argv.includes('--check');
let stale = 0;
for (const [file, text] of outputs) {
  const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (cur === text) continue;
  if (check) {
    stale += 1;
    process.stderr.write(`out of date: ${path.relative(ROOT, file)} (run node tools/build-looks.mjs)\n`);
  } else fs.writeFileSync(file, text);
}
if (check && stale) process.exit(1);
if (!check) process.stdout.write(`looks: ${SPEC.looks.length} look(s), ${outputs.size} file(s) written to ${path.relative(ROOT, DIR)}\n`);
