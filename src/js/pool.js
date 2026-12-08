// pool.js — the breeding pool beyond Sherazzendar: the boss fight against the spawn of the Angel that Weeps.
// Reached from the drow queen's LEAD ON (drow.js): at the lake of tears the water heaves and a spawn of the
// Angel rises, an amorphous mass of pale flesh, weeping eyes and tentacles with a cracked porcelain mask sunk
// in it (intro steps, state 'POOL'). Queen Seluna dismounts and fights beside him from her rock on the shore
// (violet lightning, and now and then a ward that turns one blow), while her giant spider Ilythra leaps onto
// the mass and bites it. The fight itself is state 'PLAYING' with `pool` set: the lake costs a heart (he
// bounces off it), the roof only stops him, and the spawn lashes tentacles up out of the water (bubbles and
// ripples mark the spot first), spits arcs of weeping slime and, once it is hurt, flings spawnlings at him.
// His fire burns the body, severs tentacles and pops the slime. When it is down to POOL_SPIDER_DIES_AT the
// tentacles seize Ilythra and hurl her dead onto the shore, and Seluna fights on in fury.
// When it dies (state 'POOL' again, poolAfterSteps()): it sinks burning; Seluna mourns her spider at the
// water's edge, the slime takes her and she turns on Cyndraxx; Brown Jenkins steps in and calls up
// Nyarlathotep, who tears the infection out of her; she will carry Ilythra home for a funeral, and shows him
// the thin place in the cavern roof. He breaks through it, then startSurfaceScene() (cave.js) and level 4.
// Drawing: render-pool.js. Classic script: shares global scope with the other src/js files.

const POOL_HP = 100;
const POOL_FLAME_DMG = 0.35;        // per flame on the body
const POOL_BOLT_DMG = 2.5;          // Seluna's lightning (x1.5 in her fury)
const POOL_BITE_DMG = 1.4;          // each bite of Ilythra's
const POOL_SPIDER_DIES_AT = 45;     // spawn HP at which the tentacles seize the spider
const POOL_LASH_WARN = 60, POOL_LASH_RISE = 14, POOL_LASH_HOLD = 46, POOL_LASH_FALL = 26;
const POOL_LASH_HP = 6;             // flames to sever a tentacle
const POOL_GLOB_G = 0.16;           // gravity on the slime it spits
const POOL_WARD_EVERY = 840;        // frames between Seluna's wards
const POOL_PTS_LASH = 25, POOL_PTS_GLOB = 5, POOL_PTS_LING = 15, POOL_PTS_KILL = 1500;
const POOL_CODE = 15;               // save-code level character "F"
const POOL_TITLE = ['THE BREEDING POOL', 'Spawn of the Angel that Weeps'];
const POOL_LINES = {
  rise: 'The lake heaves. Something vast and pale rises from the water, wrapped in tentacles, weeping from a hundred eyes.',
  s1: 'It has bred. That is no tentacle, dragon. It is a child of the thing that weeps, and it is waking.',
  s2: 'Ilythra, go! Tear at it! Dragon, burn it while I hold it with the old magic!',
  fight1: 'Ilythra, bite deep!',
  ward: 'My ward is on you, dragon. It will turn one blow.',
  seized: 'ILYTHRA! Let her go!',
  fury: 'You will pay for her with every drop of you!',
  thinkFire: 'Its flesh burns. Keep the fire on it.',
  dead1: 'It is over. The pool is burning.',
  m1: 'Ilythra... my brave one. You carried me through every war Sherazzendar has known.',
  m2: 'I was a girl when they brought you to me, no bigger than my hand. Who will carry me now?',
  inf0: 'The water at her feet stirs. A thread of glistening slime slides out of the pool and coils around her wrist.',
  inf1: 'What is... no. No! It is under my skin. I can hear it weeping inside me...',
  inf2: 'You brought it here, dragon. You and your fire. Burn, surface crawler. BURN!',
  j1: 'No, little queen. Brown Jenkins thinks not. The dragon belongs to Nyarlathotep until his debt is paid.',
  j2: 'The seed of the Angel that Weeps is in her. Brown Jenkins will call upon his master.',
  narr: 'Something older than the stone looks down through the dark. Nyarlathotep, the Crawling Chaos, does not share what the Angel has touched.',
  j3: 'It is done. The queen is clean. Remember, dragon: every kindness of Nyarlathotep is added to your debt.',
  c1: 'Seluna? Are you yourself?',
  s3: 'I am... myself. I remember a voice that wept and wept, and then something vast that was not afraid of it.',
  s4: 'I will carry Ilythra home. She will lie in state in my palace, and all of Sherazzendar will sing her into the dark.',
  c2: 'She fought bravely. I am sorry, Seluna.',
  s5: 'Go back to your sky, Cyndraxx. There, above the water, where the roots break the stone. The roof is thin. Break it, and the surface is yours.',
  break: 'He drives himself up into the cracked stone. It gives way.'
};

let pool = null;

function poolView() { return !!pool && (state === 'PLAYING' || state === 'PAUSED' || state === 'GAMEOVER' || state === 'POOL'); }
function poolFighting() { return !!pool && state === 'PLAYING'; }
function resetPool() { pool = null; }
// the beheading music, as in the siege-tower fight
function poolMusicOn() { return !!pool && (state === 'PLAYING' || state === 'POOL'); }
// HUD hidden in the cutscenes
function poolCinematic() { return !!pool && state === 'POOL'; }

function poolLakeY() { return Math.round(height * 0.64); }
function poolSeluSpot() { return { x: Math.max(26, width * 0.07), y: poolLakeY() - 20 }; }
function poolSpiderHome() { return { x: Math.max(70, width * 0.19), y: poolLakeY() - 8 }; }
function poolBodySpot() { return { x: width * 0.31, y: poolLakeY() - 4 }; }    // where the spider's body lies
function poolCrackX() { return width * 0.46; }
function poolSpawnR() { return Math.max(60, Math.min(width * 0.2, 96, height * 0.16)); }
function poolSpawnCY() { const S = pool.spawn; return poolLakeY() - S.R * 0.5 * S.rise + S.bob; }

// intro: from the drow queen's LEAD ON (the rising and her lines); otherwise (restart, save code) the fight
function startPool(intro) {
  resetDrow();
  obstacles = []; battlements = []; archers = []; arrows = []; knights = []; khaleesis = [];
  trebuchets = []; trebuchetBoulders = []; collectableHearts = []; groundFlames = []; flames = [];
  particles = []; floatingTexts = []; blackDebris = [];
  if (bossState) bossState.active = false;
  khaleesiMounted = false;
  khaleesiBannerTimer = 0;
  currentLevel = 4;
  levelTimerSeconds = 0;
  lives = maxLives;                 // every heart refilled for the fight
  isHoldingAction = false;
  holdTimer = 0;
  const R = poolSpawnR(), home = poolSpiderHome();
  pool = {
    t: 0, clock: 0, fightT: 0, title: 0, shake: 0, fade: intro ? 45 : 30,
    spawn: { x0: width * 0.76, x: width * 0.76, R: R, rise: intro ? 0 : 1, bob: 0, hp: POOL_HP, flash: 0,
      swell: 0, burns: [], dead: 0, sink: 0, wail: 0, seed: Math.random() * 100 },
    selu: { mounted: !!intro, wind: 0, bolt: null, cool: 150, wardCool: 360, fury: false, wardSaid: false,
      x: poolSeluSpot().x, y: poolSeluSpot().y, kneel: 0, infect: 0, lift: 0, dir: 1, walk: 0, collapse: 0 },
    spider: { state: intro ? 'mount' : 'shore', t: 0, x: home.x, y: home.y, vx: 0, vy: 0, wait: 120, ph: 0, dir: 1,
      ax: 0, ay: 0, T: 0, dead: false, rot: 0 },
    lashes: [], globs: [], lings: [], rocks: [], atkCool: 120, weep: 0,
    ward: 0, wardPop: 0, say: null, thought: null, said: {},
    // the cutscenes (state 'POOL')
    steps: null, i: 0, st: 0, typed: 0, buttons: null,
    jenk: 0, nyar: 0, purge: 0, crack: 0, broken: 0, white: 0, after: false
  };
  dragon.x = dragon.baseX + 40; dragon.targetX = dragon.baseX; dragon.vx = 0;
  dragon.y = height * 0.34; dragon.velocity = 0; dragon.wingState = 1;
  invulnerableTimer = intro ? 0 : 60;
  if (intro) {
    pool.steps = poolIntroSteps();
    state = 'POOL';
    poolStepBegin();
  } else {
    poolBeginFight();
  }
  updateLevelBadgeUI();
  updateHeartsDisplay();
}

function poolIntroSteps() {
  return [
    { act: 'rise', frames: 230 },
    { say: 'NARR', text: POOL_LINES.rise },
    { say: 'SELU', text: POOL_LINES.s1 },
    { act: 'dismount', frames: 80 },
    { say: 'SELU', text: POOL_LINES.s2 },
    { act: 'fight' }
  ];
}
function poolAfterSteps() {
  return [
    { act: 'die', frames: 260 },
    { say: 'THINK', text: POOL_LINES.dead1 },
    { act: 'toBody', frames: 150 },
    { say: 'SELU', text: POOL_LINES.m1, sad: true },
    { say: 'SELU', text: POOL_LINES.m2, sad: true },
    { act: 'infect', frames: 200, noSkip: true },
    { say: 'NARR', text: POOL_LINES.inf0 },
    { say: 'SELU', text: POOL_LINES.inf1, infected: true },
    { act: 'turn', frames: 110, noSkip: true },
    { say: 'SELU', text: POOL_LINES.inf2, infected: true },
    { act: 'strike', frames: 70, noSkip: true },
    { act: 'jenkins', frames: 110, noSkip: true },
    { say: 'JENK', text: POOL_LINES.j1 },
    { say: 'JENK', text: POOL_LINES.j2 },
    { act: 'summon', frames: 200, noSkip: true },
    { say: 'NARR', text: POOL_LINES.narr },
    { act: 'purge', frames: 220, noSkip: true },
    { say: 'JENK', text: POOL_LINES.j3 },
    { act: 'banish', frames: 90 },
    { say: 'CYN', text: POOL_LINES.c1 },
    { say: 'SELU', text: POOL_LINES.s3, sad: true },
    { say: 'SELU', text: POOL_LINES.s4, sad: true },
    { say: 'CYN', text: POOL_LINES.c2 },
    { say: 'SELU', text: POOL_LINES.s5 },
    { act: 'point', frames: 110 },
    { act: 'break', frames: 260, noSkip: true },
    { act: 'end' }
  ];
}

function poolStep() { return pool && pool.steps ? pool.steps[pool.i] : null; }

// sounds and one-off setup as a step begins
function poolStepBegin() {
  const P = pool, s = poolStep();
  P.st = 0; P.typed = 0; P.buttons = null;
  if (!s) return;
  if (s.act === 'rise') { sound.collapseBoom(); P.title = 0; }
  else if (s.act === 'dismount') sound.spiderHiss();
  else if (s.act === 'fight') poolBeginFight();
  else if (s.act === 'die') { sound.spawnWail(1.3); sound.collapseBoom(); }
  else if (s.act === 'infect') sound.chainRattle(0.4);
  else if (s.act === 'turn') sound.spawnWail(0.7);
  else if (s.act === 'strike') sound.arcaneBolt(1.2);
  else if (s.act === 'jenkins') { sound.magicShimmer(1.2); sound.teleportWhoosh(); }
  else if (s.act === 'summon') { sound.collapseBoom(); sound.heartbeat(0.8); }
  else if (s.act === 'purge') { sound.magicShimmer(2.6, 0.45); sound.spawnWail(1.0); }
  else if (s.act === 'banish') sound.teleportWhoosh();
  else if (s.act === 'point') sound.magicShimmer(1.0);
  else if (s.act === 'break') sound.whoosh();
  else if (s.act === 'end') poolFinish();
}
function poolNext() {
  pool.i++;
  poolStepBegin();
}

function poolBeginFight() {
  const P = pool;
  P.steps = null;
  P.spawn.rise = 1;
  P.selu.mounted = false;
  if (P.spider.state === 'mount') { P.spider.state = 'shore'; P.spider.wait = 60; }
  P.title = 230;
  P.fightT = 0;
  P.atkCool = 110;
  invulnerableTimer = Math.max(invulnerableTimer, 40);
  state = 'PLAYING';
  updateLevelBadgeUI();
}

function poolSay(who, text, dur) { pool.say = { who: who, text: text, t: 0, dur: dur || 220 }; }
function poolSayOnce(key, who, text, dur) { if (pool.said[key]) return; pool.said[key] = true; poolSay(who, text, dur); }

function poolScore(pts, x, y, label, color) {
  const r = addScore(pts);
  floatingTexts.push({ x: Math.max(10, Math.min(width - 160, x)), y: y, text: (label ? label + ' +' : '+') + r.totalPts, color: color || '#ffb347', alpha: 1.0, vy: -0.8 });
}

// a hit on him: Seluna's ward turns it, otherwise a heart
function poolHitDragon(fromX) {
  if (invulnerableTimer > 0) return false;
  const P = pool;
  if (P.ward > 0) {
    P.ward = 0; P.wardPop = 24;
    invulnerableTimer = 50;
    sound.swordRing();
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; particles.push({ x: dragon.x, y: dragon.y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, size: 3, life: 22, color: i % 2 ? '#d8b8ff' : '#9a6cff' }); }
    return false;
  }
  triggerHit();
  if (fromX !== undefined) dragon.vx += fromX > dragon.x ? -5 : 5;
  for (let i = 0; i < 10; i++) particles.push({ x: dragon.x, y: dragon.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 2 + Math.random() * 3, life: 20 + Math.random() * 15, color: i % 2 ? '#e8f7ff' : '#c0182c' });
  return true;
}

function poolSplash(x, n, big) {
  const lakeY = poolLakeY();
  for (let i = 0; i < n; i++) particles.push({ x: x + (Math.random() - 0.5) * (big ? 40 : 16), y: lakeY - 2, vx: (Math.random() - 0.5) * (big ? 5 : 3), vy: -1.5 - Math.random() * (big ? 5 : 3), size: 2 + Math.random() * 3, life: 18 + Math.random() * 16, color: 'hsl(' + Math.floor(Math.random() * 360) + ',60%,70%)' });
}
function poolIchor(x, y, n) {
  for (let i = 0; i < n; i++) particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.7) * 5, size: 2 + Math.random() * 3, life: 16 + Math.random() * 14, color: Math.random() < 0.5 ? '#e9f6ff' : 'hsl(' + (180 + Math.floor(Math.random() * 120)) + ',70%,72%)' });
}

// ---- the tentacles that lash up out of the water ----
// phase: warn (bubbles and ripples at the spot), rise, hold (swaying), fall; cut when severed
function poolLashExt(L) {
  if (L.phase === 'warn') return 0;
  if (L.phase === 'rise') return Math.min(1, L.t / POOL_LASH_RISE);
  if (L.phase === 'hold') return 1;
  if (L.phase === 'fall') return Math.max(0, 1 - L.t / POOL_LASH_FALL);
  return Math.max(0, L.cutAt * (1 - L.t / 18));
}
function poolLashPts(L) {
  const lakeY = poolLakeY(), k = poolLashExt(L), n = 18, pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = L.x + Math.sin(u * 3 + pool.t * 0.12 + L.seed) * 14 * u + L.lean * u * u * 46;
    const y = lakeY + 6 - L.h * k * u;
    pts.push({ x: x, y: y, r: 15 * (1 - u * 0.8) + 2 });
  }
  return pts;
}
function poolAddLash() {
  const P = pool, S = P.spawn, lakeY = poolLakeY();
  const x = Math.max(width * 0.12, Math.min(S.x - S.R * 0.9, dragon.x + dragon.vx * 12 + (Math.random() - 0.5) * 30));
  const h = Math.max(110, Math.min(lakeY - 24, lakeY - dragon.y + 50));   // its tip reaches just above where he was
  P.lashes.push({ x: x, h: h, phase: 'warn', t: 0, hp: POOL_LASH_HP, seed: Math.random() * 10, lean: dragon.x < x ? -1 : 1, flash: 0, cutAt: 1, hit: false });
}

// ---- the weeping slime it spits from its eyes in arcs ----
function poolSpawnEyes() {
  return [[-0.45, -0.28, 0.15], [0.12, -0.62, 0.17], [0.42, -0.2, 0.13], [-0.18, 0.06, 0.11], [0.6, -0.5, 0.09], [-0.66, 0.1, 0.1], [0.24, 0.12, 0.12], [-0.08, -0.36, 0.1]];
}
function poolSpit() {
  const P = pool, S = P.spawn, cy = poolSpawnCY();
  const eyes = poolSpawnEyes();
  const n = S.hp < 50 ? 4 : 3;
  for (let i = 0; i < n; i++) {
    const e = eyes[(i * 3 + P.t) % eyes.length];
    const x = S.x + e[0] * S.R, y = cy + e[1] * S.R;
    const T = 46 + i * 9;
    const tx = dragon.x + (Math.random() - 0.5) * 40 + dragon.vx * 6, ty = dragon.y + (Math.random() - 0.5) * 30;
    P.globs.push({ x: x, y: y, vx: (tx - x) / T, vy: (ty - y - 0.5 * POOL_GLOB_G * T * T) / T, r: 8, hue: Math.random() * 360, life: 240 });
  }
  sound.spiderSquish();
}
function poolFling() {
  const P = pool, S = P.spawn, lakeY = poolLakeY();
  const x = width * 0.3 + Math.random() * Math.max(10, S.x - S.R - width * 0.3);
  const T = 56;
  const tx = dragon.x, ty = dragon.y;
  P.lings.push({ x: x, y: lakeY + 4, vx: (tx - x) / T, vy: (ty - lakeY - 0.5 * 0.2 * T * T) / T, r: 11, t: 0, seed: Math.random() * 10 });
  poolSplash(x, 10, false);
}

function updatePool() {
  const P = pool;
  P.t++; P.clock++; P.fightT++;
  if (P.fade > 0) P.fade--;
  if (P.title > 0) P.title--;
  if (P.shake > 0) P.shake *= 0.88;
  if (P.wardPop > 0) P.wardPop--;
  if (P.say && ++P.say.t >= P.say.dur) P.say = null;
  levelTimerSeconds = P.fightT / 60;
  if (P.t % 20 === 0) updateLevelBadgeUI();
  const lakeY = poolLakeY(), S = P.spawn;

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
  dragon.x = Math.max(dragon.size / 2, Math.min(S.x - S.R * 0.5, dragon.x));
  // the roof only stops him; the lake costs a heart and throws him back up
  if (dragon.y - dragon.size / 2 <= 0) { dragon.y = dragon.size / 2 + 1; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y + dragon.size / 2 >= lakeY) {
    poolHitDragon();
    if (state !== 'PLAYING') return;
    dragon.y = lakeY - dragon.size / 2 - 1;
    dragon.velocity = -7.5;
    poolSplash(dragon.x, 14, true);
  }

  updatePoolSpawn();
  if (state !== 'PLAYING') return;
  updatePoolSelu();
  updatePoolSpider();
  updatePoolMissiles();
  if (state !== 'PLAYING') return;
  poolFlames();

  if (S.hp <= 0) poolBeginAftermath();
}

function updatePoolSpawn() {
  const P = pool, S = P.spawn, lakeY = poolLakeY();
  S.bob = Math.sin(P.t * 0.03) * 4;
  S.x = S.x0 + Math.sin(P.t * 0.011) * 14;
  if (S.flash > 0) S.flash--;
  if (S.wail > 0) S.wail--;
  S.burns.forEach(b => { b.heat *= 0.985; });
  const cy = poolSpawnCY();
  // touching the mass costs a heart and throws him back
  if (Math.hypot(dragon.x - S.x, dragon.y - cy) < S.R * 0.9 + dragon.size * 0.3 && dragon.y < lakeY) {
    if (poolHitDragon(S.x)) dragon.vx = -9;
    else dragon.vx = Math.min(dragon.vx, -6);
    if (state !== 'PLAYING') return;
  }
  // its attacks: tentacles, slime, spawnlings; faster as it weakens
  if (P.weep > 0) {
    P.weep--;
    S.swell = Math.min(1, S.swell + 0.05);
    if (P.weep === 0) { poolSpit(); S.swell = 0; }
  }
  if (P.fightT < 90) return;
  const hurt = 1 - S.hp / POOL_HP;
  if (--P.atkCool <= 0) {
    const lashesUp = P.lashes.filter(L => L.phase !== 'cut').length;
    const r = Math.random();
    if (S.hp < 60 && r < 0.25 && P.lings.length < 3) { poolFling(); if (Math.random() < 0.5) poolFling(); }
    else if (r < 0.62 && lashesUp < (S.hp < 50 ? 2 : 1)) poolAddLash();
    else if (P.weep <= 0) { P.weep = 36; S.wail = 40; sound.spawnWail(0.6); }
    else poolAddLash();
    P.atkCool = Math.round(120 - hurt * 50 + Math.random() * 30);
  }
}

function updatePoolSelu() {
  const P = pool, U = P.selu, S = P.spawn, cy = poolSpawnCY();
  if (U.bolt) { if (++U.bolt.t > 14) U.bolt = null; }
  // her ward on him, turning one blow
  if (P.ward <= 0 && --U.wardCool <= 0) {
    P.ward = 1;
    U.wardCool = POOL_WARD_EVERY;
    sound.magicShimmer(0.9);
    if (!U.wardSaid) { U.wardSaid = true; poolSay('SELU', POOL_LINES.ward, 220); }
  }
  // her lightning: a wind-up with her hand raised, then the bolt. A tentacle up over the shore or a spawnling
  // near him takes it first; otherwise the mass itself
  if (U.wind > 0) {
    if (--U.wind === 0) {
      let target = null;
      const lash = P.lashes.find(L => L.phase === 'hold' || L.phase === 'rise');
      const ling = P.lings.find(g => g.y < poolLakeY() - 10);
      if (ling) { target = { x: ling.x, y: ling.y }; poolKillLing(ling); }
      else if (lash && Math.random() < 0.6) { const pts = poolLashPts(lash); const tip = pts[Math.floor(pts.length * 0.6)]; target = { x: tip.x, y: tip.y }; poolCutLash(lash); }
      else {
        target = { x: S.x - S.R * 0.3 + (Math.random() - 0.5) * S.R * 0.6, y: cy - S.R * 0.2 + (Math.random() - 0.5) * S.R * 0.5 };
        S.hp = Math.max(0, S.hp - POOL_BOLT_DMG * (U.fury ? 1.5 : 1));
        S.flash = 8;
        poolIchor(target.x, target.y, 8);
      }
      U.bolt = { t: 0, x: target.x, y: target.y, seed: Math.random() * 100 };
      sound.arcaneBolt(U.fury ? 1.2 : 1);
    }
  } else if (--U.cool <= 0) {
    U.wind = 30;
    U.cool = U.fury ? 150 : 230;
  }
}

function poolCutLash(L) {
  if (L.phase === 'cut') return;
  L.cutAt = poolLashExt(L);
  L.phase = 'cut'; L.t = 0;
  const pts = poolLashPts(L);
  pts.forEach((p, i) => { if (i % 3 === 0) poolIchor(p.x, p.y, 2); });
  sound.spiderSquish();
}
function poolKillLing(g) {
  g.dead = true;
  poolIchor(g.x, g.y, 12);
  sound.spiderSquish();
}

// a ballistic leap for the spider from where she is to (tx, ty) in T frames
function poolSpiderLeap(sp, tx, ty, T, next) {
  const g = 0.32;
  sp.vx = (tx - sp.x) / T;
  sp.vy = (ty - sp.y - 0.5 * g * T * T) / T;
  sp.T = T; sp.t = 0; sp.next = next; sp.state = 'leap';
  sp.dir = tx > sp.x ? 1 : -1;
}

function updatePoolSpider() {
  const P = pool, sp = P.spider, S = P.spawn, cy = poolSpawnCY(), home = poolSpiderHome();
  sp.t++;
  if (sp.state === 'dead' || sp.state === 'mount') return;
  const doomed = S.hp <= POOL_SPIDER_DIES_AT && !sp.dead;
  if (sp.state === 'shore') {
    sp.x += (home.x - sp.x) * 0.1; sp.y = home.y; sp.dir = 1;
    sp.ph += 0.05;
    if (sp.t >= (doomed ? 30 : sp.wait)) {
      const a = Math.PI * (1.05 + Math.random() * 0.25);       // onto its upper left flank
      sp.ax = Math.cos(a) * S.R * 0.97; sp.ay = Math.sin(a) * S.R * 0.92;   // on its surface
      poolSpiderLeap(sp, S.x + sp.ax, cy + sp.ay, 46, 'bite');
      sound.spiderHiss();
      if (P.fightT < 400) poolSayOnce('fight1', 'SELU', POOL_LINES.fight1, 150);
    }
  } else if (sp.state === 'leap') {
    sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.32;
    sp.ph += 0.4;
    sp.rot = Math.atan2(sp.vy, Math.abs(sp.vx)) * 0.5 * sp.dir;
    if (sp.t >= sp.T) {
      sp.rot = 0;
      if (sp.next === 'bite') { sp.state = 'bite'; sp.t = 0; sp.dir = 1; }
      else if (sp.next === 'dead') {
        sp.state = 'dead'; sp.dead = true; sp.t = 0;
        const b = poolBodySpot(); sp.x = b.x; sp.y = b.y;
        sound.collapseBoom();
        P.shake = 6;
        P.selu.fury = true;
        P.selu.cool = Math.min(P.selu.cool, 40);
        poolSay('SELU', POOL_LINES.fury, 240);
      } else { sp.state = 'shore'; sp.t = 0; sp.wait = 110 + Math.floor(Math.random() * 70); sp.x = home.x; sp.y = home.y; }
    }
  } else if (sp.state === 'bite') {
    sp.x = S.x + sp.ax + Math.sin(sp.t * 0.9) * 1.5;
    sp.y = cy + sp.ay;
    sp.ph += 0.15;
    if (sp.t % 22 === 11) {
      S.hp = Math.max(0, S.hp - POOL_BITE_DMG);
      S.flash = 4;
      poolIchor(sp.x + 14, sp.y, 6);
      if (sp.t % 44 === 11) sound.spiderSquish();
    }
    if (doomed) { sp.state = 'seized'; sp.t = 0; S.wail = 60; sound.spawnWail(1.0); poolSay('SELU', POOL_LINES.seized, 160); }
    else if (sp.t >= 160) poolSpiderLeap(sp, home.x, home.y, 46, 'shore');
  } else if (sp.state === 'seized') {
    // tentacles wrap her and squeeze, then hurl her onto the shore
    sp.x = S.x + sp.ax + (Math.random() - 0.5) * 4;
    sp.y = cy + sp.ay - Math.min(40, sp.t * 0.6) + (Math.random() - 0.5) * 4;
    sp.ph += 0.6;
    if (sp.t % 30 === 0) sound.spiderHiss();
    if (sp.t >= 110) {
      const b = poolBodySpot();
      poolSpiderLeap(sp, b.x, b.y, 40, 'dead');
      sp.state = 'thrown';
    }
  } else if (sp.state === 'thrown') {
    sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.32;
    sp.rot += 0.25;
    if (sp.t >= sp.T) { sp.state = 'leap'; sp.t = sp.T; }   // lands through the leap branch next frame
  }
}

function updatePoolMissiles() {
  const P = pool, lakeY = poolLakeY();
  const half = dragon.size / 2 - 8;
  // tentacles
  P.lashes.forEach(L => {
    L.t++;
    if (L.flash > 0) L.flash--;
    if (L.phase === 'warn' && L.t >= POOL_LASH_WARN) { L.phase = 'rise'; L.t = 0; poolSplash(L.x, 16, true); sound.whoosh(); }
    else if (L.phase === 'rise' && L.t >= POOL_LASH_RISE) { L.phase = 'hold'; L.t = 0; }
    else if (L.phase === 'hold' && L.t >= POOL_LASH_HOLD) { L.phase = 'fall'; L.t = 0; }
    else if (L.phase === 'fall' && L.t >= POOL_LASH_FALL) L.gone = true;
    else if (L.phase === 'cut' && L.t >= 18) L.gone = true;
    if (L.phase === 'warn' && L.t % 4 === 0) particles.push({ x: L.x + (Math.random() - 0.5) * 30, y: lakeY - 1, vx: 0, vy: -0.6 - Math.random(), size: 2 + Math.random() * 2, life: 12, color: 'rgba(230,220,255,0.8)' });
    if ((L.phase === 'rise' || L.phase === 'hold') && !L.hit && invulnerableTimer <= 0) {
      const hit = poolLashPts(L).some(p => Math.hypot(p.x - dragon.x, p.y - dragon.y) < p.r + half);
      if (hit) { L.hit = true; poolHitDragon(L.x); }
    }
  });
  P.lashes = P.lashes.filter(L => !L.gone);
  if (state !== 'PLAYING') return;
  // slime
  P.globs.forEach(g => {
    g.x += g.vx; g.y += g.vy; g.vy += POOL_GLOB_G; g.life--;
    if (g.y >= lakeY) { g.dead = true; poolSplash(g.x, 5, false); return; }
    if (Math.hypot(g.x - dragon.x, g.y - dragon.y) < g.r + half) { g.dead = true; poolIchor(g.x, g.y, 6); poolHitDragon(g.x); }
  });
  P.globs = P.globs.filter(g => !g.dead && g.life > 0 && g.x > -20 && g.x < width + 20);
  if (state !== 'PLAYING') return;
  // spawnlings
  P.lings.forEach(g => {
    g.t++;
    g.x += g.vx; g.y += g.vy; g.vy += 0.2;
    if (g.y > lakeY + 6 && g.vy > 0) { g.dead = true; poolSplash(g.x, 6, false); return; }
    if (Math.hypot(g.x - dragon.x, g.y - dragon.y) < g.r + half) { g.dead = true; poolIchor(g.x, g.y, 8); poolHitDragon(g.x); }
  });
  P.lings = P.lings.filter(g => !g.dead);
}

// his fire: the water snuffs it; it severs tentacles, pops slime, kills spawnlings and burns the mass
function poolFlames() {
  const P = pool, S = P.spawn, lakeY = poolLakeY(), cy = poolSpawnCY();
  let burned = false;
  flames.forEach(f => {
    if (f.life <= 0 || f.hitPool) return;
    if (f.y >= lakeY - 2) {
      f.life = 0;
      if (Math.random() < 0.5) particles.push({ x: f.x, y: lakeY - 4, vx: (Math.random() - 0.5), vy: -1 - Math.random(), size: 4 + Math.random() * 4, life: 30, color: 'rgba(220,220,235,0.5)', isSmoke: true });
      return;
    }
    for (const L of P.lashes) {
      if (L.phase !== 'rise' && L.phase !== 'hold' && L.phase !== 'fall') continue;
      if (poolLashPts(L).some(p => Math.hypot(p.x - f.x, p.y - f.y) < p.r + 6)) {
        f.life = 0; f.hitPool = true; L.flash = 4;
        if (--L.hp <= 0) { poolCutLash(L); poolScore(POOL_PTS_LASH, L.x - 30, lakeY - L.h * 0.6, 'SEVERED', '#ffcf6b'); }
        return;
      }
    }
    for (const g of P.globs) {
      if (Math.hypot(g.x - f.x, g.y - f.y) < g.r + 8) { g.dead = true; f.life = 0; f.hitPool = true; poolIchor(g.x, g.y, 5); poolScore(POOL_PTS_GLOB, g.x, g.y - 10); return; }
    }
    for (const g of P.lings) {
      if (!g.dead && Math.hypot(g.x - f.x, g.y - f.y) < g.r + 8) { poolKillLing(g); f.life = 0; f.hitPool = true; poolScore(POOL_PTS_LING, g.x, g.y - 12); return; }
    }
    const dx = f.x - S.x, dy = f.y - cy;
    if (Math.hypot(dx, dy) < S.R * 0.95) {
      f.life = 0; f.hitPool = true;
      S.hp = Math.max(0, S.hp - POOL_FLAME_DMG);
      S.flash = Math.max(S.flash, 3);
      burned = true;
      // a scorch where it struck, kept in the body's own frame
      const near = S.burns.find(b => Math.hypot(b.x - dx / S.R, b.y - dy / S.R) < 0.18);
      if (near) near.heat = Math.min(1, near.heat + 0.2);
      else if (S.burns.length < 22) S.burns.push({ x: dx / S.R, y: dy / S.R, s: 0.1 + Math.random() * 0.08, heat: 1 });
      for (let p = 0; p < 3; p++) particles.push({ x: f.x, y: f.y, vx: -1 - Math.random() * 3, vy: (Math.random() - 0.5) * 4, size: 2 + Math.random() * 3, life: 12 + Math.random() * 8, color: Math.random() < 0.5 ? '#f1c40f' : '#e67e22' });
    }
  });
  P.globs = P.globs.filter(g => !g.dead);
  P.lings = P.lings.filter(g => !g.dead);
  if (burned && P.fightT > 200) poolSayOnce('think', 'CYN', POOL_LINES.thinkFire, 170);
}

// ---- the aftermath (state 'POOL') ----
function poolBeginAftermath() {
  const P = pool;
  state = 'POOL';
  P.after = true;
  P.lashes.forEach(L => { if (L.phase !== 'cut') poolCutLash(L); });
  P.globs = []; P.lings = [];
  P.say = null;
  P.title = 0;
  P.ward = 0;
  isHoldingAction = false;
  holdTimer = 0;
  invulnerableTimer = 0;
  const sp = P.spider;
  if (!sp.dead) { const b = poolBodySpot(); sp.state = 'dead'; sp.dead = true; sp.x = b.x; sp.y = b.y; sp.rot = 0; }
  P.selu.wind = 0; P.selu.bolt = null;
  P.steps = poolAfterSteps();
  P.i = 0;
  poolStepBegin();
  poolScore(POOL_PTS_KILL, width / 2 - 140, height * 0.26, 'THE SPAWN BURNS', '#ffb347');
}

function updatePoolScene() {
  const P = pool, s = poolStep();
  if (!P || !s) return;
  P.t++; P.clock++; P.st++;
  if (P.fade > 0) P.fade--;
  if (P.title > 0) P.title--;
  if (P.shake > 0) P.shake *= 0.9;
  if (s.say) P.typed = Math.min(s.text.length, P.typed + 0.9);
  const S = P.spawn, U = P.selu, lakeY = poolLakeY();
  S.bob = Math.sin(P.t * 0.03) * 4;
  if (S.flash > 0) S.flash--;
  if (S.wail > 0) S.wail--;
  if (U.bolt && ++U.bolt.t > 14) U.bolt = null;
  // he hovers over the shore
  const hx = s.act === 'break' ? null : Math.max(dragon.baseX + 30, width * 0.3), hy = height * 0.3;
  if (hx !== null) {
    dragon.x += (hx - dragon.x) * 0.04;
    dragon.y += (hy + Math.sin(P.clock * 0.05) * 8 - dragon.y) * 0.05;
    dragon.velocity = 0;
    if (P.clock % 22 === 0) dragon.wingState = 1;
  }

  if (s.act === 'rise') {
    S.rise = Math.min(1, Math.max(0, (P.st - 40) / 150));
    P.shake = P.st > 40 && P.st < 200 ? 5 : P.shake;
    if (P.st === 60 || P.st === 150) sound.spawnWail(0.9);
    if (P.st % 3 === 0 && S.rise < 1) poolSplash(S.x + (Math.random() - 0.5) * S.R * 2, 3, true);
    if (P.st === 150) P.title = 230;
  } else if (s.act === 'dismount') {
    // she slides down off the spider onto her rock; the spider crouches beside her
    const k = Math.min(1, P.st / 50), home = poolSpiderHome(), rock = poolSeluSpot();
    U.mounted = k <= 0;
    U.x = home.x + (rock.x - home.x) * k;
    U.y = home.y - 30 + (rock.y - home.y + 30) * k - Math.sin(k * Math.PI) * 26;
    U.dir = -1;
    if (k >= 1) { U.dir = 1; U.y = rock.y; }
    if (P.st === 20) sound.flap();
  } else if (s.act === 'die') {
    S.dead = Math.min(1, P.st / 200);
    S.sink = Math.max(0, (P.st - 60) / 190);
    S.wail = 2;
    P.shake = P.st < 180 ? 4 : 0;
    if (P.st % 5 === 0) poolSplash(S.x + (Math.random() - 0.5) * S.R * 2, 2, true);
    if (P.st % 40 === 0) sound.fireRoar();
  } else if (s.act === 'toBody') {
    // she climbs down from her rock and walks to the spider's body at the water's edge
    const from = poolSeluSpot(), to = { x: poolBodySpot().x - 30, y: lakeY - 4 };
    const k = Math.min(1, P.st / 120);
    U.x = from.x + (to.x - from.x) * k;
    U.y = from.y + (to.y - from.y) * Math.min(1, k * 3);
    U.walk = k < 1 ? P.st * 0.2 : 0;
    U.dir = 1;
    U.kneel = P.st > 125 ? Math.min(1, (P.st - 125) / 20) : 0;
  } else if (s.act === 'infect') {
    U.kneel = 1;
    U.infect = Math.max(0, (P.st - 60) / 140);
    if (P.st === 70) sound.clementScream(0.5);
  } else if (s.act === 'turn') {
    // she rises off the ground, turning on him, the slime glowing under her skin
    U.kneel = Math.max(0, 1 - P.st / 30);
    U.infect = 1;
    U.lift = Math.min(1, P.st / 80);
    U.dir = 1;
  } else if (s.act === 'strike') {
    U.lift = 1; U.infect = 1;
    if (P.st === 12) U.bolt = { t: 0, x: dragon.x - 30, y: dragon.y, seed: 7, sick: true, short: true };
  } else if (s.act === 'jenkins') {
    U.lift = 1; U.infect = 1;
    P.jenk = Math.min(1, P.st / 30);
    if (P.st === 1) P.shake = 4;
  } else if (s.act === 'summon') {
    P.nyar = Math.min(1, P.st / 170);
    P.shake = P.st > 30 && P.st < 150 ? 2.5 : 0;
    if (P.st === 100) sound.heartbeat(1);
  } else if (s.act === 'purge') {
    P.nyar = 1;
    P.purge = Math.min(1, P.st / 180);
    U.infect = Math.max(0, 1 - P.st / 170);
    U.lift = Math.max(0, 1 - Math.max(0, P.st - 150) / 50);
    if (P.st === 170) { U.collapse = 1; sound.hit(); }
    // the slime torn out of her rises in glistening threads and burns away in the dark
    if (P.st < 170 && P.st % 2 === 0) particles.push({ x: U.x + (Math.random() - 0.5) * 16, y: U.y - 20 - U.lift * 40 - Math.random() * 20, vx: (Math.random() - 0.5) * 1.2, vy: -1.5 - Math.random() * 2.5, size: 2 + Math.random() * 3, life: 40 + Math.random() * 30, color: Math.random() < 0.3 ? '#ffd27a' : 'hsl(' + Math.floor(Math.random() * 360) + ',80%,75%)' });
  } else if (s.act === 'banish') {
    P.nyar = Math.max(0, 1 - P.st / 60);
    P.jenk = Math.max(0, 1 - P.st / 50);
    U.infect = 0; U.lift = 0;
  } else if (s.act === 'point') {
    P.crack = Math.min(1, P.st / 60);
    U.collapse = 0;
  } else if (s.act === 'break') {
    // he flies up under the crack, then drives up through it; stone falls and daylight pours in
    const cx = poolCrackX();
    if (P.st < 90) {
      dragon.x += (cx - dragon.x) * 0.06;
      dragon.y += (height * 0.32 - dragon.y) * 0.06;
      if (P.st % 18 === 0) { dragon.wingState = 1; sound.flap(); }
    } else {
      dragon.x += (cx - dragon.x) * 0.2;
      dragon.y -= 7;
      dragon.wingState = 0.7;
      if (P.st === 96) {
        P.broken = 1; P.shake = 9;
        sound.collapseBoom(); sound.towerDestroy();
        for (let i = 0; i < 26; i++) P.rocks.push({ x: cx + (Math.random() - 0.5) * 70, y: 8 + Math.random() * 10, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 2, s: 4 + Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3 });
      }
    }
    if (P.st > 150) P.white = Math.min(1, (P.st - 150) / 100);
  }
  P.rocks.forEach(r => { r.x += r.vx; r.y += r.vy; r.vy += 0.3; r.r += r.vr; if (r.y > lakeY && !r.splashed) { r.splashed = true; poolSplash(r.x, 6, true); } });
  P.rocks = P.rocks.filter(r => r.y < height + 20);
  if (s.frames && P.st >= s.frames) poolNext();
}

function poolTap() {
  const P = pool, s = poolStep();
  if (!P || !s) return;
  if (s.say) {
    if (P.typed < s.text.length) { P.typed = s.text.length; return; }
    poolNext();
    return;
  }
  if (s.act && !s.noSkip && P.st > 40) {
    // finish what the step was doing before moving on
    if (s.act === 'rise') { pool.spawn.rise = 1; P.title = Math.max(P.title, 160); }
    if (s.act === 'die') { pool.spawn.dead = 1; pool.spawn.sink = 1; }
    if (s.act === 'toBody') { const to = poolBodySpot(); P.selu.x = to.x - 30; P.selu.y = poolLakeY() - 4; P.selu.kneel = 1; P.selu.walk = 0; }
    if (s.act === 'dismount') P.selu.mounted = false;
    if (s.act === 'banish') { P.nyar = 0; P.jenk = 0; }
    if (s.act === 'point') P.crack = 1;
    poolNext();
  }
}

function poolFinish() {
  resetPool();
  startSurfaceScene();
}
