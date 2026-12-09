/**
 * Synchronizes top & bottom HUD panels with dual-battery gauges, dash cooldown,
 * optical readouts, score, timer, and low-battery / storm alerts.
 */
export class HudUI {
  constructor() {
    this.topEl = document.getElementById('hud-top');
    this.bottomEl = document.getElementById('hud-bottom');
    this.levelNameEl = document.getElementById('hud-level-name');

    this.batAWidget = document.getElementById('battery-a-widget');
    this.batAPct = document.getElementById('battery-a-pct');
    this.batABar = document.getElementById('battery-a-bar');

    this.batBWidget = document.getElementById('battery-b-widget');
    this.batBPct = document.getElementById('battery-b-pct');
    this.batBBar = document.getElementById('battery-b-bar');

    this.dashStatusText = document.getElementById('dash-status-text');
    this.dashBar = document.getElementById('dash-cooldown-bar');

    this.aperturesEl = document.getElementById('hud-apertures');
    this.scoreEl = document.getElementById('hud-score');
    this.timerEl = document.getElementById('hud-timer');

    this.nodeIdEl = document.getElementById('hud-node-id');
    this.azimuthEl = document.getElementById('hud-azimuth');
    this.collimatorEl = document.getElementById('hud-collimator');
    this.beamWidthEl = document.getElementById('hud-beam-width');
    this.rayStatusEl = document.getElementById('hud-ray-status');
    this.guidanceEl = document.getElementById('hud-guidance');
    this.warningEl = document.getElementById('hud-warning');
  }

  show() {
    this.topEl?.classList.remove('hidden');
    this.bottomEl?.classList.remove('hidden');
  }

  hide() {
    this.topEl?.classList.add('hidden');
    this.bottomEl?.classList.add('hidden');
    this.setWarning(null);
  }

  setWarning(message) {
    if (!this.warningEl) return;
    if (message) {
      this.warningEl.textContent = message;
      this.warningEl.classList.remove('hidden');
    } else {
      this.warningEl.classList.add('hidden');
    }
  }

  formatTime(seconds) {
    const clamped = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  update({ level, selectedRig, batterySnapshot, dashSystem, batterySystem, scoringSystem, guidance }) {
    if (!this.topEl || !level) return;

    this.levelNameEl.textContent = `L${level.number} · ${level.name}`;

    // Battery A
    const pctA = Math.round(batterySnapshot.batteryA);
    this.batAPct.textContent = batterySnapshot.batteryALocked ? 'LOCKED' : `${pctA}%`;
    this.batABar.style.width = `${pctA}%`;
    this.batAWidget.classList.toggle('low-battery', batterySnapshot.isBatteryALow || batterySnapshot.batteryALocked);
    this.batAWidget.classList.toggle('recovering', batterySnapshot.isBatteryARecovering && !batterySnapshot.isBatteryALow);

    // Battery B
    const pctB = Math.round(batterySnapshot.batteryB);
    this.batBPct.textContent = `${pctB}%`;
    this.batBBar.style.width = `${pctB}%`;
    this.batBWidget.classList.toggle('low-battery', batterySnapshot.isBatteryBLow);
    this.batBWidget.classList.toggle('recovering', batterySnapshot.isBatteryBRecovering && !batterySnapshot.isBatteryBLow);

    // Dash gauge
    const dashProgress = dashSystem.getCooldownProgress();
    this.dashBar.style.width = `${Math.round(dashProgress * 100)}%`;
    if (dashSystem.isDashing()) {
      this.dashStatusText.textContent = 'DASHING';
    } else if (dashSystem.cooldownRemaining > 0) {
      this.dashStatusText.textContent = `${dashSystem.cooldownRemaining.toFixed(1)}s`;
    } else if (!batterySystem.canDash()) {
      this.dashStatusText.textContent = 'LOW BATT';
    } else {
      this.dashStatusText.textContent = 'READY';
    }

    // Objective & Timer
    const activatedCount = level.apertures.filter((a) => a.activated).length;
    this.aperturesEl.textContent = `${activatedCount} / ${level.apertures.length}`;
    this.scoreEl.textContent = `${scoringSystem.getDisplayScore()}`;

    const displaySeconds =
      scoringSystem.timeRemainingSec !== null
        ? scoringSystem.timeRemainingSec
        : scoringSystem.elapsedSec;
    this.timerEl.textContent = this.formatTime(displaySeconds);
    this.timerEl.style.color =
      scoringSystem.timeRemainingSec !== null && scoringSystem.timeRemainingSec <= 20
        ? '#ff5d6c'
        : '#edf6ff';

    // Optical readouts
    if (selectedRig) {
      this.nodeIdEl.textContent = `#${selectedRig.id}`;
      this.azimuthEl.textContent = `${selectedRig.compass.angleDeg.toFixed(1)}°`;
      this.collimatorEl.textContent = `${selectedRig.collimator.angleDeg.toFixed(1)}°`;
      this.beamWidthEl.textContent = `${selectedRig.particleBeam.widthDeg.toFixed(1)}°`;

      const coll = selectedRig.collimator.collimation;
      if (coll.isCollimated) {
        this.rayStatusEl.textContent = 'PARALLEL LOCK';
        this.rayStatusEl.classList.add('collimated');
      } else if (!coll.widthNarrowed) {
        const limit = coll.maxWidthRequired ?? 14;
        this.rayStatusEl.textContent = `NARROW ≤${limit}° [W]`;
        this.rayStatusEl.classList.remove('collimated');
      } else {
        this.rayStatusEl.textContent = 'ALIGN [←/→]';
        this.rayStatusEl.classList.remove('collimated');
      }
    }

    if (this.guidanceEl && guidance) {
      this.guidanceEl.textContent = guidance;
    }
  }
}
