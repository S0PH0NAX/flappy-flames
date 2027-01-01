// stained.js — the world of stained glass, an optional level inside the climb through the clouds (ascent.js).
// ret.phase 'glass', state in ret.gw (G). Classic script: shares global scope with the other src/js files.
//
// The broken window (A.glass, ascent.js) was a trap. The first crash through the picture its shards make only breaks glass; the
// second (A.crashes) sucks Cyndraxx and Sarai in (scene 'suck', ascScene()). It is optional: the window can be beaten shard by
// shard with the raised mirror. Inside, a third high-speed flight (GW_LEN at GW_SPEED) past great windows of saints and martyrs
// and how they died (GW_WALL, painted in render-stained.js; invented people with invented names, never real saints). Glass
// comes loose from the windows and flies at him: a pane cracks, lifts out, its dashed line locks (GW_LOCK), and it flies
// (gwLoosen()), always from ahead; and gales, a row of shards with one gap (gwGale()). The raised mirror (the boost held,
// ascMirror()) breaks every shard it touches and the glass pillars too. The Angel's lead creeps in from the edges of the view
// (G.trap). At the end a whole window with real stars in it drifts in (G.exit): only a boost breaks it. Then they are back on the
// climb with the trap broken (gwBreakOut(), scene 'out'), and he has one more heart container (glassHeart, once a run).
// Four of the saints climb out of their windows and have to be broken part by part (glass-saints.js).
// Checkpoints: the start and GW_CHECKPOINT (retCheckpoint { phase: 'glass', t, back }). Save-code level character "0".

RET_CODES.glass = 0;
const GW_LEN = 4500;                     // 75 s
const GW_SPEED = 6.8;
const GW_CHECKPOINT = 2250;
const GW_WALL_K = 0.45;                  // the windows' parallax
const GW_WALL_GAP = 640;                 // between two of them, in wall px
const GW_CRACK = 30, GW_LOCK = 30, GW_LIFT = 48;   // frames: a pane trembles, lifts out while its line follows him, holds the line
const GW_MAX_LIVES = 6;
const GW_PTS = { shard: 40, pillar: 80, out: 2500 };
const GW_TITLE = ['THE WINDOW WORLD', 'The mirror breaks the glass'];
// the windows in order: what each shows (gwPicture()), and the name on it
const GW_WALL = [
  ['arrows', 'TAVRETH'], ['eyes', 'OSSILIN'], ['wheel', 'HESMERA'], ['flames', 'CALDRITH'], ['head', 'DENNOVAR'], ['stones', 'GARRUM'], ['skin', 'SKARVELL'],
  ['eyes', 'VETHRA'], ['clement', 'CLEMENT'], ['flames', 'EMBRISA'], ['arrows', 'QUILLOR'], ['head', 'MORWICK'], ['wheel', 'ORSHABEL'], ['stones', 'PELLOTH'],
  ['skin', 'XANDRILL'], ['eyes', 'LUMETHE'], ['flames', 'ASHERIN'], ['clement', 'CLEMENT'], ['head', 'OLVARIC'], ['pair', '']
];
const GW_LINES = {
  i1: 'Where are we? Everything is made of glass.',
  i2: 'That window was a trap. It was put there to keep us from ever reaching the Angel that Weeps.',
  i3: 'I can feel her evil magic wrapping around us, like the lead around the panes. She wants to keep us here forever.',
  i4: 'Seluna\'s mirror broke her window. It will break the rest of them.',
  i5: 'We have to get out of here, Cyndraxx!',
  shards: 'The glass is coming out of the windows! Raise the mirror!',
  fire: 'Fire runs off the glass! Use the mirror!',
  look: 'Who were they? Look how they died. Look what was done to them.',
  wrap: 'Her magic is getting tighter. I can hardly breathe. What if we are trapped here?',
  wrapC: 'Hold on to me. The mirror will save us.',
  gale: 'A whole row of it! Find the gap, or smash a way through!',
  clement: 'That one is Clement! She had his window waiting for him.',
  half: 'It never ends! Cyndraxx, what if there is no way out?',
  halfC: 'Glass always ends. We only have to reach the edge of it.',
  pair: 'Cyndraxx. That window is us. She has already started it.',
  pairC: 'Then she can leave it unfinished.',
  exit: 'A whole window, with real stars behind it! Break it, Cyndraxx!',
  again: 'You have to boost! Break the glass!',
  o1: 'Real wind. Real stars. I thought we would be in that window forever.',
  o2: 'I told you the mirror would save us.',
  o3: 'Her trap is broken, and she knows it. Take us up.'
};
let glassHeart = false;                  // the heart container from breaking out: kept in save codes (ui.js) and checkpoint restarts

function gwOn() { return !!ret && ret.phase === 'glass'; }
function gwSay(key, dur) { if (!ret.said[key]) { ret.said[key] = true; showKhaleesiBanner(GW_LINES[key], dur || 230); } }
function gwCyn(key) { if (!ret.said[key]) { ret.said[key] = true; ret.gw.say = { who: 'CYN', text: GW_LINES[key], t: 0, dur: 210 }; } }
function gwProgress() { return Math.min(1, ret.gw.t / GW_LEN); }
function gwThird() { return Math.min(2, Math.floor(ret.gw.t / (GW_LEN / 3))); }
function gwWinH() { return Math.min(retFloorY() * 0.8, 560); }
function gwWinX(w) { return w.wx - ret.scroll * GW_WALL_K; }           // the middle of a window on screen

function startGlassWorld(intro, resume) {
  const cp = resume && retCheckpoint && retCheckpoint.phase === 'glass' ? retCheckpoint : null;
  const A = ret && ret.asc, t0 = cp ? cp.t : 0;
  // what waits for them outside: the people on the floor
  const back = cp ? cp.back : A ? { saved: A.saved, riders: A.riders.map(r => ({ kind: r.kind, seed: r.seed })) } : { saved: 0, riders: [] };
  retClear();
  seluMirror = true;
  ret = { phase: 'glass', t: 0, rot: 0, cam: 0, scroll: t0 * GW_SPEED, title: intro ? 0 : 220, fade: 0, cpFlash: t0 ? 150 : 0, shake: 0, said: {}, scene: null,
    gw: { t: t0, clock: 0, v: intro ? 2 : GW_SPEED, wins: [], nextWin: 0, pillars: [], nextPil: 0, shards: [], hearts: [], nextHeart: 1000, cool: 120, n: 0, pils: 1, saint: null,
      mon: false, mk: 0, mcool: 0, spent: false, trap: 0.1, jolt: 0, exit: null, say: null, white: 1, broken: 0, back: back } };
  const G = ret.gw;
  GW_WALL.forEach((w, i) => G.wins.push({ i: i, kind: w[0], name: w[1], wx: width * 0.75 + i * GW_WALL_GAP, holes: [] }));
  G.nextPil = ret.scroll + width * 2.2;
  if (t0) ['shards', 'look', 'wrap', 'wrapC', 'clement'].forEach(k => { ret.said[k] = true; });
  retCheckpoint = { phase: 'glass', t: t0, back: back };
  lives = maxLives; updateHeartsDisplay();
  dragon.x = dragon.baseX; dragon.y = retFloorY() * 0.45; dragon.velocity = intro ? 0 : -2;
  sound.glassShatter();
  if (intro) gwScene('in'); else state = 'PLAYING';
  updateLevelBadgeUI();
}
function gwHit(fromX) {
  if (invulnerableTimer > 0) return false;
  triggerHit();
  dragon.vx += fromX > dragon.x ? -3 : 3;
  if (ret && ret.gw) ret.gw.jolt = 1;    // her lead closes in
  return true;
}
function gwBurst(x, y, col, n, sp) {
  for (let i = 0; i < n; i++) particles.push({ x: x, y: y, vx: (Math.random() - 0.65) * sp, vy: (Math.random() - 0.6) * sp, size: 2 + Math.random() * 4, life: 26 + Math.random() * 10, color: i % 4 ? 'rgba(' + col + ',0.9)' : '#ffffff' });
}

// ---- the glass that comes loose ----
function gwMakeShard(x, y, r) {
  const k = 3 + Math.floor(Math.random() * 3), pts = [];
  for (let j = 0; j < k; j++) { const q = j / k * Math.PI * 2 + (Math.random() - 0.5) * 0.8; pts.push([Math.cos(q) * r * (0.65 + Math.random() * 0.5), Math.sin(q) * r * (0.65 + Math.random() * 0.5)]); }
  return { x: x, y: y, r: r, pts: pts, col: ASC_GLASS_COLS[Math.floor(Math.random() * ASC_GLASS_COLS.length)], rot: Math.random() * 6, spin: (Math.random() - 0.5) * 0.1, st: 'crack', t: 0, vx: 0, vy: 0, ax: 0, ay: 0 };
}
// a pane out of the window he is flying toward (delay: frames before it starts to tremble)
function gwLoosen(delay) {
  const G = ret.gw, W = width, h = gwWinH(), gY = retFloorY(), top = gwWinTop();
  const near = G.wins.filter(w => { const x = gwWinX(w); return x > W * 0.5 && x < W + h * 0.2; })[0];
  const lo = Math.max(W * 0.62, dragon.baseX + 190);
  let x = lo + Math.random() * Math.max(20, W - 24 - lo), y = gY * (0.14 + Math.random() * 0.66);
  if (near) {                            // from the picture itself, leaving a hole
    const wx = gwWinX(near), dx = Math.max(lo - wx, Math.min(W - 16 - wx, (Math.random() - 0.5) * h * 0.4)), dy = h * (0.16 + Math.random() * 0.68);
    if (Math.abs(dx) < h * 0.22) { x = wx + dx; y = top + dy; }
  }
  const s = gwMakeShard(x, y, 23 + Math.random() * 11);
  s.t = -(delay || 0); s.win = near && Math.abs(x - gwWinX(near)) < h * 0.22 ? near : null;
  G.shards.push(s);
}
function gwWinTop() { return retFloorY() * 0.5 - gwWinH() * 0.5; }
// a row of glass straight across, with one gap to fly through
function gwGale() {
  const G = ret.gw, gY = retFloorY(), n = Math.max(5, Math.round(gY / 92)), gap = 1 + Math.floor(Math.random() * (n - 2));
  for (let i = 0; i < n; i++) {
    if (i === gap) continue;
    const s = gwMakeShard(width - 24, gY * (i + 0.5) / n, 31); s.st = 'row'; s.t = 0; G.shards.push(s);
  }
  sound.magicShimmer(0.8, 0.25); gwSay('gale', 200);
}
function gwBreak(s) {
  const G = ret.gw, p = addScore(GW_PTS.shard);
  s.dead = true; G.broken++; awCount('glass');
  sound.glassShatter();
  retText(s.x - 10, s.y - 18, '+' + p.totalPts, '#e6d4ff');
  gwBurst(s.x, s.y, s.col, 12, 8);
  ret.shake = Math.max(ret.shake, 3);
}
function gwMoveShard(s) {
  const G = ret.gw;
  s.t++;
  if (s.t < 0) { s.x -= G.v * GW_WALL_K; if (s.x < dragon.baseX + 150) s.dead = true; return; }
  if (s.st === 'crack') {                // trembling in its window
    s.x -= G.v * GW_WALL_K;
    if (s.t === 1) sound.stoneGrind && s.win && Math.random() < 0.3 && sound.stoneGrind(0.25);
    if (s.t >= GW_CRACK) { s.st = 'lift'; s.t = 0; s.ax = dragon.x; s.ay = dragon.y; if (s.win) s.win.holes.push({ dx: s.x - gwWinX(s.win), y: (s.y - gwWinTop()) / gwWinH(), pts: s.pts, rot: s.rot }); }
  } else if (s.st === 'lift') {          // out of it, turning, its line on him until it locks
    s.x += Math.max(-1.2, (dragon.baseX + 190 - s.x) * 0.06); s.rot += 0.12;
    if (s.t < GW_LOCK) { s.ax = dragon.x; s.ay = dragon.y; }
    if (s.t === GW_LOCK) sound.swordRing();
    if (s.t >= GW_LIFT) { const d = Math.hypot(s.ax - s.x, s.ay - s.y) || 1, v = 8.6 + gwThird() * 0.9; s.vx = (s.ax - s.x) / d * v; s.vy = (s.ay - s.y) / d * v; s.st = 'fly'; s.t = 0; sound.swordSwing(); }
  } else if (s.st === 'row') {
    s.rot += 0.05;
    if (s.t >= 62) { s.st = 'fly'; s.vx = -8.4; s.vy = 0; s.t = 0; if (s.y < retFloorY() * 0.2) sound.whoosh(); }
  } else { s.x += s.vx; s.y += s.vy; s.rot += 0.26; }
  if (s.x < -40 || s.y < -60 || s.y > height + 60) s.dead = true;
}

// ---- pillars of glass, from the floor or the vault: a heart each, unless the mirror goes first ----
// every fourth one from the second third on is a wall from the floor to the vault (wall): only the mirror opens it
function gwMakePillar(wx, wall) {
  const gY = retFloorY(), hang = Math.random() < 0.45, h = wall ? gY : gY * (0.3 + Math.random() * 0.22), w = wall ? 58 : 70 + Math.random() * 44;
  return { wx: wx, w: w, h: h, wall: wall, hang: hang && !wall, seed: Math.floor(Math.random() * 1000), img: null };
}
function gwPillarRect(p) { return { x: p.wx - ret.scroll, y: p.hang ? 0 : retFloorY() - p.h, w: p.w, h: p.h }; }

// ---- the flight ----
function updateGlassWorld() {
  const G = ret.gw, gY = retFloorY(), W = width, r = 14;
  const held = !!G.saint;                // one of the saints is out of its window (glass-saints.js): the clock waits
  retTick(); if (!held) G.t++; G.clock++;
  G.v += ((G.exit ? 3.2 : held ? GS_SPEED : GW_SPEED) - G.v) * 0.03;
  if (held) G.wins.forEach(w => { if (gwWinX(w) > W + gwWinH() * 0.3) w.wx += G.v * GW_WALL_K; });   // and so do the windows still to come
  ret.scroll += G.v;
  if (G.white > 0) G.white = Math.max(0, G.white - 0.03);
  retFly(dragon.baseX);
  if (dragon.y < r) { dragon.y = r; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y > gY - r) { dragon.y = gY - r; gwHit(dragon.x); dragon.velocity = -7.5; }
  if (state !== 'PLAYING') return;
  ascMirror(G);
  const M = wizMirrorPos(), third = gwThird(), done = G.t >= GW_LEN;
  if (G.say && ++G.say.t >= G.say.dur) G.say = null;
  G.jolt *= 0.985;
  G.trap += (Math.min(0.85, 0.15 + 0.6 * gwProgress() + G.jolt * 0.25) - G.trap) * 0.02;

  // what she says as they fly
  if (G.t === 620) gwSay('look', 250);
  if (G.t === 1300) gwSay('wrap', 230);
  if (G.t === 1545) gwCyn('wrapC');
  if (G.t === GW_CHECKPOINT) {
    retCheckpoint = { phase: 'glass', t: GW_CHECKPOINT, back: G.back };
    lives = maxLives; updateHeartsDisplay(); ret.cpFlash = 150; gwSay('half', 230);
  }
  if (G.t === GW_CHECKPOINT + 245) gwCyn('halfC');
  G.wins.forEach(w => {
    const x = gwWinX(w);
    if (x < W * 0.8 && x > 0 && !held) {
      if (w.kind === 'clement') gwSay('clement', 230);
      if (w.kind === 'pair') { gwSay('pair', 210); if (x < W * 0.8 - 330) gwCyn('pairC'); }
    }
  });

  // glass coming loose: single panes, then volleys, then volleys and gales
  if (!done && !held) gsLook();
  if (G.saint) { updateGlassSaint(); if (state !== 'PLAYING') return; }
  if (!done && !G.saint && --G.cool <= 0) {
    G.n++;
    gwSay('shards', 230);
    if (third > 0 && G.n % (third === 1 ? 5 : 3) === 0) { gwGale(); G.cool = 170 - third * 20; }
    else {
      const k = third === 0 ? 1 + (G.n % 3 === 0 ? 1 : 0) : third === 1 ? 2 + (G.n % 2) : 3;
      for (let i = 0; i < k; i++) gwLoosen(i * 15);
      G.cool = [82, 104, 96][third];
    }
  }
  G.shards.forEach(s => {
    gwMoveShard(s);
    if (s.dead || s.t < 0 || s.st === 'crack') return;
    if (G.mon && Math.hypot(s.x - M.x, s.y - M.y) < WIZ_SHIELD_R + s.r * 0.7) { gwBreak(s); return; }
    if (s.st === 'fly' && Math.hypot(s.x - dragon.x, s.y - dragon.y) < s.r * 0.55 + 9) {
      if (G.mon) gwBreak(s);
      else if (gwHit(s.x)) { s.dead = true; sound.glassShatter(); gwBurst(s.x, s.y, s.col, 10, 7); }
    }
  });
  G.shards = G.shards.filter(s => !s.dead);
  if (state !== 'PLAYING') return;

  // pillars
  if (G.t > 400 && !done && !G.saint && ret.scroll + W + 80 > G.nextPil) {
    const wall = third > 0 && ++G.pils % 4 === 0;
    if (wall) gwSay('wall', 180);
    G.pillars.push(gwMakePillar(ret.scroll + W + 80, wall)); G.nextPil = ret.scroll + W + 80 + (wall ? 560 : 440) + Math.random() * 220 - third * 40;
  }
  G.pillars.forEach(p => {
    const q = gwPillarRect(p);
    const touch = (x, y, d) => x > q.x - d && x < q.x + q.w + d && y > q.y - d && y < q.y + q.h + d;
    if (G.mon && touch(M.x, M.y, WIZ_SHIELD_R * 0.9)) {
      p.dead = true; awCount('glass'); const s = addScore(GW_PTS.pillar);
      retText(q.x, Math.max(60, q.y + q.h / 2), 'SMASH +' + s.totalPts, '#ffe08a');
      sound.angelShatter(); ret.shake = Math.max(ret.shake, 7);
      for (let i = 0; i < 9; i++) gwBurst(q.x + q.w * Math.random(), q.y + q.h * (i + 0.5) / 9, ASC_GLASS_COLS[(p.seed + i) % 6], 7, 10);
    } else if (touch(dragon.x, dragon.y, 10) && gwHit(q.x)) sound.bonk();
  });
  G.pillars = G.pillars.filter(p => !p.dead && p.wx - ret.scroll > -100);
  if (state !== 'PLAYING') return;

  // fire is no use on glass
  flames.forEach(f => {
    if (f.life <= 0) return;
    if (G.shards.some(s => s.st !== 'crack' && s.t > 0 && Math.hypot(f.x - s.x, f.y - s.y) < s.r + 4) || G.pillars.some(p => { const q = gwPillarRect(p); return f.x > q.x && f.x < q.x + q.w && f.y > q.y && f.y < q.y + q.h; }) || (G.saint && G.saint.st === 'fight' && gsWhole(G.saint).some(p => gsTouch(G.saint, p, f.x, f.y, 4) < 1))) { f.life = 0; gwSay('fire', 200); }
  });

  // hearts drift in now and then
  if (!done && --G.nextHeart <= 0) { G.hearts.push({ x: W + 20, y: gY * (0.3 + Math.random() * 0.4), t: 0 }); G.nextHeart = 1000 + Math.random() * 250; }
  G.hearts.forEach(h => { h.t++; h.x -= 2.4; h.y += Math.sin(h.t * 0.05) * 0.8; if (Math.hypot(h.x - dragon.x, h.y - dragon.y) < 36) { h.dead = true; retHeart(h.x, h.y); } });
  G.hearts = G.hearts.filter(h => !h.dead && h.x > -30);

  // the way out: a whole window, drifting in; a boost breaks it
  if (done && !G.exit && !G.saint && !G.shards.length) { const h = Math.min(gY * 0.62, 330); G.exit = { x: W + h * 0.4, y: gY * 0.46, w: h * 0.56, h: h, t: 0 }; sound.magicShimmer(2, 0.4); gwSay('exit', 280); }
  const E = G.exit;
  if (E) {
    E.t++; E.x -= 1.9;
    E.y += (Math.max(E.h * 0.5 + 10, Math.min(gY - E.h * 0.5 - 6, dragon.y)) - E.y) * 0.012;
    const over = Math.abs(dragon.x - E.x) < E.w / 2 + 18 && Math.abs(dragon.y - E.y) < E.h / 2 + 8;
    if (over && (G.mon || (isHoldingAction && holdTimer >= 3))) { gwBreakOut(); return; }
    if (E.x + E.w / 2 < dragon.x - 40) { E.x = W + E.w; ret.said.again = false; gwSay('again', 200); }   // it comes round again
  }
}
function gwBreakOut() {
  const G = ret.gw, E = G.exit, back = G.back, p = addScore(GW_PTS.out);
  sound.angelShatter(); sound.glassShatter(); sound.angelCry();
  retCheckpoint = { phase: 'ascent', lift: 2, saved: back.saved, riders: back.riders, glassDone: true };
  startAscent(false, true);              // outside again, the climb where they left it and the broken window gone
  const A = ret.asc;
  A.flash = 1; A.shards = []; ret.cpFlash = 0; ret.shake = 16;
  for (let i = 0; i < 70; i++) particles.push({ x: E.x + (Math.random() - 0.5) * E.w, y: E.y + (Math.random() - 0.5) * E.h, vx: (Math.random() - 0.3) * 11, vy: (Math.random() - 0.6) * 10, size: 3 + Math.random() * 5, life: 40 + Math.random() * 30, color: 'rgba(' + ASC_GLASS_COLS[i % 6] + ',0.9)' });
  retText(width / 2 - 60, height * 0.36, 'BROKEN OUT +' + p.totalPts);
  A.newHeart = !glassHeart;
  if (!glassHeart) { glassHeart = true; maxLives = Math.min(GW_MAX_LIVES, maxLives + 1); }
  lives = maxLives; updateHeartsDisplay();
  ascScene('out');
}

// ---- the arrival (state 'RETURN') ----
function gwScene(kind) {
  const L = GW_LINES;
  state = 'RETURN';
  isHoldingAction = false; holdTimer = 0; flames = []; khaleesiBannerTimer = 0;
  ret.scene = { kind: kind, i: 0, t: 0, typed: 0, clock: 0, buttons: null, fade: 0,
    steps: [{ act: 'tumble', frames: 130, noSkip: true }, { say: 'SARAI', text: L.i1 }, { say: 'SARAI', text: L.i2 }, { say: 'SARAI', text: L.i3 }, { say: 'CYN', text: L.i4 }, { say: 'SARAI', text: L.i5 }, { act: 'go', frames: 2, noSkip: true }] };
}
function gwEnter(s) {
  if (s.act === 'go') { ret.scene = null; ret.title = 220; ret.gw.white = 0; state = 'PLAYING'; dragon.velocity = -3; invulnerableTimer = 40; }
}
function updateGwScene(S, s) {
  const G = ret.gw, gY = retFloorY();
  G.clock++; ret.scroll += G.v; G.v += (2 - G.v) * 0.05;
  if (G.white > 0) G.white = Math.max(0, G.white - 0.012);
  G.trap += ((S.i > 2 ? 0.45 : 0.1) - G.trap) * 0.02;     // she feels it closing round them
  const k = s.act === 'tumble' ? S.t / s.frames : 1;
  G.tumble = 1 - k;
  dragon.x += (dragon.baseX + 20 - dragon.x) * 0.06;
  dragon.y += (gY * 0.5 + Math.sin(S.clock * 0.05) * 7 - dragon.y) * 0.08;
  dragon.velocity = 0; if (S.clock % 28 === 0) { dragon.wingState = 1; if (s.act === 'tumble') sound.flap(); }
}
// RESTART after a game over (retRestart(), return.js)
function gwRestart() { startGlassWorld(false, true); }

// debug: Alt+7 the glass world from the fall into it, Alt+8 just before the way out, Alt+9 the broken window with one crash behind him
function gwDebugKey(code) {
  resetGame();
  if (code === 'Digit9') { ascDebugKey('KeyU'); ret.asc.crashes = 1; return; }
  startGlassWorld(code === 'Digit7');
  if (code === 'Digit8') { ret.gw.t = GW_LEN - 330; ret.scroll = ret.gw.t * GW_SPEED; ret.title = 0; ret.gw.nextPil = 1e9; ret.said = { look: true, shards: true, clement: true }; }
}
