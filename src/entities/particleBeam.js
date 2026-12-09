import { GAME_CONFIG } from '../config.js';
import { angleToVector, clamp, degToRad } from '../core/geometry.js';

/**
 * Generates and renders the primary azimuth particle stream prior to
 * and through the optical collimator aperture.
 */
export class ParticleBeam {
  constructor({ widthDeg = GAME_CONFIG.beam.defaultWidthDeg } = {}) {
    this.widthDeg = clamp(
      widthDeg,
      GAME_CONFIG.beam.minWidthDeg,
      GAME_CONFIG.beam.maxWidthDeg
    );
    this.particles = [];
    this.spawnAccumulator = 0;
  }

  adjustWidth(direction, dt, speed = GAME_CONFIG.beam.widthAdjustSpeed) {
    if (direction === 0) return false;
    const prev = this.widthDeg;
    this.widthDeg = clamp(
      this.widthDeg + direction * speed * dt,
      GAME_CONFIG.beam.minWidthDeg,
      GAME_CONFIG.beam.maxWidthDeg
    );
    return this.widthDeg !== prev;
  }

  narrow(dt) {
    return this.adjustWidth(-1, dt);
  }

  widen(dt) {
    return this.adjustWidth(1, dt);
  }

  getConcentrationFactor() {
    const span = GAME_CONFIG.beam.maxWidthDeg - GAME_CONFIG.beam.minWidthDeg;
    return clamp(1 - (this.widthDeg - GAME_CONFIG.beam.minWidthDeg) / span, 0, 1);
  }

  isNarrowEnoughForCollimation() {
    return this.widthDeg <= GAME_CONFIG.beam.collimationMaxWidthDeg;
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
    const concentration = this.getConcentrationFactor();
    const coneLength = isCollimated ? collimatorRadius : collimatorRadius + 150 * (1 - concentration * 0.35);

    ctx.save();
    const coreAlpha = 0.28 + concentration * 0.34;
    const grad = ctx.createRadialGradient(originX, originY, 12, originX, originY, coneLength);
    grad.addColorStop(0, `rgba(56, 243, 255, ${coreAlpha.toFixed(3)})`);
    grad.addColorStop(0.6, `rgba(29, 211, 176, ${(0.12 + concentration * 0.16).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(56, 243, 255, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.arc(originX, originY, coneLength, rad - halfRad, rad + halfRad);
    ctx.closePath();
    ctx.fill();

    // Cone edge lines show current beam width clearly
    ctx.strokeStyle = this.isNarrowEnoughForCollimation()
      ? 'rgba(56, 243, 255, 0.5)'
      : 'rgba(232, 185, 76, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX + Math.cos(rad - halfRad) * coneLength, originY + Math.sin(rad - halfRad) * coneLength);
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX + Math.cos(rad + halfRad) * coneLength, originY + Math.sin(rad + halfRad) * coneLength);
    ctx.stroke();

    // Render stream particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife) * (0.65 + concentration * 0.3);
      ctx.fillStyle = `rgba(210, 252, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
