// grid.js — Core game logic for Atlas Virtual

class Grid {
  constructor(levelConfig) {
    this.size = levelConfig.grid;
    this.pieceCount = levelConfig.pieceCount;
    this.levelConfig = levelConfig;
    this.moveCount = 0;

    // cells[row][col]
    this.cells = [];
    for (let r = 0; r < this.size; r++) {
      this.cells[r] = [];
      for (let c = 0; c < this.size; c++) {
        this.cells[r][c] = {
          type: -1,       // piece type index, -1 = empty
          special: null,  // 'explorador'|'tifon'|'magnetismo'
          obstacle: null, // 'cordillera'|'corriente'|'niebla'
          obstHp: 0,
          wall: false,
          nieblaRevealed: false, // used for niebla reveal animation
        };
      }
    }

    // Place walls
    (levelConfig.walls || []).forEach(([x, y]) => {
      if (this.isOnBoard(x, y)) {
        this.cells[y][x].wall = true;
      }
    });

    // Place obstacles
    (levelConfig.obstacles || []).forEach(([x, y, type]) => {
      if (this.isOnBoard(x, y) && !this.cells[y][x].wall) {
        this.cells[y][x].obstacle = type;
        this.cells[y][x].obstHp = OBSTACLE_TYPES[type]?.hp || 1;
        this.cells[y][x].type = -1;
      }
    });

    this.populateRandom();
  }

  isOnBoard(x, y) {
    return x >= 0 && y >= 0 && x < this.size && y < this.size;
  }

  getCell(x, y) {
    if (!this.isOnBoard(x, y)) return null;
    return this.cells[y][x];
  }

  getRandomType() {
    return Math.floor(Math.random() * this.pieceCount);
  }

  populateRandom() {
    // First pass: fill all non-wall, non-obstacle cells
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const cell = this.cells[r][c];
        if (cell.wall || cell.obstacle) continue;
        cell.type = this.getRandomType();
      }
    }
    // Remove pre-existing matches
    for (let attempts = 0; attempts < 50; attempts++) {
      const matches = this.findMatches();
      if (matches.length === 0) break;
      matches.forEach(group => {
        group.cells.forEach(({ x, y }) => {
          const cell = this.cells[y][x];
          if (!cell.wall && !cell.obstacle) {
            let newType, tries = 0;
            do {
              newType = this.getRandomType();
              tries++;
            } while (newType === cell.type && tries < 10);
            cell.type = newType;
          }
        });
      });
    }
  }

  // Returns array of match groups [{cells:[{x,y}], type, special, length, dir}]
  findMatches() {
    const groups = [];

    // Horizontal
    for (let r = 0; r < this.size; r++) {
      let run = [], runType = -1;
      for (let c = 0; c <= this.size; c++) {
        const cell = c < this.size ? this.cells[r][c] : null;
        // Niebla cells: the piece is still there but type is hidden; still participates in matches
        const effectiveType = (cell && !cell.wall && !cell.obstacle) ? cell.type : -99;

        if (effectiveType === runType && runType >= 0) {
          run.push({ x: c, y: r });
        } else {
          if (run.length >= 3) {
            groups.push({ cells: [...run], type: runType, dir: 'h', length: run.length });
          }
          run = [];
          if (effectiveType >= 0) {
            run = [{ x: c, y: r }];
            runType = effectiveType;
          } else {
            runType = -1;
          }
        }
      }
    }

    // Vertical
    for (let c = 0; c < this.size; c++) {
      let run = [], runType = -1;
      for (let r = 0; r <= this.size; r++) {
        const cell = r < this.size ? this.cells[r][c] : null;
        const effectiveType = (cell && !cell.wall && !cell.obstacle) ? cell.type : -99;

        if (effectiveType === runType && runType >= 0) {
          run.push({ x: c, y: r });
        } else {
          if (run.length >= 3) {
            groups.push({ cells: [...run], type: runType, dir: 'v', length: run.length });
          }
          run = [];
          if (effectiveType >= 0) {
            run = [{ x: c, y: r }];
            runType = effectiveType;
          } else {
            runType = -1;
          }
        }
      }
    }

    // Detect L/T shapes by finding overlapping H and V groups of same type
    const hGroups = groups.filter(g => g.dir === 'h');
    const vGroups = groups.filter(g => g.dir === 'v');
    const ltGroups = [];

    for (const hg of hGroups) {
      for (const vg of vGroups) {
        if (hg.type !== vg.type) continue;
        const hSet = new Set(hg.cells.map(c => `${c.x},${c.y}`));
        const intersection = vg.cells.filter(c => hSet.has(`${c.x},${c.y}`));
        if (intersection.length > 0) {
          const allCells = [...hg.cells];
          vg.cells.forEach(c => {
            if (!allCells.some(a => a.x === c.x && a.y === c.y)) allCells.push(c);
          });
          ltGroups.push({
            cells: allCells,
            type: hg.type,
            dir: 'lt',
            length: allCells.length,
            hGroup: hg,
            vGroup: vg,
            intersection: intersection[0],
          });
          hg._consumed = true;
          vg._consumed = true;
        }
      }
    }

    const finalGroups = [
      ...groups.filter(g => !g._consumed),
      ...ltGroups,
    ];

    // Determine which special type is created by each group
    finalGroups.forEach(g => {
      if (g.dir === 'lt') {
        g.special = 'magnetismo';
      } else if (g.length >= 5) {
        g.special = 'tifon';
      } else if (g.length === 4) {
        g.special = 'explorador';
      } else {
        g.special = null;
      }
    });

    return finalGroups;
  }

  // Resolve matches: remove cells, create specials, damage adjacent obstacles
  resolveMatches(groups, swapPos) {
    let removedCount = 0;
    let obstaclesCleared = 0;
    const specialsCreated = [];
    const toRemove = new Map();
    const toMakeSpecial = new Map();
    const nieblaRevealed = []; // track niebla obstacles revealed by this match

    groups.forEach(g => {
      if (g.special) {
        let specialCell = null;
        if (swapPos) {
          const inGroup = g.cells.find(c => c.x === swapPos.x && c.y === swapPos.y);
          if (inGroup) specialCell = inGroup;
        }
        if (!specialCell) {
          if (g.dir === 'lt' && g.intersection) specialCell = g.intersection;
          else specialCell = g.cells[Math.floor(g.cells.length / 2)];
        }

        g.cells.forEach(c => {
          const key = `${c.x},${c.y}`;
          if (specialCell && c.x === specialCell.x && c.y === specialCell.y) {
            toMakeSpecial.set(key, { special: g.special, type: g.type });
          } else {
            toRemove.set(key, g.type);
          }
        });
      } else {
        g.cells.forEach(c => toRemove.set(`${c.x},${c.y}`, g.type));
      }
    });

    // Get adjacent cells to matched cells (for obstacle damage)
    const allMatchedCells = new Set([...toRemove.keys(), ...toMakeSpecial.keys()]);
    const adjacentObstacles = new Set();
    allMatchedCells.forEach(key => {
      const [x, y] = key.split(',').map(Number);
      [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].forEach(([nx, ny]) => {
        if (this.isOnBoard(nx, ny)) {
          const cell = this.cells[ny][nx];
          if (cell.obstacle) adjacentObstacles.add(`${nx},${ny}`);
        }
      });
    });

    // Damage adjacent obstacles
    adjacentObstacles.forEach(key => {
      const [x, y] = key.split(',').map(Number);
      const cell = this.cells[y][x];
      // Track niebla reveal
      const wasNiebla = cell.obstacle === 'niebla';
      const cleared = this.damageCellObstacle(x, y);
      if (cleared) {
        obstaclesCleared++;
        if (wasNiebla) nieblaRevealed.push({ x, y });
      }
    });

    // Apply removals
    toRemove.forEach((type, key) => {
      const [x, y] = key.split(',').map(Number);
      const cell = this.cells[y][x];
      if (!cell.wall && !cell.obstacle) {
        cell.type = -1;
        cell.special = null;
        removedCount++;
      }
    });

    // Apply specials creation
    toMakeSpecial.forEach((info, key) => {
      const [x, y] = key.split(',').map(Number);
      const cell = this.cells[y][x];
      if (!cell.wall && !cell.obstacle) {
        cell.special = info.special;
        cell.type = info.type;
        specialsCreated.push({ x, y, special: info.special, type: info.type });
      }
    });

    return { removedCount, obstaclesCleared, specialsCreated, nieblaRevealed };
  }

  // Activate special pieces
  activateSpecials(specialCells, swappedWithType) {
    const cleared = [];

    specialCells.forEach(({ x, y }) => {
      const cell = this.cells[y][x];
      if (!cell.special) return;
      const specialType = cell.special;
      cell.special = null;
      cell.type = -1;

      if (specialType === 'explorador') {
        // Cross pattern: center + 4 orthogonals + 4 diagonals (up to 9, but spec says 5-cell cross)
        // Spec: clears cross (+) pattern 5 cells = center + 4 orthogonal neighbors
        const dirs = [[0,0],[-1,0],[1,0],[0,-1],[0,1]];
        dirs.forEach(([dx, dy]) => {
          const nx = x + dx, ny = y + dy;
          if (!this.isOnBoard(nx, ny)) return;
          const nc = this.cells[ny][nx];
          if (nc.wall) return;
          if (nc.obstacle) {
            nc.obstacle = null; nc.obstHp = 0;
            cleared.push({ x: nx, y: ny, wasObstacle: true });
          } else if (nc.type >= 0) {
            nc.type = -1; nc.special = null;
            cleared.push({ x: nx, y: ny });
          }
        });
      } else if (specialType === 'tifon') {
        // Clear full row + full column
        for (let i = 0; i < this.size; i++) {
          // Row
          const rc = this.cells[y][i];
          if (!rc.wall) {
            if (rc.obstacle) { rc.obstacle = null; rc.obstHp = 0; cleared.push({ x: i, y, wasObstacle: true }); }
            else if (rc.type >= 0) { rc.type = -1; rc.special = null; cleared.push({ x: i, y }); }
          }
          // Column
          if (i !== y) {
            const cc = this.cells[i][x];
            if (!cc.wall) {
              if (cc.obstacle) { cc.obstacle = null; cc.obstHp = 0; cleared.push({ x, y: i, wasObstacle: true }); }
              else if (cc.type >= 0) { cc.type = -1; cc.special = null; cleared.push({ x, y: i }); }
            }
          }
        }
      } else if (specialType === 'magnetismo') {
        // Attract all same-type pieces to center column
        const targetType = swappedWithType !== undefined ? swappedWithType : cell.type;
        const centerCol = Math.floor(this.size / 2);
        const collected = [];

        // Collect all same-type pieces (not in center column already)
        for (let r = 0; r < this.size; r++) {
          for (let c2 = 0; c2 < this.size; c2++) {
            const tc = this.cells[r][c2];
            if (!tc.wall && !tc.obstacle && tc.type === targetType) {
              collected.push({ x: c2, y: r, special: tc.special });
              tc.type = -1;
              tc.special = null;
              cleared.push({ x: c2, y: r });
            }
          }
        }

        // Place collected pieces in center column from top, pushing existing pieces aside
        let insertRow = 0;
        for (const piece of collected) {
          while (insertRow < this.size) {
            const destCell = this.cells[insertRow][centerCol];
            if (!destCell.wall && !destCell.obstacle && destCell.type === -1) {
              destCell.type = targetType;
              destCell.special = piece.special;
              insertRow++;
              break;
            }
            insertRow++;
          }
          if (insertRow >= this.size) break;
        }
      }
    });

    return cleared;
  }

  // Apply gravity: compact pieces downward
  applyGravity() {
    const fell = [];
    for (let c = 0; c < this.size; c++) {
      // Collect non-empty cells from bottom up
      const colCells = [];
      for (let r = this.size - 1; r >= 0; r--) {
        const cell = this.cells[r][c];
        if (!cell.wall && !cell.obstacle && cell.type >= 0) {
          colCells.push({ fromRow: r, type: cell.type, special: cell.special });
          cell.type = -1;
          cell.special = null;
        }
      }
      // Place back from bottom
      let writeRow = this.size - 1;
      for (let i = 0; i < colCells.length; i++) {
        while (writeRow >= 0 && (this.cells[writeRow][c].wall || this.cells[writeRow][c].obstacle)) {
          writeRow--;
        }
        if (writeRow < 0) break;
        const { fromRow, type, special } = colCells[i];
        if (fromRow !== writeRow) {
          fell.push({ x: c, fromRow, toRow: writeRow, type, special });
        }
        this.cells[writeRow][c].type = type;
        this.cells[writeRow][c].special = special;
        writeRow--;
      }
    }
    return fell;
  }

  refillTop() {
    const newCells = [];
    for (let c = 0; c < this.size; c++) {
      let enterRow = 0;
      for (let r = 0; r < this.size; r++) {
        const cell = this.cells[r][c];
        if (!cell.wall && !cell.obstacle && cell.type === -1) {
          const newType = this.getRandomType();
          cell.type = newType;
          cell.special = null;
          newCells.push({ x: c, y: r, enterRow, type: newType });
          enterRow++;
        }
      }
    }
    return newCells;
  }

  canSwap(x1, y1, x2, y2) {
    if (!this.isOnBoard(x1, y1) || !this.isOnBoard(x2, y2)) return false;
    const c1 = this.cells[y1][x1];
    const c2 = this.cells[y2][x2];
    if (c1.wall || c2.wall) return false;
    const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
    if (!((dx === 1 && dy === 0) || (dx === 0 && dy === 1))) return false;
    return (c1.type >= 0 || c1.special) && (c2.type >= 0 || c2.special);
  }

  swapCells(x1, y1, x2, y2) {
    const c1 = this.cells[y1][x1];
    const c2 = this.cells[y2][x2];
    const tmp = { type: c1.type, special: c1.special };
    c1.type = c2.type; c1.special = c2.special;
    c2.type = tmp.type; c2.special = tmp.special;
  }

  attemptSwap(x1, y1, x2, y2) {
    if (!this.canSwap(x1, y1, x2, y2)) return false;
    this.swapCells(x1, y1, x2, y2);
    const matches = this.findMatches();
    const c1 = this.cells[y1][x1];
    const c2 = this.cells[y2][x2];
    const hasSpecial = c1.special || c2.special;
    if (matches.length === 0 && !hasSpecial) {
      this.swapCells(x1, y1, x2, y2); // undo
      return false;
    }
    return true;
  }

  // Corriente behavior: every 3 moves, push piece below each corriente obstacle down
  // Returns list of cells that were affected
  spreadCurrents(moveCount) {
    if (moveCount % 3 !== 0) return [];
    const affected = [];

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const cell = this.cells[r][c];
        if (cell.obstacle !== 'corriente') continue;

        // Push the piece directly below down one row
        const belowR = r + 1;
        if (!this.isOnBoard(c, belowR)) continue;
        const below = this.cells[belowR][c];
        if (below.wall || below.obstacle || below.type < 0) continue;

        // Check if there's a row further below to push into
        const targetR = belowR + 1;
        if (!this.isOnBoard(c, targetR)) continue;
        const target = this.cells[targetR][c];
        if (target.wall || target.obstacle) continue;

        // Push: move below piece to target (swap if target has piece, push down)
        // Cascade: shift downward
        // Simple: just move the piece one row down if target is empty or swap
        if (target.type < 0) {
          target.type = below.type;
          target.special = below.special;
          below.type = -1;
          below.special = null;
          affected.push({ x: c, fromRow: belowR, toRow: targetR });
        }
        // If target occupied, push further down (simplified: just mark)
      }
    }
    return affected;
  }

  damageCellObstacle(x, y) {
    const cell = this.cells[y][x];
    if (!cell.obstacle) return false;
    cell.obstHp--;
    if (cell.obstHp <= 0) {
      cell.obstacle = null;
      cell.obstHp = 0;
      // For niebla: the piece was hidden, now it's revealed (type stays)
      return true;
    }
    return false;
  }

  countObstacles() {
    let count = 0;
    for (let r = 0; r < this.size; r++)
      for (let c = 0; c < this.size; c++)
        if (this.cells[r][c].obstacle) count++;
    return count;
  }

  // Fast neighbor-count check: does cell (x,y) participate in a run of 3+?
  _quickMatchCheck(x, y) {
    const cell = this.cells[y][x];
    if (!cell || cell.wall || cell.obstacle || cell.type < 0) return false;
    const type = cell.type;
    const countDir = (dx, dy) => {
      let n = 0, nx = x + dx, ny = y + dy;
      while (this.isOnBoard(nx, ny)) {
        const c = this.cells[ny][nx];
        if (c.wall || c.obstacle || c.type !== type) break;
        n++; nx += dx; ny += dy;
      }
      return n;
    };
    return countDir(-1, 0) + countDir(1, 0) >= 2 ||
           countDir(0, -1) + countDir(0, 1) >= 2;
  }

  // Lightweight swap-would-match test
  _hasMatchAfterSwap(x1, y1, x2, y2) {
    if (this.cells[y1][x1].special || this.cells[y2][x2].special) return true;
    this.swapCells(x1, y1, x2, y2);
    const found = this._quickMatchCheck(x1, y1) || this._quickMatchCheck(x2, y2);
    this.swapCells(x1, y1, x2, y2);
    return found;
  }

  hasAnyValidMove() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (c + 1 < this.size && this.canSwap(c, r, c + 1, r) && this._hasMatchAfterSwap(c, r, c + 1, r)) return true;
        if (r + 1 < this.size && this.canSwap(c, r, c, r + 1) && this._hasMatchAfterSwap(c, r, c, r + 1)) return true;
      }
    }
    return false;
  }

  findHintMove() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        for (const [dc, dr] of [[1, 0], [0, 1]]) {
          const nx = c + dc, ny = r + dr;
          if (!this.isOnBoard(nx, ny)) continue;
          if (!this.canSwap(c, r, nx, ny)) continue;
          if (this._hasMatchAfterSwap(c, r, nx, ny)) return [{ x: c, y: r }, { x: nx, y: ny }];
        }
      }
    }
    return null;
  }
}
