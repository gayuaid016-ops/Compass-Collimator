export const TOTAL_CAMPAIGN_LEVELS = 10;

const levelStates = {};
for (let i = 1; i <= TOTAL_CAMPAIGN_LEVELS; i++) {
  levelStates[`LEVEL_${i}_PLAYING`] = `LEVEL_${i}_PLAYING`;
  levelStates[`LEVEL_${i}_PAUSED`] = `LEVEL_${i}_PAUSED`;
  levelStates[`LEVEL_${i}_COMPLETED`] = `LEVEL_${i}_COMPLETED`;
}

export const GAME_STATES = Object.freeze({
  MAIN_MENU: 'MAIN_MENU',
  INSTRUCTIONS: 'INSTRUCTIONS',
  LEVEL_SELECT: 'LEVEL_SELECT',
  ...levelStates,
  GAME_OVER: 'GAME_OVER',
  FINAL_VICTORY: 'FINAL_VICTORY',
});

export function getPlayingState(levelNumber) {
  return GAME_STATES[`LEVEL_${levelNumber}_PLAYING`];
}

export function getPausedState(levelNumber) {
  return GAME_STATES[`LEVEL_${levelNumber}_PAUSED`];
}

export function getCompletedState(levelNumber) {
  return GAME_STATES[`LEVEL_${levelNumber}_COMPLETED`];
}

const ALL_PLAYING_STATES = Array.from({ length: TOTAL_CAMPAIGN_LEVELS }, (_, idx) =>
  getPlayingState(idx + 1)
);

const VALID_TRANSITIONS = new Map([
  [GAME_STATES.MAIN_MENU, new Set([GAME_STATES.INSTRUCTIONS, GAME_STATES.LEVEL_SELECT, ...ALL_PLAYING_STATES])],
  [GAME_STATES.INSTRUCTIONS, new Set([GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_1_PLAYING])],
  [GAME_STATES.LEVEL_SELECT, new Set([GAME_STATES.MAIN_MENU, ...ALL_PLAYING_STATES])],
  [GAME_STATES.GAME_OVER, new Set([...ALL_PLAYING_STATES, GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_SELECT])],
  [GAME_STATES.FINAL_VICTORY, new Set([GAME_STATES.MAIN_MENU, ...ALL_PLAYING_STATES, GAME_STATES.LEVEL_SELECT])],
]);

for (let i = 1; i <= TOTAL_CAMPAIGN_LEVELS; i++) {
  const playing = getPlayingState(i);
  const paused = getPausedState(i);
  const completed = getCompletedState(i);

  VALID_TRANSITIONS.set(
    playing,
    new Set([paused, completed, GAME_STATES.GAME_OVER, GAME_STATES.MAIN_MENU, playing])
  );
  VALID_TRANSITIONS.set(
    paused,
    new Set([playing, GAME_STATES.MAIN_MENU, completed])
  );

  const completedTargets = [playing, GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_SELECT];
  if (i < TOTAL_CAMPAIGN_LEVELS) {
    completedTargets.push(getPlayingState(i + 1));
  }
  if (i === TOTAL_CAMPAIGN_LEVELS || i === 2) {
    completedTargets.push(GAME_STATES.FINAL_VICTORY);
  }
  VALID_TRANSITIONS.set(completed, new Set(completedTargets));
}

/**
 * Finite state machine managing all Compass Collimator states and transitions across 10 levels.
 */
export class GameStateManager {
  constructor(initialState = GAME_STATES.MAIN_MENU) {
    this.current = initialState;
    this.previous = null;
    this.listeners = new Set();
  }

  canTransition(nextState) {
    const allowed = VALID_TRANSITIONS.get(this.current);
    return Boolean(allowed && allowed.has(nextState));
  }

  transition(nextState, payload = {}) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
      throw new Error(`Unknown game state: ${nextState}`);
    }
    if (!this.canTransition(nextState)) {
      throw new Error(`Invalid state transition: ${this.current} -> ${nextState}`);
    }
    this.previous = this.current;
    this.current = nextState;
    for (const listener of this.listeners) {
      listener(this.current, this.previous, payload);
    }
    return this.current;
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  parseLevelFromState(stateStr) {
    if (typeof stateStr !== 'string') return null;
    const match = /^LEVEL_(\d+)_(PLAYING|PAUSED|COMPLETED)$/.exec(stateStr);
    return match ? { level: Number(match[1]), phase: match[2] } : null;
  }

  isPlaying() {
    return this.parseLevelFromState(this.current)?.phase === 'PLAYING';
  }

  isPaused() {
    return this.parseLevelFromState(this.current)?.phase === 'PAUSED';
  }

  isCompleted() {
    return this.parseLevelFromState(this.current)?.phase === 'COMPLETED';
  }

  getActiveLevelNumber() {
    const curr = this.parseLevelFromState(this.current);
    if (curr) return curr.level;
    const prev = this.parseLevelFromState(this.previous);
    return prev ? prev.level : 1;
  }
}
