// pool.js — the breeding pool beyond Sherazzendar: the boss fight against the spawn of the Angel that Weeps.
// Reached from the drow queen's LEAD ON (drow.js): at the lake of tears the water heaves and a spawn of the
// Angel rises, an amorphous mass of pale flesh, weeping eyes and tentacles with a cracked porcelain mask sunk
// in it (intro steps, state 'POOL'). The fight is a chase: the spawn backs away through the water on the right
// half of the screen while the world scrolls past. Queen Seluna runs along the shore at the bottom (violet
// lightning, a ward that turns one blow, and a levitation spell: she runs across the air leaving rings of
// light), while her giant spider Ilythra runs beside her and leaps onto the mass to bite it. The fight itself is state 'PLAYING' with `pool` set: the lake costs a heart (he
// bounces off it), the roof only stops him, and the spawn lashes tentacles up out of the water (bubbles and
// ripples mark the spot first), spits arcs of weeping slime and, once it is hurt, flings spawnlings at him.
// His fire burns the body, severs tentacles and pops the slime. When it is down to POOL_SPIDER_DIES_AT the
// tentacles seize Ilythra and hurl her dead onto the shore, and Seluna fights on in fury.
// When it dies (state 'POOL' again, poolAfterSteps()): it sinks burning; Seluna mourns her spider at the
// water's edge, the slime takes her and she turns on Cyndraxx: the possessed queen's duel (seluna-duel.js),
// which he cannot win; he falls to the shore by Ilythra, she looms over him, and Brown Jenkins steps in and calls up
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
  bind: 'Be still, abomination! Burn it now, dragon, while my chains hold!',
  seized: 'ILYTHRA! Let her go!',
  fury: 'You will pay for her with every drop of you!',
  thinkFire: 'Its flesh burns. Keep the fire on it.',
  dead1: 'It is over. The pool is burning.',
  m1: 'Ilythra... my brave one. You carried me through every war Sherazzendar has known.',
  m2: 'I was a girl when they brought you to me, no bigger than my hand. Who will carry me now?',
  inf0: 'The water at her feet stirs. A thread of glistening slime slides out of the pool and coils around her wrist.',
  inf1: 'What is... no. No! It is under my skin. I can hear it weeping inside me...',
  inf2: 'This vessel is mine. Die now, dragon.',          // the Angel that Weeps, speaking through her
  j1: 'No, little queen. Brown Jenkins thinks not. The dragon belongs to Nyarlathotep until his debt is paid.',
  j2: 'The seed of the Angel that Weeps is in her. Brown Jenkins will call upon his master.',
  narr: 'Something older than the cosmos looks down through the dark. Nyarlathotep, the Crawling Chaos, looks upon the spawn of his mortal enemy, the Angel that Weeps.',
  j3: 'It is done. The seed is torn out of her, and Nyarlathotep keeps what he takes. Remember, dragon: every kindness of Nyarlathotep is added to your debt.',
  c1: 'Seluna? Are you yourself?',
  s3: 'I am... myself. I remember a voice that wept and wept, and then something vast that was not afraid of it.',
  s4: 'I will carry Ilythra home. She will lie in state in my palace, and all of Sherazzendar will sing her into the dark.',
  c2: 'She fought bravely. I am sorry, Seluna.',
  // the funeral at her palace (P.palace)
  fun0: 'In the palace of Sherazzendar, Ilythra lies in state. The whole city has come with candles to sing her into the dark.',
  f1: 'She carried me when I was a child too small for the saddle, and she never once let me fall. Sing with us, dragon. She fought beside you.',
  f2: 'Then I will sing for her.',
  pro0: 'The singing fades. Up the long street comes a procession of the queen\'s knights, and the first of them carries a cradle of silk.',
  f3: 'A child of Ilythra. The last of her brood, hatched in the dark while we fought.',
  f4: 'I will raise you as your mother raised me, little one. Sherazzendar will not be without her line.',
  f5: 'She has her mother\'s eyes.',
  bond: 'Seluna and Ilythra shared a life-bond. Just like I do with Sarai. I should have died in these caverns, if not for Brown Jenkins.',
  mirror: 'Let this mirror reveal my grief, my loss, my vengeance. Give this to Clement that it may reflect his true form.',
  s5: 'Go back to your sky, Cyndraxx. Look up, above my palace, where the roots break the stone. The roof is thin there. Break it, and the surface is yours.',
  break: 'He drives himself up into the cracked stone. It gives way.'
};

// storybook pictures (drawStoryPicture() in render-prologue.js), shown as steps { act: 'story', pic }
const POOL_STORY = {
  cast: { src: 'assets/images/seluna_cast.jpg', cap: 'Queen Seluna rose on the old magic of Sherazzendar, and rings of burning glyphs bore her up over the water.' },
  grief: { src: 'assets/images/seluna_grief.webp', alt: 'assets/images/seluna_grief.jpg', cap: 'Seluna held Ilythra and wept, and would not be comforted.' },
  slime: { src: 'assets/images/seluna_slime.jpg', cap: 'The weeping slime rose out of the pool and poured over the queen, and the tears of the Angel sank into her skin.' }
};
const POOL_STORY_FRAMES = 540;     // 9 s each, long enough to read the caption (a tap moves on)
// a WebP picture falls back to its JPEG on browsers that can't show WebP (iOS before 14)
Object.keys(POOL_STORY).forEach(k => {
  const pic = POOL_STORY[k], im = new Image();
  if (pic.alt) im.onerror = () => { im.onerror = null; im.src = pic.alt; };
  im.src = pic.src; pic.img = im;
});

let pool = null;
let seluMirror = false;       // Seluna gave him her dark mirror at the funeral; in the level 5 nave it forces Clement's change (nave.js)

function poolView() { return !!pool && (state === 'PLAYING' || state === 'PAUSED' || state === 'GAMEOVER' || state === 'POOL'); }
function poolFighting() { return !!pool && state === 'PLAYING'; }
function resetPool() { pool = null; }
// the beheading music, as in the siege-tower fight
function poolMusicOn() { return !!pool && (state === 'PLAYING' || state === 'POOL'); }
// HUD hidden in the cutscenes
function poolCinematic() { return !!pool && state === 'POOL' && !poolCanSing(); }
// the funeral: while he sings the FIRE button is a SING button (festCanSing() / festSing() in prologue.js)
function poolCanSing() { return !!pool && state === 'POOL' && !!pool.steps && (poolStep() || {}).act === 'sing'; }

// The fight is a chase: the spawn backs away through the water on the right half of the screen while the
// world scrolls past (P.scroll, speed P.vs), the shore runs along the bottom and Ilythra and Seluna run on it.
const POOL_SCROLL = 7;              // world scroll per frame in the chase
const POOL_BIND_EVERY = 780;        // frames between Seluna's restraining spells (600 in her fury)
const POOL_BIND_FRAMES = 170;       // how long the spawn is held still
const POOL_BIND_WIND = 34;          // her wind-up before the chains take it
const POOL_BIND_DMG = 1.5;          // his fire does this much more to it while it is held
const POOL_SELU_SC = 3.0;           // Seluna's figure scale (taller than Brown Jenkins)
const POOL_SPIDER_SC = 2.3;         // Ilythra's scale
const POOL_RING_LIFE = 60;          // frames a ring of her air-running hangs in the air
// the shore sits just above the bottom button strip (height - groundHeight), the water above it
function poolShoreY() { return Math.round(height - groundHeight - Math.max(44, height * 0.075)); }   // top of the shore
function poolLakeY() { return Math.round(Math.min(height * 0.72, poolShoreY() - 80)); }   // the waterline where it all happens
function poolFarY() { return poolLakeY() - Math.round(Math.max(40, height * 0.08)); }   // the far edge of the water
function poolFeetY() { const s = poolShoreY(); return Math.round(s + (height - groundHeight - s) * 0.6); }
function poolSeluSpot() { return { x: Math.max(40, width * 0.1), y: poolFeetY() }; }
function poolSpiderHome() { return { x: Math.max(110, width * 0.32), y: poolFeetY() }; }
function poolBodySpot() { return { x: width * 0.4, y: poolFeetY() }; }    // where the spider's body lies
function poolCrackX() { return pool && pool.palace ? width * 0.5 + poolFunGeom().w * 0.25 : width * 0.46; }
// the funeral at her palace: the terrace in the middle of the screen (the same shape as drowTerraceGeom())
const POOL_FUN_SING = 600;          // frames he can sing for Ilythra
const POOL_PTS_SING = 50;
function poolFunGeom() {
  // the street sits well above the button strip, so the mourners show while he sings
  const gY = height - groundHeight - Math.max(56, height * 0.07), w = Math.min(DROW_TERRACE_W, width * 0.86), pw = w * 0.42;
  const x = (width - w) / 2, y = gY - Math.max(140, gY * 0.3);
  return { x: x, y: y, w: w, deckH: 22, px: x + (w - pw) / 2, pw: pw, gY: gY };
}
function poolFunPerch() { const g = poolFunGeom(); return { x: g.x + g.w * 0.16, y: g.y - dragon.size / 2 + 4 }; }
function poolFunBier() { const g = poolFunGeom(); return { x: g.x + g.w * 0.5, y: g.y }; }
function poolFunQueen() { const g = poolFunGeom(); return { x: g.x + g.w * 0.82, y: g.y }; }
// the knights of the procession stop along the street to the right of the pillar
function poolFunKnight(i) { const g = poolFunGeom(); return g.px + g.pw + 72 + i * 48; }
function poolSpawnRx() { return Math.max(56, Math.min(width * 0.17, 120)); }
function poolSpawnRy(Rx) { return Math.min((poolLakeY() - height * 0.18) / 1.6, Rx * 3.6); }
function poolSpawnCY() { const S = pool.spawn; return poolLakeY() + S.Ry * (1 - 1.6 * S.rise) + S.bob; }
// a point on the spawn's surface or inside it: u across (-1..1 of Rx), v down (-1..1 of Ry); it is wider at
// the bottom and leans back as it is dragged through the water
function poolSpawnLean() { return pool.after ? 0 : 0.14 * Math.min(1, pool.vs / POOL_SCROLL); }
// when it writhes its body bends side to side in a wave running up it (S.writhe 0..1)
function poolSpawnBend(v) {
  const S = pool.spawn;
  return S.writhe > 0 ? Math.sin(v * 3.2 - pool.t * 0.17 + S.seed) * S.R * 0.38 * S.writhe * (0.6 + 0.4 * (1 - v) / 2) : 0;
}
function poolSpawnPt(u, v) {
  const S = pool.spawn, cy = poolSpawnCY() + S.sink * S.Ry * 1.7;
  return { x: S.x + u * S.R - v * S.R * poolSpawnLean() + poolSpawnBend(v), y: cy + v * S.Ry };
}
// normalised distance from its middle: < 1 is inside the body
function poolSpawnDist(px, py, pad) {
  const S = pool.spawn, cy = poolSpawnCY();
  const v = (py - cy) / (S.Ry + pad);
  const w = (S.R + pad) * Math.max(0.5, 1 + 0.22 * Math.max(-1, Math.min(1, v)));
  const u = (px - S.x + v * S.R * poolSpawnLean() - poolSpawnBend(Math.max(-1, Math.min(1, v)))) / w;
  return Math.hypot(u, v);
}

// intro: from the drow queen's LEAD ON (the rising and her lines); otherwise (restart, save code) the fight
// Checkpoints: as the spawn weakens past each of POOL_CHECKPOINTS (HP), the fight is saved (poolCheckpoint);
// RESTART after a game over (startPool(false, true)) picks it up there: its HP, Ilythra already dead if she was,
// Seluna in her fury. Any other start clears it.
const POOL_CHECKPOINTS = [75, 50, 25];
let poolCheckpoint = null;
function poolCheckCheckpoint() {
  const P = pool, hp = P.spawn.hp;
  const reached = POOL_CHECKPOINTS.filter(c => hp <= c && hp > 0);
  if (!reached.length) return;
  const c = Math.min.apply(null, reached);
  if (poolCheckpoint && poolCheckpoint.hp <= c) return;
  poolCheckpoint = { hp: c, spiderDead: c <= POOL_SPIDER_DIES_AT || P.spider.dead };
  P.cpFlash = 150;
  sound.magicShimmer(0.6, 0.2);
}
function poolResumeCheckpoint() {
  const P = pool, cp = poolCheckpoint;
  if (!cp) return;
  P.spawn.hp = cp.hp;
  if (cp.spiderDead) {
    const sp = P.spider, b = poolBodySpot();
    sp.state = 'dead'; sp.dead = true; sp.t = 0; sp.x = b.x; sp.y = b.y; sp.wx = b.x + P.scroll;
    P.selu.fury = true;
    P.said.fight1 = true;
  }
  P.cpFlash = 150;
}

function startPool(intro, resume) {
  if (!resume) poolCheckpoint = null;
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
  const R = poolSpawnRx(), home = poolSpiderHome();
  pool = {
    t: 0, clock: 0, fightT: 0, title: 0, shake: 0, fade: intro ? 45 : 30,
    scroll: 0, vs: 0, panFrom: 0, panBy: 0, ripples: [], spray: [], rings: [],
    spawn: { x0: width - R * 0.8, x: width - R * 0.8, R: R, Ry: poolSpawnRy(R), rise: intro ? 0 : 1, bob: 0, hp: POOL_HP, flash: 0,
      swell: 0, burns: [], dead: 0, sink: 0, wail: 0, seed: Math.random() * 100, lurch: 0, lurchV: 0, lurchCool: 300,
      off: 0, offT: 0, roamCool: 200, writhe: 0, writheT: 0, writheCool: 360 },
    selu: { mounted: !!intro, wind: 0, bolt: null, cool: 150, wardCool: 360, fury: false, wardSaid: false,
      x: poolSeluSpot().x, y: poolSeluSpot().y, kneel: 0, infect: 0, lift: 0, dir: 1, walk: 0, collapse: 0,
      ph: 0, run: false, fly: 'none', ft: 0, alt: 0, flyCool: 360, flyX: 0, bindWind: 0, bindCool: 520 },
    spider: { state: intro ? 'mount' : 'shore', t: 0, x: home.x, y: home.y, vx: 0, vy: 0, wait: 120, ph: 0, dir: 1,
      ax: 0, ay: 0, T: 0, dead: false, rot: 0, wx: 0 },
    lashes: [], globs: [], lings: [], rocks: [], atkCool: 120, weep: 0, bind: 0,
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
    if (resume && poolCheckpoint && poolCheckpoint.duel) { sdResume(poolCheckpoint.hp); updateLevelBadgeUI(); updateHeartsDisplay(); return; }
    if (resume) poolResumeCheckpoint();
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
    { act: 'story', pic: 'cast', frames: POOL_STORY_FRAMES },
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
    { act: 'story', pic: 'grief', frames: POOL_STORY_FRAMES },
    { act: 'infect', frames: 200, noSkip: true },
    { say: 'NARR', text: POOL_LINES.inf0 },
    { act: 'story', pic: 'slime', frames: POOL_STORY_FRAMES },
    { say: 'SELU', text: POOL_LINES.inf1, infected: true },
    { act: 'turn', frames: 110, noSkip: true },
    { say: 'ANGEL', text: POOL_LINES.inf2, infected: true },
    { say: 'CYN', text: SD_LINES.resist },
    { say: 'ANGEL', text: SD_LINES.devour, infected: true },
    { act: 'duel' },                                   // the possessed queen: a boss fight (seluna-duel.js), state 'PLAYING'
    { act: 'downed', frames: 170, noSkip: true },      // his last heart gone, he falls to the shore by Ilythra
    { act: 'loom', frames: 120, noSkip: true },        // she hangs over him, radiating power
    { say: 'ANGEL', text: SD_LINES.loom, infected: true },
    { say: 'THINK', text: SD_LINES.think },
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
    { act: 'fadeOut', frames: 70, noSkip: true },     // the lake shore fades out...
    { act: 'palace', frames: 150 },                    // ...and in on Ilythra lying in state at the palace
    { say: 'NARR', text: POOL_LINES.fun0 },
    { say: 'SELU', text: SD_LINES.sorry, sad: true },
    { say: 'CYN', text: SD_LINES.notYou },
    { say: 'SELU', text: POOL_LINES.f1, sad: true },
    { say: 'CYN', text: POOL_LINES.f2 },
    { act: 'sing', frames: POOL_FUN_SING },            // the SING button
    { act: 'procession', frames: 300 },
    { say: 'NARR', text: POOL_LINES.pro0 },
    { act: 'gift', frames: 230 },                      // the cradle floats up to her; the little spider climbs out
    { say: 'SELU', text: POOL_LINES.f3, sad: true },
    { say: 'SELU', text: POOL_LINES.f4 },
    { say: 'CYN', text: POOL_LINES.f5 },
    { say: 'THINK', text: POOL_LINES.bond },
    { act: 'mirror', frames: 190 },                    // she gives him the dark mirror (seluMirror) for Clement
    { say: 'SELU', text: POOL_LINES.mirror, sad: true },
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
  sdStepBegin(P, s);
  if (s.act === 'duel') { startSeluDuel(); return; }
  if (s.act === 'rise') { sound.collapseBoom(); P.title = 0; }
  else if (s.act === 'dismount') sound.spiderHiss();
  else if (s.act === 'fight') poolBeginFight();
  else if (s.act === 'die') { sound.spawnWail(1.3); sound.collapseBoom(); }
  else if (s.act === 'toBody') poolPanToBody();
  else if (s.act === 'story' && s.pic === 'cast') sound.magicShimmer(1.6, 0.3);
  else if (s.act === 'infect') sound.chainRattle(0.4);
  else if (s.act === 'turn') sound.spawnWail(0.7);
  else if (s.act === 'strike') sound.arcaneBolt(1.2);
  else if (s.act === 'jenkins') { sound.magicShimmer(1.2); sound.teleportWhoosh(); }
  else if (s.act === 'summon') { sound.collapseBoom(); sound.heartbeat(0.8); }
  else if (s.act === 'purge') { sound.magicShimmer(2.6, 0.45); sound.spawnWail(1.0); }
  else if (s.act === 'banish') sound.teleportWhoosh();
  else if (s.act === 'palace') poolEnterPalace();
  else if (s.act === 'sing') { P.singCool = 0; P.notes = P.notes || []; }
  else if (s.act === 'procession') P.proc = 0;
  else if (s.act === 'gift') sound.magicShimmer(1.4, 0.35);
  else if (s.act === 'mirror') { sound.magicShimmer(1.1, 0.4); seluMirror = true; }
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
  if (!P.steps && P.vs < POOL_SCROLL * 0.5) P.vs = POOL_SCROLL * 0.5;   // a restart picks the chase up running
  P.title = 230;
  P.fightT = 0;
  P.atkCool = 110;
  invulnerableTimer = Math.max(invulnerableTimer, 40);
  state = 'PLAYING';
  updateLevelBadgeUI();
}

function poolSay(who, text, dur) { pool.say = { who: who, text: text, t: 0, dur: dur || 220 }; }
function poolSayOnce(key, who, text, dur) { if (pool.said[key]) return; pool.said[key] = true; poolSay(who, text, dur); }

// points still count (save codes keep the score) but nothing is shown in this fight: no score, no floating numbers
function poolScore(pts) { addScore(pts); }
// the score is hidden while the pool fight is on screen; its strip holds the fight's dialogue (render-pool.js)
function poolHideScore() { return !!pool && !poolCinematic() && poolView(); }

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
  for (let i = 0; i < n; i++) poolDrop(x + (Math.random() - 0.5) * (big ? 40 : 16), lakeY - 2, (Math.random() - 0.5) * (big ? 5 : 3) - pool.vs * 0.4, -1.5 - Math.random() * (big ? 5 : 3), 2 + Math.random() * 3);
  if (big) pool.ripples.push({ wx: x + pool.scroll, t: 0, r0: 10 });
}
// a drop of spray: falls back to the water (pool.spray, drawn in render-pool.js)
function poolDrop(x, y, vx, vy, s, white) {
  if (pool.spray.length > 260) return;
  pool.spray.push({ x: x, y: y, vx: vx, vy: vy, s: s, life: 40 + Math.random() * 20, hue: white ? -1 : Math.floor(Math.random() * 360) });
}

// the moving world: the scroll, the spawn's wake and spray, her rings in the air, the spider's body on the
// shore. Runs in the fight and in the cutscenes.
function poolWorldFx() {
  const P = pool, S = P.spawn, lakeY = poolLakeY();
  P.scroll += P.vs;
  const k = Math.min(1, P.vs / POOL_SCROLL);
  if (S.rise > 0.4 && S.sink < 0.85) {
    // the water churning round its base, thrown up and left behind; a bow wave piling up behind it
    const base = poolSpawnPt(0, 0.6);
    const n = 1 + (k > 0.5 ? 2 : 0) + (S.lurchV > 1 ? 4 : 0);
    for (let i = 0; i < n; i++) {
      if (Math.random() > 0.25 + k) continue;
      const u = (Math.random() - 0.35) * 2.2;
      poolDrop(S.x + u * S.R, lakeY - 1, -P.vs * (0.4 + Math.random() * 0.5) + u * 0.6, -1.5 - Math.random() * (2 + 4.5 * k), 1.5 + Math.random() * 3, Math.random() < 0.6);
    }
    if (Math.random() < 0.6 * k) poolDrop(S.x + S.R * (0.85 + Math.random() * 0.35), lakeY - 2, 1.5 + Math.random() * 2 - P.vs * 0.3, -2.5 - Math.random() * 3.5, 2 + Math.random() * 3, true);
    if (P.t % (k > 0.3 ? 12 : 30) === 0) P.ripples.push({ wx: base.x + P.scroll + (Math.random() - 0.5) * S.R * 0.6, t: 0, r0: S.R * 0.7 });
  }
  P.ripples.forEach(r => r.t++);
  P.ripples = P.ripples.filter(r => r.t < 110);
  P.spray.forEach(d => {
    d.x += d.vx; d.y += d.vy; d.vy += 0.22; d.life--;
    if (d.y > lakeY + 4 && d.vy > 0) d.life = 0;
  });
  P.spray = P.spray.filter(d => d.life > 0);
  P.rings.forEach(r => r.t++);
  P.rings = P.rings.filter(r => r.t < POOL_RING_LIFE);
  const sp = P.spider;
  if (sp.state === 'dead') sp.x = sp.wx - P.scroll;
}

// after the spawn sinks the view runs back along the shore to where Ilythra fell; if she fell far behind,
// her body is brought up just out of sight
function poolPanToBody() {
  const P = pool, sp = P.spider, bs = poolBodySpot();
  P.vs = 0;
  let cur = sp.wx - P.scroll;
  if (cur < -width * 0.7 || cur > width + 60) { sp.wx = P.scroll - width * 0.45; cur = -width * 0.45; }
  P.panFrom = P.scroll; P.panBy = cur - bs.x;
}
function poolIchor(x, y, n) {
  for (let i = 0; i < n; i++) particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.7) * 5, size: 2 + Math.random() * 3, life: 16 + Math.random() * 14, color: Math.random() < 0.5 ? '#e9f6ff' : 'hsl(' + (180 + Math.floor(Math.random() * 120)) + ',70%,72%)' });
}

// ---- the tentacles that lash out of its side ----
// They come only from the right: one shoots out of the spawn's left flank, level with where he was, and reaches
// across the screen past him. phase: warn (the flesh bulges and glows where it will burst out, and a faint line
// of light shows its path), rise (shooting out), hold (writhing), fall (pulling back); cut when severed
function poolLashExt(L) {
  if (L.phase === 'warn') return 0;
  if (L.phase === 'rise') return Math.min(1, L.t / POOL_LASH_RISE);
  if (L.phase === 'hold') return 1;
  if (L.phase === 'fall') return Math.max(0, 1 - L.t / POOL_LASH_FALL);
  return Math.max(0, L.cutAt * (1 - L.t / 18));
}
// where it comes out of the body: on the left flank at height L.y
function poolLashBase(L) {
  const S = pool.spawn, cy = poolSpawnCY();
  const v = Math.max(-0.9, Math.min(0.55, (L.y - cy) / S.Ry));
  return poolSpawnPt(-0.9 * (1 + 0.22 * v), v);
}
function poolLashPts(L) {
  const b = poolLashBase(L), k = poolLashExt(L), n = 20, pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, d = L.len * k * u;
    const x = b.x - d;
    const y = b.y + (L.y - b.y) * Math.min(1, u * 4) + Math.sin(u * 5 - pool.t * 0.2 + L.seed) * 12 * u + L.curl * u * u * u * 40;
    pts.push({ x: x, y: y, r: 16 * (1 - u * 0.8) + 2 });
  }
  return pts;
}
function poolAddLash() {
  const P = pool, S = P.spawn, lakeY = poolLakeY(), cy = poolSpawnCY();
  const y = Math.max(cy - S.Ry * 0.85, Math.min(lakeY - 22, dragon.y + dragon.velocity * 6 + (Math.random() - 0.5) * 20));
  const L = { x: 0, y: y, len: 0, phase: 'warn', t: 0, hp: POOL_LASH_HP, seed: Math.random() * 10, curl: Math.random() < 0.5 ? -1 : 1, flash: 0, cutAt: 1, hit: false };
  const b = poolLashBase(L);
  L.x = b.x;
  L.len = Math.max(150, Math.min(width * 0.95, b.x - dragon.x + 90));   // reaching well past him
  P.lashes.push(L);
}

// ---- the weeping slime it spits from its eyes in arcs ----
// eyes: [u across, v down, size in Rx], up the whole tall body, clear of the mask and the maw
function poolSpawnEyes() {
  return [[-0.5, -0.16, 0.16], [0.15, -0.72, 0.18], [0.46, -0.14, 0.15], [-0.4, 0.13, 0.13], [0.55, -0.48, 0.11], [-0.5, -0.62, 0.11], [0.45, 0.33, 0.13], [-0.05, -0.9, 0.1], [0.1, 0.05, 0.1]];
}
function poolSpit() {
  const P = pool, S = P.spawn;
  const eyes = poolSpawnEyes();
  const n = S.hp < 50 ? 4 : 3;
  for (let i = 0; i < n; i++) {
    const e = eyes[(i * 3 + P.t) % eyes.length];
    const ep = poolSpawnPt(e[0], e[1]), x = ep.x, y = ep.y;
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
  if (P.duel && P.duel.phase !== 'over') { updateSeluDuel(); return; }   // the possessed queen (seluna-duel.js)
  P.t++; P.clock++; P.fightT++;
  if (P.fade > 0) P.fade--;
  if (P.title > 0) P.title--;
  if (P.shake > 0) P.shake *= 0.88;
  if (P.wardPop > 0) P.wardPop--;
  if (P.say && ++P.say.t >= P.say.dur) P.say = null;
  if (P.cpFlash > 0) P.cpFlash--;
  poolCheckCheckpoint();
  levelTimerSeconds = P.fightT / 60;
  if (P.t % 20 === 0) updateLevelBadgeUI();
  const lakeY = poolLakeY(), S = P.spawn;
  // the chase gathers speed as the fight begins; it halts while Seluna's chains hold the spawn
  if (P.bind > 0) P.vs *= 0.9;
  else P.vs += (POOL_SCROLL - P.vs) * (P.fightT < 200 ? 0.02 : 0.05);
  poolWorldFx();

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
    poolSplash(dragon.x, 18, true);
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
  if (P.bind > 0) {
    // held fast in her chains: no sway, no heave, no attacks; it strains and wails against them
    P.bind--;
    S.burns.forEach(b => { b.heat *= 0.985; });
    if (S.flash > 0) S.flash--;
    if (S.wail > 0) S.wail--;
    if (P.bind % 50 === 25) { S.wail = 30; sound.spawnWail(0.5); }
    if (P.bind === 0) { S.lurchV = 4; sound.chainRattle(0.4); }   // it tears free and lurches away
    if (poolSpawnDist(dragon.x, dragon.y, dragon.size * 0.3) < 0.92 && dragon.y < lakeY) {
      if (poolHitDragon(S.x)) dragon.vx = -9; else dragon.vx = Math.min(dragon.vx, -6);
    }
    return;
  }
  // it backs away through the water: a slow sway, and now and then a heave backward that throws up spray
  if (--S.lurchCool <= 0) {
    S.lurchV = 3.2;
    S.lurchCool = 220 + Math.floor(Math.random() * 200);
    P.ripples.push({ wx: S.x + P.scroll, t: 0, r0: S.R });
  }
  S.lurch += S.lurchV; S.lurchV *= 0.88; S.lurch *= 0.975;
  // it roams back and forth across the right of the screen: surging in toward him, falling back to the edge
  const hurt0 = 1 - S.hp / POOL_HP;
  if (--S.roamCool <= 0) {
    const minOff = Math.min(0, dragon.baseX + dragon.size + 30 + S.R * 1.1 - S.x0);   // never right on top of him
    S.offT = Math.abs(S.offT) > width * 0.05 ? -Math.random() * width * 0.05 : Math.max(minOff, -width * (0.14 + Math.random() * 0.16));
    S.roamCool = Math.round(150 + Math.random() * 150 - hurt0 * 50);
  }
  const was = S.off;
  S.off += Math.max(-2.6, Math.min(2.6, (S.offT - S.off) * 0.035));
  if (S.off - was < -1.2 && Math.random() < 0.6) poolDrop(S.x - S.R * (0.9 + Math.random() * 0.3), lakeY - 2, -1.5 - Math.random() * 2, -2.5 - Math.random() * 3.5, 2 + Math.random() * 3, true);   // its front shoving the water
  // and now and then it writhes: a wave of bending runs up its body, its tentacles thrash, it wails
  if (S.writheT > 0) {
    S.writheT--;
    const k = S.writheT / 130;
    S.writhe = Math.sin(Math.PI * k);
    if (S.writheT === 90) { S.wail = Math.max(S.wail, 40); sound.spawnWail(0.7); }
  } else {
    S.writhe = 0;
    if (--S.writheCool <= 0) { S.writheT = 130; S.writheCool = Math.round(260 + Math.random() * 260 - hurt0 * 80); }
  }
  S.x = S.x0 + S.off + Math.sin(P.t * 0.011) * 14 + S.lurch;
  if (S.flash > 0) S.flash--;
  if (S.wail > 0) S.wail--;
  S.burns.forEach(b => { b.heat *= 0.985; });
  // touching the mass costs a heart and throws him back
  if (poolSpawnDist(dragon.x, dragon.y, dragon.size * 0.3) < 0.92 && dragon.y < lakeY) {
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

// her levitation: she casts it on the shore (a sigil under her feet lifts her), runs across the air with a
// ring of light hanging where each foot fell, throws a bolt from up there, then comes back down to the shore
function poolSeluAirH() { return Math.max(60, poolFeetY() - (poolLakeY() - height * 0.14)); }
function updatePoolSeluRun() {
  const P = pool, U = P.selu, S = P.spawn, home = poolSeluSpot(), airH = poolSeluAirH();
  U.run = true; U.dir = 1;
  U.ph += 0.12 + Math.min(P.vs, 4.5) * 0.07;
  if (U.fly === 'none') {
    U.x += (home.x - U.x) * 0.05; U.alt = 0;
    if (--U.flyCool <= 0 && U.wind <= 0) { U.fly = 'cast'; U.ft = 0; sound.magicShimmer(0.8); }
    return;
  }
  U.ft++;
  if (U.fly === 'cast') {
    const k = Math.min(1, U.ft / 34);
    U.alt = airH * k * k * (3 - 2 * k);
    U.ph -= 0.08;                                     // she slows as the spell takes her
    if (U.ft >= 34) { U.fly = 'run'; U.ft = 0; U.flyX = Math.min(width * 0.5, S.x - S.R * 1.8); }
  } else if (U.fly === 'run') {
    U.ph += 0.1;                                      // running fast now, on nothing
    U.x += (U.flyX - U.x) * 0.03;
    U.alt = airH + Math.sin(U.ft * 0.06) * 14;
    if (U.ft % 7 === 0) {
      const p = POOL_SELU_SC * 1.25;
      P.rings.push({ wx: U.x + (Math.sin(U.ph) * 1.3 * p) + P.scroll, y: U.y - U.alt, t: 0 });
      if (U.ft % 14 === 0) sound.magicShimmer(0.25, 0.15);
    }
    if (U.ft === 46 && U.wind <= 0 && !U.bolt) U.wind = 20;   // a bolt from the air
    if (U.ft >= 130) { U.fly = 'down'; U.ft = 0; }
  } else if (U.fly === 'down') {
    const k = Math.min(1, U.ft / 40);
    U.alt = airH * (1 - k * k);
    U.x += (home.x - U.x) * 0.04;
    if (U.ft % 7 === 0 && k < 0.8) P.rings.push({ wx: U.x + P.scroll, y: U.y - U.alt, t: 0 });
    if (U.ft >= 40) { U.fly = 'none'; U.alt = 0; U.flyCool = (U.fury ? 300 : 460) + Math.floor(Math.random() * 260); }
  }
}

function updatePoolSelu() {
  const P = pool, U = P.selu, S = P.spawn, cy = poolSpawnCY();
  if (U.bolt) { if (++U.bolt.t > 14) U.bolt = null; }
  updatePoolSeluRun();
  // her ward on him, turning one blow
  if (P.ward <= 0 && --U.wardCool <= 0) {
    P.ward = 1;
    U.wardCool = POOL_WARD_EVERY;
    sound.magicShimmer(0.9);
    if (!U.wardSaid) { U.wardSaid = true; poolSay('SELU', POOL_LINES.ward, 220); }
  }
  // her restraining spell: a wind-up, then chains of violet light seize the spawn and hold it still
  if (U.bindWind > 0) {
    if (--U.bindWind === 0) {
      P.bind = POOL_BIND_FRAMES;
      P.lashes.forEach(L => { if (L.phase === 'warn') L.gone = true; else if (L.phase === 'rise' || L.phase === 'hold') { L.phase = 'fall'; L.t = 0; } });
      P.weep = 0; S.swell = 0;
      sound.chainRattle(0.7); sound.magicShimmer(1.4, 0.4);
      poolSayOnce('bind', 'SELU', POOL_LINES.bind, 220);
    }
    return;
  }
  if (P.bind <= 0 && U.wind <= 0 && !U.bolt && P.fightT > 300 && --U.bindCool <= 0) {
    U.bindWind = POOL_BIND_WIND;
    U.bindCool = U.fury ? 600 : POOL_BIND_EVERY;
    sound.magicShimmer(0.6);
    return;
  }
  // her lightning: a wind-up with her hand raised, then the bolt. A tentacle reaching out or a spawnling
  // near him takes it first; otherwise the mass itself
  if (U.wind > 0) {
    if (--U.wind === 0) {
      let target = null;
      const lash = P.lashes.find(L => L.phase === 'hold' || L.phase === 'rise');
      const ling = P.lings.find(g => g.y < poolLakeY() - 10);
      if (ling) { target = { x: ling.x, y: ling.y }; poolKillLing(ling); }
      else if (lash && Math.random() < 0.6) { const pts = poolLashPts(lash); const tip = pts[Math.floor(pts.length * 0.6)]; target = { x: tip.x, y: tip.y }; poolCutLash(lash); }
      else {
        target = poolSpawnPt(-0.3 + (Math.random() - 0.5) * 0.6, -0.15 + (Math.random() - 0.5) * 0.8);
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
    // running along the shore to keep pace with it
    sp.x += (home.x + Math.sin(sp.t * 0.02) * 16 - sp.x) * 0.1; sp.y = home.y; sp.dir = 1;
    sp.ph += 0.06 + Math.min(P.vs, 4.5) * 0.11;
    if (sp.t >= (doomed ? 30 : sp.wait)) {
      const a = Math.PI * (1.05 + Math.random() * 0.25);       // onto its upper left flank
      const sn = Math.sin(a);
      sp.ax = Math.cos(a) * S.R * 0.97 * (1 + 0.22 * sn); sp.ay = sn * S.Ry * 0.92;   // on its surface
      poolSpiderLeap(sp, S.x + sp.ax - sp.ay / S.Ry * S.R * poolSpawnLean(), cy + sp.ay, 46, 'bite');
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
        const b = poolBodySpot(); sp.x = b.x; sp.y = b.y; sp.wx = b.x + P.scroll;   // left behind on the shore
        sound.collapseBoom();
        P.shake = 6;
        P.selu.fury = true;
        P.selu.cool = Math.min(P.selu.cool, 40);
        poolSay('SELU', POOL_LINES.fury, 240);
      } else { sp.state = 'shore'; sp.t = 0; sp.wait = 110 + Math.floor(Math.random() * 70); sp.x = home.x; sp.y = home.y; }
    }
  } else if (sp.state === 'bite') {
    sp.x = S.x + sp.ax - sp.ay / S.Ry * S.R * poolSpawnLean() + poolSpawnBend(sp.ay / S.Ry) + Math.sin(sp.t * 0.9) * 1.5;
    sp.y = cy + sp.ay;
    sp.ph += 0.15;
    if (sp.t % 22 === 11) {
      S.hp = Math.max(0, S.hp - POOL_BITE_DMG);
      S.flash = 4;
      poolIchor(sp.x + 20, sp.y, 6);
      if (sp.t % 44 === 11) sound.spiderSquish();
    }
    if (doomed) { sp.state = 'seized'; sp.t = 0; S.wail = 60; sound.spawnWail(1.0); poolSay('SELU', POOL_LINES.seized, 160); }
    else if (sp.t >= 160) poolSpiderLeap(sp, home.x, home.y, 46, 'shore');
  } else if (sp.state === 'seized') {
    // tentacles wrap her and squeeze, then hurl her onto the shore
    sp.x = S.x + sp.ax - sp.ay / S.Ry * S.R * poolSpawnLean() + poolSpawnBend(sp.ay / S.Ry) + (Math.random() - 0.5) * 4;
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
    const lb = poolLashBase(L); L.x = lb.x;
    if (L.phase === 'warn' && L.t >= POOL_LASH_WARN) { L.phase = 'rise'; L.t = 0; poolIchor(lb.x, lb.y, 14); sound.whoosh(); }
    else if (L.phase === 'rise' && L.t >= POOL_LASH_RISE) { L.phase = 'hold'; L.t = 0; }
    else if (L.phase === 'hold' && L.t >= POOL_LASH_HOLD) { L.phase = 'fall'; L.t = 0; }
    else if (L.phase === 'fall' && L.t >= POOL_LASH_FALL) L.gone = true;
    else if (L.phase === 'cut' && L.t >= 18) L.gone = true;
    if (L.phase === 'warn' && L.t % 4 === 0) particles.push({ x: lb.x + (Math.random() - 0.5) * 16, y: lb.y + (Math.random() - 0.5) * 16, vx: -0.5 - Math.random(), vy: (Math.random() - 0.5), size: 2 + Math.random() * 2, life: 14, color: 'rgba(230,220,255,0.8)' });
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
        if (--L.hp <= 0) { poolCutLash(L); poolScore(POOL_PTS_LASH, L.x - L.len * 0.5, L.y - 20, 'SEVERED', '#ffcf6b'); }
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
    if (poolSpawnDist(f.x, f.y, 0) < 0.95) {
      f.life = 0; f.hitPool = true;
      S.hp = Math.max(0, S.hp - POOL_FLAME_DMG * (P.bind > 0 ? POOL_BIND_DMG : 1));
      S.flash = Math.max(S.flash, 3);
      burned = true;
      // a scorch where it struck, kept in the body's own frame
      const bu = (dx + dy / S.Ry * S.R * poolSpawnLean()) / S.R, bv = dy / S.Ry;
      const near = S.burns.find(b => Math.hypot(b.x - bu, (b.y - bv) * 2.5) < 0.2);
      if (near) near.heat = Math.min(1, near.heat + 0.2);
      else if (S.burns.length < 30) S.burns.push({ x: bu, y: bv, s: 0.1 + Math.random() * 0.08, heat: 1 });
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
  P.ward = 0; P.bind = 0; P.selu.bindWind = 0;
  isHoldingAction = false;
  holdTimer = 0;
  invulnerableTimer = 0;
  const sp = P.spider;
  if (!sp.dead) { const b = poolBodySpot(); sp.state = 'dead'; sp.dead = true; sp.x = b.x; sp.y = b.y; sp.rot = 0; sp.wx = b.x + P.scroll; }
  P.selu.wind = 0; P.selu.bolt = null; P.selu.fly = 'none'; P.selu.run = false;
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
  // the chase slows to a stop once it is dead; she comes down out of the air
  if (s.act !== 'toBody') P.vs *= 0.965;
  if (P.vs < 0.05) P.vs = 0;
  U.alt *= 0.9; if (U.alt < 0.5) U.alt = 0;
  U.run = false;
  poolWorldFx();
  if (s.act === 'fadeOut') P.dark = Math.min(1, P.st / 60);
  if (P.palace) updatePoolFuneral(P, s);
  // he hovers over the shore
  const hx = (s.act === 'break' || P.palace || P.downed) ? null : Math.max(dragon.baseX + 30, width * 0.3), hy = height * 0.3;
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
    const k = Math.min(1, P.st / 50), home = poolSpiderHome(), rock = poolSeluSpot(), seat = 30 * POOL_SPIDER_SC;
    U.mounted = k <= 0;
    U.x = home.x + (rock.x - home.x) * k;
    U.y = home.y - seat + (rock.y - home.y + seat) * k - Math.sin(k * Math.PI) * 40;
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
    // the view runs back along the shore and she runs back with it to the spider's body
    const k = Math.min(1, P.st / 120), e = k * k * (3 - 2 * k);
    P.scroll = P.panFrom + P.panBy * e;
    if (P.st === 1) { U.from = U.x; }
    const from = U.from !== undefined ? U.from : poolSeluSpot().x, to = poolBodySpot().x + 26 * POOL_SELU_SC;
    U.x = from + (to - from) * e;
    U.y = poolFeetY();
    U.run = k < 1; U.ph += 0.3;
    U.walk = 0;
    U.dir = -1;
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
    U.dir = dragon.x < U.x ? -1 : 1;
  } else if (s.act === 'strike') {
    U.lift = 1; U.infect = 1;
    if (P.st === 12) U.bolt = { t: 0, x: dragon.x + (U.x > dragon.x ? 30 : -30), y: dragon.y, seed: 7, sick: true, short: true };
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
    if (P.st < 170 && P.st % 2 === 0) particles.push({ x: U.x + (Math.random() - 0.5) * 20, y: U.y - 12 * POOL_SELU_SC * 1.25 - U.lift * 40 + (Math.random() - 0.5) * 24, vx: (Math.random() - 0.5) * 1.2, vy: -1.5 - Math.random() * 2.5, size: 2 + Math.random() * 3, life: 40 + Math.random() * 30, color: Math.random() < 0.3 ? '#ffd27a' : 'hsl(' + Math.floor(Math.random() * 360) + ',80%,75%)' });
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
      dragon.y += ((P.palace ? Math.min(height * 0.32, poolFunGeom().y - 150) : height * 0.32) - dragon.y) * 0.06;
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
  sdUpdateScene(P, s);
  P.rocks.forEach(r => { r.x += r.vx; r.y += r.vy; r.vy += 0.3; r.r += r.vr; if (r.y > lakeY && !r.splashed && !P.palace) { r.splashed = true; poolSplash(r.x, 6, true); } });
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
  if (s.act === 'sing') { poolSing(); return; }        // at the funeral a tap sings too
  if (s.act && !s.noSkip && P.st > 40) {
    if (s.act === 'procession') P.proc = 1;
    if (s.act === 'gift') P.gift = 1;
    if (s.act === 'mirror') P.mirror = 1;
    // finish what the step was doing before moving on
    if (s.act === 'rise') { pool.spawn.rise = 1; P.title = Math.max(P.title, 160); }
    if (s.act === 'die') { pool.spawn.dead = 1; pool.spawn.sink = 1; }
    if (s.act === 'toBody') { P.scroll = P.panFrom + P.panBy; P.selu.x = poolBodySpot().x + 26 * POOL_SELU_SC; P.selu.y = poolFeetY(); P.selu.kneel = 1; P.selu.walk = 0; P.selu.dir = -1; poolWorldFx(); }
    if (s.act === 'dismount') P.selu.mounted = false;
    if (s.act === 'banish') { P.nyar = 0; P.jenk = 0; }
    if (s.act === 'point') P.crack = 1;
    poolNext();
  }
}

// ---- the funeral at her palace (after the lake shore fades out) ----
function poolEnterPalace() {
  const P = pool, p = poolFunPerch();
  P.palace = true;
  P.dark = 0; P.fade = 45;
  P.crack = 0; P.nyar = 0; P.jenk = 0; P.white = 0;
  P.rocks = []; particles = [];
  P.notes = []; P.lights = []; P.hum = 0; P.proc = 0; P.gift = 0; P.sung = 0; P.mirror = 0; P.stow = 0;
  dragon.x = p.x; dragon.y = p.y; dragon.velocity = 0;
}
function updatePoolFuneral(P, s) {
  const p = poolFunPerch();
  if (s.act !== 'break') {                             // he sits on his perch at the end of the terrace
    dragon.x += (p.x - dragon.x) * 0.15;
    dragon.y += (p.y - dragon.y) * 0.15;
    dragon.velocity = 0;
    if (P.clock % 40 === 0) dragon.wingState = 0.5;
  }
  if (P.singCool > 0) P.singCool--;
  if (P.hum > 0) P.hum--;
  if (P.singT > 0) P.singT--;
  // pale lights drift up from the mourners' candles, more of them while they sing
  if (Math.random() < (P.hum > 0 ? 0.35 : 0.08)) {
    const g = poolFunGeom();
    P.lights.push({ x: Math.random() * width, y: g.y + (g.gY - g.y) * (0.6 + Math.random() * 0.4), vx: (Math.random() - 0.5) * 0.3, vy: -0.4 - Math.random() * 0.5, life: 200 + Math.random() * 120, hue: [185, 265, 300][Math.floor(Math.random() * 3)], ph: Math.random() * 6 });
  }
  P.lights.forEach(l => { l.x += l.vx + Math.sin(l.ph + l.life * 0.03) * 0.25; l.y += l.vy; l.life--; });
  P.lights = P.lights.filter(l => l.life > 0 && l.y > -10);
  P.notes.forEach(n => { n.x += n.vx; n.y += n.vy; n.vy *= 0.985; n.life--; });
  P.notes = P.notes.filter(n => n.life > 0);
  if (s.act === 'procession') P.proc = Math.min(1, P.st / 260);
  if (s.act === 'gift') { P.proc = 1; P.gift = Math.min(1, P.st / 200); if (P.st === 120) sound.spiderHiss(); }
  if (s.act === 'mirror') P.mirror = Math.min(1, P.st / 150);
  if (P.mirror >= 1 && s.act !== 'mirror' && !(s.say && s.text === POOL_LINES.mirror)) P.stow = Math.min(1, P.stow + 1 / 50);   // tucked away with him
}
// press SING at the funeral: a soft, low phrase, notes and pale lights rising, the city sings with him
function poolSing() {
  const P = pool;
  if (P.singCool > 0) return;
  P.singCool = 16;
  P.singT = 30;
  P.hum = 70;
  P.sung++;
  playMournChime();
  poolScore(POOL_PTS_SING);
  dragon.wingState = 1;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.3, sp = 0.8 + Math.random() * 0.9;
    P.notes.push({ x: dragon.x + 16, y: dragon.y - 26, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 110,
                   glyph: ['♪', '♫', '♩'][i % 3], color: ['#e8ddff', '#bfe6ff', '#d8b8ff'][i % 3] });
  }
}
// a slow falling phrase in A minor pentatonic, softer and lower than the festival chime
const MOURN_SCALE = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
function playMournChime() {
  if (sound.muted) return;
  sound.init();
  const c = sound.ctx;
  if (!c) return;
  const top = 3 + Math.floor(Math.random() * 4), now = c.currentTime;
  [0, 1, 2].forEach(i => {
    const f = MOURN_SCALE[Math.max(0, top - i * (1 + (Math.random() < 0.4 ? 1 : 0)))];
    const t0 = now + i * 0.22;
    ['sine', 'triangle'].forEach((type, j) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f * (j ? 2 : 1), t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(j ? 0.025 : 0.1, t0 + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.3);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + 1.4);
    });
  });
}

function poolFinish() {
  poolCheckpoint = null;
  resetPool();
  startSurfaceScene(true);
}
