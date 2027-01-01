// glass-saints.js — the saints that climb out of their windows in the world of stained glass (stained.js).
// State in ret.gw.saint (S). Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// Four of the windows (GS_AT, by their number in GW_WALL) come to life as he reaches them: the picture trembles, tears itself out
// and leaves a dark hole in its own shape (st 'wake'), swells to its fighting size (st 'step') and floats ahead of him (st 'fight').
// A saint is made of six parts of glass (gsParts(): halo, head, two arms, chest, robe), each with its own place, so he chooses
// what to break by how high he flies. Only the raised mirror breaks them, one part for each boost (G.spent, ascMirror()), and the
// blow throws him back, safe for a moment (S.safe). Every attack belongs to a part and ends with it (gsAttacks()): the halo is
// thrown, the head stares a ray of light along a line that locks (held off with the mirror, the ray breaks the head itself), the
// arms throw what the saint died of (arrows, stones, flames), and DENNOVAR throws the head he carries. A thrown halo or head can
// be broken in the air; otherwise it comes back to its place. With nothing left to attack with, the body throws its own splinters.
// Everything comes from ahead. Touching a saint costs a heart. When the last part breaks its light goes free (st 'free') and
// leaves a heart. The level clock waits meanwhile, the flight slows to GS_SPEED and no other glass comes.

const GS_AT = { 4: 'head', 10: 'arrows', 13: 'stones', 16: 'flames' };
const GS_SPEED = 2.4;
const GS_WAKE = 80, GS_STEP = 50, GS_FREE = 110;       // frames
const GS_WARN = 48, GS_LOCK = 32, GS_RAY = 30;         // an attack: wind-up, when its line locks, how long the ray lasts
const GS_PTS = { part: 120, free: 600 };
const GS_MID = [150, 300];                              // the middle of the figure in its 300 by 600 window
Object.assign(GW_LINES, {
  saint: 'Something is climbing out of that window! It is alive!',
  saint2: 'She is making the dead fight for her. Break it apart, piece by piece!',
  saintFree: 'Look, the light is going out of the glass. That one is free of her now.',
  saintMore: 'Another one! Let us set it free too.',
  saintLast: 'That was the last of them. Rest now, all of you.',
  wall: 'That one goes all the way up to the vault!'
});
const GS_LOOK = {                                       // robe [light, main, dark, trim], hair, beard
  head: { robe: ['#e8c85a', '#3a56b0', '#26397e', '#d8482e'], hair: '#8a5a2a', beard: '#6e441e', col: '40,80,200' },
  arrows: { robe: ['#f0ead8', '#2f8a5a', '#1d5e3e', '#d8303c'], hair: '#6a3a1a', col: '40,160,90' },
  stones: { robe: ['#d8b8ee', '#8a4aa0', '#6a3480', '#e8c85a'], hair: '#d8d4cc', beard: '#ece8e0', col: '130,60,190' },
  flames: { robe: ['#f8d878', '#d8501c', '#98200f', '#f0e2c4'], hair: '#3a2418', woman: true, col: '230,110,40' }
};
const GS_SKIN = '#ecd2b4';

// the parts: where each is (units of the window), how large, the pivot it swings on, the box its picture is painted in
function gsParts(kind) {
  const carried = kind === 'head';
  const P = [
    { k: 'armB', name: 'ARM', x: 210, y: 306, rx: 26, ry: 50, px: 184, py: 252, box: [164, 228, 90, 160] },
    { k: 'halo', name: 'HALO', x: 150, y: 156, rx: 44, ry: 28, px: 150, py: 190, box: [94, 134, 112, 112] },
    { k: 'robe', name: 'ROBE', x: 150, y: 440, rx: 46, ry: 88, px: 150, py: 340, box: [76, 322, 148, 232] },
    { k: 'chest', name: 'CHEST', x: 150, y: 288, rx: 34, ry: 50, px: 150, py: 300, box: [104, 196, 92, 156] },
    { k: 'head', name: 'HEAD', x: carried ? 52 : 150, y: carried ? 252 : 202, rx: 27, ry: 34, px: carried ? 52 : 150, py: carried ? 252 : 230, box: carried ? [10, 200, 86, 112] : [106, 146, 88, 116] },
    { k: 'armF', name: 'ARM', x: 84, y: 286, rx: 36, ry: 34, px: 116, py: 252, box: [14, 176, 126, 160] }
  ];
  if (carried) P.push(P.splice(4, 1)[0]);               // the head he carries is in front of the hand that holds it
  return P.map((p, i) => Object.assign(p, { i: i, gone: false, away: 0, lit: 0, swing: 0 }));
}
function gsFig(S) { return GS_LOOK[S.kind]; }
function gsAt(S, x, y) { return { x: S.x + (x - GS_MID[0]) * S.sc, y: S.y + (y - GS_MID[1]) * S.sc }; }
function gsWhole(S) { return S.parts.filter(p => !p.gone); }
function gsPart(S, k) { return S.parts.find(p => p.k === k); }
function gsSize() { return gwWinH() / 600 * 0.96; }

// ---- the fight (from updateGlassWorld()) ----
function gsLook() {                                     // does one of the four windows wake?
  const G = ret.gw;
  const w = G.wins.find(q => GS_AT[q.i] && !q.gone && gwWinX(q) < width * 0.72 && gwWinX(q) > width * 0.3);
  if (!w || G.t > GW_LEN - 120) return;
  const kind = GS_AT[w.i];
  G.saints = (G.saints || 0) + 1;
  G.saint = { w: w, kind: kind, name: w.name, st: 'wake', t: 0, clock: 0, x: gwWinX(w), y: gwWinTop() + gwWinH() * GS_MID[1] / 600, sc: gwWinH() / 600, parts: gsParts(kind), shots: [], atk: null, n: 0, cool: 50, safe: 0, wait: [], tilt: 0 };
  sound.stoneGrind(); sound.angelCry();
  gwSay(ret.said.saint ? 'saintMore' : 'saint', 200);
}
function gsAttacks(S) {
  const has = k => { const p = gsPart(S, k); return !p.gone && !p.away; }, A = [];
  if (S.kind === 'head') { if (has('head')) A.push(['toss', 'head']); if (has('armB')) A.push(['splinters', 'armB']); if (has('armF') && gsPart(S, 'head').gone) A.push(['splinters', 'armF']); }
  else { if (has('armF')) A.push([S.kind, 'armF']); else if (has('armB')) A.push([S.kind, 'armB']); if (has('head')) A.push(['gaze', 'head']); }
  if (has('halo')) A.push(['halo', 'halo']);
  if (!A.length) { const p = gsWhole(S).find(q => !q.away); if (p) A.push(['splinters', p.k]); }
  return A;
}
function gsShot(S, k, from, tx, ty, v, r, o) {
  const d = Math.hypot(tx - from.x, ty - from.y) || 1, s = gwMakeShard(from.x, from.y, r);
  s.st = 'fly'; s.k = k; s.vx = (tx - from.x) / d * v; s.vy = (ty - from.y) / d * v; s.col = gsFig(S).col;
  return S.shots[S.shots.push(Object.assign(s, o || {})) - 1];
}
function gsFrom(S, p) {                                 // where a part's attack leaves from
  if (p.k === 'armF') return gsAt(S, 46, 236);
  if (p.k === 'armB') return gsAt(S, 200, 380);
  return gsAt(S, p.x, p.y);
}
function gsFire(S, a) {
  const p = gsPart(S, a.part), f = gsFrom(S, p);
  sound.swordSwing();
  if (a.k === 'halo' || a.k === 'toss') { p.away = 1; gsShot(S, a.k, f, a.ax, a.ay, a.k === 'halo' ? 8 : 9, 34 * S.sc, { part: p }); }
  else if (a.k === 'arrows') [-62, 0, 62].forEach(o => gsShot(S, 'arrow', { x: f.x, y: f.y + o * 0.3 }, a.ax, a.ay + o, 9.4, 17, { col: '242,236,220' }));
  else if (a.k === 'stones') [0, 1, 2].forEach(i => S.wait.push({ t: i * 15, f: () => { const T = 50, g = 0.13, q = gsFrom(S, p), s = gsShot(S, 'stone', q, a.ax, a.ay, 1, 24, { g: g, col: '150,158,172' }); s.vx = (a.ax + i * 26 - q.x) / T; s.vy = (a.ay - q.y) / T - 0.5 * g * T; sound.whoosh(); } }));
  else if (a.k === 'flames') [0, 1, 2].forEach(i => S.wait.push({ t: i * 20, f: () => { gsShot(S, 'flame', gsFrom(S, p), dragon.x, dragon.y + (i - 1) * 90, 5, 22, { home: true, col: i % 2 ? '248,200,58' : '232,112,28' }); sound.whoosh(); } }));
  else if (a.k === 'splinters') [-0.52, -0.26, 0, 0.26, 0.52].forEach(o => { const q = Math.atan2(a.ay - f.y, a.ax - f.x) + o; gsShot(S, 'shard', f, f.x + Math.cos(q) * 100, f.y + Math.sin(q) * 100, 7, 18); });
}
function gsBreak(S, p, x, y) {
  const G = ret.gw, a = addScore(GS_PTS.part), c = gsAt(S, p.x, p.y), L = gsFig(S).col;
  if (x === undefined) { x = c.x; y = c.y; }
  p.gone = true; p.away = 0; G.broken++; awCount('glass');
  if (S.atk && S.atk.part === p.k) { S.atk = null; S.cool = 46; }
  retText(x - 30, y - 24, p.name + ' +' + a.totalPts, '#ffe08a');
  sound.glassShatter(); if (p.k === 'chest' || p.k === 'robe') sound.angelShatter();
  for (let i = 0; i < 6; i++) gwBurst(x + (Math.random() - 0.5) * p.rx * 2 * S.sc, y + (Math.random() - 0.5) * p.ry * 2 * S.sc, i % 2 ? L : ASC_GLASS_COLS[i % 6], 7, 9);
  ret.shake = Math.max(ret.shake, 8);
  S.tilt = (c.y < S.y ? 1 : -1) * 0.12;
  if (!gsWhole(S).length) {
    S.st = 'free'; S.t = 0; S.atk = null; S.wait = []; S.shots = [];
    const r = addScore(GS_PTS.free);
    retText(width / 2 - 90, height * 0.3, S.name + ' IS FREE +' + r.totalPts, '#fff6da');
    sound.magicShimmer(2, 0.4);
    G.hearts.push({ x: Math.min(width - 30, S.x), y: S.y, t: 0 });
  }
}
function gsTouch(S, p, x, y, d) { const c = gsAt(S, p.x, p.y); return Math.hypot((x - c.x) / (p.rx * S.sc + d), (y - c.y) / (p.ry * S.sc + d)); }
function updateGlassSaint() {
  const G = ret.gw, S = G.saint, gY = retFloorY(), W = width, M = wizMirrorPos();
  S.t++; S.clock++;
  if (S.safe > 0) S.safe--;
  S.tilt *= 0.93;
  if (S.st === 'wake') {                                // trembling in the lead that holds it
    S.x = gwWinX(S.w);
    if (S.t % 26 === 0) { sound.stoneGrind(0.3); ret.shake = Math.max(ret.shake, 3); }
    if (S.t >= GS_WAKE) {
      S.st = 'step'; S.t = 0; S.w.gone = true; S.from = { x: S.x, y: S.y, sc: S.sc };
      sound.angelShatter(); ret.shake = 12;
      for (let i = 0; i < 8; i++) gwBurst(S.x + (Math.random() - 0.5) * 120, S.y + (Math.random() - 0.5) * 300, ASC_GLASS_COLS[i % 6], 7, 8);
    }
    return;
  }
  if (S.st === 'free') { S.y -= 1.2; if (S.t >= GS_FREE) { G.saint = null; G.cool = 50; gwSay(G.saints >= 4 || (G.t > GW_CHECKPOINT && S.w.i === 16) ? 'saintLast' : 'saintFree', 230); } return; }
  const size = gsSize(), low = 236 * size, high = 168 * size;
  const tx = W * 0.75 + Math.sin(S.clock * 0.023) * 10;
  const ty = Math.max(high, Math.min(gY - low, gY * 0.47 + Math.sin(S.clock * 0.016) * gY * 0.08 + (dragon.y - gY * 0.5) * 0.1));
  if (S.st === 'step') {
    const k = Math.min(1, S.t / GS_STEP), e = k * k * (3 - 2 * k);
    S.x = S.from.x + (tx - S.from.x) * e; S.y = S.from.y + (ty - S.from.y) * e; S.sc = S.from.sc + (size - S.from.sc) * e + Math.sin(k * Math.PI) * 0.08;
    if (S.t >= GS_STEP) { S.st = 'fight'; S.t = 0; gwSay('saint2', 230); }
    return;
  }
  S.x += (tx - S.x) * 0.06; S.y += (ty - S.y) * 0.05; S.sc = size;
  S.parts.forEach(p => { if (p.lit > 0) p.lit = Math.max(0, p.lit - 0.05); p.swing += ((S.atk && S.atk.part === p.k ? 1 : 0) - p.swing) * 0.12; });

  // attacks, one at a time, a little faster with every part it loses
  if (S.atk) {
    const a = S.atk, p = gsPart(S, a.part);
    a.t++; p.lit = Math.max(p.lit, Math.min(1, a.t / 20));
    if (a.t < GS_LOCK) { a.ax = dragon.x; a.ay = dragon.y; }
    if (a.t === GS_LOCK) sound.swordRing();
    if (a.k === 'gaze') {
      if (a.t === GS_WARN) sound.arcaneBolt();
      if (a.t >= GS_WARN) {                             // the ray
        const f = gsFrom(S, p), d = Math.hypot(a.ax - f.x, a.ay - f.y) || 1, ux = (a.ax - f.x) / d, uy = (a.ay - f.y) / d;
        const off = (x, y) => Math.abs((x - f.x) * uy - (y - f.y) * ux);
        if (G.mon && off(M.x, M.y) < WIZ_SHIELD_R) { a.held = (a.held || 0) + 1; if (a.held >= 7) { S.safe = 34; gsBreak(S, p); } }
        else if (S.safe <= 0 && off(dragon.x, dragon.y) < 17) gwHit(f.x);
        if (S.atk && a.t >= GS_WARN + GS_RAY) { S.atk = null; S.cool = 50; }
      }
    } else if (a.t >= GS_WARN) { S.atk = null; gsFire(S, a); S.cool = 88 - Math.min(4, 6 - gsWhole(S).length) * 7; }
  } else if (!S.wait.length && --S.cool <= 0) {
    const A = gsAttacks(S);
    if (A.length) { const q = A[S.n++ % A.length]; S.atk = { k: q[0], part: q[1], t: 0, ax: dragon.x, ay: dragon.y }; sound.magicShimmer(0.5, 0.14); } else S.cool = 20;
  }
  S.wait = S.wait.filter(q => { if (q.t-- > 0) return true; q.f(); return false; });
  if (state !== 'PLAYING') return;

  // what it has thrown
  S.shots.forEach(s => {
    s.t++;
    if (s.g) s.vy += s.g;
    if (s.home && s.x > dragon.x + 60) s.vy += (Math.max(-3.4, Math.min(3.4, (dragon.y - s.y) * 0.03)) - s.vy) * 0.05;
    s.x += s.vx; s.y += s.vy; s.rot += s.k === 'arrow' ? 0 : s.k === 'flame' ? 0.04 : 0.14;
    if (G.mon && Math.hypot(s.x - M.x, s.y - M.y) < WIZ_SHIELD_R + s.r * 0.7) { if (s.part) { s.dead = true; gsBreak(S, s.part, s.x, s.y); } else gwBreak(s); return; }
    if (S.safe <= 0 && Math.hypot(s.x - dragon.x, s.y - dragon.y) < s.r * 0.6 + 9 && gwHit(s.x)) { s.dead = true; sound.glassShatter(); gwBurst(s.x, s.y, s.col, 10, 7); }
    if (s.x < -50 || s.y > height + 60 || s.y < -260) s.dead = true;
    if (s.dead && s.part && !s.part.gone) s.part.away = 2;                  // it comes back to its place
  });
  S.shots = S.shots.filter(s => !s.dead);
  S.parts.forEach(p => { if (p.away >= 2 && ++p.away > 60) { p.away = 0; p.lit = 1; } });
  if (state !== 'PLAYING' || S.st !== 'fight') return;

  // the mirror breaks the nearest part, one for each boost; the glass cuts him if he flies into it without
  if (S.safe <= 0) {
    const near = S.parts.filter(p => !p.gone && !p.away);
    if (G.mon && !G.spent) {
      const hit = near.map(p => [gsTouch(S, p, M.x, M.y, WIZ_SHIELD_R * 0.8), p]).filter(q => q[0] < 1).sort((a, b) => a[0] - b[0])[0];
      if (hit) { G.spent = true; S.safe = 34; dragon.vx = -9; holdTimer = Math.max(holdTimer, 60); gsBreak(S, hit[1]); return; }
    }
    if (!G.mon && near.some(p => gsTouch(S, p, dragon.x, dragon.y, 9) < 1) && gwHit(S.x)) { dragon.vx = -8; S.safe = 30; sound.bonk(); }
  }
}

function gsDebug(win) {                                 // the glass world just before one of the four (level select of the test app)
  resetGame(); startGlassWorld(false);
  const G = ret.gw, w = G.wins[win];
  ret.scroll = (w.wx - width) / GW_WALL_K; G.t = Math.round(ret.scroll / GW_SPEED); ret.title = 0; G.nextPil = ret.scroll + width * 3; G.nextHeart = G.t + 900;
  ['shards', 'look', 'wrap', 'wrapC', 'clement', 'half'].forEach(k => { ret.said[k] = true; });
}

// ---- drawing ----
const gsPics = {};
function gsCanvas(key, w, h, paint) {
  if (gsPics[key]) return gsPics[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return gsPics[key] = c;
}
// the picture out of its window, alone, or the hole it leaves
function gsScene(kind, hole) {
  return gsCanvas('scene' + kind + !!hole, 312, 612, g => {
    g.save(); g.translate(6, 6); gwArch(g, 16, 8, 268, 536); g.clip(); GW_SCENES[kind](g); g.restore();
    if (hole) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05040c'; g.fillRect(0, 0, 312, 612); }
  });
}
function gsStone(g, x, y, r, k) { const p = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + k; p.push(x + Math.cos(a) * r * (0.82 + hash2(i, k * 9 + 1) * 0.3), y + Math.sin(a) * r * (0.72 + hash2(i, k * 9 + 2) * 0.26)); } gwPane(g, p, ['#8c94a2', '#6e7684', '#a8aeb8', '#7c7468', '#5c6470'][Math.floor(k * 3) % 5]); }
function gsFlame(g, x, y, w, h, c, l) { gwPane(g, [x - w, y, x - w * 0.9, y - h * 0.4, x - w * 0.3, y - h * 0.55, x - w * 0.35 + l, y - h, x + w * 0.4, y - h * 0.62, x + w * 0.62, y - h * 0.72, x + w, y - h * 0.24, x + w * 0.9, y], c); }
function gsPaint(g, kind, k) {
  const L = GS_LOOK[kind], c = L.robe, m = 340;
  if (k === 'halo') gwHalo(g, 150, 190, 50, '#e8b83a', '#f8e08a');
  else if (k === 'head') {
    const at = kind === 'head' ? [52, 246, 27] : [150, 200, 30];
    gwFace(g, at[0], at[1], at[2], { hair: L.hair, beard: L.beard, woman: L.woman, eyes: 'open', skin: kind === 'head' ? '#d8cbb4' : GS_SKIN });
    if (kind === 'head') gwBlood(g, 46, 278, 28), gwBlood(g, 58, 278, 20);
  } else if (k === 'chest') {
    if (kind === 'head') { gwPane(g, [134, 206, 166, 206, 170, 236, 130, 236], GS_SKIN); gwOval(g, 150, 207, 16, 6, '#b8142a'); gwOval(g, 150, 207, 6, 2.6, '#f4e6d4', 1.2); } else gwPane(g, [138, 214, 162, 214, 166, 236, 134, 236], GS_SKIN);
    gwPane(g, [110, 238, 150, 230, 150, m, 122, m], c[1]); gwPane(g, [190, 238, 150, 230, 150, m, 178, m], c[2]);
    gwPane(g, [136, 234, 150, 230, 164, 234, 150, 262], c[3], 2);
    gwPane(g, [150, 266, 168, 290, 150, 316, 132, 290], '#6a2fa8', 3); gwPane(g, [150, 274, 161, 290, 150, 307, 139, 290], '#c79af6', 1.4);   // her magic, set into it
    if (kind === 'head') [[140, 210, 40], [160, 210, 54]].forEach(q => gwBlood(g, q[0], q[1], q[2]));
    if (kind === 'arrows') [[128, 276], [172, 322]].forEach((q, i) => { const s = i ? 1 : -1; gwLine(g, [q[0], q[1], q[0] + s * 20, q[1] - 12], GW_LEAD, 6); gwLine(g, [q[0], q[1], q[0] + s * 20, q[1] - 12], '#e8dcb8', 2.8); gwBlood(g, q[0], q[1], 22); });
  } else if (k === 'robe') {
    gwPane(g, [124, m, 142, m, 134, 532, 94, 528], c[2]); gwPane(g, [142, m, 159, m, 164, 535, 134, 532], c[0]); gwPane(g, [159, m, 176, m, 206, 528, 164, 535], c[1]);
    gwPane(g, [121, m - 7, 179, m - 7, 180, m + 8, 120, m + 8], c[3]);
    gwPane(g, [108, 430, 139, 434, 136, 446, 104, 442], c[3], 2); gwPane(g, [161, 434, 191, 430, 195, 442, 164, 446], c[3], 2);
    gwPane(g, [92, 516, 136, 522, 164, 524, 208, 516, 212, 530, 164, 540, 134, 538, 88, 530], c[3], 2.2);
    if (kind === 'stones') [[104, 516, 24], [142, 524, 22], [184, 518, 25], [124, 490, 17], [168, 488, 18]].forEach((q, i) => gsStone(g, q[0], q[1], q[2], i * 0.73));
    if (kind === 'flames') [[100, 110, '#c8261c'], [128, 78, '#f08a24'], [160, 96, '#e8701c'], [194, 120, '#c8261c'], [144, 50, '#fbe078'], [180, 62, '#f8c83a'], [110, 54, '#f8c83a']].forEach((q, i) => gsFlame(g, q[0], 548, 20, q[1], q[2], i % 2 ? 5 : -5));
    if (kind === 'arrows') [[132, 400, -1], [170, 462, 1]].forEach(q => { gwLine(g, [q[0], q[1], q[0] + q[2] * 40, q[1] - 16], GW_LEAD, 6); gwLine(g, [q[0], q[1], q[0] + q[2] * 40, q[1] - 16], '#e8dcb8', 2.8); });
  } else if (k === 'armB') gwArm(g, [184, 250, 222, 304, 200, 366], c[2], GS_SKIN, 14);
  else if (k === 'armF') {
    gwArm(g, [116, 250, 86, 304, 50, 268], c[1], GS_SKIN, 14);
    if (kind === 'stones') gsStone(g, 46, 236, 28, 2.1);
    if (kind === 'flames') { gsFlame(g, 48, 262, 24, 78, '#c8261c', -4); gsFlame(g, 48, 262, 15, 52, '#f8c83a', 4); }
    if (kind === 'arrows') [-12, 0, 12].forEach((o, i) => { const q = [60 + o * 0.5, 284, 38 + o * 1.5, 188]; gwLine(g, q, GW_LEAD, 7); gwLine(g, q, '#e8dcb8', 3.2); gwPane(g, [q[2] - 6, q[3] + 12, q[2] + 1, q[3] - 8, q[2] + 8, q[3] + 10], '#c4ccd6', 1.8); });
  }
}
function gsPic(kind, p) {
  const b = p.box;
  return gsCanvas(kind + p.k, b[2] * 1.5, b[3] * 1.5, g => {
    g.scale(1.5, 1.5); g.translate(-b[0], -b[1]); gsPaint(g, kind, p.k);
    g.globalCompositeOperation = 'source-atop';          // light falling through the glass
    const l = g.createLinearGradient(b[0], b[1], b[0] + b[2], b[1] + b[3]); l.addColorStop(0, 'rgba(255,250,230,0.34)'); l.addColorStop(0.45, 'rgba(255,255,255,0.02)'); l.addColorStop(1, 'rgba(90,70,255,0.16)'); g.fillStyle = l; g.fillRect(b[0], b[1], b[2], b[3]);
  });
}
function gsDrawPart(S, p, t, a) {
  const b = p.box, v = gsAt(S, p.px, p.py), im = gsPic(S.kind, p);
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(v.x + Math.sin(t * 0.05 + p.i * 1.7) * 1.8, v.y + Math.cos(t * 0.043 + p.i * 2.3) * 2.4);
  ctx.rotate(Math.sin(t * 0.035 + p.i) * 0.035 + (p.k === 'armF' ? 0.38 : p.k === 'armB' ? 0.5 : 0) * p.swing);
  ctx.scale(S.sc, S.sc); ctx.drawImage(im, b[0] - p.px, b[1] - p.py, b[2], b[3]);
  if (p.lit > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * p.lit * 0.65; ctx.drawImage(im, b[0] - p.px, b[1] - p.py, b[2], b[3]); }
  ctx.restore();
}
function gsDrawHole(q, x, top, h, w) { if (q.gone) ctx.drawImage(gsScene(GS_AT[q.i], true), x - w / 2 - w * 0.02, top - h * 0.01, w * 1.04, h * 1.02); }
function drawGlassSaint(S, t) {
  const h = gwWinH(), w = h * 0.5, L = gsFig(S), gY = retFloorY();
  if (S.st === 'wake') {                                 // the picture tugging at its lead
    const k = S.t / GS_WAKE, x = S.x + Math.sin(t * 1.9) * 4 * k, y = gwWinTop() + Math.cos(t * 2.3) * 3 * k;
    retGlow(S.x, S.y, h * 0.5, '200,160,255', 0.55 * k);
    ctx.drawImage(gsScene(S.kind), x - w * (0.52 + 0.04 * k), y - h * (0.01 + 0.03 * k), w * (1.04 + 0.08 * k), h * (1.02 + 0.06 * k));
    return;
  }
  if (S.st === 'free') {                                 // its light, rising out of the broken glass
    const k = S.t / GS_FREE, a = Math.sin(Math.min(1, k * 1.1) * Math.PI);
    retGlow(S.x, S.y - 40, 150 * (1 - k * 0.4), '255,244,205', 0.8 * a); retGlow(S.x, S.y - 40, 46, '255,255,255', a);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) { const q = (k * 1.6 + i / 14) % 1; ctx.fillStyle = 'rgba(255,240,190,' + a * (1 - q) + ')'; ctx.fillRect(S.x + Math.sin(i * 2.4 + t * 0.03) * 60 * (1 - q * 0.5), S.y + 90 - q * 260, 3, 3); }
    ctx.restore(); return;
  }
  const a = S.st === 'step' ? Math.min(1, S.t / 16) : 1;
  if (S.atk) gsDrawWarn(S, S.atk, t);
  retGlow(S.x, S.y, 230 * S.sc, '190,140,255', 0.26 + 0.05 * Math.sin(t * 0.07));
  ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(S.tilt + Math.sin(t * 0.021) * 0.025); ctx.translate(-S.x, -S.y);
  if (S.st === 'step' && a < 1) { ctx.globalAlpha = 1 - a; ctx.drawImage(gsScene(S.kind), S.x - 156 * S.sc, S.y - 306 * S.sc, 312 * S.sc, 612 * S.sc); ctx.globalAlpha = 1; }
  S.parts.forEach(p => { if (!p.gone && (!p.away || p.away > 30)) gsDrawPart(S, p, t, p.away ? (p.away - 30) / 30 * 0.7 : a); });
  const e = gsPart(S, 'head');
  if (!e.gone && !e.away) { const c = gsAt(S, e.x, e.y - 8), r = 8 * S.sc; [-1, 1].forEach(s => retGlow(c.x + s * r * 1.15, c.y, r * (1.5 + e.lit * 2), '220,170,255', 0.9)); }
  ctx.restore();
  S.shots.forEach(s => gsDrawShot(S, s, t));
}
function gsDrawWarn(S, a, t) {
  const f = gsFrom(S, gsPart(S, a.part)), lock = a.t >= GS_LOCK, k = Math.min(1, a.t / 14);
  const line = (tx, ty) => { const d = Math.hypot(tx - f.x, ty - f.y) || 1; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + (tx - f.x) / d * 1100, f.y + (ty - f.y) / d * 1100); ctx.stroke(); };
  ctx.save(); ctx.lineCap = 'round';
  if (a.k === 'gaze' && a.t >= GS_WARN) {                // the ray; the raised mirror stops it
    const G = ret.gw, M = wizMirrorPos(), q = Math.sin(Math.min(1, (a.t - GS_WARN) / GS_RAY) * Math.PI) * 0.6 + 0.4;
    ctx.globalCompositeOperation = 'lighter';
    [[24, '150,90,255', 0.3], [12, '210,170,255', 0.6], [5, '255,255,255', 0.95]].forEach(l => { ctx.strokeStyle = 'rgba(' + l[1] + ',' + l[2] * q + ')'; ctx.lineWidth = l[0]; if (a.held) { ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(M.x + 26, M.y); ctx.stroke(); } else line(a.ax, a.ay); });
    if (a.held && G.mon) retGlow(M.x + 26, M.y, 50, '235,215,255', 0.9);
  } else {
    ctx.setLineDash([9, 8]); ctx.lineDashOffset = -t * 0.9; ctx.strokeStyle = lock ? 'rgba(255,150,140,' + 0.8 * k + ')' : 'rgba(225,235,255,' + 0.5 * k + ')'; ctx.lineWidth = lock ? 2.6 : 1.7;
    if (a.k === 'arrows') [-62, 0, 62].forEach(o => line(a.ax, a.ay + o));
    else if (a.k === 'splinters') { const q = Math.atan2(a.ay - f.y, a.ax - f.x); [-0.52, -0.26, 0, 0.26, 0.52].forEach(o => line(f.x + Math.cos(q + o) * 100, f.y + Math.sin(q + o) * 100)); }
    else if (a.k === 'stones') { ctx.beginPath(); for (let i = 0; i <= 50; i += 2) { const vx = (a.ax - f.x) / 50, vy = (a.ay - f.y) / 50 - 3.25, x = f.x + vx * i, y = f.y + vy * i + 0.065 * i * i; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    else if (a.k !== 'flames') line(a.ax, a.ay);
  }
  ctx.restore();
  retGlow(f.x, f.y, 44 * k, lock ? '255,110,100' : '230,200,255', 0.6 * k);
}
function gsDrawShot(S, s, t) {
  retGlow(s.x, s.y, s.r * 1.9, s.col, 0.5);
  if (s.part) {                                          // the halo or the head itself, spinning
    const p = s.part, b = p.box, cx = p.k === 'halo' ? 150 : p.x, cy = p.k === 'halo' ? 190 : p.y;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(-s.t * (p.k === 'halo' ? 0.3 : 0.16)); ctx.scale(S.sc, S.sc); ctx.drawImage(gsPic(S.kind, p), b[0] - cx, b[1] - cy, b[2], b[3]); ctx.restore(); return;
  }
  if (s.k === 'arrow') {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx));
    gwLine(ctx, [-30, 0, 20, 0], GW_LEAD, 7); gwLine(ctx, [-30, 0, 20, 0], '#e8dcb8', 3.4); gwPane(ctx, [18, -7, 34, 0, 18, 7], '#dfe6f0', 2); gwPane(ctx, [-38, -8, -24, 0, -38, 8, -32, 0], '#d8303c', 1.8); ctx.restore(); return;
  }
  if (s.k === 'stone') { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); gsStone(ctx, 0, 0, s.r, 1.3); ctx.restore(); return; }
  if (s.k === 'flame') {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx) - Math.PI / 2); const f = 1 + Math.sin(t * 0.3 + s.r) * 0.12;
    gsFlame(ctx, 0, 20, 19, 62 * f, '#c8261c', 4); gsFlame(ctx, 0, 19, 12, 42 * f, '#f08a24', -3); gsFlame(ctx, 0, 18, 7, 26 * f, '#fbe078', 2); ctx.restore(); return;
  }
  ascGlassShard(s, 0.4, 1);
}
// its name and what is left of it, in place of the way bar
function gsDrawBar(S, W, gY) {
  const n = S.parts.length, bw = Math.min(260, W - 60), bx = (W - bw) / 2, by = gY - 17, a = S.st === 'wake' ? S.t / GS_WAKE : 1;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 3, by - 3, bw + 6, 13);
  const left = gsWhole(S).length;
  for (let i = 0; i < n; i++) { ctx.fillStyle = i < left ? 'rgb(' + ASC_GLASS_COLS[i % 6] + ')' : '#1c1630'; ctx.fillRect(bx + i * bw / n + 1, by, bw / n - 2, 7); if (i < left) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(bx + i * bw / n + 1, by, bw / n - 2, 2); } }
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(6,4,16,0.85)'; ctx.strokeText(S.name, W / 2, by - 9); ctx.fillStyle = '#f8f0d8'; ctx.fillText(S.name, W / 2, by - 9); ctx.textAlign = 'left';
  ctx.restore();
}
