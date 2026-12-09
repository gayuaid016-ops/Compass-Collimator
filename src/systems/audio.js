/**
 * Procedural Web Audio API sound synthesizer for Compass Collimator.
 * Requires zero external audio assets and gracefully handles headless/locked contexts.
 */
export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastWarningTime = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, type = 'sine', duration = 0.14, gain = 0.08 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    vol.gain.setValueAtTime(0.001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone({ freq: 620, endFreq: 880, type: 'triangle', duration: 0.07, gain: 0.06 });
  }

  playCollimationLock() {
    this.playTone({ freq: 523.25, endFreq: 783.99, type: 'sine', duration: 0.18, gain: 0.07 });
  }

  playApertureActivated() {
    this.playTone({ freq: 523.25, type: 'triangle', duration: 0.22, gain: 0.09 });
    setTimeout(() => this.playTone({ freq: 659.25, type: 'triangle', duration: 0.24, gain: 0.08 }), 70);
    setTimeout(() => this.playTone({ freq: 783.99, type: 'sine', duration: 0.34, gain: 0.09 }), 140);
  }

  playDash() {
    this.playTone({ freq: 340, endFreq: 960, type: 'sawtooth', duration: 0.2, gain: 0.06 });
  }

  playStormHit() {
    this.playTone({ freq: 150, endFreq: 55, type: 'sawtooth', duration: 0.32, gain: 0.1 });
  }

  playLowBatteryWarning() {
    const now = performance.now();
    if (now - this.lastWarningTime < 1400) return;
    this.lastWarningTime = now;
    this.playTone({ freq: 290, endFreq: 210, type: 'square', duration: 0.14, gain: 0.045 });
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, idx) => {
      setTimeout(() => {
        this.playTone({ freq: note, type: 'triangle', duration: 0.3, gain: 0.09 });
      }, idx * 95);
    });
  }

  playGameOver() {
    [330, 277.18, 220].forEach((note, idx) => {
      setTimeout(() => {
        this.playTone({ freq: note, type: 'sawtooth', duration: 0.28, gain: 0.07 });
      }, idx * 120);
    });
  }
}
