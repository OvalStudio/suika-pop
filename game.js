// SUIKA POP! — Hand-Illustrated Orchard Physics Merge Engine
(() => {
  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const nextCanvas = document.getElementById('next-canvas');
  const nctx = nextCanvas.getContext('2d');
  const evoCanvas = document.getElementById('evo-canvas');
  const ectx = evoCanvas.getContext('2d');
  const onboardCanvas = document.getElementById('onboard-merge-canvas');
  const obctx = onboardCanvas.getContext('2d');
  const overFruitCanvas = document.getElementById('over-fruit-canvas');
  const ofctx = overFruitCanvas.getContext('2d');
  const jarFrame = document.getElementById('jar-frame');

  const W = 468;
  const H = 608;
  const WALL_L = 16;
  const WALL_R = W - 16;
  const FLOOR_Y = H - 16;
  const DROP_Y = 56;
  const DANGER_Y = 124;

  // 11 Distinct Hand-Illustrated Botanical Fruits
  const FRUITS = [
    { name: 'Blueberry',  r: 16,  pts: 4,    c1: '#7c8dff', c2: '#3f48cc', rim: '#242980', splash: '#6c7cff', kind: 'berry' },
    { name: 'Cherry',     r: 22,  pts: 10,   c1: '#ff5c7c', c2: '#c9184a', rim: '#6e0d27', splash: '#ff4d6d', kind: 'cherry' },
    { name: 'Strawberry', r: 29,  pts: 20,   c1: '#ff6666', c2: '#d62828', rim: '#7a1212', splash: '#ff5c5c', kind: 'strawberry' },
    { name: 'Tangerine',  r: 36,  pts: 38,   c1: '#ffad33', c2: '#eb6f00', rim: '#994400', splash: '#ff9f1c', kind: 'citrus' },
    { name: 'Lemon',      r: 44,  pts: 65,   c1: '#fff066', c2: '#eab308', rim: '#8f6b00', splash: '#fde047', kind: 'lemon' },
    { name: 'Crisp Apple',r: 52,  pts: 110,  c1: '#ff4757', c2: '#c1121f', rim: '#660708', splash: '#ff4d4d', kind: 'apple' },
    { name: 'Velvet Peach',r: 62, pts: 175,  c1: '#ffacc5', c2: '#ff5d8f', rim: '#9e264d', splash: '#ff8fab', kind: 'peach' },
    { name: 'Coconut',    r: 72,  pts: 270,  c1: '#b58468', c2: '#774936', rim: '#3f2317', splash: '#ddb892', kind: 'coconut' },
    { name: 'Pineapple',  r: 84,  pts: 420,  c1: '#ffd666', c2: '#e78b2f', rim: '#8c4b0e', splash: '#ffd166', kind: 'pineapple' },
    { name: 'Honeydew',   r: 96,  pts: 680,  c1: '#a7e8bd', c2: '#49a86e', rim: '#1f5c3a', splash: '#74c69d', kind: 'melon' },
    { name: 'King Melon', r: 112, pts: 1200, c1: '#34d163', c2: '#157a3c', rim: '#0a421f', splash: '#ff4d6d', kind: 'watermelon' }
  ];

  // Warm Marimba & Bubble-Pop Procedural Synthesizer
  const Sound = (() => {
    let ac = null;
    let muted = false;
    const SCALE = [392.0, 440.0, 493.9, 523.3, 587.3, 659.3, 784.0, 880.0, 1046.5, 1174.7, 1318.5];

    function ensure() {
      if (muted) return null;
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ac = new C();
      }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return ac;
    }

    function blip(f1, f2, dur, type = 'sine', peak = 0.14, delay = 0) {
      const c = ensure();
      if (!c) return;
      const t = c.currentTime + delay;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t);
      if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    }

    return {
      toggleMute() { muted = !muted; return muted; },
      drop() { blip(440, 265, 0.09, 'sine', 0.11); },
      bonk(intensity) {
        if (intensity < 95) return;
        blip(185 + Math.random() * 35, 110, 0.055, 'triangle', Math.min(0.07, intensity * 0.00017));
      },
      merge(tier, combo) {
        const f = SCALE[Math.min(SCALE.length - 1, tier + Math.min(combo - 1, 3))];
        blip(f * 0.72, f * 1.15, 0.08, 'sine', 0.14);
        blip(f, f * 1.01, 0.24, 'triangle', 0.15, 0.015);
        blip(f * 1.5, f * 1.5, 0.18, 'sine', 0.07, 0.035);
      },
      megaWatermelon() {
        [523.3, 659.3, 784.0, 1046.5, 1318.5].forEach((f, i) => blip(f, f * 1.02, 0.36, 'triangle', 0.14, i * 0.06));
      },
      shake() {
        blip(165, 92, 0.14, 'sawtooth', 0.09);
        blip(240, 128, 0.14, 'triangle', 0.09, 0.06);
      },
      bomb() {
        blip(340, 65, 0.22, 'sawtooth', 0.13);
        blip(620, 220, 0.15, 'triangle', 0.1);
      },
      over() {
        blip(392, 311, 0.2, 'triangle', 0.12, 0);
        blip(311, 233, 0.34, 'triangle', 0.12, 0.16);
      }
    };
  })();

  // Persistent Scores
  const save = { bestClassic: 0, bestRush: 0 };
  function loadSave(cb) {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['suika_pop_save_v1'], (r) => {
        if (r && r.suika_pop_save_v1) Object.assign(save, r.suika_pop_save_v1);
        cb();
      });
    } else {
      try {
        const raw = localStorage.getItem('suika_pop_save_v1');
        if (raw) Object.assign(save, JSON.parse(raw));
      } catch (_) {}
      cb();
    }
  }
  function persistSave() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ suika_pop_save_v1: save }).catch(() => {});
    }
    try { localStorage.setItem('suika_pop_save_v1', JSON.stringify(save)); } catch (_) {}
  }

  // DOM refs
  const screenTitle = document.getElementById('screen-title');
  const screenPlay = document.getElementById('screen-play');
  const uiModeTag = document.getElementById('ui-mode-tag');
  const uiScore = document.getElementById('ui-score');
  const uiBest = document.getElementById('ui-best');
  const uiTimer = document.getElementById('ui-timer');
  const rushTimerRow = document.getElementById('rush-timer-row');
  const uiEnergy = document.getElementById('ui-energy');
  const uiEnergyFill = document.getElementById('ui-energy-fill');
  const nextName = document.getElementById('next-name');
  const comboBanner = document.getElementById('combo-banner');
  const firstDropCue = document.getElementById('first-drop-cue');
  const overlayOver = document.getElementById('overlay-over');

  const btnShake = document.getElementById('toy-shake');
  const btnRainbow = document.getElementById('toy-rainbow');
  const btnBomb = document.getElementById('toy-bomb');

  // Sunlit Background Orchard Floating Fruit Motes
  let bgW = window.innerWidth;
  let bgH = window.innerHeight;
  const bgFruits = Array.from({ length: 14 }, (_, i) => ({
    tier: i % FRUITS.length,
    x: Math.random() * 1400,
    y: Math.random() * 900,
    vx: (Math.random() - 0.5) * 26,
    vy: -14 - Math.random() * 20,
    rot: Math.random() * 6.28,
    vRot: (Math.random() - 0.5) * 0.6,
    scale: 0.42 + Math.random() * 0.25
  }));

  function resizeBg() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bgW = window.innerWidth;
    bgH = window.innerHeight;
    bgCanvas.width = bgW * dpr;
    bgCanvas.height = bgH * dpr;
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeBg();
  window.addEventListener('resize', resizeBg);

  // Game State
  let inTitle = true;
  let mode = 'classic';
  let balls = [];
  let particles = [];
  let rings = [];
  let floatTexts = [];
  let nextId = 1;

  let score = 0;
  let maxTierReached = 0;
  let energy = 100;
  let rushTime = 90;
  let combo = 0;
  let comboTimer = 0;
  let worldTime = 0;
  let hitStop = 0;
  let jarShakeT = 0;
  let hasDroppedOnce = false;

  let pointerX = W / 2;
  let pointerY = DROP_Y;
  let currentTier = 0;
  let nextTier = 1;
  let armedRainbow = false;
  let armedBomb = false;
  let dropCooldown = 0;
  let dangerTimer = 0;
  let gameOver = false;

  function randomDropTier() {
    const r = Math.random();
    if (r < 0.28) return 0;
    if (r < 0.54) return 1;
    if (r < 0.76) return 2;
    if (r < 0.92) return 3;
    return 4;
  }

  // ==================== HAND-ILLUSTRATED FRUIT RENDERER ====================
  function drawFruitAt(c, x, y, r, tier, opts = {}) {
    const isRainbow = !!opts.isRainbow;
    const angle = opts.angle || 0;
    const sx = opts.scaleX || 1;
    const sy = opts.scaleY || 1;
    const panic = !!opts.panic;
    const excited = !!opts.excited;
    const squint = !!opts.squint;
    const blinking = !!opts.blinking;
    const lookX = opts.lookX ?? x;
    const lookY = opts.lookY ?? (y - 40);

    const f = FRUITS[Math.min(tier, FRUITS.length - 1)];

    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(sx, sy);

    // Warm contact shadow
    c.fillStyle = 'rgba(72, 32, 16, 0.14)';
    c.beginPath();
    c.arc(2, 4, r, 0, Math.PI * 2);
    c.fill();

    // Pineapple spiky emerald crown behind body
    if (!isRainbow && f.kind === 'pineapple') {
      c.fillStyle = '#2dc653';
      c.strokeStyle = '#14532d';
      c.lineWidth = 2.4;
      for (const a of [-0.48, -0.22, 0, 0.22, 0.48]) {
        c.save();
        c.rotate(a);
        c.beginPath();
        c.moveTo(-7, -r * 0.85);
        c.lineTo(0, -r * 1.24);
        c.lineTo(7, -r * 0.85);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
    }

    // Main Glossy Botanical Body
    const g = c.createRadialGradient(-r * 0.34, -r * 0.35, r * 0.08, 0, 0, r);
    if (isRainbow) {
      const h1 = (worldTime * 160) % 360;
      const h2 = (h1 + 125) % 360;
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.42, `hsl(${h1}, 95%, 64%)`);
      g.addColorStop(1, `hsl(${h2}, 90%, 52%)`);
    } else {
      g.addColorStop(0, f.c1);
      g.addColorStop(1, f.c2);
    }
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();

    // Unique Botanical Surface Textures per Fruit
    if (!isRainbow) {
      c.save();
      c.beginPath();
      c.arc(0, 0, r - 1.5, 0, Math.PI * 2);
      c.clip();

      if (f.kind === 'watermelon') {
        c.strokeStyle = 'rgba(9, 71, 30, 0.52)';
        c.lineWidth = r * 0.14;
        for (let k = -2; k <= 2; k++) {
          c.beginPath();
          c.moveTo(k * r * 0.38, -r);
          c.quadraticCurveTo(k * r * 0.54, 0, k * r * 0.38, r);
          c.stroke();
        }
      } else if (f.kind === 'strawberry') {
        c.fillStyle = 'rgba(255, 244, 178, 0.82)';
        for (let k = 0; k < 8; k++) {
          const a = k * 0.78 + 0.3;
          c.beginPath();
          c.ellipse(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, 2.3, 1.3, a, 0, Math.PI * 2);
          c.fill();
        }
      } else if (f.kind === 'pineapple') {
        c.strokeStyle = 'rgba(154, 72, 12, 0.25)';
        c.lineWidth = 2;
        for (let k = -r * 1.4; k <= r * 1.4; k += 20) {
          c.beginPath(); c.moveTo(k, -r); c.lineTo(k + r * 0.85, r); c.stroke();
          c.beginPath(); c.moveTo(k, r); c.lineTo(k + r * 0.85, -r); c.stroke();
        }
      } else if (f.kind === 'melon') {
        c.strokeStyle = 'rgba(255, 255, 255, 0.34)';
        c.lineWidth = 2.2;
        for (let k = -r * 1.4; k <= r * 1.4; k += 22) {
          c.beginPath(); c.moveTo(k, -r); c.lineTo(k + r * 0.7, r); c.stroke();
          c.beginPath(); c.moveTo(k, r); c.lineTo(k + r * 0.7, -r); c.stroke();
        }
      } else if (f.kind === 'coconut') {
        c.fillStyle = '#fff8ef';
        c.beginPath();
        c.arc(0, 0, r * 0.78, 0, Math.PI * 2);
        c.fill();
      } else if (f.kind === 'peach') {
        // Subtle peach cleft shadow
        c.strokeStyle = 'rgba(190, 42, 92, 0.28)';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(-r * 0.15, -r * 0.55, r * 0.55, 0.25, 1.25);
        c.stroke();
      } else if (f.kind === 'citrus' || f.kind === 'lemon') {
        // Subtle citrus pores
        c.fillStyle = 'rgba(255, 255, 255, 0.22)';
        for (let k = 0; k < 6; k++) {
          const a = k * 1.05 + 0.5;
          c.beginPath(); c.arc(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, 1.8, 0, Math.PI * 2); c.fill();
        }
      }
      c.restore();
    }

    // Crisp illustrated ink outline
    c.strokeStyle = isRainbow ? '#3d1e12' : f.rim;
    c.lineWidth = Math.max(2.2, r * 0.055);
    c.beginPath();
    c.arc(0, 0, r - 1, 0, Math.PI * 2);
    c.stroke();

    // Glossy 3D specular highlight pill
    c.fillStyle = 'rgba(255, 255, 255, 0.48)';
    c.beginPath();
    c.ellipse(-r * 0.34, -r * 0.36, r * 0.27, r * 0.13, -0.62, 0, Math.PI * 2);
    c.fill();

    // Botanical Stems, Leaf Caps & Royal Crown
    if (!isRainbow) {
      if (f.kind === 'cherry' || f.kind === 'apple') {
        c.strokeStyle = '#6b3e26';
        c.lineWidth = Math.max(2.4, r * 0.07);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(0, -r * 0.85);
        c.quadraticCurveTo(r * 0.1, -r * 1.18, r * 0.25, -r * 1.14);
        c.stroke();
      }
      if (f.kind === 'apple' || f.kind === 'citrus' || f.kind === 'peach' || f.kind === 'lemon') {
        c.fillStyle = '#38b000';
        c.strokeStyle = '#14532d';
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(r * 0.22, -r * 0.94, r * 0.24, r * 0.11, -0.4, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      } else if (f.kind === 'strawberry') {
        c.fillStyle = '#2dc653';
        c.strokeStyle = '#14532d';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-r * 0.38, -r * 0.82);
        c.lineTo(0, -r * 1.06);
        c.lineTo(r * 0.38, -r * 0.82);
        c.lineTo(0, -r * 0.72);
        c.closePath();
        c.fill();
        c.stroke();
      } else if (f.kind === 'watermelon') {
        // Golden Royal Crown with Ruby Gem (proportionally scaled for both giant melons & mini icons!)
        c.fillStyle = '#facc15';
        c.strokeStyle = '#78350f';
        c.lineWidth = Math.max(1.4, r * 0.032);
        c.beginPath();
        c.moveTo(-r * 0.24, -r * 0.88);
        c.lineTo(-r * 0.28, -r * 1.16);
        c.lineTo(-r * 0.1, -r * 1.0);
        c.lineTo(0, -r * 1.24);
        c.lineTo(r * 0.1, -r * 1.0);
        c.lineTo(r * 0.28, -r * 1.16);
        c.lineTo(r * 0.24, -r * 0.88);
        c.closePath();
        c.fill();
        c.stroke();
        c.fillStyle = '#e11d48';
        c.beginPath();
        c.arc(0, -r * 0.99, Math.max(1.8, r * 0.052), 0, Math.PI * 2);
        c.fill();
      }
    }

    // Expressive Living Kawaii Face
    const dx = lookX - x;
    const dy = lookY - y;
    const dAng = Math.atan2(dy, dx) - angle;
    const pupOff = Math.min(2.6, r * 0.06);
    const px = Math.cos(dAng) * pupOff;
    const py = Math.sin(dAng) * pupOff;

    const eyeSpan = r * 0.31;
    const eyeY = -r * 0.01;
    const eyeR = Math.max(2.3, r * 0.1);

    // Rosy cheeks (brighter when excited near a match!)
    c.fillStyle = excited ? 'rgba(255, 71, 126, 0.62)' : 'rgba(255, 110, 145, 0.42)';
    c.beginPath();
    c.ellipse(-eyeSpan * 1.48, eyeY + eyeR * 1.45, eyeR * 1.2, eyeR * 0.68, 0, 0, Math.PI * 2);
    c.ellipse(eyeSpan * 1.48, eyeY + eyeR * 1.45, eyeR * 1.2, eyeR * 0.68, 0, 0, Math.PI * 2);
    c.fill();

    // Eyes
    c.fillStyle = '#2b150e';
    c.strokeStyle = '#2b150e';
    c.lineWidth = Math.max(1.8, r * 0.055);
    c.lineCap = 'round';

    if (squint) {
      // > < impact squint!
      c.beginPath();
      c.moveTo(-eyeSpan - eyeR, eyeY - eyeR * 0.7); c.lineTo(-eyeSpan + eyeR * 0.6, eyeY); c.lineTo(-eyeSpan - eyeR, eyeY + eyeR * 0.7);
      c.moveTo(eyeSpan + eyeR, eyeY - eyeR * 0.7); c.lineTo(eyeSpan - eyeR * 0.6, eyeY); c.lineTo(eyeSpan + eyeR, eyeY + eyeR * 0.7);
      c.stroke();
    } else if (blinking) {
      c.beginPath();
      c.moveTo(-eyeSpan - eyeR, eyeY); c.lineTo(-eyeSpan + eyeR, eyeY);
      c.moveTo(eyeSpan - eyeR, eyeY); c.lineTo(eyeSpan + eyeR, eyeY);
      c.stroke();
    } else {
      c.beginPath();
      c.arc(-eyeSpan + px, eyeY + py, eyeR, 0, Math.PI * 2);
      c.arc(eyeSpan + px, eyeY + py, eyeR, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(-eyeSpan + px - eyeR * 0.32, eyeY + py - eyeR * 0.32, eyeR * 0.38, 0, Math.PI * 2);
      c.arc(eyeSpan + px - eyeR * 0.32, eyeY + py - eyeR * 0.32, eyeR * 0.38, 0, Math.PI * 2);
      c.fill();
    }

    // Mouth + nervous sweat drop
    if (panic) {
      c.fillStyle = '#ff4d6d';
      c.beginPath();
      c.arc(0, eyeY + eyeR * 2.1, eyeR * 0.85, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      // Animated sweat drop
      c.fillStyle = '#38bdf8';
      c.beginPath();
      c.arc(r * 0.54, -r * 0.32 + Math.sin(worldTime * 10) * 2, Math.max(2.5, r * 0.08), 0, Math.PI * 2);
      c.fill();
    } else if (excited) {
      // Big joyful open grin when near a matching twin!
      c.fillStyle = '#ff4d6d';
      c.beginPath();
      c.arc(0, eyeY + eyeR * 1.1, eyeR * 1.15, 0, Math.PI);
      c.closePath();
      c.fill();
      c.stroke();
    } else {
      c.beginPath();
      c.arc(0, eyeY + eyeR * 1.15, eyeR * 0.95, 0.2, Math.PI - 0.2);
      c.stroke();
    }

    c.restore();
  }

  // Render Live Onboarding Visual Strip (Real Illustrated Fruits!)
  function renderOnboardingArt() {
    // Merge Chain Visual: Cherry + Cherry = Strawberry -> ... -> King Melon!
    obctx.clearRect(0, 0, 540, 106);
    const pulse = 1 + Math.sin(worldTime * 4) * 0.05;

    // Pair merging
    drawFruitAt(obctx, 48, 56, 20, 1, { lookX: 98, lookY: 56, excited: true });
    obctx.fillStyle = '#3d1e12';
    obctx.font = '900 22px system-ui, sans-serif';
    obctx.textAlign = 'center';
    obctx.textBaseline = 'middle';
    obctx.fillText('+', 86, 56);
    drawFruitAt(obctx, 124, 56, 20, 1, { lookX: 48, lookY: 56, excited: true });
    obctx.fillText('=', 164, 56);

    // Progression chain
    drawFruitAt(obctx, 208, 56, 25 * pulse, 2, { lookX: 280, lookY: 44 });
    obctx.fillStyle = '#a15236';
    obctx.fillText('→', 252, 56);
    drawFruitAt(obctx, 294, 56, 28, 3, { lookX: 360, lookY: 44 });
    obctx.fillText('→', 338, 56);
    drawFruitAt(obctx, 384, 56, 31, 6, { lookX: 460, lookY: 44 });
    obctx.fillText('→', 432, 56);
    drawFruitAt(obctx, 486, 60, 35 * pulse, 10, { lookX: 486, lookY: 20, excited: true });
  }

  // Render Right Evolution Ladder using REAL Illustrated Fruit Portraits!
  function renderEvoCanvas() {
    ectx.clearRect(0, 0, 212, 516);
    const rowH = 46;
    for (let i = 0; i < FRUITS.length; i++) {
      const f = FRUITS[i];
      const y = 6 + i * rowH;
      const reached = i <= maxTierReached;

      ectx.fillStyle = reached ? '#fff1cc' : '#fff5e6';
      ectx.strokeStyle = reached ? '#d97706' : 'rgba(61, 30, 18, 0.16)';
      ectx.lineWidth = reached ? 2 : 1.5;
      ectx.beginPath();
      ectx.roundRect(4, y, 204, 40, 12);
      ectx.fill();
      ectx.stroke();

      // Actual illustrated mini fruit!
      const mr = Math.min(15, Math.max(9, 8.5 + i * 0.65));
      drawFruitAt(ectx, 28, y + 21, mr, i, { lookX: 80, lookY: y + 18 });

      ectx.fillStyle = '#3d1e12';
      ectx.font = '900 12px system-ui, sans-serif';
      ectx.textAlign = 'left';
      ectx.textBaseline = 'middle';
      ectx.fillText(f.name, 52, y + 20);

      ectx.fillStyle = reached ? '#ea580c' : '#a15236';
      ectx.font = '800 11px system-ui, sans-serif';
      ectx.textAlign = 'right';
      ectx.fillText(`+${f.pts}`, 198, y + 20);
    }
  }

  function drawNextPreview() {
    nctx.clearRect(0, 0, 96, 96);
    const f = FRUITS[nextTier];
    const pr = Math.min(34, Math.max(15, f.r * 0.72));
    drawFruitAt(nctx, 48, 52, pr, nextTier, { lookX: 48, lookY: 20 });
    nextName.textContent = f.name;
  }

  function updateUI() {
    uiScore.textContent = score.toLocaleString();
    const best = mode === 'classic' ? save.bestClassic : save.bestRush;
    uiBest.textContent = best.toLocaleString();
    document.getElementById('title-best-classic').textContent = save.bestClassic.toLocaleString();
    document.getElementById('title-best-rush').textContent = save.bestRush.toLocaleString();

    uiEnergy.textContent = `${Math.floor(energy)}%`;
    uiEnergyFill.style.width = `${Math.min(100, energy)}%`;

    btnShake.disabled = gameOver || energy < 30;
    btnRainbow.disabled = gameOver || (!armedRainbow && energy < 50);
    btnBomb.disabled = gameOver || (!armedBomb && (energy < 40 || balls.length === 0));
    btnRainbow.classList.toggle('armed', armedRainbow);
    btnBomb.classList.toggle('armed', armedBomb);

    drawNextPreview();
  }

  function setBanner(text, hot = false) {
    comboBanner.textContent = text;
    comboBanner.classList.toggle('hot', hot);
  }

  function startNewGame(newMode = mode) {
    inTitle = false;
    mode = newMode;
    balls = [];
    particles = [];
    rings = [];
    floatTexts = [];
    score = 0;
    maxTierReached = 0;
    energy = 100;
    rushTime = 90;
    combo = 0;
    comboTimer = 0;
    dropCooldown = 0;
    dangerTimer = 0;
    armedRainbow = false;
    armedBomb = false;
    gameOver = false;
    hasDroppedOnce = false;
    currentTier = randomDropTier();
    nextTier = randomDropTier();

    screenTitle.classList.add('hidden');
    screenPlay.classList.remove('hidden');
    uiModeTag.textContent = mode === 'rush' ? '90s RUSH' : 'CLASSIC';
    rushTimerRow.classList.toggle('hidden', mode !== 'rush');
    overlayOver.classList.add('hidden');
    firstDropCue.style.opacity = '1';
    setBanner(mode === 'rush' ? '90s FEVER RUSH: 2x Combo Points!' : 'Merge matching fruits to reach King Melon!', false);
    renderEvoCanvas();
    updateUI();
  }

  function showTitle() {
    inTitle = true;
    screenPlay.classList.add('hidden');
    screenTitle.classList.remove('hidden');
    updateUI();
  }

  function triggerGameOver(reason = 'JAR FULL') {
    if (gameOver) return;
    gameOver = true;
    armedBomb = false;
    armedRainbow = false;
    Sound.over();

    if (mode === 'classic' && score > save.bestClassic) save.bestClassic = score;
    if (mode === 'rush' && score > save.bestRush) save.bestRush = score;
    persistSave();

    document.getElementById('over-tag').textContent = reason;
    document.getElementById('over-title').textContent = maxTierReached >= 10 ? 'Watermelon Royalty!' : (score >= 2500 ? 'Orchard Master!' : 'Sweet Harvest!');
    document.getElementById('over-score').textContent = score.toLocaleString();
    document.getElementById('over-best').textContent = (mode === 'classic' ? save.bestClassic : save.bestRush).toLocaleString();
    document.getElementById('over-max-name').textContent = FRUITS[maxTierReached].name;

    ofctx.clearRect(0, 0, 94, 94);
    drawFruitAt(ofctx, 47, 52, 34, maxTierReached, { lookX: 47, lookY: 20, excited: true });

    overlayOver.classList.remove('hidden');
    updateUI();
  }

  function dropFruit() {
    if (inTitle || gameOver || dropCooldown > 0) return;
    hasDroppedOnce = true;
    firstDropCue.style.opacity = '0';

    const isWild = armedRainbow;
    const tier = currentTier;
    const r = isWild ? 25 : FRUITS[tier].r;
    const x = Math.max(WALL_L + r + 2, Math.min(WALL_R - r - 2, pointerX));

    balls.push({
      id: nextId++, tier, isRainbow: isWild,
      x, y: DROP_Y,
      vx: (Math.random() - 0.5) * 12, vy: 45,
      r, angle: 0, angVel: 0,
      scaleX: 0.88, scaleY: 1.14,
      age: 0, blink: 1.5 + Math.random() * 3, squintT: 0,
      merged: false
    });

    Sound.drop();
    dropCooldown = mode === 'rush' ? 0.24 : 0.35;
    if (isWild) armedRainbow = false;
    else { currentTier = nextTier; nextTier = randomDropTier(); }
    updateUI();
  }

  function triggerShakeJar() {
    if (inTitle || gameOver || energy < 30) return;
    energy -= 30;
    jarShakeT = 0.44;
    Sound.shake();
    for (const b of balls) {
      b.vx += (Math.random() - 0.5) * 500;
      b.vy -= 190 + Math.random() * 260;
      b.angVel += (Math.random() - 0.5) * 10;
      b.scaleX = 1.22; b.scaleY = 0.82;
      b.squintT = 0.28;
    }
    setBanner('JAR SHAKEN! Watch for chain merges!', true);
    updateUI();
  }

  function spawnSplash(x, y, color, count, speed = 190) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.85) * speed;
      particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        r: 2.8 + Math.random() * 4.5, life: 0.38 + Math.random() * 0.35, maxLife: 0.73, color
      });
    }
  }

  function handleMerge(a, b) {
    if (a.merged || b.merged) return;
    a.merged = true;
    b.merged = true;

    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    let targetTier = (a.isRainbow && !b.isRainbow) ? b.tier + 1 : ((b.isRainbow && !a.isRainbow) ? a.tier + 1 : a.tier + 1);

    combo += 1;
    comboTimer = 1.9;
    const rushMult = mode === 'rush' ? 2 : 1;
    const comboMult = 1 + Math.min(combo - 1, 8) * 0.35;

    if (targetTier >= FRUITS.length) {
      const jackpot = Math.round(5000 * rushMult * comboMult);
      score += jackpot;
      energy = 100;
      hitStop = 0.06;
      jarShakeT = 0.36;
      Sound.megaWatermelon();
      rings.push({ x: mx, y: my, r: 22, maxR: 230, color: '#ff477e', alpha: 1 });
      rings.push({ x: mx, y: my, r: 10, maxR: 165, color: '#facc15', alpha: 1 });
      ['#ff477e', '#facc15', '#2dc653', '#38bdf8', '#a855f7'].forEach(col => spawnSplash(mx, my, col, 14, 340));
      floatTexts.push({ x: mx, y: my, text: `ROYAL SUPERNOVA +${jackpot}!`, color: '#ff477e', life: 1.5, maxLife: 1.5, big: true });
      setBanner('DOUBLE KING MELON SUPERNOVA! +5,000!', true);
    } else {
      const f = FRUITS[targetTier];
      const gained = Math.round(f.pts * rushMult * comboMult);
      score += gained;
      energy = Math.min(100, energy + 7 + targetTier * 1.8 + (combo >= 2 ? 6 : 0));

      if (targetTier > maxTierReached) {
        maxTierReached = targetTier;
        renderEvoCanvas();
      }

      const nb = {
        id: nextId++, tier: targetTier, isRainbow: false,
        x: Math.max(WALL_L + f.r, Math.min(WALL_R - f.r, mx)),
        y: Math.min(FLOOR_Y - f.r, my),
        vx: (a.vx + b.vx) * 0.35,
        vy: Math.min(-60, (a.vy + b.vy) * 0.35 - 78),
        r: f.r, angle: 0, angVel: (Math.random() - 0.5) * 3,
        scaleX: 1.35, scaleY: 0.72, age: 0.5, blink: 2.0, squintT: 0, merged: false
      };
      balls.push(nb);

      for (const other of balls) {
        if (other === nb || other.merged) continue;
        const dx = other.x - mx, dy = other.y - my;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < f.r * 2.4) {
          const push = (1 - dist / (f.r * 2.4)) * 115;
          other.vx += (dx / dist) * push;
          other.vy += (dy / dist) * push;
        }
      }

      hitStop = targetTier >= 6 ? 0.032 : 0.016;
      if (targetTier >= 7) jarShakeT = 0.22;
      if (targetTier === 10) Sound.megaWatermelon();
      else Sound.merge(targetTier, combo);

      rings.push({ x: mx, y: my, r: f.r * 0.4, maxR: f.r * 1.9, color: f.splash, alpha: 0.9 });
      spawnSplash(mx, my, f.splash, 12 + targetTier * 2, 165 + targetTier * 18);
      spawnSplash(mx, my, '#ffffff', 5, 130);

      floatTexts.push({
        x: mx, y: my - f.r * 0.3,
        text: combo >= 2 ? `+${gained} x${combo}` : `+${gained}`,
        color: combo >= 2 ? '#e63956' : '#3d1e12',
        life: 0.95, maxLife: 0.95, big: targetTier >= 7 || combo >= 3
      });

      if (targetTier === 10) setBanner('KING MELON CRAFTED! LEGENDARY!', true);
      else if (combo >= 4) setBanner(`MEGA FEVER CHAIN x${combo}!`, true);
      else if (combo >= 2) setBanner(`COMBO x${combo} · ${f.name.toUpperCase()}!`, true);
    }

    if (mode === 'classic' && score > save.bestClassic) { save.bestClassic = score; persistSave(); }
    if (mode === 'rush' && score > save.bestRush) { save.bestRush = score; persistSave(); }
    updateUI();
  }

  // Exact raycast drop prediction down to highest fruit or floor!
  function computeDropLandingY(dropX, r) {
    let bestY = FLOOR_Y - r;
    for (const b of balls) {
      const dx = Math.abs(b.x - dropX);
      const sumR = b.r + r;
      if (dx < sumR) {
        const dy = Math.sqrt(sumR * sumR - dx * dx);
        const candY = b.y - dy;
        if (candY < bestY && candY > DROP_Y) bestY = candY;
      }
    }
    return bestY;
  }

  function update(dt) {
    worldTime += dt;

    // Animate sunlit Orchard background fruits
    for (const bf of bgFruits) {
      bf.x += bf.vx * dt;
      bf.y += bf.vy * dt;
      bf.rot += bf.vRot * dt;
      if (bf.y < -80) { bf.y = bgH + 80; bf.x = Math.random() * bgW; }
      if (bf.x < -80) bf.x = bgW + 80;
      if (bf.x > bgW + 80) bf.x = -80;
    }

    if (inTitle) {
      renderOnboardingArt();
      return;
    }

    if (jarShakeT > 0) {
      jarShakeT = Math.max(0, jarShakeT - dt);
      jarFrame.style.transform = `translate(${Math.sin(worldTime * 68) * (jarShakeT * 22)}px, ${Math.cos(worldTime * 54) * (jarShakeT * 12)}px)`;
    } else {
      jarFrame.style.transform = 'none';
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const rg = rings[i];
      rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 11); rg.alpha -= dt * 2.8;
      if (rg.alpha <= 0) rings.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const ft = floatTexts[i];
      ft.y -= 42 * dt; ft.life -= dt;
      if (ft.life <= 0) floatTexts.splice(i, 1);
    }

    if (gameOver) return;
    if (hitStop > 0) { hitStop = Math.max(0, hitStop - dt); return; }

    if (dropCooldown > 0) dropCooldown = Math.max(0, dropCooldown - dt);
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) { combo = 0; comboBanner.classList.remove('hot'); }
    }

    if (mode === 'rush') {
      rushTime -= dt;
      if (rushTime <= 0) { rushTime = 0; uiTimer.textContent = '00:00'; triggerGameOver('TIME UP'); return; }
      const m = Math.floor(rushTime / 60), s = Math.floor(rushTime % 60);
      uiTimer.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    const SUB = 4;
    const subDt = dt / SUB;
    const GRAVITY = 1040;

    for (let s = 0; s < SUB; s++) {
      for (const b of balls) {
        if (b.merged) continue;
        b.age += subDt;
        b.vy += GRAVITY * subDt;
        b.vx *= 0.996; b.vy *= 0.998;
        b.x += b.vx * subDt; b.y += b.vy * subDt;
        b.angle += b.angVel * subDt; b.angVel *= 0.985;
        b.scaleX += (1 - b.scaleX) * Math.min(1, subDt * 14);
        b.scaleY += (1 - b.scaleY) * Math.min(1, subDt * 14);
        if (b.squintT > 0) b.squintT = Math.max(0, b.squintT - subDt);
        b.blink -= subDt;
        if (b.blink < -0.11) b.blink = 2.0 + Math.random() * 3.2;

        if (b.x - b.r < WALL_L) {
          b.x = WALL_L + b.r;
          if (b.vx < -45) { b.scaleX = 0.88; b.scaleY = 1.12; }
          b.vx = Math.abs(b.vx) * 0.32;
        } else if (b.x + b.r > WALL_R) {
          b.x = WALL_R - b.r;
          if (b.vx > 45) { b.scaleX = 0.88; b.scaleY = 1.12; }
          b.vx = -Math.abs(b.vx) * 0.32;
        }
        if (b.y + b.r > FLOOR_Y) {
          const imp = b.vy;
          b.y = FLOOR_Y - b.r;
          if (imp > 120) {
            b.scaleX = 1.16; b.scaleY = 0.86;
            if (imp > 240) b.squintT = 0.16;
            if (s === 0) Sound.bonk(imp);
          }
          b.vy = -Math.abs(b.vy) * 0.22;
          b.vx *= 0.92;
          b.angVel = b.vx / b.r;
        }
      }

      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < balls.length; i++) {
          const a = balls[i];
          if (a.merged) continue;
          for (let j = i + 1; j < balls.length; j++) {
            const b = balls[j];
            if (b.merged) continue;
            const dx = b.x - a.x, dy = b.y - a.y;
            const minDist = a.r + b.r;
            const d2 = dx * dx + dy * dy;
            if (d2 < minDist * minDist) {
              const canMerge = (!a.isRainbow && !b.isRainbow && a.tier === b.tier) ||
                (a.isRainbow && !b.isRainbow) || (b.isRainbow && !a.isRainbow);
              if (canMerge) { handleMerge(a, b); continue; }

              const dist = Math.sqrt(d2) || 0.001;
              const overlap = minDist - dist;
              const nx = dx / dist, ny = dy / dist;
              const invA = 1 / (a.r * a.r), invB = 1 / (b.r * b.r), invSum = invA + invB;
              const corr = overlap * 0.82;
              a.x -= nx * corr * (invA / invSum); a.y -= ny * corr * (invA / invSum);
              b.x += nx * corr * (invB / invSum); b.y += ny * corr * (invB / invSum);

              if (pass === 0) {
                const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
                const vn = rvx * nx + rvy * ny;
                if (vn < 0) {
                  const imp = (-(1 + 0.24) * vn) / invSum;
                  a.vx -= imp * nx * invA; a.vy -= imp * ny * invA;
                  b.vx += imp * nx * invB; b.vy += imp * ny * invB;
                  const tx = -ny, ty = nx;
                  const fric = (rvx * tx + rvy * ty) * 0.08;
                  a.vx += fric * tx * (invA / invSum); a.vy += fric * ty * (invA / invSum);
                  b.vx -= fric * tx * (invB / invSum); b.vy -= fric * ty * (invB / invSum);
                  a.angVel += (fric / a.r) * 0.3; b.angVel -= (fric / b.r) * 0.3;
                  if (-vn > 150) {
                    a.scaleX = 1.1; a.scaleY = 0.91; b.scaleX = 1.1; b.scaleY = 0.91;
                    if (-vn > 260) { a.squintT = 0.14; b.squintT = 0.14; }
                    if (s === 0) Sound.bonk(-vn);
                  }
                }
              }
            }
          }
        }
      }
    }

    balls = balls.filter(b => !b.merged);

    let inDanger = false;
    for (const b of balls) {
      if (b.age > 1.3 && b.y - b.r < DANGER_Y) { inDanger = true; break; }
    }
    if (inDanger) {
      dangerTimer += dt;
      if (dangerTimer >= 2.3) triggerGameOver('JAR OVERFLOW');
    } else {
      dangerTimer = Math.max(0, dangerTimer - dt * 2.5);
    }
  }

  function renderBackground() {
    const g = bgCtx.createRadialGradient(bgW * 0.25, bgH * 0.18, 40, bgW * 0.5, bgH * 0.5, Math.max(bgW, bgH));
    g.addColorStop(0, '#fff9ec');
    g.addColorStop(0.55, '#fce4c4');
    g.addColorStop(1, '#f7cda5');
    bgCtx.fillStyle = g;
    bgCtx.fillRect(0, 0, bgW, bgH);

    // Soft sunlit diagonal orchard rays
    bgCtx.save();
    bgCtx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    bgCtx.beginPath();
    bgCtx.moveTo(bgW * 0.1, 0); bgCtx.lineTo(bgW * 0.28, 0);
    bgCtx.lineTo(bgW * 0.05, bgH); bgCtx.lineTo(-bgW * 0.12, bgH);
    bgCtx.closePath(); bgCtx.fill();
    bgCtx.beginPath();
    bgCtx.moveTo(bgW * 0.52, 0); bgCtx.lineTo(bgW * 0.64, 0);
    bgCtx.lineTo(bgW * 0.36, bgH); bgCtx.lineTo(bgW * 0.22, bgH);
    bgCtx.closePath(); bgCtx.fill();
    bgCtx.restore();

    // Gently floating decorative fruits (subtle on play screen, joyful on title screen!)
    bgCtx.save();
    bgCtx.globalAlpha = inTitle ? 0.32 : 0.14;
    for (const bf of bgFruits) {
      drawFruitAt(bgCtx, bf.x, bf.y, FRUITS[bf.tier].r * bf.scale, bf.tier, { angle: bf.rot });
    }
    bgCtx.restore();
  }

  function renderGame() {
    // Crisp sunlit glass apothecary interior
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fffef9');
    bg.addColorStop(1, '#ffeed9');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle botanical polka pattern
    ctx.fillStyle = 'rgba(220, 155, 105, 0.09)';
    for (let gx = 40; gx < W; gx += 58) {
      for (let gy = 150; gy < H; gy += 58) {
        ctx.beginPath(); ctx.arc(gx + ((gy / 58) % 2) * 24, gy, 5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Fever Golden Rim Glow when chaining 2+ combos!
    if (combo >= 2) {
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${0.45 + 0.35 * Math.sin(worldTime * 12)})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, W - 10, H - 10);
      ctx.restore();
    }

    // Danger Overflow Line
    const dangerRatio = Math.min(1, dangerTimer / 2.3);
    ctx.save();
    ctx.strokeStyle = dangerRatio > 0 ? `rgba(225, 29, 72, ${0.5 + 0.5 * Math.sin(worldTime * 18)})` : 'rgba(180, 100, 70, 0.3)';
    ctx.lineWidth = dangerRatio > 0 ? 3 : 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(WALL_L, DANGER_Y); ctx.lineTo(WALL_R, DANGER_Y); ctx.stroke();
    ctx.setLineDash([]);
    if (dangerRatio > 0.05) {
      ctx.fillStyle = '#e11d48';
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`OVERFLOW IN ${(2.3 - dangerTimer).toFixed(1)}s`, WALL_R - 6, DANGER_Y - 7);
    }
    ctx.restore();

    // Precision Raycast Drop Guide + Ghost Landing Circle!
    if (!gameOver && !armedBomb) {
      const r = armedRainbow ? 25 : FRUITS[currentTier].r;
      const dx = Math.max(WALL_L + r + 2, Math.min(WALL_R - r - 2, pointerX));
      const landY = computeDropLandingY(dx, r);

      ctx.save();
      ctx.strokeStyle = armedRainbow ? 'rgba(168, 85, 247, 0.5)' : 'rgba(161, 82, 54, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 7]);
      ctx.beginPath(); ctx.moveTo(dx, DROP_Y + r); ctx.lineTo(dx, landY); ctx.stroke();
      ctx.setLineDash([]);

      // Predicted landing footprint circle
      ctx.strokeStyle = armedRainbow ? 'rgba(168, 85, 247, 0.4)' : 'rgba(230, 57, 86, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(dx, landY, r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      if (dropCooldown <= 0.1) {
        drawFruitAt(ctx, dx, DROP_Y, r, currentTier, { isRainbow: armedRainbow, lookX: dx, lookY: landY });
      }
    }

    // Fruits inside jar (with live matching-twin excitement detection!)
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      let excited = false;
      for (let j = 0; j < balls.length; j++) {
        if (i === j) continue;
        const o = balls[j];
        if (!b.isRainbow && !o.isRainbow && b.tier === o.tier) {
          if (Math.hypot(b.x - o.x, b.y - o.y) < b.r + o.r + 30) { excited = true; break; }
        }
      }
      const panic = b.y - b.r < DANGER_Y + 24 && b.age > 0.8;
      drawFruitAt(ctx, b.x, b.y, b.r, b.tier, {
        isRainbow: b.isRainbow, angle: b.angle,
        scaleX: b.scaleX, scaleY: b.scaleY,
        panic, excited, squint: b.squintT > 0, blinking: b.blink < 0,
        lookX: pointerX, lookY: pointerY
      });

      if (armedBomb && Math.hypot(pointerX - b.x, pointerY - b.y) < b.r) {
        ctx.save();
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }

    // Glass Tank Inner Specular Wall Highlights
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(WALL_L + 4, DANGER_Y + 12); ctx.lineTo(WALL_L + 4, FLOOR_Y - 12); ctx.stroke();
    ctx.restore();

    // Rings, Splash Particles & Score Popups
    for (const rg of rings) {
      ctx.save(); ctx.strokeStyle = rg.color; ctx.globalAlpha = Math.max(0, rg.alpha);
      ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (const p of particles) {
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    for (const ft of floatTexts) {
      ctx.save(); ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = ft.big ? '900 22px system-ui, sans-serif' : '900 16px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.strokeText(ft.text, ft.x, ft.y); ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y); ctx.restore();
    }
  }

  // Inputs & Wiring
  function getCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * (W / rect.width), y: (e.clientY - rect.top) * (H / rect.height) };
  }

  canvas.addEventListener('mousemove', (e) => {
    const pt = getCoords(e);
    pointerX = pt.x; pointerY = pt.y;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || inTitle || gameOver) return;
    const pt = getCoords(e);
    pointerX = pt.x; pointerY = pt.y;

    if (armedBomb) {
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (Math.hypot(pt.x - b.x, pt.y - b.y) <= b.r + 6) {
          Sound.bomb();
          jarShakeT = 0.2;
          spawnSplash(b.x, b.y, FRUITS[b.tier].splash, 20, 240);
          rings.push({ x: b.x, y: b.y, r: 8, maxR: b.r * 2.2, color: '#e11d48', alpha: 1 });
          floatTexts.push({ x: b.x, y: b.y, text: 'POPPED!', color: '#e11d48', life: 0.9, maxLife: 0.9 });
          balls.splice(i, 1);
          armedBomb = false;
          setBanner('Fruit popped! Ready to drop!', false);
          updateUI();
          return;
        }
      }
      return;
    }
    dropFruit();
  });

  window.addEventListener('keydown', (e) => {
    if (inTitle) {
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); startNewGame('classic'); }
      return;
    }
    if (e.code === 'Space') { e.preventDefault(); dropFruit(); }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') pointerX = Math.max(WALL_L + 20, pointerX - 28);
    if (e.code === 'ArrowRight' || e.code === 'KeyD') pointerX = Math.min(WALL_R - 20, pointerX + 28);
    if (e.code === 'KeyS') triggerShakeJar();
    if (e.code === 'KeyW') btnRainbow.click();
    if (e.code === 'KeyB') btnBomb.click();
    if (e.code === 'KeyR') startNewGame(mode);
    if (e.code === 'Escape') showTitle();
  });

  document.getElementById('btn-start-classic').addEventListener('click', () => startNewGame('classic'));
  document.getElementById('btn-start-rush').addEventListener('click', () => startNewGame('rush'));
  document.getElementById('btn-home').addEventListener('click', showTitle);
  document.getElementById('btn-over-menu').addEventListener('click', showTitle);
  document.getElementById('btn-restart').addEventListener('click', () => startNewGame(mode));
  document.getElementById('btn-play-again').addEventListener('click', () => startNewGame(mode));
  document.getElementById('btn-mute').addEventListener('click', () => {
    const m = Sound.toggleMute();
    document.getElementById('ico-vol-on').classList.toggle('hidden', m);
    document.getElementById('ico-vol-off').classList.toggle('hidden', !m);
  });

  btnShake.addEventListener('click', triggerShakeJar);
  btnRainbow.addEventListener('click', () => {
    if (gameOver) return;
    if (armedRainbow) { armedRainbow = false; energy = Math.min(100, energy + 50); }
    else if (energy >= 50) {
      energy -= 50; armedRainbow = true; armedBomb = false;
      setBanner('WILD ORB ARMED — merges with ANY fruit!', true);
    }
    updateUI();
  });
  btnBomb.addEventListener('click', () => {
    if (gameOver || balls.length === 0) return;
    if (armedBomb) { armedBomb = false; energy = Math.min(100, energy + 40); setBanner('Fruit Pop cancelled.', false); }
    else if (energy >= 40) {
      energy -= 40; armedBomb = true; armedRainbow = false;
      setBanner('FRUIT POP ARMED — click any fruit to zap it!', true);
    }
    updateUI();
  });

  // Boot onto the Animated Orchard Onboarding Screen!
  loadSave(() => {
    updateUI();
    renderOnboardingArt();
    let lastT = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      update(dt);
      renderBackground();
      if (!inTitle) renderGame();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  });
})();
