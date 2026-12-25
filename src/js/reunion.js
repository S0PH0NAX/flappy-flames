// reunion.js — after level 5: Sarai and Cyndraxx reunite, then Phaeton makes the colossus (colossus.js).
// startReunion() (from checkLevelProgression() in ui.js when level 5 ends): phase 'fly', a calm flight over an
// empty part of the castle (state PLAYING, `reunion` set): bare towers (one knock each, like the drow city's),
// no enemies, no fire needed. After REU_LAND_AT seconds a low tower with LAND HERE comes in beside Sarai's tall
// tower, the scroll easing from REU_SPEED to REU_APPROACH_SPEED (reuSpeed()); touching either lands him
// (startReunionScene(), state 'REUNION'). Missing them brings them round again.
// The scene is a step list like the drow parley's (reuSteps(), lines REU_LINES, run by updateReunionScene() and
// reunionTap()): Sarai comes out onto her tower's balcony, calls Catch me!, leaps onto his back (from then on
// saraiWithHim is set and she always rides him, with no invincibility: khaleesiRidingNow() in prologue.js), the
// storybook picture of them embracing (REU_STORY: assets/images/embrace.jpg; the step is skipped while the file
// is missing), her plea to flee into the forest, his silence and doubt. Then the throne room (reuThroneSteps(),
// `R.throne`): Phaeton tells King Creon of Clement's madness and the burned cathedral, the king wants to flee
// north, Phaeton asks for a willing sacrifice, the gold knight Threnody offers himself, the spell, his screams,
// and he grows into a colossus that bursts out of the keep (step 'burst', back outside), then startColossus().
// Drawing: render-reunion.js. Classic script: shares global scope with the other src/js/*.js files.

const REU_LAND_AT = 16;              // seconds of calm flight before the landing tower comes in
const REU_SPEED = 2.5, REU_APPROACH_SPEED = 1.1;
const REU_GAP = [300, 170];          // world px between the bare towers: base + random
const REU_LAND_W = 120, REU_SARAI_W = 84, REU_SARAI_GAP = 44;
const REU_PTS_LAND = 500;
const REU_STORY = { pic: 'embrace', cap: 'Together again. Cyndraxx held her close, and for a long while neither of them spoke.' };
// Sarai riding him over the burning cathedral (steps { act: 'story', pic: 'ride' }): as the return visit to the nave ends,
// or, if he had been there on his own before the reunion, as they take off to face Threnody
const REU_RIDE = { pic: 'cathedral_ride', cap: 'Together they burned the great cathedral, and its fire lit the whole sky.',
  cap2: 'High over the burning city, Dragon Queen Sarai and Cyndraxx flew as one again.' };
// Threnody kneels to Phaeton before the king, just before the spell (pic: 'kneel')
const REU_KNEEL = { pic: 'willing_sacrifice', cap: 'Threnody knelt before his king, and gave himself to the spell.' };
const REU_STORY_FRAMES = 540;       // 9 s, long enough to read the caption (a tap moves on)
const REU_TITLE = ['REUNION', 'The Castle Heights'];
const REU_LINES = {
  quiet: 'No archers. No knights. This part of the castle is empty... and quiet.',
  missed: 'I flew past the tower. I should come round again.',
  catchMe: 'Cyndraxx, catch me!',
  together: 'Now we are together again and we will never be parted.',
  flee: 'Let us give it all up, Cyndraxx. We could fly away, flee into the forest and never fight again.',
  wrong: 'I was wrong to take up the flag of liberation. I\'m only one person, I can\'t take care of that many. I only want to care for you, dear dragon.',
  silent: 'Cyndraxx gives no answer. His life is not his own. It is bound to Nyarlathotep.',
  // if he refused Brown Jenkins (jenkRefused): there is no debt
  silentR: 'Cyndraxx gives no answer. He died in the dark once, and something sent him back, and he does not know why.',
  doubt2R: 'If we lose ourselves in the deep forest, will Brown Jenkins come for me again? I refused his master. I do not know what that costs.',
  doubt1: 'Could I flee with her, and leave all of it behind?',
  doubt2: 'If we lose ourselves in the deep forest, will Nyarlathotep and Brown Jenkins find us? I do not know.',
  goBack: 'No. Not yet. The power that dwells in the slavers\' cathedral still lives, the thing that changed Clement. If we run, it will follow us into any forest. We must go back and confront it, together.',
  goBack2: 'She is right. We burn it out, and then we can rest.',
  meanwhile: 'Meanwhile, in the throne room of the castle...',
  p1: 'Majesty, Clement the Simple has gone insane, and his cathedral is a ruin.',
  p2: 'And the dragon has returned. By my count it has killed four hundred and twelve of your soldiers. The castle will not survive another visit.',
  k1: 'Then we are finished! Ready the horses, Phaeton. We ride tonight for my brother\'s kingdom in the north.',
  p3: 'Running is a poor answer to a simple problem, Majesty. A dragon is only a large animal, and I have spent forty years studying how to make things larger.',
  p4: 'I can give you a champion to match it. The spell needs only one thing I cannot supply: a gold knight willing to die for your kingdom.',
  k2: 'A sacrifice? Who among you would...',
  t1: 'I\'ve pledged my life to your rule, King Creon. Gladly would I give it up.',
  p5: 'Kneel, Threnody. Hold very still. This will be instructive.',
  t2: 'No, not like this! What are you doing to me? No, stop!',
  k3: 'Phaeton... what have you done?',
  p6: 'I have given you a champion, Majesty. A remarkable result. Go, Threnody. Kill the dragon, and the girl with it.',
  sarai: 'Cyndraxx, look! The keep!'
};

let reunion = null;          // the flight and the scene that follows
let saraiWithHim = false;    // from her leap on: she rides him for good, with no invincibility

const reuRideImg = new Image(); reuRideImg.src = 'assets/images/' + REU_RIDE.pic + '.jpg';
const reuKneelImg = new Image(); reuKneelImg.src = 'assets/images/' + REU_KNEEL.pic + '.jpg';
const reuEmbraceImg = new Image();
reuEmbraceImg.onerror = () => { reuEmbraceImg.failed = true; };
reuEmbraceImg.src = 'assets/images/' + REU_STORY.pic + '.jpg';

function reuView() { return !!reunion && (state === 'PLAYING' || state === 'PAUSED' || state === 'GAMEOVER' || state === 'REUNION'); }
function resetReunion() { reunion = null; }
function reuFloorY() { return height - groundHeight; }
// HUD hidden: the whole scene, except while she is in the air and nothing is said
function reunionCinematic() { return state === 'REUNION'; }
// the castle heights play the village music; the throne room and the colossus the beheading music
function reunionMusic() {
  if (state === 'REUNION' && reunion && reunion.scene && reunion.scene.sawThrone) return 'sad';
  if (reunion && (state === 'PLAYING' || state === 'REUNION')) return 'ui';
  return null;
}
// nothing to burn here
function reuNoFire() { return !!reunion && (state === 'PLAYING' || state === 'REUNION'); }

function startReunion(fromLevel) {
  clearLevelExtras();
  obstacles = []; battlements = []; archers = []; arrows = []; knights = []; khaleesis = [];
  trebuchets = []; trebuchetBoulders = []; collectableHearts = []; groundFlames = []; flames = [];
  particles = []; floatingTexts = []; blackDebris = [];
  if (typeof goldKnights !== 'undefined') goldKnights = [];
  if (bossState) bossState.active = false;
  resetNave();
  khaleesiMounted = false;
  khaleesiBannerTimer = 0;
  cathAfter = null;
  currentLevel = 5;
  levelTimerSeconds = 0;
  lives = maxLives;
  reunion = { scroll: 0, t: 0, time: 0, title: 240, fadeIn: fromLevel ? 50 : 30, towers: [], nextTower: width + 220,
    land: null, nextLandAt: REU_LAND_AT, thought: null, quietSaid: false, distAcc: 0, scene: null };
  dragon.x = dragon.baseX; dragon.targetX = dragon.baseX; dragon.vx = 0;
  dragon.y = height * 0.38; dragon.velocity = 0; dragon.wingState = 1;
  invulnerableTimer = 60;
  isHoldingAction = false;
  holdTimer = 0;
  state = 'PLAYING';
  updateLevelBadgeUI();
  updateHeartsDisplay();
}

function reuThought(text, dur) { reunion.thought = { text: text, t: 0, dur: dur || 330 }; }

function reuSpeed() {
  const R = reunion;
  if (!R.land) return REU_SPEED;
  const x = R.land.wx - R.scroll;
  const k = Math.max(0, Math.min(1, (width + 300 - x) / 300));
  return REU_SPEED + (REU_APPROACH_SPEED - REU_SPEED) * k;
}

// a bare tower of the castle: no archers, no knights, only stone and dark windows
function reuMakeTower(wx) {
  const gY = reuFloorY(), seed = Math.floor(wx) * 13 + 5;
  const w = 62 + Math.floor(hash2(seed, 1) * 46);
  const top = gY - gY * (0.26 + hash2(seed, 2) * 0.26);
  return { wx: wx, w: w, top: top, seed: seed, brickSeed: seed % 997, brickStyle: Math.floor(hash2(seed, 3) * 4), noHit: false,
    banner: hash2(seed, 4) < 0.45, roof: hash2(seed, 5) < 0.4 };
}
function reuTowerRect(T) { return { x: T.wx - reunion.scroll - T.w / 2, y: T.top, w: T.w, h: reuFloorY() - T.top }; }

// the landing tower and Sarai's tall tower beside it (screen coordinates)
function reuLandGeom() {
  const R = reunion, gY = reuFloorY();
  const x = R.land.wx - R.scroll;
  const y = gY - Math.max(170, gY * 0.36);
  const sx = x + REU_LAND_W + REU_SARAI_GAP;
  const sy = Math.max(70, y - Math.max(150, gY * 0.26));
  return { x: x, y: y, w: REU_LAND_W, sx: sx, sy: sy, sw: REU_SARAI_W,
    balX: sx - 30, balY: sy + 74,                     // her balcony: a ledge on the tower's left face
    doorX: sx + 4, doorY: sy + 30 };
}
function reuPerch() { const g = reuLandGeom(); return { x: g.x + g.w * 0.42, y: g.y - dragon.size / 2 + 2 }; }

function updateReunion() {
  const R = reunion;
  R.t++;
  if (R.fadeIn > 0) R.fadeIn--;
  if (R.title > 0) R.title--;
  if (R.thought && ++R.thought.t >= R.thought.dur) R.thought = null;
  const speed = reuSpeed();
  R.scroll += speed;
  backgroundParallaxX += 0.4 * speed / REU_SPEED;
  groundFlames = [];

  R.time += 1 / 60;
  levelTimerSeconds = R.time;
  if (R.t % 20 === 0) updateLevelBadgeUI();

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
    const back = boostPullBack(dragon.baseX) * speed / REU_SPEED;
    dragon.x = Math.max(dragon.baseX, dragon.x - back);
  }
  dragon.x = Math.max(dragon.size / 2, dragon.x);

  // the top only stops him; the ground costs a heart
  const gY = reuFloorY();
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

  if (!R.quietSaid && R.time > 3.5) { R.quietSaid = true; reuThought(REU_LINES.quiet, 330); }

  // bare towers (none around the landing towers)
  while (R.nextTower < R.scroll + width + 160) {
    const L = R.land;
    if (!L || R.nextTower < L.wx - 420 || R.nextTower > L.wx + REU_LAND_W + REU_SARAI_GAP + REU_SARAI_W + 360) R.towers.push(reuMakeTower(R.nextTower));
    R.nextTower += REU_GAP[0] + hash2(Math.floor(R.nextTower), 9) * REU_GAP[1];
  }
  R.towers = R.towers.filter(T => T.wx - R.scroll > -200);
  const pad = 8, half = dragon.size / 2 - pad;
  R.towers.forEach(T => {
    if (T.noHit) return;
    const r = reuTowerRect(T);
    if (dragon.x + half > r.x && dragon.x - half < r.x + r.w && dragon.y + half > r.y - 10 && dragon.y - half < r.y + r.h) { obstacleHit(); T.noHit = true; }
  });

  // the landing tower and Sarai's tower
  if (!R.land && R.time >= R.nextLandAt) {
    // well past the last tower, which scrolls away on its own: nothing is ever removed on screen
    const last = R.towers.reduce((m, T) => Math.max(m, T.wx), 0);
    R.land = { wx: Math.max(R.scroll + width + 340, last + 420), announced: false };
  }
  if (R.land) {
    const g = reuLandGeom();
    if (!R.land.announced && g.x < width + 40) { R.land.announced = true; sound.magicShimmer(1.0, 0.25); }
    const L = dragon.x - half, Rt = dragon.x + half, Tp = dragon.y - half, B = dragon.y + half;
    const onLand = Rt > g.x && L < g.x + g.w && B > g.y - 6;
    const onSarai = Rt > g.sx && L < g.sx + g.sw && B > g.sy;
    if (onLand || onSarai) startReunionScene();
    else if (g.sx + g.sw < Math.min(dragon.x - 80, -60)) {   // flown past, and off the screen
      R.land = null;
      R.nextLandAt = R.time + 6;
      reuThought(REU_LINES.missed, 300);
    }
  }

  R.distAcc += speed;
  if (R.distAcc >= 240) { R.distAcc -= 240; addScore(1); }
}

// ---- the reunion and the throne room (state 'REUNION') ----
function reuSteps() {
  const steps = [
    { act: 'land', frames: 80 },
    { act: 'door', frames: 110 },
    { say: 'SARAI', text: REU_LINES.catchMe },
    { act: 'leap', frames: 110, noSkip: true },
    { say: 'SARAI', text: REU_LINES.together }
  ];
  if (!reuEmbraceImg.failed) steps.push({ act: 'story', frames: REU_STORY_FRAMES });
  return steps.concat([
    { say: 'SARAI', text: REU_LINES.flee },
    { say: 'SARAI', text: REU_LINES.wrong },
    { say: 'NARR', text: jenkRefused ? REU_LINES.silentR : REU_LINES.silent },
    { say: 'THINK', text: REU_LINES.doubt1 },
    { say: 'THINK', text: jenkRefused ? REU_LINES.doubt2R : REU_LINES.doubt2 },
    ...(naveDone ? [] : [                        // he never went into the level 5 cathedral: she takes him back there (nave.js)
      { say: 'SARAI', text: REU_LINES.goBack },
      { say: 'THINK', text: REU_LINES.goBack2 },
      { act: 'toCath', frames: 250, noSkip: true }
    ]),
    { act: 'cut', frames: 50, noSkip: true }
  ], reuThroneSteps());
}
function reuThroneSteps() {
  return [
    { act: 'throne', frames: 120 },
    { say: 'NARR', text: REU_LINES.meanwhile },
    { say: 'PHAE', text: REU_LINES.p1 },
    { say: 'PHAE', text: REU_LINES.p2 },
    { say: 'CREON', text: REU_LINES.k1, afraid: true },
    { say: 'PHAE', text: REU_LINES.p3 },
    { say: 'PHAE', text: REU_LINES.p4 },
    { say: 'CREON', text: REU_LINES.k2, afraid: true },
    { act: 'step', frames: 80 },
    { say: 'THREN', text: REU_LINES.t1 },
    { say: 'PHAE', text: REU_LINES.p5 },
    { act: 'story', pic: 'kneel', cap: REU_KNEEL.cap, frames: REU_STORY_FRAMES },
    { act: 'spell', frames: 210, noSkip: true },
    { say: 'THREN', text: REU_LINES.t2, mad: true },
    { act: 'grow', frames: 240, noSkip: true },
    { say: 'CREON', text: REU_LINES.k3, afraid: true },
    { say: 'PHAE', text: REU_LINES.p6 },
    { act: 'burst', frames: 230, noSkip: true },
    { say: 'SARAI', text: REU_LINES.sarai },
    { act: 'story', pic: 'ride', cap: REU_RIDE.cap2, frames: REU_STORY_FRAMES },
    { act: 'fight' }
  ];
}

function startReunionScene(quiet) {
  const R = reunion, g = reuLandGeom();
  state = 'REUNION';
  isHoldingAction = false;
  holdTimer = 0;
  flames = [];
  invulnerableTimer = 0;
  if (!quiet) {
    sound.score();
    const r = addScore(REU_PTS_LAND);
    floatingTexts.push({ x: Math.max(10, Math.min(width - 160, g.x)), y: g.y - 60, text: 'LANDED +' + r.totalPts, color: '#ffe08a', alpha: 1.0, vy: -0.8 });
  }
  R.thought = null;
  R.title = 0;
  R.scene = { steps: reuSteps(), i: 0, t: 0, typed: 0, clock: 0, buttons: null,
    scroll0: R.scroll, glide: 0, door: 0, leap: 0, onBack: false, cut: 0, throne: false,
    knight: 0, spell: 0, grow: 0, burst: 0, keepCrack: 0, shake: 0, fade: 0, flash: 0, sparks: [], rubble: [] };
}

function reuStep() { const S = reunion && reunion.scene; return S && S.steps[S.i]; }

function reuNext() {
  const S = reunion.scene;
  S.i++; S.t = 0; S.typed = 0; S.buttons = null;
  const s = reuStep();
  if (!s) return;
  if (s.act === 'door') sound.knightHit();
  else if (s.act === 'leap') sound.whoosh();
  else if (s.act === 'throne') { S.throne = true; S.sawThrone = true; S.cut = 1; }
  else if (s.act === 'spell') { sound.magicShimmer(3.2, 0.4); }
  else if (s.act === 'grow') { sound.stoneGrind(); }
  else if (s.act === 'burst') { S.throne = false; S.cut = 1; S.flash = 0; }
  else if (s.act === 'fight') startColossus(true);
  else if (s.act === 'toCath') { S.cath = true; S.fade = 0; }
  if (s.say === 'THREN' && s.mad) sound.clementScream(0.7);
}

function updateReunionScene() {
  const R = reunion, S = R && R.scene, s = reuStep();
  if (!S || !s) return;
  S.t++; S.clock++; R.t++;
  if (R.fadeIn > 0) R.fadeIn--;
  if (s.say) S.typed = Math.min(s.text.length, S.typed + 0.9);
  if (S.shake > 0) S.shake *= 0.9;
  if (S.cut > 0) S.cut = Math.max(0, S.cut - 1 / 40);
  if (S.flash > 0) S.flash = Math.max(0, S.flash - 0.03);
  S.sparks.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += p.g || 0; p.life--; });
  S.sparks = S.sparks.filter(p => p.life > 0);

  if (!S.throne) {
    // the view glides so both towers fit; he settles on the low one
    S.glide = Math.min(1, S.glide + 1 / 70);
    const e = S.glide * S.glide * (3 - 2 * S.glide);
    const span = REU_LAND_W + REU_SARAI_GAP + REU_SARAI_W;
    const g0 = R.land.wx - S.scroll0;
    R.scroll = S.scroll0 + (g0 + span / 2 - width / 2 + 10) * e;
    if (s.act !== 'burst' && s.act !== 'fight' && s.act !== 'toCath') {
      const p = reuPerch();
      dragon.x += (p.x - dragon.x) * 0.12;
      dragon.y += (p.y - dragon.y) * 0.12;
      dragon.velocity = 0;
      if (S.clock % 34 === 0) dragon.wingState = 0.6;
    }
  }

  if (s.act === 'door') S.door = Math.min(1, S.t / 60);
  if (s.act === 'leap') {
    S.leap = Math.min(1, S.t / 80);
    if (S.t === 80) {
      S.onBack = true;
      saraiWithHim = true;                        // from here on she rides him, with no invincibility
      dragon.wingState = 1; sound.flap(); sound.powerup();
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        S.sparks.push({ x: dragon.x, y: dragon.y - 12, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2 - 1, life: 40 + Math.random() * 20, col: i % 2 ? '#ff6b81' : '#ffe08a', heart: i % 3 === 0 });
      }
    }
  }
  if (s.act === 'toCath') {
    // the cathedral from outside: they fly in through its great window (render-reunion.js reuDrawCathTrip())
    const Lo = naveOutsideLayout(), k = Math.min(1, S.t / 200), e = k * k * (3 - 2 * k);
    dragon.x = -60 + (Lo.win.x + 60) * e;
    dragon.y = height * 0.22 + (Lo.win.y - height * 0.22) * e - Math.sin(e * Math.PI) * height * 0.06;
    dragon.velocity = 0;
    if (S.t % 16 === 0) { dragon.wingState = 1; sound.flap(); }
    if (S.t === 200) {
      sound.glassShatter();
      S.cathBroken = true;
      const glass = ['#e74c3c', '#2e86de', '#f1c40f', '#27ae60', '#9b59b6', '#ffffff'];
      for (let i = 0; i < 40; i++) particles.push({ x: Lo.win.x + (Math.random() - 0.5) * 20 * Lo.s, y: Lo.win.y + (Math.random() - 0.5) * 60 * Lo.s,
        vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.8) * 3, size: 1.5 + Math.random() * 3, life: 30 + Math.random() * 30, color: glass[i % glass.length] });
    }
    if (S.t >= s.frames) { reuStartNaveTrip(); return; }
  }
  if (s.act === 'cut') S.fade = Math.min(1, S.t / 40);
  if (s.act === 'throne') S.fade = 0;
  if (s.act === 'step') S.knight = Math.min(1, S.t / 70);
  if (s.act === 'spell') {
    S.spell = S.t / s.frames;
    if (S.t % 40 === 0) sound.arcaneBolt(0.35);
  }
  if (s.act === 'grow') {
    S.grow = S.t / s.frames;
    S.shake = Math.max(S.shake, 2 + S.grow * 7);
    if (S.t % 30 === 0) sound.collapseBoom();
    if (S.t > 120 && Math.random() < 0.5) S.rubble.push({ x: Math.random() * width, y: -10, vy: 2 + Math.random() * 3, s: 4 + Math.random() * 8, r: Math.random() * 6 });
  }
  // the light flares as he reaches full size, then fades so the giant he has become can be seen
  if (s.act === 'grow') S.white = S.grow > 0.85 ? (S.grow - 0.85) / 0.15 : 0;
  else if (S.white > 0) S.white = Math.max(0, S.white - 1 / 45);
  S.rubble.forEach(b => { b.y += b.vy; b.vy += 0.2; b.r += 0.1; });
  S.rubble = S.rubble.filter(b => b.y < height + 20);
  if (s.act === 'burst') {
    S.burst = S.t / s.frames;
    if (S.t === 70) { S.shake = 14; S.flash = 1; sound.collapseBoom(); sound.towerDestroy(); sound.glassShatter(); }
    if (S.t > 70 && S.t < 140 && S.t % 6 === 0) S.shake = Math.max(S.shake, 6);
    if (S.t === 150 || S.t === 190) { S.shake = 8; sound.collapseBoom(); }
    // he lifts off his tower as the thing comes out
    if (S.t > 120) {
      const p = reuPerch();
      dragon.x += (p.x - 30 - dragon.x) * 0.05;
      dragon.y += (p.y - 80 - dragon.y) * 0.05;
      if (S.clock % 18 === 0) { dragon.wingState = 1; sound.flap(); }
    }
  }
  if (s.frames && S.t >= s.frames) reuNext();
}

function reunionTap() {
  const S = reunion && reunion.scene, s = reuStep();
  if (!S || !s) return;
  if (s.say) {
    if (S.typed < s.text.length) { S.typed = s.text.length; return; }
    reuNext();
    return;
  }
  if (s.noSkip || !s.frames) return;
  if (S.t > 30) reuNext();
}

// Back to the cathedral with Sarai: the nave, Clement and the angels; it always burns, then reuResumeAfterNave()
function reuStartNaveTrip() {
  naveReturnTrip = true;
  startNaveLevel(false, true);
}
// after the nave on the return trip: back to the reunion, straight into the throne room
function reuResumeAfterNave() {
  startReunion(false);
  reunion.title = 0;
  reunion.land = { wx: reunion.scroll + width * 0.25, announced: true };
  startReunionScene(true);
  const S = reunion.scene;
  S.glide = 1; S.onBack = true; S.leap = 1; S.door = 1;
  saraiWithHim = true;
  addScore(NAVE_PTS_ESCAPE);
  S.steps = S.steps.filter(s => s.pic !== 'ride');    // the picture comes now, not before the fight
  S.steps.splice(S.steps.findIndex(s => s.act === 'throne'), 0, { act: 'story', pic: 'ride', cap: REU_RIDE.cap, frames: REU_STORY_FRAMES });
  S.i = S.steps.findIndex(s => s.pic === 'ride') - 1;
  reuNext();
}

// debug: jump the scene to the throne room
function reuDebugThrone() {
  startReunion(false);
  reunion.land = { wx: reunion.scroll + width * 0.25, announced: true };
  startReunionScene(true);
  const S = reunion.scene;
  S.glide = 1; saraiWithHim = true; S.onBack = true; S.leap = 1; S.door = 1;
  S.i = S.steps.findIndex(s => s.act === 'throne') - 1;
  reuNext();
}
