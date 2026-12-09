import { createLevel1 } from './level1.js';
import { createLevel2 } from './level2.js';
import { createLevel3 } from './level3.js';
import { createLevel4 } from './level4.js';
import { createLevel5 } from './level5.js';
import { createLevel6 } from './level6.js';
import { createLevel7 } from './level7.js';
import { createLevel8 } from './level8.js';
import { createLevel9 } from './level9.js';
import { createLevel10 } from './level10.js';

export const TOTAL_LEVELS = 10;

export const LEVEL_CATALOG = [
  {
    number: 1,
    name: 'Calm Cartographer Sea',
    tag: 'TRAINING · 2 APERTURES',
    difficulty: 'Easy',
    summary: 'Master azimuth needle bearing, collimator alignment, and beam narrowing across tranquil waters.',
  },
  {
    number: 2,
    name: 'Shifting Declination Storms',
    tag: 'STORMS · 4 APERTURES · 120s',
    difficulty: 'Medium',
    summary: 'Coordinate 3 mobile rigs, dash around moving magnetic storms, and align 4 apertures.',
  },
  {
    number: 3,
    name: 'Basalt Reef Channels',
    tag: 'REEFS · 3 APERTURES · 115s',
    difficulty: 'Medium',
    summary: 'Dash clear of solid basalt sea-stacks that block direct line-of-sight to target apertures.',
  },
  {
    number: 4,
    name: 'Brass Mirror Relay',
    tag: 'MIRRORS · 3 APERTURES · 115s',
    difficulty: 'Medium',
    summary: 'Bounce collimated parallel rays off golden optical mirrors around shielded reef barriers.',
  },
  {
    number: 5,
    name: 'Crosswind Squall Corridor',
    tag: 'SQUALLS · 4 APERTURES · 110s',
    difficulty: 'Medium+',
    summary: 'Time 12° collimated bursts between 4 fast horizontal and vertical storm sweepers.',
  },
  {
    number: 6,
    name: 'Prism Archipelago',
    tag: 'MIRRORS + REEFS · 4 APERTURES · 115s',
    difficulty: 'Hard',
    summary: 'Focus beams ≤11° across a reef archipelago using 3 angled brass mirror relays.',
  },
  {
    number: 7,
    name: 'Magnetic Surge Vortex',
    tag: 'CAPACITOR BUOY · 5 APERTURES · 115s',
    difficulty: 'Hard',
    summary: 'Harvest recharge boosts from the Capacitor Buoy to sustain Battery A & B across 4 storms.',
  },
  {
    number: 8,
    name: 'Twin-Mirror Gauntlet',
    tag: 'MOVING MIRRORS · 5 APERTURES · 110s',
    difficulty: 'Hard',
    summary: 'Track gently oscillating brass mirrors and tight 8° tolerances past 4 patrolling storms.',
  },
  {
    number: 9,
    name: 'Tempest Meridian',
    tag: '4 RIGS · 5 APERTURES · 115s',
    difficulty: 'Very Hard',
    summary: 'Synchronize 4 compass rigs through 5 declination storms with 10° beam precision.',
  },
  {
    number: 10,
    name: 'Grand Cartographer Convergence',
    tag: 'FINALE · 6 APERTURES · 130s',
    difficulty: 'Master',
    summary: 'Master 9° focus, mirrors, reefs, capacitor buoy, and 5 storms across all 6 precision apertures.',
  },
];

const LEVEL_FACTORIES = {
  1: createLevel1,
  2: createLevel2,
  3: createLevel3,
  4: createLevel4,
  5: createLevel5,
  6: createLevel6,
  7: createLevel7,
  8: createLevel8,
  9: createLevel9,
  10: createLevel10,
};

export function createLevel(levelNumber) {
  const num = Number(levelNumber);
  const factory = LEVEL_FACTORIES[num];
  if (!factory) {
    throw new Error(`Unsupported level number: ${levelNumber}`);
  }
  return factory();
}
