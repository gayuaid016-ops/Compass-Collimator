import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';
import { StormEntity } from '../entities/storm.js';
import { ReefEntity } from '../entities/reef.js';
import { ReflectorEntity } from '../entities/reflector.js';

/**
 * Level 6 – Prism Archipelago
 * Dense reef islands paired with three angled brass mirrors and narrow 11° beam focus.
 */
export function createLevel6() {
  const rigs = [
    {
      id: 1,
      compass: new CompassEntity({ id: 1, x: 185, y: 200, angleDeg: 343 }),
      collimator: new CollimatorEntity({ angleDeg: 343 }),
      particleBeam: new ParticleBeam({ widthDeg: 22 }),
    },
    {
      id: 2,
      compass: new CompassEntity({ id: 2, x: 185, y: 515, angleDeg: 17 }),
      collimator: new CollimatorEntity({ angleDeg: 17 }),
      particleBeam: new ParticleBeam({ widthDeg: 22 }),
    },
    {
      id: 3,
      compass: new CompassEntity({ id: 3, x: 560, y: 355, angleDeg: 342 }),
      collimator: new CollimatorEntity({ angleDeg: 342 }),
      particleBeam: new ParticleBeam({ widthDeg: 20 }),
    },
  ];
  rigs[0].compass.isSelected = true;

  const reefs = [
    new ReefEntity({ id: 1, label: 'ATOLL-N', x: 430, y: 215, radius: 44 }),
    new ReefEntity({ id: 2, label: 'ATOLL-S', x: 430, y: 495, radius: 44 }),
    new ReefEntity({ id: 3, label: 'SPIRE-E', x: 825, y: 355, radius: 46 }),
  ];

  const reflectors = [
    new ReflectorEntity({ id: 1, x: 450, y: 120, length: 92, angleDeg: 0 }),
    new ReflectorEntity({ id: 2, x: 450, y: 595, length: 92, angleDeg: 0 }),
    new ReflectorEntity({ id: 3, x: 825, y: 135, length: 84, angleDeg: 6 }),
  ];

  const storms = [
    new StormEntity({ id: 1, x: 660, y: 235, radius: 46, patrolAxis: 'y', patrolAmplitude: 80, patrolSpeed: 1.0, phase: 0.2 }),
    new StormEntity({ id: 2, x: 960, y: 355, radius: 52, patrolAxis: 'y', patrolAmplitude: 110, patrolSpeed: 1.1, phase: 1.8 }),
  ];

  const apertures = [
    new ApertureEntity({ id: 1, label: 'PRISM-N', x: 800, y: 226, radius: 24, requiredAngleDeg: 17, angleToleranceDeg: 10, chargeDuration: 1.15 }),
    new ApertureEntity({ id: 2, label: 'PRISM-S', x: 800, y: 489, radius: 24, requiredAngleDeg: 343, angleToleranceDeg: 10, chargeDuration: 1.15 }),
    new ApertureEntity({ id: 3, label: 'ISLE-NE', x: 1070, y: 190, radius: 24, requiredAngleDeg: 342, angleToleranceDeg: 9, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 4, label: 'ISLE-SE', x: 1070, y: 520, radius: 24, requiredAngleDeg: 18, angleToleranceDeg: 9, chargeDuration: 1.2 }),
  ];

  return {
    number: 6,
    name: 'Prism Archipelago',
    subtitle: 'Precision 11° Collimation Across Reefs & Mirror Relays',
    timeLimitSec: 115,
    maxBeamWidthDeg: 11,
    batteryDrainMultiplier: 1.15,
    rigs,
    apertures,
    storms,
    reefs,
    reflectors,
    buoys: [],
    getGuidance(selectedRig, aperturesList) {
      const rem = aperturesList.filter((a) => !a.activated).length;
      return `Node #${selectedRig?.id ?? 1} · Focus beam ≤11° · Route around reefs via Mirrors M-1/M-2 (${rem} left).`;
    },
  };
}
