import { GAME_CONFIG } from '../config.js';
import { angleToVector, degToRad } from '../core/geometry.js';

/**
 * Generates and renders the primary azimuth particle stream prior to
 * and through the optical collimator aperture.
 */
export class ParticleBeam {
  constructor({ widthDeg = GAME_CONFIG.beam.defaultWidthDeg } = {}) {
    this.widthDeg = widthDeg;
    this.particles = [];
    this.spawnAccumulator = 0;
  }

  update(dt, originX, originY, azimuthDeg, maxLength = 260) {
    const dir = angleToVector(azimuthDeg);
    const halfSpreadRad = degToRad(this.widthDeg * 0.5);

    this.spawnAccumulator += dt * 42;
    while (this.spawnAccumulator >= 1) {
      this.spawnAccumulator -= 1;
      const offsetRatio = (Math.random() - 0.5) * 2;
      const rayAngle = Math.atan2(dir.y, dir.x) + offsetRatio * halfSpreadRad;
      const speed = 220 + Math.random() * 90;
      this.particles.push({
        x: originX + Math.cos(rayAngle) * 28,
        y: originY + Math.sin(rayAngle) * 28,
        vx: Math.cos(rayAngle) * speed,
        vy: Math.sin(rayAngle) * speed,
        life: 0,
        maxLife: Math.min(1.1, maxLength / speed),
        size: 1.5 + Math.random() * 1.8,
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }

    if (this.particles.length > 140) {
      this.particles.splice(0, this.particles.length - 140);
    }
  }

  renderEmitterCone(ctx, originX, originY, azimuthDeg, collimatorRadius, isCollimated) {
    const rad = degToRad(azimuthDeg);
    const halfRad = degToRad(this.widthDeg * 0.5);
    const coneLength = isCollimated ? collimatorRadius : collimatorRadius + 150;

    ctx.save();
    const grad = ctx.createRadialGradient(originX, originY, 12, originX, originY, coneLength);
    grad.addColorStop(0, 'rgba(56, 243, 255, 0.42)');
    grad.addColorStop(0.6, 'rgba(29, 211, 176, 0.16)');
    grad.addColorStop(1, 'rgba(56, 243, 255, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.arc(originX, originY, coneLength, rad - halfRad, rad + halfRad);
    ctx.closePath();
    ctx.fill();

    // Render stream particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife) * 0.85;
      ctx.fillStyle = `rgba(210, 252, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
