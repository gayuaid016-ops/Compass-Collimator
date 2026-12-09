import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';
import { StormEntity } from '../entities/storm.js';
import { ReefEntity } from '../entities/reef.js';
import { ReflectorEntity } from '../entities/reflector.js';

/**
 * Level 4 – Brass Mirror Relay
 * Introduces golden optical mirror reflectors that bounce parallel rays
 * around shielded reef barriers into angled target apertures.
 */
export function createLevel4() {
  const rigs = [
    {
      id: 1,
      compass: new CompassEntity({ id: 1, x: 190, y: 210, angleDeg: 349 }),
      collimator: new CollimatorEntity({ angleDeg: 349 }),
      particleBeam: new ParticleBeam({ widthDeg: 22 }),
    },
    {
      id: 2,
      compass: new CompassEntity({ id: 2, x: 190, y: 500, angleDeg: 11 }),
      collimator: new CollimatorEntity({ angleDeg: 11 }),
      particleBeam: new ParticleBeam({ widthDeg: 22 }),
    },
  ];
  rigs[0].compass.isSelected = true;

  const reefs = [
    new ReefEntity({ id: 1, label: 'SHIELD-N', x: 585, y: 228, radius: 46 }),
    new ReefEntity({ id: 2, label: 'SHIELD-S', x: 585, y: 482, radius: 46 }),
  ];

  const reflectors = [
    new ReflectorEntity({ id: 1, x: 520, y: 145, length: 96, angleDeg: 3 }),
    new ReflectorEntity({ id: 2, x: 520, y: 565, length: 96, angleDeg: 357 }),
  ];

  const storms = [
    new StormEntity({
      id: 1,
      x: 785,
      y: 355,
      radius: 48,
      patrolAxis: 'y',
      patrolAmplitude: 75,
      patrolSpeed: 0.9,
      phase: 0.4,
    }),
  ];

  const apertures = [
    new ApertureEntity({
      id: 1,
      label: 'MIRROR-N',
      x: 860,
      y: 250,
      radius: 26,
      requiredAngleDeg: 17,
      angleToleranceDeg: 12,
      chargeDuration: 1.15,
    }),
    new ApertureEntity({
      id: 2,
      label: 'MIRROR-S',
      x: 860,
      y: 460,
      radius: 26,
      requiredAngleDeg: 343,
      angleToleranceDeg: 12,
      chargeDuration: 1.15,
    }),
    new ApertureEntity({
      id: 3,
      label: 'CENTER-E',
      x: 1060,
      y: 355,
      radius: 26,
      requiredAngleDeg: 0,
      angleToleranceDeg: 12,
      chargeDuration: 1.15,
    }),
  ];

  return {
    number: 4,
    name: 'Brass Mirror Relay',
    subtitle: 'Reflect Parallel Beams Off Optical Mirrors Around Sea Shields',
    timeLimitSec: 115,
    maxBeamWidthDeg: 13,
    batteryDrainMultiplier: 1.05,
    rigs,
    apertures,
    storms,
    reefs,
    reflectors,
    buoys: [],
    getGuidance(selectedRig, aperturesList) {
      const rem = aperturesList.filter((a) => !a.activated).length;
      return `Node #${selectedRig?.id ?? 1} · Bounce collimated beams off Brass Mirrors M-1/M-2 · ${rem} apertures remaining.`;
    },
  };
}
