---
name: inline-svg-diagramming
description: Use when drawing architecture diagrams, data-flow schematics, before-vs-after comparisons, or inline SVG technical illustrations inside HTML pages, web apps, or documentation
---

# Inline SVG Diagramming

Draw as an engineer explaining a real mechanism, not as a decorator. A diagram earns its place only when it lets a cold reader grasp a flow, boundary, or trade-off faster than prose. If one sentence says it better, write the sentence.

## What to Draw

- **Depict the mechanism, not just box names:** A lone box labeled "Cache" says nothing. Show the request path through it, the two stores it bridges, and the hit vs miss branches so the mechanism is visually self-evident.
- **Show concrete differences when comparing options:** Draw side-by-side or before-vs-after architectures highlighting the exact edge, queue, or boundary added or removed. Do not draw disconnected boxes that merely restate a bullet list.
- **Match diagram density to the stakes:** A one-hop change needs 3 boxes; a queue migration needs producer, queue, consumer, retry edge, and ordering boundary. Avoid both forced minimalism and full-system clutter.
- **Label every arrow meaningfully:** Replace unlabeled arrows with exact verbs (`writes`, `invalidates`, `polls 30s`, `TLS 1.3`). Add a legend only when a line encoding (dashed, doubled, accented) repeats multiple times.

## Inline SVG Engineering Mechanics

Author clean, self-contained inline `<svg>` using native primitives (`rect`, `circle`, `line`, `polyline`, `path`, `text`) with zero external images or runtime dependencies:

1. **Responsive `viewBox` sizing:** Set `viewBox="0 0 W H"` tailored to content proportions and let CSS scale (`max-width: 100%; height: auto`). Orient wide flows left-to-right and layered stacks top-to-bottom.
2. **Theme-safe `currentColor`:** Use `currentColor` for primary strokes, text, and arrowheads so the SVG adapts automatically to light and dark themes. Reserve one literal accent hue strictly for the focal path or decision element, checking legibility on both surfaces.
3. **Native arrowheads:** Define fragment-local `<defs><marker id="arrow">...</marker></defs>` referenced via `marker-end="url(#arrow)"` (or small inline `<polygon>` tips).
4. **Legible labels & aligned grid:** Size labels around `11–13px` at drawn scale, align with `text-anchor`, keep labels to 1–3 words, and place longer explanation in `<figcaption>` below. Snap boxes to shared baselines and even gaps — eyeballed jitter reads immediately as sloppy.
5. **Accessible figure contract:** Wrap the `<svg>` in `<figure>` with a `<figcaption>` stating the single claim the diagram proves, and give `<svg>` `role="img"` plus an `aria-label` matching that claim.
6. **Stay strictly self-contained:** Avoid `<script>`, `<style>`, or `<foreignObject>` inside the SVG, and keep all `href="#id"` references internal to the fragment.
