import { GAME_CONFIG } from './config.js';

/**
 * Core Canvas rendering engine and frame loop controller for G0956: Compass Collimator.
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

    this.resize();
    window.addEventListener('resize', () => this.resize());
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
  }

  render() {
    const { ctx } = this;
    const scaleX = this.canvas.width / this.width;
    const scaleY = this.canvas.height / this.height;

    ctx.save();
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, GAME_CONFIG.colors.abyss);
    grad.addColorStop(0.55, GAME_CONFIG.colors.oceanDeep);
    grad.addColorStop(1, GAME_CONFIG.colors.oceanMid);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.restore();
  }
}
