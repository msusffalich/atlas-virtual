// levels.js — 30 level configs for Atlas Virtual
// Grid sizes: 6×6 for levels 1-5, 7×7 for levels 6-15, 8×8 for levels 16-30
// Obstacles: cordillera (hp:2), corriente (hp:1, shifts), niebla (hp:1, hides)
// Walls added from level 6+, corriente from level 8+, niebla from level 12+

const LEVELS = [
  // ── EUROPE (1-5) ──
  {
    id: 1, region: 'europe', country: 'spain',
    grid: 6, pieceCount: 4, moves: 20, timeLimit: 0,
    targets: { score: 300, clearObstacles: 0 },
    obstacles: [], walls: [],
  },
  {
    id: 2, region: 'europe', country: 'france',
    grid: 6, pieceCount: 4, moves: 18, timeLimit: 0,
    targets: { score: 500, clearObstacles: 0 },
    obstacles: [], walls: [],
  },
  {
    id: 3, region: 'europe', country: 'italy',
    grid: 6, pieceCount: 5, moves: 20, timeLimit: 0,
    targets: { score: 700, clearObstacles: 2 },
    obstacles: [[2,2,'cordillera'],[3,3,'cordillera']], walls: [],
  },
  {
    id: 4, region: 'europe', country: 'germany',
    grid: 6, pieceCount: 5, moves: 18, timeLimit: 0,
    targets: { score: 900, clearObstacles: 3 },
    obstacles: [[1,1,'cordillera'],[4,1,'cordillera'],[2,4,'corriente']], walls: [],
  },
  {
    id: 5, region: 'europe', country: 'greece',
    grid: 6, pieceCount: 5, moves: 22, timeLimit: 0,
    targets: { score: 1100, clearObstacles: 4 },
    obstacles: [[0,2,'cordillera'],[5,2,'cordillera'],[2,4,'corriente'],[3,4,'corriente']], walls: [],
  },

  // ── AMERICAS (6-10) ──
  {
    id: 6, region: 'americas', country: 'mexico',
    grid: 7, pieceCount: 4, moves: 22, timeLimit: 0,
    targets: { score: 1300, clearObstacles: 0 },
    obstacles: [], walls: [[0,0],[6,0],[0,6],[6,6]],
  },
  {
    id: 7, region: 'americas', country: 'brazil',
    grid: 7, pieceCount: 5, moves: 20, timeLimit: 0,
    targets: { score: 1600, clearObstacles: 3 },
    obstacles: [[2,2,'cordillera'],[4,2,'cordillera'],[3,4,'cordillera']],
    walls: [[0,0],[6,0],[0,6],[6,6]],
  },
  {
    id: 8, region: 'americas', country: 'usa',
    grid: 7, pieceCount: 5, moves: 20, timeLimit: 0,
    targets: { score: 1900, clearObstacles: 4 },
    obstacles: [[1,2,'cordillera'],[5,2,'cordillera'],[3,1,'corriente'],[3,5,'corriente']],
    walls: [[3,3]],
  },
  {
    id: 9, region: 'americas', country: 'peru',
    grid: 7, pieceCount: 5, moves: 18, timeLimit: 0,
    targets: { score: 2200, clearObstacles: 5 },
    obstacles: [[2,1,'cordillera'],[4,1,'cordillera'],[1,4,'corriente'],[5,4,'corriente'],[3,3,'cordillera']],
    walls: [[0,3],[6,3]],
  },
  {
    id: 10, region: 'americas', country: 'argentina',
    grid: 7, pieceCount: 5, moves: 22, timeLimit: 0,
    targets: { score: 2600, clearObstacles: 6 },
    obstacles: [
      [1,1,'cordillera'],[3,1,'cordillera'],[5,1,'cordillera'],
      [1,5,'corriente'],[3,5,'corriente'],[5,5,'corriente'],
    ],
    walls: [[3,3]],
  },

  // ── ASIA (11-15) ──
  {
    id: 11, region: 'asia', country: 'japan',
    grid: 7, pieceCount: 5, moves: 20, timeLimit: 0,
    targets: { score: 3000, clearObstacles: 4 },
    obstacles: [[2,0,'corriente'],[4,0,'corriente'],[1,3,'cordillera'],[5,3,'cordillera']],
    walls: [[0,0],[6,0],[0,6],[6,6]],
  },
  {
    id: 12, region: 'asia', country: 'china',
    grid: 7, pieceCount: 6, moves: 20, timeLimit: 0,
    targets: { score: 3400, clearObstacles: 5 },
    obstacles: [[2,2,'niebla'],[4,2,'niebla'],[3,3,'cordillera'],[1,5,'niebla'],[5,5,'niebla']],
    walls: [[3,0],[3,6]],
  },
  {
    id: 13, region: 'asia', country: 'india',
    grid: 7, pieceCount: 6, moves: 18, timeLimit: 0,
    targets: { score: 3800, clearObstacles: 6 },
    obstacles: [
      [1,1,'niebla'],[5,1,'niebla'],[2,2,'corriente'],
      [4,2,'corriente'],[1,5,'cordillera'],[5,5,'cordillera'],
    ],
    walls: [[3,3]],
  },
  {
    id: 14, region: 'asia', country: 'thailand',
    grid: 7, pieceCount: 6, moves: 20, timeLimit: 0,
    targets: { score: 4200, clearObstacles: 7 },
    obstacles: [
      [0,2,'niebla'],[6,2,'niebla'],[2,0,'cordillera'],
      [4,0,'cordillera'],[2,6,'corriente'],[4,6,'corriente'],[3,3,'niebla'],
    ],
    walls: [[0,0],[6,0],[0,6],[6,6]],
  },
  {
    id: 15, region: 'asia', country: 'turkey',
    grid: 7, pieceCount: 6, moves: 18, timeLimit: 0,
    targets: { score: 4800, clearObstacles: 8 },
    obstacles: [
      [1,1,'niebla'],[3,1,'cordillera'],[5,1,'niebla'],
      [0,3,'corriente'],[6,3,'corriente'],[1,5,'cordillera'],
      [3,5,'niebla'],[5,5,'cordillera'],
    ],
    walls: [[3,3]],
  },

  // ── AFRICA (16-20) ──
  {
    id: 16, region: 'africa', country: 'morocco',
    grid: 8, pieceCount: 5, moves: 22, timeLimit: 0,
    targets: { score: 5500, clearObstacles: 5 },
    obstacles: [
      [2,2,'cordillera'],[5,2,'cordillera'],[1,5,'corriente'],
      [4,5,'corriente'],[6,5,'cordillera'],
    ],
    walls: [[0,0],[7,0],[0,7],[7,7]],
  },
  {
    id: 17, region: 'africa', country: 'egypt',
    grid: 8, pieceCount: 6, moves: 20, timeLimit: 0,
    targets: { score: 6000, clearObstacles: 6 },
    obstacles: [
      [1,1,'niebla'],[6,1,'niebla'],[3,2,'corriente'],
      [4,2,'corriente'],[2,5,'cordillera'],[5,5,'cordillera'],
    ],
    walls: [[3,0],[4,0],[3,7],[4,7]],
  },
  {
    id: 18, region: 'africa', country: 'south_africa',
    grid: 8, pieceCount: 6, moves: 18, timeLimit: 0,
    targets: { score: 6800, clearObstacles: 8 },
    obstacles: [
      [1,1,'cordillera'],[3,1,'niebla'],[5,1,'cordillera'],
      [0,3,'corriente'],[7,3,'corriente'],[2,5,'niebla'],
      [4,5,'cordillera'],[6,5,'niebla'],
    ],
    walls: [[0,0],[7,0],[0,7],[7,7],[3,3],[4,4]],
  },
  {
    id: 19, region: 'africa', country: 'ethiopia',
    grid: 8, pieceCount: 6, moves: 18, timeLimit: 0,
    targets: { score: 7500, clearObstacles: 9 },
    obstacles: [
      [2,0,'niebla'],[5,0,'niebla'],[0,2,'corriente'],
      [7,2,'corriente'],[3,3,'cordillera'],[4,4,'cordillera'],
      [0,5,'niebla'],[7,5,'niebla'],[3,7,'corriente'],
    ],
    walls: [[3,0],[4,7]],
  },
  {
    id: 20, region: 'africa', country: 'kenya',
    grid: 8, pieceCount: 6, moves: 22, timeLimit: 0,
    targets: { score: 8500, clearObstacles: 12 },
    obstacles: [
      [1,1,'cordillera'],[3,1,'niebla'],[5,1,'corriente'],[6,1,'cordillera'],
      [0,3,'niebla'],[7,3,'corriente'],[2,3,'cordillera'],[5,3,'niebla'],
      [1,6,'corriente'],[3,6,'cordillera'],[5,6,'niebla'],[6,6,'cordillera'],
    ],
    walls: [],
  },

  // ── OCEANIA (21-25) ──
  {
    id: 21, region: 'oceania', country: 'australia',
    grid: 8, pieceCount: 6, moves: 20, timeLimit: 0,
    targets: { score: 9500, clearObstacles: 8 },
    obstacles: [
      [2,1,'cordillera'],[5,1,'cordillera'],[1,3,'niebla'],
      [6,3,'niebla'],[2,5,'corriente'],[5,5,'corriente'],
      [1,7,'cordillera'],[6,7,'cordillera'],
    ],
    walls: [[0,0],[7,0],[0,7],[7,7],[3,3],[4,4]],
  },
  {
    id: 22, region: 'oceania', country: 'new_zealand',
    grid: 8, pieceCount: 6, moves: 18, timeLimit: 0,
    targets: { score: 10500, clearObstacles: 9 },
    obstacles: [
      [1,0,'niebla'],[4,0,'corriente'],[6,0,'niebla'],
      [0,3,'cordillera'],[7,3,'cordillera'],[3,4,'niebla'],
      [4,4,'niebla'],[0,6,'corriente'],[7,6,'niebla'],
    ],
    walls: [[3,0],[4,0],[0,3],[7,3],[0,4],[7,4]],
  },
  {
    id: 23, region: 'oceania', country: 'fiji',
    grid: 8, pieceCount: 6, moves: 20, timeLimit: 0,
    targets: { score: 11500, clearObstacles: 10 },
    obstacles: [
      [1,1,'niebla'],[3,1,'corriente'],[5,1,'niebla'],
      [0,4,'cordillera'],[3,4,'niebla'],[4,4,'niebla'],[7,4,'cordillera'],
      [1,6,'corriente'],[3,6,'cordillera'],[5,6,'corriente'],
    ],
    walls: [[0,0],[7,0],[0,7],[7,7]],
  },
  {
    id: 24, region: 'oceania', country: 'hawaii',
    grid: 8, pieceCount: 6, moves: 18, timeLimit: 0,
    targets: { score: 13000, clearObstacles: 10 },
    obstacles: [
      [2,0,'corriente'],[5,0,'corriente'],[0,2,'niebla'],
      [7,2,'niebla'],[3,3,'cordillera'],[4,3,'cordillera'],
      [3,4,'cordillera'],[4,4,'cordillera'],[0,6,'niebla'],
      [7,6,'niebla'],
    ],
    walls: [[3,0],[4,0],[0,3],[7,3],[0,4],[7,4],[3,7],[4,7]],
  },
  {
    id: 25, region: 'oceania', country: 'philippines',
    grid: 8, pieceCount: 6, moves: 18, timeLimit: 0,
    targets: { score: 14500, clearObstacles: 11 },
    obstacles: [
      [1,1,'niebla'],[3,1,'corriente'],[5,1,'niebla'],
      [0,3,'cordillera'],[2,3,'niebla'],[5,3,'corriente'],[7,3,'cordillera'],
      [2,5,'niebla'],[4,5,'cordillera'],[6,5,'niebla'],
      [3,7,'corriente'],
    ],
    walls: [[3,3],[4,4]],
  },

  // ── SPECIALS (26-30) ──
  {
    id: 26, region: 'specials', country: 'antarctica',
    grid: 8, pieceCount: 6, moves: 16, timeLimit: 90,
    targets: { score: 16000, clearObstacles: 12 },
    obstacles: [
      [1,0,'niebla'],[3,0,'cordillera'],[5,0,'niebla'],
      [0,2,'corriente'],[7,2,'corriente'],[2,3,'cordillera'],
      [5,3,'niebla'],[2,5,'niebla'],[5,5,'cordillera'],
      [0,6,'corriente'],[7,6,'corriente'],[3,7,'niebla'],
    ],
    walls: [[0,0],[7,0],[0,7],[7,7],[3,3],[4,4]],
  },
  {
    id: 27, region: 'specials', country: 'iceland',
    grid: 8, pieceCount: 6, moves: 18, timeLimit: 0,
    targets: { score: 18000, clearObstacles: 14 },
    obstacles: [
      [0,0,'cordillera'],[2,0,'niebla'],[4,0,'corriente'],[6,0,'cordillera'],
      [1,2,'niebla'],[5,2,'niebla'],[0,4,'corriente'],
      [7,4,'corriente'],[2,6,'cordillera'],[5,6,'niebla'],
      [0,7,'niebla'],[3,7,'cordillera'],[5,7,'corriente'],[7,7,'niebla'],
    ],
    walls: [[3,3],[4,4],[3,4],[4,3]],
  },
  {
    id: 28, region: 'specials', country: 'silk_road',
    grid: 8, pieceCount: 6, moves: 16, timeLimit: 0,
    targets: { score: 20000, clearObstacles: 14 },
    obstacles: [
      [1,0,'niebla'],[3,0,'cordillera'],[5,0,'corriente'],[7,0,'niebla'],
      [0,2,'cordillera'],[7,2,'cordillera'],[2,3,'niebla'],
      [5,3,'niebla'],[2,5,'corriente'],[5,5,'corriente'],
      [0,6,'niebla'],[7,6,'niebla'],[3,7,'cordillera'],[5,7,'cordillera'],
    ],
    walls: [[2,2],[5,2],[2,5],[5,5]],
  },
  {
    id: 29, region: 'specials', country: 'transiberian',
    grid: 8, pieceCount: 6, moves: 15, timeLimit: 0,
    targets: { score: 22000, clearObstacles: 16 },
    obstacles: [
      [0,0,'niebla'],[2,0,'cordillera'],[4,0,'corriente'],[6,0,'niebla'],
      [1,2,'corriente'],[6,2,'cordillera'],[0,4,'niebla'],
      [7,4,'niebla'],[1,5,'cordillera'],[6,5,'corriente'],
      [0,7,'cordillera'],[2,7,'niebla'],[4,7,'corriente'],[6,7,'niebla'],
      [3,3,'cordillera'],[4,4,'niebla'],
    ],
    walls: [[3,0],[4,0],[0,3],[7,3],[0,4],[7,4],[3,7],[4,7]],
  },
  {
    id: 30, region: 'specials', country: 'amazon',
    grid: 8, pieceCount: 6, moves: 20, timeLimit: 0,
    targets: { score: 25000, clearObstacles: 20 },
    obstacles: [
      [0,0,'niebla'],[1,0,'cordillera'],[2,0,'niebla'],[3,0,'corriente'],
      [4,0,'niebla'],[5,0,'cordillera'],[6,0,'niebla'],[7,0,'corriente'],
      [0,7,'corriente'],[1,7,'niebla'],[2,7,'cordillera'],[3,7,'niebla'],
      [4,7,'corriente'],[5,7,'niebla'],[6,7,'cordillera'],[7,7,'niebla'],
      [3,3,'cordillera'],[4,3,'niebla'],[3,4,'niebla'],[4,4,'cordillera'],
    ],
    walls: [],
  },
];
