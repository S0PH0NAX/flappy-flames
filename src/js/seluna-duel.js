// seluna-duel.js — the possessed queen: a second boss at the breeding pool, after the spawn burns.
// When the slime takes Seluna (poolAfterSteps() in pool.js) the Angel that Weeps speaks through her, Cyndraxx
// begs her to resist, and she turns all her magic on him: state 'PLAYING' with pool.duel set
// (startSeluDuel(), updateSeluDuel()). She glyph-walks across the air between attacks, leaving glyph mines
// that arm and burst, and casts:
//   bolt   sigils lock onto where he is going, then lightning strikes each one
//   orbs   weeping orbs that drift after him (one flame bursts each)
//   beam   a beam of weeping light: dodge it, or fire into it to drive it back; drive it all the way back to
//          her hand and it breaks against her (backlash): she reels, stunned, and takes double fire damage
//   bind   a ring of glyphs closes round him: out of it before it closes, or he is chained and hurt
//   ward   a mirror ward: his fire is turned back on him as sparks while it holds
// Her life bar (SD_HP) falls toward a fight that looks winnable, but at SD_DOOM_AT (a quarter) she rises out
// of reach, untouchable, and casts the gigantic spells: the glyph storm (columns of lightning sweeping the
// sky), then the weeping eye, which holds him in chains and strips his hearts one by one. Those spells never
// end the game: when his last heart is gone, sdDefeat() goes back to the pool's steps (state 'POOL'): he falls
// to the shore beside Ilythra's body ('downed'), she looms over him radiating power ('loom'), and Brown
// Jenkins steps in. Checkpoints: the duel's start and SD_CHECKPOINTS (poolCheckpoint.duel; RESTART resumes
// there via startPool(false, true)). Drawing: render-seluna-duel.js. Classic script, shared global scope.

const SD_HP = 100;
const SD_DOOM_AT = 25;              // a quarter of her life: the gigantic spells begin
const SD_FLAME_DMG = 0.3;           // per flame on her (x2 while she reels from a backlash)
const SD_CHECKPOINTS = [50];
const SD_GLYPH_ARM = 80, SD_GLYPH_BURST = 18, SD_GLYPH_R = 44;   // glyph mines left on her air-walk
const SD_MARK_LOCK = 46;            // frames from a sigil appearing to its lightning
const SD_BEAM_WIND = 56, SD_BEAM_PUSH = 11, SD_BEAM_MAX = 330;
const SD_BACKLASH_DMG = 8, SD_STUN = 160;
const SD_BIND_CLOSE = 80, SD_CHAIN = 50;
const SD_WARD_FRAMES = 210;
const SD_PTS_ORB = 10, SD_PTS_GLYPH = 5, SD_PTS_BACKLASH = 300, SD_PTS_HIT = 2;
const SD_TITLE = ['THE POSSESSED QUEEN', 'Seluna, vessel of the Angel that Weeps'];
const SD_LINES = {
  resist: 'Resist it. I don\'t want to hurt you!',
  devour: 'I will devour you!',
  start: 'Every glyph she ever learned, every word of power in her blood. All of it is mine now.',
  walk: 'She runs on her glyphs. Stay clear of the marks she leaves in the air.',
  bolt: 'Stand still, little flame. Let the sky find you.',
  orbs: 'Tears of the Angel. Taste them.',
  orbsHint: 'My fire can burst those.',
  beam: 'Burn against me, then. Burn until you are ash.',
  beamHint: 'Fire into the beam! Drive it back at her!',
  backlash: 'It broke against my fire! She is reeling!',
  bind: 'Kneel in my circle.',
  bindHint: 'Out of the circle before it closes!',
  ward: 'Your fire is mine now. Breathe, and burn yourself.',
  wardHint: 'Her ward turns my fire back on me. Hold it until it fades.',
  selu: 'Cyndraxx... I cannot hold it back... do not stop!',
  sorryNow: 'Forgive me, Seluna. I have to.',
  ascend: 'Enough. You have amused me, little flame. Now see what a queen of Sherazzendar truly is.',
  glance: 'My fire cannot touch her now!',
  storm: 'Every star of the old magic, falling for you.',
  eye: 'Behold the eye that weeps. Drown in its tears.',
  loom: 'There is no fire left in you. Lie still beside the dead spider, little flame, and I will drink you slowly.',
  think: 'I cannot move. Sarai... forgive me.',
  sorry: 'I\'m sorry I harmed you, loyal dragon.',
  notYou: 'It was not you who struck me. It was the thing in the pool.'
};

function sdP() { return POOL_SELU_SC * 1.25; }
function sdMinCY() { return Math.max(10 * sdP() + 64, height * 0.17); }
function sdMaxCY() { return poolLakeY() - 12 * sdP() - 16; }
function sdMinX() { return Math.min(width - 60, Math.max(width * 0.56, dragon.baseX + 170)); }
function sdMaxX() { return width - 44; }
function sdTier(D) { return D.hp > 75 ? 1 : D.hp > 50 ? 2 : 3; }
// her chest at (x, cy): she floats on her glyphs, her feet U.alt above the shore
function sdSetPos(x, cy) {
  const U = pool.selu;
  U.x = x;
  U.alt = U.y - cy - 12 * sdP() - U.lift * 40;
}
function sdSegDist(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  const u = L ? Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L)) : 0;
  return Math.hypot(px - x0 - dx * u, py - y0 - dy * u);
}
function sdLine(key, who, text, dur) { poolSayOnce('sd_' + key, who, text, dur || 220); }

// the duel begins (step 'duel' in poolAfterSteps(), or a restart from its checkpoint)
function startSeluDuel(hp) {
  const P = pool, U = P.selu;
  const c = poolSeluChest(U);
  P.duel = {
    t: 0, hp: hp || SD_HP, flash: 0, flashW: 0, phase: 'fight', mode: 'intro', mt: 0, cyc: -1, tier: 0,
    sx: Math.max(sdMinX(), Math.min(sdMaxX(), c.x)), sy: Math.max(sdMinCY(), Math.min(sdMaxCY(), c.y)),
    walk: null, pending: null, n: 0, k: 0,
    glyphs: [], orbs: [], marks: [], strikes: [], beam: null, bind: null, sparks: [], cols: [],
    ward: 0, wardUp: 0, stun: 0, chain: 0, chainX: 0, chainY: 0,
    dark: 0, sig: 0, eye: 0, pulse: 0, dt: 0, sweepX: 0, from: null, title: 230
  };
  U.mounted = false; U.kneel = 0; U.collapse = 0; U.infect = 1; U.lift = 0; U.fly = 'none'; U.run = false;
  U.wind = 0; U.bolt = null; U.cast = 30; U.fury = false;
  P.ward = 0; P.bind = 0; P.vs = 0; P.after = true;
  P.say = null;
  lives = maxLives;
  if (!poolCheckpoint || !poolCheckpoint.duel || poolCheckpoint.hp > P.duel.hp) poolCheckpoint = { duel: true, hp: P.duel.hp };
  isHoldingAction = false; holdTimer = 0;
  invulnerableTimer = 60;
  state = 'PLAYING';
  sound.magicShimmer(1.6, 0.4); sound.spawnWail(0.8);
  updateLevelBadgeUI();
  updateHeartsDisplay();
}
// RESTART after a game over in the duel: the spawn already burned, Ilythra dead on the shore
function sdResume(hp) {
  const P = pool, S = P.spawn, sp = P.spider, U = P.selu, b = poolBodySpot();
  S.rise = 1; S.dead = 1; S.sink = 1; P.after = true; P.vs = 0;
  P.lashes = []; P.globs = []; P.lings = [];
  sp.state = 'dead'; sp.dead = true; sp.x = b.x; sp.y = b.y; sp.rot = 0; sp.wx = b.x + P.scroll;
  U.x = b.x + 26 * POOL_SELU_SC; U.y = poolFeetY(); U.lift = 1; U.infect = 1;
  P.steps = poolAfterSteps();
  P.i = P.steps.findIndex(s => s.act === 'duel');
  P.fade = 30;
  startSeluDuel(hp);
}

function updateSeluDuel() {
  const P = pool, D = P.duel;
  P.t++; P.clock++; D.t++;
  if (P.fade > 0) P.fade--;
  if (P.shake > 0) P.shake *= 0.88;
  if (P.say && ++P.say.t >= P.say.dur) P.say = null;
  if (P.cpFlash > 0) P.cpFlash--;
  if (D.title > 0) D.title--;
  if (D.flash > 0) D.flash--;
  if (D.flashW > 0) D.flashW--;
  if (P.selu.cast > 0) P.selu.cast--;
  levelTimerSeconds = D.t / 60;
  if (P.t % 20 === 0) updateLevelBadgeUI();
  P.vs = 0;
  poolWorldFx();
  sdDragonPhysics(P, D);
  if (state !== 'PLAYING') return;
  sdSelunaUpdate(P, D);
  if (state !== 'PLAYING') return;
  sdHazards(P, D);
  if (state !== 'PLAYING') return;
  sdFlames(P, D);
  if (D.phase === 'fight') {
    SD_CHECKPOINTS.forEach(c => {
      if (D.hp <= c && D.hp > SD_DOOM_AT && poolCheckpoint && poolCheckpoint.hp > c) { poolCheckpoint = { duel: true, hp: c }; P.cpFlash = 150; sound.magicShimmer(0.6, 0.2); }
    });
    if (D.hp <= SD_DOOM_AT) sdBeginDoom(P, D);
  }
}

// a hit on him: before the gigantic spells it is an ordinary heart (and can end the game); after, sdDoomHit()
function sdHit(fromX) {
  if (pool.duel.phase === 'doom') return sdDoomHit(false, fromX);
  return poolHitDragon(fromX);
}
// the gigantic spells: a heart each, and when the last is gone he falls (never a game over)
function sdDoomHit(force, fromX) {
  if (!force && invulnerableTimer > 0) return false;
  const D = pool.duel;
  if (D.phase !== 'doom') return false;
  lives = Math.max(0, lives - 1);
  updateHeartsDisplay();
  sound.hit();
  invulnerableTimer = 50;
  pool.shake = Math.max(pool.shake, 7);
  if (fromX !== undefined) dragon.vx += fromX > dragon.x ? -5 : 5;
  for (let i = 0; i < 14; i++) particles.push({ x: dragon.x, y: dragon.y, vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.5) * 7, size: 2 + Math.random() * 3, life: 22 + Math.random() * 15, color: i % 3 ? '#c0182c' : '#bfffe0' });
  if (lives <= 0) sdDefeat();
  return true;
}

function sdDragonPhysics(P, D) {
  const lakeY = poolLakeY();
  if (D.chain > 0) {
    // held fast in her chains: no flight
    D.chain--;
    dragon.velocity = 0; dragon.vx = 0;
    dragon.x += (D.chainX - dragon.x) * 0.2;
    dragon.y += (D.chainY - dragon.y) * 0.2 + Math.sin(P.t * 0.9) * 0.6;
    if (P.t % 12 === 0) dragon.wingState = 0.4;
    isHoldingAction = false;
    return;
  }
  dragon.velocity += dragon.gravity;
  dragon.y += dragon.velocity;
  if (isHoldingAction) {
    holdTimer++;
    if (holdTimer > 4 && holdTimer < 45) { dragon.vx += 0.95; dragon.wingState = 0.8; sound.whoosh(); }
  }
  dragon.x += dragon.vx;
  dragon.vx *= 0.90;
  const thirty = width * 0.30;
  if (dragon.x > dragon.baseX) {
    let back = 1.2;
    if (dragon.x > thirty) back = 3.5 + (dragon.x - thirty) / (width - thirty) * 9.0;
    dragon.x = Math.max(dragon.baseX, dragon.x - back);
  }
  dragon.x = Math.max(dragon.size / 2, Math.min(width * 0.62, dragon.x));
  if (dragon.y - dragon.size / 2 <= 0) { dragon.y = dragon.size / 2 + 1; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y + dragon.size / 2 >= lakeY) {
    if (D.phase === 'doom') sdDoomHit(false); else poolHitDragon();
    if (state !== 'PLAYING') return;
    dragon.y = lakeY - dragon.size / 2 - 1;
    dragon.velocity = -7.5;
    poolSplash(dragon.x, 18, true);
  }
}

// ---- her moves ----
function sdPickAttack(D) {
  const tier = sdTier(D);
  if (tier !== D.tier) { D.tier = tier; D.cyc = -1; }
  const list = tier === 1 ? ['bolt', 'orbs', 'bolt', 'beam', 'bind']
             : tier === 2 ? ['ward', 'bolt', 'orbs', 'beam', 'bolt', 'bind']
             : ['ward', 'combo', 'beam', 'bind', 'bolt', 'combo'];
  D.cyc++;
  return list[D.cyc % list.length];
}
// the glyph walk: she runs across the air to a new spot, swooping toward his height, a ring of light under
// every step and a glyph mine hung in the air behind her every few steps
function sdStartWalk(P, D) {
  const minX = sdMinX(), maxX = sdMaxX(), minY = sdMinCY(), maxY = sdMaxCY();
  let tx = D.sx, ty = D.sy;
  for (let i = 0; i < 8; i++) {
    tx = minX + Math.random() * Math.max(1, maxX - minX);
    ty = minY + Math.random() * Math.max(1, maxY - minY);
    if (Math.hypot(tx - D.sx, ty - D.sy) > 110) break;
  }
  const cx = Math.max(dragon.baseX + 130, Math.min(D.sx, tx) - width * 0.18);
  const cy = Math.max(minY, Math.min(maxY, dragon.y));
  const dist = Math.hypot(cx - D.sx, cy - D.sy) + Math.hypot(tx - cx, ty - cy);
  const T = Math.round(Math.max(50, Math.min(100, dist / (sdTier(D) === 3 ? 5.5 : 4.5))));
  D.walk = { x0: D.sx, y0: D.sy, cx: cx, cy: cy, x1: tx, y1: ty, T: T, t: 0 };
  D.mode = 'walk'; D.mt = 0;
  D.pending = sdPickAttack(D);
  P.selu.run = true;
  if (D.t > 200) sdLine('walk', 'CYN', SD_LINES.walk, 200);
}
function sdStartAttack(P, D, a) {
  const U = P.selu;
  D.mode = a; D.mt = 0; U.run = false;
  const tier = sdTier(D);
  if (a === 'bolt') { D.n = tier + 2; D.k = 0; U.cast = 30; sdLine('bolt', 'ANGEL', SD_LINES.bolt); }
  else if (a === 'orbs') { D.n = tier + 2; U.cast = 34; sound.magicShimmer(0.8, 0.3); sdLine('orbs', 'ANGEL', SD_LINES.orbs); }
  else if (a === 'combo') { D.n = 3; D.k = 0; U.cast = 34; sound.magicShimmer(0.8, 0.3); }
  else if (a === 'beam') { D.beam = { phase: 'wind', t: 0, aimX: dragon.x, aimY: dragon.y, front: 0, clash: 0, ang: Math.PI }; sound.magicShimmer(1.2, 0.5); sdLine('beam', 'ANGEL', SD_LINES.beam); }
  else if (a === 'bind') {
    D.bind = { x: dragon.x, y: dragon.y, t: 0, R0: 86, free: false, caught: false };
    U.cast = 30; sound.chainRattle(0.35);
    if (!pool.said.sd_bind) sdLine('bind', 'ANGEL', SD_LINES.bind); else sdLine('bindHint', 'CYN', SD_LINES.bindHint);
  } else if (a === 'ward') { D.ward = SD_WARD_FRAMES; U.cast = 26; sound.magicShimmer(1.4, 0.4); sound.swordRing(); sdLine('ward', 'ANGEL', SD_LINES.ward); }
}
function sdAddMark(D) {
  const lakeY = poolLakeY();
  const x = Math.max(30, Math.min(width * 0.68, dragon.x + dragon.vx * 10 + (Math.random() - 0.5) * 24));
  const y = Math.max(30, Math.min(lakeY - 24, dragon.y + dragon.velocity * 9 + (Math.random() - 0.5) * 24));
  D.marks.push({ x: x, y: y, t: 0, seed: Math.random() * 100 });
  D.k++;
  sound.magicShimmer(0.25, 0.12);
}
function sdReleaseOrbs(P, D) {
  const h = poolSeluHand(P.selu, POOL_SELU_SC);
  for (let i = 0; i < D.n; i++) {
    const a = Math.PI + (i - (D.n - 1) / 2) * 0.5;
    D.orbs.push({ x: h.x, y: h.y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, r: 11, life: 420, t: 0, seed: Math.random() * 10 });
  }
  sound.arcaneBolt(0.6);
  if (P.said.sd_orbs) sdLine('orbsHint', 'CYN', SD_LINES.orbsHint, 180);
}

function sdSelunaUpdate(P, D) {
  const U = P.selu, p = sdP();
  U.dir = dragon.x < U.x ? -1 : 1;
  U.lift = 0; U.fly = 'none';
  if (D.ward > 0) { D.ward--; D.wardUp = Math.min(1, D.wardUp + 0.07); } else D.wardUp = Math.max(0, D.wardUp - 0.08);
  if (D.phase === 'doom') { sdDoom(P, D); return; }
  if (D.stun > 0) {
    // reeling from the backlash: she sinks, sways, and the glyphs under her flicker
    D.stun--;
    U.run = false;
    D.sy = Math.min(sdMaxCY(), D.sy + 0.45);
    sdSetPos(D.sx + Math.sin(D.t * 0.25) * 6, D.sy);
    if (D.stun === 0) sdStartWalk(P, D);
  } else {
    D.mt++;
    const tier = sdTier(D);
    if (D.mode === 'intro') {
      U.cast = 2;
      if (D.mt === 20) poolSay('ANGEL', SD_LINES.start, 220);
      if (D.mt >= 90) sdStartWalk(P, D);
    } else if (D.mode === 'walk') {
      const W = D.walk;
      W.t++;
      const u = Math.min(1, W.t / W.T), e = u * u * (3 - 2 * u), v = 1 - e;
      D.sx = v * v * W.x0 + 2 * v * e * W.cx + e * e * W.x1;
      D.sy = v * v * W.y0 + 2 * v * e * W.cy + e * e * W.y1;
      U.ph += 0.3;
      if (W.t % 7 === 0) {
        P.rings.push({ wx: U.x + Math.sin(U.ph) * 1.3 * p + P.scroll, y: U.y - U.alt, t: 0 });
        if (W.t % 14 === 0) sound.magicShimmer(0.2, 0.12);
      }
      const every = tier === 1 ? 24 : tier === 2 ? 19 : 14;
      if (D.t > 150 && u > 0.12 && u < 0.92 && W.t % every === 0) D.glyphs.push({ x: D.sx, y: D.sy, t: 0, rot: Math.random() * 6 });
      if (u >= 1) sdStartAttack(P, D, D.pending);
    } else if (D.mode === 'bolt') {
      if (D.k < D.n && D.mt >= 10 && (D.mt - 10) % (tier === 3 ? 16 : 20) === 0) sdAddMark(D);
      if (D.k < D.n) U.cast = 4;
      if (D.k >= D.n && !D.marks.length && D.mt > 20) sdStartWalk(P, D);
    } else if (D.mode === 'orbs') {
      if (D.mt === 34) sdReleaseOrbs(P, D);
      if (D.mt >= 70) sdStartWalk(P, D);
    } else if (D.mode === 'combo') {
      if (D.mt === 34) { D.n = 3; sdReleaseOrbs(P, D); D.k = 0; }
      if (D.mt >= 50 && D.k < 3 && (D.mt - 50) % 18 === 0) { D.n = 3; sdAddMark(D); }
      if (D.mt > 34 && D.k < 3) U.cast = 4;
      if (D.mt > 60 && D.k >= 3 && !D.marks.length) sdStartWalk(P, D);
    } else if (D.mode === 'beam') {
      if (!D.beam) sdStartWalk(P, D);
    } else if (D.mode === 'bind') {
      if (!D.bind) sdStartWalk(P, D);
    } else if (D.mode === 'ward') {
      if (D.mt >= 30) sdStartWalk(P, D);
    }
    sdSetPos(D.sx, D.sy + (U.run ? 0 : Math.sin(D.t * 0.05) * 5));
    // her true self breaks through once
    if (D.hp < 62 && !P.said.sd_selu) { sdLine('selu', 'SELU', SD_LINES.selu, 230); }
    else if (D.hp < 56 && P.said.sd_selu && !P.say) sdLine('sorryNow', 'CYN', SD_LINES.sorryNow, 180);
  }
  // touching her: the glyph-fire round her throws him back
  const c = poolSeluChest(U);
  if (Math.abs(dragon.x - c.x) < 6 * p + 14 && Math.abs(dragon.y - c.y) < 12 * p + 10) {
    if (sdHit(c.x)) dragon.vx = -8; else dragon.vx = Math.min(dragon.vx, -5);
  }
}

// a backlash: his fire drives the beam all the way back into her hand
function sdBacklash(P, D) {
  const U = P.selu, c = poolSeluChest(U);
  D.beam = null;
  D.stun = SD_STUN; D.ward = 0;
  D.hp = Math.max(0, D.hp - SD_BACKLASH_DMG);
  D.flash = 12; D.flashW = 8; P.shake = 9;
  D.marks = []; D.bind = null;
  sound.collapseBoom(); sound.spawnWail(0.8);
  for (let i = 0; i < 40; i++) { const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 6; particles.push({ x: c.x, y: c.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: 2 + Math.random() * 4, life: 26 + Math.random() * 20, color: ['#ffcf6b', '#ff7a2a', '#bfffe0', '#d8b8ff'][i % 4] }); }
  poolScore(SD_PTS_BACKLASH);
  poolSay('CYN', SD_LINES.backlash, 170);
}

// ---- the hazards: glyph mines, lightning sigils, orbs, the beam, the binding ring, sparks, storm columns ----
function sdHazards(P, D) {
  const U = P.selu, lakeY = poolLakeY(), half = dragon.size / 2 - 8;
  // glyph mines: they arm, then burst
  D.glyphs.forEach(g => {
    g.t++; g.rot += 0.03;
    if (g.t === SD_GLYPH_ARM) sound.magicShimmer(0.3, 0.1);
    if (g.t >= SD_GLYPH_ARM && g.t < SD_GLYPH_ARM + 10) {
      const r = SD_GLYPH_R * (0.4 + 0.6 * (g.t - SD_GLYPH_ARM) / 10);
      if (Math.hypot(dragon.x - g.x, dragon.y - g.y) < r + half && sdHit(g.x)) { if (state !== 'PLAYING') return; }
    }
    if (g.t >= SD_GLYPH_ARM + SD_GLYPH_BURST) g.gone = true;
  });
  if (state !== 'PLAYING') return;
  D.glyphs = D.glyphs.filter(g => !g.gone);
  // lightning sigils
  D.marks.forEach(m => {
    m.t++;
    if (m.t === SD_MARK_LOCK) {
      const h = poolSeluHand(U, POOL_SELU_SC);
      D.strikes.push({ x0: h.x, y0: h.y, x1: m.x, y1: m.y, t: 0, seed: m.seed });
      sound.arcaneBolt(0.8);
      U.cast = Math.max(U.cast, 10);
      for (let i = 0; i < 10; i++) particles.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 2 + Math.random() * 2, life: 16, color: i % 2 ? '#eafff4' : '#7dffc0' });
      if (Math.hypot(dragon.x - m.x, dragon.y - m.y) < 30 + half * 0.5) sdHit(m.x);
      m.gone = true;
    }
  });
  if (state !== 'PLAYING') return;
  D.marks = D.marks.filter(m => !m.gone);
  D.strikes.forEach(s => s.t++);
  D.strikes = D.strikes.filter(s => s.t < 14);
  // weeping orbs drifting after him
  const omax = sdTier(D) === 3 ? 3.1 : 2.5;
  D.orbs.forEach(o => {
    o.t++; o.life--;
    const dx = dragon.x - o.x, dy = dragon.y - o.y, d = Math.hypot(dx, dy) || 1;
    if (o.t > 20) { o.vx += dx / d * 0.09; o.vy += dy / d * 0.09; }
    const sp = Math.hypot(o.vx, o.vy);
    if (sp > omax) { o.vx *= omax / sp; o.vy *= omax / sp; }
    o.x += o.vx; o.y += o.vy;
    if (o.y > lakeY - 4) { o.gone = true; poolSplash(o.x, 6, false); return; }
    if (d < o.r + half) { o.gone = true; poolIchor(o.x, o.y, 8); sdHit(o.x); }
  });
  if (state !== 'PLAYING') return;
  D.orbs = D.orbs.filter(o => !o.gone && o.life > 0);
  // the beam
  const B = D.beam;
  if (B) {
    B.t++;
    const h = poolSeluHand(U, POOL_SELU_SC);
    if (B.phase === 'wind') {
      U.cast = 3;
      if (B.t < SD_BEAM_WIND - 18) { B.aimX += (dragon.x - B.aimX) * 0.1; B.aimY += (dragon.y - B.aimY) * 0.08; }
      B.ang = Math.atan2(B.aimY - h.y, B.aimX - h.x);
      B.ox = h.x; B.oy = h.y;
      if (B.t >= SD_BEAM_WIND) {
        B.phase = 'fire'; B.t = 0; B.front = 12;
        sound.arcaneBolt(1.3); sound.spawnWail(0.4);
        sdLine('beamHint', 'CYN', SD_LINES.beamHint, 200);
      }
    } else if (B.phase === 'fire') {
      U.cast = 3;
      B.ox = h.x; B.oy = h.y;
      if (B.clash > 0) B.clash--;
      else B.front += sdTier(D) === 3 ? 3.0 : 2.5;
      const ex = B.ox + Math.cos(B.ang) * B.front, ey = B.oy + Math.sin(B.ang) * B.front;
      if (P.t % 3 === 0) poolDrop(ex, ey, (Math.random() - 0.5) * 3, -1 - Math.random() * 2, 2 + Math.random() * 2, true);
      if (sdSegDist(dragon.x, dragon.y, B.ox, B.oy, ex, ey) < 16 + half) {
        if (sdHit(ex)) { dragon.vx = -6; if (state !== 'PLAYING') return; }
      }
      if (B.t > SD_BEAM_MAX || B.front > Math.hypot(width, height)) { B.phase = 'fade'; B.t = 0; }
    } else if (B.phase === 'fade') {
      B.ox = h.x; B.oy = h.y;
      if (B.t > 20) D.beam = null;
    }
  }
  // the binding ring
  const Bd = D.bind;
  if (Bd) {
    Bd.t++;
    const R = sdBindR(Bd);
    if (Bd.t <= SD_BIND_CLOSE && !Bd.free && Math.hypot(dragon.x - Bd.x, dragon.y - Bd.y) > R + 4) { Bd.free = true; sound.magicShimmer(0.4, 0.15); }
    if (Bd.t === SD_BIND_CLOSE) {
      if (!Bd.free) {
        Bd.caught = true;
        D.chain = SD_CHAIN; D.chainX = dragon.x; D.chainY = dragon.y;
        sound.chainRattle(0.8);
        sdHit(Bd.x);
        if (state !== 'PLAYING') return;
      } else sound.magicShimmer(0.3, 0.1);
    }
    if (Bd.t > SD_BIND_CLOSE + (Bd.caught ? SD_CHAIN : 24)) D.bind = null;
  }
  // his own fire turned back by her ward
  D.sparks.forEach(s => {
    s.x += s.vx; s.y += s.vy; s.life--;
    if (Math.hypot(dragon.x - s.x, dragon.y - s.y) < 7 + half) { s.life = 0; sdHit(s.x); }
  });
  if (state !== 'PLAYING') return;
  D.sparks = D.sparks.filter(s => s.life > 0);
  // the storm's columns of lightning
  D.cols.forEach(c => {
    c.t++;
    if (c.t === c.warn) { sound.arcaneBolt(1.1); poolSplash(c.x, 14, true); P.shake = Math.max(P.shake, 4); }
    if (c.t >= c.warn && c.t < c.warn + 10 && Math.abs(dragon.x - c.x) < c.w / 2 + half) sdDoomHit(false, c.x);
    if (c.t >= c.warn + 20) c.gone = true;
  });
  if (state !== 'PLAYING') return;
  D.cols = D.cols.filter(c => !c.gone);
}
function sdBindR(Bd) { return 18 + (Bd.R0 - 18) * Math.max(0, 1 - Bd.t / SD_BIND_CLOSE); }

// ---- his fire: drives the beam back, bursts orbs and glyphs, burns her; her ward turns it back on him ----
function sdFlames(P, D) {
  const U = P.selu, lakeY = poolLakeY(), p = sdP(), c = poolSeluChest(U);
  const doom = D.phase === 'doom';
  let reflected = 0, burned = false;
  flames.forEach(f => {
    if (f.life <= 0 || f.hitPool) return;
    if (f.y >= lakeY - 2) {
      f.life = 0;
      if (Math.random() < 0.5) particles.push({ x: f.x, y: lakeY - 4, vx: (Math.random() - 0.5), vy: -1 - Math.random(), size: 4 + Math.random() * 4, life: 30, color: 'rgba(220,220,235,0.5)', isSmoke: true });
      return;
    }
    const B = D.beam;
    if (B && B.phase === 'fire') {
      const ex = B.ox + Math.cos(B.ang) * B.front, ey = B.oy + Math.sin(B.ang) * B.front;
      if (sdSegDist(f.x, f.y, B.ox, B.oy, ex, ey) < 24) {
        f.life = 0; f.hitPool = true;
        B.front = Math.max(0, B.front - SD_BEAM_PUSH); B.clash = 14;
        for (let i = 0; i < 2; i++) particles.push({ x: ex, y: ey, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 2 + Math.random() * 3, life: 14 + Math.random() * 8, color: Math.random() < 0.5 ? '#ffcf6b' : '#bfffe0' });
        if (B.front <= 26) sdBacklash(P, D);
        return;
      }
    }
    for (const o of D.orbs) {
      if (!o.gone && Math.hypot(o.x - f.x, o.y - f.y) < o.r + 10) { o.gone = true; f.life = 0; f.hitPool = true; poolIchor(o.x, o.y, 8); sound.spiderSquish(); poolScore(SD_PTS_ORB); return; }
    }
    for (const g of D.glyphs) {
      if (!g.gone && g.t < SD_GLYPH_ARM && Math.hypot(g.x - f.x, g.y - f.y) < 24) {
        g.gone = true; f.life = 0; f.hitPool = true; poolScore(SD_PTS_GLYPH);
        for (let i = 0; i < 8; i++) particles.push({ x: g.x, y: g.y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, size: 2, life: 16, color: '#7dffc0' });
        return;
      }
    }
    if (D.ward > 0 && Math.hypot(f.x - c.x, f.y - c.y) < sdWardR()) {
      f.life = 0; f.hitPool = true;
      if (reflected++ % 2 === 0) {
        const a = Math.atan2(dragon.y - f.y, dragon.x - f.x) + (Math.random() - 0.5) * 0.35;
        D.sparks.push({ x: f.x, y: f.y, vx: Math.cos(a) * 6.5, vy: Math.sin(a) * 6.5, life: 90 });
      }
      return;
    }
    const dx = (f.x - c.x) / (6.5 * p + 6), dy = (f.y - c.y) / (12 * p);
    if (dx * dx + dy * dy < 1) {
      f.life = 0; f.hitPool = true;
      if (doom) {
        for (let i = 0; i < 3; i++) particles.push({ x: f.x, y: f.y, vx: -2 - Math.random() * 3, vy: (Math.random() - 0.5) * 5, size: 2, life: 14, color: '#eafff4' });
        sdLine('glance', 'CYN', SD_LINES.glance, 160);
        return;
      }
      D.hp = Math.max(0, D.hp - SD_FLAME_DMG * (D.stun > 0 ? 2 : 1));
      D.flash = Math.max(D.flash, 3);
      burned = true;
      for (let i = 0; i < 3; i++) particles.push({ x: f.x, y: f.y, vx: -1 - Math.random() * 3, vy: (Math.random() - 0.5) * 4, size: 2 + Math.random() * 3, life: 12 + Math.random() * 8, color: Math.random() < 0.5 ? '#f1c40f' : '#e67e22' });
    }
  });
  if (burned) poolScore(SD_PTS_HIT);
  if (reflected && D.ward > 0) sdLine('wardHint', 'CYN', SD_LINES.wardHint, 200);
}
function sdWardR() { return 15 * sdP(); }

// ---- the gigantic spells, from a quarter of her life: she cannot be touched, and he cannot win ----
function sdBeginDoom(P, D) {
  const U = P.selu;
  D.phase = 'doom'; D.dt = 0; D.hp = SD_DOOM_AT;
  D.glyphs = []; D.orbs = []; D.marks = []; D.sparks = []; D.beam = null; D.bind = null;
  D.stun = 0; D.ward = 0; D.chain = 0;
  D.from = { x: D.sx, y: D.sy };
  D.sweepX = width * 0.82;
  U.run = false;
  sound.spawnWail(1.2); sound.magicShimmer(2.2, 0.5);
  P.shake = 8; D.flashW = 10;
  poolSay('ANGEL', SD_LINES.ascend, 260);
}
function sdDoom(P, D) {
  const U = P.selu, T = ++D.dt;
  const tx = width * 0.68, ty = sdMinCY() + 6;
  U.cast = 3;
  if (T <= 110) {
    const k = T / 110, e = k * k * (3 - 2 * k);
    D.sx = D.from.x + (tx - D.from.x) * e; D.sy = D.from.y + (ty - D.from.y) * e;
  } else { D.sx = tx + Math.sin(T * 0.03) * 8; D.sy = ty + Math.sin(T * 0.05) * 5; }
  sdSetPos(D.sx, D.sy);
  D.dark = Math.min(0.55, T / 110 * 0.55);
  D.sig = Math.min(1, T / 140);
  // the glyph storm: columns of lightning down the whole sky, sweeping right to left, faster and faster;
  // every third one falls where he is
  if (T >= 120 && T < 520) {
    const gap = Math.round(Math.max(12, 26 - (T - 120) / 400 * 14));
    if ((T - 120) % gap === 0) {
      const n = D.cols.length;
      let x;
      if (n % 3 === 2) x = dragon.x;
      else { x = D.sweepX; D.sweepX -= 64; if (D.sweepX < 24) D.sweepX = width * 0.78; }
      D.cols.push({ x: x, t: 0, warn: 44, w: 56, seed: Math.random() * 100 });
      D.colN = (D.colN || 0) + 1;
    }
    if (T === 130) poolSay('ANGEL', SD_LINES.storm, 220);
  }
  // the weeping eye: it opens behind her, chains him where he flies, and its tears strip his hearts
  if (T >= 520) {
    D.eye = Math.min(1, (T - 520) / 80);
    if (T === 524) { poolSay('ANGEL', SD_LINES.eye, 260); sound.spawnWail(1.4); sound.magicShimmer(2.4, 0.6); }
    if (T === 600) {
      D.chain = 100000; D.chainX = Math.max(dragon.baseX, Math.min(width * 0.45, dragon.x)); D.chainY = Math.max(height * 0.3, Math.min(poolLakeY() - 70, dragon.y));
      sound.chainRattle(1.0);
    }
    if (T >= 640 && (T - 640) % 44 === 0) {
      D.pulse = 32; D.flashW = 14; P.shake = 10;
      sound.collapseBoom(); sound.arcaneBolt(1.5);
      sdDoomHit(true, D.sx);
    }
  }
  if (D.pulse > 0) D.pulse--;
}

// his last heart is gone: back to the pool's steps (state 'POOL'): he falls to the shore by Ilythra
function sdDefeat() {
  const P = pool, D = P.duel;
  D.phase = 'over';
  D.cols = []; D.glyphs = []; D.orbs = []; D.marks = []; D.sparks = []; D.beam = null; D.bind = null;
  D.chain = 0; D.ward = 0;
  state = 'POOL';
  isHoldingAction = false; holdTimer = 0; invulnerableTimer = 0;
  P.say = null;
  P.i++;
  poolStepBegin();
}

// ---- the steps after the duel (called from pool.js) ----
function sdStepBegin(P, s) {
  if (s.act === 'downed') {
    const bx = poolBodySpot().x;
    P.downed = { x: Math.max(dragon.size, bx - 78), y: poolFeetY() - 14, vy: dragon.velocity || 0, rot: 0, landed: false };
    P.loomHold = true;
    sound.spawnWail(0.6);
  } else if (s.act === 'loom') {
    sound.magicShimmer(1.8, 0.5); sound.heartbeat(0.7);
  } else if (s.act === 'banish') {
    P.downed = null;                  // he rises again; Nyarlathotep's kindness is added to his debt
    lives = maxLives;
    updateHeartsDisplay();
  }
}
// runs every frame of the pool's scene steps (updatePoolScene())
function sdUpdateScene(P, s) {
  const D = P.duel, U = P.selu;
  if (D) {
    D.t++;
    if (D.title > 0) D.title = 0;
    D.dark = Math.max(0, D.dark - 0.004);
    D.eye = Math.max(0, D.eye - 0.012);
    D.sig = Math.max(0, D.sig - 0.008);
    if (D.pulse > 0) D.pulse--;
    if (D.flashW > 0) D.flashW--;
    D.wardUp = Math.max(0, D.wardUp - 0.08);
    D.strikes.forEach(x => x.t++); D.strikes = D.strikes.filter(x => x.t < 14);
  }
  const W = P.downed;
  if (W) {
    if (!W.landed) {
      // he drops out of the air, tumbling, and hits the shore beside her
      dragon.x += (W.x - dragon.x) * 0.06;
      W.vy += 0.45;
      dragon.y += W.vy;
      W.rot += 0.07;
      dragon.wingState = 0.3;
      if (dragon.y >= W.y) {
        dragon.y = W.y; W.landed = true; W.rot = 0.5;
        P.shake = 8;
        sound.hit(); sound.collapseBoom();
        for (let i = 0; i < 22; i++) particles.push({ x: dragon.x + (Math.random() - 0.5) * 50, y: W.y + 10, vx: (Math.random() - 0.5) * 4, vy: -1 - Math.random() * 2.5, size: 3 + Math.random() * 4, life: 30 + Math.random() * 20, color: 'rgba(150,140,160,0.6)', isSmoke: true });
      }
    } else {
      dragon.x += (W.x - dragon.x) * 0.2;
      dragon.y = W.y;
      W.rot += (0.22 - W.rot) * 0.15;
      dragon.wingState = 0.1;
    }
    dragon.velocity = 0;
  }
  if (P.loomHold) {
    // she comes down to hang over him, radiating power
    const tx = (W ? W.x : dragon.x) + 84, ty = (W ? W.y : dragon.y) - 112;
    if (D) { D.sx += (tx - D.sx) * 0.04; D.sy += (ty - D.sy) * 0.04; sdSetPos(D.sx, D.sy + Math.sin(P.clock * 0.05) * 4); }
    U.dir = -1; U.run = false; U.infect = 1;
    if (s.act === 'downed' || s.act === 'loom') U.cast = 0;
    P.loomK = Math.min(1, (P.loomK || 0) + 1 / 60);
    if (s.act === 'purge' && P.st > 140) P.loomHold = false;
  } else if (P.loomK > 0) P.loomK = Math.max(0, P.loomK - 1 / 40);
}
