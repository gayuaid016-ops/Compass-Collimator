import { TOTAL_LEVELS } from '../levels/levelRegistry.js';

/**
 * Dedicated screen overlays for Pause, Level Completed (1-10),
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
    const padded = String(levelNum).padStart(2, '0');
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">SECTOR ${padded} PAUSED</div>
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

  showLevelCompleted(levelNum, summary) {
    const padded = String(levelNum).padStart(2, '0');
    const isFinalLevel = levelNum >= TOTAL_LEVELS;
    const nextBtnId = levelNum === 1 ? 'btn-next-level2' : 'btn-next-level';

    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">SECTOR ${padded} CALIBRATED</div>
        <h2 class="menu-title">LEVEL ${levelNum} COMPLETED</h2>
        <p class="menu-subtitle">
          ${
            isFinalLevel
              ? 'All six master convergence apertures aligned through the storm meridian!'
              : `Sector ${padded} harmonized. Sector ${String(levelNum + 1).padStart(2, '0')} is now unlocked!`
          }
        </p>
        <div class="stats-row">
          <div class="stat-chip"><span>LEVEL SCORE</span><strong>${summary.score}</strong></div>
          <div class="stat-chip"><span>ACCURACY</span><strong>${summary.accuracy}%</strong></div>
          <div class="stat-chip"><span>TIME</span><strong>${summary.timeSec}s</strong></div>
        </div>
        <div class="menu-actions">
          ${
            isFinalLevel
              ? '<button id="btn-final-victory" class="btn btn-primary" type="button">View Final Victory</button>'
              : `<button id="${nextBtnId}" class="btn btn-primary" type="button">Proceed to Level ${levelNum + 1}</button>`
          }
          <button id="btn-replay-level" class="btn btn-gold" type="button">Replay Level ${levelNum}</button>
          <button id="btn-completed-select" class="btn" type="button">Level Select</button>
          <button id="btn-completed-menu" class="btn" type="button">Main Menu</button>
        </div>
      </div>
    `;

    if (isFinalLevel) {
      this.container.querySelector('#btn-final-victory')?.addEventListener('click', () => {
        this.handlers.onFinalVictory();
      });
    } else {
      this.container.querySelector(`#${nextBtnId}`)?.addEventListener('click', () => {
        this.handlers.onNextLevel(levelNum + 1);
      });
    }
    this.container.querySelector('#btn-replay-level')?.addEventListener('click', () => {
      this.handlers.onReplayLevel(levelNum);
    });
    this.container.querySelector('#btn-completed-select')?.addEventListener('click', () => {
      this.handlers.onLevelSelect();
    });
    this.container.querySelector('#btn-completed-menu')?.addEventListener('click', () => {
      this.handlers.onMainMenu();
    });
  }

  showLevel1Completed(summary) {
    this.showLevelCompleted(1, summary);
  }

  showLevel2Completed(summary) {
    this.showLevelCompleted(2, summary);
  }

  showGameOver(summary) {
    const padded = String(summary.level).padStart(2, '0');
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">SIGNAL LOST</div>
        <h2 class="menu-title">EXPEDITION FAILED</h2>
        <p class="menu-subtitle">${summary.reason || 'Declination interference disrupted optical alignment.'}</p>
        <div class="stats-row">
          <div class="stat-chip"><span>SECTOR</span><strong>${padded}</strong></div>
          <div class="stat-chip"><span>SCORE</span><strong>${summary.score}</strong></div>
          <div class="stat-chip"><span>ACCURACY</span><strong>${summary.accuracy}%</strong></div>
        </div>
        <div class="menu-actions">
          <button id="btn-retry-level" class="btn btn-danger" type="button">Retry Sector ${padded}</button>
          <button id="btn-go-select" class="btn btn-gold" type="button">Level Select</button>
          <button id="btn-go-menu" class="btn" type="button">Main Menu</button>
        </div>
      </div>
    `;
    this.container.querySelector('#btn-retry-level').addEventListener('click', () => {
      this.handlers.onReplayLevel(summary.level);
    });
    this.container.querySelector('#btn-go-select').addEventListener('click', () => {
      this.handlers.onLevelSelect();
    });
    this.container.querySelector('#btn-go-menu').addEventListener('click', () => {
      this.handlers.onMainMenu();
    });
  }

  showFinalVictory(summary, progress) {
    const totalScore = progress.totalScore || summary.totalCampaignScore || summary.score;
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">G0956 · ALL ${TOTAL_LEVELS} SECTORS MASTERED</div>
        <h2 class="menu-title">FINAL VICTORY</h2>
        <p class="menu-subtitle">
          Congratulations, Chief Cartographer! Every sea chart across all 10 sectors of
          Compass Collimator is calibrated and harmonized.
        </p>
        <div class="stats-row">
          <div class="stat-chip"><span>CAMPAIGN TOTAL</span><strong>${totalScore}</strong></div>
          <div class="stat-chip"><span>BEST LEVEL RECORD</span><strong>${progress.bestScore ?? summary.score}</strong></div>
          <div class="stat-chip"><span>FINAL ACCURACY</span><strong>${summary.accuracy}%</strong></div>
        </div>
        <div class="menu-actions">
          <button id="btn-play-again" class="btn btn-primary" type="button">Play Again from Sector 1</button>
          <button id="btn-victory-select" class="btn btn-gold" type="button">Level Select</button>
          <button id="btn-victory-menu" class="btn" type="button">Main Menu</button>
        </div>
      </div>
    `;
    this.container.querySelector('#btn-play-again').addEventListener('click', () => {
      this.handlers.onReplayLevel(1);
    });
    this.container.querySelector('#btn-victory-select').addEventListener('click', () => {
      this.handlers.onLevelSelect();
    });
    this.container.querySelector('#btn-victory-menu').addEventListener('click', () => {
      this.handlers.onMainMenu();
    });
  }
}
