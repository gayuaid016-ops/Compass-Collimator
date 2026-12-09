import { GAME_CONFIG } from '../config.js';
import { degToRad, normalizeAngleDeg } from '../core/geometry.js';

/**
 * Golden brass optical mirror reflector that redirects collimated parallel rays
 * along the law of reflection. Supports fixed or oscillating mirror orientations.
 */
export class ReflectorEntity {
  constructor({
    id,
    x,
    y,
    length = 86,
    angleDeg = 45,
    oscillateAmpDeg = 0,
    oscillateSpeed = 1,
    phase = 0,
  }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.length = length;
    this.baseAngleDeg = normalizeAngleDeg(angleDeg);
    this.angleDeg = this.baseAngleDeg;
    this.oscillateAmpDeg = oscillateAmpDeg;
    this.oscillateSpeed = oscillateSpeed;
    this.phase = phase;
    this.hitFlash = 0;
  }

  reset() {
    this.angleDeg = this.baseAngleDeg;
    this.hitFlash = 0;
  }

  update(dt, time = 0) {
    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - dt);
    }
    if (this.oscillateAmpDeg > 0) {
      this.angleDeg = normalizeAngleDeg(
        this.baseAngleDeg + Math.sin(time * this.oscillateSpeed + this.phase) * this.oscillateAmpDeg
      );
    }
  }

  getEndpoints() {
    const rad = degToRad(this.angleDeg);
    const half = this.length * 0.5;
    const tx = Math.cos(rad);
    const ty = Math.sin(rad);
    return {
      x1: this.x - tx * half,
      y1: this.y - ty * half,
      x2: this.x + tx * half,
      y2: this.y + ty * half,
      nx: -ty,
      ny: tx,
    };
  }

  render(ctx) {
    const { x1, y1, x2, y2 } = this.getEndpoints();
    const { colors } = GAME_CONFIG;

    ctx.save();
    // Brass housing base
    ctx.strokeStyle = colors.gold;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Reflective cyan optical face
    ctx.shadowColor = colors.cyan;
    ctx.shadowBlur = this.hitFlash > 0 ? 14 : 6;
    ctx.strokeStyle = this.hitFlash > 0 ? colors.whiteGlow : colors.cyan;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#071a30';
    ctx.strokeStyle = colors.goldBright;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = colors.goldBright;
    ctx.font = '700 9px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`M-${this.id}`, this.x, this.y - 14);
    ctx.restore();
  }
}
