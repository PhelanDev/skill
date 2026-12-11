---
name: hyperframes
description: Use when creating, editing, animating, reverse-engineering, or rendering HTML-to-MP4 videos using HyperFrames (compositions, GSAP timelines, CLI check/snapshot/render, 450+ registry blocks, or Studio projects)
---

# HyperFrames (HTML-to-MP4 Deterministic Video Engine)

Build and render deterministic MP4 videos from plain HTML, CSS, and GSAP timelines using HeyGen's open-source `hyperframes` engine (`heygen-com/hyperframes`). HyperFrames seeks a paused timeline frame by frame so every render is bit-identical and remains live-editable in HyperFrames Studio.

**Requirements:** Node.js `22.19+` and `FFmpeg`. Run via `npx hyperframes <command>`. Do not invoke unsolicited telemetry commands.

## When to Use vs Other Video Skills

- **Use `hyperframes`:** HTML + GSAP multi-scene launch films, explainers, kinetic captions, charts/maps, Studio-editable projects, or porting animations into deterministic HTML-to-MP4.
- **Use `remotion-best-practices`:** When the project explicitly targets React / Remotion.
- **Use `motion-film-craft` + `references/motion-doctrine.md`:** Always pair with this skill for seam continuity (Vector Law, Z scale-sign rule, Cut-the-Curve, Nudge Curve, Oversized Cursor, and Drop/Rail/Embed captions).

## Project Architecture

- `index.html`: Root composition declaring root `data-duration`, `data-width` (default `1920`), `data-height` (default `1080`), `data-fps` (default `30`), CSS variables, master timeline, audio tracks, and scene hosts.
- `compositions/*.html`: One scene per sub-composition, each wrapped in `<template>` with its styles scoped to `#root`.
- `assets/`: Local media, images, and custom `@font-face` fonts referenced strictly as relative `assets/...` (no leading `/`).

## The 12-Rule Render Contract

`npx hyperframes check --json` enforces most rules and prints a `Fix:` line per violation:

1. **Timed clips:** Every timed element has `class="clip"`, `data-start`, and `data-duration` (seconds) active on `[start, start + duration)`. Land final states slightly before the clip ends.
2. **Tracks vs paint order:** `data-track-index` is only a Studio lane (overlapping clips MUST use different tracks, e.g. `0`/`1` ping-pong); stacking order is CSS `z-index`.
3. **Root duration rules:** The root `data-duration` defines video length — overrun is cut, early end holds the last frame.
4. **Register paused timelines:** Each composition builds one paused GSAP timeline and registers it after adding all tweens: `window.__timelines["<data-composition-id>"] = tl`.
5. **100% deterministic:** No `Date.now()`, unseeded `Math.random()`, runtime network fetches, `setTimeout`/`setInterval`, or `repeat: -1`. Every pixel must be a pure function of timeline time `T`.
6. **Clip visibility safety:** Never tween `display`, `visibility`, or `autoAlpha` directly on a `.clip` wrapper — animate a child element. Hide nested layers with `autoAlpha`, not `visibility`.
7. **Transform hygiene:** Never put static CSS `transform` on an element animated by GSAP transforms. Animate transforms (`x`, `y`, `scale`, `rotation`), never layout properties (`left`, `top`, `width`, `height`).
8. **Media playback:** Never call `.play()`, `.pause()`, or manual seek on `<video>`/`<audio>`. A `<video>` keeps audio only with `data-has-audio="true"`, otherwise mark `muted`. Place music, VO, and J/L cuts in separate `<audio id="...">` elements.
9. **Audio IDs & CORS:** Every `<audio>` MUST have a unique `id` or it is excluded from the final mix. Never put `crossorigin` on local media. Time `<video>` elements directly, not wrapper divs.
10. **Opaque stage ground (white-flash guard):** Always paint `#root { background: var(--canvas-deep, var(--canvas, #000)); }` on the master stage so transition opacity dips never flash white on dark films.
11. **Fonts & local assets:** Non-bundled fonts require `@font-face` pointing to `assets/fonts/...`. Asset paths never start with `/`.
12. **Editable Studio hygiene:** Write timed elements declaratively in HTML with stable `id`s (not created via JS), expose copy/colors/media via `data-var-text`, `data-var-src`, and CSS `var(--id)`. Mark intentional overflow/overlap with `data-layout-allow-overflow` / `data-layout-allow-overlap`.

## Core CLI Work Loop

1. **Scaffold or capture:**
   - Blank project: `npx hyperframes init <dir> --skip-skills`
   - Capture live website screens/assets: `npx hyperframes capture <url> --json`
   - Search & install editable components from 450+ registry blocks before hand-building charts/transitions/captions: `npx hyperframes catalog` and `npx hyperframes add <block>`
2. **Lint & Check Gate:**
   - Run `npx hyperframes lint` during authoring.
   - Run `npx hyperframes check --json` and fix every error (lint errors block layout & contrast audits; "0 samples" means nothing was checked; 3s+ unchanged frames fail `sweep_static`).
3. **Visual Snapshot Audit (Mandatory):**
   - Run `npx hyperframes snapshot --at <t1,t2,...>` (or `--range START,END`, `--composition <id>`) and inspect PNGs under `.hyperframes/artifacts/snapshots/` via `read_file`. Always sample midpoints and both sides of every scene cut.
4. **Timeline Edits & History:**
   - Preview structural edits safely: `npx hyperframes timeline move|trim|split|set|duplicate|delete <ref> ... --plan --json`, then re-run without `--plan`. Batch edits via `timeline apply plan.json --json` and revert via `timeline undo receipt.json`.
   - Audio & caption helpers: `npx hyperframes transcribe`, `beats`, `normalize-audio`, `media-treatment`, `remove-background`.
5. **Preview & Render:**
   - Live preview: `npx hyperframes preview --background` (verify HTTP 200 before sharing URL).
   - Render MP4: `npx hyperframes render --quality draft -o draft.mp4` while iterating, `--quality looks` or `--quality delivery -o out.mp4` for final export (supports `--docker --strict` and `--batch rows.json -o "renders/{name}.mp4"`).
   - Verify output with `ffprobe` (exact width, height, duration) and inspect decoded frames.

## Reverse-Engineering a Reference Video (Offline / Local Pattern)

When recreating a reference video the user has rights to use:

1. Probe exact `width`, `height`, `fps` (keep NTSC fractions like `30000/1001`), and `duration = frames / fps` (not audio length).
2. Detect every cut frame (including punch-ins/jump cuts) and author timestamps as `floor(frame / fps)` to 6 decimals so cuts never land 1 frame late.
3. Sample consecutive frames across every cut, entrance, exit, and transition (1–3 frame timing, blur spikes, and entry directions are invisible in 1-second sheets).
4. Rebuild text/UI/charts/cards cleanly in HTML; crop real photos/logos from clean source assets rather than redrawing brand marks from memory.
5. Diff rendered output against the original at key timestamps (`npx hyperframes diff <ref> <out>` or frame-pair inspection) and fix timing, color, or framing drift before finalizing.

## Deep Motion Craft Reference

Before authoring transitions, camera moves, kinetic text, cursors, or captions, read **`references/motion-doctrine.md`** — it encodes the Vector Law, Z scale-sign rule, 5 velocity-matched seams, 3-phase Nudge Curve, Oversized Cursor choreography, and Drop/Rail/Embed caption overlay law distilled from HyperFrames production launch films.
