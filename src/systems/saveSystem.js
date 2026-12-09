import { GAME_CONFIG } from '../config.js';
import { TOTAL_LEVELS } from '../levels/levelRegistry.js';

function createDefaultLevelScores() {
  const scores = {};
  for (let i = 1; i <= TOTAL_LEVELS; i++) {
    scores[i] = 0;
  }
  return scores;
}

const DEFAULT_SAVE = {
  unlockedLevel: 1,
  completedLevels: {},
  levelBestScores: createDefaultLevelScores(),
  level1Completed: false,
  level2Completed: false,
  level2Unlocked: false,
  level1Best: 0,
  level2Best: 0,
  bestScore: 0,
  totalScore: 0,
};

/**
 * LocalStorage persistence layer for sequential 10-level unlocks,
 * per-level best scores, and campaign progress.
 */
export class SaveSystem {
  constructor(storage = null) {
    this.key = GAME_CONFIG.storageKey;
    this.storage =
      storage ??
      (typeof window !== 'undefined' && window.localStorage ? window.localStorage : null);
    this.memoryFallback = this.cloneDefault();
  }

  cloneDefault() {
    return {
      ...DEFAULT_SAVE,
      completedLevels: {},
      levelBestScores: createDefaultLevelScores(),
    };
  }

  normalize(parsed = {}) {
    const base = this.cloneDefault();
    const completedLevels = { ...(parsed.completedLevels || {}) };
    if (parsed.level1Completed) completedLevels[1] = true;
    if (parsed.level2Completed) completedLevels[2] = true;

    const levelBestScores = {
      ...base.levelBestScores,
      ...(parsed.levelBestScores || {}),
    };
    if (parsed.level1Best) levelBestScores[1] = Math.max(levelBestScores[1] || 0, parsed.level1Best);
    if (parsed.level2Best) levelBestScores[2] = Math.max(levelBestScores[2] || 0, parsed.level2Best);

    let unlockedLevel = Math.max(1, Number(parsed.unlockedLevel) || 1);
    if (parsed.level2Unlocked) unlockedLevel = Math.max(unlockedLevel, 2);
    for (let i = 1; i < TOTAL_LEVELS; i++) {
      if (completedLevels[i]) {
        unlockedLevel = Math.max(unlockedLevel, i + 1);
      }
    }
    unlockedLevel = Math.min(TOTAL_LEVELS, unlockedLevel);

    const totalScore = Object.values(levelBestScores).reduce((sum, s) => sum + (Number(s) || 0), 0);
    const highestSingle = Math.max(0, ...Object.values(levelBestScores).map((s) => Number(s) || 0));

    return {
      unlockedLevel,
      completedLevels,
      levelBestScores,
      level1Completed: Boolean(completedLevels[1]),
      level2Completed: Boolean(completedLevels[2]),
      level2Unlocked: unlockedLevel >= 2,
      level1Best: levelBestScores[1] || 0,
      level2Best: levelBestScores[2] || 0,
      bestScore: Math.max(Number(parsed.bestScore) || 0, highestSingle),
      totalScore,
    };
  }

  load() {
    if (!this.storage) return this.normalize(this.memoryFallback);
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return this.cloneDefault();
      return this.normalize(JSON.parse(raw));
    } catch {
      return this.cloneDefault();
    }
  }

  save(data) {
    const normalized = this.normalize(data);
    this.memoryFallback = normalized;
    if (!this.storage) return normalized;
    try {
      this.storage.setItem(this.key, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota / privacy mode failures
    }
    return normalized;
  }

  isLevelUnlocked(levelNumber) {
    const progress = this.load();
    return levelNumber >= 1 && levelNumber <= progress.unlockedLevel;
  }

  recordLevelCompletion(levelNumber, score) {
    const current = this.load();
    const rounded = Math.max(0, Math.round(score));
    current.completedLevels[levelNumber] = true;
    current.levelBestScores[levelNumber] = Math.max(
      current.levelBestScores[levelNumber] || 0,
      rounded
    );
    if (levelNumber < TOTAL_LEVELS) {
      current.unlockedLevel = Math.max(current.unlockedLevel, levelNumber + 1);
    }
    current.bestScore = Math.max(current.bestScore, rounded);
    return this.save(current);
  }

  resetProgress() {
    return this.save(this.cloneDefault());
  }
}
