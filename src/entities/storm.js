import { GAME_CONFIG } from '../config.js';
import { circlesOverlap } from '../core/physics.js';

/**
 * Declination storm obstacle rendering swirling magnetic vortex clouds,
 * warning perimeter rings, and lightning arcs.
 */
export class StormEntity {
  constructor({
    id,
    x,
    y,
    radius = 58,
    vx = 0,
    vy = 0,
    patrolAxis = 'y',
    patrolAmplitude = 0,
    patrolSpeed = 1,
    phase = 0,
    active = true,
  }) {
    this.id = id;
    this.originX = x;
    this.originY = y;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = vx;
    this.vy = vy;
    this.patrolAxis = patrolAxis;
    this.patrolAmplitude = patrolAmplitude;
    this.patrolSpeed = patrolSpeed;
    this.phase = phase;
    this.active = active;
    this.swirlAngle = phase;
    this.lightningTimer = 0.5 + (id % 3) * 0.4;
    this.lightningFlash = 0;
    this.hitCooldown = 0;
  }

  reset() {
    this.x = this.originX;
    this.y = this.originY;
    this.swirlAngle = this.phase;
    this.lightningFlash = 0;
    this.hitCooldown = 0;
  }

  update(dt, time = 0) {
    if (!this.active) return;
    this.swirlAngle += dt * (1.2 + this.patrolSpeed * 0.45);

    if (this.hitCooldown > 0) {
      this.hitCooldown = Math.max(0, this.hitCooldown - dt);
    }

    // Periodic lightning discharge
    this.lightningTimer -= dt;
    if (this.lightningTimer <= 0) {
      this.lightningFlash = 0.35;
      this.lightningTimer = 1.4 + Math.random() * 1.6;
    }
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt);
    }

    // Dynamic shifting motion
    if (this.patrolAmplitude > 0) {
      const offset = Math.sin(time * this.patrolSpeed + this.phase) * this.patrolAmplitude;
      if (this.patrolAxis === 'x') {
        this.x = this.originX + offset;
      } else if (this.patrolAxis === 'xy') {
        this.x = this.originX + Math.cos(time * this.patrolSpeed + this.phase) * this.patrolAmplitude;
        this.y = this.originY + Math.sin(time * this.patrolSpeed * 1.15 + this.phase) * (this.patrolAmplitude * 0.65);
      } else {
        this.y = this.originY + offset;
      }
    }

    if (this.vx !== 0 || this.vy !== 0) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      const b = GAME_CONFIG.chartBounds;
      if (this.x - this.radius < b.left || this.x + this.radius > b.right) {
        this.vx *= -1;
        this.x = Math.max(b.left + this.radius, Math.min(b.right - this.radius, this.x));
      }
      if (this.y - this.radius < b.top || this.y + this.radius > b.bottom) {
        this.vy *= -1;
        this.y = Math.max(b.top + this.radius, Math.min(b.bottom - this.radius, this.y));
      }
    }
  }

  intersectsRig(rig) {
    if (!this.active || !rig) return false;
    return circlesOverlap(
      this.x,
      this.y,
      this.radius * 0.78,
      rig.compass.x,
      rig.compass.y,
      rig.compass.radius * 0.78
    );
  }

  render(ctx, time = 0) {
    if (!this.active) return;
    const { x, y, radius } = this;
    const { colors } = GAME_CONFIG;

    ctx.save();
    ctx.translate(x, y);

    // Outer storm warning perimeter
    const warnPulse = 0.22 + 0.14 * Math.sin(time * 4.5 + this.phase);
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = `rgba(255, 93, 108, ${(warnPulse + 0.2).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Storm cloud volumetric gradient
    const cloudGrad = ctx.createRadialGradient(0, 0, radius * 0.12, 0, 0, radius);
    cloudGrad.addColorStop(0, 'rgba(56, 243, 255, 0.28)');
    cloudGrad.addColorStop(0.42, 'rgba(20, 48, 86, 0.88)');
    cloudGrad.addColorStop(0.78, 'rgba(11, 27, 51, 0.86)');
    cloudGrad.addColorStop(1, 'rgba(6, 17, 34, 0)');
    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Swirling magnetic declination arcs
    ctx.rotate(this.swirlAngle);
    for (let i = 0; i < 3; i++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.strokeStyle = i === 0 ? 'rgba(56, 243, 255, 0.55)' : 'rgba(255, 179, 71, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius * (0.42 + i * 0.16), 0.2, Math.PI * 0.92);
      ctx.stroke();
    }

    // Occasional lightning flash inside cloud
    if (this.lightningFlash > 0) {
      ctx.strokeStyle = `rgba(242, 251, 255, ${Math.min(1, this.lightningFlash * 3).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.35, -radius * 0.25);
      ctx.lineTo(-radius * 0.05, -radius * 0.04);
      ctx.lineTo(-radius * 0.18, radius * 0.12);
      ctx.lineTo(radius * 0.28, radius * 0.32);
      ctx.stroke();
    }

    ctx.rotate(-this.swirlAngle);

    // Core label
    ctx.fillStyle = colors.warning;
    ctx.font = '700 9px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DECLINATION', 0, -radius - 16);

    ctx.restore();
  }
}
