import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';
import { StormEntity } from '../entities/storm.js';
import { ReefEntity } from '../entities/reef.js';
import { ReflectorEntity } from '../entities/reflector.js';

/**
 * Level 8 – Twin-Mirror Gauntlet
 * Features oscillating brass mirrors, two flanking reefs, four storms,
 * and tight 8° entry tolerances across five apertures.
 */
export function createLevel8() {
  const rigs = [
    {
      id: 1,
      compass: new CompassEntity({ id: 1, x: 180, y: 185, angleDeg: 345 }),
      collimator: new CollimatorEntity({ angleDeg: 345 }),
      particleBeam: new ParticleBeam({ widthDeg: 20 }),
    },
    {
      id: 2,
      compass: new CompassEntity({ id: 2, x: 180, y: 525, angleDeg: 15 }),
      collimator: new CollimatorEntity({ angleDeg: 15 }),
      particleBeam: new ParticleBeam({ widthDeg: 20 }),
    },
    {
      id: 3,
      compass: new CompassEntity({ id: 3, x: 590, y: 355, angleDeg: 341 }),
      collimator: new CollimatorEntity({ angleDeg: 341 }),
      particleBeam: new ParticleBeam({ widthDeg: 20 }),
    },
  ];
  rigs[0].compass.isSelected = true;

  const reefs = [
    new ReefEntity({ id: 1, label: 'GAUNTLET-N', x: 585, y: 205, radius: 42 }),
    new ReefEntity({ id: 2, label: 'GAUNTLET-S', x: 585, y: 505, radius: 42 }),
  ];

  const reflectors = [
    new ReflectorEntity({ id: 1, x: 420, y: 120, length: 92, angleDeg: 0, oscillateAmpDeg: 4, oscillateSpeed: 0.9, phase: 0 }),
    new ReflectorEntity({ id: 2, x: 420, y: 590, length: 92, angleDeg: 0, oscillateAmpDeg: 4, oscillateSpeed: 0.9, phase: 1.5 }),
    new ReflectorEntity({ id: 3, x: 845, y: 135, length: 82, angleDeg: 8 }),
  ];

  const storms = [
    new StormEntity({ id: 1, x: 325, y: 355, radius: 52, patrolAxis: 'y', patrolAmplitude: 115, patrolSpeed: 1.2, phase: 0.3 }),
    new StormEntity({ id: 2, x: 785, y: 255, radius: 48, patrolAxis: 'x', patrolAmplitude: 75, patrolSpeed: 1.1, phase: 1.1 }),
    new StormEntity({ id: 3, x: 785, y: 455, radius: 48, patrolAxis: 'x', patrolAmplitude: 75, patrolSpeed: 1.1, phase: 2.9 }),
    new StormEntity({ id: 4, x: 940, y: 355, radius: 54, patrolAxis: 'y', patrolAmplitude: 120, patrolSpeed: 1.15, phase: 0.6 }),
  ];

  const apertures = [
    new ApertureEntity({ id: 1, label: 'TWIN-N', x: 760, y: 212, radius: 23, requiredAngleDeg: 15, angleToleranceDeg: 9, chargeDuration: 1.15 }),
    new ApertureEntity({ id: 2, label: 'TWIN-S', x: 760, y: 498, radius: 23, requiredAngleDeg: 345, angleToleranceDeg: 9, chargeDuration: 1.15 }),
    new ApertureEntity({ id: 3, label: 'FAR-NE', x: 1070, y: 170, radius: 22, requiredAngleDeg: 341, angleToleranceDeg: 8, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 4, label: 'FAR-E', x: 1070, y: 355, radius: 22, requiredAngleDeg: 0, angleToleranceDeg: 8, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 5, label: 'FAR-SE', x: 1070, y: 540, radius: 22, requiredAngleDeg: 19, angleToleranceDeg: 8, chargeDuration: 1.2 }),
  ];

  return {
    number: 8,
    name: 'Twin-Mirror Gauntlet',
    subtitle: 'Track Oscillating Brass Mirrors Under Tight 8° Tolerances',
    timeLimitSec: 110,
    maxBeamWidthDeg: 10.5,
    batteryDrainMultiplier: 1.25,
    rigs,
    apertures,
    storms,
    reefs,
    reflectors,
    buoys: [],
    getGuidance(selectedRig, aperturesList) {
      const rem = aperturesList.filter((a) => !a.activated).length;
      return `Node #${selectedRig?.id ?? 1} · Narrow ≤10.5° · Time oscillating mirrors M-1/M-2 (${rem} left).`;
    },
  };
}
