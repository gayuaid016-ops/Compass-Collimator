import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';
import { StormEntity } from '../entities/storm.js';
import { ReefEntity } from '../entities/reef.js';
import { CapacitorBuoyEntity } from '../entities/capacitorBuoy.js';

/**
 * Level 7 – Magnetic Surge Vortex
 * Introduces a Solar Capacitor Buoy that accelerates Battery A & B recharge
 * while four orbital & linear storms drain reserves across five apertures.
 */
export function createLevel7() {
  const rigs = [
    {
      id: 1,
      compass: new CompassEntity({ id: 1, x: 185, y: 190, angleDeg: 355 }),
      collimator: new CollimatorEntity({ angleDeg: 355 }),
      particleBeam: new ParticleBeam({ widthDeg: 22 }),
    },
    {
      id: 2,
      compass: new CompassEntity({ id: 2, x: 350, y: 355, angleDeg: 340 }),
      collimator: new CollimatorEntity({ angleDeg: 340 }),
      particleBeam: new ParticleBeam({ widthDeg: 22 }),
    },
    {
      id: 3,
      compass: new CompassEntity({ id: 3, x: 185, y: 520, angleDeg: 5 }),
      collimator: new CollimatorEntity({ angleDeg: 5 }),
      particleBeam: new ParticleBeam({ widthDeg: 22 }),
    },
  ];
  rigs[0].compass.isSelected = true;

  const buoys = [
    new CapacitorBuoyEntity({ id: 1, x: 350, y: 355, radius: 98, rechargeBoost: 2.3 }),
  ];

  const reefs = [
    new ReefEntity({ id: 1, label: 'VORTEX-CORE', x: 640, y: 355, radius: 46 }),
  ];

  const storms = [
    new StormEntity({ id: 1, x: 470, y: 195, radius: 48, patrolAxis: 'y', patrolAmplitude: 80, patrolSpeed: 1.15, phase: 0 }),
    new StormEntity({ id: 2, x: 470, y: 515, radius: 48, patrolAxis: 'y', patrolAmplitude: 80, patrolSpeed: 1.15, phase: 2.2 }),
    new StormEntity({ id: 3, x: 860, y: 235, radius: 52, patrolAxis: 'xy', patrolAmplitude: 90, patrolSpeed: 1.1, phase: 0.9 }),
    new StormEntity({ id: 4, x: 860, y: 475, radius: 52, patrolAxis: 'xy', patrolAmplitude: 90, patrolSpeed: 1.1, phase: 3.1 }),
  ];

  const apertures = [
    new ApertureEntity({ id: 1, label: 'SURGE-N', x: 640, y: 155, radius: 24, requiredAngleDeg: 355, angleToleranceDeg: 9, chargeDuration: 1.15 }),
    new ApertureEntity({ id: 2, label: 'SURGE-S', x: 640, y: 555, radius: 24, requiredAngleDeg: 5, angleToleranceDeg: 9, chargeDuration: 1.15 }),
    new ApertureEntity({ id: 3, label: 'APEX-NE', x: 1055, y: 175, radius: 23, requiredAngleDeg: 345, angleToleranceDeg: 9, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 4, label: 'APEX-C', x: 1055, y: 355, radius: 23, requiredAngleDeg: 0, angleToleranceDeg: 13, chargeDuration: 1.2 }),
    new ApertureEntity({ id: 5, label: 'APEX-SE', x: 1055, y: 535, radius: 23, requiredAngleDeg: 15, angleToleranceDeg: 9, chargeDuration: 1.2 }),
  ];

  return {
    number: 7,
    name: 'Magnetic Surge Vortex',
    subtitle: 'Harness Capacitor Buoy Recharge Across Five Surge Apertures',
    timeLimitSec: 115,
    maxBeamWidthDeg: 11,
    batteryDrainMultiplier: 1.25,
    rigs,
    apertures,
    storms,
    reefs,
    reflectors: [],
    buoys,
    getGuidance(selectedRig, aperturesList) {
      const rem = aperturesList.filter((a) => !a.activated).length;
      return `Node #${selectedRig?.id ?? 1} · Use Capacitor Buoy for +recharge · Dash clear of VORTEX-CORE (${rem} left).`;
    },
  };
}
