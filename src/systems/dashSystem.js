import { GAME_CONFIG } from '../config.js';
import { angleToVector, lerp } from '../core/geometry.js';
import { clampRigToChart } from '../core/physics.js';

/**
 * High-speed vector dash system for rapid compass-collimator rig repositioning.
 * Consumes Battery B energy, enforces cooldowns, and renders dash afterimages.
 */
export class DashSystem {
  constructor() {
    this.reset();
  }

  reset() {
    this.cooldownRemaining = 0;
    this.activeDash = null;
    this.afterimages = [];
  }

  isDashing() {
    return this.activeDash !== null;
  }

  isReady(batterySystem) {
    return (
      !this.isDashing() &&
      this.cooldownRemaining <= 0 &&
      batterySystem.canDash(GAME_CONFIG.battery.batteryBDrainPerDash)
    );
  }

  getCooldownProgress() {
    if (this.cooldownRemaining <= 0) return 1;
    return 1 - Math.min(1, this.cooldownRemaining / GAME_CONFIG.dash.cooldown);
  }

  triggerDash(rig, batterySystem, customAngleDeg = null) {
    if (!rig || this.isDashing() || this.cooldownRemaining > 0) {
      return { ok: false, reason: 'COOLDOWN' };
    }

    const cost = GAME_CONFIG.battery.batteryBDrainPerDash;
    if (!batterySystem.consumeDash(cost)) {
      return { ok: false, reason: 'LOW_BATTERY_B' };
    }

    const headingDeg = customAngleDeg !== null ? customAngleDeg : rig.compass.angleDeg;
    const dir = angleToVector(headingDeg);
    const rawTargetX = rig.compass.x + dir.x * GAME_CONFIG.dash.distance;
    const rawTargetY = rig.compass.y + dir.y * GAME_CONFIG.dash.distance;
    const clamped = clampRigToChart(rawTargetX, rawTargetY);

    this.activeDash = {
      rig,
      startX: rig.compass.x,
      startY: rig.compass.y,
      targetX: clamped.x,
      targetY: clamped.y,
      elapsed: 0,
      duration: GAME_CONFIG.dash.duration,
      angleDeg: headingDeg,
    };
    this.cooldownRemaining = GAME_CONFIG.dash.cooldown;
    return { ok: true, reason: null };
  }

  update(dt) {
    if (this.cooldownRemaining > 0) {
      this.cooldownRemaining = Math.max(0, this.cooldownRemaining - dt);
    }

    if (this.activeDash) {
      const d = this.activeDash;
      d.elapsed += dt;
      const t = Math.min(1, d.elapsed / d.duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);

      d.rig.compass.x = lerp(d.startX, d.targetX, eased);
      d.rig.compass.y = lerp(d.startY, d.targetY, eased);

      this.afterimages.push({
        x: d.rig.compass.x,
        y: d.rig.compass.y,
        radius: d.rig.compass.radius,
        life: 0,
        maxLife: 0.28,
      });

      if (t >= 1) {
        d.rig.compass.x = d.targetX;
        d.rig.compass.y = d.targetY;
        this.activeDash = null;
      }
    }

    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life += dt;
      if (this.afterimages[i].life >= this.afterimages[i].maxLife) {
        this.afterimages.splice(i, 1);
      }
    }
  }

  render(ctx, selectedRig, batterySystem) {
    // Draw subtle dash landing preview marker when ready
    if (selectedRig && !this.isDashing() && this.cooldownRemaining <= 0) {
      const dir = angleToVector(selectedRig.compass.angleDeg);
      const preview = clampRigToChart(
        selectedRig.compass.x + dir.x * GAME_CONFIG.dash.distance,
        selectedRig.compass.y + dir.y * GAME_CONFIG.dash.distance
      );
      const ready = batterySystem.canDash(GAME_CONFIG.battery.batteryBDrainPerDash);
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = ready ? 'rgba(232, 185, 76, 0.32)' : 'rgba(255, 93, 108, 0.28)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(preview.x, preview.y, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw dash ghost trails
    for (const ghost of this.afterimages) {
      const alpha = Math.max(0, 1 - ghost.life / ghost.maxLife) * 0.42;
      ctx.save();
      ctx.strokeStyle = `rgba(56, 243, 255, ${alpha.toFixed(3)})`;
      ctx.fillStyle = `rgba(232, 185, 76, ${(alpha * 0.35).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ghost.x, ghost.y, ghost.radius * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}
