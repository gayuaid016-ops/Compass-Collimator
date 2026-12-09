import { GAME_CONFIG } from '../config.js';
import { distance } from '../core/geometry.js';

/**
 * Floating oceanic solar-capacitor buoy that boosts Battery A and Battery B
 * recovery speed while a compass rig operates within its magnetic recharge aura.
 */
export class CapacitorBuoyEntity {
  constructor({ id = 1, x, y, radius = 92, rechargeBoost = 2.1 }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.rechargeBoost = rechargeBoost;
    this.activeRigInside = false;
  }

  checkRigs(rigs = []) {
    this.activeRigInside = rigs.some(
      (rig) => distance(this.x, this.y, rig.compass.x, rig.compass.y) <= this.radius
    );
    return this.activeRigInside;
  }

  render(ctx, time = 0) {
    const { x, y, radius } = this;
    const { colors } = GAME_CONFIG;
    const pulse = 0.35 + 0.18 * Math.sin(time * 3.5);

    ctx.save();
    ctx.translate(x, y);

    const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, radius);
    aura.addColorStop(0, `rgba(29, 211, 176, ${(this.activeRigInside ? 0.3 : 0.16).toFixed(2)})`);
    aura.addColorStop(1, 'rgba(29, 211, 176, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = this.activeRigInside
      ? colors.turquoise
      : `rgba(29, 211, 176, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Brass capacitor core
    ctx.fillStyle = '#08263c';
    ctx.strokeStyle = colors.turquoise;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = colors.whiteGlow;
    ctx.font = '700 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚡', 0, 3.5);

    ctx.fillStyle = colors.turquoise;
    ctx.font = '700 9px Consolas, monospace';
    ctx.fillText(this.activeRigInside ? 'RECHARGE +BOOST' : 'CAPACITOR BUOY', 0, 26);

    ctx.restore();
  }
}
