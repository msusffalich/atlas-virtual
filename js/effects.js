// effects.js — Visual effects system for Atlas Virtual

const Effects = (() => {
  let container = null;
  let gridEl = null;

  function init(gridElement, effectsContainer) {
    gridEl = gridElement;
    container = effectsContainer || document.getElementById('effects-layer');
  }

  function spawnMatchParticles(px, py, color, count = 10) {
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const angle = (i / count) * Math.PI * 2;
      const dist = 28 + Math.random() * 38;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const size = 3 + Math.random() * 5;
      p.style.cssText = `
        left:${px}px; top:${py}px;
        width:${size}px; height:${size}px;
        background:${color};
        box-shadow: 0 0 ${size * 2}px ${color};
        border-radius:50%;
        position:absolute;
        pointer-events:none;
        z-index:1000;
        transform:translate(-50%,-50%);
        transition: transform 0.45s ease-out, opacity 0.45s ease-out;
      `;
      container.appendChild(p);
      requestAnimationFrame(() => {
        p.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.1)`;
        p.style.opacity = '0';
      });
      setTimeout(() => p.remove(), 480);
    }
  }

  function spawnScorePopup(px, py, points, combo) {
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'combo-popup';
    const comboStr = combo > 1 ? ` ×${combo}` : '';
    el.textContent = `+${points}${comboStr}`;
    el.style.cssText = `
      left:${px}px; top:${py}px;
      position:absolute;
      pointer-events:none;
      z-index:1001;
      font-family:'Cinzel', serif;
      font-size:${combo > 1 ? 18 : 14}px;
      font-weight:700;
      color:${combo > 2 ? '#c9a84c' : combo > 1 ? '#f4e8c1' : '#ffffff'};
      text-shadow: 0 0 10px currentColor, 1px 1px 2px rgba(0,0,0,0.8);
      transform:translate(-50%,-50%);
      transition: transform 0.7s ease-out, opacity 0.7s ease-out;
      white-space:nowrap;
    `;
    container.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transform = `translate(-50%, calc(-50% - 55px)) scale(1.15)`;
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 750);
  }

  function spawnObstaclePop(px, py, type) {
    if (!container) return;
    const icons = { cordillera: '⛰️', corriente: '🌊', niebla: '🌫️' };
    const el = document.createElement('div');
    el.className = 'obstacle-pop';
    el.textContent = icons[type] || '💥';
    el.style.cssText = `
      left:${px}px; top:${py}px;
      position:absolute;
      pointer-events:none;
      z-index:1002;
      font-size:26px;
      transform:translate(-50%,-50%) scale(0.5);
      transition: transform 0.4s cubic-bezier(.17,.67,.35,1.3), opacity 0.4s ease-out;
    `;
    container.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transform = 'translate(-50%,-50%) scale(1.5)';
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 450);
  }

  function spawnCascadeText(level) {
    const center = document.getElementById('center-message');
    if (!center) return;
    center.textContent = `×${level + 1}!`;
    center.style.cssText = `
      opacity:1;
      transform:scale(1.3);
      color:${level > 2 ? '#c9a84c' : '#f4e8c1'};
      text-shadow: 0 0 20px currentColor, 0 0 40px currentColor;
    `;
    center.classList.remove('hidden');
    setTimeout(() => {
      center.style.opacity = '0';
      center.style.transform = 'scale(0.8)';
      setTimeout(() => {
        center.textContent = '';
        center.classList.add('hidden');
        center.style.cssText = '';
      }, 400);
    }, 600);
  }

  function showWarningVignette(pct) {
    let vignette = document.getElementById('danger-vignette');
    if (!vignette) {
      vignette = document.createElement('div');
      vignette.id = 'danger-vignette';
      vignette.style.cssText = `
        position:fixed; inset:0; pointer-events:none; z-index:900;
        transition: opacity 0.5s;
      `;
      document.body.appendChild(vignette);
    }
    if (pct < 5) {
      vignette.style.background = `radial-gradient(ellipse at center, transparent 40%, rgba(200,120,0,0.45) 100%)`;
      vignette.style.opacity = '1';
      vignette.classList.add('pulse-danger');
    } else {
      vignette.style.opacity = '0';
      vignette.classList.remove('pulse-danger');
    }
  }

  function animatePieceMatch(el) {
    return new Promise(resolve => {
      if (!el) { resolve(); return; }
      el.classList.add('piece-match');
      el.addEventListener('animationend', () => resolve(), { once: true });
      setTimeout(resolve, 400);
    });
  }

  function animatePieceFall(el, fromRow, toRow) {
    if (!el) return Promise.resolve();
    const cellSize = parseInt(el.closest('.grid-cell')?.style.height || '66');
    const dy = (toRow - fromRow) * (cellSize + 3);
    el.style.transition = 'none';
    el.style.transform = `translateY(${-dy}px)`;
    return new Promise(resolve => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.transition = 'transform 0.22s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
          el.style.transform = 'translateY(0)';
          setTimeout(() => { el.style.transition = ''; el.style.transform = ''; resolve(); }, 250);
        });
      });
    });
  }

  function animatePieceEnter(el, row) {
    if (!el) return Promise.resolve();
    const cellSize = 66;
    const dy = (row + 1) * (cellSize + 3);
    el.style.transition = 'none';
    el.style.transform = `translateY(${-dy}px)`;
    el.style.opacity = '0';
    return new Promise(resolve => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.transition = 'transform 0.28s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.2s ease';
          el.style.transform = 'translateY(0)';
          el.style.opacity = '1';
          setTimeout(() => { el.style.transition = ''; el.style.transform = ''; el.style.opacity = ''; resolve(); }, 300);
        });
      });
    });
  }

  function animateSwap(el1, el2) {
    if (!el1 || !el2) return Promise.resolve();
    const r1 = el1.getBoundingClientRect();
    const r2 = el2.getBoundingClientRect();
    const dx = r2.left - r1.left;
    const dy = r2.top - r1.top;

    el1.style.transition = 'none';
    el2.style.transition = 'none';

    return new Promise(resolve => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el1.style.transition = 'transform 0.16s ease-in-out';
          el2.style.transition = 'transform 0.16s ease-in-out';
          el1.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
          el2.style.transform = `translate(${-dx}px, ${-dy}px) scale(1.08)`;
          setTimeout(() => {
            el1.style.transition = '';
            el2.style.transition = '';
            el1.style.transform = '';
            el2.style.transform = '';
            resolve();
          }, 180);
        });
      });
    });
  }

  function animateInvalidSwap(el) {
    if (!el) return Promise.resolve();
    return new Promise(resolve => {
      el.classList.add('shake');
      setTimeout(() => { el.classList.remove('shake'); resolve(); }, 400);
    });
  }

  function animateSpecialActivate(el, type) {
    if (!el) return Promise.resolve();
    return new Promise(resolve => {
      el.classList.add('special-activate');
      const colors = { explorador: '#c9a84c', tifon: '#3a9fd4', magnetismo: '#9c4dcc' };
      const color = colors[type] || '#c9a84c';
      const burst = document.createElement('div');
      burst.className = 'special-burst';
      burst.style.cssText = `
        position:absolute; inset:-28px;
        border-radius:50%;
        background:radial-gradient(circle, ${color}88, transparent 70%);
        animation: specialBurst 0.5s ease-out forwards;
        pointer-events:none;
        z-index:100;
      `;
      el.style.position = 'relative';
      el.appendChild(burst);
      setTimeout(() => {
        burst.remove();
        el.classList.remove('special-activate');
        resolve();
      }, 520);
    });
  }

  // Passport stamp reveal animation
  function animateStampUnlock(flag, countryName) {
    const reveal = document.getElementById('passport-stamp-reveal');
    const flagEl = document.getElementById('stamp-flag');
    const nameEl = document.getElementById('stamp-country-name');
    const badgeEl = document.getElementById('stamp-new-badge');

    if (!reveal) return;

    if (flagEl) flagEl.textContent = flag;
    if (nameEl) nameEl.textContent = countryName;
    if (badgeEl) badgeEl.textContent = t('newStamp');

    // Reset
    reveal.style.transform = 'scale(0) rotate(-15deg)';
    reveal.style.opacity = '0';
    reveal.style.transition = 'none';

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        reveal.style.transition = 'transform 0.55s cubic-bezier(0.17,0.67,0.35,1.5), opacity 0.35s ease';
        reveal.style.transform = 'scale(1) rotate(-3deg)';
        reveal.style.opacity = '1';
        // Settle
        setTimeout(() => {
          reveal.style.transition = 'transform 0.25s ease';
          reveal.style.transform = 'scale(1) rotate(0deg)';
        }, 560);
      });
    });
  }

  function animateNieblaReveal(cellEl) {
    const overlay = cellEl?.querySelector('.obstacle-niebla-overlay');
    if (!overlay) return;
    overlay.style.transition = 'opacity 0.4s ease-out';
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 420);
  }

  return {
    init,
    spawnMatchParticles,
    spawnScorePopup,
    spawnObstaclePop,
    spawnCascadeText,
    showWarningVignette,
    animatePieceMatch,
    animatePieceFall,
    animatePieceEnter,
    animateSwap,
    animateInvalidSwap,
    animateSpecialActivate,
    animateStampUnlock,
    animateNieblaReveal,
  };
})();
