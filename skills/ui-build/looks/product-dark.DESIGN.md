---
version: alpha
name: "<product name> interface"
description: "<one sentence: the product, its audience and the pages this file governs>"
colors:
  surface: "oklch(0.16 0.006 265)"
  surface-container: "oklch(0.2 0.006 265)"
  surface-container-high: "oklch(0.24 0.006 265)"
  on-surface: "oklch(0.97 0.006 265)"
  on-surface-variant: "oklch(0.676 0.006 265)"
  outline: "oklch(0.55 0.006 265)"
  outline-variant: "oklch(0.3 0.006 265)"
  primary: "oklch(0.97 0.006 265)"
  primary-hover: "oklch(0.88 0.006 265)"
  on-primary: "oklch(0.16 0.006 265)"
  focus: "oklch(0.97 0.006 265)"
  selection: "oklch(0.3 0.006 265)"
  error: "oklch(0.626 0.17 25)"
  on-error: "oklch(0.16 0.006 265)"
  success: "oklch(0.591 0.13 150)"
  on-success: "oklch(0.16 0.006 265)"
  warning: "oklch(0.611 0.129 75)"
  on-warning: "oklch(0.16 0.006 265)"
  info: "oklch(0.603 0.12 245)"
  on-info: "oklch(0.16 0.006 265)"
  band-alt: "oklch(0.2 0.006 265)"
  band-accent: "oklch(0.24 0.006 265)"
  on-band-accent: "oklch(0.97 0.006 265)"
  band-inverse: "oklch(0.97 0.006 265)"
  on-band-inverse: "oklch(0.16 0.006 265)"
typography:
  display: {fontFamily: "Inter", fontSize: 5.61rem, fontWeight: 600, lineHeight: 1.1}
  headline: {fontFamily: "Inter", fontSize: 3.157rem, fontWeight: 600, lineHeight: 1.2}
  title: {fontFamily: "Inter", fontSize: 1.777rem, fontWeight: 600, lineHeight: 1.3}
  body: {fontFamily: "Inter", fontSize: 1rem, fontWeight: 400, lineHeight: 1.6}
  label: {fontFamily: "Inter", fontSize: 0.8rem, fontWeight: 500, lineHeight: 1.3}
rounded: {none: 0px, sm: 6px, md: 8px, lg: 12px, full: 9999px}
spacing: {xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px, 3xl: 64px, 4xl: 96px, 5xl: 128px, page-edge: 16px}
components:
  page: {backgroundColor: "{colors.surface}", textColor: "{colors.on-surface}", typography: "{typography.body}"}
  panel: {backgroundColor: "{colors.surface-container}", textColor: "{colors.on-surface}", rounded: "{rounded.lg}", padding: "{spacing.lg}"}
  menu: {backgroundColor: "{colors.surface-container-high}", textColor: "{colors.on-surface}", rounded: "{rounded.md}"}
  meta-text: {backgroundColor: "{colors.surface-container-high}", textColor: "{colors.on-surface-variant}", typography: "{typography.label}"}
  button-primary: {backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", typography: "{typography.label}", rounded: "{rounded.md}", padding: "{spacing.lg}", height: 3rem}
  button-primary-hover: {backgroundColor: "{colors.primary-hover}", textColor: "{colors.on-primary}"}
  input: {backgroundColor: "{colors.surface}", textColor: "{colors.on-surface}", typography: "{typography.body}", rounded: "{rounded.sm}", height: 3rem}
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
  look: product-dark
  surface_choices:
    - {id: home, color_strategy: restrained, motion: calm}
  brand_attributes:
    - {is: "precise", not: "sterile"}
    - {is: "quiet", not: "dull"}
    - {is: "fast", not: "frantic"}
  themes:
    shipped: [dark]
    use_scene: "people who work in dark tools all day, on desktop screens"
    dark: {colors: {surface: "oklch(0.16 0.006 265)", surface-container: "oklch(0.2 0.006 265)", surface-container-high: "oklch(0.24 0.006 265)", on-surface: "oklch(0.97 0.006 265)", on-surface-variant: "oklch(0.676 0.006 265)", outline: "oklch(0.55 0.006 265)", outline-variant: "oklch(0.3 0.006 265)", primary: "oklch(0.97 0.006 265)", primary-hover: "oklch(0.88 0.006 265)", on-primary: "oklch(0.16 0.006 265)", focus: "oklch(0.97 0.006 265)", selection: "oklch(0.3 0.006 265)", error: "oklch(0.626 0.17 25)", on-error: "oklch(0.16 0.006 265)", success: "oklch(0.591 0.13 150)", on-success: "oklch(0.16 0.006 265)", warning: "oklch(0.611 0.129 75)", on-warning: "oklch(0.16 0.006 265)", info: "oklch(0.603 0.12 245)", on-info: "oklch(0.16 0.006 265)", band-alt: "oklch(0.2 0.006 265)", band-accent: "oklch(0.24 0.006 265)", on-band-accent: "oklch(0.97 0.006 265)", band-inverse: "oklch(0.97 0.006 265)", on-band-inverse: "oklch(0.16 0.006 265)"}}
  ramps:
    neutral: ["oklch(0.97 0.006 265)", "oklch(0.9 0.006 265)", "oklch(0.82 0.006 265)", "oklch(0.736 0.006 265)", "oklch(0.676 0.006 265)", "oklch(0.613 0.006 265)", "oklch(0.55 0.006 265)", "oklch(0.32 0.006 265)", "oklch(0.27 0.006 265)", "oklch(0.24 0.006 265)", "oklch(0.2 0.006 265)", "oklch(0.16 0.006 265)"]
  type:
    scale_ratio: 1.333
    fluid: "16px to 16px body between 360 and 1240 px wide; ratio 1.25 to 1.333"
    measure_chars: {latin_min: 45, latin_max: 75, cjk_max: 40}
    families: "Inter for text"
    cjk_families: "Noto Sans SC"
  layout: {breakpoints_px: [768, 880, 1200], density: comfortable, layers: "content, sticky header, menus, dialogs, toasts"}
  elevation: {approach: borders}
  motion:
    duration_ms: {feedback: 120, state: 180, overlay_enter: 220, overlay_exit: 160, scrim: 200, focal: none, stagger: 0}
    easing: {enter: "cubic-bezier(0.2, 0, 0, 1)", exit: "cubic-bezier(0.4, 0, 1, 1)", move: "cubic-bezier(0.2, 0, 0, 1)"}
    springs: none
    reduced_motion: "no spatial motion; colour and opacity feedback up to 150 ms"
  states: {controls: [default, hover, focus-visible, active, disabled, loading, error, success], data_views: [loading, empty, error, partial, stale], focus_style: "3 px outline in the focus colour, 2 px offset"}
  copy:
    case: {buttons: sentence, headings: sentence, navigation: sentence, labels: sentence}
    zh_address: 您
  direction: {chosen: "look:product-dark"}
  declared_exceptions: []
  accepted_tells: []
  waivers: ".ui-evaluator/waivers.json"
---

# Product dark design system

## Overview

[Write one paragraph: the product, who uses it and in what scene, and the one thing from its world the first screen shows.]

Look: **Product dark** (暗色产品). In the manner of Linear and Vercel: one near-black ground, Inter set tight, light ink, a light primary button, 8 px corners and hairline borders; the product's own interface does the showing. Attributes: precise, not sterile; quiet, not dull; fast, not frantic.

## Colors

One near-black ground with two lighter raised tones; light ink; a light primary fill with dark text. Colour beyond greys appears only in status and in the product's own interface. Status colours carry an icon or a word as well as the colour. Every text pair reaches 4.5:1 and every border and focus pair 3:1 in the shipped theme.

## Typography

Inter throughout; Chinese pages use Noto Sans SC. Body 16–16 px with 1.6 line height; steps grow by 1.25–1.333 from phone to desktop. Display tracking -0.022em.

## Layout

Full-bleed bands in two or three ground tones; content in a container of up to 72 rem with a 16 px edge on phones; text measure 38 rem (34 rem for Chinese). Sections are separated by space and tone, not by boxes.

## Elevation & Depth

Depth comes from rules and borders, not shadows. A shadow appears only on what floats: menus and dialogs.

## Shapes

Radii 6, 8 and 12 px; controls use the md radius. Nested corners stay concentric.

## Components

Primary button filled in the accent; secondary button outlined; inputs with a strong 2 px border at 48 px tall; choice cards on native radios; an error summary that takes focus; divided lists for schedules and facts.

## Do's and Don'ts

- Do show the subject's real thing in the first screen: a photograph, a drawn object, the timetable itself.
- Do keep one accent for actions; let the grounds and the type carry the mood.
- Don't invent facts: phone numbers, prices, names and reviews come from the owner or stay marked as placeholders.
- Don't put a card around every section.

## Motion

Calm: feedback and state changes only (120–220 ms), nothing on scroll. Reduced motion removes all movement and keeps colour feedback.

## Voice and tone

Plain, warm and specific; sentence case; numbers and times written as people say them. Chinese copy addresses the reader as 您 unless the owner says otherwise.

## Direction contract

Look **product-dark**, chosen for this product's subject and audience: [say in one sentence why this look fits, and what from the product's world makes it specific].

## Decisions log

- [Date: what was decided and why; for example the accent changed to the owner's brand colour.]
