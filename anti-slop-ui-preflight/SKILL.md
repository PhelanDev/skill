---
name: anti-slop-ui-preflight
description: Use before creating or styling any human-viewed web page, React component, landing page, dashboard, or interactive UI to filter out generic AI visual cliches
---

# Anti-Slop UI Preflight

Negative-constraint preflight filter for web visual design. This does not impose a fixed aesthetic — explicit user requests and existing brand systems always win. Stacking several traits below is what instantly signals generic AI-generated UI; strip them by default.

## Visual & Layout DON'Ts

- **Default AI palettes:** No unsolicited purple, indigo, or violet accents, no purple-to-blue hero gradients, and no `#faf8f4` cream canvas slapped over an entire site by default.
- **Headline & type cliches:** No `bg-clip-text` gradient headline text, no uniform single-weight/size flat hierarchy, no tracked all-caps micro-kicker above every section, and no bloated 8+ word 48px+ empty slogans. Avoid defaulting blindly to Inter, Geist, Space Grotesk, Instrument Serif, Roboto, or Arial as the sole brand identity.
- **Low-contrast body copy:** Do not set primary body text to `gray-400` or `gray-500`.
- **Cookie-cutter section rhythm:** No generic centered hero (`eyebrow pill + headline + two CTAs`), no repetitive 3-card feature grid with a Lucide icon inside a rounded square, no stacking identical `eyebrow -> headline -> 3 cards` bands back to back, and no forcing a bento grid onto content that does not fit one.
- **Surface & radius monotony:** Do not apply `rounded-2xl` (or any single radius) uniformly to every container, no glassmorphism blur + border + shadow on every surface, no identical colored aurora blobs or glowing shadows on every card, no left-border accent strips on rounded cards, and no cards nested inside cards.
- **Icon & decoration slop:** Never use raw emoji (`🚀 ⚡ ✨ 🎯 💡`) as UI icons, and never add pointless scribbly hand-drawn SVG mascots.
- **Motion slop:** No default `hover:scale-105` jump on every card, no fade-up/slide-up scroll animation on every block, and never ship motion that ignores `@media (prefers-reduced-motion: reduce)`.
