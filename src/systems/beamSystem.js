import { GAME_CONFIG } from '../config.js';
import {
  angleToVector,
  rayCircleIntersection,
  raySegmentIntersection,
  vectorToAngleDeg,
} from '../core/geometry.js';

/**
 * Computes and renders parallel optical rays emitted by collimated rigs,
 * including storm obstructions, basalt reef blocks, brass mirror reflections,
 * and target aperture intersections.
 */
export class BeamSystem {
  constructor() {
    this.rayOutputs = [];
  }

  /**
   * Traces optical rays for all rigs in the active level.
   */
  traceAll(rigs, apertures = [], storms = [], options = {}) {
    const { reefs = [], reflectors = [], maxBeamWidthDeg = null } = options;
    this.rayOutputs = rigs.map((rig) =>
      this.traceRig(rig, apertures, storms, reefs, reflectors, maxBeamWidthDeg)
    );
    return this.rayOutputs;
  }

  traceRig(rig, apertures, storms, reefs = [], reflectors = [], maxBeamWidthDeg = null) {
    const collimation = rig.collimator.evaluateCoupling(
      rig.compass.angleDeg,
      rig.particleBeam.widthDeg,
      maxBeamWidthDeg
    );

    const lensPos = rig.collimator.getLensWorldPosition(rig.compass.x, rig.compass.y);

    if (!collimation.isCollimated) {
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
          storms,
          reefs,
          []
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

    // Coherent parallel ray bundle: 3 strictly parallel rays with reflection support
    const rayAngleDeg = rig.collimator.angleDeg;
    const dir = angleToVector(rayAngleDeg);
    const perpX = -dir.y;
    const perpY = dir.x;
    const lateralOffsets = [-6.5, 0, 6.5];

    const rays = [];
    let centerFinalHit = null;
    let centerFinalAngle = rayAngleDeg;
    let blockedByStorm = false;

    lateralOffsets.forEach((offset, laneIdx) => {
      let ox = lensPos.x + perpX * offset;
      let oy = lensPos.y + perpY * offset;
      let currentAngle = rayAngleDeg;
      let remainingDist = GAME_CONFIG.beam.maxRayLength;
      let lastReflectorId = null;

      for (let bounce = 0; bounce < 4; bounce++) {
        const seg = this.castSingleRay(
          ox,
          oy,
          currentAngle,
          remainingDist,
          apertures,
          storms,
          reefs,
          reflectors,
          lastReflectorId
        );
        seg.laneIdx = laneIdx;
        rays.push(seg);

        if (seg.hitStorm) blockedByStorm = true;

        if (laneIdx === 1) {
          centerFinalAngle = seg.angleDeg;
          centerFinalHit = seg.hitAperture;
        }

        if (seg.hitReflector && remainingDist - seg.length > 10) {
          seg.hitReflector.hitFlash = 0.14;
          const d = angleToVector(currentAngle);
          const ep = seg.hitReflector.getEndpoints();
          const dot = d.x * ep.nx + d.y * ep.ny;
          const rx = d.x - 2 * dot * ep.nx;
          const ry = d.y - 2 * dot * ep.ny;
          currentAngle = vectorToAngleDeg(rx, ry);
          ox = seg.ex + rx * 1.5;
          oy = seg.ey + ry * 1.5;
          remainingDist -= seg.length;
          lastReflectorId = seg.hitReflector.id;
        } else {
          break;
        }
      }
    });

    return {
      rigId: rig.id,
      isCollimated: true,
      collimation,
      rayAngleDeg: centerFinalAngle,
      rays,
      hitAperture: centerFinalHit,
      blockedByStorm,
    };
  }

  castSingleRay(
    ox,
    oy,
    angleDeg,
    maxDist,
    apertures,
    storms,
    reefs = [],
    reflectors = [],
    ignoreReflectorId = null
  ) {
    const dir = angleToVector(angleDeg);
    let bestT = maxDist;
    let hitAperture = null;
    let hitStorm = null;
    let hitReef = null;
    let hitReflector = null;

    const b = GAME_CONFIG.chartBounds;
    if (dir.x > 0.0001) bestT = Math.min(bestT, (b.right - ox) / dir.x);
    else if (dir.x < -0.0001) bestT = Math.min(bestT, (b.left - ox) / dir.x);
    if (dir.y > 0.0001) bestT = Math.min(bestT, (b.bottom - oy) / dir.y);
    else if (dir.y < -0.0001) bestT = Math.min(bestT, (b.top - oy) / dir.y);

    for (const storm of storms) {
      if (!storm.active) continue;
      const hit = rayCircleIntersection(ox, oy, dir.x, dir.y, storm.x, storm.y, storm.radius * 0.88);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        hitStorm = storm;
        hitAperture = null;
        hitReef = null;
        hitReflector = null;
      }
    }

    for (const reef of reefs) {
      const hit = rayCircleIntersection(ox, oy, dir.x, dir.y, reef.x, reef.y, reef.radius * 0.92);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        hitReef = reef;
        hitStorm = null;
        hitAperture = null;
        hitReflector = null;
      }
    }

    for (const reflector of reflectors) {
      if (reflector.id === ignoreReflectorId) continue;
      const ep = reflector.getEndpoints();
      const hit = raySegmentIntersection(ox, oy, dir.x, dir.y, ep.x1, ep.y1, ep.x2, ep.y2);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        hitReflector = reflector;
        hitReef = null;
        hitStorm = null;
        hitAperture = null;
      }
    }

    for (const aperture of apertures) {
      const hit = rayCircleIntersection(ox, oy, dir.x, dir.y, aperture.x, aperture.y, aperture.radius);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        hitAperture = aperture;
        hitReflector = null;
        hitReef = null;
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
      hitReef,
      hitReflector,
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
          const isCenter = ray.laneIdx !== undefined ? ray.laneIdx === 1 : i === 1;

          ctx.strokeStyle = isCenter ? 'rgba(56, 243, 255, 0.92)' : 'rgba(29, 211, 176, 0.65)';
          ctx.lineWidth = isCenter ? 3.2 : 1.6;
          ctx.beginPath();
          ctx.moveTo(ray.ox, ray.oy);
          ctx.lineTo(ray.ex, ray.ey);
          ctx.stroke();

          if (isCenter) {
            ctx.strokeStyle = 'rgba(242, 251, 255, 0.95)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(ray.ox, ray.oy);
            ctx.lineTo(ray.ex, ray.ey);
            ctx.stroke();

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

          if (ray.hitStorm || ray.hitAperture || ray.hitReef || ray.hitReflector) {
            ctx.fillStyle = ray.hitStorm
              ? colors.warning
              : ray.hitReef
                ? colors.gold
                : ray.hitReflector
                  ? colors.whiteGlow
                  : colors.cyan;
            ctx.beginPath();
            ctx.arc(ray.ex, ray.ey, ray.hitStorm ? 4.5 : 3.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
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
