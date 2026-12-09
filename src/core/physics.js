import { GAME_CONFIG } from '../config.js';
import { clamp, distance, normalizeAngleDeg, shortestAngleDiffDeg } from './geometry.js';

/**
 * Custom physics helpers for optical coupling, rig boundaries, and motion interpolation.
 */
export function clampRigToChart(x, y, margin = 74, bounds = GAME_CONFIG.chartBounds) {
  return {
    x: clamp(x, bounds.left + margin, bounds.right - margin),
    y: clamp(y, bounds.top + margin, bounds.bottom - margin),
  };
}

export function computeCollimationQuality(
  azimuthDeg,
  collimatorDeg,
  beamWidthDeg,
  maxWidthOverride = null
) {
  const angleError = Math.abs(shortestAngleDiffDeg(azimuthDeg, collimatorDeg));
  const maxAlignErr = GAME_CONFIG.rig.collimatorAlignToleranceDeg;
  const maxWidth = maxWidthOverride ?? GAME_CONFIG.beam.collimationMaxWidthDeg;

  const angleAligned = angleError <= maxAlignErr;
  const widthNarrowed = beamWidthDeg <= maxWidth;
  const isCollimated = angleAligned && widthNarrowed;

  const angleFactor = clamp(1 - angleError / maxAlignErr, 0, 1);
  const widthFactor = clamp(
    1 - Math.max(0, beamWidthDeg - GAME_CONFIG.beam.minWidthDeg) / (maxWidth - GAME_CONFIG.beam.minWidthDeg),
    0,
    1
  );

  const quality = isCollimated ? 0.55 + 0.45 * ((angleFactor + widthFactor) * 0.5) : 0;

  return {
    angleError,
    angleAligned,
    widthNarrowed,
    isCollimated,
    quality,
    maxWidthRequired: maxWidth,
  };
}

export function integrateSmoothAngle(currentDeg, deltaDeg) {
  return normalizeAngleDeg(currentDeg + deltaDeg);
}

export function circlesOverlap(ax, ay, ar, bx, by, br) {
  return distance(ax, ay, bx, by) <= ar + br;
}
