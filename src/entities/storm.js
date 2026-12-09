import { GAME_CONFIG } from '../config.js';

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
  }

  reset() {
    this.x = this.originX;
    this.y = this.originY;
    this.swirlAngle = this.phase;
    this.lightningFlash = 0;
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
