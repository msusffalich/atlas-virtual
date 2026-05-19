// game.js — Main game controller for Atlas Virtual

class Game {
  constructor() {
    this.grid = null;
    this.levelConfig = null;
    this.state = 'idle'; // idle, running, animating, paused, won, lost
    this.score = 0;
    this.movesLeft = 0;
    this.totalMoves = 0;
    this.moveCount = 0;
    this.obstaclesCleared = 0;
    this.selectedCell = null;
    this.cellEls = [];
    this.pieceEls = [];
    this.timerInterval = null;
    this.timeLeft = 0;
    this.hintTimeout = null;
    this.hintCells = null;
    this.cascadeDepth = 0;
    this.cursor = { x: 0, y: 0 };
    this._keyHandler = null;
    this._gamepadActive = false;
    this._gamepadRaf = null;
    this._clickHandler = null;
    this._touchStart = null;
    this._touchEnd = null;
  }

  start(levelId) {
    const cfg = LEVELS[levelId - 1];
    if (!cfg) return;
    this.levelConfig = cfg;
    this.grid = new Grid(cfg);
    this.score = 0;
    this.movesLeft = cfg.moves;
    this.totalMoves = cfg.moves;
    this.moveCount = 0;
    this.obstaclesCleared = 0;
    this.selectedCell = null;
    this.state = 'running';
    this.timeLeft = cfg.timeLimit || 0;
    this.initialObstacleCount = this.grid.countObstacles();
    this.cursor = { x: 0, y: 0 };
    this._initCursor();

    this.buildDOMGrid();
    this.setupInput();
    this.updateHUD();
    this.updateTargetsBar();

    if (cfg.timeLimit > 0) this.startTimer();

    AudioEngine.startMusic(cfg.region, levelId);

    // Countdown then start
    this.state = 'animating';
    this.showCountdown(() => {
      this.state = 'running';
      this.scheduleHint();
    });
  }

  showCountdown(cb) {
    const msg = document.getElementById('center-message');
    if (!msg) { cb(); return; }
    const steps = ['3', '2', '1', t('go')];
    let i = 0;
    msg.classList.remove('hidden');
    const next = () => {
      if (i >= steps.length) {
        msg.textContent = '';
        msg.classList.add('hidden');
        msg.style.cssText = '';
        cb();
        return;
      }
      msg.textContent = steps[i];
      msg.style.cssText = 'opacity:1; transform:scale(1.4); color:#c9a84c; text-shadow:0 0 20px #c9a84c, 0 0 40px #c9a84c;';
      setTimeout(() => {
        msg.style.opacity = '0';
        msg.style.transform = 'scale(0.8)';
        setTimeout(() => { i++; next(); }, 200);
      }, 600);
    };
    next();
  }

  buildDOMGrid() {
    const gridDiv = document.getElementById('game-grid');
    gridDiv.innerHTML = '';
    const size = this.grid.size;
    const preferred = GRID_SIZES[size] || 66;
    const maxByWidth  = Math.floor((window.innerWidth  - 28 - (size - 1) * 3) / size);
    const maxByHeight = Math.floor((window.innerHeight - 130 - (size - 1) * 3) / size);
    const cellPx = Math.min(preferred, maxByWidth, maxByHeight);

    gridDiv.style.gridTemplateColumns = `repeat(${size}, ${cellPx}px)`;
    gridDiv.style.gridTemplateRows = `repeat(${size}, ${cellPx}px)`;

    this.cellEls = [];
    this.pieceEls = [];

    const fragment = document.createDocumentFragment();

    for (let r = 0; r < size; r++) {
      this.cellEls[r] = [];
      this.pieceEls[r] = [];
      for (let c = 0; c < size; c++) {
        const cell = this.grid.cells[r][c];
        const cellEl = document.createElement('div');
        cellEl.className = 'grid-cell';
        cellEl.dataset.x = c;
        cellEl.dataset.y = r;
        cellEl.style.width = cellPx + 'px';
        cellEl.style.height = cellPx + 'px';

        if (cell.wall) {
          cellEl.classList.add('wall');
        } else if (cell.obstacle) {
          this._renderObstacle(cellEl, cell);
        } else if (cell.type >= 0) {
          const pieceEl = this.createPieceEl(cell.type, cell.special);
          cellEl.appendChild(pieceEl);
          this.pieceEls[r][c] = pieceEl;
        }

        fragment.appendChild(cellEl);
        this.cellEls[r][c] = cellEl;
      }
    }

    gridDiv.appendChild(fragment);
    this.updateCursorVisual();

    let effectsLayer = document.getElementById('effects-layer');
    if (!effectsLayer) {
      effectsLayer = document.createElement('div');
      effectsLayer.id = 'effects-layer';
      effectsLayer.style.cssText = 'position:absolute; inset:0; pointer-events:none; z-index:50; overflow:visible;';
      gridDiv.style.position = 'relative';
      gridDiv.appendChild(effectsLayer);
    } else {
      effectsLayer.innerHTML = '';
    }
    Effects.init(gridDiv, effectsLayer);
  }

  _renderObstacle(cellEl, cell) {
    if (cell.obstacle === 'niebla') {
      // Render the piece underneath (if any will fall in), but covered by fog overlay
      if (cell.type >= 0) {
        const pieceEl = this.createPieceEl(cell.type, cell.special);
        pieceEl.style.opacity = '0'; // hidden under fog
        cellEl.appendChild(pieceEl);
      }
      const obstEl = document.createElement('div');
      obstEl.className = 'obstacle-el obstacle-niebla obstacle-niebla-overlay';
      cellEl.appendChild(obstEl);
    } else {
      const obstEl = document.createElement('div');
      obstEl.className = `obstacle-el obstacle-${cell.obstacle}`;
      if (cell.obstacle === 'cordillera' && cell.obstHp === 2) obstEl.classList.add('armored');
      if (cell.obstacle === 'cordillera' && cell.obstHp === 1) obstEl.classList.add('damaged');
      cellEl.appendChild(obstEl);
    }
  }

  createPieceEl(type, special) {
    const el = document.createElement('div');
    const ptype = PIECE_TYPES[type];
    if (!ptype) { el.className = 'piece-el'; return el; }
    el.className = `piece-el ${ptype.cssClass}`;
    if (special) {
      el.classList.add(`special-${special}`);
      const iconEl = document.createElement('span');
      iconEl.className = 'special-icon';
      iconEl.textContent = SPECIAL_TYPES[special]?.icon || '?';
      el.appendChild(iconEl);
    }
    return el;
  }

  setupInput() {
    const gridDiv = document.getElementById('game-grid');

    const handleClick = (e) => {
      if (this.state !== 'running') return;
      const cellEl = e.target.closest('.grid-cell');
      if (!cellEl) return;
      const x = parseInt(cellEl.dataset.x);
      const y = parseInt(cellEl.dataset.y);
      this.handleCellClick(x, y);
    };

    gridDiv.removeEventListener('click', this._clickHandler);
    this._clickHandler = handleClick;
    gridDiv.addEventListener('click', handleClick);

    // Touch
    let touchStart = null;
    gridDiv.removeEventListener('touchstart', this._touchStart);
    gridDiv.removeEventListener('touchend', this._touchEnd);

    this._touchStart = (e) => {
      if (this.state !== 'running') return;
      const touch = e.touches[0];
      touchStart = { x: touch.clientX, y: touch.clientY };
    };

    this._touchEnd = (e) => {
      if (this.state !== 'running' || !touchStart) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      const absDx = Math.abs(dx), absDy = Math.abs(dy);

      if (absDx < 5 && absDy < 5) {
        const el = document.elementFromPoint(touch.clientX, touch.clientY);
        const cellEl = el?.closest('.grid-cell');
        if (cellEl) {
          this.handleCellClick(parseInt(cellEl.dataset.x), parseInt(cellEl.dataset.y));
        }
      } else {
        const el = document.elementFromPoint(touchStart.x, touchStart.y);
        const cellEl = el?.closest('.grid-cell');
        if (cellEl && this.selectedCell === null) {
          const x = parseInt(cellEl.dataset.x);
          const y = parseInt(cellEl.dataset.y);
          let tx = x, ty = y;
          if (absDx > absDy) tx += dx > 0 ? 1 : -1;
          else ty += dy > 0 ? 1 : -1;
          if (this.grid.canSwap(x, y, tx, ty)) {
            this.selectedCell = { x, y };
            this.processMove(x, y, tx, ty);
          }
        }
      }
      touchStart = null;
    };

    gridDiv.addEventListener('touchstart', this._touchStart, { passive: true });
    gridDiv.addEventListener('touchend', this._touchEnd, { passive: true });

    // Keyboard
    document.removeEventListener('keydown', this._keyHandler);
    this._keyHandler = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      switch (e.key) {
        case 'ArrowUp':    e.preventDefault(); this.moveCursor(0, -1); break;
        case 'ArrowDown':  e.preventDefault(); this.moveCursor(0,  1); break;
        case 'ArrowLeft':  e.preventDefault(); this.moveCursor(-1, 0); break;
        case 'ArrowRight': e.preventDefault(); this.moveCursor( 1, 0); break;
        case ' ':
        case 'Enter':      e.preventDefault(); this.confirmCursor();   break;
        case 'Escape':     e.preventDefault(); this.cancelCursor();    break;
        case 'p': case 'P':
          if (this.state === 'running') this.pause();
          break;
      }
    };
    document.addEventListener('keydown', this._keyHandler);

    this._startGamepadLoop();

    // Resize / orientation
    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler);
      window.removeEventListener('orientationchange', this._resizeHandler);
    }
    this._resizeHandler = () => {
      if (!this.grid || this.state === 'idle') return;
      clearTimeout(this._resizeTimer);
      this._resizeTimer = setTimeout(() => this._recalcGridSize(), 120);
    };
    window.addEventListener('resize', this._resizeHandler);
    window.addEventListener('orientationchange', this._resizeHandler);
  }

  _recalcGridSize() {
    const gridDiv = document.getElementById('game-grid');
    if (!gridDiv || !this.grid) return;
    const size = this.grid.size;
    const preferred = GRID_SIZES[size] || 66;
    const maxByWidth  = Math.floor((window.innerWidth  - 28 - (size - 1) * 3) / size);
    const maxByHeight = Math.floor((window.innerHeight - 130 - (size - 1) * 3) / size);
    const cellPx = Math.max(20, Math.min(preferred, maxByWidth, maxByHeight));
    gridDiv.style.gridTemplateColumns = `repeat(${size}, ${cellPx}px)`;
    gridDiv.style.gridTemplateRows = `repeat(${size}, ${cellPx}px)`;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const el = this.cellEls[r]?.[c];
        if (el) { el.style.width = cellPx + 'px'; el.style.height = cellPx + 'px'; }
      }
    }
  }

  handleCellClick(x, y) {
    if (this.state !== 'running') return;
    const cell = this.grid.getCell(x, y);
    if (!cell || cell.wall) return;

    this.cursor = { x, y };
    this.updateCursorVisual();
    AudioEngine.play('select');
    this.clearHint();

    if (!this.selectedCell) {
      if (cell.type < 0 && !cell.special) return;
      this.selectedCell = { x, y };
      this.cellEls[y][x]?.classList.add('selected');
      this.pieceEls[y]?.[x]?.classList.add('selected');
      this.scheduleHint();
      return;
    }

    const sel = this.selectedCell;
    if (sel.x === x && sel.y === y) {
      this.cellEls[y][x]?.classList.remove('selected');
      this.pieceEls[y]?.[x]?.classList.remove('selected');
      this.selectedCell = null;
      this.scheduleHint();
      return;
    }

    const adx = Math.abs(x - sel.x), ady = Math.abs(y - sel.y);
    if (adx + ady === 1) {
      this.cellEls[sel.y][sel.x]?.classList.remove('selected');
      this.pieceEls[sel.y]?.[sel.x]?.classList.remove('selected');
      this.selectedCell = null;
      this.processMove(sel.x, sel.y, x, y);
    } else {
      this.cellEls[sel.y][sel.x]?.classList.remove('selected');
      this.pieceEls[sel.y]?.[sel.x]?.classList.remove('selected');
      if (cell.type >= 0 || cell.special) {
        this.selectedCell = { x, y };
        this.cellEls[y][x]?.classList.add('selected');
        this.pieceEls[y]?.[x]?.classList.add('selected');
      } else {
        this.selectedCell = null;
      }
      this.scheduleHint();
    }
  }

  async processMove(x1, y1, x2, y2) {
    if (this.state !== 'running') return;
    this.state = 'animating';

    const cell2 = this.grid.getCell(x2, y2);
    const swappedType = cell2?.type;

    const valid = this.grid.attemptSwap(x1, y1, x2, y2);

    if (!valid) {
      const el1 = this.pieceEls[y1]?.[x1];
      const el2 = this.pieceEls[y2]?.[x2];
      if (el1) await Effects.animateInvalidSwap(el1);
      if (el2) await Effects.animateInvalidSwap(el2);
      AudioEngine.play('invalid');
      this.state = 'running';
      this.scheduleHint();
      return;
    }

    this.movesLeft--;
    this.moveCount++;

    const el1 = this.pieceEls[y1]?.[x1];
    const el2 = this.pieceEls[y2]?.[x2];
    await Effects.animateSwap(el1, el2);

    this.rebuildCell(x1, y1);
    this.rebuildCell(x2, y2);

    // Check for special activation on swapped cells
    const c1 = this.grid.getCell(x1, y1);
    const c2 = this.grid.getCell(x2, y2);
    const activatedSpecials = [];
    if (c1?.special) activatedSpecials.push({ x: x1, y: y1 });
    if (c2?.special) activatedSpecials.push({ x: x2, y: y2 });

    if (activatedSpecials.length > 0) {
      AudioEngine.play('powerup');
      for (const sp of activatedSpecials) {
        const spCell = this.grid.getCell(sp.x, sp.y);
        await Effects.animateSpecialActivate(this.pieceEls[sp.y]?.[sp.x], spCell?.special);
      }
      const cleared = this.grid.activateSpecials(activatedSpecials, swappedType);
      this.obstaclesCleared += cleared.filter(c => c.wasObstacle).length;
      await this.animateClearedCells(cleared);
      this.updateHUD();
    }

    await this.processCascade(0, { x: x2, y: y2 });

    // Spread currents every 3 moves
    const currentAffected = this.grid.spreadCurrents(this.moveCount);
    if (currentAffected.length > 0) {
      // Animate displaced pieces
      for (const { x, fromRow, toRow } of currentAffected) {
        const pieceEl = this.pieceEls[fromRow]?.[x];
        if (pieceEl) {
          const targetCell = this.cellEls[toRow]?.[x];
          if (targetCell) {
            await Effects.animatePieceFall(pieceEl, fromRow, toRow);
            targetCell.appendChild(pieceEl);
            this.pieceEls[toRow][x] = pieceEl;
            this.pieceEls[fromRow][x] = null;
          }
        }
      }
      this.rebuildAllCells();
    }

    this.updateHUD();

    if (!this.grid.hasAnyValidMove()) {
      this.shuffleBoard();
    }

    if (this.checkWin())  { this.triggerWin();  return; }
    if (this.checkLose()) { this.triggerLose(); return; }

    this.state = 'running';
    this.scheduleHint();
  }

  async processCascade(depth, swapPos) {
    const matches = this.grid.findMatches();
    if (matches.length === 0) return;

    let points = 0;
    matches.forEach(g => {
      if (g.length >= 5) points += SCORE_5 * g.length;
      else if (g.length === 4) points += SCORE_4 * g.length;
      else points += SCORE_BASE * g.length;
    });
    const comboMult = Math.pow(COMBO_MULT, depth);
    points = Math.round(points * comboMult);
    this.score += points;

    const hasSpecialMatch = matches.some(g => g.special);
    const maxLen = Math.max(...matches.map(g => g.length));
    if (hasSpecialMatch) AudioEngine.play('powerup');
    else if (maxLen >= 5) AudioEngine.play('match5');
    else if (maxLen >= 4) AudioEngine.play('match4');
    else AudioEngine.play('match');

    if (depth > 0) {
      AudioEngine.play('cascade');
      Effects.spawnCascadeText(depth);
    }

    const allMatchedCells = [];
    matches.forEach(g => g.cells.forEach(c => allMatchedCells.push(c)));
    const uniqueMatched = [...new Map(allMatchedCells.map(c => [`${c.x},${c.y}`, c])).values()];

    // Particles and score popup
    const gridDiv = document.getElementById('game-grid');
    const gridRect = gridDiv?.getBoundingClientRect();
    uniqueMatched.forEach(({ x, y }) => {
      const cellEl = this.cellEls[y]?.[x];
      if (!cellEl || !gridRect) return;
      const rect = cellEl.getBoundingClientRect();
      const px = rect.left - gridRect.left + rect.width / 2;
      const py = rect.top - gridRect.top + rect.height / 2;
      const color = PIECE_TYPES[this.grid.cells[y][x]?.type]?.color || '#c9a84c';
      Effects.spawnMatchParticles(px, py, color, 8);
    });

    if (uniqueMatched.length > 0) {
      const midCell = uniqueMatched[Math.floor(uniqueMatched.length / 2)];
      const cellEl = this.cellEls[midCell.y]?.[midCell.x];
      if (cellEl && gridRect) {
        const rect = cellEl.getBoundingClientRect();
        const px = rect.left - gridRect.left + rect.width / 2;
        const py = rect.top - gridRect.top + rect.height / 2;
        Effects.spawnScorePopup(px, py, points, depth > 0 ? depth + 1 : 1);
      }
    }

    // Animate piece removal
    const removePromises = uniqueMatched.map(({ x, y }) => {
      const el = this.pieceEls[y]?.[x];
      return el ? Effects.animatePieceMatch(el) : Promise.resolve();
    });
    await Promise.all(removePromises);

    // Resolve matches in logic
    const result = this.grid.resolveMatches(matches, swapPos);
    this.obstaclesCleared += result.obstaclesCleared;

    if (result.obstaclesCleared > 0) {
      AudioEngine.play('obstacle_clear');
      // Spawn obstacle pop effects
      result.nieblaRevealed?.forEach(({ x, y }) => {
        const cellEl = this.cellEls[y]?.[x];
        if (cellEl) Effects.animateNieblaReveal(cellEl);
      });
    }

    // Rebuild matched cells
    uniqueMatched.forEach(({ x, y }) => this.rebuildCell(x, y));
    result.specialsCreated.forEach(({ x, y }) => this.rebuildCell(x, y));

    // Gravity
    const fell = this.grid.applyGravity();
    const fallPromises = fell.map(({ x, fromRow, toRow }) => {
      const el = this.pieceEls[fromRow]?.[x];
      return el ? Effects.animatePieceFall(el, fromRow, toRow) : Promise.resolve();
    });

    fell.forEach(({ x, fromRow, toRow }) => {
      const el = this.pieceEls[fromRow]?.[x];
      if (el) {
        const targetCell = this.cellEls[toRow]?.[x];
        if (targetCell) {
          targetCell.appendChild(el);
          this.pieceEls[toRow][x] = el;
          this.pieceEls[fromRow][x] = null;
        }
      }
    });

    if (fallPromises.length > 0) await Promise.all(fallPromises);

    // Refill
    const newCells = this.grid.refillTop();
    const enterPromises = newCells.map(({ x, y, enterRow }) => {
      const pieceEl = this.createPieceEl(this.grid.cells[y][x].type, this.grid.cells[y][x].special);
      const cellEl = this.cellEls[y]?.[x];
      if (cellEl) {
        cellEl.innerHTML = '';
        cellEl.appendChild(pieceEl);
        this.pieceEls[y][x] = pieceEl;
        return Effects.animatePieceEnter(pieceEl, enterRow);
      }
      return Promise.resolve();
    });

    if (enterPromises.length > 0) await Promise.all(enterPromises);

    this.updateHUD();
    this.updateTargetsBar();

    await new Promise(r => setTimeout(r, 80));
    await this.processCascade(depth + 1, swapPos);
  }

  async animateClearedCells(cleared) {
    const gridDiv = document.getElementById('game-grid');
    const gridRect = gridDiv?.getBoundingClientRect();
    const promises = cleared.map(({ x, y, wasObstacle }) => {
      const cellEl = this.cellEls[y]?.[x];
      if (cellEl && gridRect) {
        const rect = cellEl.getBoundingClientRect();
        const px = rect.left - gridRect.left + rect.width / 2;
        const py = rect.top - gridRect.top + rect.height / 2;
        Effects.spawnMatchParticles(px, py, wasObstacle ? '#c9a84c' : '#f4e8c1', 10);
        if (wasObstacle) {
          Effects.spawnObstaclePop(px, py, 'cordillera');
        }
      }
      const el = this.pieceEls[y]?.[x];
      return el ? Effects.animatePieceMatch(el) : Promise.resolve();
    });
    await Promise.all(promises);
    cleared.forEach(({ x, y }) => this.rebuildCell(x, y));

    const fell = this.grid.applyGravity();
    fell.forEach(({ x, fromRow, toRow }) => {
      const el = this.pieceEls[fromRow]?.[x];
      if (el) {
        const targetCell = this.cellEls[toRow]?.[x];
        if (targetCell) {
          targetCell.appendChild(el);
          this.pieceEls[toRow][x] = el;
          this.pieceEls[fromRow][x] = null;
        }
      }
    });

    const newCells = this.grid.refillTop();
    newCells.forEach(({ x, y }) => {
      const pieceEl = this.createPieceEl(this.grid.cells[y][x].type, this.grid.cells[y][x].special);
      const cellEl = this.cellEls[y]?.[x];
      if (cellEl) {
        cellEl.innerHTML = '';
        cellEl.appendChild(pieceEl);
        this.pieceEls[y][x] = pieceEl;
      }
    });
  }

  rebuildCell(x, y) {
    const cellEl = this.cellEls[y]?.[x];
    if (!cellEl) return;
    const cell = this.grid.getCell(x, y);
    if (!cell) return;

    cellEl.innerHTML = '';

    if (cell.wall) {
      cellEl.className = 'grid-cell wall';
      return;
    }

    cellEl.className = 'grid-cell';
    if (this.cursor && this.cursor.x === x && this.cursor.y === y) cellEl.classList.add('cursor');

    if (cell.obstacle) {
      this._renderObstacle(cellEl, cell);
      this.pieceEls[y][x] = null;
    } else if (cell.type >= 0) {
      const pieceEl = this.createPieceEl(cell.type, cell.special);
      cellEl.appendChild(pieceEl);
      this.pieceEls[y][x] = pieceEl;
    } else {
      this.pieceEls[y][x] = null;
    }
  }

  rebuildAllCells() {
    for (let r = 0; r < this.grid.size; r++)
      for (let c = 0; c < this.grid.size; c++)
        this.rebuildCell(c, r);
  }

  shuffleBoard() {
    for (let r = 0; r < this.grid.size; r++) {
      for (let c = 0; c < this.grid.size; c++) {
        const cell = this.grid.cells[r][c];
        if (!cell.wall && !cell.obstacle && cell.type >= 0) {
          cell.type = this.grid.getRandomType();
        }
      }
    }
    for (let i = 0; i < 30; i++) {
      const m = this.grid.findMatches();
      if (m.length === 0) break;
      m.forEach(g => g.cells.forEach(({ x, y }) => {
        const cell = this.grid.cells[y][x];
        if (!cell.wall && !cell.obstacle) cell.type = this.grid.getRandomType();
      }));
    }
    this.rebuildAllCells();

    const msg = document.getElementById('center-message');
    if (msg) {
      msg.textContent = '↺';
      msg.classList.remove('hidden');
      msg.style.cssText = 'opacity:1; transform:scale(1.2); color:#c9a84c; text-shadow:0 0 20px #c9a84c;';
      setTimeout(() => {
        msg.style.opacity = '0';
        setTimeout(() => { msg.textContent = ''; msg.classList.add('hidden'); msg.style.cssText = ''; }, 300);
      }, 800);
    }
  }

  updateHUD() {
    const scoreEl = document.getElementById('hud-score');
    const movesEl = document.getElementById('hud-moves');
    const regionEl = document.getElementById('hud-region');

    if (scoreEl) scoreEl.textContent = this.score.toLocaleString();
    if (movesEl) {
      if (this.levelConfig.timeLimit > 0) {
        movesEl.textContent = this.timeLeft + ' ' + t('seconds');
      } else {
        movesEl.textContent = this.movesLeft;
      }
    }
    if (regionEl) {
      const flag = REGION_FLAGS[this.levelConfig.region] || '🗺️';
      regionEl.textContent = flag + ' ' + t('region_' + this.levelConfig.region);
    }
  }

  updateTargetsBar() {
    const targetsEl = document.getElementById('targets-bar');
    if (!targetsEl) return;
    targetsEl.innerHTML = '';
    const cfg = this.levelConfig;

    const scorePct = Math.min(100, (this.score / cfg.targets.score) * 100);
    const scoreItem = document.createElement('div');
    scoreItem.className = 'target-item';
    scoreItem.innerHTML = `
      <span class="target-label">${t('targetScore')}</span>
      <div class="target-bar-wrap">
        <div class="target-bar-fill" style="width:${scorePct}%"></div>
      </div>
      <span class="target-val">${this.score.toLocaleString()} / ${cfg.targets.score.toLocaleString()}</span>
    `;
    targetsEl.appendChild(scoreItem);

    if (cfg.targets.clearObstacles) {
      const clearPct = Math.min(100, (this.obstaclesCleared / cfg.targets.clearObstacles) * 100);
      const clearItem = document.createElement('div');
      clearItem.className = 'target-item';
      clearItem.innerHTML = `
        <span class="target-label">${t('targetClear')}</span>
        <div class="target-bar-wrap">
          <div class="target-bar-fill obst" style="width:${clearPct}%"></div>
        </div>
        <span class="target-val">${this.obstaclesCleared} / ${cfg.targets.clearObstacles}</span>
      `;
      targetsEl.appendChild(clearItem);
    }
  }

  startTimer() {
    clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      if (this.state !== 'running') return;
      this.timeLeft--;
      this.updateHUD();
      if (this.timeLeft <= 0) {
        clearInterval(this.timerInterval);
        this.triggerLose();
      }
    }, 1000);
  }

  checkWin() {
    const cfg = this.levelConfig;
    if (this.score < cfg.targets.score) return false;
    if (cfg.targets.clearObstacles && this.obstaclesCleared < cfg.targets.clearObstacles) return false;
    return true;
  }

  checkLose() {
    if (!this.levelConfig.timeLimit && this.movesLeft <= 0) return true;
    return false;
  }

  calculateStars() {
    const targetScore = this.levelConfig.targets.score;
    if (this.score >= targetScore * 2) return 3;
    if (this.score >= targetScore * 1.4) return 2;
    if (this.score >= targetScore) return 1;
    return 0;
  }

  saveProgress(levelId, stars, score) {
    try {
      const raw = localStorage.getItem('atlasvirtual_progress') || '{}';
      const data = JSON.parse(raw);
      const prev = data[levelId] || { stars: 0, score: 0 };
      data[levelId] = {
        stars: Math.max(prev.stars, stars),
        score: Math.max(prev.score, score),
        completed: true,
        country: this.levelConfig.country,
      };
      localStorage.setItem('atlasvirtual_progress', JSON.stringify(data));
    } catch(e) {}
  }

  triggerWin() {
    this.state = 'won';
    clearInterval(this.timerInterval);
    AudioEngine.stopMusic();
    AudioEngine.play('win');

    const stars = this.calculateStars();
    this.saveProgress(this.levelConfig.id, stars, this.score);

    setTimeout(() => {
      AudioEngine.play('stamp_unlock');
      this.showWinScreen(stars);
    }, 600);
  }

  showWinScreen(stars) {
    const starsEl = document.getElementById('complete-stars');
    const scoreEl = document.getElementById('complete-score');
    const nextBtn = document.getElementById('btn-next-level');

    if (scoreEl) scoreEl.textContent = this.score.toLocaleString();

    if (starsEl) {
      starsEl.innerHTML = '';
      for (let i = 1; i <= 3; i++) {
        const star = document.createElement('span');
        star.className = 'star ' + (i <= stars ? 'earned' : 'empty');
        star.textContent = '★';
        star.style.animationDelay = (i * 0.2) + 's';
        starsEl.appendChild(star);
      }
    }

    // Show passport stamp reveal
    const country = this.levelConfig.country;
    const card = ATLAS_MAP?.[country];
    if (card) {
      Effects.animateStampUnlock(card.flag, getCountryName(country));
    }

    if (nextBtn) {
      const nextId = this.levelConfig.id + 1;
      nextBtn.dataset.level = nextId;
      nextBtn.style.display = nextId <= LEVELS.length ? '' : 'none';
    }

    showOnly('complete');
    applyI18n();
  }

  triggerLose() {
    this.state = 'lost';
    clearInterval(this.timerInterval);
    AudioEngine.stopMusic();
    AudioEngine.play('lose');

    const msgs = I18N[getLang()]?.explorerMessage || I18N.ES.explorerMessage;
    const msg = msgs[Math.floor(Math.random() * msgs.length)];
    const msgEl = document.getElementById('fail-message');
    if (msgEl) msgEl.textContent = msg;

    const failLevelEl = document.getElementById('fail-level');
    if (failLevelEl) failLevelEl.textContent = `${t('level')} ${this.levelConfig.id} — ${getCountryName(this.levelConfig.country)}`;

    setTimeout(() => showOnly('fail'), 600);
  }

  pause() {
    if (this.state !== 'running') return;
    this.state = 'paused';
    clearInterval(this.timerInterval);
    AudioEngine.stopMusic();
    showOnly('pause');
  }

  resume() {
    this.state = 'running';
    if (this.levelConfig.timeLimit > 0) this.startTimer();
    AudioEngine.startMusic(this.levelConfig.region, this.levelConfig.id);
    showOnly('game');
    this.scheduleHint();
  }

  stop() {
    this.state = 'idle';
    clearInterval(this.timerInterval);
    clearTimeout(this.hintTimeout);
    clearTimeout(this._resizeTimer);
    AudioEngine.stopAll();
    if (this._keyHandler) {
      document.removeEventListener('keydown', this._keyHandler);
      this._keyHandler = null;
    }
    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler);
      window.removeEventListener('orientationchange', this._resizeHandler);
      this._resizeHandler = null;
    }
    this._stopGamepadLoop();
  }

  scheduleHint() {
    clearTimeout(this.hintTimeout);
    this.clearHint();
    this.hintTimeout = setTimeout(() => {
      if (this.state !== 'running') return;
      const hint = this.grid.findHintMove();
      if (hint) {
        this.hintCells = hint;
        hint.forEach(({ x, y }) => {
          const el = this.pieceEls[y]?.[x];
          if (el) el.classList.add('hint-glow');
        });
      }
    }, 5000);
  }

  clearHint() {
    if (this.hintCells) {
      this.hintCells.forEach(({ x, y }) => {
        const el = this.pieceEls[y]?.[x];
        if (el) el.classList.remove('hint-glow');
      });
      this.hintCells = null;
    }
  }

  restart() {
    this.stop();
    const id = this.levelConfig.id;
    document.getElementById('game-grid').innerHTML = '';
    this.start(id);
  }

  // ── Cursor ──
  _initCursor() {
    for (let r = 0; r < this.grid.size; r++) {
      for (let c = 0; c < this.grid.size; c++) {
        if (!this.grid.cells[r][c].wall) { this.cursor = { x: c, y: r }; return; }
      }
    }
  }

  moveCursor(dx, dy) {
    let nx = this.cursor.x + dx, ny = this.cursor.y + dy;
    while (nx >= 0 && nx < this.grid.size && ny >= 0 && ny < this.grid.size) {
      if (!this.grid.cells[ny]?.[nx]?.wall) {
        this.cursor = { x: nx, y: ny };
        this.updateCursorVisual();
        return;
      }
      nx += dx; ny += dy;
    }
  }

  updateCursorVisual() {
    if (!this.cellEls.length) return;
    this.cellEls.forEach(row => row.forEach(el => el?.classList.remove('cursor')));
    this.cellEls[this.cursor.y]?.[this.cursor.x]?.classList.add('cursor');
  }

  confirmCursor() {
    if (this.state !== 'running') return;
    this.handleCellClick(this.cursor.x, this.cursor.y);
  }

  cancelCursor() {
    if (this.selectedCell) {
      const { x, y } = this.selectedCell;
      this.cellEls[y]?.[x]?.classList.remove('selected');
      this.pieceEls[y]?.[x]?.classList.remove('selected');
      this.selectedCell = null;
      this.scheduleHint();
    } else if (this.state === 'running') {
      this.pause();
    }
  }

  // ── Gamepad ──
  _startGamepadLoop() {
    this._stopGamepadLoop();
    if (!navigator.getGamepads) return;
    this._gamepadActive = true;
    const DEAD_ZONE = 0.5;
    const MOVE_DELAY = 170;
    let lastStickMove = 0;
    const btn = {};

    const poll = () => {
      if (!this._gamepadActive) return;
      const gamepads = navigator.getGamepads();
      for (const gp of gamepads) {
        if (!gp) continue;
        const now = performance.now();

        const dpad = [
          { i: 12, dx: 0,  dy: -1 }, { i: 13, dx: 0,  dy: 1 },
          { i: 14, dx: -1, dy: 0  }, { i: 15, dx: 1,  dy: 0 },
        ];
        let dpadMoved = false;
        for (const { i, dx, dy } of dpad) {
          if (gp.buttons[i]?.pressed) {
            if (!btn[i] || now - btn[i] > MOVE_DELAY) { btn[i] = now; this.moveCursor(dx, dy); dpadMoved = true; }
          } else { delete btn[i]; }
        }

        if (!dpadMoved) {
          const ax = gp.axes[0], ay = gp.axes[1];
          if (Math.abs(ax) > DEAD_ZONE || Math.abs(ay) > DEAD_ZONE) {
            if (now - lastStickMove > MOVE_DELAY) {
              lastStickMove = now;
              if (Math.abs(ax) >= Math.abs(ay)) this.moveCursor(ax > 0 ? 1 : -1, 0);
              else this.moveCursor(0, ay > 0 ? 1 : -1);
            }
          } else { lastStickMove = 0; }
        }

        if (gp.buttons[0]?.pressed) { if (!btn.A) { btn.A = true; this.confirmCursor(); } }
        else { delete btn.A; }
        if (gp.buttons[1]?.pressed) { if (!btn.B) { btn.B = true; this.cancelCursor(); } }
        else { delete btn.B; }
        if (gp.buttons[9]?.pressed) { if (!btn.start) { btn.start = true; if (this.state === 'running') this.pause(); } }
        else { delete btn.start; }

        break;
      }
      this._gamepadRaf = requestAnimationFrame(poll);
    };
    this._gamepadRaf = requestAnimationFrame(poll);
  }

  _stopGamepadLoop() {
    this._gamepadActive = false;
    if (this._gamepadRaf) { cancelAnimationFrame(this._gamepadRaf); this._gamepadRaf = null; }
  }
}
