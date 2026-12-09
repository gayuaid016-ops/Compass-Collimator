import { circlesOverlap } from './physics.js';
import { pointToSegmentDistance } from './geometry.js';

/**
 * Collision detection routines for aperture beam hits, storm-rig impacts,
 * and storm-beam obstruction checks.
 */
export function updateAperturesWithRayHits(dt, apertures, rayOutputs) {
  const apertureHits = new Map();

  for (const output of rayOutputs) {
    if (!output || !output.hitAperture) continue;
    const hitAp = output.hitAperture;
    const existing = apertureHits.get(hitAp.id);
    const currentValid = output.isCollimated && hitAp.isAngleAccepted(output.rayAngleDeg);
    const existingValid = existing && existing.isCollimated && hitAp.isAngleAccepted(existing.rayAngleDeg);

    if (!existing || (!existingValid && currentValid)) {
      apertureHits.set(hitAp.id, {
        rigId: output.rigId,
        isCollimated: output.isCollimated,
        rayAngleDeg: output.rayAngleDeg,
        quality: output.collimation.quality,
      });
    }
  }

  const newlyActivated = [];
  const misaligned = [];

  for (const aperture of apertures) {
    const hit = apertureHits.get(aperture.id) || null;
    const result = aperture.update(dt, hit);
    if (result.newlyActivated) newlyActivated.push(aperture);
    if (result.misaligned) misaligned.push(aperture);
  }

  return { newlyActivated, misaligned };
}

export function detectRigStormCollisions(rigs, storms) {
  const collisions = [];
  for (const rig of rigs) {
    for (const storm of storms) {
      if (!storm.active) continue;
      if (circlesOverlap(rig.compass.x, rig.compass.y, rig.compass.radius * 0.78, storm.x, storm.y, storm.radius * 0.78)) {
        collisions.push({ rig, storm });
      }
    }
  }
  return collisions;
}

export function doesSegmentIntersectStorm(x1, y1, x2, y2, storm) {
  return pointToSegmentDistance(storm.x, storm.y, x1, y1, x2, y2) <= storm.radius * 0.88;
}
