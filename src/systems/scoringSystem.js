/**
 * Tracks score, alignment accuracy rewards, misalignment penalties, and level timers.
 */
export class ScoringSystem {
  constructor() {
    this.reset(null);
  }

  reset(timeLimitSec = null) {
    this.score = 0;
    this.elapsedSec = 0;
    this.timeLimitSec = timeLimitSec;
    this.timeRemainingSec = timeLimitSec;
    this.accurateTicks = 0;
    this.totalBeamTicks = 0;
    this.misalignmentPenaltyCooldown = 0;
    this.stormHits = 0;
    this.aperturesActivated = 0;
  }

  updateTimer(dt) {
    this.elapsedSec += dt;
    if (this.misalignmentPenaltyCooldown > 0) {
      this.misalignmentPenaltyCooldown = Math.max(0, this.misalignmentPenaltyCooldown - dt);
    }
    if (this.timeLimitSec !== null) {
      this.timeRemainingSec = Math.max(0, this.timeRemainingSec - dt);
      return this.timeRemainingSec <= 0;
    }
    return false;
  }

  recordBeamQuality(isCollimated, hasValidHit, dt) {
    this.totalBeamTicks += dt;
    if (isCollimated) {
      this.accurateTicks += dt;
    }
    if (hasValidHit) {
      this.score += Math.round(18 * dt * 10) / 10;
    }
  }

  rewardApertureActivation(quality = 1) {
    this.aperturesActivated += 1;
    const bonus = Math.round(250 + quality * 150);
    this.score += bonus;
    return bonus;
  }

  penalizeMisalignment() {
    if (this.misalignmentPenaltyCooldown > 0) return 0;
    this.misalignmentPenaltyCooldown = 0.85;
    this.score = Math.max(0, this.score - 15);
    return 15;
  }

  penalizeStormCollision() {
    this.stormHits += 1;
    this.score = Math.max(0, this.score - 45);
    return 45;
  }

  finalizeLevelBonus() {
    const timeBonus =
      this.timeRemainingSec !== null
        ? Math.round(this.timeRemainingSec * 8)
        : Math.max(50, Math.round(320 - this.elapsedSec * 3));
    this.score += timeBonus;
    return timeBonus;
  }

  getAccuracyPercent() {
    if (this.totalBeamTicks <= 0.1) return 100;
    return Math.min(100, Math.max(0, Math.round((this.accurateTicks / this.totalBeamTicks) * 100)));
  }

  getDisplayScore() {
    return Math.round(this.score);
  }
}
