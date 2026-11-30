---
name: video-render-pipeline
description: Use when rendering, assembling, re-encoding, or updating a programmatic or scene-based MP4 video with FFmpeg, headless browser capture, or Remotion
---

# Video Render Pipeline

Every full render keeps the user waiting, so design the pipeline to render once cleanly and patch single scenes without re-encoding the entire timeline.

## Before the First Full Render

1. Render 3 to 5 full-resolution still frames at the visually busiest moments (dense UI, overlapping text, peak motion) and visually inspect them first via `read_file`.
2. When filming a web page or React view, capture those preview moments with the exact same viewport size, DPI, and camera pipeline you will use for the final render.

## Scene-Based Rendering Rules

- **One encoded MP4 per scene:** Render one encoded `.mp4` per scene instead of dumping thousands of PNG frames across an entire film. Keep identical dimensions, frame rate, pixel format (`yuv420p`), and encoder flags across every scene.
- **Zero-re-encode stitching:** Join finished scenes with the FFmpeg `concat` demuxer using `-c copy`, then mux final audio using `-c:v copy -map 0:v -map 1:a`.
- **Keep crossfades inside a scene file:** Crossfading between two already-encoded files forces a double encode of the entire timeline. Include transition overlap inside the owning scene clip before concat.
- **Atomic writes:** Always write each render to a temporary filename ending in `.mp4` (for example `scene-01.tmp.mp4`) and rename to the final path only after `ffmpeg` exits `0`. An interrupted render leaves a truncated `.mp4` that still appears playable.
- **Output dimensions and frame rate:** Draw directly at the target output resolution and at `30 fps` unless the user explicitly asks for `60 fps`.
- **Fast held stills (no zoom/pan):** Avoid `-loop 1` (which re-decodes the source image on every frame). Use the `loop` filter instead, applying fades after `loop`:
  ```bash
  ffmpeg -y -framerate 30 -i still.png \
    -vf "format=yuv420p,loop=-1:1,trim=duration=7.43" \
    -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p \
    scene-01.tmp.mp4
  ```
- **Filming web pages:** Capture frames as JPEG at quality `92` rather than PNG for faster I/O and identical perceptual sharpness after H.264 compression.

## Iterating on a Finished Video

| Requested Change | Minimal Rebuild Strategy |
| --- | --- |
| Edit one scene | Re-render only that scene file, plus the next scene if it carries a crossfade from it, then re-concat with `-c copy`. |
| Replace audio or trim the ending | Remux without touching video: `ffmpeg -i video.mp4 -i audio.wav -c:v copy -map 0:v -map 1:a -shortest out.tmp.mp4`. |
| Add burned-in captions or smaller export | Re-encode the finished MP4 directly; do not re-render source frames. |
| Visuals change on every frame | Run a full scene render cleanly. |
