// forest.js — after the colossus (colossus.js): the cursed sword, the dryads' grove and the two forest levels.
// Sarai rides Cyndraxx from here on (saraiWithHim). `forest` holds it all; drawing is in render-forest.js and
// the boss at the end, the blighted dryad, in blight-dryad.js / render-blight-dryad.js.
//   phase 'carry' (state PLAYING): he flies through dense forest with Threnody's greatsword in his claws (heavier:
//          weaker flaps, a little more gravity), dodging low limbs. After FOR_CARRY_LEN seconds a great stump comes
//          in (F.stump, forStumpGeom()) and Sarai calls Drop the sword; the FIRE button is a DROP button
//          (forCanDrop()). Pressed over the stump it starts the grove; anywhere else Sarai says not yet. Missing
//          the stump brings it round again.
//   the grove (state 'FOREST', scene kind 'grove', forGroveSteps()): the sword falls into the stump, they perch
//          on a branch, Sarai says they must sing, and the FIRE button is a SING button (forCanSing()) as at the
//          festival: each press raises S.summon and the dryads step out of the trees one by one, Goldleaf (a
//          white aspen crowned with yellow leaves) last. They gather beneath the branch, the talk (FOR_LINES),
//          Goldleaf grows a giant tree out of the stump around the sword, then the blight and the first level.
//   phase 'play' (state PLAYING, F.lvl 1 or 2, FOR_LEN seconds): the obstacles are tree limbs (forMakeLimb():
//          'hang' from the canopy, 'rise' from below; one knock each). Trees do not burn; a limb the blight has
//          rotted (L.rot, spreading from its tip) catches fire and burns away. Blight creatures (F.creatures,
//          FOR_KINDS) crawl the limbs rotting them, leap at him and shoot thorns: thornlings in both levels;
//          in level 2 also brutes (tough, thorn fans) and rotten blooms (spore volleys). Hearts float in the gaps
//          (F.hearts) and some creatures drop one. Half way through level 2 (FOR_OWL_AT) a branch with LAND HERE
//          comes in over an owlbear bound in blighted vines (F.owlSite); landing starts the owl scene (kind
//          'owl'): Sarai says bite through the vines, the FIRE button is a BITE button (forCanBite()), he frees
//          it and from then on the owlbear (F.owl, forUpdateOwl()) runs the forest floor and leaps up the limbs to
//          maul blight creatures. Level 1 ends with a short clear (F.clear); level 2 with
//          the climb up the Mother Tree (forest 3, tree.js), and that with the boss intro.
// Save-code level characters: FOR_CODES (H carry, I forest 1, J forest 2, K the boss). RESTART after a game over:
// forRestart() (forest 2 resumes after the owlbear, forCheckpoint; the boss from bdCheckpoint).
// Classic script: shares global scope with the other src/js/*.js files.

const FOR_CARRY_LEN = 22;                // seconds of the carry flight before the stump comes in
const FOR_CARRY_SPEED = 2.2, FOR_SPEED = 2.5, FOR_APPROACH_SPEED = 1.0;
const FOR_LEN = { 1: 90, 2: 120 };       // seconds of each forest level
const FOR_OWL_AT = 45;                   // forest 1 (half way): the owlbear's branch comes in
const FOR_HULK_AT = 52;                  // forest 2: the clearing and the thorn hulk
const FOR_HULK = { hp: 120, r: 84, pts: 1500, owlDmg: 0.22 };   // the thorn hulk: life, body radius (px), points, owlbear damage per frame
const FOR_HULK_TITLE = ['THE THORN HULK', 'A horror of the rotting heart'];
const FOR_GAP = { 0: [460, 160], 1: [340, 130], 2: [310, 110] };   // world px between bough groups (0: the carry flight)
const FOR_HOLE = { 0: 255, 1: 232, 2: 212 };                       // the open gap between an upper and a lower limb
const FOR_ROT_BURN = 0.18;               // a limb this rotted (fraction of its length) catches fire
const FOR_LIMB_BURN = 80;                // frames for a burning limb to burn away
const FOR_LEAP_RANGE = 170;
const FOR_HEART_EVERY = { 1: 20, 2: 16 };   // seconds between the hearts floating in the gaps
const FOR_STUMP_W = 128;
const FOR_SWORD_SC = 2.6;                // the carried greatsword, px per colossus unit (render-colossus.js drawColSword())
const FOR_LAKE_RISE = 46;               // a lake's surface stands this far above the forest floor (touching it costs a heart)
const FOR_LAKE_LEN = [900, 700];        // world px: a lake's length, plus up to this much more
const FOR_BLOOM_RANGE = 520;            // world px: healthy limbs this near a burned blight limb blossom
const FOR_PTS = { bloom: 10, drop: 300, limb: 30, spore: 5, owlKill: 15, land: 300, vine: 20, clear: 1000, sing: 25 };
const FOR_KINDS = {
  thorn: { r: 12, hp: 2, rot: 0.0011, pts: 25, heart: 0.1 },
  brute: { r: 20, hp: 8, rot: 0.0026, pts: 80, heart: 0.5 },
  bloom: { r: 15, hp: 4, rot: 0.0007, pts: 50, heart: 0.2 }
};
const FOR_CODES = { carry: 17, 1: 18, 2: 19, 3: 24, boss: 20 };   // save-code level characters "H", "I", "J", "O" (the Mother Tree, tree.js), "K"
const FOR_TITLES = {
  0: ['INTO THE FOREST', 'The cursed sword'],
  1: ['THE ELDER WOOD', 'Burn the blight, spare the trees'],
  2: ['THE ROTTING HEART', 'The blight runs deeper']
};
const FOR_BADGE = { 0: 'FOREST', 1: 'FOREST 1', 2: 'FOREST 2', 3: 'FOREST 3' };
const FOR_LINES = {
  sword1: 'That sword is the focus of Phaeton\'s spell. If he gets it back, he can make another colossus.',
  sword2: 'Take the sword, Cyndraxx.',
  heavy: 'It is heavy, I know. Hold on to it, Cyndraxx. Not far now.',
  drop: 'Drop the sword, Cyndraxx!',
  notYet: 'Not yet! Wait until we are right over the stump.',
  missed: 'We flew past it! Come round again.',
  sing: 'We must sing to summon the dryads.',
  singHint: 'SING TO WAKE THE DRYADS',
  g1: 'Why have you woken us, oh dragon queen?',
  s1: 'Good King Goldleaf of the peaceful grove, we have recovered a thing of evil. This cursed sword. It must never again see the light of day.',
  g2: 'Then we shall enclose it and keep it safe in our peaceful grove.',
  s2: 'Thank you, King Goldleaf. Your actions are a blessing to all living things.',
  g3: 'A blight affects us here, Sarai. We need your fire to kill the blight.',
  start1: 'The trees will not burn, Cyndraxx. Only the blight will. Burn the rotting limbs and the creatures!',
  bark: 'Healthy wood will not catch. Burn the black, rotting limbs!',
  thorn: 'Thornlings! They rot the branches and leap at us. Burn them!',
  start2: 'The blight runs deeper here. Stay sharp, Cyndraxx!',
  brute: 'That one is huge! Keep your fire on it!',
  bloom: 'A rotten bloom! It spits spores. Burn them out of the air!',
  owlSee: 'Look below! Something is bound to that tree. Land on the branch!',
  owl1: 'Bite through the vines, Cyndraxx. Free that creature.',
  biteHint: 'BITE THROUGH THE VINES',
  owl2: 'An owlbear! She hates the blight as much as we do. Hunt with her, Cyndraxx!',
  owlMissed: 'We passed the branch! Come round again.',
  owlAsk: 'An owlbear, bound in blighted vines! She could fight beside us, or turn on us. Shall we free her?',
  owlLeave: 'Then we leave her to the forest. Fly on, Cyndraxx.',
  hulkSee: 'The trees are dead here. Something huge cleared this place...',
  hulk1: 'A thorn hulk! Keep your fire on it, Cyndraxx, and watch for its leap!',
  hulkLeap: 'It is crouching! It is going to leap!',
  owlHulk: 'Our owlbear is tearing into it!',
  owlHeart: 'Look, she is bringing us a heart!',
  hulkDead: 'It is down! Onward, into the rotting heart!',
  clear1: 'The elder wood breathes again. But the blight came from deeper in. Onward!'
};

let forest = null;
let forCheckpoint = null;     // { lvl, time, hulk }: forest 1 after the owlbear, forest 2 at the thorn hulk; RESTART resumes there
let forOwlAlly = false;       // they freed the owlbear in forest 1: she hunts with them in forest 2, the hulk and the dryad
let saveCodeForest = null;    // set by loadSaveCode() (ui.js): 'carry', 1, 2 or 'boss'

function forestView() { return !!forest && (state === 'PLAYING' || state === 'PAUSED' || state === 'GAMEOVER' || state === 'FOREST'); }
function resetForest() { forest = null; }
function forFloorY() { return height - groundHeight; }
// the floor under screen x: a lake's surface stands a little higher
function forFloorAt(x) {
  const F = forest, gY = forFloorY();
  if (F && F.lakes) for (const k of F.lakes) { const a = k.wx0 - F.scroll, b = k.wx1 - F.scroll; if (x > a + 30 && x < b - 30) return gY - FOR_LAKE_RISE; }
  return gY;
}
function forRainLevel() {
  if (castleSky && castleWeatherOn()) return castleSky.weather.rain;
  return forest && forest.weather && (state === 'PLAYING' || state === 'FOREST') ? forest.weather.rain : 0;
}
// ---- the castle levels (1 to 5) borrow the forest's weather, rarely: a shower or a fog now and then, at night ----
let castleSky = null;
function castleWeatherOn() {
  return state === 'PLAYING' && currentLevel >= 1 && currentLevel <= 5 && !forest && !caveLevel && !nave && !dungeon && !pool && !colossus && !reunion && !drow;
}
function castleSkyNew(soon) {
  return { lvl: currentLevel, t: 0, rare: true, night: true, fogs: [],
    weather: { clock: 0, rain: 0, rainT: 0, fog: 0, fogT: 0, next: soon ? 0.5 : 50 + Math.random() * 120, end: 0, flash: 0 } };
}
function updateCastleWeather() {
  if (!castleWeatherOn()) { if (castleSky && state !== 'PAUSED' && state !== 'GAMEOVER' && castleSky.lvl !== currentLevel) castleSky = null; return; }
  if (!castleSky || castleSky.lvl !== currentLevel) castleSky = castleSkyNew(false);
  castleSky.t++;
  forUpdateWeather(getLevelScrollSpeed(), castleSky);
}
function drawCastleWeather() {
  if (castleSky && castleWeatherOn()) forDrawWeather(castleSky);
}
function forStep() { const S = forest && forest.scene; return S && S.steps ? S.steps[S.i] : null; }
// the HUD hides in the cutscenes, except while the FIRE button sings or bites
function forestCinematic() { return !!forest && state === 'FOREST' && !forCanSing() && !forCanBite() && !faeCanFire(); }
function forNoFire() { return !!forest && (forest.phase === 'carry' || state === 'FOREST'); }
function forCanDrop() { return !!forest && forest.phase === 'carry' && state === 'PLAYING' && forest.carrying; }
function forCanSing() { const s = forStep(); return !!forest && state === 'FOREST' && !!s && s.act === 'sing'; }
function forCanBite() { const s = forStep(); return !!forest && state === 'FOREST' && !!s && s.act === 'bite' && forest.scene.bitten < forest.scene.vines.length; }
// music: Sarai's theme for the sword's journey and the grove, level music in the woods, the boss music for the dryad
function forestMusic() {
  if (!forest || (state !== 'PLAYING' && state !== 'FOREST')) return null;
  const F = forest, k = F.scene && F.scene.kind;
  if (F.phase === 'faerie') return faeMusic();        // the faerie theater (faerie.js)
  if (F.phase === 'carry' || k === 'grove') return saraiMusicAudio;
  // the blighted dryad has forest 2's dubstep, until she is healed
  if (k === 'bossEnd') return F.scene.calm ? saraiMusicAudio : bgMusic2Audio;
  if (F.phase === 'boss' || k === 'bossIntro') return bgMusic2Audio;
  if (k === 'owl') return 'keep';
  if (k === 'tree' && F.scene.nest) return saraiMusicAudio;   // the owlbear's nest (tree.js)
  if (F.phase === 'tree') return uiMusicAudio;               // the climb up the Mother Tree: the orchestral theme
  return F.lvl >= 2 ? bgMusic2Audio : bgMusicAudio;
}
function forSaveChar() { const F = forest; return F.phase === 'boss' || F.phase === 'faerie' ? FOR_CODES.boss : F.phase === 'carry' ? FOR_CODES.carry : FOR_CODES[F.lvl]; }
function forBadge() { const F = forest; return F.phase === 'faerie' ? 'GLADE' : F.phase === 'boss' ? 'BOSS' : FOR_BADGE[F.lvl]; }
function forProgress() {
  const F = forest;
  if (F.phase === 'faerie') return 1;
  if (F.phase === 'boss') return F.boss ? (1 - F.boss.hp / (BD_HP_SORE * BD_SORES.length)) : 0;
  if (F.phase === 'tree') return treeProgress();
  if (F.phase === 'carry') return Math.min(1, F.time / FOR_CARRY_LEN);
  return Math.min(1, F.time / FOR_LEN[F.lvl]);
}

// ---- starting ----
function forClearWorld() {
  clearLevelExtras();
  obstacles = []; battlements = []; archers = []; arrows = []; knights = []; khaleesis = [];
  trebuchets = []; trebuchetBoulders = []; collectableHearts = []; groundFlames = []; flames = [];
  particles = []; floatingTexts = []; blackDebris = [];
  if (typeof goldKnights !== 'undefined') goldKnights = [];
  if (bossState) bossState.active = false;
  resetColossus();
  resetReunion();
  resetNave();
  khaleesiMounted = false;
  khaleesiBannerTimer = 0;
  saraiWithHim = true;               // she rides him for the rest of the game, with no invincibility
  currentLevel = 5;
  levelTimerSeconds = 0;
  isHoldingAction = false;
  holdTimer = 0;
}
function forNew(phase, lvl) {
  return { phase: phase, lvl: lvl, t: 0, time: 0, scroll: 0, title: 230, fadeIn: 45, said: {}, shake: 0, cpFlash: 0,
    limbs: [], nextLimb: width + 260, creatures: [], thorns: [], spores: [], hearts: [], lastHeart: 0, leaves: [],
    fizzles: 0, distAcc: 0, carrying: phase === 'carry', stump: null, nextStumpAt: FOR_CARRY_LEN, sword: null,
    owlSite: null, nextOwlAt: FOR_OWL_AT, owlFreed: false, owlLeft: false, owl: null, scene: null, boss: null, clear: 0, notYetCool: 0,
    hulk: null, hulkWait: false, hulkDone: false,
    weather: { clock: 0, rain: 0, rainT: 0, fog: 0, fogT: 0, next: 10 + Math.random() * 12, end: 0, flash: 0 }, fogs: [],
    lakes: [], nextLakeAt: 18 + Math.random() * 16 };
}
function forPlaceDragon() {
  dragon.x = dragon.baseX; dragon.targetX = dragon.baseX; dragon.vx = 0;
  dragon.y = height * 0.38; dragon.velocity = 0; dragon.wingState = 1;
  invulnerableTimer = 60;
}
function startForestCarry() {
  forCheckpoint = null;
  forOwlAlly = false;
  forClearWorld();
  lives = maxLives;
  forest = forNew('carry', 0);
  forPlaceDragon();
  state = 'PLAYING';
  updateLevelBadgeUI();
  updateHeartsDisplay();
  setTimeout(() => { if (forest && forest.phase === 'carry' && state === 'PLAYING' && !forest.stump) showKhaleesiBanner(FOR_LINES.heavy, 260); }, 4500);
}
function startForestLevel(lvl, resume) {
  if (!resume) forCheckpoint = null;
  forClearWorld();
  lives = maxLives;                  // every heart refilled for each forest level
  forest = forNew('play', lvl);
  const F = forest;
  if (lvl === 2 && forOwlAlly) F.owl = forNewOwl(width * 0.45, forFloorY());
  if (resume && forCheckpoint && forCheckpoint.lvl === lvl) {
    F.time = forCheckpoint.time;
    if (forCheckpoint.hulk) F.hulkWait = true;   // straight back into the clearing
    if (lvl === 1) {   // past the owlbear: freed and with them, or left behind
      F.owlFreed = forOwlAlly; F.owlLeft = !forOwlAlly;
      if (forOwlAlly) F.owl = forNewOwl(width * 0.45, forFloorY());
    }
    F.title = 0;
    F.cpFlash = 150;
    F.said.start = true; F.said.thorn = true; F.said.brute = true; F.said.bloom = true;
    F.lastHeart = F.time;
  }
  forPlaceDragon();
  state = 'PLAYING';
  updateLevelBadgeUI();
  updateHeartsDisplay();
}
// a save code: carry, a forest level or the boss
function startForestFromCode(which) {
  forOwlAlly = which === 2 || which === 3 || which === 'boss';   // a code past forest 1 brings the owlbear with them
  if (which === 'carry') startForestCarry();
  else if (which === 'boss') startDryadBoss(true, false);
  else if (which === 3) startTree(false, false);
  else startForestLevel(which, false);
}
// RESTART after a game over (input.js): what to start again, read before resetGame()
function forRestartInfo() { const F = forest; return { phase: F.phase, lvl: F.lvl }; }
function forRestart(info) {
  if (info.phase === 'carry') startForestCarry();
  else if (info.phase === 'boss') startDryadBoss(false, true);
  else if (info.phase === 'tree') startTree(false, true);
  else startForestLevel(info.lvl, true);
}

// ---- the flight ----
function forSpeed() {
  const F = forest;
  let v = F.phase === 'carry' ? FOR_CARRY_SPEED : FOR_SPEED;
  if (F.hulk) return 0.6;   // the clearing: the forest creeps by while they fight
  const site = F.phase === 'carry' ? F.stump : (F.owlFreed || F.owlLeft ? null : F.owlSite);
  if (site) {
    const x = site.wx - F.scroll;
    let k = Math.max(0, Math.min(1, (width + 300 - x) / 300));
    if (site.missed) k *= Math.max(0, 1 - site.missed / 90);   // flown past: back up to speed
    v += (FOR_APPROACH_SPEED - v) * k;
  }
  return v;
}
function forFly(speed, drift) {
  const F = forest, heavy = F.carrying;
  if (F.hulk && !drift) drift = FOR_SPEED;   // the clearing creeps by, but he still drifts back to his spot as fast as ever
  const k = (drift || speed) / FOR_SPEED;
  dragon.velocity += dragon.gravity + (heavy ? 0.03 : 0);
  if (heavy && dragon.velocity < dragon.jump * 0.86) dragon.velocity = dragon.jump * 0.86;   // the sword drags him down
  dragon.y += dragon.velocity;
  if (isHoldingAction) {
    holdTimer++;
    if (holdTimer > 4 && holdTimer < 45) { dragon.vx += heavy ? 0.9 : BOOST_ACCEL; dragon.wingState = 0.8; sound.whoosh(); }
  }
  dragon.x += dragon.vx;
  dragon.vx *= 0.90;
  const thirty = width * 0.30;
  if (dragon.x > dragon.baseX) {
    const back = boostPullBack(dragon.baseX) * k;
    dragon.x = Math.max(dragon.baseX, dragon.x - back);
  }
  dragon.x = Math.max(dragon.size / 2, dragon.x);
  if (F.hulk) {   // a boost never carries him off the screen: he pulls up short of the right edge
    const maxX = width - dragon.size;
    if (dragon.x > maxX) { dragon.x = maxX; if (dragon.vx > 0) dragon.vx = 0; }
  }
  // the canopy only stops him; the forest floor costs a heart
  const gY = forFloorAt(dragon.x);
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
}
function forHitDragon(fromX) {
  if (invulnerableTimer > 0) return false;
  obstacleHit();
  dragon.vx += (fromX !== undefined && fromX < dragon.x) ? 4 : -5;
  for (let i = 0; i < 10; i++) particles.push({ x: dragon.x, y: dragon.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 2 + Math.random() * 3, life: 20 + Math.random() * 15, color: i % 2 ? '#7fae4a' : '#c0182c' });
  return true;
}
function forSayOnce(key, text, dur) {
  const F = forest;
  if (F.said[key]) return;
  F.said[key] = true;
  showKhaleesiBanner(text, dur || 260);
}

function updateForest() {
  const F = forest;
  F.t++;
  if (F.fadeIn > 0) F.fadeIn--;
  if (F.title > 0) F.title--;
  if (F.cpFlash > 0) F.cpFlash--;
  if (F.shake > 0) F.shake *= 0.88;
  if (F.notYetCool > 0) F.notYetCool--;
  if (F.phase === 'boss') { updateDryadBoss(); return; }
  if (F.phase === 'tree') { updateTree(); return; }      // forest 3, the climb (tree.js)
  const speed = forSpeed();
  F.scroll += speed;
  backgroundParallaxX += 0.4 * speed / FOR_SPEED;
  groundFlames = [];
  if (F.clear > 0) { forUpdateClear(speed); return; }
  if (!F.hulkWait) F.time += 1 / 60;   // the clock waits while the thorn hulk lives
  levelTimerSeconds = F.time;
  if (F.t % 20 === 0) updateLevelBadgeUI();

  forFly(speed);
  if (state !== 'PLAYING') return;
  forSpawn();
  forUpdateLimbs();
  if (state !== 'PLAYING') return;
  forUpdateCreatures(speed);
  if (state !== 'PLAYING') return;
  forUpdateShots();
  if (state !== 'PLAYING') return;
  forFlames();
  forUpdateHearts();
  forUpdateLeaves(speed);
  forUpdateWeather(speed);
  if (F.owl) forUpdateOwl(speed);
  if (F.phase === 'carry') { forUpdateStump(); return; }
  forUpdateLakes();
  forUpdateOwlSite();
  if (state !== 'PLAYING') return;
  forUpdateHulk();
  if (state !== 'PLAYING') return;
  if (!F.said.start && F.time > 2) { F.said.start = true; showKhaleesiBanner(F.lvl === 1 ? FOR_LINES.start1 : FOR_LINES.start2, 300); }
  F.distAcc += speed;
  if (F.distAcc >= 240) { F.distAcc -= 240; addScore(1); }
  if (F.time >= FOR_LEN[F.lvl]) forLevelDone();
}

// ---- limbs ----
function forMakeBoughs(wx) {
  const F = forest, gY = forFloorY();
  const seed = Math.floor(wx) * 7 + F.lvl * 131 + 17;
  const hole = FOR_HOLE[F.lvl];
  const lo = 70 + hole / 2, hi = gY - 70 - hole / 2;
  const gc = lo + hash2(seed, 1) * Math.max(0, hi - lo);
  const r = hash2(seed, 2);
  const both = r < 0.62, upOnly = r >= 0.62 && r < 0.82;
  const rotP = F.lvl === 0 ? 0 : F.lvl === 1 ? 0.3 : 0.5;
  // some limbs grow the other way (mirrored), and some grow side branches of their own; but only if a way through
  // stays open: forPassMin() measures the narrowest opening, and the plainer versions are tried in turn
  const mirH = hash2(seed, 21) < 0.42, mirR = hash2(seed, 22) < 0.42, kidP = F.lvl === 0 ? 0 : 0.55;
  const build = (mh, mr, subs) => {
    const out = [];
    const add = L => {
      if (subs) {
        const nk = hash2(L.seed, 23) < kidP ? (hash2(L.seed, 24) < 0.35 ? 2 : 1) : 0;
        for (let k = 0; k < nk; k++) { const kid = forMakeSubLimb(L, L.seed * 3 + 101 + k * 17, k); if (kid) out.push(kid); }
      }
      out.push(L);   // after its side branches, so it covers where they join it
    };
    if (both || upOnly) add(forMakeLimb(wx, 'hang', gc - hole / 2 + (both ? 0 : 30), seed + 3, rotP, mh));
    if (both || !upOnly) add(forMakeLimb(wx + (hash2(seed, 4) - 0.5) * 40, 'rise', gc + hole / 2 - (both ? 0 : 30), seed + 5, rotP, mr));
    return out;
  };
  const plain = build(false, false, false), need = Math.min(FOR_PASS, forPassMin(plain));
  let made = plain;
  for (const opt of [[mirH, mirR, true], [mirH, mirR, false], [false, false, true]]) {
    if (!opt[0] && !opt[1] && !opt[2]) continue;
    const cand = build(opt[0], opt[1], opt[2]);
    // nothing of it may already be on screen (or within its leaf banks' reach of the edge) when it is made
    const offScreen = cand.every(L => L.pts.every(p => p.x - 110 > F.scroll + width));
    if (offScreen && forPassMin(cand) >= need) { made = cand; break; }
  }
  made.forEach(L => {
    F.limbs.push(L);
    if (L.parent) { L.parent.kids = L.parent.kids || []; L.parent.kids.push(L); return; }
    if (F.phase === 'play' && hash2(L.seed, 60) < (F.lvl === 1 ? 0.42 : 0.55)) {
      const roll = hash2(L.seed, 61);
      const kind = F.lvl === 1 ? 'thorn' : (roll < 0.5 ? 'thorn' : roll < 0.75 ? 'brute' : 'bloom');
      forAddCreature(kind, L);
    }
  });
  // a heart floating in the gap now and then
  if (F.phase === 'play' && F.time - F.lastHeart >= FOR_HEART_EVERY[F.lvl]) {
    F.lastHeart = F.time;
    F.hearts.push({ wx: wx - 20, y: gc, ty: gc, bob: 0 });
  }
}
// the narrowest opening (px) between the hanging and the rising limbs, over the columns these new limbs cover,
// counting the limbs already there
const FOR_PASS = 150;
const FOR_LOOKAHEAD = 820;   // px past the right edge at which the next limbs are made
function forPassMin(cands) {
  const F = forest, gY = forFloorY();
  let x0 = Infinity, x1 = -Infinity;
  cands.forEach(L => L.pts.forEach(p => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); }));
  const all = F.limbs.filter(L => !L.gone && L.maxX > x0 && L.minX < x1).concat(cands);
  let worst = Infinity;
  for (let x = x0; x <= x1; x += 14) {
    let top = 0, bot = gY;
    all.forEach(L => {
      for (let i = 1; i < L.pts.length; i++) {
        const a = L.pts[i - 1], b = L.pts[i];
        const lo = Math.max(x, Math.min(a.x, b.x)), hi = Math.min(x + 14, Math.max(a.x, b.x));
        if (lo > hi && !(Math.abs(a.x - b.x) < 0.01 && a.x >= x && a.x <= x + 14)) continue;
        const yAt = xx => Math.abs(b.x - a.x) < 0.01 ? null : a.y + (b.y - a.y) * (xx - a.x) / (b.x - a.x);
        const ys = Math.abs(b.x - a.x) < 0.01 ? [a.y, b.y] : [yAt(lo), yAt(hi)];
        const rad = L.r0 + (L.r1 - L.r0) * (L.cum[i - 1] / L.len);
        if (L.kind === 'hang') top = Math.max(top, Math.max(ys[0], ys[1]) + rad);
        else bot = Math.min(bot, Math.min(ys[0], ys[1]) - rad);
      }
    });
    worst = Math.min(worst, bot - top);
  }
  return worst;
}
// a side branch growing out of a limb: a short bonsai piece of its own, from a point part way along the limb, out to
// one side, turning 20 to 60 degrees at each elbow and kept away from the gap (above a hanging limb's tip, below a
// rising one's). It is a limb in its own right (hits, rot, fire, leaves), and falls with its parent.
function forMakeSubLimb(P, seed, k) {
  const h = j => hash2(seed, j), R = Math.PI / 180;
  const dir = P.kind === 'hang' ? 1 : -1;   // +1: toward the gap is down
  const u = 0.3 + h(1) * 0.4, b = forLimbAt(P, u);
  const side = (k ? -1 : 1) * (h(2) < 0.5 ? -1 : 1);
  const limitY = P.pts[P.pts.length - 1].y - dir * 30;   // never nearer the gap than this
  for (let tries = 0; tries < 4; tries++) {
    const g = j => hash2(seed + tries * 997, j);
    const corners = [{ x: b.x, y: b.y }];
    let x = b.x, y = b.y, th = (-35 + g(3) * 40) * R;
    const n = 2 + (g(4) < 0.5 ? 1 : 0);
    let ok = true;
    for (let i = 0; i < n; i++) {
      if (i) {
        let turn = (20 + g(10 + i) * 40) * R * (g(20 + i) < 0.5 ? -1 : 1);
        let nt = th + turn;
        if (nt > 25 * R || nt < -70 * R) nt = th - turn;
        th = Math.max(-70 * R, Math.min(25 * R, nt));
      }
      const len = 40 + g(30 + i) * 45;
      x += side * len * Math.cos(th); y += dir * len * Math.sin(th);
      corners.push({ x: x, y: y });
      if (dir * (y - limitY) > 0) { ok = false; break; }
    }
    if (!ok) continue;
    const r0 = (P.r0 + (P.r1 - P.r0) * u) * 0.62, r1 = Math.max(4, P.r1 * 0.75);
    const L = forLimbFromCorners(P.wx, P.kind, P.tree, corners, seed, r0, r1, 1);
    L.parent = P; L.rot = P.rot;
    return L;
  }
  return null;
}
function forMakeLimb(wx, kind, tipY, seed, rotP, mirror) {
  const gY = forFloorY(), h = k => hash2(seed, k);
  const tree = ['oak', 'maple', 'redwood'][Math.floor(h(1) * 3)];
  // shaped like a bonsai or an old apple tree: straight sections that turn sharply, alternating a steep drop
  // (or climb) leaning toward the tip with a shallower run, every turn between 20 and 60 degrees; it ends in a
  // shallow run out to the tip at the gap's edge, the nearest point of the limb to the gap
  const tip = { x: wx - 30 - h(3) * 40, y: tipY };
  const dir = kind === 'hang' ? 1 : -1;   // +1: growing down toward the gap
  const rootY = kind === 'hang' ? -50 : gY + 50, D = Math.abs(tip.y - rootY);
  const V = 2 + (h(4) < 0.55 ? 1 : 0), R = Math.PI / 180;
  const steepA = [], runB = [], runL = [];
  for (let i = 0; i < V; i++) {
    const a = (8 + h(50 + i) * 24) * R;                         // a drop's lean off the vertical
    let b = (12 + h(56 + i) * 30) * R;                          // a run's tilt off the level
    const turn = Math.PI / 2 - a - b;                           // keep each turn between 20 and 60 degrees
    if (turn > 60 * R) b += turn - 60 * R; else if (turn < 20 * R) b -= 20 * R - turn;
    steepA.push(a); runB.push(b); runL.push(35 + h(62 + i) * 45);
  }
  let runDy = runL.reduce((sum, L, i) => sum + L * Math.tan(runB[i]), 0);
  if (runDy > D * 0.55) { const k = D * 0.55 / runDy; for (let i = 0; i < V; i++) runL[i] *= k; runDy = D * 0.55; }
  const wts = []; let wsum = 0;
  for (let i = 0; i < V; i++) { const w = 0.6 + h(68 + i); wts.push(w); wsum += w; }
  // walk from the root toward the gap (leftward, or rightward for a mirrored limb), then shift it all so it ends at the tip
  const corners = [{ x: 0, y: 0 }], sx = mirror ? -1 : 1;
  let x = 0, y = 0;
  for (let i = 0; i < V; i++) {
    const dy = (D - runDy) * wts[i] / wsum;
    x -= sx * dy * Math.tan(steepA[i]); y += dy; corners.push({ x: x, y: y });
    x -= sx * runL[i]; y += runL[i] * Math.tan(runB[i]); corners.push({ x: x, y: y });
  }
  const end = corners[corners.length - 1];
  corners.forEach(c => { c.x += tip.x - end.x; c.y = rootY + dir * c.y; });
  corners[corners.length - 1].y = tip.y;
  const rot = rotP && h(8) < rotP ? 0.25 + h(9) * 0.45 : 0;
  const L = forLimbFromCorners(wx, kind, tree, corners, seed, 22 + h(5) * 10, 7 + h(6) * 3, 0);
  L.rot = rot; L.mirror = !!mirror;
  return L;
}
// the rest of a limb from its corners (root first): bevelled elbows, ragged edge, knots, stubs, twigs, extent
function forLimbFromCorners(wx, kind, tree, corners, seed, r0, r1, small) {
  const h = k => hash2(seed, k);
  // bevel each elbow so the bark turns the corner cleanly; note where the elbows are for the leaf pads
  const pts = [corners[0]], elbows = [];
  for (let i = 1; i < corners.length - 1; i++) {
    const a = corners[i - 1], c = corners[i], b = corners[i + 1];
    const la = Math.hypot(a.x - c.x, a.y - c.y) || 1, lb = Math.hypot(b.x - c.x, b.y - c.y) || 1;
    const ka = Math.min(0.35, 14 / la), kb = Math.min(0.35, 14 / lb);
    pts.push({ x: c.x + (a.x - c.x) * ka, y: c.y + (a.y - c.y) * ka });
    pts.push({ x: c.x + (b.x - c.x) * kb, y: c.y + (b.y - c.y) * kb });
    elbows.push(pts.length - 1);
  }
  pts.push(corners[corners.length - 1]);
  const bump = pts.map((p, i) => 0.88 + h(70 + i) * 0.28);
  const knots = [], nk = 1 + Math.floor(h(80) * 3);
  for (let i = 0; i < nk; i++) knots.push({ u: 0.12 + h(81 + i) * 0.6, o: (h(85 + i) - 0.5) * 0.9, r: 0.22 + h(89 + i) * 0.14 });
  const stubs = [], ns = Math.floor(h(90) * 2.6);
  for (let i = 0; i < ns; i++) stubs.push({ u: 0.15 + h(91 + i) * 0.5, side: h(94 + i) < 0.5 ? -1 : 1, len: 10 + h(97 + i) * 12 });
  const cum = [0];
  let len = 0;
  for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); cum.push(len); }
  const elbowU = elbows.map(k => cum[k] / len);
  const twigs = [], nt = small ? 1 + Math.floor(h(7) * 2) : 2 + Math.floor(h(7) * 3);
  for (let i = 0; i < nt; i++) twigs.push({ u: 0.3 + h(10 + i) * 0.55, side: h(20 + i) < 0.5 ? -1 : 1, len: 24 + h(30 + i) * 36, bend: (h(40 + i) - 0.5) * 0.8,
    fork: 0.4 + h(60 + i) * 0.3, flen: 0.4 + h(64 + i) * 0.3, fside: h(68 + i) < 0.5 ? -1 : 1 });
  let minX = Infinity, maxX = -Infinity;
  pts.forEach(p => { minX = Math.min(minX, p.x - 100); maxX = Math.max(maxX, p.x + 100); });
  return { wx: wx, kind: kind, tree: tree, pts: pts, cum: cum, len: len, r0: r0, r1: r1, twigs: twigs, elbowU: elbowU, bump: bump, knots: knots, stubs: stubs,
    rot: 0, lit: false, burn: 0, gone: false, noHit: false, seed: seed, minX: minX, maxX: maxX };
}
// a point on the limb at u (0 root, 1 tip), world x; its normal points into the open gap
function forLimbAt(L, u) {
  const s = Math.max(0, Math.min(1, u)) * L.len;
  let i = 1;
  while (i < L.pts.length - 1 && L.cum[i] < s) i++;
  const a = L.pts[i - 1], b = L.pts[i];
  const seg = (L.cum[i] - L.cum[i - 1]) || 1, k = (s - L.cum[i - 1]) / seg;
  const tx = (b.x - a.x) / seg, ty = (b.y - a.y) / seg;
  let nx = -ty, ny = tx;
  if ((L.kind === 'hang' && ny < 0) || (L.kind === 'rise' && ny > 0)) { nx = -nx; ny = -ny; }
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, tx: tx, ty: ty, nx: nx, ny: ny, r: L.r0 + (L.r1 - L.r0) * u };
}
function forLimbHits(L, x, y, rr) {
  const s = forest.scroll;
  for (let i = 1; i < L.pts.length; i++) {
    const a = L.pts[i - 1], b = L.pts[i];
    const rad = L.r0 + (L.r1 - L.r0) * (L.cum[i - 1] / L.len);
    if (distToSeg(x, y, a.x - s, a.y, b.x - s, b.y) < rad + rr) return true;
  }
  return false;
}
function forSpawn() {
  const F = forest;
  if (F.hulkWait) { F.nextLimb = Math.max(F.nextLimb, F.scroll + width + 260); return; }   // the clearing: no limbs
  // limbs are made well ahead (FOR_LOOKAHEAD): a mirrored limb or a side branch reaches back a long way from its tip,
  // and must not pop into view
  while (F.nextLimb < F.scroll + width + FOR_LOOKAHEAD) {
    const wx = F.nextLimb;
    const keepOut = (F.stump && wx > F.stump.wx - 560 && wx < F.stump.wx + 900) || (F.owlSite && wx > F.owlSite.wx - 420 && wx < F.owlSite.wx + 330);
    if (!keepOut) forMakeBoughs(wx);
    const g = FOR_GAP[F.lvl];
    F.nextLimb += g[0] + hash2(Math.floor(wx), 9) * g[1];
  }
  F.limbs = F.limbs.filter(L => !L.gone && L.maxX - F.scroll > -40);
}
// a site coming in (the stump, the owlbear's tree): drop the limbs not yet on screen that would crowd it
function forClearZone(x0, x1) {
  const F = forest, edge = F.scroll + width + 10;
  F.limbs = F.limbs.filter(L => !(L.minX > edge && L.wx > x0 && L.wx < x1));
  F.creatures = F.creatures.filter(c => !c.limb || F.limbs.includes(c.limb));
  F.hearts = F.hearts.filter(h => !(h.wx > edge && h.wx > x0 && h.wx < x1));
}
function forUpdateLimbs() {
  const F = forest;
  const half = dragon.size / 2 - 8;
  for (const L of F.limbs) {
    if (L.gone) continue;
    if (L.bloom !== undefined && L.bloom < 1) {   // blossoms opening
      if (L.bloomWait > 0) L.bloomWait--;
      else {
        L.bloom = Math.min(1, L.bloom + 1 / 70);
        if (F.t % 4 === 0 && L.minX - F.scroll < width) {
          const p = forLimbAt(L, 0.4 + Math.random() * 0.6);
          particles.push({ x: p.x - F.scroll + (Math.random() - 0.5) * 50, y: p.y - p.r - 10, vx: (Math.random() - 0.5) * 1.2, vy: -0.4 - Math.random() * 0.8, size: 2 + Math.random() * 2, life: 40, color: FOR_BLOSSOM_COLS[L.bloomCol][Math.random() < 0.5 ? 0 : 1] });
        }
      }
    }
    if (L.lit) {
      L.burn += 1 / FOR_LIMB_BURN;
      if (F.t % 3 === 0) {
        const p = forLimbAt(L, Math.random());
        particles.push({ x: p.x - F.scroll + (Math.random() - 0.5) * p.r, y: p.y + (Math.random() - 0.5) * p.r, vx: (Math.random() - 0.5) * 1.2, vy: -1 - Math.random() * 2, size: 2 + Math.random() * 3, life: 22 + Math.random() * 14, color: Math.random() < 0.5 ? '#ff9f43' : '#ffd45e' });
      }
      if (L.burn >= 1) { forLimbFall(L); continue; }
    }
    if (L.noHit || L.maxX - F.scroll < dragon.x - 60 || L.minX - F.scroll > dragon.x + 60) continue;
    if (forLimbHits(L, dragon.x, dragon.y, half)) {
      if (forHitDragon(L.wx - F.scroll + 60)) {
        L.noHit = true;
        const p = forLimbAt(L, 0.8);
        for (let i = 0; i < 10; i++) particles.push({ x: dragon.x, y: dragon.y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, size: 2 + Math.random() * 3, life: 30, color: i % 2 ? '#5a9a3f' : '#6b4a2e', gravity: 0.15 });
        dragon.velocity = p.y < dragon.y ? 2 : -3;
      }
      if (state !== 'PLAYING') return;
    }
  }
}
// a burned limb breaks off and falls in burning pieces
function forLimbFall(L) {
  const F = forest;
  L.gone = true;
  const tip = forLimbAt(L, 0.85);
  const r = addScore(FOR_PTS.limb);
  floatingTexts.push({ x: Math.max(10, Math.min(width - 170, tip.x - F.scroll - 40)), y: tip.y, text: 'BLIGHT BURNED +' + r.totalPts, color: '#ffb347', alpha: 1.0, vy: -1.0 });
  sound.collapseBoom();
  for (let k = 0; k < 16; k++) {
    const p = forLimbAt(L, 0.2 + k / 20);
    particles.push({ x: p.x - F.scroll, y: p.y, vx: (Math.random() - 0.5) * 3, vy: -1 + Math.random() * 2, size: 4 + Math.random() * 6, life: 50 + Math.random() * 30, color: ['#2a1a12', '#ff7a30', '#4a2a1a', '#ffd45e'][k % 4], gravity: 0.25 });
  }
  F.creatures.forEach(c => { if (c.limb === L && !c.dead) forKillCreature(c, true); });
  if (L.kids) L.kids.forEach(K => { if (!K.gone) forLimbFall(K); });   // its side branches fall with it
  // with the blight burned out, the healthy limbs nearby burst into blossom
  let bloomed = 0;
  F.limbs.forEach(M => {
    if (M.gone || M === L || M.bloom !== undefined || M.rot >= FOR_ROT_BURN || Math.abs(M.wx - L.wx) > FOR_BLOOM_RANGE) return;
    M.bloom = 0; M.bloomWait = 10 + Math.floor(Math.random() * 40); M.bloomCol = Math.floor(Math.random() * 5);
    bloomed++;
  });
  if (bloomed) {
    sound.magicShimmer(0.8, 0.18);
    const r = addScore(FOR_PTS.bloom * bloomed);
    floatingTexts.push({ x: Math.max(10, Math.min(width - 170, tip.x - F.scroll - 30)), y: tip.y - 26, text: 'THE WOOD BLOSSOMS +' + r.totalPts, color: '#ffc2d6', alpha: 1.0, vy: -0.9 });
  }
}

// ---- blight creatures ----
function forAddCreature(kind, L) {
  const F = forest, K = FOR_KINDS[kind];
  const c = { kind: kind, limb: L, u: 0.5 + hash2(L.seed, 62) * 0.38, dir: hash2(L.seed, 63) < 0.5 ? -1 : 1, crawl: 0.35 + hash2(L.seed, 64) * 0.5,
    state: 'limb', hp: K.hp, r: K.r, cool: 50, shoot: 100 + hash2(L.seed, 65) * 120, open: 0, t: 0, seed: L.seed, flash: 0, x: 0, y: 0, vx: 0, vy: 0, ang: 0, dead: false };
  forPlaceOnLimb(c);
  F.creatures.push(c);
  return c;
}
function forPlaceOnLimb(c) {
  const p = forLimbAt(c.limb, c.u), off = p.r + c.r * 0.55;
  c.x = p.x - forest.scroll + p.nx * off;
  c.y = p.y + p.ny * off;
  c.ang = Math.atan2(p.ny, p.nx) + Math.PI / 2;
}
// thornlings dropped by the blighted dryad (blight-dryad.js): they fall and leap at him from the air
function forAddDropper(x, y, vx, vy) {
  const K = FOR_KINDS.thorn;
  const c = { kind: 'thorn', limb: null, u: 0, dir: 1, crawl: 0, state: 'drop', hp: K.hp, r: K.r, cool: 18, shoot: 999, open: 0, t: 0, seed: Math.floor(Math.random() * 1e6),
    flash: 0, x: x, y: y, vx: vx, vy: vy, ang: 0, dead: false };
  forest.creatures.push(c);
  return c;
}
function forUpdateCreatures(speed) {
  const F = forest, gY = forFloorY();
  for (const c of F.creatures) {
    if (c.dead) continue;
    c.t++;
    if (c.flash > 0) c.flash--;
    if (c.cool > 0) c.cool--;
    if (c.shoot > 0) c.shoot--;
    if (c.state === 'limb') {
      const L = c.limb;
      if (!L || L.gone) { c.state = 'fall'; c.vx = 0; c.vy = 0; continue; }
      if (c.kind !== 'bloom') {
        c.u += c.dir * c.crawl / L.len;
        if (c.u > 0.95) { c.u = 0.95; c.dir = -1; }
        if (c.u < 0.4) { c.u = 0.4; c.dir = 1; }
      }
      L.rot = Math.min(1, L.rot + FOR_KINDS[c.kind].rot);   // it rots the limb it walks on
      forPlaceOnLimb(c);
      if (c.x > width + 40) continue;
      if (!F.said[c.kind] && c.x < width - 30 && F.phase === 'play') { F.said[c.kind] = true; showKhaleesiBanner(FOR_LINES[c.kind], 260); }
      const dx = dragon.x - c.x, dy = dragon.y - c.y, d = Math.hypot(dx, dy);
      if (c.kind === 'bloom') forUpdateBloom(c, d);
      else if (c.cool <= 0 && d < FOR_LEAP_RANGE * (c.kind === 'brute' ? 1.2 : 1) && c.x > dragon.x - 10) forLeap(c);
      else if (c.shoot <= 0 && c.x < width - 10 && c.x > dragon.x + 50 && d < 380) forShoot(c);
      // touching one on its limb costs a heart too
      if (d < c.r + dragon.size / 2 - 10) forHitDragon(c.x);
    } else {
      c.vy += c.state === 'drop' ? 0.16 : 0.25;
      if (c.state === 'drop') c.vx *= 0.97;
      c.x += c.vx; c.y += c.vy;
      if (c.state === 'limb') continue;
      const d = Math.hypot(dragon.x - c.x, dragon.y - c.y);
      if (c.state === 'drop' && c.cool <= 0 && d < 230 && c.y > 40) forLeap(c);
      if ((c.state === 'air' || c.state === 'drop') && d < c.r + dragon.size / 2 - 8) {
        forHitDragon(c.x);
        c.state = 'fall'; c.vx = 2; c.vy = -2;
      }
      if (c.y > gY - 4) {
        c.dead = true;
        for (let i = 0; i < 6; i++) particles.push({ x: c.x, y: gY - 4, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, size: 2 + Math.random() * 2, life: 20, color: '#3a2440' });
      }
    }
    if (state !== 'PLAYING') return;
  }
  F.creatures = F.creatures.filter(c => !c.dead && c.x > -80 && c.y < height + 40);
}
function forLeap(c) {
  const T = c.kind === 'brute' ? 32 : 26, g = 0.25;
  const tx = dragon.x + dragon.vx * 4, ty = dragon.y + Math.max(-2, Math.min(2, dragon.velocity)) * T * 0.3;
  c.vx = (tx - c.x) / T;
  c.vy = (ty - c.y) / T - 0.5 * g * T;
  c.state = 'air';
  c.cool = 999;
  sound.spiderHiss();
}
function forShoot(c) {
  const F = forest;
  const n = c.kind === 'brute' ? 3 : 1, sp = F.lvl >= 2 ? 4.0 : 3.4;
  const ang = Math.atan2(dragon.y - c.y, dragon.x - c.x);
  for (let k = 0; k < n; k++) {
    const a = ang + (k - (n - 1) / 2) * 0.24;
    F.thorns.push({ x: c.x, y: c.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 200 });
  }
  c.shoot = (F.lvl >= 2 ? 150 : 210) + Math.random() * 110;
  c.flash = Math.max(c.flash, 3);
  sound.thornShot();
}
// a rotten bloom swells open, then spits a spread of spores that drift after him
function forUpdateBloom(c, d) {
  const F = forest;
  if (c.shoot <= 0 && c.x < width - 10 && c.x > dragon.x + 40 && d < 420) {
    c.open = Math.min(1, c.open + 1 / 50);
    if (c.open >= 1) {
      const ang = Math.atan2(dragon.y - c.y, dragon.x - c.x);
      for (let k = 0; k < 5; k++) {
        const a = ang + (k - 2) * 0.26;
        F.spores.push({ x: c.x, y: c.y, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.8, life: 300, r: 7, t: Math.random() * 6 });
      }
      c.shoot = 230 + Math.random() * 80;
      sound.spawnWail(0.18);
    }
  } else c.open = Math.max(0, c.open - 1 / 30);
}
function forDamageCreature(c, n) {
  c.hp -= n;
  c.flash = 6;
  if (c.hp <= 0) forKillCreature(c, true);
  else for (let i = 0; i < 3; i++) particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, size: 2 + Math.random() * 2, life: 14, color: '#d8ff6a' });
}
function forKillCreature(c, burned, byOwl) {
  const F = forest;
  if (c.dead) return;
  c.dead = true;
  const K = FOR_KINDS[c.kind];
  const r = addScore(byOwl ? FOR_PTS.owlKill : K.pts);
  floatingTexts.push({ x: Math.max(6, Math.min(width - 150, c.x - 20)), y: c.y - 16, text: (byOwl ? 'OWLBEAR! +' : '+') + r.totalPts, color: byOwl ? '#e8c27a' : '#d8ff6a', alpha: 1.0, vy: -1.2 });
  sound.spiderSquish();
  for (let i = 0; i < 14; i++) particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.7) * 5, size: 2 + Math.random() * 4, life: 24 + Math.random() * 18,
    color: burned ? ['#ff9f43', '#3a2440', '#ffd45e', '#2a1a20'][i % 4] : ['#3a2440', '#7fae4a', '#2a1a20'][i % 3], gravity: 0.12 });
  if ((F.phase === 'play' || F.phase === 'tree') && Math.random() < K.heart) {
    const ty = c.limb ? c.y + (c.limb.kind === 'hang' ? 46 : -46) : c.y;
    F.hearts.push({ wx: c.x + F.scroll, y: c.y, ty: Math.max(70, Math.min(forFloorY() - 70, ty)), bob: 0 });
  }
}
function forUpdateShots() {
  const F = forest, gY = forFloorY();
  F.thorns.forEach(th => {
    th.x += th.vx; th.y += th.vy; th.life--;
    if (Math.hypot(th.x - dragon.x, th.y - dragon.y) < dragon.size / 2 - 8) { th.life = 0; forHitDragon(th.x); }
    if (th.y > gY || th.x < -20 || th.x > width + 40 || th.y < -20) th.life = 0;
  });
  F.thorns = F.thorns.filter(th => th.life > 0);
  F.spores.forEach(sp => {
    sp.t += 0.1;
    const dx = dragon.x - sp.x, dy = dragon.y - sp.y, d = Math.hypot(dx, dy) || 1;
    sp.vx += dx / d * 0.03; sp.vy += dy / d * 0.03;
    const v = Math.hypot(sp.vx, sp.vy);
    if (v > 2.1) { sp.vx *= 2.1 / v; sp.vy *= 2.1 / v; }
    sp.x += sp.vx - (F.phase === 'boss' ? 0 : 0.6); sp.y += sp.vy + Math.sin(sp.t) * 0.3;
    sp.life--;
    if (d < sp.r + dragon.size / 2 - 10) { sp.life = 0; forHitDragon(sp.x); }
    if (sp.y > gY) sp.life = 0;
  });
  F.spores = F.spores.filter(sp => sp.life > 0);
}
// his fire: creatures and spores, then the limbs (only the rotted ones catch)
function forFlames() {
  const F = forest, s = F.scroll;
  flames.forEach(f => {
    if (f.life <= 0) return;
    if (F.hulk && !F.hulk.dead) {
      const c = forHulkCenter(F.hulk);
      if (Math.hypot(f.x - c.x, f.y - c.y) < FOR_HULK.r * 0.98) { f.life = 0; forDamageHulk(1); return; }
    }
    for (const c of F.creatures) {
      if (c.dead || Math.hypot(f.x - c.x, f.y - c.y) > c.r + 7) continue;
      f.life = 0;
      forDamageCreature(c, 1);
      return;
    }
    for (const sp of F.spores) {
      if (sp.life <= 0 || Math.hypot(f.x - sp.x, f.y - sp.y) > sp.r + 6) continue;
      f.life = 0; sp.life = 0;
      addScore(FOR_PTS.spore);
      for (let i = 0; i < 6; i++) particles.push({ x: sp.x, y: sp.y, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, size: 2 + Math.random() * 2, life: 16, color: '#e6ff8a' });
      return;
    }
    for (const L of F.limbs) {
      if (L.gone || f.x < L.minX - s || f.x > L.maxX - s) continue;
      if (!forLimbHits(L, f.x, f.y, 2)) continue;
      f.life = 0;
      if (L.lit) L.burn = Math.min(1, L.burn + 0.01);
      else if (L.rot >= FOR_ROT_BURN) { L.lit = true; sound.fireRoar(); }
      else {
        // healthy wood: the flame dies in a puff of steam and sparks
        F.fizzles++;
        if (F.fizzles > 24 && F.phase === 'play') forSayOnce('bark', FOR_LINES.bark, 240);
        if (Math.random() < 0.5) particles.push({ x: f.x, y: f.y, vx: -0.5 + Math.random(), vy: -0.6 - Math.random(), size: 3 + Math.random() * 3, life: 22, color: 'rgba(220,220,210,0.7)' });
        if (Math.random() < 0.3) particles.push({ x: f.x, y: f.y, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, size: 1.5, life: 10, color: '#ffd45e' });
      }
      return;
    }
  });
}
function forTakeHeart(h) {
  const F = forest, sx = h.wx - F.scroll;
  h.taken = true;
  sound.heartPickup();
  if (lives < maxLives) { lives++; updateHeartsDisplay(); }
  const r = addScore(20);
  floatingTexts.push({ x: Math.max(6, sx - 20), y: h.y - 20, text: '+1 HEART +' + r.totalPts, color: '#ff6b81', alpha: 1.0, vy: -1.2 });
  for (let p = 0; p < 12; p++) particles.push({ x: sx, y: h.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 3 + Math.random() * 3, life: 25, color: '#ff3838' });
}
function forUpdateHearts() {
  const F = forest;
  F.hearts.forEach(h => {
    if (h.carried) return;   // in the owlbear's beak: forUpdateOwl() moves it
    h.bob += 0.06;
    h.y += (h.ty + Math.sin(h.bob) * 6 - h.y) * 0.05;
    const sx = h.wx - F.scroll;
    if (!h.taken && Math.hypot(sx - dragon.x, h.y - dragon.y) < dragon.size / 2 + 16) forTakeHeart(h);
  });
  F.hearts = F.hearts.filter(h => !h.taken && (h.carried || h.wx - F.scroll > -40));
}
// leaves (and in the rotting wood, black flakes of blight) drifting down through the light
// they float everywhere: drifting slowly down and across, fluttering and flipping over, nearer ones bigger and faster
const FOR_LEAF_MAX = 120;
function forNewLeaf(x, y) {
  const z = 0.45 + Math.random() * 0.9;
  return { x: x, y: y, z: z, vx: (-0.2 - Math.random() * 0.5) * z, vy: (0.25 + Math.random() * 0.35) * z, ph: Math.random() * 6, rot: Math.random() * 6,
    spin: (Math.random() - 0.5) * 0.06, flip: Math.random() * 6, k: Math.random() };
}
function forUpdateLeaves(speed) {
  const F = forest, gY = forFloorY();
  if (!F.leaves.length) for (let i = 0; i < FOR_LEAF_MAX * 0.8; i++) F.leaves.push(forNewLeaf(Math.random() * width, Math.random() * gY));
  if (F.leaves.length < FOR_LEAF_MAX && F.t % 2 === 0) {
    // new ones come in from the top, and from the right as the forest scrolls past
    F.leaves.push(Math.random() < 0.5 + Math.min(0.4, speed * 0.1) ? forNewLeaf(width + 10, Math.random() * gY) : forNewLeaf(Math.random() * (width + 60), -10));
  }
  F.leaves.forEach(l => {
    l.ph += 0.035; l.flip += 0.05 + l.z * 0.02; l.rot += l.spin + Math.sin(l.ph) * 0.01;
    l.x += l.vx + Math.sin(l.ph) * 0.7 * l.z - speed * 0.35 * l.z; l.y += l.vy + Math.cos(l.ph * 1.3) * 0.25;
  });
  F.leaves = F.leaves.filter(l => l.y < gY + 10 && l.x > -20 && l.x < width + 40);
}

// ---- weather: rain showers (now and then with lightning), drifting banks of fog, and lakes on the forest floor ----
function forUpdateWeather(speed, F) {
  F = F || forest;
  const W = F.weather;
  W.clock += 1 / 60;
  if (F.phase !== 'boss' && W.clock >= W.next) {
    // the forest: a spell every 10 to 26 s; the castle levels (F.rare): one now and then, a minute or more apart
    const r = Math.random(), dur = F.rare ? 14 + Math.random() * 8 : 14 + Math.random() * 12;
    W.rainT = r < 0.5 || r >= 0.82 ? 0.6 + Math.random() * 0.4 : 0;   // rain, fog, or both
    W.fogT = r >= 0.5 ? (F.rare ? 0.5 + Math.random() * 0.3 : 0.6 + Math.random() * 0.4) : 0;
    W.end = W.clock + dur;
    W.next = W.end + (F.rare ? 70 + Math.random() * 110 : 10 + Math.random() * 16);
  }
  if (W.clock >= W.end) { W.rainT = 0; W.fogT = 0; }
  W.rain += (W.rainT - W.rain) * 0.008;
  W.fog += (W.fogT - W.fog) * 0.008;
  if (W.rain < 0.002 && !W.rainT) W.rain = 0;
  if (W.fog < 0.002 && !W.fogT) W.fog = 0;
  // lightning in a heavy shower, and thunder a moment later
  W.flash *= 0.88;
  if (W.rain > 0.75 && Math.random() < 1 / 480) { W.flash = 1; setTimeout(() => sound.collapseBoom(), 300 + Math.random() * 700); }
  // fog banks drift through at the height he flies
  const want = Math.round(W.fog * 6);
  if (F.fogs.length < want && (F.fogs.length < 2 || Math.random() < 0.02)) {
    const first = F.fogs.length === 0 && W.fog < 0.2;
    F.fogs.push({ x: first ? width * (0.4 + Math.random() * 0.6) : width + 220, y: forFloorY() * (0.2 + Math.random() * 0.65), r: 150 + Math.random() * 130, sp: 0.2 + Math.random() * 0.4, a: 0.5 + Math.random() * 0.5, ph: Math.random() * 6 });
  }
  F.fogs.forEach(f => { f.x -= speed * 0.75 + f.sp; f.ph += 0.01; });
  F.fogs = F.fogs.filter(f => f.x > -f.r * 1.6);
}
function forUpdateLakes() {
  const F = forest, W = F.weather;
  F.lakes = F.lakes.filter(k => k.wx1 - F.scroll > -60);
  const busy = F.hulkWait || F.hulk || (F.owlSite && !F.owlFreed && !F.owlLeft);
  if (F.phase === 'play' && !busy && W.clock >= F.nextLakeAt) {
    const wx0 = F.scroll + width + 80;
    F.lakes.push({ wx0: wx0, wx1: wx0 + FOR_LAKE_LEN[0] + Math.random() * FOR_LAKE_LEN[1], seed: Math.floor(Math.random() * 1e5) });
    F.nextLakeAt = W.clock + 34 + Math.random() * 26;
  }
}

// ---- the level ends ----
function forLevelDone() {
  const F = forest;
  if (F.lvl === 2) { startTree(true, false); return; }   // forest 3 (tree.js), then the blighted dryad
  F.clear = 1;
  F.creatures.forEach(c => { if (!c.dead) { c.dead = true; for (let i = 0; i < 8; i++) particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, size: 2 + Math.random() * 3, life: 30, color: '#3a2440' }); } });
  F.creatures = []; F.thorns = []; F.spores = [];
  const r = addScore(FOR_PTS.clear);
  floatingTexts.push({ x: width * 0.2, y: height * 0.3, text: 'WOOD CLEANSED +' + r.totalPts, color: '#d8ff6a', alpha: 1.0, vy: -0.6 });
  sound.powerup();
  showKhaleesiBanner(FOR_LINES.clear1, 260);
}
function forUpdateClear(speed) {
  const F = forest;
  F.clear++;
  forFly(speed);
  if (dragon.y + dragon.size / 2 >= forFloorY() - 2) { dragon.y = forFloorY() - dragon.size / 2 - 2; dragon.velocity = Math.min(0, dragon.velocity); }
  forUpdateLeaves(speed);
  forUpdateWeather(speed);
  F.limbs.forEach(L => { if (L.lit) { L.burn += 1 / FOR_LIMB_BURN; if (L.burn >= 1) L.gone = true; } });
  if (F.clear >= 230) startForestLevel(2, false);
}

// ---- the carry flight: the stump ----
function forStumpGeom() {
  const F = forest, gY = forFloorY();
  const h = Math.max(70, gY * 0.11);
  return { x: F.stump.wx - F.scroll, y: gY - h, w: FOR_STUMP_W, h: h };   // x: its middle
}
function forUpdateStump() {
  const F = forest;
  if (!F.stump && F.time >= F.nextStumpAt) {
    const wx = F.scroll + width + 360;
    F.stump = { wx: wx, said: false };
    forClearZone(wx - 560, wx + 900);
  }
  if (!F.stump) return;
  const g = forStumpGeom();
  if (!F.stump.said && g.x < width - 30) { F.stump.said = true; showKhaleesiBanner(FOR_LINES.drop, 320); sound.magicShimmer(1.0, 0.25); }
  // he can rest on the stump: it is solid but harmless
  const half = dragon.size / 2 - 8;
  if (Math.abs(dragon.x - g.x) < g.w / 2 + half && dragon.y + half > g.y) {
    dragon.y = g.y - half; if (dragon.velocity > 0) dragon.velocity = 0;
  }
  if (F.stump.missed) {                                // the grove's trees, up to 0.41 W past the stump, scroll off before it goes
    F.stump.missed++;
    if (g.x + width * 0.41 < -160) { F.stump = null; F.nextStumpAt = Math.max(F.nextStumpAt, F.time + 1); }
  } else if (g.x + g.w / 2 < Math.min(dragon.x - 90, -60)) {   // flown past
    F.stump.missed = 1;
    F.nextStumpAt = F.time + 5;
    showKhaleesiBanner(FOR_LINES.missed, 240);
  }
}
// the carried sword: hilt in his claws, the blade trailing back and swinging as he flies
function forCarriedSword(x, y, t, vel) {
  const a = Math.PI * 0.93 + Math.max(-0.22, Math.min(0.3, (vel || 0) * 0.035)) + Math.sin(t * 0.07) * 0.05;
  return { hx: x + 2, hy: y + 19, a: a };
}
function forDropSword() {
  const F = forest;
  if (!forCanDrop()) return;
  const g = F.stump ? forStumpGeom() : null;
  if (!g || Math.abs(dragon.x - g.x) > g.w * 0.48 || dragon.y > g.y + 4) {
    if (F.notYetCool <= 0) { F.notYetCool = 120; showKhaleesiBanner(FOR_LINES.notYet, 180); }
    return;
  }
  startGroveScene();
}

// ---- the grove (state 'FOREST', kind 'grove') ----
// Positions in the grove are offsets from the stump, in screens: after the view glides the stump sits at 0.55 W.
const FOR_GROVE_STUMP_AT = 0.55;
const FOR_DRYADS = [   // tree: where it steps out of, gather: where it stands below the branch, h: its height (of the floor line)
  { kind: 'willow', tree: -0.48, gather: -0.42, h: 0.34 },
  { kind: 'oak', tree: -0.33, gather: -0.07, h: 0.32 },
  { kind: 'birch', tree: -0.17, gather: -0.30, h: 0.30 },
  { kind: 'maple', tree: 0.27, gather: 0.20, h: 0.35 },
  { kind: 'pine', tree: 0.41, gather: 0.34, h: 0.40 },
  { kind: 'aspen', gold: true, tree: 0.14, gather: -0.20, h: 0.50 }   // Goldleaf, last and largest
];
function forGroveSx() { return forest.stump.wx - forest.scroll; }
function forGroveBranch() {   // the branch they perch on, out of the willow's trunk on the left
  const sx = forGroveSx(), gY = forFloorY();
  const y = gY * 0.3;
  return { x0: sx - 0.5 * width, x1: sx - 0.12 * width, y: y, perchX: sx - 0.27 * width, perchY: y - dragon.size / 2 + 6 };
}
function forGroveSteps() {
  return [
    { act: 'drop', frames: 120, noSkip: true },
    { act: 'perch', frames: 110 },
    { say: 'SARAI', text: FOR_LINES.sing },
    { act: 'sing' },
    { act: 'gather', frames: 180 },
    { say: 'GOLD', text: FOR_LINES.g1 },
    { say: 'SARAI', text: FOR_LINES.s1 },
    { say: 'GOLD', text: FOR_LINES.g2 },
    { act: 'grow', frames: 330, noSkip: true },
    { say: 'SARAI', text: FOR_LINES.s2 },
    { say: 'GOLD', text: FOR_LINES.g3 },
    { act: 'toLevel', frames: 80, noSkip: true }
  ];
}
function forNewScene(kind, steps, extra) {
  return Object.assign({ kind: kind, steps: steps, i: 0, t: 0, typed: 0, clock: 0, buttons: null, scroll0: forest.scroll, glide: 0, fade: 0, shake: 0, notes: [] }, extra || {});
}
function startGroveScene() {
  const F = forest;
  state = 'FOREST';
  F.carrying = false;
  isHoldingAction = false; holdTimer = 0;
  flames = [];
  invulnerableTimer = 0;
  khaleesiBannerTimer = 0;
  const c = forCarriedSword(dragon.x, dragon.y, F.t, dragon.velocity);
  F.sword = { wx: c.hx + F.scroll, y: c.hy, a: c.a, vy: 0, stuck: false };
  sound.whoosh();
  const r = addScore(FOR_PTS.drop);
  floatingTexts.push({ x: Math.max(6, dragon.x - 40), y: dragon.y - 50, text: 'SWORD DROPPED +' + r.totalPts, color: '#ffe08a', alpha: 1.0, vy: -0.8 });
  F.scene = forNewScene('grove', forGroveSteps(), { summon: 0, singCool: 0, singT: 0, grow: 0, raise: 0, gather: 0, lightK: 0,
    dryads: FOR_DRYADS.map((d, i) => Object.assign({ e: 0, walk: 0, ph: i * 1.7, seed: i * 31 + 7 }, d)), goldDone: 0 });
}
function forNext() {
  const S = forest.scene;
  S.i++; S.t = 0; S.typed = 0; S.buttons = null;
  const s = forStep();
  if (!s) return;
  if (S.kind === 'grove') {
    if (s.act === 'grow') { sound.stoneGrind(); sound.magicShimmer(3.5, 0.35); }
  } else if (S.kind === 'owl') {
    if (s.act === 'free') { sound.knightHit(); }
  } else if (S.kind === 'faerie') faeEnter(s);
  else if (S.kind === 'tree') treeEnter(s);
  else bdSceneEnter(s);
}
function updateForestScene() {
  const F = forest, S = F && F.scene, s = forStep();
  if (!S || !s) return;
  S.t++; S.clock++; F.t++;
  if (s.say) S.typed = Math.min(s.text.length, S.typed + 0.9);
  if (S.shake > 0) S.shake *= 0.9;
  if (F.fadeIn > 0) F.fadeIn--;
  S.notes.forEach(n => { n.x += n.vx; n.y += n.vy; n.vy -= 0.01; n.life--; });
  S.notes = S.notes.filter(n => n.life > 0);
  forUpdateLeaves(0);
  if (S.kind === 'grove') { if (updateGroveScene(S, s) === 'done') return; }
  else if (S.kind === 'owl') { if (updateOwlScene(S, s) === 'done') return; }
  else if (S.kind === 'faerie') { if (updateFaerieScene(S, s) === 'done') return; }
  else if (S.kind === 'tree') { if (updateTreeScene(S, s) === 'done') return; }
  else if (updateDryadScene(S, s) === 'done') return;
  if (s.frames && S.t >= s.frames && forest === F && F.scene === S) forNext();
}
function forestTap(x, y) {
  const S = forest && forest.scene, s = forStep();
  if (!S || !s) return;
  if (s.act === 'sing') { forSing(); return; }
  if (s.act === 'bite') { forBite(); return; }
  if (s.say) {
    if (S.typed < s.text.length) { S.typed = s.text.length; return; }
    if (s.choice) {
      if (x === undefined || !S.buttons) return;
      const hit = S.buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) forChoose(hit.id);
      return;
    }
    forNext();
    return;
  }
  if (s.noSkip || !s.frames) return;
  if (S.t > 30) forNext();
}
function forEase(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }

function updateGroveScene(S, s) {
  const F = forest, gY = forFloorY();
  // the view glides until the stump sits a little right of the middle
  S.glide = Math.min(1, S.glide + 1 / 100);
  F.scroll = S.scroll0 + (F.stump.wx - FOR_GROVE_STUMP_AT * width - S.scroll0) * forEase(S.glide);
  // the sword falls point first into the stump
  const W = F.sword, g = forStumpGeom();
  if (!W.stuck) {
    W.vy += 0.42; W.y += W.vy;
    W.wx += (F.stump.wx - W.wx) * 0.08;
    W.a += (Math.PI / 2 + 0.05 - W.a) * 0.1;
    const L = COL_SWORD_L * FOR_SWORD_SC;
    const tipY = W.y + Math.sin(W.a) * L;
    if (tipY >= g.y + L * 0.32) {
      W.stuck = true; W.y = g.y + L * 0.32 - Math.sin(W.a) * L;
      S.shake = 9; sound.collapseBoom(); sound.knightHit();
      for (let i = 0; i < 18; i++) particles.push({ x: g.x + (Math.random() - 0.5) * 40, y: g.y, vx: (Math.random() - 0.5) * 5, vy: -1 - Math.random() * 3, size: 2 + Math.random() * 3, life: 30, color: i % 2 ? '#b8905a' : '#6b4a2e', gravity: 0.2 });
    }
  }
  // Cyndraxx: hovers while it falls, then settles on the branch
  const B = forGroveBranch();
  if (s.act === 'drop') {
    dragon.velocity = 0;
    dragon.y += (Math.min(dragon.y, g.y - 90) - dragon.y) * 0.05 + Math.sin(S.clock * 0.08) * 0.4;
    if (S.clock % 18 === 0) { dragon.wingState = 1; sound.flap(); }
  } else {
    dragon.velocity = 0;
    dragon.x += (B.perchX - dragon.x) * 0.07;
    dragon.y += (B.perchY - dragon.y) * 0.07;
    if (Math.hypot(B.perchX - dragon.x, B.perchY - dragon.y) > 6 && S.clock % 16 === 0) { dragon.wingState = 1; sound.flap(); }
    else if (S.clock % 50 === 0) dragon.wingState = 0.4;
  }
  // singing: the dryads wake one by one, Goldleaf last
  if (S.singCool > 0) S.singCool--;
  if (S.singT > 0) S.singT--;
  const n = S.dryads.length;
  if (s.act === 'sing') {
    S.summon = Math.min(1, S.summon + 1 / (60 * 30));
    S.dryads.forEach((d, i) => { if (S.summon >= (i + 1) / n - 0.0001 && d.e < 1) { if (d.e === 0) { sound.stoneGrind(); S.shake = Math.max(S.shake, d.gold ? 7 : 3); } d.e = Math.min(1, d.e + 1 / (d.gold ? 120 : 80)); } });
    const gold = S.dryads[n - 1];
    if (gold.e >= 1 && ++S.goldDone > 50) { forNext(); return; }
  }
  if (s.act === 'gather') S.gather = forEase(S.t / 160);
  if (s.act === 'grow') {
    S.raise = Math.min(1, S.raise + 1 / 40);
    S.grow = forEase((S.t - 40) / 260);
    S.lightK = Math.min(1, S.t / 60) * (1 - Math.max(0, (S.t - 280) / 50));
    if (S.t > 40 && S.t < 300) S.shake = Math.max(S.shake, 2 + 3 * Math.sin(S.grow * Math.PI));
    if (S.t % 45 === 0 && S.t > 40 && S.t < 300) sound.collapseBoom();
    if (S.t > 40 && S.t % 3 === 0) particles.push({ x: g.x + (Math.random() - 0.5) * 220, y: gY * (0.2 + Math.random() * 0.6), vx: (Math.random() - 0.5) * 1.5, vy: -0.4 - Math.random(), size: 2 + Math.random() * 3, life: 50, color: Math.random() < 0.5 ? '#ffe36e' : '#b8ff8a' });
  } else if (S.raise > 0 && s.act !== 'grow') S.raise = Math.max(0, S.raise - 1 / 40);
  S.dryads.forEach(d => { d.ph += 0.03; });
  if (s.act === 'toLevel') {
    S.fade = Math.min(1, S.t / 70);
    if (S.t >= s.frames) { startForestLevel(1, false); return 'done'; }
  }
  return null;
}
function forSing() {
  const S = forest.scene;
  if (!forCanSing() || S.singCool > 0) return;
  S.singCool = 14; S.singT = 30; awCount('song');
  S.summon = Math.min(1, S.summon + 0.075);
  playSingChime();
  const r = addScore(FOR_PTS.sing);
  floatingTexts.push({ x: dragon.x - 10, y: dragon.y - 50, text: '♪ +' + r.totalPts, color: '#bfe6ff', alpha: 1.0, vy: -1.0 });
  dragon.wingState = 1;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i - 3.5) * 0.3, sp = 1.0 + Math.random() * 1.1;
    S.notes.push({ x: dragon.x + 14, y: dragon.y - 26, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 90,
      glyph: i % 4 === 2 ? '♥' : ['♪', '♫', '♩'][i % 3], color: i % 4 === 2 ? '#ff8ab0' : ['#ffffff', '#fff3a0', '#c8ffb0'][i % 3] });
  }
}

// ---- the owlbear (forest 2) ----
function forOwlGeom() {
  const F = forest, gY = forFloorY(), tx = F.owlSite.wx - F.scroll, tw = 100;
  const by = gY * 0.34, bx1 = tx - tw / 2 + 6, bx0 = bx1 - 175;
  return { tx: tx, tw: tw, by: by, bt: 11, bx0: bx0, bx1: bx1, perchX: bx0 + 60, perchY: by - 11 - dragon.size / 2 + 8, owlX: tx - tw / 2 - 58, gY: gY };
}
function forUpdateOwlSite() {
  const F = forest;
  if (F.lvl !== 1) return;
  if (F.owlFreed || F.owlLeft) { if (F.owlSite && forOwlGeom().tx < -320) F.owlSite = null; return; }
  if (!F.owlSite && F.time >= F.nextOwlAt) {
    const wx = F.scroll + width + 400;
    F.owlSite = { wx: wx, said: false };
    forClearZone(wx - 420, wx + 330);
  }
  if (!F.owlSite) return;
  const g = forOwlGeom(), half = dragon.size / 2 - 8;
  if (!F.owlSite.said && g.tx < width + 40) { F.owlSite.said = true; showKhaleesiBanner(FOR_LINES.owlSee, 300); sound.magicShimmer(1.0, 0.25); }
  const onBranch = dragon.x + half > g.bx0 && dragon.x - half < g.bx1 && dragon.y + half > g.by - g.bt - 6 && dragon.y - half < g.by + g.bt;
  const onTrunk = dragon.x + half > g.tx - g.tw / 2 && dragon.x - half < g.tx + g.tw / 2;
  if (onBranch || onTrunk) { startOwlScene(); return; }
  if (g.tx < -320) {                                  // flown past, and off the screen
    F.owlSite = null;
    F.nextOwlAt = F.time + 5;
    showKhaleesiBanner(FOR_LINES.owlMissed, 240);
  }
}
function startOwlScene() {
  const F = forest, g = forOwlGeom();
  state = 'FOREST';
  isHoldingAction = false; holdTimer = 0;
  flames = []; F.thorns = []; F.spores = [];
  invulnerableTimer = 0;
  khaleesiBannerTimer = 0;
  sound.score();
  const r = addScore(FOR_PTS.land);
  floatingTexts.push({ x: Math.max(6, g.bx0), y: g.by - 60, text: 'LANDED +' + r.totalPts, color: '#ffe08a', alpha: 1.0, vy: -0.8 });
  // five blighted vines hold it to the trunk: where each meets the owlbear (offsets from its feet) and the trunk
  const vines = [[-34, -50, 0.30], [-6, -66, 0.42], [20, -44, 0.55], [-20, -18, 0.75], [14, -10, 0.88]].map(v => ({ ox: v[0], oy: v[1], ty: v[2], cut: false, slack: 0 }));
  F.scene = forNewScene('owl', [
    { act: 'land', frames: 80 },
    { say: 'SARAI', text: FOR_LINES.owlAsk, choice: [
      { id: 'free', label: 'FREE HER', col: '#27ae60', edge: '#1b7a43' },
      { id: 'leave', label: 'LEAVE HER', col: '#5a5566', edge: '#2e2b36' }
    ] }
  ], { vines: vines, bitten: 0, biteT: 0, allCut: 0, rise: 0, roar: 0 });
}
function forOwlFreeSteps() {
  return [
    { say: 'SARAI', text: FOR_LINES.owl1 },
    { act: 'bite' },
    { act: 'free', frames: 180, noSkip: true },
    { say: 'SARAI', text: FOR_LINES.owl2 },
    { act: 'resume', frames: 50, noSkip: true }
  ];
}
function forOwlLeaveSteps() {
  return [
    { say: 'SARAI', text: FOR_LINES.owlLeave },
    { act: 'leave', frames: 50, noSkip: true }
  ];
}
// the owlbear's choice: FREE HER (R key) or LEAVE HER (L key)
function forChoose(id) {
  const S = forest.scene;
  if (S.kind === 'faerie') { faeChoose(id); return; }
  sound.score();
  S.steps = S.steps.slice(0, S.i + 1).concat(id === 'free' ? forOwlFreeSteps() : forOwlLeaveSteps());
  forNext();
}
function forestKey(code) {
  const S = forest && forest.scene, s = forStep();
  if (!S || !s || !s.choice || S.typed < s.text.length) return false;
  if (code !== 'KeyR' && code !== 'KeyL') return false;
  forChoose(s.choice[code === 'KeyR' ? 0 : 1].id);   // the first button, or the second
  return true;
}
function forOwlVineMid(g, v) {   // the middle of a vine (screen), where he bites it
  const ax = g.owlX + v.ox, ay = g.gY + v.oy;
  const bx = g.tx - g.tw / 2 + 4, by = g.gY - g.gY * 0.42 * v.ty * 0.6 - 10;
  return { x: (ax + bx) / 2, y: (ay + by) / 2, ax: ax, ay: ay, bx: bx, by: by };
}
function updateOwlScene(S, s) {
  const F = forest, gY = forFloorY();
  S.glide = Math.min(1, S.glide + 1 / 70);
  F.scroll = S.scroll0 + (F.owlSite.wx - 0.74 * width - S.scroll0) * forEase(S.glide);
  const g = forOwlGeom();
  dragon.velocity = 0;
  if (S.biteT > 0) S.biteT--;
  S.vines.forEach(v => { if (v.cut) v.slack = Math.min(1, v.slack + 0.04); });
  if (s.act === 'land' || s.say && (s.text === FOR_LINES.owl1 || s.text === FOR_LINES.owlAsk)) {
    dragon.x += (g.perchX - dragon.x) * 0.1; dragon.y += (g.perchY - dragon.y) * 0.1;
    if (S.clock % 40 === 0) dragon.wingState = 0.5;
  } else if (s.act === 'bite') {
    // he hovers by the next vine; each bite lunges at it
    const v = S.vines[Math.min(S.bitten, S.vines.length - 1)], m = forOwlVineMid(g, v);
    const lunge = S.biteT > 0 ? Math.sin((16 - S.biteT) / 16 * Math.PI) : 0;
    const hx = m.x - 38 + lunge * 24, hy = Math.min(gY - dragon.size / 2 - 4, m.y - 8);
    dragon.x += (hx - dragon.x) * 0.14; dragon.y += (hy - dragon.y) * 0.14;
    if (S.clock % 14 === 0) { dragon.wingState = 1; sound.flap(); }
    if (S.biteT === 8 && S.bitten < S.vines.length) {
      const cv = S.vines[S.bitten];
      cv.cut = true; S.bitten++;
      sound.vineSnap();
      const r = addScore(FOR_PTS.vine);
      floatingTexts.push({ x: Math.max(6, m.x - 30), y: m.y - 30, text: 'SNAP! +' + r.totalPts, color: '#c8ff8a', alpha: 1.0, vy: -1.0 });
      for (let i = 0; i < 12; i++) particles.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.6) * 4, size: 2 + Math.random() * 3, life: 26, color: i % 2 ? '#3a2440' : '#7fae4a', gravity: 0.2 });
      S.owlTwitch = 20;
    }
    if (S.owlTwitch > 0) S.owlTwitch--;
    if (S.bitten >= S.vines.length && S.biteT === 0 && ++S.allCut > 30) forNext();
  } else if (s.act === 'free') {
    S.rise = Math.min(1, S.t / 60);
    if (S.t === 70) { sound.owlbearRoar(); S.shake = 12; S.roar = 60; }
    if (S.roar > 0) S.roar--;
    dragon.x += (g.perchX - 20 - dragon.x) * 0.05; dragon.y += (gY * 0.3 - dragon.y) * 0.05;
    if (S.clock % 16 === 0) { dragon.wingState = 1; sound.flap(); }
  } else {
    dragon.x += (dragon.baseX + 30 - dragon.x) * 0.05; dragon.y += (height * 0.36 - dragon.y) * 0.05;
    if (S.clock % 16 === 0) { dragon.wingState = 1; sound.flap(); }
    if ((s.act === 'resume' || s.act === 'leave') && S.t >= s.frames) {
      if (s.act === 'resume') {
        F.owlFreed = true; forOwlAlly = true;
        F.owl = forNewOwl(g.owlX, gY);
        F.owl.state = 'run';
      } else { F.owlLeft = true; forOwlAlly = false; }
      F.scene = null;
      state = 'PLAYING';
      invulnerableTimer = 60;
      forCheckpoint = { lvl: F.lvl, time: F.time };
      F.cpFlash = 150;
      sound.magicShimmer(0.6, 0.2);
      return 'done';
    }
  }
  return null;
}
function forBite() {
  const S = forest.scene;
  if (!forCanBite() || S.biteT > 0) return;
  S.biteT = 16;
  sound.whoosh();
  dragon.wingState = 1;
}
function forNewOwl(x, y) { return { x: x, y: y, vx: 0, vy: 0, state: 'run', face: 1, t: 0, target: null, limb: null, lu: 0, ride: 0, cool: 30, roar: 0, run: 0, big: null, cling: 0, bigCool: 150 }; }
// the big foes he goes for: the thorn hulk, or one of the blighted dryad's sores
function forOwlBig() {
  const F = forest, H = F.hulk;
  if (H && !H.dead && (H.state === 'idle' || H.state === 'volley' || H.state === 'spawn' || H.state === 'spores' || H.state === 'return')) return { kind: 'hulk' };
  if (F.phase === 'boss' && F.boss && F.boss.hp > 0 && state === 'PLAYING') {
    const live = [];
    F.boss.sores.forEach((sr, i) => { if (sr.hp > 0) live.push(i); });
    if (live.length) return { kind: 'boss', i: live[Math.floor(Math.random() * live.length)] };
  }
  return null;
}
function forOwlBigPos(big) {
  const F = forest;
  if (big.kind === 'hulk') { const H = F.hulk; if (!H || H.dead) return null; const c = forHulkCenter(H); return { x: c.x - FOR_HULK.r * 0.45, y: c.y }; }
  const B = F.boss;
  if (!B || B.hp <= 0 || B.sores[big.i].hp <= 0) return null;
  const d = BD_SORES[big.i];
  return bdToScreen(d.x, d.y);
}
// clinging on: he claws at it until he is thrown off
function forOwlMaul(O) {
  const F = forest, big = O.big;
  if (big.kind === 'hulk') { forDamageHulk(FOR_HULK.owlDmg, true); forSayOnce('owlHulk', FOR_LINES.owlHulk, 200); return; }
  const B = F.boss, sr = B.sores[big.i];
  sr.hp -= BD_OWL_DMG; sr.hitT = Math.max(sr.hitT || 0, 6); B.heat = Math.min(1, B.heat + 0.01);
  B.hp = bdSoreHpSum(B);
  if (O.cling % 6 === 0) particles.push({ x: O.x + 14, y: O.y - 40, vx: (Math.random() - 0.5) * 4, vy: -1 - Math.random() * 2, size: 2 + Math.random() * 3, life: 18, color: Math.random() < 0.5 ? '#d8ff6a' : '#2a1a30' });
  bdSayOnce('owl', BD_LINES.owl);
  if (sr.hp <= 0) bdSoreBurned(big.i);
  if (B.hp <= 0.001) bdBeginEnd();
}
// the owlbear hunts on her own: runs the forest floor, leaps up the limbs at blight creatures and mauls them
// where her beak is (screen), for carrying a heart: drawOwlbear()'s head at (46, -66), the beak below it, at scale 0.85
function forOwlMouth(O) {
  const lift = O.state === 'leap' ? -6 : 0;
  return { x: O.x + (O.face < 0 ? -1 : 1) * 47, y: O.y - 47 + lift };
}
// does Cyndraxx touch the owlbear's body? (drawOwlbear() at 0.85: about 100 px long and 75 tall, head forward), with room to spare
function forOwlTouches(O) {
  const f = O.face < 0 ? -1 : 1, x0 = O.x + (f > 0 ? -55 : -75), x1 = O.x + (f > 0 ? 75 : 55), y0 = O.y - 95, y1 = O.y + 5;
  const r = dragon.size / 2 + 10;
  const cx = Math.max(x0, Math.min(x1, dragon.x)), cy = Math.max(y0, Math.min(y1, dragon.y));
  return Math.hypot(dragon.x - cx, dragon.y - cy) < r;
}
function forUpdateOwl(speed) {
  const O = forest.owl, F = forest, gY = forFloorY(), g = 0.32;
  O.t++;
  if (O.cool > 0) O.cool--;
  if (O.roar > 0) O.roar--;
  if (O.bigCool > 0) O.bigCool--;
  // a heart in her beak rides with him; one far from Cyndraxx he goes and fetches
  if (O.heart && (O.heart.taken || !F.hearts.includes(O.heart))) O.heart = null;
  if (O.heart && O.heart.carried) {
    const m = forOwlMouth(O); O.heart.wx = m.x + F.scroll; O.heart.y = m.y;
    // any touch between Cyndraxx and the owlbear's body hands the heart over, leaping or on the ground
    if (forOwlTouches(O)) { forTakeHeart(O.heart); O.heart = null; O.give = false; O.roar = 14; }
  }
  if (O.state === 'run') {
    O.y = Math.min(gY, forFloorAt(O.x) + 16);   // he wades through a lake
    if (O.heart && O.heart.carried) {
      // run under him, then leap up and give it to him
      O.vx = Math.max(-4.5, Math.min(4.5, (dragon.x - 20 - O.x) * 0.08));
      O.x += O.vx; O.run += 0.25 + Math.abs(O.vx) * 0.05; O.face = O.vx < -0.4 ? -1 : 1;
      if (O.cool <= 0 && Math.abs(O.x - dragon.x) < 90) {
        const T = Math.max(26, Math.min(48, (gY - dragon.y) / 7)), m = forOwlMouth(O);
        O.vx = (dragon.x + dragon.vx * T * 0.3 - (m.x - O.x) - O.x) / T;
        O.vy = (dragon.y + 10 - (m.y - O.y) - O.y) / T - 0.5 * g * T;
        O.state = 'leap'; O.give = true; O.target = null; O.face = 1; O.cool = 40;
      }
      return;
    }
    if (O.cool <= 0 && O.t % 6 === 0 && !O.heart) {
      const h = F.hearts.find(h => { const sx = h.wx - F.scroll; return !h.taken && !h.carried && sx > 30 && sx < width - 20 && Math.hypot(sx - dragon.x, h.y - dragon.y) > width * 0.4; });
      if (h) {
        const sx = h.wx - F.scroll, T = Math.max(30, Math.min(56, Math.hypot(sx - O.x, h.y - O.y) / 8)), m = forOwlMouth(O);
        O.vx = (sx - speed * T - (m.x - O.x) - O.x) / T;
        O.vy = (h.y - (m.y - O.y) - O.y) / T - 0.5 * g * T;
        O.state = 'leap'; O.heart = h; O.target = null; O.face = O.vx >= 0 ? 1 : -1;
        return;
      }
    }
    if (O.bigCool <= 0 && O.cool <= 0 && O.t % 6 === 0) {
      const big = forOwlBig(), p = big && forOwlBigPos(big);
      if (p) {
        const T = Math.max(34, Math.min(60, Math.hypot(p.x - O.x, p.y - O.y) / 9));
        O.vx = (p.x - O.x) / T; O.vy = (p.y + 30 - O.y) / T - 0.5 * g * T;
        O.state = 'leap'; O.target = null; O.big = big; O.face = O.vx >= 0 ? 1 : -1;
        sound.owlbearRoar(0.4);
        return;
      }
    }
    if (O.cool <= 0 && O.t % 6 === 0) {
      let best = null, bd = 1e9;
      F.creatures.forEach(c => {
        if (c.dead || c.state !== 'limb' || c.x < 30 || c.x > width - 30 || c.y < 60) return;
        const d = Math.abs(c.x - O.x) + Math.max(0, gY - c.y) * 0.3;
        if (d < bd) { bd = d; best = c; }
      });
      if (best && bd < width * 0.9) {
        const T = Math.max(30, Math.min(56, Math.hypot(best.x - O.x, best.y - O.y) / 9));
        const tx = best.x - speed * T, ty = best.y + 30;
        O.vx = (tx - O.x) / T;
        O.vy = (ty - O.y) / T - 0.5 * g * T;
        O.state = 'leap'; O.target = best; O.face = O.vx >= 0 ? 1 : -1;
        return;
      }
    }
    const home = F.phase === 'boss' ? width * (0.3 + 0.08 * Math.sin(O.t * 0.01)) : F.hulk ? width * (0.38 + 0.1 * Math.sin(O.t * 0.01)) : width * (0.48 + 0.22 * Math.sin(O.t * 0.008));
    O.vx = Math.max(-3, Math.min(3, (home - O.x) * 0.04));
    O.x += O.vx;
    O.run += 0.18 + Math.abs(O.vx) * 0.05;
    O.face = O.vx < -0.4 ? -1 : 1;
  } else if (O.state === 'leap' && O.big) {
    O.x += O.vx; O.y += O.vy; O.vy += g;
    const p = forOwlBigPos(O.big);
    if (p && Math.hypot(p.x - O.x, p.y - (O.y - 30)) < (O.big.kind === 'hulk' ? FOR_HULK.r * 0.8 : 50)) {
      O.state = 'cling'; O.cling = 60; O.roar = 30; sound.owlbearRoar(0.6);
    } else if (O.vy > 0 && O.y >= gY) { O.y = gY; O.state = 'run'; O.big = null; O.cool = 30; O.bigCool = 90; }
  } else if (O.state === 'cling') {
    const p = O.big && forOwlBigPos(O.big);
    if (!p || --O.cling <= 0) { O.state = 'fall'; O.vx = -4; O.vy = -5; O.big = null; O.bigCool = 240; O.cool = 30; O.face = 1; }
    else {
      O.x = p.x - 18; O.y = p.y + 34; O.face = 1;
      if (O.cling % 14 === 0) O.roar = 10;
      forOwlMaul(O);
    }
  } else if (O.state === 'leap' && (O.give || (O.heart && !O.heart.carried))) {
    O.x += O.vx; O.y += O.vy; O.vy += g;
    const m = forOwlMouth(O), h = O.heart;
    if (O.give && h) {
      if (forOwlTouches(O)) { forTakeHeart(h); O.heart = null; O.give = false; O.roar = 14; }   // she hands it over
    } else if (h && Math.hypot(m.x - (h.wx - F.scroll), m.y - h.y) < 34) {   // he snatches it out of the air
      h.carried = true; O.roar = 10; sound.owlbearRoar(0.3);
      forSayOnce('owlHeart', FOR_LINES.owlHeart, 200);
    }
    if (O.vy > 0 && O.y >= gY) { O.y = gY; O.state = 'run'; O.give = false; O.cool = 24; if (O.heart && !O.heart.carried) O.heart = null; }
  } else if (O.state === 'leap') {
    O.x += O.vx; O.y += O.vy; O.vy += g;
    const T = O.target;
    if (T && !T.dead && Math.hypot(T.x - O.x, T.y - (O.y - 30)) < 46) {
      forKillCreature(T, false, true);
      O.roar = 24; O.cool = 50;
      if (Math.random() < 0.4) sound.owlbearRoar(0.5);
      if (T.limb && !T.limb.gone) { O.state = 'ride'; O.limb = T.limb; O.lu = T.u; O.ride = 45; }
      else { O.state = 'fall'; O.vy = 0; }
      O.target = null;
    } else if (O.vy > 0 && O.y >= gY) { O.y = gY; O.state = 'run'; O.target = null; O.cool = 20; }
  } else if (O.state === 'ride') {
    const L = O.limb;
    if (!L || L.gone || --O.ride <= 0) { O.state = 'fall'; O.vy = -2; O.vx = 1; }
    else { const p = forLimbAt(L, O.lu); O.x = p.x - F.scroll + p.nx * p.r * 0.4; O.y = p.y + p.ny * p.r * 0.4 + (L.kind === 'hang' ? 60 : 0); if (O.x < 20) { O.state = 'fall'; O.vy = 0; O.vx = 2; } }
  } else if (O.state === 'fall') {
    O.x += O.vx; O.vx *= 0.97; O.y += O.vy; O.vy += g;
    if (O.y >= gY) { O.y = gY; O.state = 'run'; O.cool = 24; }
  }
  O.x = Math.max(-20, Math.min(width + 30, O.x));
}

// ---- the thorn hulk (forest 2): a clearing, and a blight creature far bigger than the rest ----
// It stands on the forest floor on the right. Attacks, in a cycle: volley (a fan of thorns, twice when hurt), leap
// (it crouches, glowing red, then leaps at him in an arc and lumbers back), spawn (thornlings shaken off its back)
// and spores. Touching it costs a heart. The level clock waits (forest.hulkWait) and no limbs grow until it dies.
function forHulkCenter(H) { return { x: H.x, y: H.fy - FOR_HULK.r * 0.82 + (H.air || 0) }; }
function forNewHulk(hp) {
  return { x: width + FOR_HULK.r * 2, fy: forFloorY(), hp: hp === undefined ? FOR_HULK.hp : hp, state: 'enter', t: 0, st: 0, cool: 90, cycle: 0,
    vx: 0, vy: 0, hitT: 0, crouch: 0, tilt: 0, home: width * 0.74, dead: false, title: 200, seed: 77 };
}
function forUpdateHulk() {
  const F = forest;
  if (F.lvl !== 2 || F.phase !== 'play' || F.hulkDone) return;
  if (!F.hulkWait && F.time >= FOR_HULK_AT) { F.hulkWait = true; showKhaleesiBanner(FOR_LINES.hulkSee, 240); }
  if (!F.hulkWait) return;
  if (!F.hulk) {
    // the last limbs scroll away, then it comes out of the dark
    if (F.limbs.some(L => !L.gone && L.maxX - F.scroll > 0)) return;
    F.hulk = forNewHulk();
    forCheckpoint = { lvl: 2, time: F.time, hulk: true };
    F.cpFlash = 150;
    sound.spawnWail(0.6); F.shake = 6;
    return;
  }
  const H = F.hulk, R = FOR_HULK.r, gY = forFloorY(), pace = 0.6 + 0.4 * H.hp / FOR_HULK.hp;
  H.t++; H.st++;
  if (H.hitT > 0) H.hitT--;
  if (H.title > 0) H.title--;
  H.fy = gY;
  const g = 0.35;
  if (H.state === 'enter') {
    H.x = Math.max(H.home, H.x - 2.2);
    if (H.x <= H.home) { H.state = 'idle'; H.st = 0; H.cool = 70; showKhaleesiBanner(FOR_LINES.hulk1, 260); sound.owlbearRoar(0.8); F.shake = 10; }
  } else if (H.state === 'idle') {
    H.x += (H.home + Math.sin(H.t * 0.025) * 34 - H.x) * 0.05;
    if (--H.cool <= 0) {
      const cyc = H.hp > FOR_HULK.hp / 2 ? ['volley', 'leap', 'spawn', 'volley', 'leap'] : ['leap', 'volley', 'spores', 'leap', 'spawn', 'volley'];
      H.state = cyc[H.cycle++ % cyc.length]; H.st = 0;
      if (H.state === 'leap') forSayOnce('hulkLeap', FOR_LINES.hulkLeap, 180);
    }
  } else if (H.state === 'volley') {
    const w = Math.round(40 * pace);
    if (H.st === w || (H.hp < FOR_HULK.hp / 2 && H.st === w + 26)) {
      const c = forHulkCenter(H), ang = Math.atan2(dragon.y - c.y, dragon.x - c.x);
      for (let k = 0; k < 7; k++) { const a = ang + (k - 3) * 0.15; F.thorns.push({ x: c.x - R * 0.6, y: c.y - R * 0.2, vx: Math.cos(a) * 4.3, vy: Math.sin(a) * 4.3, life: 240 }); }
      sound.thornShot();
    }
    if (H.st > w + 60) forHulkIdle(H, pace);
  } else if (H.state === 'leap') {
    const w = Math.round(48 * pace);
    H.crouch = Math.min(1, H.st / w);
    if (H.st >= w) {
      const T = 40, c = forHulkCenter(H);
      const tx = Math.max(R, dragon.x), ty = dragon.y;
      H.vx = (tx - c.x) / T; H.vy = (ty - c.y) / T - 0.5 * g * T;
      H.state = 'air'; H.st = 0; H.crouch = 0; sound.spiderHiss(); sound.whoosh();
    }
  } else if (H.state === 'air') {
    H.x += H.vx; H.vy += g;
    H.air = (H.air || 0) + H.vy;
    H.tilt = Math.max(-0.5, Math.min(0.5, H.vy * 0.05));
    if (H.air >= 0 && H.st > 5) {
      H.air = 0; H.tilt = 0; H.state = 'return'; H.st = 0;
      F.shake = 12; sound.collapseBoom();
      for (let i = 0; i < 16; i++) particles.push({ x: H.x + (Math.random() - 0.5) * R * 2, y: gY - 4, vx: (Math.random() - 0.5) * 6, vy: -1 - Math.random() * 4, size: 3 + Math.random() * 4, life: 34, color: i % 2 ? '#3a2a1e' : '#2a1a30', gravity: 0.2 });
    }
  } else if (H.state === 'return') {
    H.x = Math.min(H.home, H.x + 3);
    if (H.x >= H.home) forHulkIdle(H, pace);
  } else if (H.state === 'spawn') {
    if (H.st === 20 || H.st === 44 || (H.hp < FOR_HULK.hp / 2 && H.st === 68)) {
      const c = forHulkCenter(H);
      forAddDropper(c.x, c.y - R * 0.7, -2.5 - Math.random() * 2.5, -4 - Math.random() * 2);
      sound.spawnWail(0.25);
    }
    if (H.st > 90) forHulkIdle(H, pace);
  } else if (H.state === 'spores') {
    if (H.st === 30) {
      const c = forHulkCenter(H);
      for (let k = 0; k < 6; k++) { const a = Math.PI + (k - 2.5) * 0.32; F.spores.push({ x: c.x, y: c.y - R * 0.5, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, life: 300, r: 7, t: Math.random() * 6 }); }
      sound.spawnWail(0.3);
    }
    if (H.st > 70) forHulkIdle(H, pace);
  }
  // touching it costs a heart
  const c = forHulkCenter(H);
  if (Math.hypot(dragon.x - c.x, dragon.y - c.y) < R * 0.85 + dragon.size / 2 - 12) {
    if (forHitDragon(c.x)) dragon.vx -= 4;
  }
}
function forHulkIdle(H, pace) { H.state = 'idle'; H.st = 0; H.cool = Math.round((60 + Math.random() * 40) * pace); }
function forDamageHulk(n, byOwl) {
  const F = forest, H = F.hulk;
  if (!H || H.dead || H.state === 'enter') return;
  H.hp -= n; H.hitT = Math.max(H.hitT, byOwl ? 4 : 8);
  const c = forHulkCenter(H);
  if (!byOwl && Math.random() < 0.35) particles.push({ x: c.x + (Math.random() - 0.5) * 40, y: c.y + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 2, size: 2 + Math.random() * 3, life: 16, color: Math.random() < 0.5 ? '#d8ff6a' : '#ff9f43' });
  if (H.hp <= 0) forHulkDies();
}
function forHulkDies() {
  const F = forest, H = F.hulk, c = forHulkCenter(H);
  H.dead = true;
  F.hulk = null; F.hulkDone = true; F.hulkWait = false;
  F.nextLimb = F.scroll + width + 280;
  const r = addScore(FOR_HULK.pts);
  floatingTexts.push({ x: Math.max(6, Math.min(width - 190, c.x - 80)), y: c.y - 40, text: 'THORN HULK SLAIN +' + r.totalPts, color: '#d8ff6a', alpha: 1.0, vy: -0.8 });
  sound.collapseBoom(); sound.spawnWail(0.6); sound.spiderSquish();
  F.shake = 16;
  for (let i = 0; i < 46; i++) particles.push({ x: c.x + (Math.random() - 0.5) * 80, y: c.y + (Math.random() - 0.5) * 60, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.8) * 7, size: 3 + Math.random() * 6, life: 40 + Math.random() * 30,
    color: ['#2a1a20', '#ff9f43', '#3a2440', '#ffd45e', '#d8ff6a'][i % 5], gravity: 0.15 });
  [-1, 1].forEach(k => F.hearts.push({ wx: c.x + k * 40 + F.scroll, y: c.y, ty: forFloorY() * (0.4 + k * 0.08), bob: 0 }));
  showKhaleesiBanner(FOR_LINES.hulkDead, 240);
}

// ---- debug (Shift+digits, input.js) ----
function forDebugKey(code) {
  if (code === 'Digit0') { startColossus(false); colossus.hp = 0; colBeginEnd(); return; }   // the colossus falls, the sword
  if (code === 'Digit1') { startForestCarry(); return; }                                       // the carry flight
  if (code === 'Digit2') { startForestCarry(); forest.time = FOR_CARRY_LEN - 3; return; }       // just before the stump
  if (code === 'Digit3') { startForestLevel(1, false); return; }
  if (code === 'Digit4') { startForestLevel(2, false); return; }
  if (code === 'Digit5') { startForestLevel(1, false); forest.time = FOR_OWL_AT - 3; forest.said.start = true; return; }   // forest 1 just before the owlbear
  if (code === 'Digit9') { startForestLevel(1, false); const W = forest.weather; W.next = 0.5; forest.nextLakeAt = 1; forest.said.start = true; return; }   // forest 1 with weather and a lake at once
  if (code === 'Digit8') { forOwlAlly = true; startForestLevel(2, false); forest.time = FOR_HULK_AT - 3; forest.said.start = true; return; }   // forest 2 just before the thorn hulk, with the owlbear
  if (code === 'Digit6') { forOwlAlly = true; startDryadBoss(true, false); return; }                              // the blighted dryad
  if (code === 'Digit7') { startForestLevel(2, false); forest.time = FOR_LEN[2] - 3; forest.said.start = true; return; }   // the end of forest 2
}
