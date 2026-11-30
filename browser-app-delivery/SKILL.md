---
name: browser-app-delivery
description: Use when building, modifying, or handing off a runnable local web application, dev-server frontend, or standalone single-file HTML/JS browser artifact so the user can open and use it immediately
---

# Browser App Delivery

Ensures every local browser app or standalone HTML artifact handed off to the user actually starts, runs cleanly on its real stack, preserves live state, and opens directly on the first try.

## 1. Match Stack & Verified Runner

- Derive exact build and start commands, host, port, and route from the project's real manifest (`package.json`, Vite/Next/Astro config) and confirm the toolchain exists on disk before wiring scripts.
- **Use the project's real runner:** Never hand off a hacky ad-hoc static server (`python -m http.server`) in place of a Vite/Next/framework runner. Do not introduce a second redundant runner or manifest.
- **Standalone / single-file HTML delivery:** When the user asks for a single-file, offline, or standalone browser artifact, deliver that exact file directly — do **not** invent a server or wrapper package solely to fabricate a localhost URL.

## 2. Preserve Live Processes & User Data

- Reuse an already-running dev server with HMR whenever possible.
- Restart only processes this task owns; never kill unrelated user servers.
- Migrate persistent local data (`localStorage`, DB files, config) cleanly rather than wiping or reseeding unless the user explicitly requested a reset.

## 3. Minimal Honest Load & Reachability Verification

- **Local web server apps:** Start the verified server cleanly, confirm HTTP reachability on the exact URL, and use the `browser` subagent when visual layout or interactive UI behavior changed (do not repeat heavy browser runs when visuals did not change).
- **Standalone HTML/JS artifacts:** Reject unresolved local imports and run a load smoke test against the **final saved bytes** (via the `browser` subagent or, if no browser is available, a zero-dependency Node check exercising initialization and at least one animation/render frame). Re-run after any final edit.
- Never silently install browsers, shims, or dependencies just to force a check; if a required runner is unavailable, state clearly and honestly what remains unverified.

## 4. Clean User Handoff Contract

Keep the handoff brief and immediately actionable — lead with the completion signal and strongest verification result:

- **Standalone artifact:** Provide the exact clickable `file:///` path and the observed smoke-test result. Do not invent a server or start command.
- **Local server app:** Provide the exact copy-paste start command once (only if not kept running or as current provenance), the concrete clickable URL (`http://localhost:<port>/...`) the user can open right away, and honest live status (never imply a temporary background process is permanent hosting).
