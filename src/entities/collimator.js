import { GAME_CONFIG } from '../config.js';
import { normalizeAngleDeg } from '../core/geometry.js';
import { computeCollimationQuality } from '../core/physics.js';

/**
 * Golden mechanical collimator unit rotating around a compass rig
 * to narrow diverging particle streams into parallel light rays.
 */
export class CollimatorEntity {
  constructor({ angleDeg = 0, radius = GAME_CONFIG.rig.collimatorRadius } = {}) {
    this.angleDeg = normalizeAngleDeg(angleDeg);
    this.radius = radius;
    this.angularVelocity = 0;
    this.collimation = {
      angleError: 0,
      angleAligned: true,
      widthNarrowed: false,
      isCollimated: false,
      quality: 0,
    };
  }

  rotate(direction, dt, speed = GAME_CONFIG.rig.collimatorRotateSpeed) {
    if (direction !== 0) {
      const targetVel = direction * speed;
      this.angularVelocity += (targetVel - this.angularVelocity) * Math.min(1, dt * 16);
      this.angleDeg = normalizeAngleDeg(this.angleDeg + this.angularVelocity * dt);
    } else {
      this.angularVelocity *= Math.max(0, 1 - dt * 14);
      if (Math.abs(this.angularVelocity) > 0.2) {
        this.angleDeg = normalizeAngleDeg(this.angleDeg + this.angularVelocity * dt);
      } else {
        this.angularVelocity = 0;
      }
    }
  }

  pointToward(cx, cy, px, py) {
    const dx = px - cx;
    const dy = py - cy;
    if (dx === 0 && dy === 0) return this.angleDeg;
    this.angleDeg = normalizeAngleDeg((Math.atan2(dy, dx) * 180) / Math.PI);
    return this.angleDeg;
  }

  evaluateCoupling(azimuthDeg, beamWidthDeg, maxWidthOverride = null) {
    this.collimation = computeCollimationQuality(
      azimuthDeg,
      this.angleDeg,
      beamWidthDeg,
      maxWidthOverride
    );
    return this.collimation;
  }

  getLensWorldPosition(cx, cy) {
    const rad = (this.angleDeg * Math.PI) / 180;
    return {
      x: cx + Math.cos(rad) * this.radius,
      y: cy + Math.sin(rad) * this.radius,
    };
  }

  render(ctx, cx, cy, beamWidthDeg, isSelected = false, time = 0) {
    const rad = (this.angleDeg * Math.PI) / 180;
    const { colors } = GAME_CONFIG;
    const { isCollimated, angleAligned } = this.collimation;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer mechanical brass gimbal track
    ctx.strokeStyle = isSelected ? 'rgba(232, 185, 76, 0.55)' : 'rgba(232, 185, 76, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Rotate to collimator orientation
    ctx.rotate(rad);

    // Collimator mounting arm
    ctx.strokeStyle = 'rgba(232, 185, 76, 0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.radius - 14, -12);
    ctx.lineTo(this.radius + 8, -12);
    ctx.moveTo(this.radius - 14, 12);
    ctx.lineTo(this.radius + 8, 12);
    ctx.stroke();

    // Aperture slit jaws narrowing visually based on beamWidthDeg
    const slitGap = 4 + ((beamWidthDeg - GAME_CONFIG.beam.minWidthDeg) / (GAME_CONFIG.beam.maxWidthDeg - GAME_CONFIG.beam.minWidthDeg)) * 12;

    // Golden mechanical barrel housing
    ctx.fillStyle = '#102e4f';
    ctx.strokeStyle = isCollimated ? colors.cyan : angleAligned ? colors.goldBright : colors.warning;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(this.radius - 12, -16, 24, 32, 5);
    ctx.fill();
    ctx.stroke();

    // Optical focusing lens inside barrel
    const lensGlow = isCollimated ? 0.85 : angleAligned ? 0.55 : 0.25;
    ctx.fillStyle = isCollimated
      ? `rgba(56, 243, 255, ${lensGlow})`
      : `rgba(232, 185, 76, ${lensGlow})`;
    ctx.beginPath();
    ctx.ellipse(this.radius, 0, 4.5, Math.max(4, slitGap), 0, 0, Math.PI * 2);
    ctx.fill();

    // Brass slit shutters
    ctx.fillStyle = colors.gold;
    ctx.fillRect(this.radius - 6, -14, 12, Math.max(2, 12 - slitGap));
    ctx.fillRect(this.radius - 6, slitGap + 2, 12, Math.max(2, 12 - slitGap));

    // Collimation lock indicator pip on outer barrel
    const pipAlpha = isCollimated ? 0.75 + 0.25 * Math.sin(time * 8) : 0.5;
    ctx.fillStyle = isCollimated
      ? `rgba(29, 211, 176, ${pipAlpha})`
      : angleAligned
        ? 'rgba(232, 185, 76, 0.8)'
        : 'rgba(255, 93, 108, 0.85)';
    ctx.beginPath();
    ctx.arc(this.radius + 14, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
