---
name: dataviz-craft
description: Use when creating any chart, graph, plot, KPI row, stat tile, sparkline, heatmap, or analytics dashboard in React, HTML/SVG, D3, Recharts, Matplotlib, or Plotly, or when choosing and validating chart color palettes
---

# Data Visualization Craft

Turns chart design from guesswork into a repeatable, verifiable engineering procedure. Color is computed and validated programmatically rather than eyeballed.

## Procedure (Execute in Order)

Color comes LAST. Most bad charts pick colors first.

1. **Pick the form:** Match the data's job (magnitude, identity, polarity, headline metric, change over time). Sometimes the best form is a stat tile or hero number, not a chart. Read `references/choosing-a-form.md`.
2. **Assign color by job:** Categorical (identity), sequential (magnitude), diverging (polarity), or status (state) — each has one rule. Assign categorical hues in fixed order, never cycled. Read `references/color-formula.md`.
3. **Validate the palette with the bundled script (never eyeball Delta E):**
   Run via `run_command` from this skill's directory:
   ```bash
   node scripts/validate_palette.js "<hex,hex,...>" --mode light
   node scripts/validate_palette.js "<hex,hex,...>" --mode dark
   ```
   *(Python equivalent also bundled at `scripts/validate_palette.py`.)*
   It checks lightness band, chroma floor, adjacent-pair color-vision-deficiency (CVD) separation, normal-vision separation floor, and surface contrast. Fix every `FAIL` before proceeding.
4. **Apply mark specs & spacers:** Thin marks, `4px` rounded data-ends anchored flat to baseline, `2px` lines, `>=8px` markers, `2px` surface gap between stacked/adjacent fills, `2px` surface ring on overlapping marks, selective direct labels. Read `references/marks-and-anatomy.md`.
5. **Ship the hover layer by default:** HTML/SVG charts are interactive — include crosshair + tooltip on line/area charts and per-mark hover tooltips on bar/dot/heatmap charts. Hit targets must be larger than thin marks; keep filters in one row above charts. Read `references/interaction.md`.
6. **Run the accessibility & theme pass:** Always include a legend for `>=2` series (none for 1 series — the title names it) and direct-label up to 4 series so identity never relies on color alone; provide a table view; select dark-mode ramp steps explicitly against the dark surface (never invert automatically); offer directional textures for CVD/print.
7. **Render and inspect visually:** The validator checks color math, not layout. Open or screenshot the rendered chart via the `browser` subagent or `read_file` to catch label collisions, clipping, and overflow, then audit against `references/anti-patterns.md`.

## Non-Negotiables

- **Fixed categorical hue order, never cycled:** Fold a 9th+ series into "Other", small multiples, or composite encoding.
- **One y-axis only:** Never build dual-axis charts. Plot two scales as two stacked charts, small multiples, or indexed `%` change from a common base.
- **Color follows the entity, not its rank:** Filtering out a series must never repaint surviving series.
- **Sequential = single hue (light to dark); Diverging = two poles + neutral gray midpoint:** Never use rainbow scales or a tinted midpoint.
- **Strict palette thresholds:** Target CVD Delta E `>=8` (OKLab x100); `6–8` is only allowed with secondary encoding (pattern/dash/marker). Normal-vision floor `<15` is a hard FAIL. Any contrast `WARN` requires visible direct labels or a table view.
- **Text wears text tokens, never series colors:** Values, axis labels, and legend text stay in primary/secondary/muted ink; only the adjacent swatch/mark carries series hue.
- **Status colors are reserved:** Never reuse good/warning/serious/critical hues for arbitrary series, and always pair status color with an icon or text label.

## Bundled References & Validators

| File | Purpose |
| --- | --- |
| `references/choosing-a-form.md` | Chart type selection matrix & when not to use a chart |
| `references/color-formula.md` | Color jobs, six computable checks, snap-to-passing |
| `references/marks-and-anatomy.md` | Mark geometry, spacers, labels, hero KPI cards |
| `references/interaction.md` | Crosshairs, tooltips, filter bars, time ranges |
| `references/components.md` | Plain HTML/CSS chart building blocks |
| `references/anti-patterns.md` | Mistake catalog to audit every chart against |
| `references/palette.md` | Validated brand-neutral reference palette (swap for your brand) |
| `scripts/validate_palette.js` | Node.js six-check CVD & contrast validator |
| `scripts/validate_palette.py` | Python six-check CVD & contrast validator |
