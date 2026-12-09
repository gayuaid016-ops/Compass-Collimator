import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';
import { StormEntity } from '../entities/storm.js';

/**
 * Level 2 – Shifting Declination Storms
 * Multi-rig optical puzzle with moving magnetic storms, tighter angle tolerances,
 * dual-battery management, high-speed dashes, and countdown timer.
 */
export function createLevel2() {
  const rigs = [
    {
      id: 1,
      compass: new CompassEntity({ id: 1, x: 200, y: 220, angleDeg: 32 }),
      collimator: new CollimatorEntity({ angleDeg: 8 }),
      particleBeam: new ParticleBeam({ widthDeg: 26 }),
    },
    {
      id: 2,
      compass: new CompassEntity({ id: 2, x: 225, y: 505, angleDeg: 332 }),
      collimator: new CollimatorEntity({ angleDeg: 356 }),
      particleBeam: new ParticleBeam({ widthDeg: 28 }),
    },
    {
      id: 3,
      compass: new CompassEntity({ id: 3, x: 615, y: 355, angleDeg: 18 }),
      collimator: new CollimatorEntity({ angleDeg: 348 }),
      particleBeam: new ParticleBeam({ widthDeg: 24 }),
    },
  ];
  rigs[0].compass.isSelected = true;

  const apertures = [
    new ApertureEntity({
      id: 1,
      label: 'ALPHA-N',
      x: 590,
      y: 165,
      radius: 25,
      requiredAngleDeg: 352,
      angleToleranceDeg: 10,
      chargeDuration: 1.15,
    }),
    new ApertureEntity({
      id: 2,
      label: 'BETA-S',
      x: 605,
      y: 535,
      radius: 25,
      requiredAngleDeg: 5,
      angleToleranceDeg: 10,
      chargeDuration: 1.15,
    }),
    new ApertureEntity({
      id: 3,
      label: 'GAMMA-NE',
      x: 1065,
      y: 210,
      radius: 24,
      requiredAngleDeg: 342,
      angleToleranceDeg: 9,
      chargeDuration: 1.25,
    }),
    new ApertureEntity({
      id: 4,
      label: 'DELTA-SE',
      x: 1065,
      y: 500,
      radius: 24,
      requiredAngleDeg: 18,
      angleToleranceDeg: 9,
      chargeDuration: 1.25,
    }),
  ];

  const storms = [
    new StormEntity({
      id: 1,
      x: 410,
      y: 225,
      radius: 54,
      patrolAxis: 'y',
      patrolAmplitude: 115,
      patrolSpeed: 0.95,
      phase: 0,
    }),
    new StormEntity({
      id: 2,
      x: 430,
      y: 485,
      radius: 52,
      patrolAxis: 'y',
      patrolAmplitude: 105,
      patrolSpeed: 1.1,
      phase: 2.1,
    }),
    new StormEntity({
      id: 3,
      x: 855,
      y: 355,
      radius: 60,
      patrolAxis: 'xy',
      patrolAmplitude: 112,
      patrolSpeed: 1.05,
      phase: 1.1,
    }),
  ];

  return {
    number: 2,
    name: 'Shifting Declination Storms',
    subtitle: 'Multi-Node Alignment & High-Speed Dash Tactics',
    timeLimitSec: 120,
    rigs,
    apertures,
    storms,
    getGuidance(selectedRig, aperturesList) {
      const remaining = aperturesList.filter((a) => !a.activated).length;
      if (!selectedRig) return 'Click a rig (#1, #2, #3) or press [TAB] to select.';
      return `Node #${selectedRig.id} active · Click rigs or [TAB] to switch · [SHIFT] Dash around storms · ${remaining} apertures left`;
    },
  };
}
