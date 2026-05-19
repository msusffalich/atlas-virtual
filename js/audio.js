// audio.js — Web Audio API procedural audio engine for Atlas Virtual

const AudioEngine = (() => {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let musicInterval = null;
  let volume = 0.7;
  let musicVolume = 0.25;
  let initialized = false;
  let currentRegion = 'europe';
  let _noiseBuffer = null;
  let step = 0;

  function init() {
    if (initialized) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volume, ctx.currentTime);
      masterGain.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.setValueAtTime(musicVolume, ctx.currentTime);
      musicGain.connect(ctx.destination);
      // Pre-allocate shared noise buffer
      const noiseSamples = Math.ceil(ctx.sampleRate * 0.5);
      _noiseBuffer = ctx.createBuffer(1, noiseSamples, ctx.sampleRate);
      const nd = _noiseBuffer.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      initialized = true;
    } catch(e) { console.warn('AudioContext not available:', e); }
  }

  function ensureInit() {
    if (!initialized) init();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function note(freq, start, dur, gain, type = 'sine', dest = null) {
    if (!ctx) return;
    const d = dest || masterGain;
    if (!d) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(g); g.connect(d);
    osc.start(start); osc.stop(start + dur + 0.05);
  }

  function noise(start, dur, gain, freq = 200, q = 8, dest = null) {
    if (!ctx || !_noiseBuffer) return;
    const d = dest || masterGain;
    if (!d) return;
    const src = ctx.createBufferSource();
    src.buffer = _noiseBuffer;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = freq;
    filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(filt); filt.connect(g); g.connect(d);
    src.start(start); src.stop(start + dur);
  }

  // ── Sound FX ──
  const sounds = {
    select() {
      ensureInit(); if (!ctx) return;
      note(660, ctx.currentTime, 0.07, 0.2, 'sine');
    },
    match() {
      ensureInit(); if (!ctx) return;
      const t = ctx.currentTime;
      [261.6, 329.6, 392.0].forEach((f, i) => note(f, t + i * 0.06, 0.18, 0.28, 'triangle'));
    },
    match4() {
      ensureInit(); if (!ctx) return;
      const t = ctx.currentTime;
      [392.0, 493.9, 587.3, 659.3].forEach((f, i) => note(f, t + i * 0.05, 0.22, 0.32, 'triangle'));
    },
    match5() {
      ensureInit(); if (!ctx) return;
      const t = ctx.currentTime;
      [523.2, 659.3, 783.9].forEach((f, i) => note(f, t + i * 0.07, 0.28, 0.36, 'square'));
      note(1046.5, t + 0.21, 0.38, 0.35, 'sine');
    },
    cascade() {
      ensureInit(); if (!ctx) return;
      const t = ctx.currentTime;
      [440, 660, 880, 1100].forEach((f, i) => note(f, t + i * 0.08, 0.12, 0.25, 'sine'));
    },
    obstacle_clear() {
      ensureInit(); if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.2);
      g.gain.setValueAtTime(0.4, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g); g.connect(masterGain);
      osc.start(t); osc.stop(t + 0.3);
    },
    invalid() {
      ensureInit(); if (!ctx) return;
      note(110, ctx.currentTime, 0.09, 0.25, 'square');
      note(90, ctx.currentTime + 0.07, 0.09, 0.2, 'square');
    },
    powerup() {
      ensureInit(); if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.45);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.28, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(g); g.connect(masterGain);
      osc.start(t); osc.stop(t + 0.6);
    },
    stamp_unlock() {
      // Special fanfare for passport stamp
      ensureInit(); if (!ctx) return;
      const t = ctx.currentTime;
      // Ascending fanfare
      [523.2, 587.3, 659.3, 783.9, 1046.5].forEach((f, i) =>
        note(f, t + i * 0.08, 0.3, 0.35, 'triangle'));
      // Chord at end
      [523.2, 659.3, 783.9, 1046.5].forEach(f =>
        note(f, t + 0.55, 0.6, 0.22, 'sine'));
      // Shimmer
      [1319, 1568, 2093].forEach((f, i) =>
        note(f, t + 0.55 + i * 0.05, 0.25, 0.12, 'sine'));
    },
    win() {
      ensureInit(); if (!ctx) return;
      const t = ctx.currentTime;
      [261.6, 293.7, 329.6, 349.2, 392.0, 440.0, 493.9, 523.2].forEach((f, i) =>
        note(f, t + i * 0.1, 0.25, 0.35, 'triangle'));
      [392.0, 440.0, 523.2, 659.3].forEach((f, i) =>
        note(f, t + (i + 4) * 0.1, 0.25, 0.2, 'sine'));
    },
    lose() {
      ensureInit(); if (!ctx) return;
      [440, 370, 311, 261.6].forEach((f, i) =>
        note(f, ctx.currentTime + i * 0.18, 0.3, 0.36, 'triangle'));
    },
  };

  // ── Regional music themes ──
  // Each theme matches a geographic region's character
  const themes = {
    europe: {
      // Waltz-like, C major, 80bpm, sine/triangle — refined, European
      scale: [523.2, 587.3, 659.3, 698.5, 784.0, 880.0, 987.8, 1046.5],
      bassScale: [65.4, 73.4, 82.4, 87.3, 98.0],
      bpm: 80, wave: 'sine', bassWave: 'triangle', padWave: 'sine', hasBeat: false,
    },
    americas: {
      // Rhythmic, G major, 95bpm, triangle + beat — energetic, Latin/North American
      scale: [392.0, 440.0, 493.9, 523.2, 587.3, 659.3, 739.9, 784.0],
      bassScale: [49.0, 55.0, 61.7, 65.4, 73.4],
      bpm: 95, wave: 'triangle', bassWave: 'triangle', padWave: 'sine', hasBeat: true,
    },
    asia: {
      // Pentatonic scale, 90bpm, sine with sustain — meditative, Eastern
      scale: [440.0, 493.9, 554.4, 659.3, 739.9, 880.0, 987.8, 1108.7],
      bassScale: [55.0, 61.7, 69.3, 82.4, 92.5],
      bpm: 90, wave: 'sine', bassWave: 'sine', padWave: 'sine', hasBeat: false,
    },
    africa: {
      // Syncopated, A minor, 108bpm, sawtooth + strong beat — vibrant, rhythmic
      scale: [440.0, 466.2, 523.2, 587.3, 622.3, 698.5, 784.0, 880.0],
      bassScale: [55.0, 61.7, 65.4, 73.4, 82.4],
      bpm: 108, wave: 'triangle', bassWave: 'sawtooth', padWave: 'triangle', hasBeat: true,
    },
    oceania: {
      // Flowing, D major, 85bpm, sine + pad — oceanic, open
      scale: [587.3, 659.3, 739.9, 783.9, 880.0, 987.8, 1108.7, 1174.7],
      bassScale: [73.4, 82.4, 92.5, 98.0, 110.0],
      bpm: 85, wave: 'sine', bassWave: 'triangle', padWave: 'sine', hasBeat: false,
    },
    specials: {
      // Chromatic tense, 130bpm, square + sawtooth — mysterious, epic
      scale: [311.1, 349.2, 370.0, 415.3, 466.2, 523.2, 554.4, 622.3],
      bassScale: [38.9, 43.7, 46.2, 51.9, 58.3],
      bpm: 130, wave: 'square', bassWave: 'sawtooth', padWave: 'square', hasBeat: true,
    },
  };

  const melodyPatterns = [
    [0, 2, 4, 5, 4, 2, 1, 0],
    [0, 2, 4, 7, 6, 4, 2, 0],
    [4, 5, 4, 2, 0, 2, 4, 5],
    [7, 5, 4, 2, 1, 0, 2, 4],
    [0, 0, 2, 4, 2, 4, 5, 7],
    [4, 2, 0, 2, 4, 5, 7, 5],
    [0, 4, 7, 4, 5, 2, 4, 0],
    [3, 5, 7, 5, 4, 2, 0, 2],
  ];

  const bassPatterns = [
    [0, 0, 2, 0, 2, 0, 0, 2],
    [0, 2, 0, 2, 3, 2, 0, 3],
    [0, 0, 0, 2, 0, 0, 2, 0],
    [0, 3, 2, 0, 3, 0, 2, 0],
  ];

  function getThemeForRegion(region) {
    return themes[region] || themes.europe;
  }

  function startMusic(region, levelId) {
    ensureInit(); if (!ctx) return;
    stopMusic();
    currentRegion = region || 'europe';
    step = 0;

    const theme = getThemeForRegion(currentRegion);
    const melPat = melodyPatterns[(levelId - 1) % melodyPatterns.length];
    const basPat = bassPatterns[(levelId - 1) % bassPatterns.length];
    const stepMs = (60 / theme.bpm) * 1000 * 0.5; // 8th note

    const melOffset = (levelId - 1) % 3;

    function playStep() {
      if (!ctx) return;
      const t = ctx.currentTime;
      const stepDur = (60 / theme.bpm) * 0.5;

      // Melody
      const melIdx = (melPat[(step % 8)] + melOffset) % theme.scale.length;
      note(theme.scale[melIdx], t, stepDur * 0.82, musicVolume * 0.9, theme.wave, musicGain);

      // Bass every 2 steps
      if (step % 2 === 0) {
        const basIdx = basPat[Math.floor(step / 2) % 8] % theme.bassScale.length;
        note(theme.bassScale[basIdx], t, stepDur * 1.6, musicVolume * 0.9, theme.bassWave, musicGain);
      }

      // Chord pad every 8 steps
      if (step % 8 === 0) {
        const root = theme.scale[0] * 0.5;
        const third = theme.scale[2] * 0.5;
        const fifth = theme.scale[4] * 0.5;
        [root, third, fifth].forEach(f =>
          note(f, t, stepDur * 7, musicVolume * 0.3, theme.padWave, musicGain));
      }

      // Beat (if theme has it)
      if (theme.hasBeat) {
        const s = step % 8;
        if (s === 0 || s === 4) {
          // Kick
          const k = ctx.createOscillator();
          const kg = ctx.createGain();
          k.type = 'sine';
          k.frequency.setValueAtTime(160, t);
          k.frequency.exponentialRampToValueAtTime(40, t + 0.12);
          kg.gain.setValueAtTime(musicVolume * 1.0, t);
          kg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
          k.connect(kg); kg.connect(musicGain);
          k.start(t); k.stop(t + 0.2);
        }
        if (s === 2 || s === 6) {
          noise(t, 0.12, musicVolume * 0.65, 1800, 3, musicGain);
        }
        noise(t, 0.04, musicVolume * 0.22, 8000, 15, musicGain);
      }

      step++;
    }

    playStep();
    musicInterval = setInterval(playStep, stepMs);
  }

  function stopMusic() {
    if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
  }

  function play(sound) {
    ensureInit(); if (!ctx) return;
    if (sounds[sound]) sounds[sound]();
  }

  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    if (masterGain) masterGain.gain.setValueAtTime(volume, ctx.currentTime);
  }

  function setMusicVolume(v) {
    musicVolume = Math.max(0, Math.min(1, v));
    if (musicGain) musicGain.gain.setValueAtTime(musicVolume, ctx.currentTime);
  }

  function stopAll() { stopMusic(); }

  return { init, play, setVolume, setMusicVolume, startMusic, stopMusic, stopAll };
})();
