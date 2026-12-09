/**
 * Dedicated screen overlays for Pause, Level 1 Completed, Level 2 Completed,
 * Game Over, and Final Victory.
 */
export class ScreensUI {
  constructor(container, handlers) {
    this.container = container;
    this.handlers = handlers;
  }

  hide() {
    this.container.classList.add('hidden');
    this.container.innerHTML = '';
  }

  showPause(levelNum) {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">SECTOR 0${levelNum} PAUSED</div>
        <h2 class="menu-title">INSTRUMENTS ON STANDBY</h2>
        <p class="menu-subtitle">Press [SPACE] to resume calibration or [R] for an instant restart.</p>
        <div class="menu-actions">
          <button id="btn-resume" class="btn btn-primary" type="button">Resume</button>
          <button id="btn-pause-restart" class="btn btn-gold" type="button">Restart Level</button>
          <button id="btn-pause-menu" class="btn" type="button">Main Menu</button>
        </div>
      </div>
    `;
    this.container.querySelector('#btn-resume').addEventListener('click', () => this.handlers.onResume());
    this.container.querySelector('#btn-pause-restart').addEventListener('click', () => this.handlers.onRestart());
    this.container.querySelector('#btn-pause-menu').addEventListener('click', () => this.handlers.onMainMenu());
  }

  showLevel1Completed(summary) {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">SECTOR 01 CALIBRATED</div>
        <h2 class="menu-title">LEVEL 1 COMPLETED</h2>
        <p class="menu-subtitle">
          Calm Cartographer Sea apertures locked in parallel harmony. Sector 2 is now unlocked!
        </p>
        <div class="stats-row">
          <div class="stat-chip"><span>SCORE</span><strong>${summary.score}</strong></div>
          <div class="stat-chip"><span>ACCURACY</span><strong>${summary.accuracy}%</strong></div>
          <div class="stat-chip"><span>TIME</span><strong>${summary.timeSec}s</strong></div>
        </div>
        <div class="menu-actions">
          <button id="btn-next-level2" class="btn btn-primary" type="button">Proceed to Level 2</button>
          <button id="btn-replay-l1" class="btn btn-gold" type="button">Replay Level 1</button>
          <button id="btn-l1-menu" class="btn" type="button">Main Menu</button>
        </div>
      </div>
    `;
    this.container.querySelector('#btn-next-level2').addEventListener('click', () => this.handlers.onNextLevel());
    this.container.querySelector('#btn-replay-l1').addEventListener('click', () => this.handlers.onReplayLevel(1));
    this.container.querySelector('#btn-l1-menu').addEventListener('click', () => this.handlers.onMainMenu());
  }

  showLevel2Completed(summary) {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">SECTOR 02 CLEARED</div>
        <h2 class="menu-title">LEVEL 2 COMPLETED</h2>
        <p class="menu-subtitle">
          All four optical apertures aligned through shifting declination storms!
        </p>
        <div class="stats-row">
          <div class="stat-chip"><span>LEVEL SCORE</span><strong>${summary.score}</strong></div>
          <div class="stat-chip"><span>ACCURACY</span><strong>${summary.accuracy}%</strong></div>
          <div class="stat-chip"><span>TIME</span><strong>${summary.timeSec}s</strong></div>
        </div>
        <div class="menu-actions">
          <button id="btn-final-victory" class="btn btn-primary" type="button">View Final Victory</button>
          <button id="btn-replay-l2" class="btn btn-gold" type="button">Replay Level 2</button>
          <button id="btn-l2-menu" class="btn" type="button">Main Menu</button>
        </div>
      </div>
    `;
    this.container.querySelector('#btn-final-victory').addEventListener('click', () => this.handlers.onFinalVictory());
    this.container.querySelector('#btn-replay-l2').addEventListener('click', () => this.handlers.onReplayLevel(2));
    this.container.querySelector('#btn-l2-menu').addEventListener('click', () => this.handlers.onMainMenu());
  }

  showGameOver(summary) {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">SIGNAL LOST</div>
        <h2 class="menu-title">EXPEDITION FAILED</h2>
        <p class="menu-subtitle">${summary.reason || 'Declination interference disrupted optical alignment.'}</p>
        <div class="stats-row">
          <div class="stat-chip"><span>SECTOR</span><strong>0${summary.level}</strong></div>
          <div class="stat-chip"><span>SCORE</span><strong>${summary.score}</strong></div>
          <div class="stat-chip"><span>ACCURACY</span><strong>${summary.accuracy}%</strong></div>
        </div>
        <div class="menu-actions">
          <button id="btn-retry-level" class="btn btn-danger" type="button">Retry Sector 0${summary.level}</button>
          <button id="btn-go-menu" class="btn" type="button">Main Menu</button>
        </div>
      </div>
    `;
    this.container.querySelector('#btn-retry-level').addEventListener('click', () => this.handlers.onReplayLevel(summary.level));
    this.container.querySelector('#btn-go-menu').addEventListener('click', () => this.handlers.onMainMenu());
  }

  showFinalVictory(summary, progress) {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">G0956 · EXPEDITION MASTERED</div>
        <h2 class="menu-title">FINAL VICTORY</h2>
        <p class="menu-subtitle">
          Congratulations, Chief Cartographer! Both sectors of the Compass Collimator sea chart
          are fully calibrated and harmonized.
        </p>
        <div class="stats-row">
          <div class="stat-chip"><span>CAMPAIGN SCORE</span><strong>${summary.totalCampaignScore || summary.score}</strong></div>
          <div class="stat-chip"><span>BEST RECORD</span><strong>${progress.bestScore ?? summary.score}</strong></div>
          <div class="stat-chip"><span>ACCURACY</span><strong>${summary.accuracy}%</strong></div>
        </div>
        <div class="menu-actions">
          <button id="btn-play-again" class="btn btn-primary" type="button">Play Again from Sector 1</button>
          <button id="btn-victory-select" class="btn btn-gold" type="button">Level Select</button>
          <button id="btn-victory-menu" class="btn" type="button">Main Menu</button>
        </div>
      </div>
    `;
    this.container.querySelector('#btn-play-again').addEventListener('click', () => this.handlers.onReplayLevel(1));
    this.container.querySelector('#btn-victory-select').addEventListener('click', () => this.handlers.onLevelSelect());
    this.container.querySelector('#btn-victory-menu').addEventListener('click', () => this.handlers.onMainMenu());
  }
}
