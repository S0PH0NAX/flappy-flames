// blight-dryad.js — the boss at the end of the second forest level (forest.js): a dryad of the grove taken by the
// blight. forest.phase 'boss', forest.boss = B. She stands on the right, a giant of rotten bark, thorns and purple
// rot (drawn by render-blight-dryad.js), with BD_SORES glowing sores of blight on her. Healthy bark does not burn;
// fire on a sore burns the blight out of it (BD_SORE_DMG per flame, BD_HP_SORE each), and when every sore is
// burned out she is healed (the ending), not killed. Attacks (bdPickAttack(), a cycle per third of her life, quicker
// as she weakens: bdPace()):
//   thorns: she draws back an arm and throws a fan of thorns at him (into forest.thorns)
//   lash:   a dashed line of light tracks his height and locks, then her arm, a long branch, sweeps across the screen
//           along it (dodge up or down)
//   roots:  the ground cracks and glows under him, then roots of thorns burst up there (BD_ROOT_H of the floor line)
//   spawn:  she shakes her crown and thornlings drop out of it and leap at him (forAddDropper())
//   spores: rotten blooms open on her shoulders and drift spores after him (into forest.spores)
// Touching her, her lash or a root costs a heart; the floor costs a heart, the canopy only stops him. Hearts float in
// now and then (BD_HEART_EVERY). Checkpoint at BD_CHECKPOINTS (bdCheckpoint): RESTART resumes there.
// The intro (scene kind 'bossIntro', bdIntroSteps()) and the ending (kind 'bossEnd', bdEndSteps()) run in state
// 'FOREST' through forest.js's scene runner (forNext() → bdSceneEnter(), updateForestScene() → updateDryadScene()).
// At the end Goldleaf comes to thank them and invites them to the faerie theater (faerie.js).
// Classic script: shares global scope with the other src/js/*.js files.

const BD_HP_SORE = 25;
const BD_SL = 0.7;             // how slender she is (drawDryad()'s slim): one long trunk like the other dryads
const BD_SORES = [            // local units (feet at 0, about 100 tall, x to the right): the sores of blight on her trunk
  { x: -4, y: -72, r: 3.8, name: 'shoulder' },
  { x: 2.5, y: -59, r: 4.2, name: 'heart' },
  { x: -3, y: -46, r: 3.8, name: 'hip' },
  { x: 2.5, y: -80, r: 3.4, name: 'brow' }
];
const BD_OWL_DMG = 0.1;
// the guard: when one sore takes a lot of fire she covers it with both hands for a while (flames on it are blocked);
// then she must rest her arms before she can guard again
const BD_GUARD = { trigger: 2.2, frames: 140, cool: 420, ease: 8 };   // trigger: about three breaths in a row on one sore       // per frame while the owlbear claws at a sore
const BD_SORE_DMG = 0.16;     // per flame on a sore
const BD_CHECKPOINTS = [50];
const BD_HEART_EVERY = 22;    // seconds
const BD_ROOT_H = 0.42;
const BD_PTS = { sore: 300, heal: 3000 };
const BD_TITLE = ['THE BLIGHTED DRYAD', 'A daughter of the grove, rotting'];
const BD_LINES = {
  b1: 'Fire... I smell fire. Come closer, little dragon. Let the blight take root in you.',
  s1: 'She is a dryad of the grove, Cyndraxx, sick with the blight. Burn the glowing sores, not her bark. We can save her!',
  thorns: 'Thorns! Keep moving!',
  lash: 'Her arm! Get off that line!',
  roots: 'The ground is glowing! Get up high!',
  spawn: 'Thornlings in her crown! Burn them as they fall!',
  spores: 'Spores! Burn them out of the air!',
  bark: 'Not the bark, Cyndraxx! The glowing sores!',
  sore: 'Yes! It is burning out of her! Find the next one!',
  guard: 'She is covering that sore with her hands! Burn another one!',
  half: 'She is fighting it, Cyndraxx. Keep going!',
  owl: 'Our owlbear is clawing at her sores! Help him, Cyndraxx!',
  weak: 'BURN THE GLOWING SORES',
  d1: 'The fire... it burned the rot out of me. I can hear the grove singing again.',
  s2: 'Welcome back, daughter of the grove. You are safe now.',
  d2: 'Forgive me, dragon. The blight spoke with my voice. It was never mine.',
  g1: 'You have healed our sister and cleansed the wood. The grove will remember Dragon Queen Sarai and her dragon.',
  s3: 'And we will remember you, King Goldleaf. Keep the sword well.',
  g2: 'Its roots will hold it until the end of days.',
  g3: 'But do not leave us yet. You have come on the one night of the year we love best: the night of the faerie theater.',
  s4: 'A theater? Out here, in the deep of the wood?',
  g4: 'In a hidden glade there is a gate to the Fey Realm. Once a year it opens, and King Oberon and Queen Titania bring all their people through it to put on a play. Come, be our guests.',
  s5: 'Cyndraxx, when did we last see something beautiful? We would be honored, King Goldleaf.'
};

let bdCheckpoint = null;      // { hp }: RESTART after a game over resumes the fight there

function bdU() { const gY = forFloorY(); return Math.max(3, Math.min((gY - 30) * 0.8 / 100, width / 72)); }
function bdX() { const B = forest.boss; return width - 17 * bdU() + (B ? B.off * bdU() + Math.sin(B.t * 0.02) * 2 * bdU() : 0); }
function bdToScreen(lx, ly) { const u = bdU(); return { x: bdX() + lx * u, y: forFloorY() + ly * u }; }
function bdToLocal(x, y) { const u = bdU(); return { x: (x - bdX()) / u, y: (y - forFloorY()) / u }; }
function bdPace() { const B = forest.boss; return 1 - 0.4 * (1 - B.hp / (BD_HP_SORE * BD_SORES.length)); }

function bdNewBoss(hp) {
  const tot = BD_HP_SORE * BD_SORES.length;
  hp = hp === undefined ? tot : hp;
  // sores burn out in order: the sores beyond hp are already healed
  const sores = BD_SORES.map((d, i) => ({ hp: Math.max(0, Math.min(BD_HP_SORE, hp - i * BD_HP_SORE)), flash: 0, heal: 0, hitT: 0, ring: 0 }));
  sores.forEach(s => { if (s.hp <= 0) s.heal = 1; });
  return { hp: hp, t: 0, e: 1, off: 0, offT: 0, atk: null, cycle: 0, cool: 120, sores: sores, roots: [], heat: 0, flash: 0,
    said: {}, lastHeart: 0, title: 0, heal: 0, raise: 0, gold: null, cpDone: hp <= 50, hint: 0, guard: null, guardCool: 120, recent: [0, 0, 0, 0] };
}
// sores in burn order (the sore with the most hp left last)
function bdSoreHpSum(B) { return B.sores.reduce((a, s) => a + Math.max(0, s.hp), 0); }

// from the end of forest 2: she tears out of a tree on the right (state FOREST, scene 'bossIntro')
function startDryadIntro() {
  const F = forest;
  F.phase = 'boss';
  F.creatures.forEach(c => { c.dead = true; });
  F.creatures = []; F.thorns = []; F.spores = []; F.hearts = [];
  if (F.owl) { F.owl.state = 'run'; F.owl.big = null; F.owl.x = width * 0.3; F.owl.y = forFloorY(); F.owl.bigCool = 200; }   // the owlbear fights beside them
  F.boss = bdNewBoss();
  F.boss.e = 0;
  bdCheckpoint = null;
  state = 'FOREST';
  isHoldingAction = false; holdTimer = 0;
  flames = [];
  khaleesiBannerTimer = 0;
  F.scene = forNewScene('bossIntro', bdIntroSteps());
  updateLevelBadgeUI();
}
// a save code, a debug key or RESTART: straight to her (intro: she rises first; resume: from bdCheckpoint)
function startDryadBoss(intro, resume) {
  if (!resume) bdCheckpoint = null;
  forClearWorld();
  lives = maxLives;
  forest = forNew('boss', 2);
  const F = forest;
  F.owlFreed = forOwlAlly;
  if (forOwlAlly) F.owl = forNewOwl(width * 0.3, forFloorY());
  F.title = 0;
  forPlaceDragon();
  F.boss = bdNewBoss(resume && bdCheckpoint ? bdCheckpoint.hp : undefined);
  if (intro) {
    F.boss.e = 0;
    state = 'FOREST';
    F.scene = forNewScene('bossIntro', bdIntroSteps());
  } else {
    state = 'PLAYING';
    F.boss.title = resume ? 0 : 200;
    if (resume) F.cpFlash = 150;
    F.boss.cool = 90;
    F.boss.hint = 420;
  }
  updateLevelBadgeUI();
  updateHeartsDisplay();
}
function bdIntroSteps() {
  return [
    { act: 'rise', frames: 170, noSkip: true },
    { say: 'BDRY', text: BD_LINES.b1 },
    { say: 'SARAI', text: BD_LINES.s1 },
    { act: 'fight', frames: 1, noSkip: true }
  ];
}
function bdEndSteps() {
  return [
    { act: 'cleanse', frames: 220, noSkip: true },
    { say: 'DRYAD', text: BD_LINES.d1 },
    { say: 'SARAI', text: BD_LINES.s2 },
    { say: 'DRYAD', text: BD_LINES.d2 },
    { act: 'gold', frames: 150 },
    { say: 'GOLD', text: BD_LINES.g1 },
    { say: 'SARAI', text: BD_LINES.s3 },
    { say: 'GOLD', text: BD_LINES.g2 },
    { say: 'GOLD', text: BD_LINES.g3 },
    { say: 'SARAI', text: BD_LINES.s4 },
    { say: 'GOLD', text: BD_LINES.g4 },
    { say: 'SARAI', text: BD_LINES.s5 },
    { act: 'end', frames: 80, noSkip: true }
  ];
}
// a step begins (forest.js forNext())
function bdSceneEnter(s) {
  const F = forest, B = F.boss;
  if (s.act === 'fight') {
    F.scene = null;
    state = 'PLAYING';
    B.e = 1; B.title = 200; B.cool = 90; B.hint = 420;
    invulnerableTimer = 60;
    return;
  }
  if (s.act === 'cleanse') { sound.magicShimmer(4, 0.4); }
  if (s.act === 'gold') { B.gold = { x: -60, walk: 0 }; sound.stoneGrind(); }
  if (s.say === 'DRYAD' || s.act === 'gold') F.scene.calm = true;
}
// a scene frame (forest.js updateForestScene())
function updateDryadScene(S, s) {
  const F = forest, B = F.boss, gY = forFloorY();
  B.t++;
  if (B.flash > 0) B.flash--;
  // Cyndraxx and Sarai hover, facing her
  dragon.velocity = 0;
  const end = S.kind === 'bossEnd';     // at the end they rise out of the way of the two great dryads
  dragon.x += (Math.max(dragon.baseX, width * (end ? 0.14 : 0.28)) - dragon.x) * 0.04;
  dragon.y += (height * (end ? 0.27 : 0.36) + Math.sin(S.clock * 0.05) * 8 - dragon.y) * 0.05;
  if (S.clock % 22 === 0) dragon.wingState = 1;
  if (s.act === 'rise') {
    B.e = Math.min(1, S.t / 130);
    if (S.t % 4 === 0) S.shake = Math.max(S.shake, 3 + B.e * 4);
    if (S.t === 20 || S.t === 90) sound.collapseBoom();
    if (S.t === 120) sound.spawnWail(0.5);
    if (S.t % 3 === 0) { const p = bdToScreen((Math.random() - 0.5) * 30, 0); particles.push({ x: p.x, y: gY - 2, vx: (Math.random() - 0.5) * 4, vy: -1 - Math.random() * 3, size: 3 + Math.random() * 4, life: 40, color: Math.random() < 0.5 ? '#3a2a1e' : '#2a1a30', gravity: 0.1 }); }
  }
  if (S.kind === 'bossEnd') {
    if (s.act === 'cleanse') {
      B.heal = Math.min(1, S.t / 180);
      if (S.t % 2 === 0) {
        const p = bdToScreen((Math.random() - 0.5) * 26, -Math.random() * 95);
        particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random() * 2, size: 2 + Math.random() * 3, life: 40, color: Math.random() < 0.5 ? '#2a1a30' : '#ffe36e' });
      }
      if (S.t === 120) { sound.powerup(); playSingChime(); }
    }
    if (B.gold) {
      // Goldleaf strides in from the left to stand beside her
      const tx = width * 0.52;
      if (B.gold.x < tx) { B.gold.x = Math.min(tx, B.gold.x + 2.2); B.gold.walk += 0.12; } else B.gold.walk = 0;
    }
    if (s.act === 'end' && S.t >= s.frames) {
      startFaerie();               // the faerie theater and the game's two endings (faerie.js)
      return 'done';
    }
  }
}

// ---- the fight ----
function updateDryadBoss() {
  const F = forest, B = F.boss;
  B.t++;
  if (B.title > 0) B.title--;
  if (B.flash > 0) B.flash--;
  if (B.heat > 0) B.heat *= 0.94;
  if (B.hint > 0) B.hint--;
  B.sores.forEach(s => { if (s.flash > 0) s.flash--; if (s.hitT > 0) s.hitT--; s.ring += 0.03; if (s.hp <= 0) s.heal = Math.min(1, s.heal + 0.02); });
  F.scroll += 0.5;
  backgroundParallaxX += 0.08;
  F.time += 1 / 60;
  B.off += (B.offT - B.off) * 0.02;

  forFly(FOR_SPEED, FOR_SPEED * 0.8);
  if (state !== 'PLAYING') return;
  // her body
  const L = bdToLocal(dragon.x, dragon.y), rr = dragon.size / 2 / bdU() * 0.7;
  if (L.x > -10 - rr && L.x < 10 + rr && L.y > -100 - rr && L.y < 0) {
    if (forHitDragon(bdX() + 40)) dragon.vx -= 5;
    dragon.x = Math.min(dragon.x, bdX() - 11 * bdU() - dragon.size / 2);
  }
  if (state !== 'PLAYING') return;
  bdUpdateAttack();
  bdUpdateGuard();
  if (state !== 'PLAYING') return;
  bdUpdateRoots();
  if (state !== 'PLAYING') return;
  forUpdateCreatures(0);
  if (state !== 'PLAYING') return;
  forUpdateShots();
  if (state !== 'PLAYING') return;
  forFlames();
  bdFlames();
  if (!F.boss || state !== 'PLAYING') return;
  if (F.owl) forUpdateOwl(0);
  if (!F.boss || state !== 'PLAYING') return;
  forUpdateHearts();
  forUpdateLeaves(0.5);
  // hearts drift in now and then
  if (F.time - B.lastHeart > BD_HEART_EVERY) {
    B.lastHeart = F.time;
    const y = forFloorY() * (0.3 + Math.random() * 0.4);
    F.hearts.push({ wx: width * (0.25 + Math.random() * 0.25) + F.scroll, y: -20, ty: y, bob: 0 });
  }
  if (F.t % 20 === 0) updateLevelBadgeUI();
}
function bdSayOnce(key, text, dur) {
  const B = forest.boss;
  if (B.said[key]) return;
  B.said[key] = true;
  showKhaleesiBanner(text, dur || 220);
}
function bdPickAttack() {
  const B = forest.boss, tot = BD_HP_SORE * BD_SORES.length, third = B.hp > tot * 0.66 ? 0 : B.hp > tot * 0.33 ? 1 : 2;
  const cycles = [
    ['thorns', 'lash', 'roots', 'thorns', 'spawn'],
    ['lash', 'thorns', 'roots', 'spores', 'lash', 'spawn'],
    ['roots', 'lash', 'spores', 'thorns', 'spawn', 'lash', 'roots']
  ][third];
  const kind = cycles[B.cycle % cycles.length];
  B.cycle++;
  const pace = bdPace();
  const A = { kind: kind, t: 0, w: Math.round((kind === 'lash' ? 80 : kind === 'roots' ? 60 : 50) * pace), ty: dragon.y, locked: false, done: false };
  B.atk = A;
  B.offT = kind === 'lash' || kind === 'thorns' ? -4 - Math.random() * 6 : Math.random() * 3;
  bdSayOnce(kind, BD_LINES[kind]);
  if (kind === 'lash') sound.stoneGrind();
  if (kind === 'spawn' || kind === 'spores') sound.spawnWail(0.3);
}
function bdUpdateGuard() {
  const B = forest.boss, G = B.guard;
  B.recent = B.recent.map(v => v * 0.99);   // fire each sore has taken lately
  if (B.guardCool > 0) B.guardCool--;
  if (G) {
    G.t++;
    const out = G.t > BD_GUARD.frames || B.sores[G.i].hp <= 0 || (B.atk && (B.atk.kind === 'thorns' || B.atk.kind === 'lash'));
    if (out && !G.out) G.out = G.t;
    G.k = G.out ? Math.max(0, 1 - (G.t - G.out) / BD_GUARD.ease) : Math.min(1, G.t / BD_GUARD.ease);
    if (G.out && G.k <= 0) { B.guard = null; B.guardCool = BD_GUARD.cool; }
    return;
  }
  // not while her arms are busy throwing thorns or lashing
  if (B.guardCool > 0 || (B.atk && (B.atk.kind === 'thorns' || B.atk.kind === 'lash'))) return;
  let best = -1;
  B.recent.forEach((v, i) => { if (B.sores[i].hp > 0 && v > BD_GUARD.trigger && (best < 0 || v > B.recent[best])) best = i; });
  if (best >= 0) {
    B.guard = { i: best, t: 0, k: 0, out: 0 };
    B.recent[best] = 0;
    sound.stoneGrind();
    bdSayOnce('guard', BD_LINES.guard);
  }
}
function bdUpdateAttack() {
  const F = forest, B = F.boss, gY = forFloorY(), u = bdU();
  if (!B.atk) {
    if (--B.cool <= 0) bdPickAttack();
    B.raise *= 0.92;
    return;
  }
  const A = B.atk, pace = bdPace();
  A.t++;
  if (A.kind === 'thorns') {
    B.raise = Math.min(1, A.t / A.w);
    if (A.t === A.w || (B.hp < 50 && A.t === A.w + 30)) {
      const h = bdToScreen(-20, -96), ang = Math.atan2(dragon.y - h.y, dragon.x - h.x), n = B.hp < 50 ? 7 : 5;
      for (let k = 0; k < n; k++) {
        const a = ang + (k - (n - 1) / 2) * 0.16;
        F.thorns.push({ x: h.x, y: h.y, vx: Math.cos(a) * 4.4, vy: Math.sin(a) * 4.4, life: 260 });
      }
      sound.thornShot();
    }
    if (A.t > A.w + 50) A.done = true;
  } else if (A.kind === 'lash') {
    // the line tracks his height, locks, then the branch sweeps along it
    const lock = Math.round(26 * pace);
    if (A.t < A.w - lock) A.ty += (dragon.y - A.ty) * 0.12;
    else if (!A.locked) { A.locked = true; sound.knightHit(); }
    A.ty = Math.max(40, Math.min(gY - 40, A.ty));
    B.raise = Math.min(1, A.t / A.w) * 0.6;
    if (A.t >= A.w) {
      const k = A.t - A.w, go = 22, hold = 14, back = 30;
      let ext;
      if (k < go) ext = k / go; else if (k < go + hold) ext = 1; else ext = Math.max(0, 1 - (k - go - hold) / back);
      A.ext = ext;
      const sh = bdToScreen(-8, -71);
      A.front = sh.x - ext * (sh.x + 40);
      if (k === 1) sound.swordSwing ? sound.swordSwing() : sound.whoosh();
      // the sweeping branch: from her shoulder down to the line, then flat along it to its front
      if (ext > 0.05 && k < go + hold && dragon.x > A.front - dragon.size / 2 && Math.abs(dragon.y - A.ty) < 16 + dragon.size / 2 - 8) forHitDragon(sh.x);
      if (k > go + hold + back) A.done = true;
    }
  } else if (A.kind === 'roots') {
    if (A.t === 1) {
      // three roots: under him, ahead of him and behind him
      const xs = [dragon.x, dragon.x + 90 + Math.random() * 40, dragon.x - 80 - Math.random() * 30];
      if (B.hp < 50) xs.push(dragon.x + 200);
      xs.forEach((x, i) => B.roots.push({ x: Math.max(30, Math.min(bdX() - 18 * u, x)), warn: A.w + i * 6, warn0: A.w + i * 6, h: 0, life: 0 }));
    }
    if (A.t > A.w + 70) A.done = true;
  } else if (A.kind === 'spawn') {
    B.raise = 0.3 + 0.2 * Math.sin(A.t * 0.6);
    if (A.t % 18 === 0) B.flash = 4;
    if (A.t === A.w || A.t === A.w + 24 || (B.hp < 66 && A.t === A.w + 48)) {
      const p = bdToScreen(-6 + Math.random() * 12, -104);
      forAddDropper(p.x, p.y, -2.5 - Math.random() * 2, -3 - Math.random() * 2);
    }
    if (A.t > A.w + 70) A.done = true;
  } else if (A.kind === 'spores') {
    if (A.t === A.w) {
      [[-8, -76], [8, -76]].forEach(([lx, ly]) => {
        const p = bdToScreen(lx, ly);
        for (let k = 0; k < 3; k++) {
          const a = Math.PI + (k - 1) * 0.5 - 0.15;
          F.spores.push({ x: p.x, y: p.y, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, life: 320, r: 7, t: Math.random() * 6 });
        }
      });
      sound.spawnWail(0.2);
    }
    if (A.t > A.w + 40) A.done = true;
  }
  if (A.done) { B.atk = null; B.cool = Math.round((70 + Math.random() * 40) * pace); }
}
function bdUpdateRoots() {
  const B = forest.boss, gY = forFloorY();
  B.roots.forEach(r => {
    if (r.warn > 0) {
      r.warn--;
      if (r.warn === 0) { sound.collapseBoom(); forest.shake = 6; for (let i = 0; i < 10; i++) particles.push({ x: r.x + (Math.random() - 0.5) * 30, y: gY, vx: (Math.random() - 0.5) * 4, vy: -2 - Math.random() * 4, size: 2 + Math.random() * 4, life: 30, color: '#3a2a1e', gravity: 0.2 }); }
      return;
    }
    r.life++;
    const up = 10, hold = 40, down = 24;
    r.h = r.life < up ? r.life / up : r.life < up + hold ? 1 : Math.max(0, 1 - (r.life - up - hold) / down);
    const top = gY - r.h * gY * BD_ROOT_H;
    if (r.h > 0.3 && Math.abs(dragon.x - r.x) < 14 + dragon.size / 2 - 10 && dragon.y + dragon.size / 2 - 8 > top) forHitDragon(r.x);
    if (r.life > up + hold + down) r.gone = true;
  });
  B.roots = B.roots.filter(r => !r.gone);
}
// his fire on her: the sores burn, the bark does not
function bdFlames() {
  const F = forest, B = F.boss, u = bdU();
  let barkHits = 0;
  flames.forEach(f => {
    if (f.life <= 0) return;
    const L = bdToLocal(f.x, f.y);
    if (L.x < -16 || L.x > 10 || L.y < -104 || L.y > 0) return;
    // a flame that reaches her trunk burns the sore it is level with, whichever side of the trunk it is on: the window
    // round each sore is wide, and wider still while her arms are raised and off her body
    const win = 3.5 + 3 * B.raise;
    let best = -1, bd = 1e9;
    for (let i = 0; i < BD_SORES.length; i++) {
      // the two lower sores, by her hanging hands, get a wider window whether her arms are up or down
      const d = BD_SORES[i], dy = Math.abs(L.y - d.y), low = d.name === 'heart' || d.name === 'hip' ? 3 + 3 * (1 - B.raise) : 0;
      if (B.sores[i].hp > 0 && dy < d.r * 1.3 + win + low && dy < bd) { bd = dy; best = i; }
    }
    if (best >= 0 && B.guard && B.guard.i === best && B.guard.k > 0.6) {   // her hands are over it: blocked
      f.life = 0;
      if (Math.random() < 0.35) particles.push({ x: f.x, y: f.y, vx: -1 - Math.random() * 2, vy: (Math.random() - 0.5) * 3, size: 2 + Math.random() * 2, life: 16, color: Math.random() < 0.5 ? '#ffb347' : '#6a4a3a' });
      if (Math.random() < 0.05) sound.knightHit();
      return;
    }
    if (best >= 0) {
      const s = B.sores[best];
      B.recent[best] += BD_SORE_DMG;
      f.life = 0;
      s.hp -= BD_SORE_DMG; s.flash = 4; s.hitT = 14; B.heat = Math.min(1, B.heat + 0.05);
      B.hp = bdSoreHpSum(B);
      if (Math.random() < 0.3) particles.push({ x: f.x, y: f.y, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 2, size: 2 + Math.random() * 3, life: 18, color: Math.random() < 0.5 ? '#d8ff6a' : '#2a1a30' });
      if (s.hp <= 0) bdSoreBurned(best);
      return;
    }
    if (L.x < -6) return;   // bark: the flame fizzles once it is well into the trunk
    f.life = 0;
    barkHits++;
    if (Math.random() < 0.4) particles.push({ x: f.x, y: f.y, vx: -0.5 + Math.random(), vy: -0.6 - Math.random(), size: 3 + Math.random() * 3, life: 20, color: 'rgba(220,220,210,0.7)' });
  });
  if (barkHits) { B.bark = (B.bark || 0) + barkHits; if (B.bark > 80) bdSayOnce('bark', BD_LINES.bark); }
  if (!B.cpDone && B.hp <= BD_CHECKPOINTS[0]) {
    B.cpDone = true; bdCheckpoint = { hp: B.hp }; F.cpFlash = 150;
    bdSayOnce('half', BD_LINES.half);
  }
  if (B.hp <= 0.001) bdBeginEnd();
}
function bdSoreBurned(i) {
  const F = forest, B = F.boss, d = BD_SORES[i], p = bdToScreen(d.x, d.y);
  B.sores[i].hp = 0;
  B.hp = bdSoreHpSum(B);
  const r = addScore(BD_PTS.sore);
  floatingTexts.push({ x: Math.max(6, Math.min(width - 150, p.x - 60)), y: p.y - 20, text: 'BLIGHT BURNED +' + r.totalPts, color: '#d8ff6a', alpha: 1.0, vy: -1 });
  sound.spawnWail(0.5); sound.spiderSquish();
  B.flash = 10; F.shake = 8;
  for (let k = 0; k < 24; k++) particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.7) * 6, size: 2 + Math.random() * 4, life: 30 + Math.random() * 20, color: ['#2a1a30', '#d8ff6a', '#ff9f43', '#ffe36e'][k % 4], gravity: 0.1 });
  if (B.hp > 0) bdSayOnce('sore', BD_LINES.sore);
}
function bdBeginEnd() {
  const F = forest, B = F.boss;
  B.hp = 0; B.atk = null; B.roots = [];
  bdCheckpoint = null;
  F.creatures.forEach(c => { if (!c.dead) { c.dead = true; for (let i = 0; i < 8; i++) particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, size: 2 + Math.random() * 3, life: 30, color: '#3a2440' }); } });
  F.creatures = []; F.thorns = []; F.spores = [];
  flames = [];
  isHoldingAction = false; holdTimer = 0;
  invulnerableTimer = 0;
  khaleesiBannerTimer = 0;
  const r = addScore(BD_PTS.heal);
  floatingTexts.push({ x: width * 0.2, y: height * 0.3, text: 'THE DRYAD IS HEALED +' + r.totalPts, color: '#ffe36e', alpha: 1.0, vy: -0.6 });
  sound.powerup();
  state = 'FOREST';
  F.scene = forNewScene('bossEnd', bdEndSteps(), { calm: false });
  bdSceneEnter(F.scene.steps[0]);
}
