import { LEVEL_CATALOG, TOTAL_LEVELS } from '../levels/levelRegistry.js';

/**
 * Main menu, instructions, and 10-sector level select navigation views.
 */
export class MenuUI {
  constructor(container, handlers) {
    this.container = container;
    this.handlers = handlers;
  }

  hide() {
    this.container.classList.add('hidden');
    this.container.innerHTML = '';
  }

  showMainMenu(progress = { bestScore: 0, unlockedLevel: 1, completedLevels: {}, totalScore: 0 }) {
    const unlockedLevel = Math.max(1, progress.unlockedLevel || 1);
    const completedCount = Object.values(progress.completedLevels || {}).filter(Boolean).length;

    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">G0956 · 10-SECTOR NAUTICAL OPTICS PUZZLE</div>
        <h1 class="menu-title">COMPASS COLLIMATOR</h1>
        <p class="menu-subtitle">
          Operate azimuth-needle collimator rigs across 10 cartographer sea charts.
          Narrow particle beams into coherent parallel rays, bounce off brass mirrors,
          avoid basalt reefs &amp; declination storms, and manage your dual-battery gauges.
        </p>
        <div class="stats-row">
          <div class="stat-chip">
            <span>BEST SCORE</span>
            <strong>${progress.bestScore ?? 0}</strong>
          </div>
          <div class="stat-chip">
            <span>UNLOCKED</span>
            <strong>${unlockedLevel} / ${TOTAL_LEVELS}</strong>
          </div>
          <div class="stat-chip">
            <span>COMPLETED</span>
            <strong>${completedCount} / ${TOTAL_LEVELS}</strong>
          </div>
        </div>
        <div class="menu-actions">
          <button id="btn-play-l1" class="btn btn-primary" type="button">Launch Level 1</button>
          ${
            unlockedLevel > 1
              ? `<button id="btn-continue-sector" class="btn btn-gold" type="button">Continue Sector ${unlockedLevel}</button>`
              : ''
          }
          <button id="btn-level-select" class="btn btn-gold" type="button">Level Select (1–10)</button>
          <button id="btn-instructions" class="btn" type="button">Controls &amp; Manual</button>
        </div>
      </div>
    `;

    this.container.querySelector('#btn-play-l1').addEventListener('click', () => {
      this.handlers.onStartLevel(1);
    });
    this.container.querySelector('#btn-continue-sector')?.addEventListener('click', () => {
      this.handlers.onStartLevel(unlockedLevel);
    });
    this.container.querySelector('#btn-level-select').addEventListener('click', () => {
      this.handlers.onOpenLevelSelect();
    });
    this.container.querySelector('#btn-instructions').addEventListener('click', () => {
      this.handlers.onOpenInstructions();
    });
  }

  showInstructions() {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card menu-card-wide">
        <div class="menu-badge">OPERATIONS MANUAL</div>
        <h2 class="menu-title">CONTROLS &amp; OPTICS GUIDE</h2>
        <div class="info-grid">
          <div class="info-box">
            <h3>Keyboard Controls</h3>
            <ul>
              <li><span class="kbd">A</span> / <span class="kbd">D</span> Rotate azimuth needle</li>
              <li><span class="kbd">←</span> / <span class="kbd">→</span> Rotate collimator housing</li>
              <li><span class="kbd">W</span> Narrow particle beam</li>
              <li><span class="kbd">S</span> Widen / adjust beam width</li>
              <li><span class="kbd">SHIFT</span> High-speed dash</li>
              <li><span class="kbd">TAB</span> Switch active compass rig</li>
              <li><span class="kbd">SPACE</span> Pause / Resume</li>
              <li><span class="kbd">R</span> Instant restart · <span class="kbd">ESC</span> Menu</li>
            </ul>
          </div>
          <div class="info-box">
            <h3>Mouse &amp; Node Controls</h3>
            <ul>
              <li><strong>Drag Needle Ring:</strong> Rotate azimuth needle</li>
              <li><strong>Drag Collimator Ring:</strong> Adjust collimator angle</li>
              <li><strong>Click Compass Rig:</strong> Select active node</li>
              <li><strong>Menu Buttons:</strong> Navigate 10 sectors &amp; states</li>
            </ul>
            <h3 style="margin-top: 10px;">Sector Mechanics (1–10)</h3>
            <ul>
              <li><strong>Dual Batteries:</strong> A (Optics) &amp; B (High-speed dash)</li>
              <li><strong>Basalt Reefs:</strong> Block beams &amp; rigs — dash around</li>
              <li><strong>Brass Mirrors:</strong> Reflect parallel rays into apertures</li>
              <li><strong>Capacitor Buoys:</strong> Boost Battery A &amp; B recharge</li>
            </ul>
          </div>
        </div>
        <div class="menu-actions">
          <button id="btn-back-menu" class="btn btn-primary" type="button">Back to Main Menu</button>
          <button id="btn-manual-play" class="btn btn-gold" type="button">Start Level 1</button>
        </div>
      </div>
    `;

    this.container.querySelector('#btn-back-menu').addEventListener('click', () => {
      this.handlers.onBackToMenu();
    });
    this.container.querySelector('#btn-manual-play').addEventListener('click', () => {
      this.handlers.onStartLevel(1);
    });
  }

  showLevelSelect(progress = { unlockedLevel: 1, completedLevels: {}, levelBestScores: {} }) {
    const unlockedLevel = Math.max(1, progress.unlockedLevel || 1);
    const completed = progress.completedLevels || {};
    const bestScores = progress.levelBestScores || {};

    const cardsHtml = LEVEL_CATALOG.map((lvl) => {
      const isUnlocked = lvl.number <= unlockedLevel;
      const isCompleted = Boolean(completed[lvl.number]);
      const best = bestScores[lvl.number] ?? 0;
      const statusText = isCompleted ? 'COMPLETED' : isUnlocked ? 'UNLOCKED' : 'LOCKED';
      const cardClass = `level-card${isCompleted ? ' completed' : ''}${!isUnlocked ? ' locked' : ''}`;
      const btnClass = lvl.number === unlockedLevel ? 'btn btn-primary' : 'btn btn-gold';

      return `
        <article class="${cardClass}" data-level="${lvl.number}">
          <div>
            <div class="level-card-top">
              <span class="level-meta">SECTOR ${String(lvl.number).padStart(2, '0')} · ${lvl.difficulty}</span>
              <span class="level-badge-status">${statusText}</span>
            </div>
            <h3>${lvl.name}</h3>
            <div class="level-meta" style="margin: 3px 0 5px;">${lvl.tag}</div>
            <p>${lvl.summary}</p>
          </div>
          <div class="level-card-top" style="margin-top: 6px;">
            <span class="level-meta">Best: ${best}</span>
            <button
              id="btn-select-l${lvl.number}"
              class="${btnClass}"
              type="button"
              ${isUnlocked ? '' : 'disabled'}
            >
              ${isUnlocked ? `Deploy #${lvl.number}` : 'Locked'}
            </button>
          </div>
        </article>
      `;
    }).join('');

    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card menu-card-wide">
        <div class="menu-badge">CARTOGRAPHER CHARTS · SECTORS 01–10</div>
        <h2 class="menu-title">SELECT EXPEDITION SECTOR</h2>
        <div class="level-cards level-cards-10">
          ${cardsHtml}
        </div>
        <div class="menu-actions">
          <button id="btn-ls-back" class="btn" type="button">Back to Main Menu</button>
        </div>
      </div>
    `;

    for (const lvl of LEVEL_CATALOG) {
      const btn = this.container.querySelector(`#btn-select-l${lvl.number}`);
      if (btn && !btn.disabled) {
        btn.addEventListener('click', () => this.handlers.onStartLevel(lvl.number));
      }
    }

    this.container.querySelector('#btn-ls-back').addEventListener('click', () => {
      this.handlers.onBackToMenu();
    });
  }
}
