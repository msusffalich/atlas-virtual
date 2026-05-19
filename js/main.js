// main.js — State machine and screen management for Atlas Virtual

let currentGame = null;

function showOnly(screenName) {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  const target = document.getElementById('screen-' + screenName);
  if (target) target.classList.remove('hidden');
}

function getProgress() {
  try {
    return JSON.parse(localStorage.getItem('atlasvirtual_progress') || '{}');
  } catch(e) { return {}; }
}

function isLevelUnlocked(levelId) {
  if (levelId === 1) return true;
  const progress = getProgress();
  return !!(progress[levelId - 1]?.completed);
}

function isCountryUnlocked(countryId) {
  const progress = getProgress();
  return Object.values(progress).some(p => p.country === countryId && p.completed);
}

// ── Level Select ──
function buildLevelCards() {
  const container = document.getElementById('level-grid');
  if (!container) return;
  container.innerHTML = '';
  const progress = getProgress();

  REGIONS.forEach(region => {
    const regionLevels = LEVELS.filter(l => l.region === region);
    if (!regionLevels.length) return;

    // Region header
    const header = document.createElement('div');
    header.className = 'region-header';
    header.innerHTML = `
      <span class="region-flag">${REGION_FLAGS[region] || '🗺️'}</span>
      <span class="region-name">${t('region_' + region)}</span>
    `;
    container.appendChild(header);

    // Region level cards row
    const row = document.createElement('div');
    row.className = 'region-row';
    regionLevels.forEach(lvl => {
      const unlocked = isLevelUnlocked(lvl.id);
      const data = progress[lvl.id] || { stars: 0 };
      const card = document.createElement('div');
      card.className = 'level-card' + (unlocked ? '' : ' locked') + (data.stars === 3 ? ' perfect' : '');
      card.dataset.level = lvl.id;

      const country = ATLAS_MAP?.[lvl.country];
      const flag = country?.flag || '🌍';
      let starsHtml = '';
      for (let i = 1; i <= 3; i++) {
        starsHtml += `<span class="card-star ${i <= data.stars ? 'earned' : ''}">★</span>`;
      }

      card.innerHTML = `
        <div class="card-flag">${flag}</div>
        <div class="card-level-num">${t('level')} ${lvl.id}</div>
        <div class="card-stars">${starsHtml}</div>
        ${unlocked ? '' : `<div class="card-locked-icon">🔒</div>`}
        ${data.score ? `<div class="card-score">${data.score.toLocaleString()}</div>` : ''}
      `;

      if (unlocked) {
        card.addEventListener('click', () => startLevel(lvl.id));
      }
      row.appendChild(card);
    });
    container.appendChild(row);
  });
}

function startLevel(levelId) {
  if (currentGame) { currentGame.stop(); currentGame = null; }
  showOnly('game');
  applyI18n();

  const levelLabelEl = document.getElementById('hud-level');
  if (levelLabelEl) levelLabelEl.textContent = `${t('level')} ${levelId}`;

  const cfg = LEVELS[levelId - 1];
  const movesLabel = document.getElementById('hud-moves-label');
  if (movesLabel) movesLabel.textContent = cfg.timeLimit > 0 ? t('time') : t('moves');

  currentGame = new Game();
  currentGame.start(levelId);
}

// ── Passport ──
function buildPassport() {
  const tabsContainer = document.getElementById('passport-tabs');
  const contentContainer = document.getElementById('passport-content');
  if (!tabsContainer || !contentContainer) return;

  tabsContainer.innerHTML = '';
  contentContainer.innerHTML = '';

  REGIONS.forEach((region, idx) => {
    const tab = document.createElement('button');
    tab.className = 'passport-tab' + (idx === 0 ? ' active' : '');
    tab.dataset.region = region;
    tab.textContent = REGION_FLAGS[region] || region;
    tab.title = t('region_' + region);
    tab.addEventListener('click', () => {
      document.querySelectorAll('.passport-tab').forEach(t2 => t2.classList.remove('active'));
      tab.classList.add('active');
      showPassportRegion(region);
    });
    tabsContainer.appendChild(tab);
  });

  showPassportRegion(REGIONS[0]);
}

function showPassportRegion(region) {
  const contentContainer = document.getElementById('passport-content');
  if (!contentContainer) return;
  contentContainer.innerHTML = '';

  const regionLevels = LEVELS.filter(l => l.region === region);
  const title = document.createElement('h3');
  title.className = 'passport-region-title';
  title.textContent = `${REGION_FLAGS[region]} ${t('region_' + region)}`;
  contentContainer.appendChild(title);

  const grid = document.createElement('div');
  grid.className = 'passport-stamps-grid';

  regionLevels.forEach(lvl => {
    const countryId = lvl.country;
    const card = ATLAS_MAP?.[countryId];
    const unlocked = isCountryUnlocked(countryId);

    const stamp = document.createElement('div');
    stamp.className = 'passport-stamp' + (unlocked ? ' earned' : ' locked');

    if (unlocked && card) {
      stamp.innerHTML = `
        <div class="stamp-flag">${card.flag}</div>
        <div class="stamp-name">${getCountryName(countryId)}</div>
        <div class="stamp-level">${t('level')} ${lvl.id}</div>
      `;
      stamp.style.setProperty('--stamp-color', card.color || '#c9a84c');
      stamp.addEventListener('click', () => showCountryCard(countryId));
    } else {
      stamp.innerHTML = `
        <div class="stamp-locked-icon">🔒</div>
        <div class="stamp-level">${t('level')} ${lvl.id}</div>
      `;
    }
    grid.appendChild(stamp);
  });

  contentContainer.appendChild(grid);
}

function showCountryCard(countryId) {
  const card = ATLAS_MAP?.[countryId];
  if (!card) return;

  const langMap = { ES: 'nameES', EN: 'nameEN', FR: 'nameFR' };
  const nameKey = langMap[getLang()] || 'nameEN';
  const factLangSuffix = getLang();

  document.getElementById('country-flag').textContent = card.flag;
  document.getElementById('country-name').textContent = card[nameKey];
  document.getElementById('country-capital').textContent = `${t('capital')}: ${card.capital}`;
  document.getElementById('country-landmark').textContent = card.landmark;

  const fact1El = document.getElementById('country-fact1');
  const fact2El = document.getElementById('country-fact2');
  const fact3El = document.getElementById('country-fact3');
  const label1El = document.getElementById('fact1-label');
  const label2El = document.getElementById('fact2-label');
  const label3El = document.getElementById('fact3-label');

  if (label1El) label1El.textContent = t('fact1Label');
  if (label2El) label2El.textContent = t('fact2Label');
  if (label3El) label3El.textContent = t('fact3Label');
  if (fact1El) fact1El.textContent = card[`fact1${factLangSuffix}`] || card.fact1EN;
  if (fact2El) fact2El.textContent = card[`fact2${factLangSuffix}`] || card.fact2EN;
  if (fact3El) fact3El.textContent = card[`fact3${factLangSuffix}`] || card.fact3EN;

  // Country accent color
  const cardEl = document.getElementById('screen-country');
  if (cardEl && card.color) {
    cardEl.style.setProperty('--country-accent', card.color);
  }

  showOnly('country');
}

function applyBestScore() {
  const progress = getProgress();
  let best = 0;
  Object.values(progress).forEach(p => { if (p.score > best) best = p.score; });
  const el = document.getElementById('menu-best-score');
  if (el) el.textContent = best > 0 ? `${t('highScore')}: ${best.toLocaleString()}` : '';
}

// ── How to Play builder ──
function buildHowToPlay() {
  const container = document.getElementById('how-content');
  if (!container) return;
  container.innerHTML = '';

  function makeSection(titleKey) {
    const sec = document.createElement('div');
    sec.className = 'how-section';
    sec.innerHTML = `<h3>${t(titleKey)}</h3>`;
    container.appendChild(sec);
    return sec;
  }

  // Pieces
  const piecesSection = makeSection('howToPlayPieces');
  const pieceGrid = document.createElement('div');
  pieceGrid.className = 'how-pieces';
  PIECE_TYPES.forEach(pt => {
    const capName = pt.name.charAt(0).toUpperCase() + pt.name.slice(1);
    const nameKey = 'piece' + capName;
    const descKey = nameKey + 'Desc';
    const item = document.createElement('div');
    item.className = 'how-piece-item how-piece-item--wide';
    item.innerHTML = `
      <div class="piece-el ${pt.cssClass} how-preview"></div>
      <div class="how-piece-info">
        <span class="how-piece-name" style="color:${pt.color}">${t(nameKey)}</span>
        <span class="how-piece-desc">${t(descKey)}</span>
      </div>
    `;
    pieceGrid.appendChild(item);
  });
  piecesSection.appendChild(pieceGrid);

  // Obstacles
  const obstSection = makeSection('howToPlayObstacles');
  const obstGrid = document.createElement('div');
  obstGrid.className = 'how-pieces';
  const obstColors = { cordillera: '#8899aa', corriente: '#3a9fd4', niebla: '#aab8c8' };
  ['cordillera', 'corriente', 'niebla'].forEach(type => {
    const capType = type.charAt(0).toUpperCase() + type.slice(1);
    const nameKey = 'obst' + capType;
    const descKey = nameKey + 'Desc';
    const item = document.createElement('div');
    item.className = 'how-piece-item how-piece-item--wide';
    item.innerHTML = `
      <div class="obstacle-el obstacle-${type} how-preview"></div>
      <div class="how-piece-info">
        <span class="how-piece-name" style="color:${obstColors[type]}">${t(nameKey)}</span>
        <span class="how-piece-desc">${t(descKey)}</span>
      </div>
    `;
    obstGrid.appendChild(item);
  });
  obstSection.appendChild(obstGrid);

  // Specials
  const specSection = makeSection('howToPlaySpecials');
  const specGrid = document.createElement('div');
  specGrid.className = 'how-pieces';
  const specColors = { explorador: '#c9a84c', tifon: '#3a9fd4', magnetismo: '#9c4dcc' };
  Object.values(SPECIAL_TYPES).forEach(sp => {
    const capId = sp.id.charAt(0).toUpperCase() + sp.id.slice(1);
    const nameKey = 'spec' + capId;
    const descKey = nameKey + 'Desc';
    const item = document.createElement('div');
    item.className = 'how-piece-item how-piece-item--wide';
    item.innerHTML = `
      <div class="piece-el piece-brujula special-${sp.id} how-preview">
        <span class="special-icon">${sp.icon}</span>
      </div>
      <div class="how-piece-info">
        <span class="how-piece-name" style="color:${specColors[sp.id]}">${t(nameKey)}</span>
        <span class="how-piece-desc">${t(descKey)}</span>
      </div>
    `;
    specGrid.appendChild(item);
  });
  specSection.appendChild(specGrid);

  // Scoring
  const scoringSection = makeSection('howToPlayScoring');
  scoringSection.innerHTML += `
    <ul class="how-rules">
      <li>${t('scoringBase')}</li>
      <li>${t('scoringCombo')}</li>
      <li>${t('scoringStars')}</li>
    </ul>
  `;

  // Tips
  const tipsSection = makeSection('howToPlayTips');
  const tipsList = document.createElement('ul');
  tipsList.className = 'how-rules how-rules--tips';
  for (let i = 1; i <= 4; i++) {
    const li = document.createElement('li');
    li.textContent = t('tip' + i);
    tipsList.appendChild(li);
  }
  tipsSection.appendChild(tipsList);

  // Controls
  const ctrlSection = makeSection('howToPlayControls');
  const ctrlGrid = document.createElement('div');
  ctrlGrid.className = 'how-ctrl-grid';
  const ctrlItems = [
    { icon: '🖱️', titleKey: 'ctrlMouseTitle',    descKey: 'ctrlMouseDesc' },
    { icon: '📱', titleKey: 'ctrlTouchTitle',    descKey: 'ctrlTouchDesc' },
    { icon: '⌨️', titleKey: 'ctrlKeyboardTitle', descKey: 'ctrlKeyboardDesc' },
    { icon: '🎮', titleKey: 'ctrlGamepadTitle',  descKey: 'ctrlGamepadDesc' },
  ];
  ctrlItems.forEach(({ icon, titleKey, descKey }) => {
    const card = document.createElement('div');
    card.className = 'how-ctrl-card';
    card.innerHTML = `
      <div class="how-ctrl-icon">${icon}</div>
      <div class="how-ctrl-title">${t(titleKey)}</div>
      <div class="how-ctrl-desc">${t(descKey)}</div>
    `;
    ctrlGrid.appendChild(card);
  });
  ctrlSection.appendChild(ctrlGrid);
}

// ── MainMenu ──
const MainMenu = {
  init() {
    AudioEngine.init();

    // Language buttons
    // Sync active state with current language detected on load
    document.querySelectorAll('.lang-btn').forEach(b => {
      b.classList.toggle('active', (b.dataset.lang || '').toUpperCase() === getLang());
    });

    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        setLang(lang);
        applyI18n();
        buildLevelCards();
        applyBestScore();
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
      });
    });
    document.querySelectorAll('.lang-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === getLang());
    });

    // Menu buttons
    document.getElementById('btn-play')?.addEventListener('click', () => {
      AudioEngine.init();
      showOnly('levels');
      buildLevelCards();
    });
    document.getElementById('btn-passport')?.addEventListener('click', () => {
      showOnly('passport');
      buildPassport();
    });
    document.getElementById('btn-how')?.addEventListener('click', () => {
      showOnly('how');
      buildHowToPlay();
    });
    document.getElementById('btn-back-how')?.addEventListener('click', () => showOnly('menu'));
    document.getElementById('btn-back-levels')?.addEventListener('click', () => showOnly('menu'));
    document.getElementById('btn-back-passport')?.addEventListener('click', () => showOnly('menu'));
    document.getElementById('btn-back-country')?.addEventListener('click', () => {
      showOnly('passport');
      buildPassport();
    });

    // Pause
    document.getElementById('btn-pause')?.addEventListener('click', () => {
      if (currentGame) currentGame.pause();
    });
    document.getElementById('btn-resume')?.addEventListener('click', () => {
      if (currentGame) currentGame.resume();
    });
    document.getElementById('btn-restart-pause')?.addEventListener('click', () => {
      if (currentGame) { showOnly('game'); currentGame.restart(); }
    });
    document.getElementById('btn-menu-pause')?.addEventListener('click', () => {
      if (currentGame) { currentGame.stop(); currentGame = null; }
      showOnly('menu');
      applyI18n();
    });

    // Complete screen
    document.getElementById('btn-next-level')?.addEventListener('click', (e) => {
      const levelId = parseInt(e.currentTarget.dataset.level);
      if (levelId) startLevel(levelId);
    });
    document.getElementById('btn-view-country')?.addEventListener('click', () => {
      if (currentGame?.levelConfig?.country) {
        showCountryCard(currentGame.levelConfig.country);
      }
    });
    document.getElementById('btn-menu-complete')?.addEventListener('click', () => {
      if (currentGame) { currentGame.stop(); currentGame = null; }
      showOnly('menu');
      applyI18n();
      applyBestScore();
    });
    document.getElementById('btn-levels-complete')?.addEventListener('click', () => {
      showOnly('levels');
      buildLevelCards();
    });

    // Fail screen
    document.getElementById('btn-retry')?.addEventListener('click', () => {
      if (currentGame) { showOnly('game'); currentGame.restart(); }
    });
    document.getElementById('btn-menu-fail')?.addEventListener('click', () => {
      if (currentGame) { currentGame.stop(); currentGame = null; }
      showOnly('menu');
      applyI18n();
    });
    document.getElementById('btn-levels-fail')?.addEventListener('click', () => {
      showOnly('levels');
      buildLevelCards();
    });

    applyI18n();
    applyBestScore();
    showOnly('menu');

    // Animated compass watermark on menu
    animateMenuCompass();
  }
};

function animateMenuCompass() {
  const compass = document.getElementById('menu-compass');
  if (!compass) return;
  let angle = 0;
  const tick = () => {
    angle += 0.12;
    compass.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

document.addEventListener('DOMContentLoaded', () => {
  MainMenu.init();
});
