import { GAME_CONFIG } from '../config.js';
import { angleToVector, rayCircleIntersection } from '../core/geometry.js';

/**
 * Computes and renders parallel optical rays emitted by collimated rigs,
 * including storm obstructions and aperture intersections.
 */
export class BeamSystem {
  constructor() {
    this.rayOutputs = [];
  }

  /**
   * Traces optical rays for all rigs in the active level.
   */
  traceAll(rigs, apertures = [], storms = []) {
    this.rayOutputs = rigs.map((rig) => this.traceRig(rig, apertures, storms));
    return this.rayOutputs;
  }

  traceRig(rig, apertures, storms) {
    const collimation = rig.collimator.evaluateCoupling(
      rig.compass.angleDeg,
      rig.particleBeam.widthDeg
    );

    const lensPos = rig.collimator.getLensWorldPosition(rig.compass.x, rig.compass.y);

    if (!collimation.isCollimated) {
      // Uncollimated diverging rays (cannot lock apertures cleanly)
      const baseAngle = collimation.angleAligned
        ? rig.collimator.angleDeg
        : rig.compass.angleDeg;
      const spread = Math.max(8, rig.particleBeam.widthDeg * 0.55);
      const offsets = [-spread, 0, spread];
      const rays = offsets.map((off) =>
        this.castSingleRay(
          lensPos.x,
          lensPos.y,
          baseAngle + off,
          240,
          apertures,
          storms
        )
      );

      return {
        rigId: rig.id,
        isCollimated: false,
        collimation,
        rayAngleDeg: baseAngle,
        rays,
        hitAperture: rays[1]?.hitAperture || null,
        blockedByStorm: rays.some((r) => r.hitStorm !== null),
      };
    }

    // Coherent parallel ray bundle: 3 strictly parallel rays sharing identical direction
    const rayAngleDeg = rig.collimator.angleDeg;
    const dir = angleToVector(rayAngleDeg);
    const perpX = -dir.y;
    const perpY = dir.x;
    const lateralOffsets = [-6.5, 0, 6.5];

    const rays = lateralOffsets.map((offset) =>
      this.castSingleRay(
        lensPos.x + perpX * offset,
        lensPos.y + perpY * offset,
        rayAngleDeg,
        GAME_CONFIG.beam.maxRayLength,
        apertures,
        storms
      )
    );

    const centerRay = rays[1];
    return {
      rigId: rig.id,
      isCollimated: true,
      collimation,
      rayAngleDeg,
      rays,
      hitAperture: centerRay.hitAperture,
      blockedByStorm: centerRay.hitStorm !== null,
    };
  }

  castSingleRay(ox, oy, angleDeg, maxDist, apertures, storms) {
    const dir = angleToVector(angleDeg);
    let bestT = maxDist;
    let hitAperture = null;
    let hitStorm = null;

    // Check chart boundary intersection so rays stay framed neatly inside the chart
    const b = GAME_CONFIG.chartBounds;
    if (dir.x > 0.0001) bestT = Math.min(bestT, (b.right - ox) / dir.x);
    else if (dir.x < -0.0001) bestT = Math.min(bestT, (b.left - ox) / dir.x);
    if (dir.y > 0.0001) bestT = Math.min(bestT, (b.bottom - oy) / dir.y);
    else if (dir.y < -0.0001) bestT = Math.min(bestT, (b.top - oy) / dir.y);

    // Check storm obstructions
    for (const storm of storms) {
      if (!storm.active) continue;
      const hit = rayCircleIntersection(ox, oy, dir.x, dir.y, storm.x, storm.y, storm.radius * 0.88);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        hitStorm = storm;
        hitAperture = null;
      }
    }

    // Check target apertures
    for (const aperture of apertures) {
      const hit = rayCircleIntersection(ox, oy, dir.x, dir.y, aperture.x, aperture.y, aperture.radius);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        hitAperture = aperture;
        hitStorm = null;
      }
    }

    bestT = Math.max(0, bestT);
    return {
      ox,
      oy,
      ex: ox + dir.x * bestT,
      ey: oy + dir.y * bestT,
      angleDeg,
      length: bestT,
      hitAperture,
      hitStorm,
    };
  }

  render(ctx, time = 0) {
    const { colors } = GAME_CONFIG;

    for (const output of this.rayOutputs) {
      if (!output) continue;
      const { isCollimated, rays } = output;

      ctx.save();
      if (isCollimated) {
        ctx.shadowColor = colors.cyan;
        ctx.shadowBlur = 14;

        for (let i = 0; i < rays.length; i++) {
          const ray = rays[i];
          const isCenter = i === 1;

          // Outer cyan glow
          ctx.strokeStyle = isCenter ? 'rgba(56, 243, 255, 0.92)' : 'rgba(29, 211, 176, 0.65)';
          ctx.lineWidth = isCenter ? 3.2 : 1.6;
          ctx.beginPath();
          ctx.moveTo(ray.ox, ray.oy);
          ctx.lineTo(ray.ex, ray.ey);
          ctx.stroke();

          // White coherent core on center ray
          if (isCenter) {
            ctx.strokeStyle = 'rgba(242, 251, 255, 0.95)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(ray.ox, ray.oy);
            ctx.lineTo(ray.ex, ray.ey);
            ctx.stroke();

            // Traveling energy pulses along parallel ray
            const pulseSpacing = 54;
            const travel = (time * 240) % pulseSpacing;
            ctx.fillStyle = colors.whiteGlow;
            for (let d = travel; d < ray.length - 6; d += pulseSpacing) {
              const px = ray.ox + ((ray.ex - ray.ox) / Math.max(1, ray.length)) * d;
              const py = ray.oy + ((ray.ey - ray.oy) / Math.max(1, ray.length)) * d;
              ctx.beginPath();
              ctx.arc(px, py, 2.3, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Impact flare at storm or aperture
          if (ray.hitStorm || ray.hitAperture) {
            ctx.fillStyle = ray.hitStorm ? colors.warning : colors.cyan;
            ctx.beginPath();
            ctx.arc(ray.ex, ray.ey, ray.hitStorm ? 4.5 : 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        // Uncollimated diverging fan rays
        for (let i = 0; i < rays.length; i++) {
          const ray = rays[i];
          ctx.strokeStyle = 'rgba(232, 185, 76, 0.28)';
          ctx.lineWidth = i === 1 ? 1.8 : 1.1;
          ctx.setLineDash([7, 7]);
          ctx.beginPath();
          ctx.moveTo(ray.ox, ray.oy);
          ctx.lineTo(ray.ex, ray.ey);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }
}
