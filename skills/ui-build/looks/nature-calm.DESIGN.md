---
version: alpha
name: "<product name> interface"
description: "<one sentence: the product, its audience and the pages this file governs>"
colors:
  surface: "oklch(0.985 0.01 110)"
  surface-container: "oklch(0.965 0.01 110)"
  surface-container-high: "oklch(0.935 0.01 110)"
  on-surface: "oklch(0.23 0.01 110)"
  on-surface-variant: "oklch(0.499 0.01 110)"
  outline: "oklch(0.615 0.01 110)"
  outline-variant: "oklch(0.81 0.01 110)"
  primary: "oklch(0.541 0.08 150)"
  primary-hover: "oklch(0.471 0.076 150)"
  on-primary: "oklch(0.995 0 150)"
  focus: "oklch(0.541 0.08 150)"
  selection: "oklch(0.915 0.036 150)"
  error: "oklch(0.579 0.19 27)"
  on-error: "oklch(0.995 0 27)"
  success: "oklch(0.543 0.12 150)"
  on-success: "oklch(0.995 0 150)"
  warning: "oklch(0.564 0.127 65)"
  on-warning: "oklch(0.995 0 65)"
  info: "oklch(0.554 0.12 245)"
  on-info: "oklch(0.995 0 245)"
  band-alt: "oklch(0.975 0.014 150)"
  band-accent: "oklch(0.95 0.024 150)"
  on-band-accent: "oklch(0.27 0.048 150)"
  band-inverse: "oklch(0.27 0.048 150)"
  on-band-inverse: "oklch(0.985 0.01 110)"
typography:
  display: {fontFamily: "Cormorant Garamond", fontSize: 5.43rem, fontWeight: 600, lineHeight: 1.1}
  headline: {fontFamily: "Cormorant Garamond", fontSize: 3.213rem, fontWeight: 600, lineHeight: 1.2}
  title: {fontFamily: "Nunito Sans", fontSize: 1.901rem, fontWeight: 600, lineHeight: 1.3}
  body: {fontFamily: "Nunito Sans", fontSize: 1.125rem, fontWeight: 400, lineHeight: 1.65}
  label: {fontFamily: "Nunito Sans", fontSize: 0.865rem, fontWeight: 600, lineHeight: 1.3}
rounded: {none: 0px, sm: 6px, md: 12px, lg: 24px, full: 9999px}
spacing: {xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, 2xl: 48px, 3xl: 64px, 4xl: 96px, 5xl: 128px, page-edge: 16px}
components:
  page: {backgroundColor: "{colors.surface}", textColor: "{colors.on-surface}", typography: "{typography.body}"}
  panel: {backgroundColor: "{colors.surface-container}", textColor: "{colors.on-surface}", rounded: "{rounded.lg}", padding: "{spacing.lg}"}
  menu: {backgroundColor: "{colors.surface-container-high}", textColor: "{colors.on-surface}", rounded: "{rounded.md}"}
  meta-text: {backgroundColor: "{colors.surface-container-high}", textColor: "{colors.on-surface-variant}", typography: "{typography.label}"}
  button-primary: {backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", typography: "{typography.label}", rounded: "{rounded.full}", padding: "{spacing.lg}", height: 3rem}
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
  look: nature-calm
  surface_choices:
    - {id: home, color_strategy: committed, motion: calm}
  brand_attributes:
    - {is: "restful", not: "sleepy"}
    - {is: "natural", not: "rustic"}
    - {is: "refined", not: "exclusive"}
  themes:
    shipped: [light]
    use_scene: "visitors on phones and laptops in ordinary indoor light"
  ramps:
    neutral: ["oklch(0.985 0.01 110)", "oklch(0.965 0.01 110)", "oklch(0.935 0.01 110)", "oklch(0.9 0.01 110)", "oklch(0.86 0.01 110)", "oklch(0.81 0.01 110)", "oklch(0.75 0.01 110)", "oklch(0.615 0.01 110)", "oklch(0.577 0.01 110)", "oklch(0.538 0.01 110)", "oklch(0.499 0.01 110)", "oklch(0.23 0.01 110)"]
    accent: ["oklch(0.975 0.014 150)", "oklch(0.95 0.024 150)", "oklch(0.915 0.036 150)", "oklch(0.87 0.048 150)", "oklch(0.81 0.058 150)", "oklch(0.745 0.066 150)", "oklch(0.68 0.072 150)", "oklch(0.62 0.078 150)", "oklch(0.541 0.08 150)", "oklch(0.471 0.076 150)", "oklch(0.4 0.064 150)", "oklch(0.27 0.048 150)"]
  role_steps: {surface: neutral.1, surface-container: neutral.2, surface-container-high: neutral.3, outline-variant: neutral.6, outline: neutral.8, on-surface-variant: neutral.11, on-surface: neutral.12, primary: accent.9, primary-hover: accent.10, focus: accent.9, selection: accent.3}
  type:
    scale_ratio: 1.3
    fluid: "16px to 18px body between 360 and 1240 px wide; ratio 1.2 to 1.3"
    measure_chars: {latin_min: 45, latin_max: 75, cjk_max: 40}
    families: "Nunito Sans for text, Cormorant Garamond for display"
    cjk_families: "Noto Serif SC for display, Noto Sans SC for text"
  layout: {breakpoints_px: [768, 880, 1200], density: comfortable, layers: "content, sticky header, menus, dialogs, toasts"}
  elevation: {approach: tonal}
  motion:
    duration_ms: {feedback: 120, state: 180, overlay_enter: 220, overlay_exit: 160, scrim: 200, focal: none, stagger: 0}
    easing: {enter: "cubic-bezier(0.2, 0, 0, 1)", exit: "cubic-bezier(0.4, 0, 1, 1)", move: "cubic-bezier(0.2, 0, 0, 1)"}
    springs: none
    reduced_motion: "no spatial motion; colour and opacity feedback up to 150 ms"
  states: {controls: [default, hover, focus-visible, active, disabled, loading, error, success], data_views: [loading, empty, error, partial, stale], focus_style: "3 px outline in the focus colour, 2 px offset"}
  copy:
    case: {buttons: sentence, headings: sentence, navigation: sentence, labels: sentence}
    zh_address: 您
  direction: {chosen: "look:nature-calm"}
  declared_exceptions: []
  accepted_tells: []
  waivers: ".ui-evaluator/waivers.json"
---

# Nature calm design system

## Overview

[Write one paragraph: the product, who uses it and in what scene, and the one thing from its world the first screen shows.]

Look: **Nature calm** (自然安静). Soft off-white and sage, an elegant serif display, rounded photographs of real places and lots of air. Rest, outdoors and wellbeing. Attributes: restful, not sleepy; natural, not rustic; refined, not exclusive.

## Colors

Grounds are the first three neutral steps; an accent band colour marks the one section that matters most. The accent is used for what can be pressed and for focus, never as decoration across a whole section. Status colours carry an icon or a word as well as the colour. Every text pair reaches 4.5:1 and every border and focus pair 3:1 in the shipped theme.

## Typography

Cormorant Garamond for display and headings, Nunito Sans for text; Chinese pages use Noto Serif SC for display, Noto Sans SC for text. Body 16–18 px with 1.65 line height; steps grow by 1.2–1.3 from phone to desktop. Display tracking -0.01em.

## Layout

Full-bleed bands in two or three ground tones; content in a container of up to 72 rem with a 16 px edge on phones; text measure 38 rem (34 rem for Chinese). Sections are separated by space and tone, not by boxes.

## Elevation & Depth

Raised things sit on a lighter or tinted tone instead of a shadow. A shadow appears only on what floats.

## Shapes

Radii 6, 12 and 24 px; controls are pills. Nested corners stay concentric.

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

Look **nature-calm**, chosen for this product's subject and audience: [say in one sentence why this look fits, and what from the product's world makes it specific].

## Decisions log

- [Date: what was decided and why; for example the accent changed to the owner's brand colour.]
