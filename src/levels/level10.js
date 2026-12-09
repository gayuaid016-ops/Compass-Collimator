import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';
import { StormEntity } from '../entities/storm.js';
import { ReefEntity } from '../entities/reef.js';
import { ReflectorEntity } from '../entities/reflector.js';
import { CapacitorBuoyEntity } from '../entities/capacitorBuoy.js';

/**
 * Level 10 – Grand Cartographer Convergence
 * Master finale combining 4 rigs, 6 precision apertures (7° tolerance, 9° beam cap),
 * 3 basalt reefs, 3 brass mirrors, 5 shifting declination storms, and a capacitor buoy.
 */
export function createLevel10() {
  const rigs = [
    {
      id: 1,
      compass: new CompassEntity({ id: 1, x: 175, y: 175, angleDeg: 344 }),
      collimator: new CollimatorEntity({ angleDeg: 344 }),
      particleBeam: new ParticleBeam({ widthDeg: 18 }),
    },
    {
      id: 2,
      compass: new CompassEntity({ id: 2, x: 175, y: 535, angleDeg: 16 }),
      collimator: new CollimatorEntity({ angleDeg: 16 }),
      particleBeam: new ParticleBeam({ widthDeg: 18 }),
    },
    {
      id: 3,
      compass: new CompassEntity({ id: 3, x: 565, y: 240, angleDeg: 351 }),
      collimator: new CollimatorEntity({ angleDeg: 351 }),
      particleBeam: new ParticleBeam({ widthDeg: 18 }),
    },
    {
      id: 4,
      compass: new CompassEntity({ id: 4, x: 565, y: 470, angleDeg: 9 }),
      collimator: new CollimatorEntity({ angleDeg: 9 }),
      particleBeam: new ParticleBeam({ widthDeg: 18 }),
    },
  ];
  rigs[0].compass.isSelected = true;

  const buoys = [
    new CapacitorBuoyEntity({ id: 1, x: 370, y: 355, radius: 95, rechargeBoost: 2.35 }),
  ];

  const reefs = [
    new ReefEntity({ id: 1, label: 'CROWN-N', x: 385, y: 190, radius: 40 }),
    new ReefEntity({ id: 2, label: 'CROWN-S', x: 385, y: 520, radius: 40 }),
    new ReefEntity({ id: 3, label: 'CONVERGE-C', x: 825, y: 355, radius: 44 }),
  ];

  const reflectors = [
    new ReflectorEntity({ id: 1, x: 385, y: 115, length: 92, angleDeg: 0 }),
    new ReflectorEntity({ id: 2, x: 385, y: 595, length: 92, angleDeg: 0 }),
    new ReflectorEntity({ id: 3, x: 825, y: 125, length: 84, angleDeg: 4 }),
  ];

  const storms = [
    new StormEntity({ id: 1, x: 565, y: 355, radius: 46, patrolAxis: 'y', patrolAmplitude: 55, patrolSpeed: 1.25, phase: 0 }),
    new StormEntity({ id: 2, x: 725, y: 210, radius: 48, patrolAxis: 'xy', patrolAmplitude: 68, patrolSpeed: 1.2, phase: 0.9 }),
    new StormEntity({ id: 3, x: 725, y: 500, radius: 48, patrolAxis: 'xy', patrolAmplitude: 68, patrolSpeed: 1.2, phase: 2.7 }),
    new StormEntity({ id: 4, x: 960, y: 235, radius: 50, patrolAxis: 'y', patrolAmplitude: 95, patrolSpeed: 1.3, phase: 0.5 }),
    new StormEntity({ id: 5, x: 960, y: 475, radius: 50, patrolAxis: 'y', patrolAmplitude: 95, patrolSpeed: 1.3, phase: 2.6 }),
  ];

  const apertures = [
    new ApertureEntity({ id: 1, label: 'APEX-1', x: 695, y: 204, radius: 21, requiredAngleDeg: 16, angleToleranceDeg: 8, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 2, label: 'APEX-2', x: 695, y: 506, radius: 21, requiredAngleDeg: 344, angleToleranceDeg: 8, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 3, label: 'APEX-3', x: 1075, y: 160, radius: 21, requiredAngleDeg: 351, angleToleranceDeg: 7, chargeDuration: 1.25 }),
    new ApertureEntity({ id: 4, label: 'APEX-4', x: 1075, y: 290, radius: 21, requiredAngleDeg: 6, angleToleranceDeg: 7, chargeDuration: 1.25 }),
    new ApertureEntity({ id: 5, label: 'APEX-5', x: 1075, y: 420, radius: 21, requiredAngleDeg: 354, angleToleranceDeg: 7, chargeDuration: 1.25 }),
    new ApertureEntity({ id: 6, label: 'APEX-6', x: 1075, y: 550, radius: 21, requiredAngleDeg: 9, angleToleranceDeg: 7, chargeDuration: 1.25 }),
  ];

  return {
    number: 10,
    name: 'Grand Cartographer Convergence',
    subtitle: 'Master All 6 Precision Apertures Through Storms, Reefs & Mirrors',
    timeLimitSec: 130,
    maxBeamWidthDeg: 9,
    batteryDrainMultiplier: 1.35,
    rigs,
    apertures,
    storms,
    reefs,
    reflectors,
    buoys,
    getGuidance(selectedRig, aperturesList) {
      const rem = aperturesList.filter((a) => !a.activated).length;
      return `FINAL SECTOR · Node #${selectedRig?.id ?? 1} · Precision beam ≤9° · ${rem} of 6 apertures remaining.`;
    },
  };
}
