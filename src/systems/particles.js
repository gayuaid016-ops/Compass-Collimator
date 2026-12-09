/**
 * Lightweight pooled particle effect system for aperture activations,
 * dash trails, storm discharges, and misalignment sparks.
 */
export class ParticleSystem {
  constructor(maxParticles = 280) {
    this.maxParticles = maxParticles;
    this.particles = [];
  }

  clear() {
    this.particles.length = 0;
  }

  emitBurst(x, y, { count = 18, color = '#38f3ff', speedMin = 40, speedMax = 190, life = 0.65, size = 2.6 } = {}) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: life * (0.7 + Math.random() * 0.5),
        size: size * (0.7 + Math.random() * 0.6),
        color,
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.max(0, 1 - dt * 2.5);
      p.vy *= Math.max(0, 1 - dt * 2.5);
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
