---
name: hi-fi-design-options
description: Use when exploring multiple high-fidelity UI design variations, redesign directions, or polished visual concepts side-by-side before committing to final production implementation
---

# Hi-Fi Design Options

Structured process for producing grounded, polished high-fidelity UI variations the user can compare, mix, and iterate on rapidly.

## 1. Ground the Design Before Drawing

High-fidelity design never starts from a blank vacuum. Before generating visuals:

1. **Ask sharp clarifying questions** (`ask_question`) only for unresolved product, audience, or aesthetic choices.
2. **Harvest existing design context first:** Read existing CSS tokens, components, fonts, assets, brand copy, screenshots, or Figma references in the workspace. Mocking an entire product from scratch without checking real codebase context is a last resort.
3. **Never fake missing brand marks:** If an icon, logo, or photo is unavailable, render a clean labeled placeholder rather than drawing a crude approximation from memory.
4. **Stay targeted on follow-up edits:** When the user asks to tweak one element, keep surrounding layout, spacing, and typography untouched.

## 2. Multi-Variation Exploration Strategy

- Present **3+ distinctly different variations** spanning meaningful axes (layout architecture, typographic voice, density, interaction metaphor, color restraint vs expressive surfaces). Start grounded and get progressively bolder so the user can remix atomic pieces ("layout of `1b` with the typography of `1c`").
- Decide between:
  - **Single responsive prototype + live tweak controls** (sliders/toggles for palette, spacing, density, or motion) when the task is interaction-heavy; OR
  - **Standalone HTML Turn Board** when comparing multiple visual directions side-by-side.

## 3. Standalone HTML Turn-Board Contract

When building a multi-option HTML exploration board (`design-options.html`):

- Stack turns vertically as `<section class="dv-turn" id="tN">`, placing the **newest turn at the top** (`t2` above `t1`). Never delete, reorder, or renumber earlier turns.
- Give every option a permanent `{turn}{letter}` ID (`1a`, `1b`, `2a`…) on its **outermost** `.dv-opt` wrapper so `#1b` scrolls the full option into view.
- Lay options within a turn side-by-side in a wrapping flex row (`gap: 28px; align-items: flex-start`), sizing each `.dv-card` to its content width (never `height: 100%`).
- Cross-link every option reference inside the HTML (`<a class="dv-oid" href="#1b">1b</a>`) and end each turn with a one-line `.dv-next` suggestion strip containing 2–3 concrete remix prompts the user can reply with.
- Preview and verify the rendered board visually using the `browser` subagent before presenting it.
