# G0956 – Compass Collimator

**Game ID:** `G0956`  
**Title:** Compass Collimator  
**Genre:** Nautical Nature Science-Puzzle  
**Difficulty:** Medium  

## Overview

**Compass Collimator** is a 2D HTML5 Canvas nautical optics puzzle game. Players operate azimuth-needle collimator rigs mounted across animated cartographer sea charts, narrowing diverging particle beams through brass collimators to produce coherent parallel light rays and lock circular target apertures—all while managing a dual-battery energy gauge and dashing clear of shifting magnetic declination storms.

## Main Objective

1. Rotate azimuth needles and mechanical collimators to align beam vectors.
2. Narrow particle beam spread until rays become coherent and parallel.
3. Direct parallel rays into circular target apertures at their required entry angles.
4. Manage **Battery A** (primary optical calibration) and **Battery B** (high-speed dash repositioning).
5. Evade and time beam paths around moving **Declination Storms**.
6. Complete both Sector 1 and Sector 2 before the expedition window expires.

## Technology Stack

- **HTML5 & Canvas 2D API** (`requestAnimationFrame` delta-time loop, HiDPI scaling)
- **CSS3** (responsive 16:9 nautical HUD, brass-and-cyan instrument styling)
- **Vanilla JavaScript (ES Modules)** — custom physics, vector geometry, raycasting, and collision detection
- **Web Audio API** — procedural sound synthesis (no external audio assets required)
- **LocalStorage** — persistent level unlocks and high-score tracking
- **Vite** — local development server & optimized production bundling
- **Node.js `node:test`** — automated unit & simulation test suite

## Game Features & Core Mechanics

- **Azimuth Needle Control:** Smooth clockwise/anticlockwise needle rotation with bearing readouts (`[0°, 360°)`) and mouse-drag aiming.
- **Mechanical Collimator Coupling:** Independent collimator housing rotation (`←`/`→` or mouse drag) with visual slit shutters and alignment lock indicators.
- **Beam Width Narrowing:** Adjust particle beam divergence (`W` to narrow, `S` to widen) so diverging beams focus into coherent parallel ray bundles.
- **Parallel Ray Alignment & Target Apertures:** Raycasted parallel beams detect directional aperture entries, accumulate charge, trigger celebratory bursts, and penalize misaligned hits.
- **Dual-Battery Management:**
  - **Battery A (Azimuth & Collimation):** Drained during active needle, collimator, and beam-width adjustments; recharges automatically when idle. Includes low-battery warning and depletion lockout until recovery.
  - **Battery B (High-Speed Dash):** Consumed on `[SHIFT]` dashes; recovers gradually over time with low-battery warnings.
- **High-Speed Dash:** Vector repositioning along the selected rig's azimuth heading with eased motion, afterimage trails, chart-boundary clamping, and cooldown indicator.
- **Declination Storms:** Dynamic shifting magnetic storms that obstruct parallel rays mid-flight and damage rig hull integrity + drain batteries on collision.

## Levels

### Level 1 – Calm Cartographer Sea
- **Purpose:** Guided introduction to compass rotation, collimator alignment, and beam narrowing.
- **Setup:** 1 primary rig, 2 circular target apertures (`NORTH CHANNEL` and `SOUTH CHANNEL`), calm waters, dynamic step-by-step HUD coaching, no aggressive storms.

### Level 2 – Shifting Declination Storms
- **Purpose:** Advanced multi-node timing and tactical repositioning challenge.
- **Setup:** 3 selectable & dashable rigs (`#1`, `#2`, `#3`), 4 target apertures (`ALPHA-N`, `BETA-S`, `GAMMA-NE`, `DELTA-SE`) with tighter entry tolerances, 3 dynamic moving declination storms, hull integrity gauge, and a 120-second expedition timer.

## Controls

### Keyboard Controls
- `A` / `D` — Rotate azimuth needle anticlockwise / clockwise
- `←` / `→` — Rotate collimator housing anticlockwise / clockwise
- `W` — Narrow particle beam
- `S` — Widen / adjust beam width
- `SHIFT` — High-speed dash along azimuth bearing
- `TAB` — Cycle between compass rigs (Level 2)
- `SPACE` — Pause / Resume
- `R` — Instant restart current level
- `ESC` — Return to Main Menu

### Mouse Controls
- **Click & Drag Inner Compass:** Rotate azimuth needle toward pointer
- **Click & Drag Outer Brass Ring / Lens:** Adjust collimator angle
- **Click Rig:** Select active node
- **Menu / HUD Buttons:** Navigate screens, mute/unmute audio, pause, or restart

## Installation & Running Locally

```bash
# Install dependencies
npm install

# Start development server (opens on http://127.0.0.1:5173)
npm run dev

# Build production bundle
npm run build
```

## Testing Instructions

Run the automated test suite verifying game states, geometry, physics, collimation, aperture hits, dual-battery mechanics, dashes, storm collisions, levels, scoring, and save persistence:

```bash
npm test
```

## GitHub Deployment Details

- Clean 30-commit development history tracking all 20 implementation phases.
- Built-in `vite.config.js` with `base: './'` for seamless static or GitHub Pages hosting after `npm run build`.
- Ensure your remote is configured (`git remote add origin <repo-url>`) and push with `git push -u origin main`.
