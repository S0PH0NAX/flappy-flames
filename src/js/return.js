// return.js — the return to the castle, after TURN BACK at the faerie gate (faerie.js).
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// `ret` holds the whole chapter; ret.phase is 'strings', 'tower', 'wizard' (the fight at the top, wizard.js) or 'ascent' (the climb, ascent.js). Play is state 'PLAYING', the scenes state 'RETURN'
// (step lists like the reunion's: retSteps(), lines RET_LINES, drawn with drawCathDialogue()).
// STRINGS (startStrings()): the garrison hangs on the Angel's threads. Fire burns a thread anywhere along its length
//   and frees whoever hangs on it; fire on the person burns them. Threads are solid: flying into one costs a heart.
//   Freed archers shoot a gold arrow at somebody else's thread. Twice the Angel's hand comes down (STR_HANDS).
// TOWER (startTower()): a climb. The tower's rings of wall turn round it (TOW_RINGS) and he slips up through their
//   gaps while Phaeton's witchfire rises from below. Some rings are sealed until he burns a green rune on the wall.

const RET_CODES = { strings: 21, tower: 23 };   // save-code level characters "L" and "N"
const STR_LEN = 80;                     // seconds of flight, not counting the hands
const STR_HANDS = [30, 74];             // when the Angel's hand comes down
const STR_SPEED = 2.5;
const STR_THREAD_HP = 2;                // flames to burn one thread through
const STR_BODY_HP = 4;                  // flames on a person before they burn
const STR_PTS = { free: 40, hand: 500, burned: 50 };
const STR_HEART_EVERY = 7;              // every so many people freed, one throws him a heart
const STR_TITLE = ['THE PUPPET CASTLE', 'Burn the threads, not the people'];

const TOW_TITLE = ['PHAETON\'S TOWER', 'Slip up through the gaps'];
const TOW_GAP = 235;                    // height between two rings, px
const TOW_TH = 26;                      // a ring's thickness, px
const TOW_TIDE = [0.5, 0.85];           // the witchfire's climb, px per frame, at the bottom and the top
const TOW_TIDE_MAX = 560;               // it is never further below him than this
const TOW_PTS = { ring: 20, rune: 100, top: 1000 };
// n gaps of gw radians, turning w radians a frame (negative: right to left); seal: shut until its rune is burned;
// spike: iron thorns under it; cp: a checkpoint; heart: one floats above it
const TOW_RINGS = [
  { n: 3, gw: 1.15, w: -0.009 }, { n: 3, gw: 1.1, w: -0.010 }, { n: 3, gw: 1.05, w: 0.010 },
  { n: 3, gw: 1.1, w: -0.010, seal: true }, { n: 2, gw: 1.1, w: -0.013 },
  { n: 3, gw: 1.1, w: -0.010, cp: true },
  { n: 3, gw: 1.15, w: -0.010 }, { n: 3, gw: 1.1, w: -0.010, spike: true }, { n: 3, gw: 1.15, w: -0.010, spike: true, seal: true },
  { n: 2, gw: 1.05, w: 0.013, heart: true }, { n: 3, gw: 0.95, w: -0.013 },
  { n: 2, gw: 1.05, w: -0.015, cp: true },
  { n: 3, gw: 1.0, w: 0.012, spike: true }, { n: 2, gw: 1.1, w: -0.014, spike: true }, { n: 3, gw: 1.05, w: -0.012, spike: true, seal: true },
  { n: 2, gw: 1.0, w: 0.015, heart: true },
  { n: 3, gw: 1.0, w: -0.013, cp: true },
  { n: 3, gw: 1.05, w: -0.012 }, { n: 3, gw: 1.05, w: 0.012 }, { n: 3, gw: 1.1, w: -0.012, seal: true },
  { n: 2, gw: 1.05, w: 0.016, heart: true }, { n: 2, gw: 1.0, w: -0.018 }
];

const RET_LINES = {
  a1: 'The castle is so quiet. Look at the walls, Cyndraxx. They move like dolls.',
  a2: 'There are threads on them. Pale threads, going up into the clouds.',
  a3: 'Come home, little flock. Let me hold you. Let me move you.',
  a4: 'Clement has given them to the Angel. They are prisoners in their own bodies. Burn the threads, not the people!',
  a5: 'I have burned men on these walls before. Today I cut them loose.',
  b1: 'It let go! They are free, Cyndraxx. They are cheering for us!',
  b2: 'Interesting. You cut the threads where I could only watch them. And you unmade my giant, too.',
  b3: 'You and your slave queen are a threat to this kingdom, dragon. Come up and see me. It is a long way to fall.',
  b4: 'Phaeton\'s tower. The whole thing is turning!',
  b5: 'Hold on to me, Sarai.',
  c1: 'Impossible. That stair was never meant to be climbed. It was meant to be fallen from.',
  c2: 'No more giants, Phaeton. No more spells. It ends here.',
  c3: 'It ends when the two of you are dead, girl. A dragon that burns castles and a slave who calls herself a queen. Either one could bring this kingdom down.',
  c4: 'The kingdom is hanging from threads, wizard, and you are worried about us?',
  c5: 'One problem at a time. The thing in the clouds I do not yet understand. You, I understand perfectly.',
  burned: 'Not the people! Aim above their heads, at the threads!',
  first: 'You freed him! Keep cutting the threads!',
  help: 'The archers you free are shooting at the threads for us!',
  swing: 'It is swinging the knights at us! Cut them down!',
  hand: 'The hand of the Angel! Burn the thread on every finger!',
  hand2: 'It is back, and it is angry. When it glows, it lunges!',
  hook: 'Loose threads! They are fishing for us!',
  tide: 'Witchfire below us! Climb, Cyndraxx! Slip through the gaps!',
  seal: 'That ring is sealed. Burn the green rune on the wall!',
  spike: 'Thorns under that ring! Wait below them until the gap comes round!'
};

// the throne room, before the puppet castle: Phaeton sees the threads for the first time (scene kind 'court')
const RET_COURT_LINES = {
  n0: 'Meanwhile, in what is left of the throne room...',
  k1: 'Threnody is dead, Phaeton. Your champion fell in the street, and the dragon carried off his sword.',
  p1: 'A setback, Majesty, not a failure. The spell was sound. I underestimated the dragon. I will not do so twice.',
  k2: 'And the slave girl rides it! They call her a queen in the villages. My villages!',
  p2: 'Then both of them are a threat to your crown, and threats are removed. I will see to it myself.',
  k3: 'Guards? Why are you staring at the ceiling?',
  kn: 'Majesty, I cannot move my arms! Something has hold of me!',
  p3: 'Hold still. You are making it very difficult to see how it is attached.',
  p4: 'These are not my threads. No spell I know of does this. They come down through the broken vault, out of the clouds.',
  p5: 'King Creon, some power from beyond has usurped your authority. You never should have trusted that priest.',
  k4: 'Clement? Clement is a fool who weeps at statues!',
  p6: 'A fool may open a door that a wise man would leave shut, Majesty. Something has come through it, and it has taken your castle out from under you.',
  k5: 'My knights! Phaeton, do something!',
  p7: 'I am doing something. I am observing. Every thread runs up to the same place. Whatever waits up there is very large, and very patient.',
  p8: 'It will not touch me. I am warded.',
  k6: 'Then ward me too!',
  p9: 'A ward is a delicate thing, Majesty. It does not stretch to two. Stay on your throne. You are safest out of the way.',
  p10: 'I will be in my tower. The dragon will come back for the priest, and when he does, I will finish what Threnody began.',
  k7: 'Phaeton? Phaeton!'
};

let ret = null;
let retCheckpoint = null;               // { phase, hand } in the castle, { phase, ring } on the tower
let saveCodeRet = null;                 // 'strings' or 'tower' from a loaded save code

function resetReturn() { ret = null; }
function retView() { return !!ret && (state === 'PLAYING' || state === 'PAUSED' || state === 'GAMEOVER' || state === 'RETURN'); }
function retCinematic() { return state === 'RETURN' && !epiCanSing() && !epiCanFire(); }   // the epilogue's festival shows the SING button
function retMusic() {
  if (!ret || (state !== 'PLAYING' && state !== 'RETURN')) return null;
  if (ret.phase === 'epi') return epiMusic();   // the fall, the broodmates and the ruins (epilogue.js)
  // (the climb and the Angel's end have the Mystical Theme: mystMusicOn(), audio.js)
  if (ret.phase === 'angel') return bgMusic2Audio;   // the last fight (angel.js)
  if (ret.phase === 'clem') return seluMusicAudio;   // Clement's chase (clem-chase.js)
  if (ret.phase === 'glass') return moonMusicAudio;    // the world of stained glass (stained.js)
  if (ret.phase === 'wizard') return moonMusicAudio;   // Phaeton at the crown, the chase and his end (wizard.js)
  return ret.phase !== 'strings' ? bgMusic2Audio : cutsceneMusicAudio;
}
function retFloorY() { return height - groundHeight; }
function retBadge() { return ret.phase === 'glass' ? 'GLASS' : ret.phase === 'clem' ? 'CHASE' : ret.phase === 'epi' ? 'HOME' : ret.phase === 'ascent' ? 'SKY' : ret.phase === 'wizard' || ret.phase === 'angel' ? 'BOSS' : ret.phase === 'tower' ? 'TOWER' : 'CASTLE'; }
function retProgress() { return ret.phase === 'glass' ? gwProgress() : ret.phase === 'clem' ? ccProgress() : ret.phase === 'epi' ? epiFlyProgress() : ret.phase === 'angel' ? angProgress() : ret.phase === 'ascent' ? ascProgress() : ret.phase === 'wizard' ? wizProgress() : ret.phase === 'tower' ? ret.ringsPassed / TOW_RINGS.length : ret.time / STR_LEN; }

function retClear() {
  resetForest(); resetReunion();
  clearLevelExtras();
  obstacles = []; battlements = []; archers = []; arrows = []; knights = []; khaleesis = [];
  trebuchets = []; trebuchetBoulders = []; collectableHearts = []; groundFlames = []; flames = [];
  particles = []; floatingTexts = []; blackDebris = [];
  if (typeof goldKnights !== 'undefined') goldKnights = [];
  if (bossState) bossState.active = false;
  khaleesiMounted = false;
  khaleesiBannerTimer = 0;
  saraiWithHim = true;
  currentLevel = 5;
  levelTimerSeconds = 0;
  lives = maxLives;
  isHoldingAction = false;
  holdTimer = 0;
  invulnerableTimer = 60;
  dragon.x = dragon.targetX = dragon.baseX; dragon.vx = 0; dragon.y = height * 0.38; dragon.velocity = 0; dragon.wingState = 1;
}
function retSayOnce(key, dur) {
  if (ret.said[key]) return;
  ret.said[key] = true;
  showKhaleesiBanner(RET_LINES[key], dur || 260);
}
function retText(x, y, text, color) {
  floatingTexts.push({ x: Math.max(8, Math.min(width - 130, x)), y: y, text: text, color: color || '#ffe08a', alpha: 1, vy: -0.9 });
}
function retHeart(x, y) {               // a heart taken
  sound.powerup();
  if (lives < maxLives) { lives++; updateHeartsDisplay(); retText(x - 20, y - 26, '+1 HEART', '#ff6b81'); }
  else { const r = addScore(50); retText(x - 20, y - 26, '+' + r.totalPts, '#ff6b81'); }
}

// ---- the scenes (state 'RETURN') ----
function retSteps(kind) {
  const L = RET_LINES, C = RET_COURT_LINES;
  if (kind === 'court') return [
    { act: 'hall', frames: 90 }, { say: 'NARR', text: C.n0 },
    { say: 'CREON', text: C.k1, afraid: true }, { say: 'PHAE', text: C.p1 }, { say: 'CREON', text: C.k2, afraid: true }, { say: 'PHAE', text: C.p2 },
    { act: 'still', frames: 130 }, { say: 'CREON', text: C.k3, afraid: true },
    { act: 'threads', frames: 200, noSkip: true }, { say: 'KNIGHT', text: C.kn, afraid: true }, { say: 'PHAE', text: C.p3 }, { say: 'PHAE', text: C.p4 },
    { say: 'PHAE', text: C.p5 }, { say: 'CREON', text: C.k4, afraid: true }, { say: 'PHAE', text: C.p6 },
    { act: 'march', frames: 190, noSkip: true }, { say: 'CREON', text: C.k5, afraid: true }, { say: 'PHAE', text: C.p7 },
    { act: 'ward', frames: 110 }, { say: 'PHAE', text: C.p8 }, { say: 'CREON', text: C.k6, afraid: true }, { say: 'PHAE', text: C.p9 }, { say: 'PHAE', text: C.p10 },
    { act: 'leave', frames: 170, noSkip: true }, { say: 'CREON', text: C.k7, afraid: true },
    { act: 'cut', frames: 60, noSkip: true }, { act: 'arrive', frames: 2, noSkip: true }];
  if (kind === 'arrive') return [
    { act: 'fly', frames: 130 },
    { say: 'SARAI', text: L.a1 }, { say: 'CYN', text: L.a2 }, { act: 'hands', frames: 130 }, { say: 'WEEP', text: L.a3 },
    { say: 'SARAI', text: L.a4 }, { say: 'CYN', text: L.a5 }, { act: 'strings', frames: 2 }];
  if (kind === 'totower') return [
    { act: 'cheer', frames: 110 },
    { say: 'SARAI', text: L.b1 }, { act: 'see', frames: 150 }, { say: 'PHAE', text: L.b2 }, { say: 'PHAE', text: L.b3 },
    { say: 'SARAI', text: L.b4 }, { say: 'CYN', text: L.b5 }, { act: 'enter', frames: 90, noSkip: true }, { act: 'tower', frames: 2 }];
  return [
    { act: 'rise', frames: 120, noSkip: true },
    { say: 'PHAE', text: L.c1 }, { say: 'SARAI', text: L.c2 }, { say: 'PHAE', text: L.c3 }, { say: 'CYN', text: L.c4 },
    { say: 'PHAE', text: L.c5 }, { act: 'strike', frames: 150, noSkip: true }, { act: 'wizard', frames: 2, noSkip: true }];   // the fight (wizard.js)
}
function startRetScene(kind) {
  state = 'RETURN';
  isHoldingAction = false; holdTimer = 0; flames = []; invulnerableTimer = 0; khaleesiBannerTimer = 0;
  ret.title = 0;
  ret.scene = { kind: kind, steps: retSteps(kind), i: 0, t: 0, typed: 0, clock: 0, buttons: null, fade: kind === 'top' ? 0 : 1 };
  if (kind === 'court') Object.assign(ret.scene, { still: 0, th: 0, lift: 0, march: 0, ward: 0, gone: 0, kth: 0, shock: 0, fear: false });
}
function retStep() { const S = ret && ret.scene; return S && S.steps[S.i]; }
function retNext() {
  const S = ret.scene;
  S.i++; S.t = 0; S.typed = 0;
  const s = retStep();
  if (ret.phase === 'wizard') { wizEnter(s); return; }
  if (ret.phase === 'clem') { ccEnter(s); return; }
  if (ret.phase === 'glass') { gwEnter(s); return; }
  if (ret.phase === 'ascent') { ascEnter(s); return; }
  if (ret.phase === 'angel') { angEnter(s); return; }
  if (ret.phase === 'epi') { epiEnter(s); return; }
  if (S.kind === 'court') { retCourtEnter(S, s); return; }
  if (s.act === 'hands') sound.magicShimmer(2.2, 0.3);
  else if (s.act === 'see') sound.stoneGrind();
  else if (s.act === 'enter') sound.whoosh();
  else if (s.act === 'strings') retBeginStrings();
  else if (s.act === 'tower') startTower(false);
  else if (s.act === 'wizard') startWizard(1);
}
function updateReturnScene() {
  const S = ret && ret.scene, s = retStep();
  if (!S || !s) return;
  S.t++; S.clock++; ret.t++;
  if (S.fade > 0) S.fade = Math.max(0, S.fade - 1 / 40);
  if (s.say) S.typed = Math.min(s.text.length, S.typed + 0.9);
  if (ret.shake > 0) ret.shake *= 0.92;
  if (S.kind === 'court') { retCourtUpdate(S, s); if (s.frames && S.t >= s.frames && ret.scene === S) retNext(); return; }
  if (ret.phase === 'clem') { updateCcScene(S, s); if (s.frames && S.t >= s.frames && ret.scene === S) retNext(); return; }   // clem-chase.js
  if (ret.phase === 'wizard') { updateWizScene(S, s); if (s.frames && S.t >= s.frames && ret.scene === S) retNext(); return; }   // wizard.js
  if (ret.phase === 'glass') { updateGwScene(S, s); if (s.frames && S.t >= s.frames && ret.scene === S) retNext(); return; }   // stained.js
  if (ret.phase === 'ascent') { updateAscScene(S, s); if (s.frames && S.t >= s.frames && ret.scene === S) retNext(); return; }   // ascent.js
  if (ret.phase === 'angel') { updateAngScene(S, s); if (s.frames && S.t >= s.frames && ret.scene === S) retNext(); return; }   // angel.js
  if (ret.phase === 'epi') { updateEpiScene(S, s); if (s.frames && S.t >= s.frames && ret.scene === S) retNext(); return; }   // epilogue.js
  // he keeps his place, beating his wings
  const gx = S.kind === 'top' ? width * 0.24 : dragon.baseX + 20;
  let gy = S.kind === 'top' ? height * 0.36 : retFloorY() * 0.52;
  if (s.act === 'enter') gy = retFloorY() * 0.52 - S.t * S.t * 0.06;
  dragon.x += (gx - dragon.x) * 0.06;
  dragon.y += (gy + Math.sin(S.clock * 0.05) * 7 - dragon.y) * (s.act === 'enter' ? 0.5 : 0.08);
  dragon.velocity = 0;
  if (S.clock % 30 === 0) dragon.wingState = 1;
  if (S.kind !== 'top') { ret.scroll += 1.1; backgroundParallaxX += 0.18; }
  else { ret.rot -= 0.004; ret.cam += (towTopAlt() - retFloorY() + height * 0.52 - ret.cam) * 0.05; }   // the crown comes to the middle of the view
  if (ret.phase === 'strings') { if (S.kind === 'arrive') strSpawn(); strMovePeople(); }
  if (s.act === 'strike') {
    if (S.t === 50) { sound.collapseBoom(); sound.arcaneBolt(0.6); ret.shake = 16; }
    if (S.t > 50 && S.t % 22 === 0) ret.shake = Math.max(ret.shake, 6);
  }
  if (s.frames && S.t >= s.frames) retNext();
}
function returnTap(x, y) {
  const S = ret && ret.scene, s = retStep();
  if (!S || !s) return;
  if (ret.phase === 'epi') { epiTap(x, y); return; }
  if (s.say && s.choice && S.typed >= s.text.length) {   // KILL THEM / LET THEM LIVE after Phaeton (wizard.js)
    if (x === undefined || !S.buttons) return;
    const hit = S.buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (hit && ret.phase === 'wizard') wizChoose(hit.id);
    return;
  }
  if (s.say) { if (S.typed < s.text.length) S.typed = s.text.length; else retNext(); return; }
  if (!s.noSkip && S.t > 30) retNext();
}
function retFinish(ending) {
  resetReturn();
  particles = []; floatingTexts = []; flames = [];
  faeEnding = ending;                   // the title on the stats screen (screens.js)
  currentLevel = FINAL_LEVEL + 1;
  levelTimerSeconds = 0;
  levelDialogueType = 'VICTORY';
  state = 'LEVEL_DIALOGUE';
  updateLevelBadgeUI();
}
// RESTART after a game over (input.js): the last checkpoint of this part
function retRestart(phase) { if (phase === 'glass') gwRestart(); else if (phase === 'clem') startClemChase(false, true); else if (phase === 'epi') epiRestart(); else if (phase === 'angel') angRestart(); else if (phase === 'ascent') startAscent(false, true); else if (phase === 'wizard') wizRestart(); else if (phase === 'tower') startTower(true); else startStrings(false, true); }

// shared flight: the same as the main game (BOOST_ACCEL and boostPullBack() in config.js), he drifts back to x0
function retFly(x0) {
  dragon.velocity += dragon.gravity;
  dragon.y += dragon.velocity;
  if (isHoldingAction) {
    holdTimer++;
    if (holdTimer > 4 && holdTimer < 45) { dragon.vx += BOOST_ACCEL; dragon.wingState = 0.8; sound.whoosh(); }
  }
  dragon.x += dragon.vx;
  dragon.vx *= 0.90;
  if (dragon.x > x0) dragon.x = Math.max(x0, dragon.x - boostPullBack(x0));
  else dragon.x = Math.min(x0, dragon.x + 1.2);
  dragon.x = Math.max(dragon.size / 2, Math.min(width - 20, dragon.x));
}
function retTick() {
  ret.t++;
  if (ret.title > 0) ret.title--;
  if (ret.fade > 0) ret.fade--;
  if (ret.cpFlash > 0) ret.cpFlash--;
  if (ret.shake > 0) ret.shake *= 0.88;
  if (ret.t % 20 === 0) updateLevelBadgeUI();
}

// ==========================================
// THE STRINGS
// ==========================================
function strNew() {
  return { phase: 'strings', t: 0, time: 0, scroll: 0, title: 0, fade: 30, cpFlash: 0, shake: 0, said: {}, scene: null,
    walls: [], people: [], shots: [], golds: [], hooks: [], hearts: [], next: width + 260, n: 0, hand: null, handsDone: 0,
    nextHook: 14, freed: 0, burned: 0 };
}
function startStrings(intro, resume) {
  if (!resume) retCheckpoint = null;
  retClear();
  ret = strNew();
  if (resume && retCheckpoint && retCheckpoint.phase === 'strings') {
    ret.handsDone = retCheckpoint.hand; ret.time = STR_HANDS[retCheckpoint.hand - 1] + 0.5; ret.nextHook = ret.time + 6;
    ret.said = { first: true, hand: true, swing: true, help: true, hook: true }; ret.cpFlash = 150;
  }
  if (intro) {
    ret.next = width * 0.35;             // the walls are already there as they fly in
    strSpawn();
    startRetScene('court');              // first the throne room, where Phaeton sees the threads; then their arrival
  } else { state = 'PLAYING'; ret.title = 220; }
  updateLevelBadgeUI();
  updateHeartsDisplay();
}
function retCourtEnter(S, s) {
  if (s.act === 'still') sound.stoneGrind();
  else if (s.act === 'threads') sound.magicShimmer(2.2, 0.3);
  else if (s.act === 'ward') sound.magicShimmer(3.2, 0.4);
  else if (s.act === 'leave') sound.whoosh();
  else if (s.act === 'arrive') startRetScene('arrive');
}
// the court scene's clocks: the knights go still, the threads come down and lift them, they march out on their
// threads, Phaeton wards himself and leaves, and one thread comes down for the king
function retCourtUpdate(S, s) {
  const a = s.act, u = s.frames ? Math.min(1, S.t / s.frames) : 0;
  if (a === 'still') S.still = u;
  if (a === 'threads') { S.th = Math.min(1, S.t / 120); S.lift = Math.max(0, Math.min(1, (S.t - 110) / 60)); S.shock = Math.min(1, S.t / 150); }
  if (a === 'march') S.march = forEase(u);
  if (a === 'ward') S.ward = Math.min(1, S.t / 60);
  if (a === 'leave') { S.gone = Math.min(1, S.t / 120); S.kth = Math.max(0, Math.min(1, (S.t - 50) / 110)); }
  if (S.i >= 2) S.fear = true;
}
function retBeginStrings() {
  ret.scene = null; ret.title = 220; ret.fade = 0;
  ret.walls = []; ret.people = []; ret.next = ret.scroll + width + 80;
  state = 'PLAYING';
  invulnerableTimer = 60;
}

// a person on threads: kind 'archer', 'knight' or 'gold'. wx, y: where the feet stand or hang. th: the threads,
// { dx, hp, cut (0: whole, then 1 up as it burns away), cy (where it was cut) }
function strPerson(kind, wx, y, o) {
  const p = Object.assign({ kind: kind, wx: wx, y: y, x: 0, st: 'strung', t: Math.floor(Math.random() * 200), vy: 0, heat: 0, shoot: 60 + Math.random() * 120,
    th: kind === 'gold' ? [{ dx: -9, hp: STR_THREAD_HP, cut: 0 }, { dx: 9, hp: STR_THREAD_HP, cut: 0 }] : [{ dx: 0, hp: STR_THREAD_HP, cut: 0 }] }, o || {});
  ret.people.push(p);
  return p;
}
const STR_HEAD = { archer: 38, knight: 50, gold: 56 };   // how far the head (the thread's end) is above the feet
function strSpawn() {
  const R = ret, gY = retFloorY(), k = Math.min(1, R.time / STR_LEN);
  while (R.next < R.scroll + width + 120) {
    const n = R.n++, r = hash2(n, 71), wx = R.next;
    let w = 0;
    if (n % 3 === 1 && R.time > 8) {               // a knight swung across the way like a pendulum
      const len = gY * (0.42 + hash2(n, 5) * 0.2);
      strPerson('knight', wx + 70, 0, { swing: { len: len, amp: 0.34 + 0.16 * k, sp: 0.030 + 0.008 * k, ph: hash2(n, 8) * 6 } });
      w = 150;
    } else if (n % 4 === 2 && R.time > 18) {       // a gold knight hung on two threads, bobbing up and down in the way
      strPerson('gold', wx + 60, gY * (0.45 + 0.15 * r), { bob: { y: gY * (0.5 + 0.12 * r), a: 50 + 40 * k, ph: r * 6 } });
      w = 130;
    } else {                                        // a wall with archers on it
      const c = 1 + Math.floor(hash2(n, 3) * (1.6 + k * 1.4));
      w = 70 + c * 46;
      const top = gY - gY * (0.18 + hash2(n, 9) * 0.26);
      R.walls.push({ wx: wx, w: w, top: top, seed: n * 17 + 3, brickSeed: (n * 37 + 11) % 997, brickStyle: n % 4, hit: false });
      for (let i = 0; i < c; i++) strPerson(R.time > 40 && i === c - 1 && hash2(n, 4) < 0.35 ? 'knight' : 'archer', wx + w / 2 + (i - (c - 1) / 2) * 46, top);
    }
    R.next += w + 250 - 70 * k + hash2(n, 2) * 60;
  }
}

// where a thread runs at height y: from the sky (leaning a little) or a finger of the hand down to the head
function strThreadTop(p, th) {
  if (p.finger !== undefined && ret.hand) { const f = strFinger(p.finger); return { x: f.x, y: f.y }; }
  if (p.swing) return { x: p.wx - ret.scroll, y: -20 };
  return { x: p.x + th.dx + 26, y: -20 };
}
function strThreadX(p, th, y) {
  const a = strThreadTop(p, th), hy = p.y - STR_HEAD[p.kind], k = Math.max(0, Math.min(1, (y - a.y) / Math.max(1, hy - a.y)));
  return a.x + (p.x + th.dx - a.x) * k;
}

function strFree(p, how) {
  const R = ret;
  p.st = 'fall'; p.vy = p.wall ? 0 : -1;
  R.freed++; awCount('free');
  const r = addScore(STR_PTS.free);
  retText(p.x - 24, p.y - STR_HEAD[p.kind] - 14, 'FREED +' + r.totalPts, '#bfe8ff');
  sound.vineSnap();
  if (how !== 'arrow' && p.kind === 'archer') p.aid = 45;       // an archer he freed himself returns the favor
  if (R.freed === 1) retSayOnce('first');
  if (R.freed % STR_HEART_EVERY === 0) R.hearts.push({ x: p.x, y: p.y - 50, vx: 0, t: 0 });
}
function strCut(p, th, y, how) {
  if (th.cut) return;
  th.cut = 0.01; th.cy = Math.max(0, Math.min(p.y - STR_HEAD[p.kind], y));
  const x = strThreadX(p, th, th.cy);
  for (let i = 0; i < 8; i++) particles.push({ x: x, y: th.cy, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, size: 2 + Math.random() * 2, life: 20, color: i % 2 ? '#dff2ff' : '#ffb347' });
  if (p.th.every(q => q.cut)) strFree(p, how);
}

function strMovePeople() {
  const R = ret, gY = retFloorY();
  R.people.forEach(p => {
    p.t++;
    p.th.forEach(q => { if (q.cut && q.cut < 1) q.cut = Math.min(1, q.cut + 0.035); });
    if (p.st === 'strung') {
      p.x = p.wx - R.scroll;
      if (p.swing) {
        const a = Math.sin(p.t * p.swing.sp + p.swing.ph) * p.swing.amp;
        p.lean = a;
        p.x += Math.sin(a) * p.swing.len * 1.1;
        p.y = -20 + Math.cos(a) * p.swing.len + STR_HEAD[p.kind];
      } else if (p.bob) p.y = p.bob.y + Math.sin(p.t * 0.028 + p.bob.ph) * p.bob.a;
      else if (p.finger !== undefined) {
        const f = strFinger(p.finger);
        p.x = f.x + Math.sin(p.t * 0.03 + p.finger) * 12; p.lean = Math.sin(p.t * 0.03 + p.finger) * 0.12;
        p.y = f.y + p.hang + Math.sin(p.t * 0.045 + p.finger * 1.7) * 26;
      }
    } else if (p.st === 'fall' || p.st === 'burned') {
      p.lean = (p.lean || 0) * 0.9;
      if (p.x0 === undefined) p.x0 = p.x + R.scroll;             // from now on they belong to the ground
      p.x = p.x0 - R.scroll;
      const wall = R.walls.find(w => p.x0 > w.wx - 4 && p.x0 < w.wx + w.w + 4 && p.y <= w.top + 12);
      const land = wall ? wall.top : gY;
      p.vy = Math.min(7, p.vy + 0.22); p.y += p.vy;
      if (p.y >= land) { p.y = land; p.vy = 0; if (p.st === 'fall') { p.st = 'free'; p.t = 0; } }
    } else p.x = p.x0 - R.scroll;
    if (p.aid > 0 && --p.aid === 0) {                            // a gold arrow at the nearest thread ahead
      const q = R.people.filter(o => o.st === 'strung' && o.x > p.x - 40 && o.x < width - 10).sort((a, b) => a.x - b.x)[0];
      if (q) { sound.arrowLaunch(); R.golds.push({ x: p.x, y: p.y - 26, t: 0, to: q }); retSayOnce('help'); }
    }
  });
  R.people = R.people.filter(p => (p.finger !== undefined && p.st === 'strung') || (p.st === 'strung' ? p.wx - R.scroll : p.x) > -120);
}

// the Angel's hand: five fingers, a thread on each. Its x eases toward hx; its second visit lunges
function strHandX() { return ret.hand.x - ret.hand.lunge * width * 0.30; }
function strFinger(i) {
  const H = ret.hand, sp = Math.min(62, width * 0.14);
  return { x: strHandX() + (i - 2) * sp, y: H.y + 92 - Math.abs(i - 2.2) * 11 + Math.sin(ret.t * 0.045 + i * 1.7) * 9 };
}
function strStartHand() {
  const R = ret, gY = retFloorY();
  R.hand = { x: width * 0.66, y: -160, t: 0, lunge: 0, atk: 0, n: R.handsDone, out: 0 };
  const kinds = R.handsDone ? ['knight', 'archer', 'gold', 'archer', 'knight'] : ['archer', 'knight', 'archer', 'knight', 'archer'];
  kinds.forEach((k, i) => strPerson(k, 0, 0, { finger: i, hang: gY * (0.30 + 0.07 * ((i * 2) % 5)) }).th.forEach(th => { th.hp = 4; }));
  retSayOnce(R.handsDone ? 'hand2' : 'hand', 300);
  sound.angelCry();
}
function strUpdateHand() {
  const R = ret, H = R.hand;
  H.t++;
  if (!H.out) {
    H.y += (66 - H.y) * 0.03;
    if (H.n && H.t > 200) {               // the lunge: it glows, then swoops toward him and back
      const c = (H.t - 200) % 330;
      H.glow = c > 120 && c < 190 ? (c - 120) / 70 : 0;
      if (c === 190) sound.whoosh();
      H.lunge = c < 190 ? 0 : c < 225 ? Math.sin((c - 190) / 35 * Math.PI / 2) : c < 255 ? 1 : Math.max(0, 1 - (c - 255) / 60);
    }
    if (!R.people.some(p => p.finger !== undefined && p.st === 'strung')) {
      H.out = 1; H.glow = 0; R.shake = 12;
      sound.clementScream(0.5); sound.angelShatter();
      const r = addScore(STR_PTS.hand);
      retText(width * 0.5 - 70, 210, 'THE HAND LETS GO +' + r.totalPts, '#ffe08a');
    }
  } else {
    H.out++; H.lunge *= 0.93; H.y -= H.out * 0.09;
    if (H.out > 90) {
      R.hand = null; R.handsDone++;
      R.next = R.scroll + width + 120; R.nextHook = R.time + 8;
      if (R.handsDone < STR_HANDS.length) { retCheckpoint = { phase: 'strings', hand: R.handsDone }; R.cpFlash = 150; }
    }
  }
}

function updateStrings() {
  const R = ret, gY = retFloorY(), half = dragon.size / 2 - 8;
  retTick();
  R.scroll += STR_SPEED;
  backgroundParallaxX += 0.4;
  if (!R.hand) R.time += 1 / 60;
  levelTimerSeconds = R.time;
  retFly(dragon.baseX);
  if (dragon.y - dragon.size / 2 <= 0) { dragon.y = dragon.size / 2 + 1; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y + dragon.size / 2 >= gY) {
    if (invulnerableTimer <= 0) { triggerHit(); if (lives > 0) { dragon.y = height * 0.4; dragon.velocity = 0; } }
    else { dragon.y = gY - dragon.size / 2 - 1; if (dragon.velocity > 0) dragon.velocity = 0; }
  }
  if (state !== 'PLAYING') return;

  if (R.hand) strUpdateHand();
  else if (R.handsDone < STR_HANDS.length && R.time >= STR_HANDS[R.handsDone] - 4) {   // clear the way, then the hand
    if (R.time >= STR_HANDS[R.handsDone]) strStartHand();
  } else if (R.time >= STR_LEN) { if (!R.people.some(p => p.st === 'strung')) { startRetScene('totower'); return; } }
  else if (R.time < STR_LEN - 4) strSpawn();

  strMovePeople();
  R.walls = R.walls.filter(w => w.wx + w.w - R.scroll > -40);
  R.walls.forEach(w => {
    const x = w.wx - R.scroll;
    if (!w.hit && dragon.x + half > x && dragon.x - half < x + w.w && dragon.y + half > w.top - 8) { w.hit = true; triggerHit(); dragon.velocity = -4; }
  });

  // his fire: a thread burns through anywhere along its length; a person hit too often burns
  flames.forEach(f => {
    if (f.life <= 0 || f.used) return;
    const x0 = f.x - f.vx - 4, x1 = f.x + 4;
    for (const p of R.people) {
      if (p.st !== 'strung') continue;
      const hy = p.y - STR_HEAD[p.kind];
      if (f.y < hy + 2) {
        const th = p.th.find(q => { if (q.cut) return false; const tx = strThreadX(p, q, f.y); return tx >= x0 && tx <= x1 && f.y > strThreadTop(p, q).y - 4; });
        if (th) { f.used = true; f.life = Math.min(f.life, 6); if (--th.hp <= 0) strCut(p, th, f.y); return; }
      } else if (f.y < p.y && p.x > x0 - 8 && p.x < x1 + 8) {
        f.used = true; f.life = Math.min(f.life, 4);
        if (++p.heat >= STR_BODY_HP) {
          p.st = 'burned'; p.vy = 0; p.th.forEach(q => { if (!q.cut) { q.cut = 0.01; q.cy = hy; } });
          R.burned++; awRun.n.burned = (awRun.n.burned || 0) + 1;
          score = Math.max(0, score - STR_PTS.burned); scoreDisplay.innerText = score;
          retText(p.x - 30, hy - 14, 'BURNED -' + STR_PTS.burned, '#ff6a4a');
          sound.hit();
          if (R.burned === 1 || R.burned % 4 === 0) showKhaleesiBanner(RET_LINES.burned, 240);
        }
        return;
      }
    }
    for (const h of R.hooks) if (!h.cut && f.y < h.len && h.x >= x0 && h.x <= x1) { h.cut = f.y; f.used = true; sound.vineSnap(); addScore(10); return; }
  });

  // threads and bodies in his way
  R.people.forEach(p => {
    if (p.st !== 'strung' || invulnerableTimer > 0) return;
    const hy = p.y - STR_HEAD[p.kind];
    const th = p.th.find(q => !q.cut && dragon.y > strThreadTop(p, q).y - half && dragon.y - half < hy && Math.abs(strThreadX(p, q, Math.min(hy, dragon.y)) - dragon.x) < half);
    if (th) { strCut(p, th, dragon.y, 'arrow'); triggerHit(); return; }
    if (p.kind !== 'archer' && Math.abs(p.x - dragon.x) < half + 13 && dragon.y + half > hy && dragon.y - half < p.y) triggerHit();
  });
  if (state !== 'PLAYING') return;
  if (R.people.some(p => p.swing && p.x < width - 30 && p.st === 'strung')) retSayOnce('swing');

  // the archers, pulled like puppets
  R.people.forEach(p => {
    if (p.kind !== 'archer' || p.st !== 'strung' || p.x > width - 6 || p.x < dragon.x + 50) return;
    if (--p.shoot <= 0) {
      p.shoot = 150 + Math.random() * 90;
      const dx = dragon.x - p.x, dy = dragon.y - (p.y - 26), L = Math.hypot(dx, dy) || 1, v = 3.6;
      R.shots.push({ x: p.x - 12, y: p.y - 26, vx: dx / L * v - 0.6, vy: dy / L * v });
      sound.arrowLaunch();
    }
  });
  R.shots.forEach(a => { a.x += a.vx; a.y += a.vy; a.vy += 0.008; if (Math.hypot(a.x - dragon.x, a.y - dragon.y) < half + 3) { a.dead = true; triggerHit(); } });
  R.shots = R.shots.filter(a => !a.dead && a.x > -30 && a.y > -30 && a.y < gY);
  if (state !== 'PLAYING') return;
  R.golds.forEach(a => {
    const p = a.to, th = p.st === 'strung' && p.th.find(q => !q.cut);
    if (!th || ++a.t > 120) { a.dead = true; return; }
    const ty = Math.max(60, p.y - STR_HEAD[p.kind] - 34), tx = strThreadX(p, th, ty), L = Math.hypot(tx - a.x, ty - a.y) || 1;
    a.a = Math.atan2(ty - a.y, tx - a.x);
    if (L < 12) { strCut(p, th, ty, 'arrow'); a.dead = true; } else { a.x += (tx - a.x) / L * 9; a.y += (ty - a.y) / L * 9; }
  });
  R.golds = R.golds.filter(a => !a.dead);

  // loose hooked threads let down ahead of him
  if (!R.hand && R.time > R.nextHook && R.time < STR_LEN - 4) {
    R.nextHook = R.time + 9 - 4 * (R.time / STR_LEN) + Math.random() * 3;
    R.hooks.push({ x: width + 30, t: 0, len: -10, max: gY * (0.45 + Math.random() * 0.35) });
    retSayOnce('hook');
  }
  R.hooks.forEach(h => {
    h.t++; h.x -= STR_SPEED;
    if (!h.cut) {
      h.len += (h.max - h.len) * 0.035;
      if (invulnerableTimer <= 0 && Math.abs(h.x - dragon.x) < half && dragon.y - half < h.len + 8) { h.cut = dragon.y; triggerHit(); }
    } else h.gone = (h.gone || 0) + 1;
  });
  R.hooks = R.hooks.filter(h => h.x > -30 && !(h.gone > 40));

  // hearts thrown up by the people he has freed drift toward him
  R.hearts.forEach(h => {
    h.t++;
    h.x += (dragon.x + 60 - h.x) * 0.012; h.y += (gY * 0.45 + Math.sin(h.t * 0.05) * 26 - h.y) * 0.03;
    if (Math.hypot(h.x - dragon.x, h.y - dragon.y) < 34) { h.got = true; retHeart(h.x, h.y); }
    else if (h.t > 150) h.x -= 1.6;
  });
  R.hearts = R.hearts.filter(h => !h.got && h.x > -30);
}

// ==========================================
// PHAETON'S TOWER
// ==========================================
function towTopAlt() { return towRingAlt(TOW_RINGS.length - 1) + 320; }   // the crown of the tower
function towCx() { return width / 2; }
function towR() { return width * 0.44; }              // the tower's body
function towRingR() { return width * 0.56; }          // its rings stand out from it
function towX0() { return dragon.baseX; }            // where he keeps himself: at the left, like everywhere else, so a boost can use the whole width
function towRingAlt(i) { return 330 + i * TOW_GAP; }
function towY(alt) { return retFloorY() - (alt - ret.cam); }   // heights to screen
function towAlt(y) { return ret.cam + retFloorY() - y; }

function startTower(resume) {
  if (!resume) retCheckpoint = null;
  retClear();
  const from = resume && retCheckpoint && retCheckpoint.phase === 'tower' ? retCheckpoint.ring : 0;
  ret = { phase: 'tower', t: 0, title: from ? 0 : 220, fade: 30, cpFlash: from ? 150 : 0, shake: 0, said: {}, scene: null,
    cam: 0, rot: 0, ringsPassed: from, tide: -260, orbs: [], nextOrb: 260, hearts: [], slip: 0, 
    rings: TOW_RINGS.map((d, i) => ({ d: d, i: i, a: hash2(i, 3) * 6, open: d.seal ? 0 : 1,
      rune: d.seal ? { a: hash2(i, 9) * 6, hp: 3, t: 0, dead: 0 } : null })) };
  // resuming: just above the checkpoint's ring
  if (from) {
    ret.cam = towRingAlt(from - 1) - retFloorY() * 0.42; ret.tide = towRingAlt(from - 1) - 420; ret.said = { tide: true, seal: true };
  }
  TOW_RINGS.forEach((d, i) => { if (d.heart && i >= from) ret.hearts.push({ alt: towRingAlt(i) + TOW_GAP * 0.5, x: 0.48, t: 0 }); });
  dragon.x = towX0(); dragon.y = from ? towY(towRingAlt(from - 1) + 70) : retFloorY() * 0.62; dragon.velocity = from ? 0 : -3;
  state = 'PLAYING';
  updateLevelBadgeUI();
  updateHeartsDisplay();
}

// is the ring open at his place? (its gaps turn with it)
function towInGap(r, x, pad) {
  if (r.d.seal && r.open < 1) return false;
  const phi = Math.asin(Math.max(-1, Math.min(1, (x - towCx()) / towRingR())));
  const step = Math.PI * 2 / r.d.n;
  let d = (phi - r.a) % step; if (d < 0) d += step; if (d > step / 2) d -= step;
  return Math.abs(d) < r.d.gw / 2 - pad / towRingR();
}
function towBreakRune(r, x, y) {
  const T = ret;
  r.rune.dead = 1;
  const p = addScore(TOW_PTS.rune);
  retText(x - 30, y - 34, 'RUNE +' + p.totalPts, '#7dffb0');
  sound.angelShatter();
  for (let i = 0; i < 26; i++) particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8, size: 2 + Math.random() * 4, life: 26 + Math.random() * 18, color: i % 3 ? '#7dffb0' : '#ffffff' });
}

function updateTower() {
  const T = ret, half = 14;
  retTick();
  if (T.slip > 0) T.slip--;
  T.rot -= 0.008;
  if (T.t === 70) retSayOnce('tide', 200);

  retFly(towX0());
  dragon.velocity = Math.max(-8.5, Math.min(8.5, dragon.velocity));

  // the rings: stone to bump against, or thorns; the gaps let him through
  T.rings.forEach(r => {
    r.a += r.d.w;
    if (r.rune && r.rune.dead) { r.rune.dead++; r.open = Math.min(1, r.open + 0.04); }
    const top = towY(towRingAlt(r.i) + TOW_TH), bot = top + TOW_TH;
    if (top > height + 80 || bot < -80) return;
    const inBand = dragon.y + half > top && dragon.y - half < bot;
    if (!inBand) { r.through = false; return; }
    if (towInGap(r, dragon.x, 9)) { r.through = true; return; }
    const below = dragon.y > (top + bot) / 2;
    const slipped = r.through; r.through = false;         // the gap closed on him: pushed out, no thorns
    const v = dragon.velocity;
    dragon.y = below ? bot + half : top - half;
    if (below && v < 0 || !below && v > 0) {
      // resting on stone is quiet; a hard knock bonks
      if (Math.abs(v) > 2.6) sound.bonk();
      dragon.velocity = below ? -v * 0.25 : 0;
    }
    if (below && r.d.spike && !slipped && invulnerableTimer <= 0) { triggerHit(); dragon.velocity = 4; }
  });
  if (state !== 'PLAYING') return;

  // past a ring: its spell, its checkpoint
  const alt = towAlt(dragon.y);
  while (T.ringsPassed < T.rings.length && alt > towRingAlt(T.ringsPassed) + TOW_TH + half) {
    const r = T.rings[T.ringsPassed++];
    addScore(TOW_PTS.ring);
    if (r.d.cp) { retCheckpoint = { phase: 'tower', ring: T.ringsPassed }; T.cpFlash = 150; }
    const nx = T.rings[T.ringsPassed];
    if (nx && nx.d.seal) retSayOnce('seal', 220);
    if (nx && nx.d.spike) retSayOnce('spike', 220);
  }
  if (T.ringsPassed >= T.rings.length && alt > towRingAlt(T.rings.length - 1) + 130) {
    const p = addScore(TOW_PTS.top);
    startRetScene('top');
    retText(width / 2 - 60, height * 0.3, 'THE TOP +' + p.totalPts);
    sound.powerup();
    return;
  }

  // the view follows him; everything on screen moves with it
  const want = alt - (retFloorY() - retFloorY() * 0.52);
  const dc = Math.max(-9, Math.min(9, (Math.max(0, want) - T.cam) * 0.09));
  T.cam += dc; dragon.y += dc;
  flames.forEach(f => { f.y += dc; }); particles.forEach(p => { p.y += dc; }); floatingTexts.forEach(p => { p.y += dc; });
  T.orbs.forEach(o => { o.y += dc; });

  // Phaeton's witchfire climbing the tower
  const k = T.ringsPassed / T.rings.length;
  T.tide = Math.max(T.tide + TOW_TIDE[0] + (TOW_TIDE[1] - TOW_TIDE[0]) * k, alt - TOW_TIDE_MAX);
  if (alt - half < T.tide) {
    if (invulnerableTimer <= 0) { triggerHit(); T.tide -= 190; }
    dragon.velocity = -7;
    if (state !== 'PLAYING') return;
  }

  // his fire on the runes
  flames.forEach(f => {
    if (f.life <= 0) return;
    T.rings.forEach(r => {
      if (!r.rune || r.rune.dead || f.used) return;
      for (let i = 0; i < 2; i++) {
        const q = towRunePos(r, i);
        if (q.c > 0.25 && Math.hypot(f.x - q.x, f.y - q.y) < 34) {
          f.used = true; f.life = Math.min(f.life, 5); r.rune.t = 12;
          if (--r.rune.hp <= 0) { towBreakRune(r, q.x, q.y); return; }
        }
      }
    });
  });
  T.rings.forEach(r => { if (r.rune && r.rune.t > 0) r.rune.t--; });

  // balls of witchfire hurled along the wall, falling from above
  if (T.ringsPassed >= 2 && --T.nextOrb <= 0) {
    T.nextOrb = 260 - 90 * k + Math.random() * 90;
    T.orbs.push({ x: dragon.x + (Math.random() - 0.3) * 70, warn: 62, y: 0, v: 0, r: 13 });
    sound.magicShimmer(0.3, 0.12);
  }
  T.orbs.forEach(o => {
    if (o.warn > 0) { if (--o.warn === 0) { o.y = -20; o.v = 2; } else return; }
    o.v += 0.13; o.y += o.v;
    if (Math.hypot(o.x - dragon.x, o.y - dragon.y) < o.r + half) { o.dead = true; triggerHit(); }
  });
  T.orbs = T.orbs.filter(o => !o.dead && (o.warn > 0 || (o.y > -60 && o.y < height + 60)));
  if (state !== 'PLAYING') return;

  T.hearts.forEach(h => {
    h.t++;
    if (Math.hypot(h.x * width + Math.sin(h.t * 0.02) * width * 0.16 - dragon.x, towY(h.alt) - dragon.y) < 34) { h.got = true; retHeart(dragon.x, dragon.y); }
  });
  T.hearts = T.hearts.filter(h => !h.got);
}
// a sealed ring's rune is cut twice into the wall below it, on opposite sides
function towRunePos(r, i) {
  const a = r.rune.a + ret.rot * 1.2 + i * Math.PI;
  return { x: towCx() + towR() * Math.sin(a), y: towY(towRingAlt(r.i) - TOW_GAP * 0.48), c: Math.cos(a) };
}
function updateReturn() { if (ret.phase === 'glass') updateGlassWorld(); else if (ret.phase === 'clem') updateClemChase(); else if (ret.phase === 'epi') updateEpiFlight(); else if (ret.phase === 'angel') updateAngel(); else if (ret.phase === 'ascent') updateAscent(); else if (ret.phase === 'wizard') updateWizard(); else if (ret.phase === 'tower') updateTower(); else updateStrings(); }

// debug: Shift+F the arrival, Shift+P the strings, Shift+J the tower, Shift+K the tower from its first checkpoint
function retDebugKey(code) {
  resetGame();
  if (code === 'KeyF') startStrings(true);
  else if (code === 'KeyP') startStrings(false);
  else if (code === 'KeyJ') startTower(false);
  else { retCheckpoint = { phase: 'tower', ring: 6 }; startTower(true); }
}
