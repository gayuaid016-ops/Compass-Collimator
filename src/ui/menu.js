/**
 * Main menu, instructions, and level select navigation views.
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

  showMainMenu(progress = { bestScore: 0, level2Unlocked: false }) {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">G0956 · NAUTICAL OPTICS PUZZLE</div>
        <h1 class="menu-title">COMPASS COLLIMATOR</h1>
        <p class="menu-subtitle">
          Operate azimuth-needle collimator rigs across cartographer sea charts.
          Narrow diverging particle beams into coherent parallel rays, lock target apertures,
          and manage your dual-battery gauges before shifting declination storms sever the route.
        </p>
        <div class="stats-row">
          <div class="stat-chip">
            <span>BEST SCORE</span>
            <strong>${progress.bestScore ?? 0}</strong>
          </div>
          <div class="stat-chip">
            <span>SECTOR 2</span>
            <strong>${progress.level2Unlocked ? 'UNLOCKED' : 'LOCKED'}</strong>
          </div>
        </div>
        <div class="menu-actions">
          <button id="btn-play-l1" class="btn btn-primary" type="button">Launch Level 1</button>
          <button id="btn-level-select" class="btn btn-gold" type="button">Level Select</button>
          <button id="btn-instructions" class="btn" type="button">Controls &amp; Manual</button>
        </div>
      </div>
    `;

    this.container.querySelector('#btn-play-l1').addEventListener('click', () => {
      this.handlers.onStartLevel(1);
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
      <div class="menu-card">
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
              <li><span class="kbd">SPACE</span> Pause / Resume</li>
              <li><span class="kbd">R</span> Instant restart level</li>
              <li><span class="kbd">ESC</span> Return to main menu</li>
            </ul>
          </div>
          <div class="info-box">
            <h3>Mouse &amp; Node Controls</h3>
            <ul>
              <li><strong>Drag Needle Ring:</strong> Rotate azimuth needle</li>
              <li><strong>Drag Collimator Ring:</strong> Adjust collimator angle</li>
              <li><strong>Click Compass Rig:</strong> Select active node</li>
              <li><strong>Menu Buttons:</strong> Navigate charts &amp; states</li>
            </ul>
            <h3 style="margin-top: 10px;">Dual-Battery System</h3>
            <ul>
              <li><strong>Battery A:</strong> Powers azimuth, collimator &amp; beam focus</li>
              <li><strong>Battery B:</strong> Powers high-speed dashes (with cooldown)</li>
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

  showLevelSelect(progress = { level1Completed: false, level2Unlocked: false, level1Best: 0, level2Best: 0 }) {
    this.container.classList.remove('hidden');
    this.container.innerHTML = `
      <div class="menu-card">
        <div class="menu-badge">CARTOGRAPHER CHARTS</div>
        <h2 class="menu-title">SELECT EXPEDITION SECTOR</h2>
        <div class="level-cards">
          <article class="level-card">
            <div>
              <div class="level-meta">SECTOR 01 · GUIDED TRAINING</div>
              <h3>Calm Cartographer Sea</h3>
              <p>
                Master azimuth needle bearing, collimator alignment, and beam narrowing
                across tranquil waters to charge 2 target apertures.
              </p>
            </div>
            <div class="level-meta">Best Score: ${progress.level1Best ?? 0}</div>
            <button id="btn-select-l1" class="btn btn-primary" type="button">Deploy Sector 1</button>
          </article>

          <article class="level-card">
            <div>
              <div class="level-meta">SECTOR 02 · DECLINATION STORMS</div>
              <h3>Shifting Declination Storms</h3>
              <p>
                Coordinate 3 mobile compass-collimator rigs, dash around moving magnetic storms,
                and align parallel rays into 4 apertures before time expires.
              </p>
            </div>
            <div class="level-meta">Best Score: ${progress.level2Best ?? 0}</div>
            <button id="btn-select-l2" class="btn btn-gold" type="button">Deploy Sector 2</button>
          </article>
        </div>
        <div class="menu-actions">
          <button id="btn-ls-back" class="btn" type="button">Back to Main Menu</button>
        </div>
      </div>
    `;

    this.container.querySelector('#btn-select-l1').addEventListener('click', () => {
      this.handlers.onStartLevel(1);
    });
    this.container.querySelector('#btn-select-l2').addEventListener('click', () => {
      this.handlers.onStartLevel(2);
    });
    this.container.querySelector('#btn-ls-back').addEventListener('click', () => {
      this.handlers.onBackToMenu();
    });
  }
}
