import { GAME_CONFIG } from './config.js';
import {
  GAME_STATES,
  GameStateManager,
  getCompletedState,
  getPausedState,
  getPlayingState,
} from './core/gameState.js';
import { InputController } from './core/input.js';
import { updateAperturesWithRayHits } from './core/collision.js';
import { clampRigToChart } from './core/physics.js';
import { createLevel } from './levels/levelRegistry.js';
import { BatterySystem } from './systems/batterySystem.js';
import { DashSystem } from './systems/dashSystem.js';
import { BeamSystem } from './systems/beamSystem.js';
import { ScoringSystem } from './systems/scoringSystem.js';
import { ParticleSystem } from './systems/particles.js';
import { AudioSystem } from './systems/audio.js';
import { SaveSystem } from './systems/saveSystem.js';
import { ChartRenderer } from './ui/chartRenderer.js';
import { HudUI } from './ui/hud.js';
import { MenuUI } from './ui/menu.js';
import { ScreensUI } from './ui/screens.js';

/**
 * Main game controller orchestrating rendering, physics, input, dual-battery
 * energy management, levels, pause/restart, and state transitions.
 */
export class CompassCollimatorGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = GAME_CONFIG.worldWidth;
    this.height = GAME_CONFIG.worldHeight;
    this.dpr = 1;
    this.elapsedTime = 0;
    this.lastFrameTime = 0;
    this.rafId = null;
    this.isRunning = false;

    this.chartRenderer = new ChartRenderer();
    this.batterySystem = new BatterySystem();
    this.dashSystem = new DashSystem();
    this.beamSystem = new BeamSystem();
    this.scoringSystem = new ScoringSystem();
    this.particles = new ParticleSystem();
    this.audio = new AudioSystem();
    this.saveSystem = new SaveSystem();
    this.hud = new HudUI();

    this.activeLevel = null;
    this.selectedRigId = 1;
    this.rigCollimatedPrev = new Map();
    this.hullIntegrity = 100;
    this.warningMessage = null;
    this.warningTimer = 0;
    this.lastRunSummary = {
      level: 1,
      score: 0,
      accuracy: 100,
      timeSec: 0,
      reason: '',
      totalCampaignScore: 0,
    };

    this.state = new GameStateManager(GAME_STATES.MAIN_MENU);
    this.overlayEl = document.getElementById('overlay-layer');
    this.menuUI = this.overlayEl
      ? new MenuUI(this.overlayEl, {
          onStartLevel: (levelNum) => {
            this.audio.playClick();
            this.startLevel(levelNum);
          },
          onOpenLevelSelect: () => {
            this.audio.playClick();
            this.state.transition(GAME_STATES.LEVEL_SELECT);
          },
          onOpenInstructions: () => {
            this.audio.playClick();
            this.state.transition(GAME_STATES.INSTRUCTIONS);
          },
          onBackToMenu: () => {
            this.audio.playClick();
            this.state.transition(GAME_STATES.MAIN_MENU);
          },
        })
      : null;

    this.screensUI = this.overlayEl
      ? new ScreensUI(this.overlayEl, {
          onResume: () => {
            this.audio.playClick();
            this.togglePause();
          },
          onRestart: () => {
            this.audio.playClick();
            this.restartCurrentLevel();
          },
          onMainMenu: () => {
            this.audio.playClick();
            this.returnToMainMenu();
          },
          onNextLevel: (nextLvl) => {
            this.audio.playClick();
            this.startLevel(nextLvl ?? this.state.getActiveLevelNumber() + 1);
          },
          onReplayLevel: (lvl) => {
            this.audio.playClick();
            this.startLevel(lvl);
          },
          onFinalVictory: () => {
            this.audio.playClick();
            this.state.transition(GAME_STATES.FINAL_VICTORY);
          },
          onLevelSelect: () => {
            this.audio.playClick();
            this.state.transition(GAME_STATES.LEVEL_SELECT);
          },
        })
      : null;

    this.input = new InputController(this.canvas, {
      getRigs: () => this.activeLevel?.rigs || [],
      onSelectRig: (rigId) => this.selectRig(rigId),
      onCycleRig: () => this.cycleRig(),
      onDragNeedle: (rigId, wx, wy) => this.handleDragNeedle(rigId, wx, wy),
      onDragCollimator: (rigId, wx, wy) => this.handleDragCollimator(rigId, wx, wy),
      onDash: () => this.handleDashInput(),
      onTogglePause: () => this.togglePause(),
      onRestart: () => this.restartCurrentLevel(),
      onEscape: () => this.returnToMainMenu(),
    });

    this.bindHudButtons();
    this.state.onChange((next) => this.handleStateChange(next));

    this.resize();
    window.addEventListener('resize', () => this.resize());
    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(this.canvas.parentElement);
    }
    this.handleStateChange(this.state.current);
  }

  bindHudButtons() {
    document.getElementById('btn-audio-toggle')?.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      const btn = document.getElementById('btn-audio-toggle');
      if (btn) btn.textContent = muted ? '🔇' : '🔊';
    });
    document.getElementById('btn-pause')?.addEventListener('click', () => {
      this.audio.playClick();
      this.togglePause();
    });
    document.getElementById('btn-restart-hud')?.addEventListener('click', () => {
      this.audio.playClick();
      this.restartCurrentLevel();
    });
  }

  handleStateChange(nextState) {
    const progress = this.saveSystem.load();
    const parsed = this.state.parseLevelFromState(nextState);

    if (nextState === GAME_STATES.MAIN_MENU) {
      this.hud.hide();
      this.menuUI?.showMainMenu(progress);
    } else if (nextState === GAME_STATES.INSTRUCTIONS) {
      this.hud.hide();
      this.menuUI?.showInstructions();
    } else if (nextState === GAME_STATES.LEVEL_SELECT) {
      this.hud.hide();
      this.menuUI?.showLevelSelect(progress);
    } else if (parsed?.phase === 'PLAYING') {
      this.menuUI?.hide();
      this.hud.show();
    } else if (parsed?.phase === 'PAUSED') {
      this.screensUI?.showPause(parsed.level);
    } else if (parsed?.phase === 'COMPLETED') {
      this.screensUI?.showLevelCompleted(parsed.level, this.lastRunSummary);
    } else if (nextState === GAME_STATES.GAME_OVER) {
      this.screensUI?.showGameOver(this.lastRunSummary);
    } else if (nextState === GAME_STATES.FINAL_VICTORY) {
      this.screensUI?.showFinalVictory(this.lastRunSummary, progress);
    }
  }

  loadLevel(levelNumber) {
    this.activeLevel = createLevel(levelNumber);
    this.selectedRigId = this.activeLevel.rigs[0]?.id ?? 1;
    this.selectRig(this.selectedRigId);

    this.batterySystem.reset();
    this.dashSystem.reset();
    this.scoringSystem.reset(this.activeLevel.timeLimitSec);
    this.particles.clear();
    this.rigCollimatedPrev.clear();
    this.hullIntegrity = 100;
    this.setWarning(null);
  }

  startLevel(levelNumber) {
    if (levelNumber === 1) {
      this.lastRunSummary.totalCampaignScore = 0;
    }
    this.loadLevel(levelNumber);
    const targetState = getPlayingState(levelNumber);
    if (this.state.current === targetState) {
      this.handleStateChange(targetState);
    } else {
      this.state.transition(targetState);
    }
  }

  restartCurrentLevel() {
    if (!this.activeLevel && !this.state.isPlaying() && !this.state.isPaused()) return;
    const lvlNum = this.state.getActiveLevelNumber();
    this.loadLevel(lvlNum);
    const playState = getPlayingState(lvlNum);
    if (this.state.current !== playState) {
      this.state.transition(playState);
    } else {
      this.menuUI?.hide();
      this.hud.show();
    }
  }

  togglePause() {
    const lvlNum = this.state.getActiveLevelNumber();
    if (this.state.isPlaying()) {
      this.state.transition(getPausedState(lvlNum));
    } else if (this.state.isPaused()) {
      this.state.transition(getPlayingState(lvlNum));
    }
  }

  returnToMainMenu() {
    if (this.state.current !== GAME_STATES.MAIN_MENU) {
      this.state.transition(GAME_STATES.MAIN_MENU);
    }
  }

  getSelectedRig() {
    if (!this.activeLevel) return null;
    return this.activeLevel.rigs.find((r) => r.id === this.selectedRigId) || this.activeLevel.rigs[0];
  }

  selectRig(rigId) {
    if (!this.activeLevel) return;
    this.selectedRigId = rigId;
    for (const rig of this.activeLevel.rigs) {
      rig.compass.isSelected = rig.id === rigId;
    }
  }

  cycleRig() {
    if (!this.activeLevel || !this.state.isPlaying()) return;
    const rigs = this.activeLevel.rigs;
    if (rigs.length <= 1) return;
    const idx = rigs.findIndex((r) => r.id === this.selectedRigId);
    const nextRig = rigs[(idx + 1) % rigs.length];
    this.selectRig(nextRig.id);
    this.audio.playClick();
  }

  handleDragNeedle(rigId, wx, wy) {
    if (!this.state.isPlaying()) return;
    const rig = this.activeLevel?.rigs.find((r) => r.id === rigId);
    if (!rig) return;
    if (!this.batterySystem.canUsePrimaryControls()) {
      this.setWarning('BATTERY A DEPLETED — RECHARGING', 1.2);
      this.audio.playLowBatteryWarning();
      return;
    }
    rig.compass.pointToward(wx, wy);
    this.batterySystem.consumePrimary(0.016, 0.7);
  }

  handleDragCollimator(rigId, wx, wy) {
    if (!this.state.isPlaying()) return;
    const rig = this.activeLevel?.rigs.find((r) => r.id === rigId);
    if (!rig) return;
    if (!this.batterySystem.canUsePrimaryControls()) {
      this.setWarning('BATTERY A DEPLETED — RECHARGING', 1.2);
      this.audio.playLowBatteryWarning();
      return;
    }
    rig.collimator.pointToward(rig.compass.x, rig.compass.y, wx, wy);
    this.batterySystem.consumePrimary(0.016, 0.7);
  }

  handleDashInput() {
    if (!this.state.isPlaying()) return;
    const rig = this.getSelectedRig();
    const res = this.dashSystem.triggerDash(rig, this.batterySystem);
    if (res.ok) {
      this.audio.playDash();
      this.particles.emitBurst(rig.compass.x, rig.compass.y, {
        count: 16,
        color: GAME_CONFIG.colors.cyan,
        speedMin: 40,
        speedMax: 170,
        life: 0.45,
      });
    } else if (res.reason === 'LOW_BATTERY_B') {
      this.setWarning('LOW BATTERY B — NEED 28% FOR DASH', 1.4);
      this.audio.playLowBatteryWarning();
    } else if (res.reason === 'COOLDOWN') {
      this.setWarning('DASH SYSTEM COOLING DOWN', 0.8);
    }
  }

  setWarning(message, duration = 1.5) {
    this.warningMessage = message;
    this.warningTimer = message ? duration : 0;
    this.hud.setWarning(message);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = dpr;
    const targetW = Math.max(1, Math.round((rect.width || this.width) * dpr));
    const targetH = Math.max(1, Math.round((rect.height || this.height) * dpr));
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastFrameTime = performance.now();
    const tick = (now) => {
      if (!this.isRunning) return;
      const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  update(dt) {
    this.elapsedTime += dt;

    if (this.warningTimer > 0) {
      this.warningTimer = Math.max(0, this.warningTimer - dt);
      if (this.warningTimer === 0) {
        this.setWarning(null);
      }
    }

    if (!this.state.isPlaying() || !this.activeLevel) {
      return;
    }

    const level = this.activeLevel;
    const selectedRig = this.getSelectedRig();
    const actions = this.input.getContinuousActions();
    const drainMult = level.batteryDrainMultiplier || 1;

    // Primary equipment controls powered by Battery A
    const primaryRequested =
      actions.needleDir !== 0 || actions.collimatorDir !== 0 || actions.beamWidthDir !== 0;

    if (primaryRequested) {
      if (this.batterySystem.canUsePrimaryControls()) {
        if (actions.needleDir !== 0) {
          selectedRig.compass.rotate(actions.needleDir, dt);
          this.batterySystem.consumePrimary(dt, 0.9 * drainMult);
        }
        if (actions.collimatorDir !== 0) {
          selectedRig.collimator.rotate(actions.collimatorDir, dt);
          this.batterySystem.consumePrimary(dt, 0.85 * drainMult);
        }
        if (actions.beamWidthDir !== 0) {
          selectedRig.particleBeam.adjustWidth(actions.beamWidthDir, dt);
          this.batterySystem.consumePrimary(dt, 0.65 * drainMult);
        }
      } else {
        this.setWarning('BATTERY A LOCKED — RECHARGING', 1.1);
        this.audio.playLowBatteryWarning();
      }
    }

    if (actions.needleDir === 0) selectedRig.compass.rotate(0, dt);
    if (actions.collimatorDir === 0) selectedRig.collimator.rotate(0, dt);

    // Update dash, buoys, reflectors & batteries
    this.dashSystem.update(dt);

    // Keep rigs clear of solid basalt reefs
    for (const reef of level.reefs || []) {
      for (const rig of level.rigs) {
        if (reef.intersectsRig(rig)) {
          if (this.dashSystem.activeDash?.rig === rig) {
            this.dashSystem.activeDash = null;
          }
          const dx = rig.compass.x - reef.x;
          const dy = rig.compass.y - reef.y;
          const dist = Math.hypot(dx, dy) || 1;
          const pushDist = reef.radius * 0.9 + rig.compass.radius * 0.85 + 3;
          const clamped = clampRigToChart(
            reef.x + (dx / dist) * pushDist,
            reef.y + (dy / dist) * pushDist
          );
          rig.compass.x = clamped.x;
          rig.compass.y = clamped.y;
        }
      }
    }

    let rechargeMultiplier = 1;
    for (const buoy of level.buoys || []) {
      if (buoy.checkRigs(level.rigs)) {
        rechargeMultiplier = Math.max(rechargeMultiplier, buoy.rechargeBoost);
      }
    }
    for (const reflector of level.reflectors || []) {
      reflector.update(dt, this.elapsedTime);
    }

    this.batterySystem.update(dt, {
      isDashing: this.dashSystem.isDashing(),
      rechargeMultiplier,
    });

    if (this.batterySystem.isBatteryALow() && !this.warningMessage) {
      this.setWarning('LOW BATTERY A WARNING', 0.9);
    }

    // Update storms & check rig collisions
    for (const storm of level.storms) {
      storm.update(dt, this.elapsedTime);
      for (const rig of level.rigs) {
        rig.compass.update(dt);
        if (storm.hitCooldown <= 0 && storm.intersectsRig(rig)) {
          storm.hitCooldown = 1.15;
          rig.compass.damageFlash = 0.45;
          this.hullIntegrity = Math.max(0, this.hullIntegrity - 20);
          this.batterySystem.applyStormDrain(18, 22);
          this.scoringSystem.penalizeStormCollision();
          this.audio.playStormHit();
          this.setWarning(`DECLINATION STORM STRIKE! INTEGRITY ${this.hullIntegrity}%`, 1.7);
          this.particles.emitBurst(rig.compass.x, rig.compass.y, {
            count: 24,
            color: GAME_CONFIG.colors.warning,
            speedMax: 220,
          });
        }
      }
    }

    // Update beams & trace parallel rays
    for (const rig of level.rigs) {
      rig.particleBeam.update(dt, rig.compass.x, rig.compass.y, rig.compass.angleDeg);
    }

    const rayOutputs = this.beamSystem.traceAll(level.rigs, level.apertures, level.storms, {
      reefs: level.reefs || [],
      reflectors: level.reflectors || [],
      maxBeamWidthDeg: level.maxBeamWidthDeg ?? null,
    });
    for (const out of rayOutputs) {
      const prev = this.rigCollimatedPrev.get(out.rigId) || false;
      if (out.isCollimated && !prev) {
        this.audio.playCollimationLock();
      }
      this.rigCollimatedPrev.set(out.rigId, out.isCollimated);

      if (out.blockedByStorm && Math.random() < dt * 16) {
        const hitRay = out.rays.find((r) => r.hitStorm);
        if (hitRay) {
          this.particles.emitBurst(hitRay.ex, hitRay.ey, {
            count: 3,
            color: GAME_CONFIG.colors.warning,
            speedMin: 20,
            speedMax: 90,
            life: 0.3,
            size: 2,
          });
        }
      }
    }

    // Update target apertures & score
    const { newlyActivated, misaligned } = updateAperturesWithRayHits(
      dt,
      level.apertures,
      rayOutputs
    );

    const anyValid = level.apertures.some((a) => a.receivingValidBeam);
    const anyCollimated = rayOutputs.some((r) => r.isCollimated);
    this.scoringSystem.recordBeamQuality(anyCollimated, anyValid, dt);

    for (const ap of newlyActivated) {
      this.scoringSystem.rewardApertureActivation(1);
      this.audio.playApertureActivated();
      this.particles.emitBurst(ap.x, ap.y, {
        count: 32,
        color: GAME_CONFIG.colors.turquoise,
        speedMin: 50,
        speedMax: 240,
        life: 0.85,
        size: 3,
      });
    }

    if (misaligned.length > 0) {
      const penalty = this.scoringSystem.penalizeMisalignment();
      if (penalty > 0) {
        const ap = misaligned[0];
        this.particles.emitBurst(ap.x, ap.y, {
          count: 8,
          color: GAME_CONFIG.colors.danger,
          speedMin: 30,
          speedMax: 110,
          life: 0.4,
        });
      }
    }

    this.particles.update(dt);

    // Check timer & win/loss conditions
    const timeExpired = this.scoringSystem.updateTimer(dt);
    const allActivated = level.apertures.every((a) => a.activated);

    if (allActivated) {
      this.completeActiveLevel();
      return;
    }

    if (timeExpired || this.hullIntegrity <= 0) {
      this.triggerGameOver(timeExpired ? 'Declination storm window expired.' : 'Rig hull integrity failed.');
      return;
    }

    this.hud.update({
      level,
      selectedRig,
      batterySnapshot: this.batterySystem.getSnapshot(),
      dashSystem: this.dashSystem,
      batterySystem: this.batterySystem,
      scoringSystem: this.scoringSystem,
      guidance: level.getGuidance(selectedRig, level.apertures),
    });
  }

  completeActiveLevel() {
    const levelNum = this.activeLevel.number;
    this.scoringSystem.finalizeLevelBonus();
    const finalScore = this.scoringSystem.getDisplayScore();
    this.saveSystem.recordLevelCompletion(levelNum, finalScore);
    this.lastRunSummary = {
      level: levelNum,
      score: finalScore,
      accuracy: this.scoringSystem.getAccuracyPercent(),
      timeSec: Math.round(this.scoringSystem.elapsedSec),
      reason: '',
      totalCampaignScore: (this.lastRunSummary.totalCampaignScore || 0) + finalScore,
    };
    this.audio.playVictory();
    this.hud.hide();
    this.state.transition(getCompletedState(levelNum));
  }

  triggerGameOver(reason) {
    this.lastRunSummary = {
      level: this.activeLevel?.number ?? 1,
      score: this.scoringSystem.getDisplayScore(),
      accuracy: this.scoringSystem.getAccuracyPercent(),
      timeSec: Math.round(this.scoringSystem.elapsedSec),
      reason,
      totalCampaignScore: this.lastRunSummary.totalCampaignScore || 0,
    };
    this.audio.playGameOver();
    this.hud.hide();
    this.state.transition(GAME_STATES.GAME_OVER);
  }

  render() {
    const { ctx } = this;
    const scaleX = this.canvas.width / this.width;
    const scaleY = this.canvas.height / this.height;

    ctx.save();
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    const stormIntensity = this.state.getActiveLevelNumber() >= 2 ? 1 : 0;
    this.chartRenderer.render(ctx, this.elapsedTime, stormIntensity);

    if (this.state.current === GAME_STATES.MAIN_MENU) {
      this.renderMenuBackdropPreview(ctx);
    } else if (this.activeLevel) {
      const selectedRig = this.getSelectedRig();

      for (const buoy of this.activeLevel.buoys || []) {
        buoy.render(ctx, this.elapsedTime);
      }

      this.dashSystem.render(ctx, selectedRig, this.batterySystem);
      this.beamSystem.render(ctx, this.elapsedTime);

      for (const reef of this.activeLevel.reefs || []) {
        reef.render(ctx);
      }

      for (const reflector of this.activeLevel.reflectors || []) {
        reflector.render(ctx);
      }

      for (const rig of this.activeLevel.rigs) {
        rig.particleBeam.renderEmitterCone(
          ctx,
          rig.compass.x,
          rig.compass.y,
          rig.compass.angleDeg,
          rig.collimator.radius,
          rig.collimator.collimation.isCollimated
        );
        rig.collimator.render(
          ctx,
          rig.compass.x,
          rig.compass.y,
          rig.particleBeam.widthDeg,
          rig.id === this.selectedRigId,
          this.elapsedTime
        );
        rig.compass.render(ctx, this.elapsedTime);
      }

      for (const ap of this.activeLevel.apertures) {
        ap.render(ctx, this.elapsedTime);
      }

      for (const storm of this.activeLevel.storms) {
        storm.render(ctx, this.elapsedTime);
      }

      this.particles.render(ctx);

      // Rig hull integrity gauge drawn cleanly on chart corner for storm sectors
      if (this.activeLevel.storms.length > 0) {
        this.renderHullBar(ctx);
      }
    }

    ctx.restore();
  }

  renderHullBar(ctx) {
    const x = 72;
    const y = 602;
    const w = 170;
    ctx.save();
    ctx.fillStyle = 'rgba(5, 18, 35, 0.8)';
    ctx.strokeStyle = 'rgba(232, 185, 76, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 24, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#98b8d6';
    ctx.font = '700 10px Consolas, monospace';
    ctx.fillText(`RIG HULL ${this.hullIntegrity}%`, x + 8, y + 15);

    const barX = x + 98;
    const barW = 62;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(barX, y + 8, barW, 8);
    ctx.fillStyle = this.hullIntegrity <= 40 ? '#ff5d6c' : '#1dd3b0';
    ctx.fillRect(barX, y + 8, (barW * this.hullIntegrity) / 100, 8);
    ctx.restore();
  }

  renderMenuBackdropPreview(ctx) {
    const cx = 215;
    const cy = 360;
    const angle = Math.sin(this.elapsedTime * 0.45) * 0.38;

    ctx.save();
    ctx.globalAlpha = 0.38;
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.strokeStyle = GAME_CONFIG.colors.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = GAME_CONFIG.colors.cyan;
    ctx.lineWidth = 2.5;
    for (const off of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(56, off);
      ctx.lineTo(920, off);
      ctx.stroke();
    }
    ctx.restore();
  }
}
