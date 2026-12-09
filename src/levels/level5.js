import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';
import { StormEntity } from '../entities/storm.js';

/**
 * Level 5 – Crosswind Squall Corridor
 * Four sweeping declination storms patrol vertical and horizontal lanes,
 * demanding precise timing and disciplined dual-battery conservation.
 */
export function createLevel5() {
  const rigs = [
    {
      id: 1,
      compass: new CompassEntity({ id: 1, x: 190, y: 185, angleDeg: 12 }),
      collimator: new CollimatorEntity({ angleDeg: 355 }),
      particleBeam: new ParticleBeam({ widthDeg: 24 }),
    },
    {
      id: 2,
      compass: new CompassEntity({ id: 2, x: 190, y: 360, angleDeg: 345 }),
      collimator: new CollimatorEntity({ angleDeg: 10 }),
      particleBeam: new ParticleBeam({ widthDeg: 24 }),
    },
    {
      id: 3,
      compass: new CompassEntity({ id: 3, x: 190, y: 535, angleDeg: 350 }),
      collimator: new CollimatorEntity({ angleDeg: 15 }),
      particleBeam: new ParticleBeam({ widthDeg: 26 }),
    },
  ];
  rigs[0].compass.isSelected = true;

  const storms = [
    new StormEntity({ id: 1, x: 450, y: 230, radius: 52, patrolAxis: 'y', patrolAmplitude: 110, patrolSpeed: 1.25, phase: 0 }),
    new StormEntity({ id: 2, x: 450, y: 490, radius: 52, patrolAxis: 'y', patrolAmplitude: 110, patrolSpeed: 1.25, phase: Math.PI }),
    new StormEntity({ id: 3, x: 740, y: 240, radius: 54, patrolAxis: 'x', patrolAmplitude: 95, patrolSpeed: 1.15, phase: 0.8 }),
    new StormEntity({ id: 4, x: 740, y: 480, radius: 54, patrolAxis: 'x', patrolAmplitude: 95, patrolSpeed: 1.15, phase: 2.5 }),
  ];

  const apertures = [
    new ApertureEntity({ id: 1, label: 'SQUALL-1', x: 1040, y: 165, radius: 24, requiredAngleDeg: 359, angleToleranceDeg: 9, chargeDuration: 1.15 }),
    new ApertureEntity({ id: 2, label: 'SQUALL-2', x: 1040, y: 295, radius: 24, requiredAngleDeg: 355, angleToleranceDeg: 9, chargeDuration: 1.15 }),
    new ApertureEntity({ id: 3, label: 'SQUALL-3', x: 1040, y: 425, radius: 24, requiredAngleDeg: 5, angleToleranceDeg: 9, chargeDuration: 1.15 }),
    new ApertureEntity({ id: 4, label: 'SQUALL-4', x: 1040, y: 550, radius: 24, requiredAngleDeg: 1, angleToleranceDeg: 9, chargeDuration: 1.15 }),
  ];

  return {
    number: 5,
    name: 'Crosswind Squall Corridor',
    subtitle: 'Thread Twin Storm Fronts With Timed Collimation',
    timeLimitSec: 110,
    maxBeamWidthDeg: 12,
    batteryDrainMultiplier: 1.15,
    rigs,
    apertures,
    storms,
    reefs: [],
    reflectors: [],
    buoys: [],
    getGuidance(selectedRig, aperturesList) {
      const rem = aperturesList.filter((a) => !a.activated).length;
      return `Node #${selectedRig?.id ?? 1} · Narrow beam ≤12° · Time shots between crosswind storms (${rem} left).`;
    },
  };
}
