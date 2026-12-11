// colossus.js — Threnody the colossus, the fight after the reunion (reunion.js). State PLAYING with `colossus` set.
// Phaeton's spell made the gold knight Threnody a giant of gold armor with green witchfire behind his visor. He
// holds the right of the screen, stepping slowly back over the castle as the world scrolls (COL_SCROLL), and
// fights with:
//   thrust: his greatsword raised, a dashed line of light tracking Cyndraxx, then locked (COL_THRUST_LOCK), and
//           the blade driven along it (dodge off the line);
//   slam:   the sword lifted overhead and brought down in front of him: a shockwave rolls along the ground and
//           rubble falls from the sky where markers flicker at the top of the screen;
//   bash:   his shield hurled out on his stretching arm at a ring that follows Cyndraxx, then locks;
//   guard:  the shield raised before his helm; fire clangs off it.
// Fire to the visor (his eyes) does COL_HEAD_DMG, anywhere else on the armor COL_BODY_DMG. Touching him, the blade,
// the shield, the shockwave or rubble costs a heart; the ground costs a heart, the top of the screen only stops him.
// Sarai rides on Cyndraxx's back the whole fight (saraiWithHim, no invincibility) and calls out advice
// (showKhaleesiBanner). Checkpoints at COL_CHECKPOINTS (HP); RESTART after a game over calls startColossus(false,
// true). At 0 HP the ending (state 'COLOSSUS', colEndSteps()): he falls to his knees, the witchfire pours out,
// the giant armor breaks apart around Threnody, his last words, then the VICTORY celebration.
// Save-code level character COL_CODE "G". Drawing: render-colossus.js.

const COL_HP = 100;
const COL_HEAD_DMG = 0.15;           // per flame on the visor
const COL_BODY_DMG = 0.03;           // per flame on the armor
const COL_SCROLL = 1.2;
const COL_SWORD_L = 40;              // blade length, in colossus units (colU() px each)
const COL_ARM_L = 34;                // how far his arms reach from the shoulder (witchfire lets them stretch)
const COL_THRUST_WIND = 62, COL_THRUST_LOCK = 22, COL_THRUST_GO = 9, COL_THRUST_HOLD = 16, COL_THRUST_BACK = 22;
const COL_SLAM_WIND = 58, COL_SLAM_GO = 9, COL_SLAM_HOLD = 30;
const COL_BOULDER_R = 30;      // the slam brings down one big boulder, not a shower of small ones
const COL_BASH_WIND = 46, COL_BASH_LOCK = 18, COL_BASH_GO = 12, COL_BASH_HOLD = 10, COL_BASH_BACK = 24;
const COL_GUARD = 150;
const COL_CHECKPOINTS = [66, 33];
const COL_PTS_HEAD = 4, COL_PTS_KILL = 2000;
const COL_CODE = 16;                 // save-code level character "G"
const COL_TITLE = ['THRENODY THE COLOSSUS', 'Phaeton\'s champion'];
const COL_LINES = {
  start: 'His eyes, Cyndraxx! The witchfire burns behind his visor. Burn it!',
  thrust: 'Watch the blade! Get off that line of light!',
  slam: 'The ground is shaking! Stay high and watch the sky!',
  bash: 'His shield! Get away from the ring!',
  guard: 'He is hiding behind his shield. Wait for him to lower it!',
  armor: 'His armor is too thick there. Aim for his eyes!',
  plea: 'Dragon... I can hear him in my head... End this. Please.',
  pity: 'He is suffering, Cyndraxx. Finish it. Set him free.',
  e1: 'Thank you, dragon. Tell my king... I kept my oath.',
  e2: 'Rest now, brave knight. It was Phaeton who did this to you, not Cyndraxx.',
  e3: 'Phaeton. I will remember that name.'
};

let colossus = null;
let colCheckpoint = null;

function colView() { return !!colossus && (state === 'PLAYING' || state === 'PAUSED' || state === 'GAMEOVER' || state === 'COLOSSUS'); }
function resetColossus() { colossus = null; }
function colCinematic() { return state === 'COLOSSUS'; }
function colMusicOn() { return !!colossus && (state === 'PLAYING' || state === 'COLOSSUS'); }
function colFloorY() { return height - groundHeight; }
// one colossus unit in px: he stands about 100 units tall
function colU() { return Math.max(3, Math.min((colFloorY() - 30) * 0.78 / 100, width / 78)); }
function colX() { const C = colossus; return width - 13 * colU() + (C ? C.step : 0); }
// local (units, feet at 0, facing left) to screen, and back
function colToScreen(lx, ly) { const u = colU(); return { x: colX() + lx * u, y: colFloorY() + ly * u }; }
function colToLocal(x, y) { const u = colU(); return { x: (x - colX()) / u, y: (y - colFloorY()) / u }; }
// his body, in units: rectangles plus the head circle
const COL_BODY = [
  { x: -10, y: -40, w: 9, h: 40 }, { x: 1, y: -40, w: 9, h: 40 },      // legs
  { x: -13, y: -72, w: 26, h: 34 },                                    // cuirass and tassets
  { x: -18, y: -78, w: 11, h: 11 }, { x: 7, y: -78, w: 11, h: 11 }     // pauldrons
];
function colHead() { return { x: -1, y: -84, r: 8 }; }
function colShoulder(front) { return front ? { x: -13, y: -71 } : { x: 12, y: -71 }; }

function startColossus(intro, resume) {
  if (!resume) colCheckpoint = null;
  resetReunion();
  clearLevelExtras();
  obstacles = []; battlements = []; archers = []; arrows = []; knights = []; khaleesis = [];
  trebuchets = []; trebuchetBoulders = []; collectableHearts = []; groundFlames = []; flames = [];
  particles = []; floatingTexts = []; blackDebris = [];
  if (bossState) bossState.active = false;
  khaleesiMounted = false;
  khaleesiBannerTimer = 0;
  saraiWithHim = true;             // she rides him for the whole fight, with no invincibility
  currentLevel = 5;
  levelTimerSeconds = 0;
  lives = maxLives;                // every heart refilled for the fight
  isHoldingAction = false;
  holdTimer = 0;
  colossus = {
    t: 0, fightT: 0, hp: COL_HP, scroll: 0, step: 0, stepPh: 0, title: intro ? 0 : 200, fade: intro ? 40 : 30,
    atk: null, cool: 150, last: '', flash: 0, heat: 0, shake: 0, clangCool: 0, said: {}, say: null, cpFlash: 0,
    waves: [], rubble: [], dust: [], scorch: [],
    structs: [], nextStruct: 0,       // the houses and walls he crushes as he backs away (colUpdateStructs())
    // the ending (state 'COLOSSUS')
    steps: null, i: 0, st: 0, typed: 0, clock: 0, buttons: null, kneel: 0, broken: 0, pieces: []
  };
  if (resume && colCheckpoint) { colossus.hp = colCheckpoint.hp; colossus.cpFlash = 150; colossus.said.start = true; }
  dragon.x = dragon.baseX; dragon.targetX = dragon.baseX; dragon.vx = 0;
  dragon.y = height * 0.36; dragon.velocity = 0; dragon.wingState = 1;
  invulnerableTimer = 60;
  state = 'PLAYING';
  updateLevelBadgeUI();
  updateHeartsDisplay();
  setTimeout(() => { if (colossus && !colossus.said.start && state === 'PLAYING') { colossus.said.start = true; showKhaleesiBanner(COL_LINES.start, 300); } }, intro ? 1800 : 3600);
}

function colSayOnce(key, text, dur) {
  const C = colossus;
  if (C.said[key]) return;
  C.said[key] = true;
  showKhaleesiBanner(text, dur || 240);
}
// Threnody speaking through the witchfire: a bubble with his portrait (render-colossus.js)
function colThrenSay(text, dur) { colossus.say = { text: text, t: 0, dur: dur || 300 }; }

function colCheckCheckpoint() {
  const C = colossus;
  const reached = COL_CHECKPOINTS.filter(c => C.hp <= c && C.hp > 0);
  if (!reached.length) return;
  const c = Math.min.apply(null, reached);
  if (colCheckpoint && colCheckpoint.hp <= c) return;
  colCheckpoint = { hp: c };
  C.cpFlash = 150;
  sound.magicShimmer(0.6, 0.2);
}

// slower and more deliberate at full strength, quicker as he weakens
function colPace() { return 1 - 0.35 * (1 - colossus.hp / COL_HP); }

function colPickAttack() {
  const C = colossus;
  const bag = ['thrust', 'thrust', 'slam', 'bash', 'guard'].filter(a => a !== C.last);
  const kind = bag[Math.floor(Math.random() * bag.length)];
  C.last = kind;
  const pace = colPace();
  C.atk = { kind: kind, t: 0, pace: pace, tx: dragon.x, ty: dragon.y, locked: false, hitDone: false };
  if (kind === 'thrust') { sound.swordRing(); }
  else if (kind === 'slam') {
    sound.stoneGrind();
    // one great block of the keep falls where a column of light marks the ground: near him, so he either boosts
    // past it or holds back (he rests at baseX and can only boost forward)
    const bx = dragon.baseX - 10 + Math.random() * 130;
    C.rubble.push({ x: bx, y: -40, vy: 0, warn: Math.round(COL_SLAM_WIND * pace) + 30, warn0: Math.round(COL_SLAM_WIND * pace) + 30,
      r: COL_BOULDER_R, rot: Math.random() * 6, spin: (Math.random() - 0.5) * 0.06, land: false });
  }
  else if (kind === 'bash') { sound.knightHit(); }
  else if (kind === 'guard') { sound.knightHit(); }
  colSayOnce(kind, COL_LINES[kind]);
}

// ---- the pose: where his hands, sword and shield are this frame (units) ----
function colPose() {
  const C = colossus, A = C.atk, u = colU();
  const sF = colShoulder(true), sB = colShoulder(false);
  const P = { hand: { x: -16, y: -46 }, swordA: -Math.PI * 0.62, sword: true, shield: { x: -3, y: -56 }, shieldR: 13, swordHot: false,
    shieldHot: false, lean: 0, glint: 0 };
  if (C.sword) P.sword = false;     // dropped at his fall (colBeginEnd)
  if (C.kneel > 0) return P;
  if (!A) return P;
  const toLocal = (x, y) => colToLocal(x, y);
  if (A.kind === 'thrust') {
    const W = A.w, t = A.t;
    const tgt = toLocal(A.tx, A.ty);
    const d = Math.hypot(tgt.x - sF.x, tgt.y - sF.y) || 1;
    const dx = (tgt.x - sF.x) / d, dy = (tgt.y - sF.y) / d;
    if (t < W) {
      // sword raised straight up, a glint at its tip
      P.hand = { x: sF.x + 2, y: sF.y - 18 }; P.swordA = -Math.PI / 2 - 0.08; P.glint = t / W; P.lean = -0.04;
    } else {
      const k = t - W, go = A.go, hold = A.hold;
      let ext;
      if (k < go) ext = k / go;
      else if (k < go + hold) ext = 1;
      else ext = Math.max(0, 1 - (k - go - hold) / COL_THRUST_BACK);
      const reach = -4 + ext * COL_ARM_L;
      P.hand = { x: sF.x + dx * reach, y: sF.y + dy * reach };
      P.swordA = Math.atan2(dy, dx);
      P.swordHot = k >= 2 && k < go + hold;
      P.lean = -0.08 * ext;
    }
  } else if (A.kind === 'slam') {
    const W = A.w, t = A.t;
    if (t < W) { const k = Math.min(1, t / 20); P.hand = { x: sF.x + 4 * k, y: sF.y - 26 * k }; P.swordA = -Math.PI / 2 - 0.25 * k; P.glint = t / W; P.lean = 0.05 * k; }
    else {
      const k = Math.min(1, (t - W) / COL_SLAM_GO);
      const a0 = -Math.PI / 2 - 0.25, a1 = Math.PI * 0.62;          // from overhead, down in front of him
      P.swordA = a0 + (a1 - a0) * k * k;
      P.hand = { x: sF.x - 6 - 10 * k, y: sF.y - 26 + 56 * k };
      P.swordHot = k > 0.2 && t - W < COL_SLAM_GO + 4;
      P.lean = -0.12 * k;
    }
  } else if (A.kind === 'bash') {
    const W = A.w, t = A.t;
    const tgt = toLocal(A.tx, A.ty);
    if (t < W) { P.shield = { x: sB.x + 6, y: -60 }; P.lean = 0.05; }
    else {
      const k = t - W;
      let e;
      if (k < COL_BASH_GO) e = k / COL_BASH_GO;
      else if (k < COL_BASH_GO + COL_BASH_HOLD) e = 1;
      else e = Math.max(0, 1 - (k - COL_BASH_GO - COL_BASH_HOLD) / COL_BASH_BACK);
      const from = { x: -3, y: -56 };
      P.shield = { x: from.x + (tgt.x - from.x) * e, y: from.y + (tgt.y - from.y) * e };
      P.shieldHot = e > 0.35 && k < COL_BASH_GO + COL_BASH_HOLD;
      P.lean = -0.06 * e;
    }
  } else if (A.kind === 'guard') {
    const k = Math.min(1, A.t / 14, (COL_GUARD - A.t) / 14);
    P.shield = { x: -3 - 6 * k, y: -56 - 28 * k };
  }
  return P;
}
function colSwordTip(P) { return { x: P.hand.x + Math.cos(P.swordA) * COL_SWORD_L, y: P.hand.y + Math.sin(P.swordA) * COL_SWORD_L }; }
function colGuarding(P) { return !!colossus.atk && colossus.atk.kind === 'guard' && P.shield.y < -76; }

function distToSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
  const k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2));
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}

function colHitDragon(fromX) {
  if (invulnerableTimer > 0) return false;
  triggerHit();
  dragon.vx += (fromX !== undefined && fromX < dragon.x) ? 5 : -7;
  for (let i = 0; i < 10; i++) particles.push({ x: dragon.x, y: dragon.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 2 + Math.random() * 3, life: 20 + Math.random() * 15, color: i % 2 ? '#fff1a8' : '#c0182c' });
  return true;
}

function updateColossus() {
  const C = colossus;
  C.t++; C.fightT++;
  if (C.fade > 0) C.fade--;
  if (C.title > 0) C.title--;
  if (C.flash > 0) C.flash--;
  if (C.cpFlash > 0) C.cpFlash--;
  if (C.clangCool > 0) C.clangCool--;
  if (C.shake > 0) C.shake *= 0.86;
  C.heat = Math.max(0, C.heat - 0.004);
  if (C.say && ++C.say.t >= C.say.dur) C.say = null;
  if (C.fightT === 30 && C.title <= 0 && !C.said.title) { C.said.title = true; C.title = 200; }
  levelTimerSeconds = C.fightT / 60;
  if (C.t % 20 === 0) updateLevelBadgeUI();
  colCheckCheckpoint();

  // the world scrolls slowly; he steps back with it, heavy footfalls
  C.scroll += COL_SCROLL;
  backgroundParallaxX += 0.4 * COL_SCROLL / 2.5;
  C.stepPh += 0.035;
  C.step = Math.sin(C.stepPh) * 4;
  if (Math.floor((C.stepPh - 0.035) / Math.PI) !== Math.floor(C.stepPh / Math.PI)) C.shake = Math.max(C.shake, 3);   // a footfall

  // flight (same as the main game)
  dragon.velocity += dragon.gravity;
  dragon.y += dragon.velocity;
  if (isHoldingAction) {
    holdTimer++;
    if (holdTimer > 4 && holdTimer < 45) {
      dragon.vx += 0.95;
      dragon.wingState = 0.8;
      sound.whoosh();
    }
  }
  dragon.x += dragon.vx;
  dragon.vx *= 0.90;
  const thirty = width * 0.30;
  if (dragon.x > dragon.baseX) {
    let back = 1.2;
    if (dragon.x > thirty) back = 3.5 + (dragon.x - thirty) / (width - thirty) * 9.0;
    dragon.x = Math.max(dragon.baseX, dragon.x - back);
  }
  dragon.x = Math.max(dragon.size / 2, dragon.x);
  const gY = colFloorY();
  if (dragon.y - dragon.size / 2 <= 0) { dragon.y = dragon.size / 2 + 1; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y + dragon.size / 2 >= gY) {
    if (invulnerableTimer <= 0) {
      triggerHit();
      if (state !== 'PLAYING' && state !== 'GAMEOVER') return;
      if (lives > 0) { dragon.y = height * 0.4; dragon.velocity = 0; }
    } else {
      dragon.y = Math.min(gY - dragon.size / 2 - 1, dragon.y);
      if (dragon.velocity > 0) dragon.velocity = 0;
    }
  }
  if (state !== 'PLAYING') return;

  // attacks
  if (!C.atk) {
    if (--C.cool <= 0 && C.fightT > 90) colPickAttack();
  } else {
    const A = C.atk;
    A.t++;
    A.w = Math.round((A.kind === 'thrust' ? COL_THRUST_WIND : A.kind === 'slam' ? COL_SLAM_WIND : A.kind === 'bash' ? COL_BASH_WIND : 0) * A.pace);
    A.go = COL_THRUST_GO; A.hold = COL_THRUST_HOLD;
    const lockAt = A.kind === 'thrust' ? A.w - COL_THRUST_LOCK : A.kind === 'bash' ? A.w - COL_BASH_LOCK : 0;
    if ((A.kind === 'thrust' || A.kind === 'bash') && A.t < lockAt) { A.tx += (dragon.x - A.tx) * 0.25; A.ty += (dragon.y - A.ty) * 0.25; }
    if ((A.kind === 'thrust' || A.kind === 'bash') && A.t === lockAt) { A.locked = true; sound.magicShimmer(0.3, 0.15); }
    if (A.kind === 'thrust' && A.t === A.w + 1) { sound.swordSwing(); C.shake = Math.max(C.shake, 3); }
    if (A.kind === 'bash' && A.t === A.w + 1) sound.whoosh();
    if (A.kind === 'slam' && A.t === A.w + COL_SLAM_GO) colSlamImpact();
    const end = A.kind === 'thrust' ? A.w + COL_THRUST_GO + COL_THRUST_HOLD + COL_THRUST_BACK
      : A.kind === 'slam' ? A.w + COL_SLAM_GO + COL_SLAM_HOLD
      : A.kind === 'bash' ? A.w + COL_BASH_GO + COL_BASH_HOLD + COL_BASH_BACK : COL_GUARD;
    if (A.t >= end) { C.atk = null; C.cool = Math.round((70 + Math.random() * 50) * A.pace); }
  }

  // what can hurt him: the blade, the shield, his body
  const P = colPose(), u = colU();
  const dl = colToLocal(dragon.x, dragon.y), dr = (dragon.size / 2 - 6) / u;
  if (P.swordHot) {
    const tip = colSwordTip(P);
    if (distToSeg(dl.x, dl.y, P.hand.x, P.hand.y, tip.x, tip.y) < dr + 1.2) colHitDragon(colX());
  }
  if (P.shieldHot && Math.hypot(dl.x - P.shield.x, dl.y - P.shield.y) < P.shieldR * 0.85 + dr) { if (colHitDragon(colX())) { sound.knightHit(); C.shake = 6; } }
  const H = colHead();
  const touching = COL_BODY.some(r => dl.x + dr > r.x && dl.x - dr < r.x + r.w && dl.y + dr > r.y && dl.y - dr < r.y + r.h) || Math.hypot(dl.x - H.x, dl.y - H.y) < H.r + dr;
  if (touching) { colHitDragon(colX()); dragon.x = Math.min(dragon.x, colX() - 22 * u); }
  if (state !== 'PLAYING') return;

  colUpdateHazards();
  colUpdateStructs();
  if (state !== 'PLAYING') return;
  colFlames(P);

  if (C.hp <= 50 && !C.said.plea) { C.said.plea = true; colThrenSay(COL_LINES.plea, 320); }
  if (C.hp <= 20 && !C.said.pity) { C.said.pity = true; showKhaleesiBanner(COL_LINES.pity, 260); }
  if (C.hp <= 0) colBeginEnd();
}

function colSlamImpact() {
  const C = colossus, P = colPose(), tip = colToScreen(colSwordTip(P).x, colSwordTip(P).y);
  const gY = colFloorY();
  C.shake = 14;
  sound.collapseBoom();
  C.waves.push({ x: Math.min(tip.x, colX() - 20 * colU()), h: 70 + (1 - colossus.atk.pace) * 50, v: 6 + (1 - colossus.atk.pace) * 3, life: 0 });
  for (let i = 0; i < 26; i++) C.dust.push({ x: tip.x + (Math.random() - 0.5) * 60, y: gY - Math.random() * 10, vx: (Math.random() - 0.5) * 5, vy: -1 - Math.random() * 4, life: 40 + Math.random() * 30, s: 4 + Math.random() * 8 });
}

// The little houses, walls and towers of the castle town: they scroll in from behind him (the right) and he crushes
// each underfoot as he steps back, leaving a smoking heap that scrolls on past Cyndraxx. Only scenery: no hits.
const COL_STRUCT_KINDS = ['house', 'house', 'wall', 'tower', 'house', 'wall'];
function colMakeStruct(wx, broken) {
  const seed = Math.floor(wx * 7.3) + 11, kind = COL_STRUCT_KINDS[Math.floor(hash2(seed, 2) * COL_STRUCT_KINDS.length)];
  const w = kind === 'wall' ? 140 + hash2(seed, 3) * 70 : kind === 'tower' ? 62 + hash2(seed, 3) * 18 : 90 + hash2(seed, 3) * 36;
  const h = kind === 'wall' ? 110 + hash2(seed, 4) * 30 : kind === 'tower' ? 180 + hash2(seed, 4) * 50 : 100 + hash2(seed, 4) * 26;
  return { wx: wx, kind: kind, w: w, h: h, seed: seed, crush: broken ? 1 : 0, crushing: !!broken };
}
function colUpdateStructs() {
  const C = colossus, u = colU(), heel = colX() + 6 * u;
  if (!C.structs.length) {                          // the first ones: those he has already passed lie in ruins
    for (let x = 20; x < width + 200; x += 180 + Math.random() * 100) C.structs.push(colMakeStruct(C.scroll + x, x < heel));
    C.nextStruct = C.scroll + width + 260;
  }
  while (C.nextStruct < C.scroll + width + 260) { C.structs.push(colMakeStruct(C.nextStruct, false)); C.nextStruct += 170 + Math.random() * 130; }
  const gY = colFloorY();
  C.structs.forEach(s => {
    const sx = s.wx - C.scroll;
    if (!s.crushing && sx + s.w * 0.3 < heel) {
      s.crushing = true;
      C.shake = Math.max(C.shake, 5);
      sound.collapseBoom();
      for (let i = 0; i < 18; i++) C.dust.push({ x: sx + Math.random() * s.w, y: gY - Math.random() * s.h, vx: (Math.random() - 0.6) * 6, vy: -1 - Math.random() * 4, life: 40, s: 5 + Math.random() * 9 });
      for (let i = 0; i < 14; i++) particles.push({ x: sx + Math.random() * s.w, y: gY - s.h * Math.random(), vx: (Math.random() - 0.7) * 6, vy: -2 - Math.random() * 5, size: 2 + Math.random() * 4, life: 30 + Math.random() * 30, color: ['#8a6a48', '#b8ab8e', '#6b3a12', '#c0392b'][i % 4], gravity: 0.25 });
    }
    if (s.crushing && s.crush < 1) s.crush = Math.min(1, s.crush + 1 / 26);
    if (s.crush >= 1 && C.t % 9 === 0 && Math.random() < 0.5 && sx > -40) C.dust.push({ x: sx + s.w * (0.3 + Math.random() * 0.4), y: gY - 8, vx: 0.3, vy: -0.8, life: 50, s: 6 + Math.random() * 6 });
  });
  C.structs = C.structs.filter(s => s.wx - C.scroll + s.w > -60);
}

function colUpdateHazards() {
  const C = colossus, gY = colFloorY();
  C.waves.forEach(w => {
    w.x -= w.v; w.life++;
    if (Math.abs(dragon.x - w.x) < 24 && dragon.y + dragon.size / 2 - 8 > gY - w.h) colHitDragon(w.x + 40);
    if (w.life % 3 === 0) C.dust.push({ x: w.x + Math.random() * 20, y: gY - 4, vx: 1 + Math.random(), vy: -1 - Math.random() * 3, life: 30, s: 4 + Math.random() * 6 });
  });
  C.waves = C.waves.filter(w => w.x > -40);
  C.rubble.forEach(b => {
    if (b.warn > 0) { b.warn--; return; }
    b.vy += 0.36; b.y += b.vy; b.rot += b.spin;
    if (!b.land && Math.hypot(dragon.x - b.x, dragon.y - b.y) < b.r + dragon.size / 2 - 8) { colHitDragon(b.x); b.land = true; b.y = gY + 99; }
    if (b.y + b.r >= gY && !b.land) {
      b.land = true;
      for (let i = 0; i < 22; i++) C.dust.push({ x: b.x, y: gY - 4, vx: (Math.random() - 0.5) * 9, vy: -1 - Math.random() * 5, life: 30, s: 5 + Math.random() * 9 });
      sound.collapseBoom(); C.shake = Math.max(C.shake || 0, 8);
    }
  });
  C.rubble = C.rubble.filter(b => !b.land);
  C.dust.forEach(d => { d.x += d.vx - COL_SCROLL; d.y += d.vy; d.vy *= 0.95; d.life--; });
  C.dust = C.dust.filter(d => d.life > 0);
}

// his fire: the visor takes real damage, the armor very little, the raised shield none
function colFlames(P) {
  const C = colossus, u = colU(), H = colHead();
  let armorHits = 0;
  flames.forEach(f => {
    if (f.life <= 0 || f.hitCol) return;
    const l = colToLocal(f.x, f.y);
    const fr = 3 / u;
    if (Math.hypot(l.x - P.shield.x, l.y - P.shield.y) < P.shieldR) {
      f.life = 0; f.hitCol = true;
      if (C.clangCool <= 0) { sound.knightHit(); C.clangCool = 12; }
      shieldBlockSpark(f.x, f.y);
      return;
    }
    if (Math.hypot(l.x - H.x, l.y - H.y) < H.r + fr) {
      f.life = 0; f.hitCol = true;
      C.hp = Math.max(0, C.hp - COL_HEAD_DMG);
      C.flash = Math.max(C.flash, 4);
      addScore(COL_PTS_HEAD);
      for (let p = 0; p < 4; p++) particles.push({ x: f.x, y: f.y, vx: 1 + Math.random() * 3, vy: (Math.random() - 0.5) * 4, size: 2 + Math.random() * 3, life: 14 + Math.random() * 8, color: Math.random() < 0.5 ? '#b8ffd8' : '#f1c40f' });
      return;
    }
    if (COL_BODY.some(r => l.x > r.x - fr && l.x < r.x + r.w + fr && l.y > r.y - fr && l.y < r.y + r.h + fr)) {
      f.life = 0; f.hitCol = true;
      C.hp = Math.max(0, C.hp - COL_BODY_DMG);
      C.heat = Math.min(1, C.heat + 0.01);
      armorHits++;
      if (C.clangCool <= 0) { sound.knightHit(); C.clangCool = 18; }
      if (Math.random() < 0.4) shieldBlockSpark(f.x, f.y);
    }
  });
  if (armorHits) { C.armorHits = (C.armorHits || 0) + armorHits; if (C.armorHits > 60) colSayOnce('armor', COL_LINES.armor, 240); }
}

// ---- the ending (state 'COLOSSUS') ----
function colEndSteps() {
  return [
    { act: 'kneel', frames: 170, noSkip: true },
    { act: 'break', frames: 170, noSkip: true },
    { say: 'THREN', text: COL_LINES.e1 },
    { say: 'SARAI', text: COL_LINES.e2 },
    { say: 'THINK', text: COL_LINES.e3 },
    { say: 'SARAI', text: FOR_LINES.sword1 },
    { say: 'SARAI', text: FOR_LINES.sword2 },
    { act: 'take', frames: 150, noSkip: true },
    { act: 'leave', frames: 150, noSkip: true }
  ];
}
function colBeginEnd() {
  const C = colossus;
  state = 'COLOSSUS';
  colCheckpoint = null;
  C.atk = null; C.waves = []; C.rubble = [];
  flames = [];
  isHoldingAction = false;
  invulnerableTimer = 0;
  khaleesiBannerTimer = 0;
  C.say = null;
  const r = addScore(COL_PTS_KILL);
  floatingTexts.push({ x: width * 0.3, y: height * 0.3, text: 'COLOSSUS FELLED +' + r.totalPts, color: '#ffe08a', alpha: 1.0, vy: -0.6 });
  sound.powerup();
  // the greatsword falls from his hand, turning, and sticks point down in the ground
  const P = colPose(), h = colToScreen(P.hand.x, P.hand.y);
  C.sword = { x: h.x, y: h.y, a: P.swordA, vx: -3.2, vy: -6, stuck: false, held: false, sc: colU() };
  C.steps = colEndSteps(); C.i = 0; C.st = 0; C.typed = 0; C.clock = 0;
  C.shake = 10;
  sound.collapseBoom();
}
function colStep() { const C = colossus; return C && C.steps ? C.steps[C.i] : null; }
function colNext() {
  const C = colossus;
  C.i++; C.st = 0; C.typed = 0;
  const s = colStep();
  if (!s) return;
  if (s.act === 'break') { sound.towerDestroy(); sound.glassShatter(); colBreakArmor(); }
}
// the sword: falling, turning point down, then stuck with its tip in the ground; as the witchfire leaves the armor it
// shrinks to the size Cyndraxx can carry (FOR_SWORD_SC); then he takes it in his claws
function colUpdateSword(s) {
  const C = colossus, W = C.sword, gY = colFloorY();
  if (!W) return;
  if (W.held) return;
  if (!W.stuck) {
    W.vy += 0.3; W.x += W.vx; W.y += W.vy;
    W.a += (Math.PI / 2 - W.a) * 0.07;
    if (W.x < width * 0.38) { W.x = width * 0.38; W.vx = 0; }
    const tipY = W.y + Math.sin(W.a) * COL_SWORD_L * W.sc;
    if (W.vy > 0 && tipY >= gY + 6 * W.sc) {
      W.stuck = true; W.a = Math.PI / 2 - 0.1;
      C.shake = 8; sound.collapseBoom();
      for (let k = 0; k < 14; k++) C.dust.push({ x: W.x + Math.cos(W.a) * COL_SWORD_L * W.sc + (Math.random() - 0.5) * 30, y: gY - Math.random() * 6, vx: (Math.random() - 0.5) * 4, vy: -0.6 - Math.random() * 2.4, life: 50, s: 4 + Math.random() * 7 });
    }
    return;
  }
  if (C.i >= 1) W.sc += (FOR_SWORD_SC - W.sc) * 0.04;          // from the armor's breaking on
  if (Math.abs(W.sc - FOR_SWORD_SC) < 0.02) W.sc = FOR_SWORD_SC;
  W.y = gY + 6 * W.sc - Math.sin(W.a) * COL_SWORD_L * W.sc;    // keep the tip buried
}
function colBreakArmor() {
  const C = colossus, u = colU();
  // the giant plates fly apart; Threnody, a man again, lies among them
  COL_BODY.concat([{ x: -6, y: -90, w: 12, h: 14 }, { x: -12, y: -56, w: 24, h: 16 }]).forEach(r => {
    for (let k = 0; k < 3; k++) {
      const s = colToScreen(r.x + Math.random() * r.w, r.y + C.kneel * 30 + Math.random() * r.h);
      C.pieces.push({ x: s.x, y: s.y, vx: (Math.random() - 0.7) * 6, vy: -3 - Math.random() * 5, w: r.w * u * (0.3 + Math.random() * 0.3), h: r.h * u * (0.15 + Math.random() * 0.2), rot: 0, spin: (Math.random() - 0.5) * 0.2, rest: false });
    }
  });
}
function updateColossusEnd() {
  const C = colossus, s = colStep();
  if (!s) return;
  C.st++; C.clock++; C.t++;
  if (C.fade > 0) C.fade--;           // the fight's fade-in, if the fight was skipped straight to its end
  if (C.shake > 0) C.shake *= 0.9;
  if (C.flash > 0) C.flash--;
  if (s.say) C.typed = Math.min(s.text.length, C.typed + 0.9);
  const gY = colFloorY();
  colUpdateSword(s);
  const W = C.sword;
  if (s.act === 'take' && W) {
    // he swoops down to the hilt, takes it in his claws and climbs with it
    const hx = W.held ? 0 : W.x - 2, hy = W.held ? 0 : W.y - 19;
    if (C.st < 70) {
      const k = Math.min(1, C.st / 60);
      dragon.x += (hx - dragon.x) * (0.04 + 0.14 * k);
      dragon.y += (hy - dragon.y) * (0.04 + 0.14 * k);
      dragon.velocity = C.st < 40 ? 3 : 0;
    } else {
      if (!W.held) { W.held = true; sound.knightHit(); C.shake = 4; }
      dragon.velocity = -2.2;
      dragon.y += (height * 0.3 - dragon.y) * 0.03;
      dragon.x += (Math.max(dragon.baseX, width * 0.3) - dragon.x) * 0.02;
    }
    if (C.clock % 14 === 0) { dragon.wingState = 1; sound.flap && C.st > 70 && sound.flap(); }
  } else if (s.act === 'leave') {
    // away over the wall toward the forest, the sword hanging heavy below them
    dragon.velocity = -1.5;
    dragon.x += 2.4 + C.st * 0.03;
    dragon.y += (height * 0.22 - dragon.y) * 0.02;
    if (C.clock % 16 === 0) dragon.wingState = 1;
  } else {
    // Cyndraxx and Sarai hover, watching
    dragon.velocity = 0;
    dragon.x += (Math.max(dragon.baseX, width * 0.3) - dragon.x) * 0.03;
    dragon.y += (height * 0.36 + Math.sin(C.clock * 0.05) * 8 - dragon.y) * 0.05;
    if (C.clock % 22 === 0) { dragon.wingState = 1; }
  }
  if (W && W.held) {
    const c = forCarriedSword(dragon.x, dragon.y, C.t, dragon.velocity);
    W.x = c.hx; W.y = c.hy; W.a += (c.a - W.a) * 0.12; W.sc = FOR_SWORD_SC;
  }
  if (s.act === 'kneel') {
    C.kneel = Math.min(1, C.st / 120);
    if (C.st === 60 || C.st === 120) { C.shake = 10; sound.collapseBoom(); }
    if (C.st % 3 === 0) C.dust.push({ x: colX() + (Math.random() - 0.5) * 40 * colU(), y: gY - Math.random() * 6, vx: (Math.random() - 0.5) * 3, vy: -0.5 - Math.random() * 2, life: 50, s: 5 + Math.random() * 8 });
  }
  if (s.act === 'break') C.broken = Math.min(1, C.st / 40);
  C.pieces.forEach(p => {
    if (p.rest) return;
    p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.rot += p.spin;
    if (p.y + p.h / 2 > gY) { p.y = gY - p.h / 2; p.vy *= -0.25; p.vx *= 0.6; p.spin *= 0.5; if (Math.abs(p.vy) < 0.8) p.rest = true; }
  });
  C.dust.forEach(d => { d.x += d.vx; d.y += d.vy; d.vy *= 0.95; d.life--; });
  C.dust = C.dust.filter(d => d.life > 0);
  if (s.frames && C.st >= s.frames) {
    if (s.act === 'leave') { colFinish(); return; }
    colNext();
  }
}
function colossusTap() {
  const C = colossus, s = colStep();
  if (!C || !s) return;
  if (s.say) {
    if (C.typed < s.text.length) { C.typed = s.text.length; return; }
    colNext();
    return;
  }
}
function colFinish() {
  resetColossus();
  startForestCarry();               // the sword is carried into the forest (forest.js)
}
