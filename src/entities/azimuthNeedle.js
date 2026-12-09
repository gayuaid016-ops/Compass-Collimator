import { GAME_CONFIG } from '../config.js';

/**
 * Azimuth needle entity rendered inside a nautical compass housing.
 */
export class AzimuthNeedle {
  constructor(initialAngleDeg = 0) {
    this.angleDeg = ((initialAngleDeg % 360) + 360) % 360;
    this.targetAngleDeg = this.angleDeg;
    this.angularVelocity = 0;
    this.pulsePhase = 0;
  }

  normalizeDeg(deg) {
    return ((deg % 360) + 360) % 360;
  }

  rotateBy(deltaDeg) {
    this.angleDeg = this.normalizeDeg(this.angleDeg + deltaDeg);
    this.targetAngleDeg = this.angleDeg;
  }

  setTargetAngle(deg) {
    this.targetAngleDeg = this.normalizeDeg(deg);
  }

  update(dt, direction = 0, speedDegPerSec = GAME_CONFIG.rig.needleRotateSpeed) {
    if (direction !== 0) {
      const targetVel = direction * speedDegPerSec;
      this.angularVelocity += (targetVel - this.angularVelocity) * Math.min(1, dt * 16);
      this.angleDeg = this.normalizeDeg(this.angleDeg + this.angularVelocity * dt);
      this.targetAngleDeg = this.angleDeg;
    } else {
      this.angularVelocity *= Math.max(0, 1 - dt * 14);
      if (Math.abs(this.angularVelocity) > 0.2) {
        this.angleDeg = this.normalizeDeg(this.angleDeg + this.angularVelocity * dt);
        this.targetAngleDeg = this.angleDeg;
      } else {
        this.angularVelocity = 0;
      }
    }
    this.pulsePhase += dt * 2;
  }

  getDirectionVector() {
    const rad = this.getAngleRad();
    return { x: Math.cos(rad), y: Math.sin(rad) };
  }

  getAngleRad() {
    return (this.angleDeg * Math.PI) / 180;
  }

  render(ctx, x, y, radius, isSelected = false, time = 0) {
    const rad = this.getAngleRad();
    const { colors } = GAME_CONFIG;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rad);

    // Direction guide dashed ray ahead of needle
    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = isSelected ? 'rgba(56, 243, 255, 0.55)' : 'rgba(56, 243, 255, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(radius * 0.7, 0);
    ctx.lineTo(radius * 1.65, 0);
    ctx.stroke();
    ctx.restore();

    // Glowing needle body (North/emitter tip points along +X in local rotated space)
    const tipLen = radius * 0.88;
    const tailLen = radius * 0.58;
    const halfBase = 7.5;

    ctx.shadowColor = colors.cyan;
    ctx.shadowBlur = isSelected ? 16 : 8;

    // Forward cyan-white emitter half
    ctx.fillStyle = colors.cyan;
    ctx.beginPath();
    ctx.moveTo(tipLen, 0);
    ctx.lineTo(0, -halfBase);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, halfBase);
    ctx.closePath();
    ctx.fill();

    // Rear golden counterweight half
    ctx.shadowBlur = 0;
    ctx.fillStyle = colors.gold;
    ctx.beginPath();
    ctx.moveTo(-tailLen, 0);
    ctx.lineTo(0, -halfBase * 0.82);
    ctx.lineTo(-4, 0);
    ctx.lineTo(0, halfBase * 0.82);
    ctx.closePath();
    ctx.fill();

    // Tip beacon
    const pulse = 3 + Math.sin(time * 5 + this.pulsePhase) * 0.8;
    ctx.fillStyle = colors.whiteGlow;
    ctx.beginPath();
    ctx.arc(tipLen - 2, 0, pulse, 0, Math.PI * 2);
    ctx.fill();

    // Center brass pivot jewel
    ctx.fillStyle = '#071a30';
    ctx.strokeStyle = colors.goldBright;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
