// i18n.js — Internationalization for Atlas Virtual: El Pasaporte del Explorador

const I18N = {
  ES: {
    title: 'Atlas Virtual',
    subtitle: 'El Pasaporte del Explorador',
    play: 'JUGAR',
    passport: 'MI PASAPORTE',
    howToPlay: '¿CÓMO JUGAR?',
    back: 'VOLVER',
    selectLevel: 'Seleccionar Nivel',
    score: 'Puntos',
    moves: 'Movimientos',
    time: 'Tiempo',
    levelComplete: '¡Destino Alcanzado!',
    levelFailed: '¡Expedición Fallida!',
    tryAgain: 'Reintentar',
    nextLevel: 'Siguiente Destino',
    mainMenu: 'Menú Principal',
    paused: 'Pausa',
    resume: 'Continuar',
    restart: 'Reiniciar',
    highScore: 'Récord',
    locked: 'Bloqueado',
    level: 'Niv.',
    newStamp: '¡NUEVO SELLO!',
    viewCountry: 'Ver Destino',
    yourPassport: 'Tu Pasaporte',
    countryCard: 'Tarjeta de País',
    go: '¡ADELANTE!',
    seconds: 's',
    targetScore: 'Puntuación objetivo',
    targetClear: 'Obstáculos a eliminar',
    // Regions
    region_europe: 'Europa',
    region_americas: 'Las Américas',
    region_asia: 'Asia',
    region_africa: 'África',
    region_oceania: 'Oceanía',
    region_specials: 'Rutas Especiales',
    // Country card labels
    fact1Label: '🎭 Curiosidad Cultural',
    fact2Label: '🍽️ Gastronomía',
    fact3Label: '🗝️ Secreto Oculto',
    capital: 'Capital',
    // Piece names
    pieceSello: 'Sello Postal',
    pieceBrujula: 'Brújula',
    pieceCarta: 'Carta Náutica',
    pieceTopo: 'Mapa Topográfico',
    pieceAstrolabio: 'Astrolabio',
    pieceMoneda: 'Moneda del Viajero',
    // Obstacle names
    obstCordillera: 'Cordillera',
    obstCorriente: 'Corriente Oceánica',
    obstNiebla: 'Niebla Misteriosa',
    // Special names
    specExplorador: 'Explorador',
    specTifon: 'Tifón',
    specMagnetismo: 'Magnetismo',
    // Piece descriptions
    pieceSelloDesc: 'Sellos de colores de todo el mundo. Hacen +10 pts por combinación. Formas cuadradas, fáciles de alinear.',
    pieceBrujulaDesc: 'La brújula del viajero. +10 pts por combinación. Siempre señala el norte y el siguiente combo.',
    pieceCartaDesc: 'Cartas náuticas que guían por los mares. +10 pts por combinación. Forma pentagonal, fácil en cascadas.',
    pieceCartaDesc: 'Cartas náuticas que guían por los mares. +10 pts por combinación. Forma pentagonal, fácil en cascadas.',
    pieceTopoDesc: 'Mapas topográficos de montañas. +10 pts por combinación. Forma irregular de pico montañoso.',
    pieceAstrolabioDesc: 'El astrolabio, navegador de estrellas. +10 pts por combinación. Forma octogonal característica.',
    pieceMonedaDesc: 'Monedas de todos los continentes. +10 pts por combinación. Bronce brillante con efecto 3D.',
    // Obstacle descriptions
    obstCordilleraDesc: '2 HP — Necesita 2 combinaciones adyacentes para demolerse. Las montañas no ceden fácilmente.',
    obstCorrienteDesc: '1 HP — Cada 3 movimientos, empuja la pieza de abajo hacia abajo. ¡Interrumpe tus planes!',
    obstNieblaDesc: '1 HP — Oculta el tipo de pieza (muestra "?"). Destrúyela para revelar lo que hay debajo.',
    // Special descriptions
    specExploradorDesc: 'Se crea con 4 en línea. Elimina un patrón en cruz (5 celdas) al activarse.',
    specTifonDesc: 'Se crea con 5 en línea. ¡Elimina la fila Y la columna completa al instante!',
    specMagnetismoDesc: 'Se crea con forma L o T. Atrae todas las piezas del mismo tipo a la columna central.',
    // Scoring
    scoringBase: '3 piezas = 60 pts · 4 piezas = 150 pts · 5+ piezas = 300 pts',
    scoringCombo: 'Cada cascada multiplica por 1.5×. ¡3 cascadas = ×3.4!',
    scoringStars: '⭐ Alcanza objetivo · ⭐⭐ ×1.4 del objetivo · ⭐⭐⭐ ×2 con buen margen',
    // Tips
    tip1: 'Planifica desde arriba: las piezas caen y una combinación puede generar dos más abajo.',
    tip2: 'Las corrientes oceánicas se activan cada 3 movimientos. ¡Neutralízalas antes de que desordenen el tablero!',
    tip3: 'La niebla oculta piezas, pero sigue ahí. Usa el magnetismo para mover las piezas ocultas.',
    tip4: 'Guarda el Explorador y el Tifón para eliminar cordilleras agrupadas de un solo golpe.',
    // Controls
    howToPlayTitle: 'Cómo Explorar',
    howToPlayPieces: 'Herramientas del Viajero',
    howToPlayObstacles: 'Obstáculos Geográficos',
    howToPlaySpecials: 'Piezas Especiales',
    howToPlayScoring: 'Puntuación y Combos',
    howToPlayTips: 'Consejos del Explorador',
    howToPlayControls: 'Controles',
    ctrlMouseTitle: 'Ratón',
    ctrlMouseDesc: 'Haz clic en una pieza para seleccionarla (borde dorado). Luego clic en pieza adyacente para intercambiar. Sin combinación = movimiento cancelado.',
    ctrlTouchTitle: 'Pantalla Táctil',
    ctrlTouchDesc: 'Toca para seleccionar. Toca la pieza vecina, o desliza directamente desde cualquier pieza para intercambiar al instante.',
    ctrlKeyboardTitle: 'Teclado',
    ctrlKeyboardDesc: '← ↑ → ↓ mover cursor · Espacio/Enter confirmar · Escape cancelar o pausar · P pausar.',
    ctrlGamepadTitle: 'Mando',
    ctrlGamepadDesc: 'D-Pad o stick izquierdo mover · Botón A confirmar · Botón B cancelar · Start pausar.',
    // Explorer messages (shown on fail)
    explorerMessage: [
      '¡Los grandes exploradores también se pierden! ¡Inténtalo de nuevo!',
      '¡Magallanes tardó 3 años en circunnavegar el mundo. Tú lo lograrás antes!',
      '¡Marco Polo fracasó muchas veces antes de llegar a China!',
      '¡La brújula siempre señala el norte. Tú también encontrarás tu camino!',
      '¡Cada expedición fallida te enseña el camino correcto!',
      '¡Cristóbal Colón no sabía que era América, pero lo intentó igual!',
      '¡Amundsen llegó al Polo Sur sin GPS. Tú puedes con este nivel!',
      '¡Las tormentas fortalecen al navegante. ¡Zarpa de nuevo!',
    ],
  },

  EN: {
    title: 'Atlas Virtual',
    subtitle: 'The Explorer\'s Passport',
    play: 'PLAY',
    passport: 'MY PASSPORT',
    howToPlay: 'HOW TO PLAY',
    back: 'BACK',
    selectLevel: 'Select Level',
    score: 'Score',
    moves: 'Moves',
    time: 'Time',
    levelComplete: 'Destination Reached!',
    levelFailed: 'Expedition Failed!',
    tryAgain: 'Try Again',
    nextLevel: 'Next Destination',
    mainMenu: 'Main Menu',
    paused: 'Paused',
    resume: 'Resume',
    restart: 'Restart',
    highScore: 'Best',
    locked: 'Locked',
    level: 'Lvl.',
    newStamp: 'NEW STAMP!',
    viewCountry: 'View Destination',
    yourPassport: 'Your Passport',
    countryCard: 'Country Card',
    go: 'GO!',
    seconds: 's',
    targetScore: 'Target score',
    targetClear: 'Obstacles to clear',
    region_europe: 'Europe',
    region_americas: 'The Americas',
    region_asia: 'Asia',
    region_africa: 'Africa',
    region_oceania: 'Oceania',
    region_specials: 'Special Routes',
    fact1Label: '🎭 Cultural Curiosity',
    fact2Label: '🍽️ Gastronomy',
    fact3Label: '🗝️ Hidden Secret',
    capital: 'Capital',
    pieceSello: 'Postal Stamp',
    pieceBrujula: 'Compass',
    pieceCarta: 'Navigation Chart',
    pieceTopo: 'Topographic Map',
    pieceAstrolabio: 'Astrolabe',
    pieceMoneda: 'Traveler\'s Coin',
    obstCordillera: 'Mountain Range',
    obstCorriente: 'Ocean Current',
    obstNiebla: 'Mysterious Fog',
    specExplorador: 'Explorer',
    specTifon: 'Typhoon',
    specMagnetismo: 'Magnetism',
    pieceSelloDesc: 'Colorful stamps from around the world. +10 pts per match. Square shapes, easy to align.',
    pieceBrujulaDesc: 'The traveler\'s compass. +10 pts per match. Always points toward the next combo.',
    pieceCartaDesc: 'Navigation charts that guide through seas. +10 pts per match. Pentagonal shape, great in cascades.',
    pieceTopoDesc: 'Topographic maps of mountains. +10 pts per match. Irregular mountain peak shape.',
    pieceAstrolabioDesc: 'The astrolabe, star navigator. +10 pts per match. Distinctive octagonal shape.',
    pieceMonedaDesc: 'Coins from all continents. +10 pts per match. Brilliant bronze with 3D effect.',
    obstCordilleraDesc: '2 HP — Requires 2 adjacent matches to demolish. Mountains don\'t yield easily.',
    obstCorrienteDesc: '1 HP — Every 3 moves, pushes the piece below it down. Disrupts your plans!',
    obstNieblaDesc: '1 HP — Hides the piece type (shows "?"). Destroy it to reveal what\'s underneath.',
    specExploradorDesc: 'Created by 4 in a row. Clears a cross pattern (5 cells) when activated.',
    specTifonDesc: 'Created by 5 in a row. Instantly clears the full row AND column!',
    specMagnetismoDesc: 'Created by L or T shape. Attracts all pieces of the same type to the center column.',
    scoringBase: '3 pieces = 60 pts · 4 pieces = 150 pts · 5+ pieces = 300 pts',
    scoringCombo: 'Each cascade multiplies by 1.5×. 3 cascades = ×3.4!',
    scoringStars: '⭐ Reach target · ⭐⭐ ×1.4 of target · ⭐⭐⭐ ×2 with good margin',
    tip1: 'Plan from above: pieces fall and one match can generate two more below.',
    tip2: 'Ocean currents activate every 3 moves. Neutralize them before they scramble the board!',
    tip3: 'Fog hides pieces but they\'re still there. Use magnetism to move hidden pieces.',
    tip4: 'Save Explorer and Typhoon to clear clustered mountain ranges in one blow.',
    howToPlayTitle: 'How to Explore',
    howToPlayPieces: 'Traveler\'s Tools',
    howToPlayObstacles: 'Geographic Obstacles',
    howToPlaySpecials: 'Special Pieces',
    howToPlayScoring: 'Scoring & Combos',
    howToPlayTips: 'Explorer\'s Tips',
    howToPlayControls: 'Controls',
    ctrlMouseTitle: 'Mouse',
    ctrlMouseDesc: 'Click a piece to select it (gold border). Then click an adjacent piece to swap. No match = cancelled.',
    ctrlTouchTitle: 'Touchscreen',
    ctrlTouchDesc: 'Tap to select. Tap the adjacent piece, or swipe directly from any piece to swap instantly.',
    ctrlKeyboardTitle: 'Keyboard',
    ctrlKeyboardDesc: '← ↑ → ↓ move cursor · Space/Enter confirm · Escape cancel or pause · P pause.',
    ctrlGamepadTitle: 'Gamepad',
    ctrlGamepadDesc: 'D-Pad or left stick to move · A button confirm · B button cancel · Start pause.',
    explorerMessage: [
      'Great explorers get lost too! Try again!',
      'Magellan took 3 years to circumnavigate the Earth. You\'ll beat this level faster!',
      'Marco Polo failed many times before reaching China!',
      'The compass always points north. You\'ll find your way too!',
      'Every failed expedition teaches the right path!',
      'Columbus didn\'t know it was America, but he tried anyway!',
      'Amundsen reached the South Pole without GPS. You can beat this level!',
      'Storms make the navigator stronger. Set sail again!',
    ],
  },

  FR: {
    title: 'Atlas Virtuel',
    subtitle: 'Le Passeport de l\'Explorateur',
    play: 'JOUER',
    passport: 'MON PASSEPORT',
    howToPlay: 'COMMENT JOUER',
    back: 'RETOUR',
    selectLevel: 'Choisir Niveau',
    score: 'Points',
    moves: 'Mouvements',
    time: 'Temps',
    levelComplete: 'Destination Atteinte !',
    levelFailed: 'Expédition Échouée !',
    tryAgain: 'Réessayer',
    nextLevel: 'Prochaine Destination',
    mainMenu: 'Menu Principal',
    paused: 'Pause',
    resume: 'Reprendre',
    restart: 'Recommencer',
    highScore: 'Meilleur',
    locked: 'Verrouillé',
    level: 'Niv.',
    newStamp: 'NOUVEAU TAMPON !',
    viewCountry: 'Voir la Destination',
    yourPassport: 'Votre Passeport',
    countryCard: 'Carte du Pays',
    go: 'ALLEZ !',
    seconds: 's',
    targetScore: 'Score cible',
    targetClear: 'Obstacles à éliminer',
    region_europe: 'Europe',
    region_americas: 'Les Amériques',
    region_asia: 'Asie',
    region_africa: 'Afrique',
    region_oceania: 'Océanie',
    region_specials: 'Routes Spéciales',
    fact1Label: '🎭 Curiosité Culturelle',
    fact2Label: '🍽️ Gastronomie',
    fact3Label: '🗝️ Secret Caché',
    capital: 'Capitale',
    pieceSello: 'Timbre Postal',
    pieceBrujula: 'Boussole',
    pieceCarta: 'Carte Nautique',
    pieceTopo: 'Carte Topographique',
    pieceAstrolabio: 'Astrolabe',
    pieceMoneda: 'Pièce du Voyageur',
    obstCordillera: 'Chaîne de Montagnes',
    obstCorriente: 'Courant Océanique',
    obstNiebla: 'Brouillard Mystérieux',
    specExplorador: 'Explorateur',
    specTifon: 'Typhon',
    specMagnetismo: 'Magnétisme',
    pieceSelloDesc: 'Timbres colorés du monde entier. +10 pts par match. Formes carrées, faciles à aligner.',
    pieceBrujulaDesc: 'La boussole du voyageur. +10 pts par match. Pointe toujours vers le prochain combo.',
    pieceCartaDesc: 'Cartes nautiques guidant sur les mers. +10 pts par match. Forme pentagonale, excellente en cascades.',
    pieceTopoDesc: 'Cartes topographiques de montagnes. +10 pts par match. Forme irrégulière de pic montagneux.',
    pieceAstrolabioDesc: 'L\'astrolabe, navigateur des étoiles. +10 pts par match. Forme octogonale caractéristique.',
    pieceMonedaDesc: 'Pièces de tous les continents. +10 pts par match. Bronze brillant avec effet 3D.',
    obstCordilleraDesc: '2 PV — Nécessite 2 matchs adjacents pour être démolie. Les montagnes ne cèdent pas facilement.',
    obstCorrienteDesc: '1 PV — Tous les 3 coups, pousse la pièce en dessous vers le bas. Perturbe vos plans !',
    obstNieblaDesc: '1 PV — Cache le type de pièce (affiche "?"). Détruisez-la pour révéler ce qui se trouve dessous.',
    specExploradorDesc: 'Créé par 4 en ligne. Efface un motif en croix (5 cellules) quand activé.',
    specTifonDesc: 'Créé par 5 en ligne. Efface instantanément toute la ligne ET la colonne !',
    specMagnetismoDesc: 'Créé par forme L ou T. Attire toutes les pièces du même type vers la colonne centrale.',
    scoringBase: '3 pièces = 60 pts · 4 pièces = 150 pts · 5+ pièces = 300 pts',
    scoringCombo: 'Chaque cascade multiplie par 1.5×. 3 cascades = ×3.4 !',
    scoringStars: '⭐ Atteindre objectif · ⭐⭐ ×1.4 · ⭐⭐⭐ ×2 avec bonne marge',
    tip1: 'Planifiez par le haut : les pièces tombent et un match peut en générer deux en dessous.',
    tip2: 'Les courants océaniques s\'activent tous les 3 coups. Neutralisez-les avant qu\'ils ne brouillent le plateau !',
    tip3: 'Le brouillard cache les pièces mais elles sont toujours là. Utilisez le magnétisme pour déplacer les pièces cachées.',
    tip4: 'Gardez l\'Explorateur et le Typhon pour éliminer les chaînes de montagnes groupées d\'un seul coup.',
    howToPlayTitle: 'Comment Explorer',
    howToPlayPieces: 'Outils du Voyageur',
    howToPlayObstacles: 'Obstacles Géographiques',
    howToPlaySpecials: 'Pièces Spéciales',
    howToPlayScoring: 'Score & Combos',
    howToPlayTips: 'Conseils de l\'Explorateur',
    howToPlayControls: 'Contrôles',
    ctrlMouseTitle: 'Souris',
    ctrlMouseDesc: 'Cliquez une pièce pour la sélectionner (bordure dorée). Puis cliquez une pièce adjacente pour échanger. Sans combinaison = annulé.',
    ctrlTouchTitle: 'Écran Tactile',
    ctrlTouchDesc: 'Tapez pour sélectionner. Tapez la pièce voisine, ou glissez directement depuis n\'importe quelle pièce pour échanger instantanément.',
    ctrlKeyboardTitle: 'Clavier',
    ctrlKeyboardDesc: '← ↑ → ↓ déplacer curseur · Espace/Entrée confirmer · Échap annuler ou pause · P pause.',
    ctrlGamepadTitle: 'Manette',
    ctrlGamepadDesc: 'D-Pad ou stick gauche déplacer · Bouton A confirmer · Bouton B annuler · Start pause.',
    explorerMessage: [
      'Les grands explorateurs se perdent aussi ! Réessayez !',
      'Magellan a mis 3 ans à circumnaviguer la Terre. Vous battrez ce niveau plus vite !',
      'Marco Polo a échoué plusieurs fois avant d\'atteindre la Chine !',
      'La boussole pointe toujours vers le nord. Vous trouverez aussi votre chemin !',
      'Chaque expédition échouée enseigne le bon chemin !',
      'Colomb ne savait pas que c\'était l\'Amérique, mais il a essayé quand même !',
      'Amundsen a atteint le Pôle Sud sans GPS. Vous pouvez battre ce niveau !',
      'Les tempêtes renforcent le navigateur. Prenez la mer à nouveau !',
    ],
  },
};

const LANG_STORAGE_KEY = 'atlasvirtual_lang';

function detectInitialLang() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && I18N[saved]) return saved;
  } catch (e) {}
  try {
    const nav = (navigator.language || navigator.userLanguage || 'es').slice(0, 2).toUpperCase();
    if (I18N[nav]) return nav;
  } catch (e) {}
  return 'ES';
}

let currentLang = detectInitialLang();

function t(key, vars) {
  const lang = I18N[currentLang] || I18N.ES;
  let str = lang[key] !== undefined ? lang[key] : (I18N.ES[key] || key);
  if (vars) {
    Object.keys(vars).forEach(k => {
      str = str.replace(`{{${k}}}`, vars[k]);
    });
  }
  return str;
}

function setLang(lang) {
  if (!lang) return;
  const normalized = String(lang).toUpperCase();
  if (I18N[normalized]) {
    currentLang = normalized;
    try { localStorage.setItem(LANG_STORAGE_KEY, normalized); } catch (e) {}
    try { document.documentElement.setAttribute('lang', normalized.toLowerCase()); } catch (e) {}
  }
}

function getLang() {
  return currentLang;
}

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const val = t(key);
    if (el.tagName === 'INPUT' && el.placeholder !== undefined) {
      el.placeholder = val;
    } else {
      el.textContent = val;
    }
  });
}

function getCountryName(countryId) {
  const card = ATLAS_MAP?.[countryId];
  if (!card) return countryId;
  const langMap = { ES: 'nameES', EN: 'nameEN', FR: 'nameFR' };
  return card[langMap[currentLang] || 'nameEN'] || card.nameEN;
}
