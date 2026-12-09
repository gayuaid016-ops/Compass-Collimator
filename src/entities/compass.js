import { GAME_CONFIG } from '../config.js';
import { AzimuthNeedle } from './azimuthNeedle.js';

/**
 * Nautical compass housing containing an azimuth needle and bearing dial.
 */
export class CompassEntity {
  constructor({ id = 1, x, y, angleDeg = 0, radius = GAME_CONFIG.rig.compassRadius }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.needle = new AzimuthNeedle(angleDeg);
    this.isSelected = false;
    this.isDamaged = false;
    this.damageFlash = 0;
  }

  get angleDeg() {
    return this.needle.angleDeg;
  }

  set angleDeg(val) {
    this.needle.angleDeg = ((val % 360) + 360) % 360;
  }

  rotate(direction, dt, speed = GAME_CONFIG.rig.needleRotateSpeed) {
    this.needle.update(dt, direction, speed);
  }

  pointToward(px, py) {
    const dx = px - this.x;
    const dy = py - this.y;
    if (dx === 0 && dy === 0) return this.angleDeg;
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    this.angleDeg = deg;
    return this.angleDeg;
  }

  update(dt) {
    if (this.damageFlash > 0) {
      this.damageFlash = Math.max(0, this.damageFlash - dt);
    }
  }

  render(ctx, time = 0) {
    const { x, y, radius } = this;
    const { colors } = GAME_CONFIG;

    ctx.save();
    ctx.translate(x, y);

    // Selection halo
    if (this.isSelected) {
      const haloPulse = 0.25 + 0.12 * Math.sin(time * 4);
      ctx.strokeStyle = `rgba(56, 243, 255, ${haloPulse.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, radius + 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer brass bezel
    const bezelGrad = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius);
    bezelGrad.addColorStop(0, 'rgba(6, 24, 46, 0.96)');
    bezelGrad.addColorStop(0.84, 'rgba(9, 34, 62, 0.94)');
    bezelGrad.addColorStop(1, 'rgba(22, 62, 102, 0.95)');
    ctx.fillStyle = bezelGrad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = this.damageFlash > 0 ? colors.danger : this.isSelected ? colors.cyan : colors.gold;
    ctx.lineWidth = this.isSelected ? 2.8 : 2.2;
    ctx.stroke();

    // Inner degree dial ticks (every 15 deg)
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 45 === 0;
      const r1 = radius * (major ? 0.78 : 0.86);
      const r2 = radius * 0.94;
      ctx.strokeStyle = major ? 'rgba(232, 185, 76, 0.8)' : 'rgba(152, 184, 214, 0.42)';
      ctx.lineWidth = major ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(rad) * r1, Math.sin(rad) * r1);
      ctx.lineTo(Math.cos(rad) * r2, Math.sin(rad) * r2);
      ctx.stroke();
    }

    // Cardinal labels
    ctx.fillStyle = 'rgba(232, 185, 76, 0.9)';
    ctx.font = '700 9px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', 0, -radius * 0.65);
    ctx.fillText('E', radius * 0.65, 0);
    ctx.fillText('S', 0, radius * 0.65);
    ctx.fillText('W', -radius * 0.65, 0);

    // Node badge
    ctx.fillStyle = this.isSelected ? colors.cyan : colors.gold;
    ctx.font = '700 10px Consolas, monospace';
    ctx.fillText(`#${this.id} · ${this.angleDeg.toFixed(0)}°`, 0, radius + 16);

    ctx.restore();

    // Render needle above dial
    this.needle.render(ctx, x, y, radius, this.isSelected, time);
  }
}
