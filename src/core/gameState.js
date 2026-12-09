export const GAME_STATES = Object.freeze({
  MAIN_MENU: 'MAIN_MENU',
  INSTRUCTIONS: 'INSTRUCTIONS',
  LEVEL_SELECT: 'LEVEL_SELECT',
  LEVEL_1_PLAYING: 'LEVEL_1_PLAYING',
  LEVEL_1_PAUSED: 'LEVEL_1_PAUSED',
  LEVEL_1_COMPLETED: 'LEVEL_1_COMPLETED',
  LEVEL_2_PLAYING: 'LEVEL_2_PLAYING',
  LEVEL_2_PAUSED: 'LEVEL_2_PAUSED',
  LEVEL_2_COMPLETED: 'LEVEL_2_COMPLETED',
  GAME_OVER: 'GAME_OVER',
  FINAL_VICTORY: 'FINAL_VICTORY',
});

const VALID_TRANSITIONS = new Map([
  [GAME_STATES.MAIN_MENU, new Set([GAME_STATES.INSTRUCTIONS, GAME_STATES.LEVEL_SELECT, GAME_STATES.LEVEL_1_PLAYING, GAME_STATES.LEVEL_2_PLAYING])],
  [GAME_STATES.INSTRUCTIONS, new Set([GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_1_PLAYING])],
  [GAME_STATES.LEVEL_SELECT, new Set([GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_1_PLAYING, GAME_STATES.LEVEL_2_PLAYING])],
  [GAME_STATES.LEVEL_1_PLAYING, new Set([GAME_STATES.LEVEL_1_PAUSED, GAME_STATES.LEVEL_1_COMPLETED, GAME_STATES.GAME_OVER, GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_1_PLAYING])],
  [GAME_STATES.LEVEL_1_PAUSED, new Set([GAME_STATES.LEVEL_1_PLAYING, GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_1_COMPLETED])],
  [GAME_STATES.LEVEL_1_COMPLETED, new Set([GAME_STATES.LEVEL_2_PLAYING, GAME_STATES.LEVEL_1_PLAYING, GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_SELECT])],
  [GAME_STATES.LEVEL_2_PLAYING, new Set([GAME_STATES.LEVEL_2_PAUSED, GAME_STATES.LEVEL_2_COMPLETED, GAME_STATES.GAME_OVER, GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_2_PLAYING])],
  [GAME_STATES.LEVEL_2_PAUSED, new Set([GAME_STATES.LEVEL_2_PLAYING, GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_2_COMPLETED])],
  [GAME_STATES.LEVEL_2_COMPLETED, new Set([GAME_STATES.FINAL_VICTORY, GAME_STATES.LEVEL_2_PLAYING, GAME_STATES.MAIN_MENU])],
  [GAME_STATES.GAME_OVER, new Set([GAME_STATES.LEVEL_1_PLAYING, GAME_STATES.LEVEL_2_PLAYING, GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_SELECT])],
  [GAME_STATES.FINAL_VICTORY, new Set([GAME_STATES.MAIN_MENU, GAME_STATES.LEVEL_1_PLAYING, GAME_STATES.LEVEL_2_PLAYING, GAME_STATES.LEVEL_SELECT])],
]);

/**
 * Finite state machine managing all 11 Compass Collimator states and transitions.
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

  isPlaying() {
    return (
      this.current === GAME_STATES.LEVEL_1_PLAYING ||
      this.current === GAME_STATES.LEVEL_2_PLAYING
    );
  }

  isPaused() {
    return (
      this.current === GAME_STATES.LEVEL_1_PAUSED ||
      this.current === GAME_STATES.LEVEL_2_PAUSED
    );
  }

  getActiveLevelNumber() {
    if (
      this.current === GAME_STATES.LEVEL_1_PLAYING ||
      this.current === GAME_STATES.LEVEL_1_PAUSED ||
      this.current === GAME_STATES.LEVEL_1_COMPLETED
    ) {
      return 1;
    }
    if (
      this.current === GAME_STATES.LEVEL_2_PLAYING ||
      this.current === GAME_STATES.LEVEL_2_PAUSED ||
      this.current === GAME_STATES.LEVEL_2_COMPLETED
    ) {
      return 2;
    }
    return this.previous === GAME_STATES.LEVEL_2_PLAYING ? 2 : 1;
  }
}
