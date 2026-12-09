import { CompassEntity } from '../entities/compass.js';
import { CollimatorEntity } from '../entities/collimator.js';
import { ParticleBeam } from '../entities/particleBeam.js';
import { ApertureEntity } from '../entities/aperture.js';

/**
 * Level 1 – Calm Cartographer Sea
 * Guided introductory level teaching azimuth rotation, collimator alignment,
 * beam narrowing, and parallel ray locking across two target apertures.
 */
export function createLevel1() {
  const rig1 = {
    id: 1,
    compass: new CompassEntity({ id: 1, x: 260, y: 360, angleDeg: 22 }),
    collimator: new CollimatorEntity({ angleDeg: 350 }),
    particleBeam: new ParticleBeam({ widthDeg: 28 }),
  };
  rig1.compass.isSelected = true;

  const apertures = [
    new ApertureEntity({
      id: 1,
      label: 'NORTH CHANNEL',
      x: 860,
      y: 215,
      radius: 30,
      requiredAngleDeg: 346,
      angleToleranceDeg: 14,
      chargeDuration: 1.05,
    }),
    new ApertureEntity({
      id: 2,
      label: 'SOUTH CHANNEL',
      x: 890,
      y: 495,
      radius: 30,
      requiredAngleDeg: 12,
      angleToleranceDeg: 14,
      chargeDuration: 1.05,
    }),
  ];

  return {
    number: 1,
    name: 'Calm Cartographer Sea',
    subtitle: 'Guided Azimuth & Collimator Calibration',
    timeLimitSec: null,
    rigs: [rig1],
    apertures,
    storms: [],
    getGuidance(selectedRig, aperturesList) {
      if (!selectedRig) return 'Click a compass rig to begin.';
      const coll = selectedRig.collimator.collimation;
      if (selectedRig.particleBeam.widthDeg > 14) {
        return `STEP 1: Hold [W] to narrow particle beam below 14° (now ${selectedRig.particleBeam.widthDeg.toFixed(1)}°).`;
      }
      if (!coll.angleAligned) {
        return 'STEP 2: Rotate collimator [← / →] or drag brass ring to align with cyan needle.';
      }
      const remaining = aperturesList.filter((a) => !a.activated).length;
      if (remaining > 0) {
        return `STEP 3: Steer needle [A / D] & collimator [← / →] into ${remaining} remaining Target Aperture${remaining > 1 ? 's' : ''}!`;
      }
      return 'Calibration complete! Advancing sector...';
    },
  };
}
