---
name: timeline-motion-video
description: Use when building interactive HTML, React, Canvas, or Remotion timeline-based motion graphics, animated product explainers, cursor-following walkthroughs, or exportable web animations
---

# Timeline Motion Video

Architecture and verification discipline for code-driven, continuous-timeline motion design in HTML, React, SVG, Canvas, or Remotion.

## Core Architecture: Single Continuous Tree & Cue Table

1. **Declare the scene/cue table first:** Define an ordered scene array (name + duration in seconds) as the single source of truth, and derive cumulative start/end `CUES` timestamps from it. Key every interpolation, transform, and caption strictly to authored timeline time `T` (seconds or frame index) — never to `setTimeout`, CSS wall-clock timers, or independent clocks.
2. **Render one persistent scene tree:** Organize sections into clean helper components, but keep shared elements mounted across section boundaries and drive visibility/transitions by cue interpolation. Elements crossing scene boundaries morph smoothly instead of snapping via unmount/remount. Use explicit `<Shot from={start} to={end}>` visibility gates for intentional hard cuts while keeping `<video>`/`<img>` media mounted and ready.
3. **Standardize motion primitives:** Define a tight set of reusable motion curves up front (for example `MOTION = { enter, draw, pop }` backed by consistent cubic-bezier/spring easings) instead of ad-hoc curves per element. Enforce one caption slot visible at a time.
4. **Support deterministic frame seeking:** Expose a deterministic seek/render hook (for example `renderAt(timeSec)` or a custom seek event) so scrubbing, frame-by-frame screenshot export, and Remotion/Playwright recording render pixel-identical frames at any timestamp `T`.
5. **Time-stretch cleanly:** Express internal section progress as normalized `0..1` over `[cueStart, cueEnd]` so trimming or retiming a scene reflows choreography proportionally without clipping animations mid-flight.
6. **Seamless loops:** For looping pieces, ensure the final authored frame matches frame 0 cleanly (or fades symmetrically across the seam).

## Visual Storytelling & Camera Craft

- **Lock the story arc first:** Establish the narrative tension, key beat sequence, and closing takeaway before writing component JSX.
- **Anchor scenes in realistic context:** Place UI and graphics inside crisp device frames, browser windows, or grounded surfaces rather than floating in empty space. Open with an establishing frame, then push into tight action zooms (Ken Burns, hard cuts, or damped cursor-following viewport zooms like Screen Studio).
- **Locate targets by real DOM geometry:** When animating a cursor or callout moving between UI controls, read exact coordinates via element `ref`s (`getBoundingClientRect`) relative to the stage container — never hardcode fragile pixel guesses.
- **Never ship a dead frame:** Unless executing an intentional dramatic pause beat, keep subtle camera drift, element build-in, or ambient motion alive. Give viewers multi-second reading pauses whenever displaying dense text or charts.
- **Keep audio clips synchronized:** When embedding nested `<video>` clips with trimmed `[start, end]` segments and playback speed, sync `video.currentTime` deterministically from timeline `T` on every seek and align audio export offsets to the same cue table.

## Mandatory Filmstrip Verification Before Handoff

Single hand-picked screenshots hide boundary pops and timing discontinuities. Before calling an animation done:

1. Drive the rendered page deterministically (via the `browser` subagent or headless Playwright) to capture a filmstrip straddling **every scene boundary** (`boundary - 0.15s` and `boundary + 0.15s`) plus 1–2 mid-scene anchors.
2. Inspect adjacent captures via `read_file`. Any unexpected flash, element pop, misaligned cursor target, or unreadable clipped text between adjacent frames is a continuity bug — fix and re-verify before handoff.
