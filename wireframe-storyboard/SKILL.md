---
name: wireframe-storyboard
description: Use when rapidly mapping information architecture, page flows, user journeys, or comparing 3 to 5 structural UI layouts in low-fidelity wireframes before visual styling or coding
---

# Wireframe & Storyboard Explorer

Rapidly map the design space before committing to colors, polish, or production React code. Prioritize **structural breadth over visual polish**.

## Core Rules

1. **Clarify the core user job first:** Briefly confirm the target screens, primary user action, and constraints before sketching.
2. **Generate 3 to 5 genuinely distinct structural approaches:** Do not vary minor padding or colors — vary the actual information architecture, navigation model, primary workspace split, and interaction flow across options.
3. **Keep aesthetics deliberately low-fi and sketchy:**
   - Use simple wire boxes, dashed placeholder blocks, readable hand-drawn or mono/system fonts, monochrome ink + paper ground (`#f6f4ef` / `#1f1f1f`), and at most one highlight ink for the primary CTA or active step.
   - Use realistic structural labels and short real-ish headings rather than meaningless walls of lorem ipsum, while keeping copy concise so attention stays on flow.
4. **Use a Turn-Based HTML Storyboard Sheet:**
   - Render all wireframes inside one standalone HTML sheet with `<section class="dv-turn" id="t1">`, inserting new rounds (`t2`, `t3`) **above** earlier turns so exploration history stays intact.
   - Assign stable permanent IDs (`1a`, `1b`, `1c`, `2a`…) on each option's outer container so the user can reference or combine flows cleanly ("use the sidebar from `1a` with the drawer flow from `1d`").
   - For multi-step flows, show connected storyboard frames left-to-right with concise numbered transition arrows (`1. Click New -> 2. Inline form -> 3. Saved row`) instead of static single screens.
   - End each turn with a 2–3 prompt remix line pointing out the clearest structural trade-offs between options.
5. **Verify readability before handoff:** Open the sheet via the `browser` subagent to confirm zero overlapping labels or clipped frames before asking the user which direction to advance to hi-fi design or code.
