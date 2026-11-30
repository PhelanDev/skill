---
name: design-system-builder
description: Use when extracting, documenting, or creating a brand design system, CSS token library, visual foundation guide, or reusable UI component kit from an existing codebase, Figma file, or brand brief
---

# Design System Builder

Builds a grounded, self-contained design system directory containing real tokens, webfonts, iconography guidelines, reusable primitives, visual specimen cards, and product screen kits.

## Recommended Directory Layout

Use the existing repository's convention when one exists; otherwise scaffold:

```text
design-system/
  styles.css             # Entry point: @import lines ONLY (tokens + fonts)
  tokens/                # colors.css, typography.css, spacing.css, radii.css, shadows.css
  components/<group>/    # Self-contained PascalCase React/TS primitives + .d.ts + usage note
  ui-kits/<product>/     # Full-screen click-through recreations of core product surfaces
  specimens/             # Compact HTML specimen cards (colors, type, spacing, states)
  assets/                # Real logos, copied icons/SVGs, font files
  README.md              # Manifest, visual foundations, voice/tone, iconography, index
```

## Step-by-Step Build Process

1. **Audit all source material first:** Read every provided codebase component, CSS token file, Figma export, or screenshot. Never start authoring tokens from generic guesses when source files exist.
2. **Extract tokens faithfully into `tokens/*.css`:**
   - Define both base scale tokens (`--ink-900`, `--font-display`) and semantic aliases (`--text-primary`, `--surface-card`, `--border-subtle`) under `:root` and theme scopes (`[data-theme="dark"]`).
   - Copy exact numeric values (radii, padding, font sizes, line heights) rather than snapping them to framework defaults.
   - Keep root `styles.css` strictly as `@import` declarations pulling in every token and `@font-face` stylesheet.
   - If brand font files are unavailable, pick the closest Google Font match and explicitly flag the substitution in `README.md`.
3. **Document real brand DNA in `README.md`:**
   - **Content fundamentals:** Copy tone, casing rules, person ("you" vs "we"), punctuation, emoji policy, real copy examples.
   - **Visual foundations:** Exact colors, typography hierarchy, spacing rhythm, borders, shadows, corner radii, surface blur/transparency rules, hover/press/focus states, motion easing.
   - **Iconography & assets:** Copy real logos and SVGs into `assets/`. **Never draw, reconstruct, or approximate a company's logo from memory** — if no logo asset was supplied, render the brand name in plain type and note the missing asset in `README.md`. Match real icon stroke weights or explicitly flag any CDN substitute (Lucide, Heroicons).
4. **Enforce strict inventory-first component authoring:**
   - When extracting from an existing codebase or Figma file, list the **full component inventory first** and build **only** the component families the source actually defines. Do not invent phantom components (`Toast`, `Avatar`, `Tabs`) absent from the source; document any intentional helper wrapper under "Intentional additions" in `README.md`.
   - Only on greenfield/from-scratch briefs author a pragmatic core set (`Button`, `Input`, `Select`, `Checkbox`, `Switch`, `Card`, `Badge`, `Tabs`, `Dialog`, `Toast`, `Tooltip`).
   - Keep each component self-contained (named PascalCase export, styled strictly via CSS custom properties, typed props interface, and concise usage snippet).
5. **Create compact visual specimen cards:** Split foundations into small, scannable HTML specimen cards (primary vs neutral vs semantic colors; display vs body vs mono type; spacing tokens; component state matrices showing primary/secondary/ghost/disabled/sizes) all linking the real `styles.css`.
6. **Verify visually & report caveats:** Inspect specimens and UI kit screens via the `browser` subagent, then report concrete caveats (missing fonts, missing logos, unbuilt families) rather than generic summaries.
