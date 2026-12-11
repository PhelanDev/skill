# Motion Doctrine, Seam Craft, Cursors & Captions

Production motion grammar distilled from `heygen-com/hyperframes` internal craft skills (`motion-doctrine`, `cut-the-curve`, `seam-craft`, `captions-overlay`, `oversized-cursor`). Applies to HyperFrames HTML/GSAP films and any code-driven motion video.

## 1. The Seam Law (Vector Law & Film Current)

> How Scene A exits determines how Scene B enters: same axis, same direction, matched speed, cut mid-motion on both sides.

1. **Axis continuity:** X stays X, Y stays Y, Z stays Z. Never trade axes across a cut.
2. **Signed direction (Z Scale-Sign Rule):** Never mirror across a cut. On Z, direction is the sign of `d(scale)/dt`:
   - **Push (forward):** Exit grows `1 -> 1.2`, Entry grows `0.75 -> 1` (Zoom-Through).
   - **Pull (backward):** Exit shrinks `1 -> 0.8`, Entry shrinks `1.25 -> 1` (Inverse Zoom-Through).
   - **Banned mirror:** Receding exit (`1 -> 0.8`) followed by default grow-from-small entry (`0.8 -> 1`). This binds the incoming scene's own entrances within `+0.5s` of the cut.
3. **Matched velocity:** Pair mirrored eases — exit `power4.in` + entry `power4.out` over matched distance/duration, cutting at peak velocity on both sides (never settle to rest before a cut or start from rest after it).
4. **The Film Current:** Choose ONE dominant directional current for the film (default: `LEFT`). Spend alternate vectors sparingly with narrative meaning: `UP` = elevation/reveal, `Z forward` = deeper into same thought, `Z backward` = major arrival/payoff, `Scale-burst` = leaving a world. Never ping-pong opposing directions on consecutive seams without a visible causal force (click, bounce, impact).
5. **Carriers & Zero-Overlap:** Hand a concrete visual carrier across cuts (cursor, docking container, flying mark, word group). Avoid plain crossfades unless intentional. Set incoming clip `data-start` equal to the cut time and initial `autoAlpha: 0` to prevent clip-gating flashes.
6. **White-flash guard (`seam-craft`):** Paint `#root { background: var(--canvas-deep, var(--canvas, #000)); }` on the master stage. During transition opacity dips, unpainted `#root` composites over default white and flashes every seam on dark films.

## 2. Five Velocity-Matched Seams & Two In-Scene Curves (`cut-the-curve`)

| # | Technique | Scope | Key Parameters |
| --- | --- | --- | --- |
| 1 | **Zoom-Through** | Within-scene text swap (Z push) | Exit `1->1.2`, blur `0->10px`, opacity `1->0.15` (linear tween!) over `0.2s power3.in`; hard cut `tl.set` at peak blur; Entry `0.75->1`, `10->0px`, `0.15->1` over `0.5s expo.out`. |
| 2 | **Inverse Zoom-Through** | Arrival/payoff beat (Z pull) | Exit shrinks `1->0.8`; Entry shrinks `1.25->1`. Scale peak blur by subject: **`10px`** for text, **`18-20px`** for full-frame cards/windows. Blur the wrapper, never children. |
| 3 | **Cut-the-Curve** | Default scene boundary (X/Y) | Partial travel (~12% of frame) with mirrored `power4.in` exit and `power4.out` entry (~127% of exit duration). |
| 4 | **Waterfall Cut** | Word-to-word text seam (X) | Pre-set incoming words to `x: +230, opacity: 0`. Exit stagger `+0.022s` in reading order; entry `0.3s power4.out` igniting at `opacity: 0.35` with shrinking `0.05s * 0.84` gaps. |
| 5 | **Rack-Focus Blur-Cut** | Same-surface state swap | Outgoing stays 100% opaque until single-frame hard swap at peak blur (`8-12px`, `power2.in`/`power2.out`) + subtle `1.06` lens breath. Max once per ~8s. Never animate `filter` + `opacity` in one tween on one element; never blur `<video>` directly (wrap it). |
| 6 | **Waterfall Entry** | In-scene arrival (Y, no seam) | Binary `0->1` opacity via `tl.set` (never fade). Weight-scaled Y offsets & durations: Heavy/anchor `60-80px / 0.16-0.20s`, Normal word `40-50px / 0.13-0.16s`, Light `30-48px / 0.10-0.13s`. `power4.out`/`expo.out`, overlapping by `1-2` frames with shrinking gaps. |
| 7 | **Nudge Curve** | In-scene group slide (no seam) | Chain 3 tweens on one axis to eliminate `inOut` smack: **(1) Ramp-in** `power3.in` `10%` dist / `20%` time -> **(2) Burst** linear `none` `65%` dist / `18%` time (reveal new content during burst!) -> **(3) Tail** `power4.out` `25%` dist / `62%` time (tail >= 3x ramp-in duration). |

## 3. Performance Law (Ban Idle Wobble)

- **No idle wobble/breathing loops:** Sine-wave floating, breathing, or pulsing between entry and exit reads as "the video is waiting." If a scene finishes entering with dead seconds left, add story — not wobble.
- Every hold between entry and exit must be driven by one named performance route: **Staged reveals** (pay off elements on narration beats), **Camera with intent** (mapped scale+pan path), **Sequenced UI life** (progress bars, live counts, active highlights), **Animated sequences** (filing cards, assembling results), or **Cursor-led action**.
- **Stillness before climax:** Insert a `0.3-0.75s` dramatic comma pause right between a major trigger action and its payoff result.
- **Causal timing:** Launch reactions on the exact causing frame (click -> squash -> spring -> impact -> reveal). Never use `bounce.out` or `elastic.out`. Keep single entries `<= 800ms`, total staggers `<= 500ms`.

## 4. Oversized Cursor (High-Yield Eye Carrier)

- **Scale:** `7cqw` (~134 px at 1920w) for full-frame scenes, `4.6-5.5cqw` inside mock frames — never actual OS size (invisible at video scale). Use crisp SVG arrow (white + black stroke or `#1c1c1c` + white `1.4px` stroke, `drop-shadow(0 4px 6px rgba(0,0,0,.3))`), or a recognizable brand pointer (e.g. multiplayer tag cursor for collaborative tools).
- **Physical Entry Law:** Always enter from off-screen (canonical `top: 115-120%`) along one continuous decelerating glide (`0.4-0.92s`, `power3.out`, `immediateRender: false`). **Never** opacity-fade or mask-reveal a cursor at rest.
- **Click Ignition:** Aim the exact SVG arrow tip at real target geometry, fire a crisp click-tap squash, and ignite the next UI morph/typing/transition on that exact frame.

## 5. Captions Overlay Law (`drop / rail / embed`)

- **Three-tier caption model:**
  - `drop`: Filler words (`um/uh`, stutters, self-corrections) -> omit.
  - `rail` (default): Clean, verbatim lower-third word-by-word line in front, with optional inline accent highlight on punch words.
  - `embed` (scarce peak): One big headline word composited behind the subject via matte occlusion — max `<= 1` per beat, never two adjacent/co-visible.
- **Overlay law (no dead lower band):** Captions composite on top of the film (~bottom 5-8%). Always center scenes on the **true vertical center `y = H / 2`** (`540` landscape, `960` portrait) — never shift compositions up to `0.42 * H` leaving an empty bottom bar. Simply avoid parking tiny critical footnotes/URLs right inside the bottom ~80px center strip.
