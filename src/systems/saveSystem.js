import { GAME_CONFIG } from '../config.js';

const DEFAULT_SAVE = {
  level1Completed: false,
  level2Completed: false,
  level2Unlocked: false,
  level1Best: 0,
  level2Best: 0,
  bestScore: 0,
};

/**
 * LocalStorage persistence layer for level unlocks, best scores, and campaign progress.
 */
export class SaveSystem {
  constructor(storage = null) {
    this.key = GAME_CONFIG.storageKey;
    this.storage =
      storage ??
      (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);
    this.memoryFallback = { ...DEFAULT_SAVE };
  }

  load() {
    if (!this.storage) return { ...this.memoryFallback };
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return { ...DEFAULT_SAVE };
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_SAVE, ...parsed };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }

  save(data) {
    const merged = { ...DEFAULT_SAVE, ...data };
    this.memoryFallback = merged;
    if (!this.storage) return merged;
    try {
      this.storage.setItem(this.key, JSON.stringify(merged));
    } catch {
      // Ignore storage quota / privacy mode failures
    }
    return merged;
  }

  recordLevelCompletion(levelNumber, score) {
    const current = this.load();
    if (levelNumber === 1) {
      current.level1Completed = true;
      current.level2Unlocked = true;
      current.level1Best = Math.max(current.level1Best, Math.round(score));
    } else if (levelNumber === 2) {
      current.level2Completed = true;
      current.level2Unlocked = true;
      current.level2Best = Math.max(current.level2Best, Math.round(score));
    }
    current.bestScore = Math.max(
      current.bestScore,
      current.level1Best,
      current.level2Best,
      Math.round(score)
    );
    return this.save(current);
  }

  resetProgress() {
    return this.save({ ...DEFAULT_SAVE });
  }
}
