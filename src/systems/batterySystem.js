import { GAME_CONFIG } from '../config.js';
import { clamp } from '../core/geometry.js';

/**
 * Dual-battery energy system:
 * - Battery A powers azimuth needle, collimator, and beam width adjustments.
 * - Battery B powers high-speed rig dashes and tactical repositioning.
 */
export class BatterySystem {
  constructor() {
    this.reset();
  }

  reset(initialA = GAME_CONFIG.battery.maxEnergy, initialB = GAME_CONFIG.battery.maxEnergy) {
    this.maxEnergy = GAME_CONFIG.battery.maxEnergy;
    this.batteryA = clamp(initialA, 0, this.maxEnergy);
    this.batteryB = clamp(initialB, 0, this.maxEnergy);
    this.batteryALocked = false;
    this.isBatteryARecovering = false;
    this.isBatteryBRecovering = false;
    this.aDrainedThisFrame = false;
    this.bDrainedThisFrame = false;
  }

  canUsePrimaryControls() {
    return !this.batteryALocked && this.batteryA > 0.5;
  }

  consumePrimary(dt, intensity = 1) {
    if (!this.canUsePrimaryControls()) {
      return false;
    }
    const drain = GAME_CONFIG.battery.batteryADrainPerSec * intensity * dt;
    this.batteryA = Math.max(0, this.batteryA - drain);
    this.aDrainedThisFrame = true;
    this.isBatteryARecovering = false;

    if (this.batteryA <= 0.01) {
      this.batteryA = 0;
      this.batteryALocked = true;
    }
    return true;
  }

  canDash(cost = GAME_CONFIG.battery.batteryBDrainPerDash) {
    return this.batteryB >= cost;
  }

  consumeDash(cost = GAME_CONFIG.battery.batteryBDrainPerDash) {
    if (!this.canDash(cost)) {
      return false;
    }
    this.batteryB = Math.max(0, this.batteryB - cost);
    this.bDrainedThisFrame = true;
    this.isBatteryBRecovering = false;
    return true;
  }

  applyStormDrain(amountA = 12, amountB = 15) {
    this.batteryA = Math.max(0, this.batteryA - amountA);
    this.batteryB = Math.max(0, this.batteryB - amountB);
    if (this.batteryA <= 0) {
      this.batteryALocked = true;
    }
  }

  update(dt, { isDashing = false, rechargeMultiplier = 1 } = {}) {
    if (!this.aDrainedThisFrame && this.batteryA < this.maxEnergy) {
      this.batteryA = Math.min(
        this.maxEnergy,
        this.batteryA + GAME_CONFIG.battery.batteryARechargePerSec * rechargeMultiplier * dt
      );
      this.isBatteryARecovering = true;
    } else if (this.batteryA >= this.maxEnergy) {
      this.isBatteryARecovering = false;
    }

    if (this.batteryALocked && this.batteryA >= GAME_CONFIG.battery.lockoutRecoverThreshold) {
      this.batteryALocked = false;
    }

    if (!isDashing && !this.bDrainedThisFrame && this.batteryB < this.maxEnergy) {
      this.batteryB = Math.min(
        this.maxEnergy,
        this.batteryB + GAME_CONFIG.battery.batteryBRechargePerSec * rechargeMultiplier * dt
      );
      this.isBatteryBRecovering = true;
    } else if (this.batteryB >= this.maxEnergy) {
      this.isBatteryBRecovering = false;
    }

    this.aDrainedThisFrame = false;
    this.bDrainedThisFrame = false;
  }

  isBatteryALow() {
    return this.batteryA <= GAME_CONFIG.battery.lowThreshold;
  }

  isBatteryBLow() {
    return this.batteryB <= GAME_CONFIG.battery.lowThreshold;
  }

  getSnapshot() {
    return {
      batteryA: this.batteryA,
      batteryB: this.batteryB,
      batteryALocked: this.batteryALocked,
      isBatteryALow: this.isBatteryALow(),
      isBatteryBLow: this.isBatteryBLow(),
      isBatteryARecovering: this.isBatteryARecovering,
      isBatteryBRecovering: this.isBatteryBRecovering,
    };
  }
}
