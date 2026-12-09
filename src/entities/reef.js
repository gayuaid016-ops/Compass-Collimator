import { GAME_CONFIG } from '../config.js';
import { circlesOverlap } from '../core/physics.js';

/**
 * Charted basalt sea-mount / reef obstacle that blocks optical beams
 * and prevents rigs from dashing directly through rock formations.
 */
export class ReefEntity {
  constructor({ id, label = 'REEF', x, y, radius = 44 }) {
    this.id = id;
    this.label = label;
    this.x = x;
    this.y = y;
    this.radius = radius;
  }

  intersectsRig(rig) {
    if (!rig) return false;
    return circlesOverlap(
      this.x,
      this.y,
      this.radius * 0.9,
      rig.compass.x,
      rig.compass.y,
      rig.compass.radius * 0.85
    );
  }

  render(ctx) {
    const { x, y, radius } = this;
    ctx.save();
    ctx.translate(x, y);

    // Shallow turquoise shoal ring
    const shoalGrad = ctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius + 12);
    shoalGrad.addColorStop(0, 'rgba(29, 211, 176, 0.28)');
    shoalGrad.addColorStop(0.7, 'rgba(19, 68, 117, 0.2)');
    shoalGrad.addColorStop(1, 'rgba(5, 20, 39, 0)');
    ctx.fillStyle = shoalGrad;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
    ctx.fill();

    // Jagged cartographic rock silhouette
    ctx.fillStyle = '#0e253d';
    ctx.strokeStyle = 'rgba(232, 185, 76, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const spikes = 9;
    for (let i = 0; i < spikes; i++) {
      const a = (i * Math.PI * 2) / spikes;
      const r = radius * (i % 2 === 0 ? 1.0 : 0.82);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner topographic contour
    ctx.strokeStyle = 'rgba(152, 184, 214, 0.3)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.48, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = GAME_CONFIG.colors.gold;
    ctx.font = '700 9px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(this.label, 0, radius + 18);

    ctx.restore();
  }
}
