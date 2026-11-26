---
name: antigravity-animation
description: Provides comprehensive knowledge, procedures.

---

# Antigravity Animation Skill

This skill teaches the agent how to build, customize, and integrate high-performance "Antigravity" animations inspired by Google's design language (such as https://antigravity.google/auth-success).

## Features
- **GPU Acceleration**: Uses offscreen canvas sprite caching and baked shadows (`drawImage`) for 60/120 FPS performance even on mobile.
- **Physics Engine**: Velocity-based movement, depth perspective, friction, and mouse/touch cursor repulsion.
- **Directional Gravity**: Configurable negative gravity (particles floating upwards into space) or positive gravity (confetti/snow fall).
- **Pattern Mode**: Particles smoothly assemble into geometric formations (circle, square, triangle) using spring physics.
- **Zero Dependencies**: Pure HTML5 Canvas 2D and Vanilla JavaScript.

---

## Quick Integration

### 1. Simple Drop-in via Modular Library
Import or include `scripts/antigravity.js` and initialize on any `<canvas>`:

```html
<canvas id="bg-canvas"></canvas>

<script src="./scripts/antigravity.js"></script>
<script>
    const anim = new AntigravityAnimation('bg-canvas', {
        particleCount: 50,
        speedFactor: 0.8,
        gravity: -0.05, // Float upwards
        shape: 'mixed',  // 'circle', 'square', 'triangle', 'mixed'
        colors: ['#EA4335', '#FBBC05', '#34A853', '#4285F4'],
        usePattern: false
    });
</script>
```

### 2. Standalone HTML Templates
- **[antigravity-pattern.html](./resources/antigravity-pattern.html)**: Full GPU-accelerated version with pattern mode and URL parameter control.
- **[antigravity-basic.html](./resources/antigravity-basic.html)**: Lightweight version for quick demos.
- **[hero-banner.html](./examples/hero-banner.html)**: Complete landing page hero section with floating background.

---

## Configuration & URL Parameters

| Parameter | Type | Default | Description | Example |
| :--- | :--- | :--- | :--- | :--- |
| `count` | Number | `45` | Total particle count | `?count=100` |
| `speed` | Float | `0.8` | Speed multiplier | `?speed=2.0` (fast), `?speed=0.4` (slow) |
| `bg` | Hex String | `#ffffff` | Background color (without `#`) | `?bg=0f172a` (dark mode) |
| `fill` | Hex List | Google colors | Comma-separated hex colors | `?fill=38bdf8,818cf8,c084fc` |
| `shape` | String | `mixed` | Particle type: `circle`, `square`, `triangle`, `mixed` | `?shape=triangle` |
| `gravity` | Float | `-0.05` | Negative = float upwards; positive = fall down | `?gravity=-0.1` |
| `pattern` | Boolean | `false` | Enable geometric pattern formation | `?pattern=true` |

---

## Presets & Use Cases

### 1. Google Auth Success / Loading Screen
```javascript
new AntigravityAnimation('canvas', {
    particleCount: 45,
    colors: ['#EA4335', '#FBBC05', '#34A853', '#4285F4'],
    gravity: -0.05,
    speedFactor: 0.8
});
```

### 2. Dark Cyberpunk / Neon Theme
```javascript
new AntigravityAnimation('canvas', {
    bgColor: '#0b0f19',
    colors: ['#38bdf8', '#818cf8', '#c084fc', '#f43f5e'],
    shape: 'triangle',
    particleCount: 70,
    speedFactor: 1.2
});
```

### 3. Geometric Pattern Assembly
```javascript
new AntigravityAnimation('canvas', {
    usePattern: true,
    shape: 'circle', // Particles arrange into a ring
    particleCount: 60
});
```

---

## Technical Architecture & Performance Rules
1. **Never redraw shadows in the render loop**: Pre-bake shadows into an offscreen canvas sprite once (`getSprite`).
2. **Use GPU drawImage**: Browsers optimize `ctx.drawImage` into GPU textures.
3. **Canvas settings**:
   ```javascript
   canvas.getContext('2d', {
       alpha: true,
       desynchronized: true,
       willReadFrequently: false
   });
   ```
4. **Device Pixel Ratio**: Always scale canvas width/height by `window.devicePixelRatio` for razor-sharp rendering on Retina/4K displays.
