// constants.js — Game configuration for Atlas Virtual: El Pasaporte del Explorador

const PIECE_TYPES = [
  { id: 0, name: 'sello',      color: '#e84040', glowColor: 'rgba(232,64,64,0.7)',   cssClass: 'piece-sello' },
  { id: 1, name: 'brujula',    color: '#c9a84c', glowColor: 'rgba(201,168,76,0.7)',  cssClass: 'piece-brujula' },
  { id: 2, name: 'carta',      color: '#3a9fd4', glowColor: 'rgba(58,159,212,0.7)',  cssClass: 'piece-carta' },
  { id: 3, name: 'topo',       color: '#4caf50', glowColor: 'rgba(76,175,80,0.7)',   cssClass: 'piece-topo' },
  { id: 4, name: 'astrolabio', color: '#9c4dcc', glowColor: 'rgba(156,77,204,0.7)',  cssClass: 'piece-astrolabio' },
  { id: 5, name: 'moneda',     color: '#e07820', glowColor: 'rgba(224,120,32,0.7)',  cssClass: 'piece-moneda' },
];

const OBSTACLE_TYPES = {
  cordillera: { id: 'cordillera', hp: 2, cssClass: 'obstacle-cordillera', name: 'Cordillera' },
  corriente:  { id: 'corriente',  hp: 1, cssClass: 'obstacle-corriente',  name: 'Corriente' },
  niebla:     { id: 'niebla',     hp: 1, cssClass: 'obstacle-niebla',     name: 'Niebla' },
};

const SPECIAL_TYPES = {
  explorador: { id: 'explorador', icon: '🧭', cssClass: 'special-explorador', minMatch: 4, effect: 'cross5' },
  tifon:      { id: 'tifon',      icon: '🌀', cssClass: 'special-tifon',      minMatch: 5, effect: 'rowcol' },
  magnetismo: { id: 'magnetismo', icon: '🧲', cssClass: 'special-magnetismo', minMatch: 'lt', effect: 'magnet' },
};

// Score constants
const SCORE_BASE  = 60;
const SCORE_4     = 150;
const SCORE_5     = 300;
const COMBO_MULT  = 1.5;

// Grid cell sizes per grid size
const GRID_SIZES  = { 6: 74, 7: 66, 8: 58 };

// Regions
const REGIONS = ['europe', 'americas', 'asia', 'africa', 'oceania', 'specials'];

const REGION_FLAGS = {
  europe:   '🌍',
  americas: '🌎',
  asia:     '🌏',
  africa:   '🌍',
  oceania:  '🌏',
  specials: '🗺️',
};
