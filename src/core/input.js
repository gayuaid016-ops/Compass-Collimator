import { GAME_CONFIG } from '../config.js';
import { distance } from './geometry.js';

/**
 * Handles keyboard and mouse input mapping onto world coordinates,
 * compass needle dragging, collimator barrel dragging, and node selection.
 */
export class InputController {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.keysDown = new Set();
    this.dragState = null; // { mode: 'needle' | 'collimator', rigId }
    this.pointerWorld = { x: 0, y: 0 };

    this._onKeyDown = (e) => this.handleKeyDown(e);
    this._onKeyUp = (e) => this.handleKeyUp(e);
    this._onPointerDown = (e) => this.handlePointerDown(e);
    this._onPointerMove = (e) => this.handlePointerMove(e);
    this._onPointerUp = () => this.handlePointerUp();

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
  }

  clientToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = GAME_CONFIG.worldWidth / (rect.width || 1);
    const scaleY = GAME_CONFIG.worldHeight / (rect.height || 1);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  handleKeyDown(e) {
    const code = e.code;
    if (
      code === 'Space' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown'
    ) {
      e.preventDefault();
    }

    if (!this.keysDown.has(code)) {
      this.keysDown.add(code);
      if (code === 'ShiftLeft' || code === 'ShiftRight') {
        this.callbacks.onDash?.();
      } else if (code === 'Space') {
        this.callbacks.onTogglePause?.();
      } else if (code === 'KeyR') {
        this.callbacks.onRestart?.();
      } else if (code === 'Escape') {
        this.callbacks.onEscape?.();
      } else if (code === 'Tab') {
        e.preventDefault();
        this.callbacks.onCycleRig?.();
      }
    }
  }

  handleKeyUp(e) {
    this.keysDown.delete(e.code);
  }

  handlePointerDown(e) {
    if (e.button !== 0) return;
    const world = this.clientToWorld(e.clientX, e.clientY);
    this.pointerWorld = world;
    const rigs = this.callbacks.getRigs?.() || [];

    for (const rig of rigs) {
      const distToCenter = distance(world.x, world.y, rig.compass.x, rig.compass.y);
      const lens = rig.collimator.getLensWorldPosition(rig.compass.x, rig.compass.y);
      const distToLens = distance(world.x, world.y, lens.x, lens.y);

      if (distToLens <= 26 || (distToCenter > rig.compass.radius + 2 && distToCenter <= rig.collimator.radius + 22)) {
        this.callbacks.onSelectRig?.(rig.id);
        this.dragState = { mode: 'collimator', rigId: rig.id };
        this.callbacks.onDragCollimator?.(rig.id, world.x, world.y);
        return;
      }

      if (distToCenter <= rig.compass.radius + 2) {
        this.callbacks.onSelectRig?.(rig.id);
        this.dragState = { mode: 'needle', rigId: rig.id };
        this.callbacks.onDragNeedle?.(rig.id, world.x, world.y);
        return;
      }
    }

    this.callbacks.onCanvasClick?.(world.x, world.y);
  }

  handlePointerMove(e) {
    const world = this.clientToWorld(e.clientX, e.clientY);
    this.pointerWorld = world;
    if (!this.dragState) return;

    if (this.dragState.mode === 'needle') {
      this.callbacks.onDragNeedle?.(this.dragState.rigId, world.x, world.y);
    } else if (this.dragState.mode === 'collimator') {
      this.callbacks.onDragCollimator?.(this.dragState.rigId, world.x, world.y);
    }
  }

  handlePointerUp() {
    this.dragState = null;
  }

  getContinuousActions() {
    const needleDir =
      (this.keysDown.has('KeyD') ? 1 : 0) - (this.keysDown.has('KeyA') ? 1 : 0);
    const collimatorDir =
      (this.keysDown.has('ArrowRight') ? 1 : 0) - (this.keysDown.has('ArrowLeft') ? 1 : 0);
    const beamWidthDir =
      (this.keysDown.has('KeyS') ? 1 : 0) - (this.keysDown.has('KeyW') ? 1 : 0);

    return {
      needleDir,
      collimatorDir,
      beamWidthDir,
      isDragging: this.dragState !== null,
    };
  }
}
