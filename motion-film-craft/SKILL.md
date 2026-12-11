---
name: motion-film-craft
description: Use when directing, storyboarding, editing, pacing, or scoring short product promo videos, UI walkthrough films, CapCut or DaVinci Resolve edits, or motion graphics reels
---

# Motion Film Craft

Production craft rules distilled from real film review rounds. Every rule targets the exact visual, pacing, UI-fidelity, and audio flaws that make generated or rushed product videos feel like amateur slideshows.

## 1. Core Motion Principles

- **Everything stays alive with intent:** Never leave a truly frozen frame, and avoid generic idle sine wobble/breathing loops that read as "waiting." Drive holds with purposeful performance: staged reveals tied to narration beats, subtle eased camera push/pan (1–3% scale or 10–30 px, never reversing mid-hold), live UI progression, hand-drawn boil (3 jittered variants at 12 fps), or an oversized protagonist cursor (`7cqw` full-frame, entering physically from off-screen, never faded in).
- **Seam continuity (Vector Law):** How Scene A exits dictates how Scene B enters — match axis, signed direction (on Z, never flip a shrinking pull exit into a grow-from-small push entry), and velocity via mirrored `power4.in` / `power4.out` cuts mid-motion. Schedule a `0.3–0.75s` stillness-before-climax comma between trigger and payoff, and paint an opaque stage background (`#root`) so transition opacity dips never flash white on dark films. See `hyperframes/references/motion-doctrine.md` for full Cut-the-Curve, 3-phase Nudge Curve, Oversized Cursor, and Drop/Rail/Embed caption overlay recipes.
- **Choreograph the eye:** Keep one subject per shot. While something moves to draw reading focus, keep everything else quiet. Stagger related entrances 200–400 ms. Clear the frame cleanly for a new idea, and give 0.6–1.0 s to orient after every hard cut or large camera move.
- **Transform between ideas, cut within an idea:** Morph or carry a card into the next window, or fold the window into the closing mark. Reserve hard cuts for rhythmic showcases within one concept. Avoid generic wipes and stock transitions.
- **Kinetic typography:** Enter words from ONE direction, word by word (~110 ms stagger, 24–34 px drift over ~0.5 s ease-out; exit faster the opposite way). Use sentence case, large display sizing (150–300 px on 1920w, 90–170 px on 1080w), and convey emphasis via motion or an animated underline rather than bold colors or exclamation marks.
- **Lifelike physics on graphics, calm easing on UI:** Apply subtle anticipation (3–4% pull-back, ~120 ms), overshoot/settle, squash-and-stretch (<=15% preserving volume), arcs, and 2–3 frame motion smears on cards, shapes, logos, and type. Real product UI only eases — never bounce, squash, or blur UI chrome.
- **Restrained visual look:** Stick to the product's own palette and fonts, flat surfaces, and one accent color doing one job. Skip unsolicited glows, particles, lens flares, and fake 3D extrusions.

## 2. Pacing, Camera & Framing

- **Frame 0 must work as a thumbnail:** Never start on solid black or an empty background. Pre-roll the first title or subject entrance (~0.5 s before t=0) so frame 0 is immediately legible as a gallery thumbnail.
- **Open calm, then build rhythm:** Hold the opening title ~2.5 s, then make ONE measured eased camera push (1.2–1.5 s) into the action. Fast camera whips in the first 5 seconds feel jarring. Follow with beat-locked hard cuts (~0.6 s per cut) for feature showcases and 0.5–0.9 s ease-in-out pushes for reading beats.
- **Zoom tighter than instinct suggests:** Assume viewers watch on phones. Frame a single input field, button, or row — not a whole desktop window. Target >=26 px rendered body UI text on screen (at least 1.9x zoom on 14 px UI). Never linger on a full window longer than ~1.2 s. Build mock windows at real desktop pixels (~1440x900 on a 1920w stage) so a 2–3x camera stays razor-sharp.
- **Cut on live motion:** Enter every close-up while content is still typing, streaming, or landing — never cut onto an already-finished static state.
- **Show clear causality:** Click field (blinking caret) -> visible keystrokes (20–26 cps with natural jitter) -> button lights up -> result builds -> user acts on it. Pre-roll long typing under the previous shot so total teaser runtime stays tight (15–30 s).
- **No snapping:** Scale-fade menus from their anchor (0.96 -> 1 over 160–200 ms), slide toasts 16 px, cross-fade 350–600 ms.

## 3. Product UI Fidelity & Sound

- **Lift real UI, never redraw from memory:** When featuring an existing app or website, extract real DOM/CSS/tokens/icons/fonts instead of sketching approximations. Keep product chrome in its own native palette so film branding does not bleed into UI. See `references/recreate-ui.md` for the exact extraction, CSS pruning, and contact-sheet fidelity checklist.
- **Sound is half the cut:** Lock tempo BPM to your visual cut cadence (for example 0.63 s/cut -> ~95 BPM), phase bar downbeats onto major close-ups and the end card, and place foley (keystroke ticks, clicks, pops, drags, chimes, whooshes) on the exact frame of each UI event. See `references/sound-to-cut.md` for dynamic arcs, instrumentation, and RMS loudness targets.
- **Title and end cards:** Let a title element travel into becoming the first subject. On the end card, show only the large logo/name, one crisp line, and one accent hit landing on the music downbeat; hold at least 3 s. Shrink the outgoing subject first before transitioning so no giant element sweeps across the frame.
- **Camera sharpness warning:** Never put CSS `will-change: transform` on a camera zoom layer — browsers freeze the raster texture at 1x and blur zoomed close-ups.

## 4. House Timing Quick Reference

| Format | Key Numbers |
| --- | --- |
| **Product Teaser (15–30 s, 60 fps)** | Title `2.5 s` · opening push `1.2–1.5 s` · showcase hard cuts `~0.6 s` · reading push `0.5–0.9 s` · post-cut orient `0.6–1.0 s` · typing `20–26 cps` · click ring `120 ms` · stagger `200–400 ms` · end hold `>=3 s` |
| **Walkthrough (45 s–4 min)** | Camera move `0.55–1.2 s` · hold `1.4–2.2 s` · cursor move `0.5–0.9 s` + `0.25 s` settle · cross-fade `~0.5 s` · zoom `1.6–2.4x` · captions `>=1.2 s` |
| **Audio Loudness (RMS dBFS)** | Quiet intro bed `~-30 dBFS` · active groove `~-20 dBFS` · peak landing hit `~-12 dBFS` · fade out `1.0–1.2 s` |
