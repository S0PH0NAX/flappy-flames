// nave.js — Level 5's cathedral, a playable level. Three quarters of the way through level 5 a second spire
// with a stained-glass window comes by (cathedral.js, CATH5_AT). Flying into the window drops Cyndraxx into a
// long golden nave that scrolls like a normal level. Marble angels stand on pedestals along the floor; as he
// comes near they wake (glowing, weeping eyes), fly after him and swing their swords. A sword costs a heart
// (the gold shield blocks it); his fire cracks the stone, and enough of it shatters an angel. The floor and the
// top of the screen cost a heart as in the open sky. After NAVE_LEN seconds the light swells and he is back
// over level 5 (levelTimerSeconds waits while he is inside). Drawing: render-nave.js.
// Classic script: shares global scope with the other src/js files.

const NAVE_LEN = 75;                 // seconds inside
const NAVE_TITLE = ['THE CATHEDRAL AWAKENS', 'The angels are watching...'];
const NAVE_ANGEL_H = 140;            // figure height (feet to halo)
const NAVE_PEDESTAL_H = 30;
const NAVE_ANGEL_HP = 100;
const NAVE_PTS_ANGEL = 50;
const NAVE_PTS_ESCAPE = 500;
const NAVE_WAKE_FRAMES = 50;
const NAVE_STRIKE_RANGE = 190;       // an angel winds up when he is this close
const NAVE_WINDUP = 40, NAVE_SWING = 12, NAVE_RECOVER = 110;   // the wind-up (sword raised, a glint at the tip) is the warning
const NAVE_SWORD_LEN = 0.62;         // x figure height
const NAVE_SWORD_REST = -1.15, NAVE_SWORD_UP = -2.75, NAVE_SWORD_DOWN = 1.05;   // sword angles (facing right)
const NAVE_RUSH_WIND = 52;          // frames it draws back before a rush (eyes flaring, sword pointed at him: the warning)
const NAVE_RUSH_LOCK = 24;          // ...of which the last ones, aim locked, a line of light showing the path
const NAVE_RUSH_BACK = 230;         // how far off it draws back
const NAVE_RUSH_SPEED = 7.5;        // px per frame in the charge
const NAVE_RUSH_FRAMES = 60;
const NAVE_ANGEL_GAP = [560, 280];   // world px between pedestals at the start: base + random (closer later)
// banners on every pillar: his fire sets them alight, the fire climbs the pillar; burn enough and it all goes up
const NAVE_BANNER_IGNITE = 16;       // flame-frames of fire on a banner to set it alight
const NAVE_BANNER_BURN = 100;        // frames for the cloth to burn away
const NAVE_PILLAR_CLIMB = 170;       // frames for the fire to climb the pillar to the vault
const NAVE_BURN_DOWN = 12;           // banners burned: the cathedral burns down
const NAVE_PTS_BANNER = 30, NAVE_PTS_BURNDOWN = 1000;
const NAVE_BANNER_WORDS = ['PURITY', 'SUBSERVIENCE', 'OBEDIENCE', 'PENITENCE', 'SACRIFICE', 'HUMILITY', 'SILENCE', 'DEVOTION', 'KNEEL', 'ATONE', 'SUBMIT', 'REPENT'];
const NAVE_EXIT_WALL_AT = [520, 720];   // px ahead the end wall appears (normal, burning down)
const NAVE_OUT_FRAMES = 270;         // the shot from outside as he bursts out
const NAVE_BURN_LINE = 'Purity, they preached. Nothing is more pure than fire. Let their cathedral burn.';
const NAVE_CINDER_FRAMES = 70;       // an angel that charged into a burning banner burning away to ash
const NAVE_EXIT_LINE = 'Those were no angels of mercy. Something in that cathedral wants me dead.';

let nave = null;
let naveDone = false;        // he has been through the nave (naveReturnToLevel()); if not, Sarai takes him back after the reunion
let naveReturnTrip = false;  // that return visit (reunion.js): Sarai rides, it always burns, and it ends in the throne room cutscene

// the nave is on screen (playing, paused or game over in it)
function naveView() { return !!nave && (state === 'PLAYING' || state === 'PAUSED' || state === 'GAMEOVER'); }
function resetNave() { nave = null; }
function naveFloorY() { return height - groundHeight; }
function naveRamp() { return Math.min(1, nave.time / NAVE_LEN); }
function naveMaxAwake() { return 2; }   // never more than two awake at once

// fromWindow: he flew through the spire's window (level 5's world waits behind, untouched).
// Otherwise (debug key, restart after a game over) level 5 is set up from scratch around it.
// Checkpoints: at each of NAVE_CHECKPOINTS (seconds into the nave) it is saved (naveCheckpoint): the time, the
// banners burned, whether it is ablaze, the angels destroyed. RESTART after a game over (startNaveLevel(false,
// false, true)) picks it up there; any other start clears it.
const NAVE_CHECKPOINTS = [25, 50];
let naveCheckpoint = null;
function naveCheckCheckpoint() {
  const N = nave;
  const c = NAVE_CHECKPOINTS.filter(t => N.time >= t).pop();
  if (c === undefined || (naveCheckpoint && naveCheckpoint.time >= c)) return;
  naveCheckpoint = { time: c, burned: N.burned, inferno: N.inferno > 0, kills: N.kills };
  floatingTexts.push({ x: Math.max(10, width / 2 - 70), y: height * 0.22, text: 'CHECKPOINT', color: '#f1c40f', alpha: 1.0, vy: -0.5 });
  sound.magicShimmer(0.6, 0.2);
}

function startNaveLevel(fromWindow, intro, resume) {
  if (!resume) naveCheckpoint = null;
  if (!fromWindow) {
    obstacles = []; battlements = []; archers = []; arrows = []; knights = []; khaleesis = [];
    trebuchets = []; trebuchetBoulders = []; collectableHearts = []; groundFlames = [];
    blackDebris = [];
    clearLevelExtras();
    if (bossState) bossState.active = false;
    khaleesiMounted = false;
    currentLevel = 5;
    levelTimerSeconds = CATH5_AT + 2;
    cathedralSpawned = true;         // the spire doesn't come round again
    dragon.x = dragon.baseX; dragon.y = height * 0.3;
  } else if (cathedral) {
    cathedral.broken = true;
    sound.glassShatter();
  }
  flames = []; floatingTexts = [];
  particles = particles.filter(p => !p.isSmoke);
  khaleesiBannerTimer = 0;
  isHoldingAction = false;
  holdTimer = 0;
  invulnerableTimer = 60;
  dragon.vx = 0; dragon.targetX = dragon.baseX;
  dragon.velocity = 1.5;
  dragon.wingState = 1;
  nave = { scroll: 0, t: 0, time: 0, title: 260, angels: [], pedestals: [], nextAngel: width + 160,
    ending: 0, kills: 0, distAcc: 0, chunks: [], holes: [], shake: 0, fromWindow: !!fromWindow,
    banners: {}, burned: 0, inferno: 0, burnedDown: false, exitWall: null, outside: null };
  if (intro) startNaveIntro();
  if (resume && naveCheckpoint) {                      // back where the last checkpoint left it
    const cp = naveCheckpoint;
    nave.time = cp.time; nave.burned = cp.burned; nave.kills = cp.kills;
    if (cp.inferno) nave.inferno = 1;
    nave.title = 0;
    floatingTexts.push({ x: Math.max(10, width / 2 - 70), y: height * 0.22, text: 'CHECKPOINT', color: '#f1c40f', alpha: 1.0, vy: -0.5 });
  }
  // the window's glass bursts in with him
  const glass = ['#e74c3c', '#2e86de', '#f1c40f', '#27ae60', '#9b59b6', '#ffffff'];
  for (let i = 0; i < 40; i++) {
    particles.push({ x: dragon.x + (Math.random() - 0.3) * 50, y: dragon.y + (Math.random() - 0.5) * 70,
      vx: 1 + Math.random() * 5, vy: (Math.random() - 0.6) * 5, size: 2 + Math.random() * 4,
      life: 35 + Math.random() * 30, color: glass[i % glass.length] });
  }
  state = 'PLAYING';
  updateLevelBadgeUI();
  updateHeartsDisplay();
}

// ---- the cutscene as he crashes in: Clement the Simple waits in the nave, curses him and wakes the angels ----
const NAVE_CLEM_LINES = {
  c1: 'You again, beast of fire! You burn my faithful in their towers, and now you crash into the house of the holy and defile my sacred cathedral.',
  flock: 'And your witch crept into my house by night and stole my flock from me. Every family I was keeping for the Angel, gone.',   // the vigil (rescue.js)
  flockSome: 'And your witch crept into my house by night and stole from my flock. Families I was keeping for the Angel, gone.',
  flockNone: 'And your witch crept into my house by night, a thief among my faithful. But my flock stayed with me. They belong to the Angel now.',
  c2: 'Cursed be your wings. Cursed be your fire. Cursed be the witch who rides you. You will not leave this holy place alive.',
  c3: 'You who dwell within me, I call on you now. Awaken! Breathe your life into the stone and let my angels rise!',
  c4: 'I welcome your power. Change me. Change me Oh Angel that Weeps.',
  // with Queen Seluna's dark mirror (seluMirror, pool.js): the mirror forces the change
  m1: 'A gift from Queen Seluna, Clement. Look into it and tell me what you see.',
  m2: 'Nothing. It is just a mirror. I see only my face.',
  m3: 'Oh Angel that Weeps. I see your holy visage in this mirror. Come forth. Change me.',
  m4: 'Yes... I feel you in me. Wake, my angels! Rise, and tear this beast out of the air!',
  m5: 'The mirror tore itself out of his hands and came back to me. I will keep it close. Seluna said it shows what hides.'
};
// storybook pictures, shown as steps { act: 'story', pic } (drawNaveScene() in render-nave.js)
const NAVE_STORY = {
  prays: { src: 'assets/images/clement_prays.jpg', cap: 'Clement the Simple prayed among his stone angels, and something inside him listened.' },
  changed: { src: 'assets/images/clement_changed.jpg', cap: 'The thing inside Clement answered his call, and tore its way out into the light.' }
};
const NAVE_STORY_FRAMES = 540;       // 9 s each (a tap moves on)
Object.keys(NAVE_STORY).forEach(k => { const im = new Image(); im.src = NAVE_STORY[k].src; NAVE_STORY[k].img = im; });
const NAVE_CLEM_SCALE = 1.35;        // Clement drawn a little larger than in the level 2 cathedral
function naveIntroSteps() {
  const flock = vigilSaved >= 3 ? NAVE_CLEM_LINES.flock : vigilSaved ? NAVE_CLEM_LINES.flockSome : NAVE_CLEM_LINES.flockNone;
  if (seluMirror) return [
    { act: 'enter', frames: 95 },
    { act: 'story', pic: 'prays', frames: NAVE_STORY_FRAMES },
    { say: 'CLEM', text: NAVE_CLEM_LINES.c1 },
    { say: 'CLEM', text: flock },
    { say: 'CLEM', text: NAVE_CLEM_LINES.c2 },
    { say: 'CYN', text: NAVE_CLEM_LINES.m1 },
    { act: 'give', frames: 130 },                     // the mirror floats from him to Clement and fills the view
    { say: 'CLEM', text: NAVE_CLEM_LINES.m2 },
    { act: 'gaze', frames: 200 },                     // the tentacles grow out of his face in the glass
    { say: 'CLEM', text: NAVE_CLEM_LINES.m3 },
    { act: 'burst', frames: 210 },
    { act: 'story', pic: 'changed', frames: NAVE_STORY_FRAMES },
    { say: 'CLEM', text: NAVE_CLEM_LINES.m4, writhe: true },
    { act: 'teleport', frames: 120 },
    { say: 'THINK', text: NAVE_CLEM_LINES.m5 },
    { act: 'awaken', frames: 60 }
  ];
  return [
    { act: 'enter', frames: 95 },
    { act: 'story', pic: 'prays', frames: NAVE_STORY_FRAMES },
    { say: 'CLEM', text: NAVE_CLEM_LINES.c1 },
    { say: 'CLEM', text: flock },
    { say: 'CLEM', text: NAVE_CLEM_LINES.c2 },
    { say: 'CLEM', text: NAVE_CLEM_LINES.c3 },
    { act: 'burst', frames: 210 },
    { act: 'story', pic: 'changed', frames: NAVE_STORY_FRAMES },
    { say: 'CLEM', text: NAVE_CLEM_LINES.c4, writhe: true },
    { act: 'teleport', frames: 120 },
    { act: 'awaken', frames: 60 }
  ];
}
// where the mirror is held up close (the close-up while Clement looks into it)
function naveMirrorView() {
  const h = Math.min(height * 0.42, 280, width * 0.9);
  return { x: width / 2, y: Math.max(height * 0.56, 170 + h * 0.55), h: h };
}
function naveIntroBusy() { return !!nave && !!nave.intro && state === 'PLAYING'; }
function naveIntroStep() { return nave.intro.steps[nave.intro.i]; }
function naveClemSpot() { return { x: Math.min(width * 0.64, width - 90), y: naveFloorY() - 4 }; }
function startNaveIntro() {
  const N = nave;
  N.title = 0;
  N.intro = { steps: naveIntroSteps(), i: 0, t: 0, typed: 0, clock: 0, buttons: null,
    clem: 0, tent: 0, scream: 0, vanish: 0, gone: false, eyes: 0, blood: [], mg: 0, reflect: 0, mcrack: 0, mback: 0 };
  // the first statue already stands in view behind him
  const wx = Math.min(width * 0.86, width - 50);
  N.angels.push(naveMakeAngel(wx));
  N.nextAngel = wx + NAVE_ANGEL_GAP[0];
}
function naveIntroNext() {
  const I = nave.intro;
  I.i++; I.t = 0; I.typed = 0; I.buttons = null;
  const s = naveIntroStep();
  if (!s) { naveIntroEnd(); return; }
  if (s.act === 'burst') {
    sound.clementScream();
    nave.shake = 12;
    if (I.mg > 0) { sound.magicShimmer(1.2, 0.35); I.mback = 0.001; }   // the change tears the mirror out of his hands, back to Cyndraxx
    const c = naveClemSpot(), hy = c.y - 19 * 3.3 * NAVE_CLEM_SCALE;
    for (let i = 0; i < 26; i++) particles.push({ x: c.x + (Math.random() - 0.5) * 14, y: hy, vx: (Math.random() - 0.5) * 6, vy: -2 - Math.random() * 5, size: 2 + Math.random() * 3, life: 30 + Math.random() * 30, color: i % 3 ? '#8a0f1a' : '#c2182b' });
  } else if (s.act === 'give') {
    sound.magicShimmer(1.1, 0.4);
  } else if (s.act === 'gaze') {
    sound.heartbeat(0.7);
  } else if (s.act === 'teleport') {
    sound.teleportWhoosh();
    sound.magicShimmer(1.8);
  } else if (s.act === 'awaken') {
    sound.stoneGrind();
    sound.angelCry();
  }
}
function naveIntroEnd() {
  const N = nave;
  N.intro = null;
  N.title = 260;
  invulnerableTimer = 90;
  dragon.velocity = 0;
}
function naveIntroTap() {
  const I = nave.intro, s = naveIntroStep();
  if (!s) return;
  if (s.say) {
    if (I.typed < s.text.length) I.typed = s.text.length;
    else naveIntroNext();
  } else if ((s.act === 'give' || s.act === 'gaze') && I.t > 40) {
    if (s.act === 'give') I.mg = 1; else I.reflect = 1;
    naveIntroNext();
  } else if ((s.act === 'enter' || s.act === 'story') && I.t > 30) naveIntroNext();   // the scream, the change and the spell play out
}
function updateNaveIntro() {
  const N = nave, I = N.intro, s = naveIntroStep();
  I.t++; I.clock++;
  if (N.shake > 0) N.shake *= 0.88;
  // he hangs in the air, beating his wings, while Clement speaks
  const ty = height * 0.4 + Math.sin(I.clock * 0.05) * 8;
  dragon.y += (ty - dragon.y) * 0.06;
  dragon.velocity = 0; dragon.vx = 0;
  dragon.x += (dragon.baseX - dragon.x) * 0.08;
  if (I.clock % 26 === 0 && s.act !== 'story') { dragon.wingState = 1; sound.flap(); }
  isHoldingAction = false;
  flames = [];
  if (s.say) I.typed = Math.min(s.text.length, I.typed + 0.9);
  if (s.act === 'enter') {
    if (I.t === 35) sound.magicShimmer(1.2);
    if (I.t > 35) I.clem = Math.min(1, I.clem + 1 / 40);
  }
  if (s.act === 'give') I.mg = Math.min(1, I.t / 110);
  if (s.act === 'gaze') { I.reflect = Math.min(1, I.t / 170); if (I.t === 60 || I.t === 130) sound.heartbeat(0.8); if (I.t === 110) sound.clementScream(0.35); }
  if (I.mback > 0) { I.mback = Math.min(1, I.mback + 1 / 70); if (I.mback >= 1) I.mg = 0; }
  if (s.act === 'burst' || I.tent > 0) {
    I.tent = Math.min(1, I.tent + (s.act === 'burst' ? 1 / 26 : 0));
    I.scream = s.act === 'burst' ? Math.max(0, 1 - I.t / s.frames) : 0;
    if (s.act === 'burst' && I.t % 40 === 0 && I.t < 170) { sound.clementScream(0.7); N.shake = 7; }
    if (s.act === 'burst' && I.t < 120 && Math.random() < 0.35) {          // blood running from where they tore out
      const c = naveClemSpot(), hy = c.y - 20 * 3.3 * NAVE_CLEM_SCALE;
      particles.push({ x: c.x + (Math.random() - 0.5) * 16, y: hy, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 3, size: 1.5 + Math.random() * 2.5, life: 25 + Math.random() * 25, color: '#9b1020' });
    }
  }
  if (s.act === 'teleport') {
    I.vanish = Math.min(1, I.t / 90);
    if (I.t === 90) { I.gone = true; sound.glassShatter(); N.shake = 8;
      const c = naveClemSpot();
      for (let i = 0; i < 40; i++) particles.push({ x: c.x, y: c.y - 50, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.5) * 9, size: 2 + Math.random() * 3, life: 30 + Math.random() * 30, color: 'hsl(' + Math.floor(Math.random() * 360) + ',95%,78%)' });
    }
    I.eyes = Math.min(1, I.eyes + 1 / 120);
  }
  if (s.act === 'awaken') I.eyes = 1;
  if (s.frames && I.t >= s.frames) naveIntroNext();
  // the statues hold still on their pedestals
  N.angels.forEach(a => { a.x = a.wx - N.scroll; });
}

function naveMakeAngel(wx) {
  const gY = naveFloorY();
  const seed = Math.floor(wx);
  const a = { wx: wx, x: wx - nave.scroll, y: gY - NAVE_PEDESTAL_H - NAVE_ANGEL_H * 0.5, state: 'statue', t: 0,
    hp: NAVE_ANGEL_HP, vx: 0, vy: 0, face: -1, side: 1, sword: -Math.PI / 2, prevSword: -Math.PI / 2,
    cool: 0, attacks: hash2(seed, 5) < 0.5 ? 0 : 1, trail: null, seed: seed, hitFlash: 0, burn: 0, struck: false, flap: hash2(seed, 3) * 6, wake: 0, shake: 0 };
  nave.pedestals.push({ wx: wx, seed: seed });
  return a;
}

// the sword: shoulder, hand and tip on screen for an angel's current pose
function naveSwordPts(a) {
  const h = NAVE_ANGEL_H;
  const sh = { x: a.x + a.face * h * 0.08, y: a.y - h * 0.2 };
  const dx = Math.cos(a.sword) * a.face, dy = Math.sin(a.sword);
  const hand = { x: sh.x + dx * h * 0.27, y: sh.y + dy * h * 0.27 };
  const tip = { x: hand.x + dx * h * NAVE_SWORD_LEN, y: hand.y + dy * h * NAVE_SWORD_LEN };
  return { sh: sh, hand: hand, tip: tip };
}

function naveSegDist(px, py, a, b) {
  const vx = b.x - a.x, vy = b.y - a.y;
  const u = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / (vx * vx + vy * vy || 1)));
  return Math.hypot(px - (a.x + vx * u), py - (a.y + vy * u));
}

// a sword or a rushing angel reaches him: a heart, unless the gold shield takes it
function naveHitDragon(a, px, py) {
  if (dragonShielded()) {
    shieldDeflect(px, py);
    a.vx = -a.face * 5; a.vy = -2;
    return;
  }
  if (invulnerableTimer > 0) return;
  triggerHit();
  dragon.vx += a.face * 4;
  dragon.velocity += py > dragon.y ? -3 : 3;
  nave.angels.forEach(b => {                // they all give him a moment to recover
    if (b !== a && (b.state === 'windup' || b.state === 'rushWind' || b.state === 'approach')) { b.state = 'recover'; b.t = 0; b.shake = 0; }
    b.cool = Math.max(b.cool, 90);
  });
  for (let i = 0; i < 10; i++) particles.push({ x: dragon.x, y: dragon.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 2 + Math.random() * 3, life: 20 + Math.random() * 15, color: i % 2 ? '#ffffff' : '#c0182c' });
}

// which side of him a flying angel keeps to: behind him only if there is room on screen
function naveSideFor(a) { return a.x > dragon.x || dragon.x < 170 ? 1 : -1; }

// how far off they keep between attacks (and where they charge from)
function naveFarR() { return Math.min(width * 0.5, 340); }

function naveAwakeCount() {
  return nave.angels.filter(a => a.state !== 'statue').length;
}

function naveWake(a) {
  a.state = 'wake'; a.t = 0;
  sound.stoneGrind();
  for (let i = 0; i < 14; i++) {
    particles.push({ x: a.x + (Math.random() - 0.5) * 34, y: a.y + (Math.random() - 0.2) * NAVE_ANGEL_H * 0.6,
      vx: (Math.random() - 0.5) * 1.5, vy: Math.random() * 1.5, size: 2 + Math.random() * 3, life: 30 + Math.random() * 20,
      color: Math.random() < 0.5 ? '#cfc6b4' : '#8f8676' });
  }
}

// A rush that misses carries the angel on into the far wall: it smashes a great hole through the stone
// (into the night outside) and breaks itself apart.
function naveCrash(a) {
  const N = nave, h = NAVE_ANGEL_H;
  a.dead = true;
  sound.angelShatter();
  sound.collapseBoom();
  N.shake = 16;
  N.kills++; awCount('angels');
  const r = addScore(NAVE_PTS_ANGEL);
  floatingTexts.push({ x: Math.max(10, Math.min(width - 290, a.x - 70)), y: Math.max(90, a.y - 60), text: 'IT DASHED ITSELF APART +' + r.totalPts, color: '#e8f4ff', alpha: 1.0, vy: -1.2 });
  const gY = naveFloorY();
  const hy = Math.max(h * 0.75, Math.min(gY - h * 0.75, a.y));
  const hx = Math.max(h * 0.8, Math.min(width - h * 0.8, a.x));
  N.holes.push({ bx: hx + N.scroll * 0.55, y: hy, r: h * (0.72 + Math.random() * 0.22), seed: Math.random() * 1000, age: 0 });
  const marble = ['#e8e1d2', '#cfc6b4', '#a89f8d', '#f6f2e8', '#7d7465'];
  const stone = ['#4a3a30', '#6a5444', '#3a2d26', '#806a55'];
  for (let i = 0; i < 16; i++) {   // big pieces of the angel: wings, limbs, the head, flung back off the wall
    N.chunks.push({ x: a.x + (Math.random() - 0.5) * h * 0.4, y: a.y + (Math.random() - 0.5) * h * 0.7,
      vx: -a.vx * (0.15 + Math.random() * 0.35) + (Math.random() - 0.5) * 6, vy: -2 - Math.random() * 5,
      s: 12 + Math.random() * 14, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35, life: 110 + Math.random() * 50,
      color: marble[i % marble.length], big: true, seed: Math.random() * 100 });
  }
  for (let i = 0; i < 30; i++) {   // small marble chips and wall rubble
    N.chunks.push({ x: a.x + (Math.random() - 0.5) * h * 0.6, y: hy + (Math.random() - 0.5) * h * 0.8,
      vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.9) * 7, s: 3 + Math.random() * 7,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 80 + Math.random() * 40,
      color: i % 2 ? stone[i % stone.length] : marble[i % marble.length] });
  }
  for (let i = 0; i < 26; i++) {   // dust, and the light that was in its eyes escaping
    const dust = i < 18;
    particles.push({ x: a.x + (Math.random() - 0.5) * h * 0.5, y: hy + (Math.random() - 0.5) * h * 0.5,
      vx: (Math.random() - 0.5) * (dust ? 4 : 3), vy: (dust ? -0.5 : -1.5) - Math.random() * 1.5,
      size: dust ? 5 + Math.random() * 6 : 2 + Math.random() * 2, life: 30 + Math.random() * 25, color: dust ? '#9a8a78' : '#bfe8ff' });
  }
}

// Its first missed charge: it hits the wall hard enough to crack, knocks a dent in the stone and reels back.
function naveCrack(a) {
  const N = nave, h = NAVE_ANGEL_H;
  a.cracked = true;
  a.hp = Math.min(a.hp, NAVE_ANGEL_HP * 0.45);   // the cracks show (render-nave.js draws cracks by damage)
  a.hitFlash = 8;
  a.state = 'recover'; a.t = 0; a.trail = null;
  a.vx = -a.aim.x * 3.5; a.vy = -a.aim.y * 3.5 - 1;
  sound.stoneGrind();
  sound.knightHit();
  N.shake = 9;
  const gY = naveFloorY();
  const hx = Math.max(h * 0.6, Math.min(width - h * 0.6, a.x)), hy = Math.max(h * 0.6, Math.min(gY - h * 0.6, a.y));
  N.holes.push({ bx: hx + N.scroll * 0.55, y: hy, r: h * 0.4, seed: Math.random() * 1000, age: 0 });
  floatingTexts.push({ x: Math.max(10, Math.min(width - 120, a.x - 40)), y: Math.max(90, a.y - 60), text: 'CRACKED!', color: '#e8f4ff', alpha: 1.0, vy: -1.2 });
  const cols = ['#e8e1d2', '#cfc6b4', '#a89f8d', '#4a3a30', '#6a5444'];
  for (let i = 0; i < 18; i++) {
    N.chunks.push({ x: a.x + (Math.random() - 0.5) * h * 0.4, y: a.y + (Math.random() - 0.5) * h * 0.5,
      vx: (Math.random() - 0.5) * 6, vy: -1 - Math.random() * 4, s: 3 + Math.random() * 6,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 70 + Math.random() * 30, color: cols[i % cols.length] });
  }
}

// ---- the banners ----
function naveBannerGeom(k) {
  const L = naveLayers();
  const top = height * 0.16 + 12, bot = height * 0.56;
  return { cx: k * L.FW + L.FW * 0.5 - nave.scroll, top: top, bot: bot, w: Math.max(58, L.pw * 2.1), pw: L.pw };
}
function naveBanner(k) {
  let b = nave.banners[k];
  if (!b) {
    const s = Math.abs(k * 7919 + 13);
    b = nave.banners[k] = { k: k, heat: 0, lit: false, burn: 0, climb: 0, done: false,
      word: NAVE_BANNER_WORDS[s % NAVE_BANNER_WORDS.length], sym: (s >> 3) % 6, pal: (s >> 1) % 4 };
  }
  return b;
}
function naveIgnite(b, g) {
  if (b.lit) return;
  b.lit = true;
  sound.whoosh();
  for (let i = 0; i < 10; i++) particles.push({ x: g.cx + (Math.random() - 0.5) * g.w, y: g.bot - Math.random() * 30, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random() * 2, size: 2 + Math.random() * 3, life: 25 + Math.random() * 20, color: i % 2 ? '#ffcf5a' : '#ff7a2a' });
}
function updateNaveBanners() {
  const N = nave, L = naveLayers();
  const k0 = Math.floor((N.scroll - L.FW) / L.FW), k1 = Math.floor((N.scroll + width + L.FW) / L.FW);
  for (let k = k0; k <= k1; k++) {
    const b = naveBanner(k), g = naveBannerGeom(k);
    if (!b.lit) {
      if (g.cx - g.w / 2 < 0 || g.cx + g.w / 2 > width) continue;   // it only catches once it is all on screen, so its word can be read
      const burnY = g.bot;
      flames.forEach(f => { if (Math.abs(f.x - g.cx) < g.w / 2 + 6 && f.y > g.top && f.y < burnY) b.heat++; });
      if (b.heat >= NAVE_BANNER_IGNITE) { b.byHim = true; naveIgnite(b, g); }
      else if (N.inferno) naveIgnite(b, g);   // the blaze spreads by itself
      continue;
    }
    b.burn = Math.min(1, b.burn + 1 / NAVE_BANNER_BURN);
    b.climb = Math.min(1, b.climb + 1 / NAVE_PILLAR_CLIMB);
    if (Math.random() < 0.25 && g.cx > -40 && g.cx < width + 40) {
      const fy = g.top - b.climb * g.top * Math.random();
      particles.push({ x: g.cx + (Math.random() - 0.5) * g.pw, y: fy, vx: (Math.random() - 0.5) * 1.5, vy: -0.8 - Math.random() * 1.5, size: 1.5 + Math.random() * 2, life: 25 + Math.random() * 25, color: Math.random() < 0.5 ? '#ffb347' : '#ff6a2a' });
    }
    if (b.burn >= 1 && !b.done) {
      b.done = true;
      if (N.inferno) continue;
      N.burned++;
      const r = addScore(NAVE_PTS_BANNER);
      floatingTexts.push({ x: Math.max(10, Math.min(width - 200, g.cx - 70)), y: g.top + 30, text: 'BANNER BURNED ' + N.burned + '/' + NAVE_BURN_DOWN + ' +' + r.totalPts, color: '#ffb347', alpha: 1.0, vy: -0.8 });
      if (N.burned >= NAVE_BURN_DOWN && !N.ending) naveSetAblaze();
    }
  }
  for (const k in N.banners) if (+k < k0 - 2) delete N.banners[k];
}

// Is this point in a banner that is burning right now (or the burning pillar above one)?
function naveBurningBannerAt(px, py) {
  const L = naveLayers();
  const k = Math.round((px + nave.scroll - L.FW * 0.5) / L.FW);
  const b = nave.banners[k];
  if (!b || !b.lit || !b.byHim) return false;   // only banners he set alight (not the spreading blaze)
  const g = naveBannerGeom(k), h = NAVE_ANGEL_H;
  if (Math.abs(px - g.cx) > g.w / 2 + h * 0.15) return false;
  const burnTop = g.top - b.climb * g.top;              // fire on the pillar above
  const clothBot = b.burn < 1 ? g.bot - b.burn * (g.bot - g.top) : g.top + 20;
  return py > burnTop - h * 0.2 && py < clothBot + h * 0.2;
}
function naveCinder(a) {
  a.state = 'cinder'; a.t = 0; a.trail = null;
  a.vx *= 0.3; a.vy *= 0.3;
  a.burn = 1;
  sound.whoosh();
  sound.angelShatter();
  nave.kills++; awCount('angels');
  const r = addScore(NAVE_PTS_ANGEL);
  floatingTexts.push({ x: Math.max(10, Math.min(width - 290, a.x - 80)), y: Math.max(90, a.y - 70), text: 'TURNED TO CINDERS +' + r.totalPts, color: '#ffb347', alpha: 1.0, vy: -1.2 });
}

// Enough banners burned: the whole nave catches. The level goes on (the angels don't care) until its end,
// when the cathedral burns down as he escapes.
function naveSetAblaze() {
  const N = nave;
  N.inferno = 1;
  const r = addScore(NAVE_PTS_BURNDOWN);
  floatingTexts.push({ x: Math.max(10, width / 2 - 140), y: height * 0.3, text: 'THE CATHEDRAL IS ABLAZE! +' + r.totalPts, color: '#ff9a3a', alpha: 1.0, vy: -0.6 });
  sound.collapseBoom();
  N.shake = 14;
}

// ---- the end: the angels fall still, he flies through the great window at the end of the nave ----
function naveStartEnding(burnedDown) {
  const N = nave;
  if (naveReturnTrip) burnedDown = true;     // on the return visit they burn it down together
  N.ending = 1;
  N.burnedDown = !!burnedDown;
  N.exitWall = { wx: N.scroll + width + NAVE_EXIT_WALL_AT[burnedDown ? 1 : 0] };
  if (burnedDown) {
    floatingTexts.push({ x: Math.max(10, width / 2 - 140), y: height * 0.3, text: 'THE CATHEDRAL BURNS DOWN!', color: '#ff9a3a', alpha: 1.0, vy: -0.6 });
    sound.collapseBoom();
    N.shake = 14;
  } else sound.magicShimmer(1.8);
  N.angels.forEach(a => { if (a.state !== 'statue' && a.state !== 'wake' && a.state !== 'cinder') { a.state = 'flee'; a.t = 0; } });
}
function naveExitGeom() {
  const N = nave;
  return { x: N.exitWall.wx - N.scroll, winW: Math.max(140, width * 0.3), winH: height * 0.42, winY: height * 0.2 };
}

function updateNave() {
  const N = nave;
  N.t++;
  if (N.outside) { updateNaveOutside(); return; }
  if (N.intro) { updateNaveIntro(); return; }
  if (naveReturnTrip && !N.saraiSaid && N.title < 120) { N.saraiSaid = true; showKhaleesiBanner('Burn it, Cyndraxx! Burn their banners and bring this place down!', 300); }   // she rides with him on the return visit
  if (N.shake > 0) N.shake *= 0.86;
  N.holes.forEach(o => o.age++);
  N.holes = N.holes.filter(o => o.bx - N.scroll * 0.55 > -o.r * 2);
  if (N.title > 0) N.title--;
  const speed = getLevelScrollSpeed();
  N.scroll += speed;
  groundFlames = [];
  if (!N.ending) {
    N.time += 1 / 60;
    updateLevelBadgeUI();
    naveCheckCheckpoint();
  }

  // flight (same as the main game)
  dragon.velocity += dragon.gravity;
  dragon.y += dragon.velocity;
  if (isHoldingAction) {
    holdTimer++;
    if (holdTimer > 4 && holdTimer < 45) {
      dragon.vx += BOOST_ACCEL;
      dragon.wingState = 0.8;
      sound.whoosh();
    }
  }
  dragon.x += dragon.vx;
  dragon.vx *= 0.90;
  const thirty = width * 0.30;
  if (dragon.x > dragon.baseX) {
    const back = boostPullBack(dragon.baseX);
    dragon.x = Math.max(dragon.baseX, dragon.x - back);
  }
  dragon.x = Math.max(dragon.size / 2, dragon.x);

  // the floor costs a heart; the vault above is just a ceiling
  const gY = naveFloorY();
  if (dragon.y - dragon.size / 2 <= 0) { dragon.y = dragon.size / 2 + 1; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y + dragon.size / 2 >= gY) {
    if (invulnerableTimer <= 0 && !khaleesiMounted && !N.ending) {
      triggerHit();
      if (lives > 0) { dragon.y = height * 0.4; dragon.velocity = 0; }
    } else {
      dragon.y = Math.max(dragon.size / 2 + 1, Math.min(gY - dragon.size / 2 - 1, dragon.y));
      if (dragon.velocity > 0 && dragon.y >= gY - dragon.size / 2 - 1) dragon.velocity = 0;
    }
  }

  // new pedestals, each with an angel, closer together as the level goes on
  while (!N.ending && N.nextAngel < N.scroll + width + 120) {
    N.angels.push(naveMakeAngel(N.nextAngel));
    const k = 1 - naveRamp() * 0.4;
    N.nextAngel += (NAVE_ANGEL_GAP[0] + hash2(Math.floor(N.nextAngel), 41) * NAVE_ANGEL_GAP[1]) * k;
  }
  N.pedestals = N.pedestals.filter(p => p.wx - N.scroll > -80);

  const h = NAVE_ANGEL_H, hr = Math.min(h, 170);   // hr: how far they keep and climb (their size would put them off screen)
  const maxSpd = 2.7 + naveRamp() * 1.1;
  let striking = N.angels.filter(a => a.state === 'approach' || a.state === 'windup' || a.state === 'swing' || a.state === 'rushWind' || a.state === 'rush').length;
  N.angels.forEach(a => {
    a.t++;
    a.flap += a.state === 'statue' ? 0 : 0.26;
    if (a.hitFlash > 0) a.hitFlash--;
    a.burn *= 0.96;
    if (a.state !== 'rushWind' && a.state !== 'wake') a.shake = 0;
    if (a.cool > 0) a.cool--;
    a.prevSword = a.sword;

    if (a.state === 'statue') {
      a.x = a.wx - N.scroll;
      if (!N.ending && a.x < width * 0.8 && a.x > dragon.x - 40 && naveAwakeCount() < naveMaxAwake()) naveWake(a);
    } else if (a.state === 'wake') {
      a.x = a.wx - N.scroll;
      a.wake = Math.min(1, a.t / NAVE_WAKE_FRAMES);
      a.shake = a.t < 30 ? 1.5 : 0;
      if (a.t > 28) {                         // it lifts off its pedestal, sword coming down to guard
        a.y -= 0.9;
        a.sword += (NAVE_SWORD_REST - a.sword) * 0.08;
      }
      if (a.t >= NAVE_WAKE_FRAMES) {
        a.state = 'chase'; a.t = 0; a.vx = -speed; a.vy = -1.5; a.cool = 40;
        a.side = naveSideFor(a);
      }
    } else {
      // flying: its screen position no longer follows the scrolling floor
      if (a.state === 'rush') a.face = a.vx < 0 ? -1 : 1;
      else a.face = dragon.x < a.x ? -1 : 1;
      const dist = Math.hypot(dragon.x - a.x, dragon.y - a.y);
      if (a.state === 'chase') {
        if (a.t % 90 === 0) a.side = naveSideFor(a);
        // half its attacks it climbs above him first and only comes at him from there
        if (a.high === undefined) a.high = Math.random() < 0.5;
        const canHigh = dragon.y > hr * 1.15;           // no room above him near the vault
        const ty = a.high && canHigh ? dragon.y - hr * 0.95 + Math.sin(a.t * 0.05 + a.seed) * 14 : dragon.y - 12 + Math.sin(a.t * 0.05 + a.seed) * 24;
        // between attacks it keeps its distance, far off to one side of him
        if (dragon.x + a.side * naveFarR() > width - 30 || dragon.x + a.side * naveFarR() < 30) a.side = -a.side;
        const tx = Math.max(40, Math.min(width - 40, dragon.x + a.side * naveFarR()));
        const ready = !a.high || !canHigh || a.y < dragon.y - h * 0.5;
        a.vx += Math.max(-0.28, Math.min(0.28, (tx - a.x) * 0.012));
        a.vy += Math.max(-0.28, Math.min(0.28, (ty - a.y) * 0.012));
        a.sword += (NAVE_SWORD_REST + Math.sin(a.t * 0.06) * 0.15 - a.sword) * 0.15;
        if (!N.ending && ready && a.cool <= 0 && striking < (N.time < 30 ? 1 : 2) && invulnerableTimer <= 0) {
          // its attacks take turns: a sword strike up close, then a rush from a distance
          if (a.attacks % 2 === 1) {
            a.state = 'rushWind'; a.t = 0; a.aim = null; striking++; a.attacks++;
            a.side = 1;                          // a rush always comes from ahead, where he can see it coming
            sound.angelCry();
          } else {
            a.state = 'approach'; a.t = 0; striking++; a.attacks++;   // it moves in to strike
          }
        }
      } else if (a.state === 'approach') {
        // it closes in fast from its distance, then raises its sword
        const ty = a.high && dragon.y > hr * 1.15 ? dragon.y - hr * 0.62 : dragon.y - 8;
        const tx = dragon.x + a.side * hr * 0.6;
        a.vx += Math.max(-0.7, Math.min(0.7, (tx - a.x) * 0.03));
        a.vy += Math.max(-0.7, Math.min(0.7, (ty - a.y) * 0.03));
        a.sword += (NAVE_SWORD_REST - a.sword) * 0.1;
        if (dist < NAVE_STRIKE_RANGE) { a.state = 'windup'; a.t = 0; sound.swordRing(); }
        else if (a.t > 150) { a.state = 'recover'; a.t = 0; }
      } else if (a.state === 'rushWind') {
        // it draws back with its sword pointed at him, eyes flaring; then it locks its aim (a line of light
        // shows the path), shakes, and charges along that line
        const lockAt = NAVE_RUSH_WIND - NAVE_RUSH_LOCK;
        if (a.t < lockAt) {
          const tx = Math.min(width - 30, dragon.x + a.side * Math.max(NAVE_RUSH_BACK, naveFarR()) * (a.high ? 0.8 : 1)), ty = a.high && dragon.y > hr * 1.15 ? dragon.y - hr * 1.2 : dragon.y;   // a high rush dives down at him
          a.vx += Math.max(-0.5, Math.min(0.5, (tx - a.x) * 0.02));
          a.vy += Math.max(-0.5, Math.min(0.5, (ty - a.y) * 0.02));
          a.vx *= 0.9; a.vy *= 0.9;
          const aim = Math.atan2(dragon.y - a.y, Math.abs(dragon.x - a.x));
          a.sword += (aim - a.sword) * 0.2;
        } else {
          if (!a.aim) {
            const d = Math.max(1, Math.hypot(dragon.x - a.x, dragon.y - a.y));
            a.aim = { x: (dragon.x - a.x) / d, y: (dragon.y - a.y) / d };
            sound.swordRing();
          }
          a.vx *= 0.75; a.vy *= 0.75;
          a.sword = Math.atan2(a.aim.y, Math.abs(a.aim.x));
          a.shake = 1.2;
        }
        if (a.t >= NAVE_RUSH_WIND) {
          a.vx = a.aim.x * NAVE_RUSH_SPEED; a.vy = a.aim.y * NAVE_RUSH_SPEED;
          a.state = 'rush'; a.t = 0; a.struck = false; a.shake = 0; a.trail = [];
          sound.swordSwing();
          sound.whoosh();
        }
      } else if (a.state === 'rush') {
        a.trail.push({ x: a.x, y: a.y });
        if (a.trail.length > 6) a.trail.shift();
        a.sword = Math.atan2(a.vy, Math.abs(a.vx));
        if (naveBurningBannerAt(a.x, a.y)) { naveCinder(a); return; }   // it charged into a burning banner
        if (!a.struck && !N.ending) {
          const P = naveSwordPts(a);
          if (Math.hypot(dragon.x - a.x, dragon.y - a.y) < dragon.size * 0.3 + h * 0.16 ||
              naveSegDist(dragon.x, dragon.y, P.hand, P.tip) < dragon.size * 0.38) {
            a.struck = true;
            naveHitDragon(a, P.tip.x, P.tip.y);
            a.vx *= -0.4; a.vy *= -0.4;          // it rebounds off him
          }
          // missed: once it is well past him (or hits the edge of the nave) it smashes into the wall
          const past = (a.x - dragon.x) * a.aim.x + (a.y - dragon.y) * a.aim.y;
          if (!a.struck && (past > h * 0.9 || a.t >= NAVE_RUSH_FRAMES || a.x < 20 || a.x > width - 20 ||
              a.y <= h * 0.6 || a.y >= gY - h * 0.52)) {
            if (a.cracked) { naveCrash(a); return; }
            naveCrack(a);                        // the first time it only cracks
          }
        }
        const off = a.x < -60 || a.x > width + 60;
        if (a.t >= NAVE_RUSH_FRAMES || off || a.struck) {
          a.state = 'recover'; a.t = 0; a.trail = null;
          if (off) a.side = naveSideFor(a);
        }
      } else if (a.state === 'windup') {
        // it climbs above him, sword raised, and only strikes once it is up there (from above, down through him)
        const ty = dragon.y - hr * 0.62, tx = dragon.x + a.side * hr * 0.55;
        a.vx *= 0.9; a.vy *= 0.9;
        a.vx += Math.max(-0.16, Math.min(0.16, (tx - a.x) * 0.006));
        a.vy += Math.max(-0.22, Math.min(0.22, (ty - a.y) * 0.01));
        const u = Math.min(1, a.t / (NAVE_WINDUP * 0.7));
        a.sword = NAVE_SWORD_REST + (NAVE_SWORD_UP - NAVE_SWORD_REST) * (1 - Math.pow(1 - u, 2));
        const above = a.y < dragon.y - hr * 0.38;
        if (a.t >= NAVE_WINDUP && above) {
          a.state = 'swing'; a.t = 0; a.struck = false;
          const d = Math.max(1, dist);
          a.vx = (dragon.x - a.x) / d * 3.8; a.vy = (dragon.y - a.y) / d * 3.8;   // it dives at him
          sound.swordSwing();
        } else if (a.t >= NAVE_WINDUP * 2.5) {   // couldn't get above him: give up and back off
          a.state = 'recover'; a.t = 0;
        }
      } else if (a.state === 'swing') {
        const u = Math.min(1, a.t / NAVE_SWING);
        a.sword = NAVE_SWORD_UP + (NAVE_SWORD_DOWN - NAVE_SWORD_UP) * (u * u * (3 - 2 * u));
        a.vx *= 0.9; a.vy *= 0.9;
        // the blade
        const P = naveSwordPts(a);
        if (!a.struck && !N.ending) {
          const hitR = dragon.size * 0.38;
          if (naveSegDist(dragon.x, dragon.y, P.hand, P.tip) < hitR) {
            a.struck = true;
            naveHitDragon(a, (P.hand.x + P.tip.x) / 2, (P.hand.y + P.tip.y) / 2);
          }
        }
        if (a.t >= NAVE_SWING) { a.state = 'recover'; a.t = 0; }
      } else if (a.state === 'recover') {
        // after every attack it pulls right back: far off to one side of him and up, before it comes again
        const R = Math.min(width * 0.55, 380);
        let side = a.x >= dragon.x ? 1 : -1;
        if (dragon.x + side * R > width - 30 || dragon.x + side * R < 30) side = -side;
        const tx = Math.max(40, Math.min(width - 40, dragon.x + side * R));
        const ty = Math.max(h * 0.6, Math.min(gY - h * 0.6, dragon.y - 120));
        a.vx *= 0.92; a.vy *= 0.92;
        a.vx += Math.max(-0.6, Math.min(0.6, (tx - a.x) * 0.02));
        a.vy += Math.max(-0.5, Math.min(0.5, (ty - a.y) * 0.02));
        a.sword += (NAVE_SWORD_REST - a.sword) * 0.08;
        if (a.t >= NAVE_RECOVER) { a.high = Math.random() < 0.5; a.state = 'chase'; a.t = 0; a.cool = 90 + hash2(a.seed, N.t) * 60; a.side = naveSideFor(a); }
      } else if (a.state === 'cinder') {      // burning to cinders: it slows, blackens and crumbles into ash
        a.vx *= 0.9; a.vy = a.vy * 0.9 + 0.05;
        const u = a.t / NAVE_CINDER_FRAMES;
        for (let i = 0; i < 3; i++) particles.push({ x: a.x + (Math.random() - 0.5) * h * 0.4, y: a.y + (Math.random() - 0.5) * h * 0.7,
          vx: (Math.random() - 0.5) * 1.5, vy: -0.6 - Math.random() * 1.8, size: 1.5 + Math.random() * 3, life: 30 + Math.random() * 30,
          color: Math.random() < 0.35 + u * 0.3 ? '#3a3330' : (Math.random() < 0.5 ? '#ffb347' : '#ff5a1a') });
        if (a.t >= NAVE_CINDER_FRAMES) {
          a.dead = true;
          for (let i = 0; i < 30; i++) particles.push({ x: a.x + (Math.random() - 0.5) * h * 0.4, y: a.y + (Math.random() - 0.5) * h * 0.8,
            vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, size: 2 + Math.random() * 3, life: 40 + Math.random() * 30, color: i % 3 ? '#4a4440' : '#ff8a3a' });
        }
      } else if (a.state === 'flee') {                 // the light at the end: they fall back into stone
        a.vy += 0.35; a.vx *= 0.97;
        if (a.y > gY + 60) a.dead = true;
      }
      // keep apart from each other, cap the speed, stay on screen-ish
      N.angels.forEach(b => {
        if (b === a || a.state === 'rush' || b.state === 'statue' || b.state === 'wake') return;
        const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < hr * 0.9) { a.vx += dx / d * 0.25; a.vy += dy / d * 0.25; }
      });
      const sp = Math.hypot(a.vx, a.vy), cap = a.state === 'swing' ? 8 : (a.state === 'rush' ? NAVE_RUSH_SPEED : (a.state === 'flee' ? 20 : (a.state === 'recover' ? 5 : (a.state === 'approach' ? 6 : maxSpd))));
      if (sp > cap) { a.vx *= cap / sp; a.vy *= cap / sp; }
      a.x += a.vx; a.y += a.vy;
      if (a.state !== 'flee') {
        a.y = Math.max(h * 0.55, Math.min(gY - h * 0.5, a.y));
        if (a.state !== 'rush') a.x = Math.max(-h * 0.2, Math.min(width + h * 0.2, a.x));
      }
    }

    // his fire: the angels are fireproof, but it wakes a statue
    if (a.state !== 'flee' && a.state !== 'cinder') {
      let hits = 0;
      flames.forEach(f => {
        const dx = (f.x - a.x) / (h * 0.3), dy = (f.y - a.y) / (h * 0.55);
        if (dx * dx + dy * dy < 1) hits++;
      });
      if (hits) {             // fireproof: his fire only glances off the marble (and wakes a statue)
        if (a.state === 'statue' && naveAwakeCount() < naveMaxAwake()) naveWake(a);
        if (Math.random() < 0.3) particles.push({ x: a.x + (Math.random() - 0.5) * 20, y: a.y + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random(), size: 2 + Math.random() * 2, life: 18, color: Math.random() < 0.5 ? '#ffcf5a' : '#cfc6b4' });
      }
    }
  });
  N.angels = N.angels.filter(a => !a.dead && !(a.state === 'statue' && a.x < -NAVE_ANGEL_H * 0.6));

  updateNaveBanners();
  if (N.inferno) N.inferno++;
  if (N.inferno && N.t % 9 === 0) {   // burning beams and stone falling from the vault
    N.chunks.push({ x: Math.random() * width, y: -10, vx: (Math.random() - 0.5) * 2 - speed * 0.3, vy: 1 + Math.random() * 2, s: 8 + Math.random() * 16,
      rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2, life: 120, color: Math.random() < 0.5 ? '#3a2a20' : '#5a4232', big: true, seed: Math.random() * 100, fire: true });
  }

  // marble chunks fall, bounce once on the floor and scroll away with it
  N.chunks.forEach(c => {
    c.vy += 0.3; c.x += c.vx; c.y += c.vy; c.rot += c.vr; c.life--;
    if (c.y > gY - c.s / 2) { c.y = gY - c.s / 2; c.vy *= -0.3; c.vx = -speed + (c.vx + speed) * 0.5; c.vr *= 0.5; }
  });
  N.chunks = N.chunks.filter(c => c.life > 0 && c.x > -20);

  // a point for every stretch of nave survived
  N.distAcc += speed;
  if (N.distAcc >= 240) { N.distAcc -= 240; addScore(1); }

  // the end: light floods the nave, the angels fall still, and he is out over level 5 again
  if (!N.ending && N.time >= NAVE_LEN) naveStartEnding(N.inferno > 0);
  if (N.ending) {
    N.ending++;
    const E = naveExitGeom();
    if (E.x < width + 60) {              // the end wall in sight: he flies for its window
      const wy = E.winY + E.winH * 0.6;
      dragon.velocity = 0;
      dragon.y += (wy - dragon.y) * 0.07;
      dragon.x += 1.5;
      if (E.x <= dragon.x + dragon.size * 0.4) naveBreakOut();
    }
  }
}

// He smashes through the window: the shot cuts outside, where he bursts out of the cathedral's side.
function naveBreakOut() {
  const N = nave;
  sound.glassShatter();
  N.outside = { t: 0, burned: N.burnedDown };
  N.angels = []; N.chunks = [];
  particles = [];
  flames = [];
  isHoldingAction = false;
}
function naveOutsideLayout() {
  const s = Math.min(width / 790, height / 560);   // the whole building in view
  const gY = height - groundHeight;
  const x0 = (width - 770 * s) / 2 + 180 * s;
  const L = 560 * s, bay = L / 5;
  const win = { x: x0 + bay * 2.5, y: gY - 160 * s + 28 * s + 52 * s };   // the middle window, 3rd bay
  return { s: s, gY: gY, x0: x0, win: win };
}
function updateNaveOutside() {
  const N = nave, O = N.outside;
  O.t++;
  const Lo = naveOutsideLayout();
  if (O.t === 1) {
    const glass = ['#e74c3c', '#2e86de', '#f1c40f', '#27ae60', '#9b59b6', '#ffffff'];
    for (let i = 0; i < 60; i++) particles.push({ x: Lo.win.x + (Math.random() - 0.5) * 30 * Lo.s, y: Lo.win.y + (Math.random() - 0.5) * 80 * Lo.s,
      vx: 1 + Math.random() * 6, vy: (Math.random() - 0.7) * 5, size: 2 + Math.random() * 4, life: 40 + Math.random() * 40, color: glass[i % glass.length] });
    sound.glassShatter();
  }
  const u = O.t;
  dragon.x = Lo.win.x + u * 2.2 + u * u * 0.003;
  dragon.y = Lo.win.y - Math.sin(Math.min(1, u / 160) * Math.PI * 0.5) * height * 0.18 + Math.sin(u * 0.1) * 4;
  if (u % 18 === 0) { dragon.wingState = 1; if (u < 200) sound.flap && sound.flap(); }
  if (O.burned) {
    if (u === 150) { sound.collapseBoom(); N.shake = 16; }
    if (N.shake > 0) N.shake *= 0.9;
  }
  if (O.t >= NAVE_OUT_FRAMES) naveReturnToLevel();
}

function naveReturnToLevel() {
  naveDone = true;
  if (naveReturnTrip) {                       // back to the reunion: the throne room, then Threnody (reunion.js)
    naveReturnTrip = false;
    nave = null;
    cathedral = null;
    reuResumeAfterNave();
    return;
  }
  const nave0 = nave;
  nave = null;
  cathedral = null;
  state = 'PLAYING';
  flames = [];
  dragon.x = dragon.baseX;
  dragon.y = height * 0.4;
  dragon.vx = 0;
  dragon.velocity = dragon.jump;
  dragon.wingState = 1;
  invulnerableTimer = 120;
  isHoldingAction = false;
  const burned = !!(nave0 && nave0.burnedDown);
  cathFadeIn = { color: '0,0,0', t: 0, dur: 40 };
  cathAfter = { text: burned ? NAVE_BURN_LINE : NAVE_EXIT_LINE, t: 0, dur: 360 };
  const r = addScore(NAVE_PTS_ESCAPE);
  lives = maxLives;                 // the nave counts as a level: every heart refilled
  updateHeartsDisplay();
  floatingTexts.push({ x: dragon.x - 20, y: dragon.y - 50, text: 'CATHEDRAL ESCAPED +' + r.totalPts, color: '#ffd76a', alpha: 1.0, vy: -0.8 });
  updateLevelBadgeUI();
}
