// fireworks.js — Cyndraxx's fireworks, shared by Gren and Gemma's wedding (wedding.js) and the level-clear
// celebration (main.js). The FIRE button is a FIREWORK button there (`fwCanLaunch()`): each press sends a rocket
// from his mouth to a random point anywhere in the sky, where it bursts as one of `FW_TYPES` (peony,
// chrysanthemum, ring, golden willow, crossette, star, heart) in one of `FW_PALETTES`. Holding the button
// charges a bigger shell (`fwPress()` / `fwRelease()`, up to `FW_CHARGE_MS`; a growing ember at his mouth,
// `fwDrawCharge()`, is the only hint). Points per kind, more for a big shell and for quick doubles.
// The state is `fireworks`; call `fwReset()` before a show, `fwUpdate()` once per game step, `fwDraw()` to draw.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const FW_COOL = 18;                 // game steps between launches
const FW_CHARGE_MIN = 220;          // ms: a press shorter than this is a normal shell
const FW_CHARGE_MS = 1000;          // ms: held this long, the biggest shell
const FW_TYPES = [                  // name, points, weight
  { id: 'peony', name: 'PEONY', pts: 30, w: 3 },
  { id: 'chrys', name: 'CHRYSANTHEMUM', pts: 40, w: 2 },
  { id: 'ring', name: 'RING', pts: 40, w: 2 },
  { id: 'willow', name: 'GOLDEN WILLOW', pts: 50, w: 1.5 },
  { id: 'crossette', name: 'CROSSETTE', pts: 60, w: 1.3 },
  { id: 'star', name: 'STAR', pts: 70, w: 1.4 },
  { id: 'heart', name: 'HEART', pts: 80, w: 1.4 }
];
const FW_PALETTES = [               // main color, accent
  ['#ff2d78', '#ffc2da'], ['#00e5ff', '#d4fbff'], ['#86ff3c', '#eeffc8'], ['#ffd400', '#fff6b8'],
  ['#b44dff', '#ecd0ff'], ['#ff6a00', '#ffd2a0'], ['#ffffff', '#c4e4ff'], ['#00ffa8', '#c8fff0'],
  ['#ff3b3b', '#ffe0e0'], ['#4d82ff', '#d0ddff'], ['#ff4df0', '#ffd4fb'], ['#3dffef', '#ffe14d']
];

function fwFresh() { return { rockets: [], sparks: [], cool: 0, lastBurst: -999, combo: 0, clock: 0, holdStart: 0 }; }
let fireworks = fwFresh();
function fwReset() { fireworks = fwFresh(); }

function fwCanLaunch() { return wedCanFire() || faeCanFire() || (typeof epiCanFire === 'function' && epiCanFire()) || state === 'LEVEL_CELEBRATE'; }

// the FIREWORK button: pressed (charging) and released (launch)
function fwPress() { if (!fireworks.holdStart) fireworks.holdStart = performance.now(); }
function fwRelease() {
  const held = fireworks.holdStart ? performance.now() - fireworks.holdStart : 0;
  fireworks.holdStart = 0;
  fwLaunch(Math.max(0, Math.min(1, (held - FW_CHARGE_MIN) / (FW_CHARGE_MS - FW_CHARGE_MIN))));
}
function fwCharge() {
  if (!fireworks.holdStart || !fwCanLaunch()) return 0;
  return Math.max(0, Math.min(1, (performance.now() - fireworks.holdStart - FW_CHARGE_MIN) / (FW_CHARGE_MS - FW_CHARGE_MIN)));
}
function fwMouth() { return { x: dragon.x + 26, y: dragon.y - 8 }; }

function fwLaunch(power) {
  const F = fireworks;
  if (F.cool > 0 || !fwCanLaunch()) return;
  F.cool = FW_COOL;
  awCount('fireworks');
  const m = fwMouth();
  fwLaunchFrom(m.x, m.y, power, false);
  dragon.wingState = 1;
}
// a rocket from (x, y); npc: one of the epilogue's broodmates (no points, and only some of them whistle)
function fwLaunchFrom(x, y, power, npc) {
  const F = fireworks;
  let r = Math.random() * FW_TYPES.reduce((a, b) => a + b.w, 0), type = FW_TYPES[0];
  for (const ty of FW_TYPES) { r -= ty.w; if (r <= 0) { type = ty; break; } }
  let pal = FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)];
  let pal2 = FW_PALETTES[Math.floor(Math.random() * FW_PALETTES.length)];
  if (type.id === 'willow') pal = ['#ffcc55', '#fff1c0'];
  if (type.id === 'heart' && Math.random() < 0.6) pal = ['#ff3d7f', '#ffd0e4'];
  const m = { x: x, y: y };
  // a target anywhere in the sky, not too close to him
  const top = height * 0.07, bottom = Math.max(top + 80, (height - groundHeight) * 0.66);
  let tx = 0, ty = 0;
  for (let i = 0; i < 6; i++) {
    tx = width * 0.1 + Math.random() * width * 0.8;
    ty = top + Math.random() * (bottom - top);
    if (Math.hypot(tx - m.x, ty - m.y) > 110) break;
  }
  const dist = Math.hypot(tx - m.x, ty - m.y);
  F.rockets.push({ x: m.x, y: m.y, x0: m.x, y0: m.y, tx: tx, ty: ty, t: 0, dur: 26 + dist / 9 + power * 8,
                   arc: 20 + Math.random() * 30, type: type, pal: pal, pal2: pal2, power: power, npc: npc });
  if (!npc || Math.random() < 0.4) fwWhistle(power);
}

function fwUpdate() {
  const F = fireworks;
  F.clock++;
  if (F.cool > 0) F.cool--;
  F.rockets.forEach(k => {
    k.t++;
    const u = Math.min(1, k.t / k.dur), e = 1 - (1 - u) * (1 - u);
    const px = k.x, py = k.y;
    k.x = k.x0 + (k.tx - k.x0) * e;
    k.y = k.y0 + (k.ty - k.y0) * e - Math.sin(u * Math.PI) * k.arc;
    k.vx = k.x - px; k.vy = k.y - py;
    F.sparks.push({ x: k.x, y: k.y, vx: (Math.random() - 0.5) * 0.5, vy: 0.5, life: 18, max: 18, col: '#ffe2a0', g: 0.02, size: 1.6 + k.power });
    if (u >= 1) { k.done = true; fwBurst(k); }
  });
  F.rockets = F.rockets.filter(k => !k.done);
  F.sparks.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= p.drag || 0.982; p.vy *= p.drag || 0.982;
    p.life--;
    if (p.split && p.life === p.split) {
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4;
        F.sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, life: 42, max: 42, col: p.col2 || p.col, g: 0.03, size: 2.2 });
      }
      p.life = 0;
    }
  });
  F.sparks = F.sparks.filter(p => p.life > 0);
  if (F.sparks.length > 1600) F.sparks.splice(0, F.sparks.length - 1600);
}

function fwBurst(k) {
  const F = fireworks, ty = k.type.id;
  const s = 1 + k.power * 0.9;                 // a charged shell is up to nearly twice as wide
  const nk = 1 + k.power * 0.7;                // ...with more stars
  const life = Math.round(70 * (1 + k.power * 0.35));
  const add = (vx, vy, o) => F.sparks.push(Object.assign({ x: k.x, y: k.y, vx: vx, vy: vy, life: life, max: life, col: k.pal[0], g: 0.03, size: 2.8 + k.power * 1.2 }, o || {}));
  if (ty === 'peony') {
    const n = Math.round(70 * nk);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, sp = (3.0 + Math.random() * 0.8) * s; add(Math.cos(a) * sp, Math.sin(a) * sp, { col: i % 3 ? k.pal[0] : k.pal[1] }); }
  } else if (ty === 'chrys') {
    const n = Math.round(80 * nk);
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (1.2 + Math.random() * 2.6) * s; add(Math.cos(a) * sp, Math.sin(a) * sp, { col: k.pal[0], change: k.pal2[0], trail: true, twinkle: i % 2 === 0 }); }
  } else if (ty === 'ring') {
    const n = Math.round(60 * nk), tilt = Math.random() * Math.PI, sq = 0.45 + Math.random() * 0.4;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, rx = Math.cos(a) * 4.0 * s, ry = Math.sin(a) * 4.0 * s * sq;
      add(rx * Math.cos(tilt) - ry * Math.sin(tilt), rx * Math.sin(tilt) + ry * Math.cos(tilt), { col: i % 2 ? k.pal[0] : k.pal[1], g: 0.02, drag: 0.975 });
    }
    for (let i = 0; i < 16; i++) { const a = Math.random() * Math.PI * 2, sp = Math.random() * 1.4 * s; add(Math.cos(a) * sp, Math.sin(a) * sp, { col: k.pal2[0], size: 2.2 }); }
  } else if (ty === 'willow') {
    const n = Math.round(64 * nk);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, sp = (1.8 + Math.random() * 1.0) * s; add(Math.cos(a) * sp, Math.sin(a) * sp, { col: '#ffcc55', change: '#ff8a1e', life: life * 2, max: life * 2, g: 0.04, drag: 0.968, trail: true, twinkle: true, size: 2.2 + k.power }); }
  } else if (ty === 'crossette') {
    const n = Math.round(10 * nk);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; add(Math.cos(a) * 3.4 * s, Math.sin(a) * 3.4 * s, { life: 58, max: 58, split: 28, col2: k.pal2[0], size: 3.6 }); }
  } else if (ty === 'star') {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.42 : 1; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const per = Math.round(8 * nk);
    for (let i = 0; i < 10; i++) {
      const p0 = pts[i], p1 = pts[(i + 1) % 10];
      for (let j = 0; j < per; j++) {
        const u = j / per, x = p0[0] + (p1[0] - p0[0]) * u, y = p0[1] + (p1[1] - p0[1]) * u;
        add(x * 4.6 * s, y * 4.6 * s, { col: i % 2 ? k.pal[1] : k.pal[0], g: 0.012, drag: 0.958 });
      }
    }
    for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2; add(Math.cos(a) * 0.9 * s, Math.sin(a) * 0.9 * s, { col: '#ffffff', size: 2.2, g: 0.012 }); }
  } else if (ty === 'heart') {
    const n = Math.round(70 * nk);
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      add(hx * 0.3 * s, hy * 0.3 * s, { col: i % 4 ? k.pal[0] : k.pal[1], g: 0.01, drag: 0.958 });
    }
  }
  F.sparks.push({ x: k.x, y: k.y, vx: 0, vy: 0, life: 12, max: 12, col: '#ffffff', g: 0, size: 26 * s, flash: true });
  if (k.npc) { if (Math.random() < 0.6) fwBang(k.power * 0.6); return; }   // a broodmate's: no points
  fwBang(k.power);
  // points: the kind, doubled for the biggest shell, more for bursts in quick succession
  let pts = Math.round(k.type.pts * (1 + k.power)), label = k.type.name;
  if (k.power > 0.5) label = 'BIG ' + label;
  F.combo = F.clock - F.lastBurst < 45 ? Math.min(3, F.combo + 1) : 0;
  F.lastBurst = F.clock;
  if (F.combo >= 1) { pts += 25 * F.combo; label += F.combo === 1 ? ' DOUBLE!' : ' x' + (F.combo + 1) + '!'; }
  const r = addScore(pts);
  const text = label + ' +' + r.totalPts;
  const fx = Math.max(8, Math.min(k.x - 30, width - text.length * 12 - 8));   // keep the label on screen
  floatingTexts.push({ x: fx, y: k.y + 40 * s, text: text, color: ty === 'heart' ? '#ffb3cf' : '#fff3a0', alpha: 1.0, vy: -1.2 });
  if (pro && pro.wed && pro.wed.e) pro.wed.e.crowd.cheer = 40;   // the wedding guests cheer
}

// everything is drawn additively, so overlapping bursts glow
function fwDraw() {
  const F = fireworks;
  if (!F.sparks.length && !F.rockets.length) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  F.sparks.forEach((p, i) => {
    const l = p.life / p.max;
    if (p.flash) {
      const r = p.size * (1 + (1 - l) * 2);
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 2.5);
      g.addColorStop(0, 'rgba(255,255,255,' + l * 0.9 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(p.x - r * 2.5, p.y - r * 2.5, r * 5, r * 5);
      return;
    }
    let a = Math.min(1, l * 1.6);
    if (p.twinkle && l < 0.6) a *= 0.45 + 0.55 * Math.abs(Math.sin(F.clock * 0.7 + i));
    const col = p.change && l < 0.5 ? p.change : p.col;
    const sz = p.size * (0.55 + l * 0.6);
    ctx.fillStyle = col;
    ctx.globalAlpha = a * 0.22;                                   // the glow
    ctx.fillRect(p.x - sz * 1.7, p.y - sz * 1.7, sz * 3.4, sz * 3.4);
    if (p.trail || p.size >= 2.5) {
      ctx.strokeStyle = col; ctx.lineWidth = sz * 0.7;
      ctx.globalAlpha = a * 0.55;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 5, p.y - p.vy * 5); ctx.stroke();
    }
    ctx.globalAlpha = a;                                          // the star
    ctx.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
    if (l > 0.55) { ctx.fillStyle = '#ffffff'; ctx.globalAlpha = a * 0.8; ctx.fillRect(p.x - sz / 4, p.y - sz / 4, sz / 2, sz / 2); }
  });
  ctx.globalAlpha = 1;
  F.rockets.forEach(k => {
    const r = 2 + k.power * 2;
    ctx.fillStyle = 'rgba(255,220,150,0.35)'; ctx.fillRect(k.x - r * 2, k.y - r * 2, r * 4, r * 4);
    ctx.fillStyle = '#fff6d8'; ctx.fillRect(k.x - r / 2, k.y - r / 2, r, r);
  });
  ctx.restore();
}

// while the button is held: an ember swelling at his mouth (the only hint that holding makes a bigger shell)
function fwDrawCharge() {
  if (!fireworks.holdStart || !fwCanLaunch()) return;
  const held = performance.now() - fireworks.holdStart;
  if (held < FW_CHARGE_MIN * 0.6) return;
  const c = fwCharge(), m = fwMouth();
  const r = 5 + c * 16 + Math.sin(fireworks.clock * 0.5) * (1 + c * 2);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(m.x, m.y, 1, m.x, m.y, r * 2.2);
  g.addColorStop(0, 'rgba(255,255,230,0.95)'); g.addColorStop(0.35, 'rgba(255,190,80,' + (0.5 + c * 0.4) + ')'); g.addColorStop(1, 'rgba(255,90,40,0)');
  ctx.fillStyle = g; ctx.fillRect(m.x - r * 2.2, m.y - r * 2.2, r * 4.4, r * 4.4);
  if (c >= 1) {                                   // fully charged: sparks crackle round it
    for (let i = 0; i < 6; i++) {
      const a = fireworks.clock * 0.3 + i * 1.05, d = r * (1.2 + 0.4 * Math.sin(fireworks.clock + i));
      ctx.fillStyle = FW_PALETTES[i][0];
      ctx.fillRect(m.x + Math.cos(a) * d - 1.5, m.y + Math.sin(a) * d - 1.5, 3, 3);
    }
  }
  ctx.restore();
}

// a rising whistle, made in Web Audio
function fwWhistle(power) {
  if (sound.muted || sound.hidden) return;
  sound.init();
  const c = sound.ctx; if (!c) return;
  const now = c.currentTime, len = 0.55 + power * 0.25;
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(650 - power * 150, now);
  o.frequency.exponentialRampToValueAtTime(2100 - power * 400, now + len);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.035, now + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, now + len + 0.05);
  o.connect(g); g.connect(c.destination);
  o.start(now); o.stop(now + len + 0.07);
}

// a burst: a deep thump, a fizzing bang and a trail of crackles (bigger shells boom louder and crackle longer)
function fwBang(power) {
  if (sound.muted || sound.hidden) return;
  sound.init();
  const c = sound.ctx; if (!c) return;
  const now = c.currentTime;
  const o = c.createOscillator(), og = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(110 - power * 30, now); o.frequency.exponentialRampToValueAtTime(34, now + 0.4 + power * 0.3);
  og.gain.setValueAtTime(0.26 + power * 0.14, now); og.gain.exponentialRampToValueAtTime(0.0001, now + 0.45 + power * 0.35);
  o.connect(og); og.connect(c.destination); o.start(now); o.stop(now + 0.85);
  const n = c.createBufferSource(); n.buffer = sound.noiseBuffer();
  const f = c.createBiquadFilter(); f.type = 'lowpass';
  f.frequency.setValueAtTime(2600, now); f.frequency.exponentialRampToValueAtTime(240, now + 0.7 + power * 0.4);
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.22 + power * 0.1, now); ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.8 + power * 0.4);
  n.connect(f); f.connect(ng); ng.connect(c.destination); n.start(now); n.stop(now + 1.25);
  const crackles = 6 + Math.round(power * 8);
  for (let i = 0; i < crackles; i++) {
    const t0 = now + 0.25 + Math.random() * (0.75 + power * 0.6);
    const cs = c.createBufferSource(); cs.buffer = sound.noiseBuffer();
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000;
    const cg = c.createGain();
    cg.gain.setValueAtTime(0.05, t0); cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04);
    cs.connect(hp); hp.connect(cg); cg.connect(c.destination);
    cs.start(t0, Math.random()); cs.stop(t0 + 0.05);
  }
}
