import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';
import { StormEntity } from '../entities/storm.js';
import { ReefEntity } from '../entities/reef.js';

/**
 * Level 3 – Basalt Reef Channels
 * Introduces solid basalt reef obstacles blocking direct firing lines,
 * requiring tactical [SHIFT] dashes into open optical channels.
 */
export function createLevel3() {
  const rigs = [
    {
      id: 1,
      compass: new CompassEntity({ id: 1, x: 210, y: 225, angleDeg: 270 }),
      collimator: new CollimatorEntity({ angleDeg: 355 }),
      particleBeam: new ParticleBeam({ widthDeg: 24 }),
    },
    {
      id: 2,
      compass: new CompassEntity({ id: 2, x: 210, y: 485, angleDeg: 90 }),
      collimator: new CollimatorEntity({ angleDeg: 5 }),
      particleBeam: new ParticleBeam({ widthDeg: 24 }),
    },
  ];
  rigs[0].compass.isSelected = true;

  const reefs = [
    new ReefEntity({ id: 1, label: 'BASALT-N', x: 470, y: 225, radius: 46 }),
    new ReefEntity({ id: 2, label: 'BASALT-S', x: 470, y: 485, radius: 46 }),
  ];

  const storms = [
    new StormEntity({
      id: 1,
      x: 735,
      y: 355,
      radius: 52,
      patrolAxis: 'y',
      patrolAmplitude: 130,
      patrolSpeed: 0.95,
      phase: 0,
    }),
  ];

  const apertures = [
    new ApertureEntity({
      id: 1,
      label: 'REEF-N',
      x: 950,
      y: 150,
      radius: 26,
      requiredAngleDeg: 0,
      angleToleranceDeg: 13,
      chargeDuration: 1.1,
    }),
    new ApertureEntity({
      id: 2,
      label: 'CHANNEL-C',
      x: 985,
      y: 355,
      radius: 26,
      requiredAngleDeg: 0,
      angleToleranceDeg: 13,
      chargeDuration: 1.1,
    }),
    new ApertureEntity({
      id: 3,
      label: 'SHOAL-S',
      x: 950,
      y: 555,
      radius: 26,
      requiredAngleDeg: 0,
      angleToleranceDeg: 13,
      chargeDuration: 1.1,
    }),
  ];

  return {
    number: 3,
    name: 'Basalt Reef Channels',
    subtitle: 'Dash Around Solid Sea-Stacks Into Clear Optical Lanes',
    timeLimitSec: 115,
    maxBeamWidthDeg: 13,
    batteryDrainMultiplier: 1.05,
    rigs,
    apertures,
    storms,
    reefs,
    reflectors: [],
    buoys: [],
    getGuidance(selectedRig, aperturesList) {
      const rem = aperturesList.filter((a) => !a.activated).length;
      return `Node #${selectedRig?.id ?? 1} · Basalt reefs block beams! [SHIFT] Dash clear & align ${rem} aperture${rem === 1 ? '' : 's'}.`;
    },
  };
}
