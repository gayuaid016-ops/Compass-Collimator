import { GAME_CONFIG } from '../config.js';
import { degToRad, normalizeAngleDeg, shortestAngleDiffDeg } from '../core/geometry.js';

/**
 * Circular target aperture with directional entry requirement,
 * charge progression, and activation pulse animation.
 */
export class ApertureEntity {
  constructor({
    id,
    label = `AP-${id}`,
    x,
    y,
    radius = 28,
    requiredAngleDeg = 0,
    angleToleranceDeg = 14,
    chargeDuration = 1.15,
  }) {
    this.id = id;
    this.label = label;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.requiredAngleDeg = normalizeAngleDeg(requiredAngleDeg);
    this.angleToleranceDeg = angleToleranceDeg;
    this.chargeDuration = chargeDuration;

    this.charge = 0; // 0..1
    this.activated = false;
    this.activationPulse = 0;
    this.receivingValidBeam = false;
    this.receivingInvalidBeam = false;
    this.lastStatusText = 'AWAITING RAY';
  }

  reset() {
    this.charge = 0;
    this.activated = false;
    this.activationPulse = 0;
    this.receivingValidBeam = false;
    this.receivingInvalidBeam = false;
    this.lastStatusText = 'AWAITING RAY';
  }

  isAngleAccepted(rayAngleDeg) {
    return Math.abs(shortestAngleDiffDeg(rayAngleDeg, this.requiredAngleDeg)) <= this.angleToleranceDeg;
  }

  update(dt, hitInfo = null) {
    this.receivingValidBeam = false;
    this.receivingInvalidBeam = false;

    if (this.activated) {
      this.activationPulse += dt * 3;
      this.lastStatusText = 'LOCKED';
      return { newlyActivated: false, misaligned: false };
    }

    let newlyActivated = false;
    let misaligned = false;

    if (hitInfo) {
      if (hitInfo.isCollimated && this.isAngleAccepted(hitInfo.rayAngleDeg)) {
        this.receivingValidBeam = true;
        this.charge = Math.min(1, this.charge + dt / this.chargeDuration);
        this.lastStatusText = `CHARGING ${Math.round(this.charge * 100)}%`;
        if (this.charge >= 1) {
          this.activated = true;
          this.activationPulse = 0.01;
          this.lastStatusText = 'LOCKED';
          newlyActivated = true;
        }
      } else {
        this.receivingInvalidBeam = true;
        this.charge = Math.max(0, this.charge - dt * 0.35);
        this.lastStatusText = !hitInfo.isCollimated ? 'COLLIMATE & NARROW' : 'WRONG ENTRY ANGLE';
        misaligned = true;
      }
    } else {
      this.charge = Math.max(0, this.charge - dt * 0.18);
      this.lastStatusText = this.charge > 0.02 ? `HOLD ${Math.round(this.charge * 100)}%` : 'AWAITING RAY';
    }

    return { newlyActivated, misaligned };
  }

  render(ctx, time = 0) {
    const { x, y, radius, colors = GAME_CONFIG.colors } = {
      ...this,
      colors: GAME_CONFIG.colors,
    };

    ctx.save();
    ctx.translate(x, y);

    // Activation expanding halo
    if (this.activated) {
      const wave = (this.activationPulse % 2.4) / 2.4;
      ctx.strokeStyle = `rgba(29, 211, 176, ${(1 - wave) * 0.55})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius + wave * 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Directional entry funnel pointing back toward incoming ray source
    const entryFaceRad = degToRad(this.requiredAngleDeg + 180);
    const tolRad = degToRad(this.angleToleranceDeg);
    ctx.strokeStyle = this.activated
      ? colors.turquoise
      : this.receivingValidBeam
        ? colors.cyan
        : this.receivingInvalidBeam
          ? colors.danger
          : 'rgba(232, 185, 76, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 9, entryFaceRad - tolRad - 0.15, entryFaceRad + tolRad + 0.15);
    ctx.stroke();

    // Guide ticks showing required approach vector
    ctx.strokeStyle = 'rgba(232, 185, 76, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(entryFaceRad) * (radius + 6), Math.sin(entryFaceRad) * (radius + 6));
    ctx.lineTo(Math.cos(entryFaceRad) * (radius + 20), Math.sin(entryFaceRad) * (radius + 20));
    ctx.stroke();

    // Outer optical ring
    ctx.fillStyle = this.activated ? 'rgba(13, 66, 74, 0.9)' : 'rgba(6, 22, 42, 0.9)';
    ctx.strokeStyle = this.activated
      ? colors.turquoise
      : this.receivingInvalidBeam
        ? colors.danger
        : colors.gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Charge arc
    if (this.charge > 0) {
      ctx.strokeStyle = this.activated ? colors.turquoise : colors.cyan;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.charge);
      ctx.stroke();
    }

    // Inner core iris
    const coreRadius = this.activated
      ? radius * (0.42 + 0.05 * Math.sin(time * 5))
      : radius * (0.28 + this.charge * 0.18);
    ctx.fillStyle = this.activated
      ? 'rgba(56, 243, 255, 0.85)'
      : this.receivingValidBeam
        ? 'rgba(56, 243, 255, 0.55)'
        : this.receivingInvalidBeam
          ? 'rgba(255, 93, 108, 0.45)'
          : 'rgba(232, 185, 76, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, coreRadius, 0, Math.PI * 2);
    ctx.fill();

    // Label and status
    ctx.fillStyle = colors.whiteGlow;
    ctx.font = '700 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.label, 0, -radius - 14);

    ctx.fillStyle = this.activated
      ? colors.turquoise
      : this.receivingInvalidBeam
        ? colors.danger
        : colors.goldBright;
    ctx.font = '600 9px Consolas, monospace';
    ctx.fillText(this.lastStatusText, 0, radius + 18);

    ctx.restore();
  }
}
