import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';
import { StormEntity } from '../entities/storm.js';
import { ReefEntity } from '../entities/reef.js';
import { ReflectorEntity } from '../entities/reflector.js';
import { CapacitorBuoyEntity } from '../entities/capacitorBuoy.js';

/**
 * Level 9 – Tempest Meridian
 * Four-rig storm gauntlet combining capacitor buoys, brass mirrors,
 * basalt reefs, five dynamic declination storms, and 10° beam caps.
 */
export function createLevel9() {
  const rigs = [
    {
      id: 1,
      compass: new CompassEntity({ id: 1, x: 175, y: 175, angleDeg: 346 }),
      collimator: new CollimatorEntity({ angleDeg: 346 }),
      particleBeam: new ParticleBeam({ widthDeg: 20 }),
    },
    {
      id: 2,
      compass: new CompassEntity({ id: 2, x: 175, y: 535, angleDeg: 14 }),
      collimator: new CollimatorEntity({ angleDeg: 14 }),
      particleBeam: new ParticleBeam({ widthDeg: 20 }),
    },
    {
      id: 3,
      compass: new CompassEntity({ id: 3, x: 540, y: 245, angleDeg: 352 }),
      collimator: new CollimatorEntity({ angleDeg: 352 }),
      particleBeam: new ParticleBeam({ widthDeg: 18 }),
    },
    {
      id: 4,
      compass: new CompassEntity({ id: 4, x: 540, y: 465, angleDeg: 8 }),
      collimator: new CollimatorEntity({ angleDeg: 8 }),
      particleBeam: new ParticleBeam({ widthDeg: 18 }),
    },
  ];
  rigs[0].compass.isSelected = true;

  const buoys = [
    new CapacitorBuoyEntity({ id: 1, x: 355, y: 355, radius: 92, rechargeBoost: 2.2 }),
  ];

  const reefs = [
    new ReefEntity({ id: 1, label: 'MERIDIAN-N', x: 440, y: 180, radius: 40 }),
    new ReefEntity({ id: 2, label: 'MERIDIAN-S', x: 440, y: 530, radius: 40 }),
  ];

  const reflectors = [
    new ReflectorEntity({ id: 1, x: 440, y: 112, length: 90, angleDeg: 0 }),
    new ReflectorEntity({ id: 2, x: 440, y: 598, length: 90, angleDeg: 0 }),
  ];

  const storms = [
    new StormEntity({ id: 1, x: 340, y: 235, radius: 46, patrolAxis: 'y', patrolAmplitude: 65, patrolSpeed: 1.2, phase: 0 }),
    new StormEntity({ id: 2, x: 340, y: 475, radius: 46, patrolAxis: 'y', patrolAmplitude: 65, patrolSpeed: 1.2, phase: 2.2 }),
    new StormEntity({ id: 3, x: 805, y: 215, radius: 52, patrolAxis: 'xy', patrolAmplitude: 80, patrolSpeed: 1.25, phase: 0.7 }),
    new StormEntity({ id: 4, x: 805, y: 495, radius: 52, patrolAxis: 'xy', patrolAmplitude: 80, patrolSpeed: 1.25, phase: 2.8 }),
    new StormEntity({ id: 5, x: 935, y: 355, radius: 54, patrolAxis: 'y', patrolAmplitude: 115, patrolSpeed: 1.15, phase: 1.4 }),
  ];

  const apertures = [
    new ApertureEntity({ id: 1, label: 'TEMP-1', x: 735, y: 185, radius: 22, requiredAngleDeg: 14, angleToleranceDeg: 8, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 2, label: 'TEMP-2', x: 735, y: 525, radius: 22, requiredAngleDeg: 346, angleToleranceDeg: 8, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 3, label: 'TEMP-3', x: 1080, y: 170, radius: 22, requiredAngleDeg: 352, angleToleranceDeg: 7.5, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 4, label: 'TEMP-4', x: 1080, y: 355, radius: 22, requiredAngleDeg: 11, angleToleranceDeg: 8, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 5, label: 'TEMP-5', x: 1080, y: 540, radius: 22, requiredAngleDeg: 8, angleToleranceDeg: 7.5, chargeDuration: 1.2 }),
  ];

  return {
    number: 9,
    name: 'Tempest Meridian',
    subtitle: 'Coordinate Four Rigs Across Storm-Lashed Quadrants',
    timeLimitSec: 115,
    maxBeamWidthDeg: 10,
    batteryDrainMultiplier: 1.3,
    rigs,
    apertures,
    storms,
    reefs,
    reflectors,
    buoys,
    getGuidance(selectedRig, aperturesList) {
      const rem = aperturesList.filter((a) => !a.activated).length;
      return `Node #${selectedRig?.id ?? 1} · Narrow ≤10° · Coordinate 4 rigs & capacitor buoy (${rem} left).`;
    },
  };
}
