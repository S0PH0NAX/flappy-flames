// drow.js — Sherazzendar, the underground city of the drow, after CAVE 2 (cave.js).
// The tunnel opens onto a vast cavern (phase 'reveal': he glides out of the tunnel mouth and looks around in
// wonder, the title card). Then a flight like the castle levels (phase 'fly'): strange towers rise from the
// floor and hang from the cavern roof, and a knock costs a heart (one knock per structure, as with towers).
// The drow (knights on spider steeds, spider-drawn carts, watchers on the towers) are not hostile, so his fire
// is held (fireDisabled() in prologue.js). After DROW_LAND_AT seconds the queen's terrace comes in with a
// LAND HERE arrow and the scroll eases down (drowSpeed(), like the village festival). Touching it lands him:
// state 'DROW', the parley with Queen Seluna Kilnshay'd (steps like the cathedral's, drawCathDialogue()).
// LEAD ON: she rides her giant spider to the lake of tears, a tentacle moves on its shimmering surface, and a
// spawn of the Angel that Weeps rises out of it: the breeding pool fight (startPool(), pool.js), which ends with
// him breaking up through the cavern roof. IT IS NOT MY CONCERN: she banishes him, and he loses a heart
// container for good, then startSurfaceScene() (cave.js). Either way level 4 follows.
// Drawing: render-drow.js. Classic script: shares global scope with the other src/js files.

const DROW_LAND_AT = 62;             // seconds of flight before the queen's terrace comes in
const DROW_REVEAL = 400;             // frames of the opening shot
const DROW_SPEED = 2.5, DROW_APPROACH_SPEED = 1.1;
const DROW_GAP = [330, 150];         // world px between structures: base + random
const DROW_TERRACE_W = 300;
const DROW_PTS_LAND = 500;
const DROW_CODE = 14;                // save-code level character "E"
const DROW_TITLE = ['SHERAZZENDAR', 'City of the Drow'];
const DROW_LINES = {
  wonder: 'A city... this deep beneath the world? I have never seen anything like it.',
  noFire: 'They are not attacking me. These people mean me no harm... I will not burn them.',
  missed: 'I flew past the terrace. Their queen will wait. I should come round again.',
  herald: 'Drow knights on spider steeds ring the terrace, lances lowered. A herald calls out: Queen Seluna Kilnshay\'d will speak with the dragon.',
  s1: 'Welcome to Sherazzendar, dragon. Few from the surface have seen our city, and fewer still have come in peace. I am Seluna Kilnshay\'d, queen of the drow.',
  c1: 'I am Cyndraxx. Your people did not raise a blade against me. I thank you for that.',
  s2: 'We have no quarrel with you. Not long ago a Great Old One rose out of the underground lake beyond the city and made war upon my people.',
  c2: 'What was its name?',
  s3: 'I never learned its name. It took the form of an angel, and hid its tentacles behind a mask.',
  s4: 'If I could have spoken with it, perhaps I could have negotiated a peace and spared the thousands who died in Sherazzendar. But the thing did not speak. It only wept.',
  s5: 'Its tears spilled into the lake and corrupted the water. I can take you there, dragon, if you would see it.',
  angry1: 'Not your concern? Thousands of my people lie dead, and you tell me it is not your concern?',
  angry2: 'Then you are no friend of Sherazzendar. Leave my city, dragon, and leave a piece of your heart behind.',
  lake1: 'There. The lake of tears. My people drank from it once. Now nothing that touches it lives, or lives as it was.',
  think: 'This is a breeding pool of the Angel that Weeps. It must not be allowed to spread.'
};

let drow = null;          // the city flight (state PLAYING)
let drowScene = null;     // the parley and what follows (state 'DROW')

function drowView() { return !!drow && (state === 'PLAYING' || state === 'PAUSED' || state === 'GAMEOVER' || state === 'DROW'); }
function resetDrow() { drow = null; drowScene = null; }
function drowFloorY() { return height - groundHeight; }
// his fire is held among the drow
function drowNoFire() { return !!drow && (state === 'PLAYING' || state === 'DROW'); }
// HUD hidden: the opening shot and the parley
function drowCinematic() { return state === 'DROW' || (!!drow && drow.phase === 'reveal' && state === 'PLAYING'); }
// the city plays the village music, the lake the beheading music
// Queen Seluna's theme (audio.js): her city, the parley, her ride to the lake, Ilythra's funeral, and the angels' nave (nave.js)
function seluMusicOn() {
  if (drow && (state === 'PLAYING' || state === 'DROW')) return true;
  if (state === 'DROW' && !!drowScene) return true;
  if (!!pool && state === 'POOL' && !!pool.palace) return true;
  return !!nave && state === 'PLAYING';
}
function drowMusic() {
  if (state === 'DROW' && drowScene && drowScene.lake) return 'sad';
  if (drow && (state === 'PLAYING' || state === 'DROW')) return 'ui';
  return null;
}

// reveal: from the end of CAVE 2 (the opening shot); otherwise (restart, debug key, save code) straight to the flight
function startDrowCity(reveal) {
  clearLevelExtras();
  obstacles = []; battlements = []; archers = []; arrows = []; knights = []; khaleesis = [];
  trebuchets = []; trebuchetBoulders = []; collectableHearts = []; groundFlames = []; flames = [];
  particles = []; floatingTexts = []; blackDebris = [];
  if (bossState) bossState.active = false;
  khaleesiMounted = false;
  khaleesiBannerTimer = 0;
  cathAfter = null;
  currentLevel = 4;
  levelTimerSeconds = 0;
  lives = maxLives;                 // every heart refilled as the city begins
  drowScene = null;
  drow = { scroll: 0, t: 0, time: 0, phase: reveal ? 'reveal' : 'fly', title: reveal ? 0 : 220, fadeIn: reveal ? 50 : 30,
    structs: [], nextStruct: (reveal ? DROW_REVEAL : 0) + width + 160, folk: [], motes: [],
    terrace: null, nextTerraceAt: DROW_LAND_AT, thought: null, noFireSaid: false, distAcc: 0, look: 0 };
  dragon.x = reveal ? -40 : dragon.baseX; dragon.targetX = dragon.baseX; dragon.vx = 0;
  dragon.y = height * 0.42; dragon.velocity = 0; dragon.wingState = 1;
  invulnerableTimer = reveal ? 0 : 60;
  isHoldingAction = false;
  holdTimer = 0;
  // townsfolk already about when we arrive
  for (let i = 0; i < 5; i++) drowAddFolk(120 + i * 260 + Math.random() * 120);
  state = 'PLAYING';
  updateLevelBadgeUI();
  updateHeartsDisplay();
}

function drowThought(text, dur) { drow.thought = { text: text, t: 0, dur: dur || 330 }; }

// the scroll eases down as the queen's terrace comes in, as with the festival hall
function drowSpeed() {
  const D = drow;
  if (D.phase === 'reveal') return 1.0;
  if (!D.terrace) return DROW_SPEED;
  const x = D.terrace.wx - D.scroll;
  let k = Math.max(0, Math.min(1, (width + 300 - x) / 300));
  if (D.terrace.missed) k *= Math.max(0, 1 - D.terrace.missed / 90);   // flown past: back up to speed
  return DROW_SPEED + (DROW_APPROACH_SPEED - DROW_SPEED) * k;
}

// ---- the city's structures: towers rising from the floor, palaces hanging from the cavern roof, or both ----
// Each has rectangles for collisions: a body and a narrower spire. Drawn from a cached canvas (render-drow.js).
function drowMakeStruct(wx) {
  const gY = drowFloorY(), H = gY;
  const seed = Math.floor(wx) * 7 + 3;
  const r = hash2(seed, 1);
  const kind = r < 0.38 ? 'up' : (r < 0.62 ? 'down' : 'pair');
  const w = 58 + Math.floor(hash2(seed, 2) * 40);
  const s = { wx: wx, kind: kind, w: w, seed: seed, style: Math.floor(hash2(seed, 3) * 3), noHit: false };
  if (kind === 'pair') {
    const gap = Math.max(200, Math.min(250, H * 0.36));
    const mid = H * (0.36 + hash2(seed, 4) * 0.3);
    s.upTop = mid + gap / 2;       // top of the tower from the floor
    s.downBot = mid - gap / 2;     // bottom of the palace from the roof
  } else if (kind === 'up') {
    s.upTop = gY - H * (0.34 + hash2(seed, 4) * 0.24);
  } else {
    s.downBot = H * (0.26 + hash2(seed, 4) * 0.22);
  }
  return s;
}
// spires take 22% of each part's height, at a third of the width
function drowStructRects(s) {
  const x = s.wx - drow.scroll, gY = drowFloorY(), R = [];
  if (s.upTop !== undefined) {
    const h = gY - s.upTop, tip = h * 0.22;
    R.push({ x: x - s.w / 2, y: s.upTop + tip, w: s.w, h: h - tip });
    R.push({ x: x - s.w * 0.17, y: s.upTop, w: s.w * 0.34, h: tip });
  }
  if (s.downBot !== undefined) {
    const h = s.downBot, tip = h * 0.22;
    R.push({ x: x - s.w / 2, y: 0, w: s.w, h: h - tip });
    R.push({ x: x - s.w * 0.17, y: h - tip, w: s.w * 0.34, h: tip });
  }
  return R;
}

// ---- townsfolk: knights riding spider steeds, spider-drawn carts; climbers on the towers ----
function drowAddFolk(wx) {
  const r = Math.random();
  drow.folk.push({ wx: wx, kind: r < 0.62 ? 'knight' : 'cart', dir: Math.random() < 0.5 ? -1 : 1,
    v: 0.5 + Math.random() * 0.7, ph: Math.random() * 10, seed: Math.floor(Math.random() * 1000) });
}

function updateDrow() {
  const D = drow;
  D.t++;
  if (D.fadeIn > 0) D.fadeIn--;
  if (D.title > 0) D.title--;
  if (D.thought && ++D.thought.t >= D.thought.dur) D.thought = null;
  const speed = drowSpeed();
  D.scroll += speed;
  groundFlames = [];

  // spores drifting up through the cavern
  if (D.motes.length < 40 && Math.random() < 0.4) D.motes.push({ x: Math.random() * width, y: drowFloorY() + 10, vx: (Math.random() - 0.5) * 0.4, vy: -0.3 - Math.random() * 0.6, life: 260 + Math.random() * 200, hue: [185, 300, 95, 265][Math.floor(Math.random() * 4)], s: 1 + Math.random() * 2 });
  D.motes.forEach(m => { m.x += m.vx - speed * 0.6 + Math.sin(D.t * 0.02 + m.life) * 0.2; m.y += m.vy; m.life--; });
  D.motes = D.motes.filter(m => m.life > 0 && m.x > -10 && m.y > -10);

  if (D.phase === 'reveal') { updateDrowReveal(); updateDrowFolk(speed); return; }

  D.time += 1 / 60;
  levelTimerSeconds = D.time;
  updateLevelBadgeUI();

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
    const back = boostPullBack(dragon.baseX) * speed / DROW_SPEED;
    dragon.x = Math.max(dragon.baseX, dragon.x - back);
  }
  dragon.x = Math.max(dragon.size / 2, dragon.x);

  // the cavern roof only stops him; the floor costs a heart
  const gY = drowFloorY();
  if (dragon.y - dragon.size / 2 <= 0) { dragon.y = dragon.size / 2 + 1; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y + dragon.size / 2 >= gY) {
    if (invulnerableTimer <= 0) {
      triggerHit();
      if (lives > 0) { dragon.y = height * 0.4; dragon.velocity = 0; }
    } else {
      dragon.y = Math.min(gY - dragon.size / 2 - 1, dragon.y);
      if (dragon.velocity > 0) dragon.velocity = 0;
    }
  }

  // he notices they don't attack
  if (!D.noFireSaid && D.time > 4) { D.noFireSaid = true; drowThought(DROW_LINES.noFire, 380); }

  // structures (none around the terrace)
  while (D.nextStruct < D.scroll + width + 160) {
    const t = D.terrace;
    if (!t || D.nextStruct < t.wx - 520 || D.nextStruct > t.wx + DROW_TERRACE_W + 380) D.structs.push(drowMakeStruct(D.nextStruct));
    D.nextStruct += DROW_GAP[0] + hash2(Math.floor(D.nextStruct), 8) * DROW_GAP[1];
  }
  D.structs = D.structs.filter(s => s.wx - D.scroll > -200);
  const pad = 8, half = dragon.size / 2 - pad;
  D.structs.forEach(s => {
    if (s.noHit) return;
    const hit = drowStructRects(s).some(r => dragon.x + half > r.x && dragon.x - half < r.x + r.w && dragon.y + half > r.y && dragon.y - half < r.y + r.h);
    if (hit) { obstacleHit(); s.noHit = true; }   // like a castle tower: one knock, then it lets you go
  });

  // the queen's terrace
  if (!D.terrace && D.time >= D.nextTerraceAt) {
    // well past the last structure, which scrolls away on its own: nothing already in the city is ever removed on screen
    const last = D.structs.reduce((m, s) => Math.max(m, s.wx), 0);
    D.terrace = { wx: Math.max(D.scroll + width + 340, last + 520), announced: false, missed: 0 };
  }
  if (D.terrace) {
    const T = D.terrace, g = drowTerraceGeom();
    if (!T.announced && g.x < width + 40) { T.announced = true; sound.magicShimmer(1.0); }
    const L = dragon.x - half, R = dragon.x + half, Tp = dragon.y - half, B = dragon.y + half;
    const onDeck = R > g.x && L < g.x + g.w && B > g.y - 4 && Tp < g.y + g.deckH;
    const onPillar = R > g.px && L < g.px + g.pw && B > g.y;
    if (onDeck || onPillar) startDrowParley();
    else if (T.missed) {
      T.missed++;
      if (g.x + g.w < -220) { D.terrace = null; D.nextTerraceAt = Math.max(D.nextTerraceAt, D.time + 1); }   // the palace has scrolled off the screen
    } else if (g.x + g.w < dragon.x - 80) {
      T.missed = 1;                                    // it stays in view until it has scrolled away
      D.nextTerraceAt = D.time + 9;
      drowThought(DROW_LINES.missed, 300);
    }
  }

  updateDrowFolk(speed);

  D.distAcc += speed;
  if (D.distAcc >= 240) { D.distAcc -= 240; addScore(1); }
}

function updateDrowReveal() {
  const D = drow;
  // he glides out of the tunnel mouth, slows, and looks about him
  dragon.x += (dragon.baseX + 20 - dragon.x) * 0.025;
  dragon.y += (height * 0.4 + Math.sin(D.t * 0.04) * 10 - dragon.y) * 0.04;
  dragon.velocity = 0;
  if (D.t % 24 === 0) { dragon.wingState = 1; sound.flap(); }
  D.look = D.t > 150 && D.t < 230 ? 1 : 0;              // looking back over his shoulder at the city
  if (D.t === 60) drowThought(DROW_LINES.wonder, 300);
  if (D.t === 200) D.title = 220;
  isHoldingAction = false;
  flames = [];
  if (D.t >= DROW_REVEAL) drowBeginFlight();
}
function drowBeginFlight() {
  const D = drow;
  D.phase = 'fly';
  D.look = 0;
  D.nextStruct = Math.max(D.nextStruct, D.scroll + width + 160);
  invulnerableTimer = 40;
  dragon.velocity = 0;
}
function drowRevealTap() {
  const D = drow;
  if (D.t < 60) return;
  D.thought = null;
  if (D.title <= 0) D.title = 160;
  drowBeginFlight();
}

function updateDrowFolk(speed) {
  const D = drow;
  if (D.folk.length < 6 && Math.random() < 0.01) drowAddFolk(D.scroll + width + 80 + Math.random() * 80);
  D.folk.forEach(f => { f.wx += f.dir * f.v; f.ph += 0.18 * f.v; });
  D.folk = D.folk.filter(f => f.wx - D.scroll > -160 && f.wx - D.scroll < width + 400);
}

// ---- the queen's terrace: a broad deck on a great pillar, her palace behind ----
function drowTerraceGeom() {
  const T = drow.terrace, gY = drowFloorY();
  const x = T.wx - drow.scroll;
  const y = gY - Math.max(150, (gY) * 0.3);
  const w = Math.min(DROW_TERRACE_W, width * 0.86), pw = w * 0.42;
  return { x: x, y: y, w: w, deckH: 22, px: x + (w - pw) / 2, pw: pw };
}

// ---- the parley (state 'DROW') ----
function drowParleySteps() {
  return [
    { act: 'land', frames: 70 },
    { act: 'queen', frames: 110 },
    { say: 'NARR', text: DROW_LINES.herald },
    { say: 'SELU', text: DROW_LINES.s1 },
    { say: 'CYN', text: DROW_LINES.c1 },
    { say: 'SELU', text: DROW_LINES.s2 },
    { say: 'CYN', text: DROW_LINES.c2 },
    { say: 'SELU', text: DROW_LINES.s3 },
    { say: 'SELU', text: DROW_LINES.s4 },
    { say: 'SELU', text: DROW_LINES.s5, choice: [
      { id: 'lead', label: 'LEAD ON', col: '#6c3fc9', edge: '#3d2178' },
      { id: 'no', label: 'NOT MY CONCERN', col: '#5a5566', edge: '#2e2b36' }
    ] }
  ];
}
function drowLeadSteps() {
  return [
    { act: 'ride', frames: 300 },
    { act: 'lake', frames: 150 },
    { say: 'SELU', text: DROW_LINES.lake1 },
    { say: 'THINK', text: DROW_LINES.think },
    { act: 'pool' }                      // the spawn rises: the breeding pool fight (pool.js)
  ];
}
function drowRefuseSteps() {
  return [
    { say: 'SELU', text: DROW_LINES.angry1, angry: true },
    { say: 'SELU', text: DROW_LINES.angry2, angry: true },
    { act: 'banish', frames: 200 },
    { act: 'up', frames: 40 }
  ];
}

function startDrowParley() {
  const D = drow, g = drowTerraceGeom();
  state = 'DROW';
  isHoldingAction = false;
  holdTimer = 0;
  flames = [];
  invulnerableTimer = 0;
  sound.score();
  const r = addScore(DROW_PTS_LAND);
  floatingTexts.push({ x: Math.max(10, Math.min(width - 220, g.x)), y: g.y - 70, text: 'WELCOME TO SHERAZZENDAR +' + r.totalPts, color: '#c9a8ff', alpha: 1.0, vy: -0.8 });
  drowScene = { steps: drowParleySteps(), i: 0, t: 0, typed: 0, clock: 0, buttons: null,
    from: { x: dragon.x, y: dragon.y }, glide: 0, scroll0: D.scroll, queen: 0, lake: false,
    ride: 0, banish: 0, gone: false, fade: 0, choice: null };
  D.thought = null;
}

function drowStep() { return drowScene && drowScene.steps[drowScene.i]; }

// where he perches and where the queen waits, on the terrace (screen coordinates)
function drowPerch() { const g = drowTerraceGeom(); return { x: g.x + g.w * 0.24, y: g.y - dragon.size / 2 + 4 }; }
function drowQueenSpot() { const g = drowTerraceGeom(); return { x: g.x + g.w * 0.72, y: g.y }; }

function drowNext() {
  const S = drowScene;
  S.i++; S.t = 0; S.typed = 0; S.buttons = null;
  const s = drowStep();
  if (!s) return;
  if (s.act === 'queen') sound.spiderHiss();
  else if (s.act === 'ride') { S.lake = true; sound.whoosh(); }
  else if (s.act === 'banish') { sound.magicShimmer(1.6); sound.teleportWhoosh(); }
  else if (s.act === 'up') drowFinish();
  else if (s.act === 'pool') startPool(true);
}

function updateDrowScene() {
  const S = drowScene, D = drow;
  const s = drowStep();
  if (!S || !s || !D) return;
  S.t++; S.clock++; D.t++;
  if (D.fadeIn > 0) D.fadeIn--;
  if (D.title > 0) D.title--;
  if (D.thought && ++D.thought.t >= D.thought.dur) D.thought = null;
  if (s.say) S.typed = Math.min(s.text.length, S.typed + 0.9);
  D.motes.forEach(m => { m.x += m.vx; m.y += m.vy; m.life--; });
  D.motes = D.motes.filter(m => m.life > 0);
  D.folk.forEach(f => { f.wx += f.dir * f.v * 0.5; f.ph += 0.09 * f.v; });
  if (S.clock % 30 === 0 && !S.lake) dragon.wingState = 0.6;

  if (!S.lake) {
    // the view glides so the terrace sits in the middle; he settles on it
    S.glide = Math.min(1, S.glide + 1 / 60);
    const e = S.glide * S.glide * (3 - 2 * S.glide);
    const g0 = D.terrace.wx - S.scroll0;
    D.scroll = S.scroll0 + (g0 + Math.min(DROW_TERRACE_W, width * 0.86) / 2 - width / 2) * e;
    const p = drowPerch();
    dragon.x += (p.x - dragon.x) * 0.12;
    dragon.y += (p.y - dragon.y) * 0.12;
    dragon.velocity = 0;
    if (s.act === 'queen' || S.i > 1) S.queen = Math.min(1, S.queen + 1 / 80);
  }
  if (s.act === 'ride') {
    S.ride = S.t / s.frames;
    if (S.t % 20 === 0) { dragon.wingState = 1; sound.flap(); }
  }
  if (s.act === 'lake' || (S.lake && S.ride >= 1)) {
    if (S.clock % 22 === 0) dragon.wingState = 1;
  }
  if (s.act === 'banish') {
    S.banish = S.t / s.frames;
    if (S.t === 70) {
      maxLives = Math.max(1, maxLives - 1);       // a heart container gone for good
      lives = Math.min(lives, maxLives);
      updateHeartsDisplay();
      sound.hit();
      sound.glassShatter();
      floatingTexts.push({ x: Math.max(10, dragon.x - 60), y: dragon.y - 80, text: '-1 HEART CONTAINER', color: '#ff6b81', alpha: 1.0, vy: -0.7 });
    }
    if (S.t === 150) S.gone = true;
  }
  if (s.frames && S.t >= s.frames) drowNext();
}

function drowTap(x, y) {
  const S = drowScene, s = drowStep();
  if (!S || !s) return;
  if (s.say) {
    if (S.typed < s.text.length) { S.typed = s.text.length; return; }
    if (s.choice) {
      if (x === undefined || !S.buttons) return;
      const hit = S.buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) drowChoose(hit.id);
      return;
    }
    drowNext();
    return;
  }
  if ((s.act === 'land' || s.act === 'queen') && S.t > 30) drowNext();
}
function drowChoose(id) {
  const S = drowScene;
  sound.score();
  S.choice = id;
  S.steps = S.steps.slice(0, S.i + 1).concat(id === 'lead' ? drowLeadSteps() : drowRefuseSteps());
  drowNext();
}
// L = lead on, X = not my concern
function drowKey(code) {
  const s = drowStep();
  if (!s || !s.choice || drowScene.typed < s.text.length) return false;
  if (code !== 'KeyL' && code !== 'KeyX') return false;
  drowChoose(code === 'KeyL' ? 'lead' : 'no');
  return true;
}

function drowFinish() {
  resetDrow();
  startSurfaceScene();
}
