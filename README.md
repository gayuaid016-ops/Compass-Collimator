# G0956 – Compass Collimator

**Game ID:** `G0956`  
**Title:** Compass Collimator  
**Genre:** Nautical Nature Science-Puzzle  
**Difficulty:** Medium → Master (10 Progressive Sectors)  

## Overview

**Compass Collimator** is a 2D HTML5 Canvas nautical optics puzzle game. Players operate azimuth-needle collimator rigs mounted across animated cartographer sea charts, narrowing diverging particle beams through brass collimators to produce coherent parallel light rays, reflecting beams off golden optical mirrors, dodging basalt reefs and shifting magnetic declination storms, harvesting capacitor buoy boosts, and locking all target apertures across **10 playable levels**.

## Main Objective

1. Rotate azimuth needles and mechanical collimators to align beam vectors.
2. Narrow particle beam spread until rays become coherent and parallel (tightening down to `9°` in Sector 10).
3. Direct parallel rays—directly or via **Brass Mirror** reflections—into circular target apertures at their required entry angles.
4. Manage **Battery A** (primary optical calibration) and **Battery B** (high-speed dash repositioning), using **Capacitor Buoys** on advanced charts.
5. Navigate around **Basalt Reefs** and time shots past moving **Declination Storms**.
6. Sequentially unlock and complete all 10 Sectors to achieve **Final Victory**.

## Technology Stack

- **HTML5 & Canvas 2D API** (`requestAnimationFrame` delta-time loop, HiDPI scaling)
- **CSS3** (responsive 16:9 nautical HUD, 10-sector grid UI, brass-and-cyan instrument styling)
- **Vanilla JavaScript (ES Modules)** — custom physics, vector geometry, raycasting, mirror reflection, and collision detection
- **Web Audio API** — procedural sound synthesis (no external audio assets required)
- **LocalStorage** — sequential level unlocking (`1–10`), per-level best scores, and campaign total tracking
- **Vite** — local development server & optimized production bundling
- **Node.js `node:test`** — automated unit, physics, and 10-level solvability test suite

## Game Features & Core Mechanics

- **Azimuth Needle Control:** Smooth clockwise/anticlockwise needle rotation with bearing readouts (`[0°, 360°)`) and mouse-drag aiming.
- **Mechanical Collimator Coupling:** Independent collimator housing rotation (`←`/`→` or mouse drag) with visual slit shutters and alignment lock indicators.
- **Beam Width Narrowing:** Adjust particle beam divergence (`W` to narrow, `S` to widen) to satisfy each sector's collimation focus threshold (`14°` down to `9°`).
- **Parallel Ray Alignment & Mirror Reflection:** Raycasted parallel ray bundles detect directional aperture entries, reflect cleanly off **Brass Optical Mirrors**, and stop on **Basalt Reefs** or **Declination Storms**.
- **Dual-Battery & Capacitor Buoy System:**
  - **Battery A (Azimuth & Collimation):** Drained during active needle, collimator, and beam-width adjustments; recharges automatically when idle with low-battery lockout protection.
  - **Battery B (High-Speed Dash):** Consumed on `[SHIFT]` dashes; recovers gradually over time.
  - **Capacitor Buoys:** Floating recharge zones on Sectors 7, 9, and 10 that boost Battery A & B recovery when a rig operates inside their aura.
- **High-Speed Dash:** Vector repositioning along the selected rig's azimuth heading with eased motion, afterimage trails, reef push-out resolution, and cooldown indicator.

## All 10 Playable Levels

1. **Level 1 – Calm Cartographer Sea:** Guided training sector (1 rig, 2 apertures, calm seas, step-by-step HUD prompts).
2. **Level 2 – Shifting Declination Storms:** Multi-node alignment (3 rigs, 4 apertures, 3 moving storms, 120s timer).
3. **Level 3 – Basalt Reef Channels:** Solid basalt reefs block direct sightlines; dash into open firing channels (2 rigs, 3 apertures, 2 reefs, 1 storm, 115s).
4. **Level 4 – Brass Mirror Relay:** Reflect parallel rays off golden optical mirrors around reef shields (2 rigs, 3 apertures, 2 mirrors, 2 reefs, 1 storm, 115s).
5. **Level 5 – Crosswind Squall Corridor:** Fast horizontal & vertical storm sweepers across 4 lanes (`12°` focus, 3 rigs, 4 apertures, 4 storms, 110s).
6. **Level 6 – Prism Archipelago:** Tight `11°` collimation across reef islands and 3 angled brass mirrors (3 rigs, 4 apertures, 3 mirrors, 3 reefs, 2 storms, 115s).
7. **Level 7 – Magnetic Surge Vortex:** Higher battery drain balanced by a central Capacitor Buoy (3 rigs, 5 apertures, 4 storms, 1 reef, 1 buoy, 115s).
8. **Level 8 – Twin-Mirror Gauntlet:** Gently oscillating brass mirrors and tight `8°` tolerances (3 rigs, 5 apertures, 3 mirrors, 2 reefs, 4 storms, 110s).
9. **Level 9 – Tempest Meridian:** Four-rig coordination across all quadrants with `10°` beam focus (4 rigs, 5 apertures, 2 mirrors, 2 reefs, 5 storms, 1 buoy, 115s).
10. **Level 10 – Grand Cartographer Convergence:** Master finale combining 4 rigs, 6 precision apertures (`7°` tolerance, `9°` focus), 3 reefs, 3 mirrors, 5 storms, and a capacitor buoy (130s).

## Controls

### Keyboard Controls
- `A` / `D` — Rotate azimuth needle anticlockwise / clockwise
- `←` / `→` — Rotate collimator housing anticlockwise / clockwise
- `W` — Narrow particle beam
- `S` — Widen / adjust beam width
- `SHIFT` — High-speed dash along azimuth bearing
- `TAB` — Cycle between compass rigs
- `SPACE` — Pause / Resume
- `R` — Instant restart current level
- `ESC` — Return to Main Menu

### Mouse Controls
- **Click & Drag Inner Compass:** Rotate azimuth needle toward pointer
- **Click & Drag Outer Brass Ring / Lens:** Adjust collimator angle
- **Click Rig:** Select active node
- **Menu / HUD Buttons:** Navigate all 10 sectors, mute/unmute audio, pause, or restart

## Installation & Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build production bundle
npm run build
```

## Testing Instructions

Run the automated test suite verifying game states across all 10 levels, geometry, physics, mirror reflections, reef obstructions, capacitor buoys, dual-battery mechanics, dashes, storm collisions, sequential LocalStorage unlocking, and solvability of every aperture across Levels 1–10:

```bash
npm test
```

## GitHub Deployment

- Preserves the full 30-commit initial build history plus incremental 10-level upgrade commits.
- Built with `vite.config.js` (`base: './'`) for static or GitHub Pages hosting after `npm run build`.
