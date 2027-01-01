// rescue.js — the vigil: Sarai rescues the families from Clement's cathedral, between the boss ending and level 4
// (render-rescue.js draws it). Classic script: shares global scope with the other src/js files. Load order matters.
//
// It runs on the dungeon's engine (dungeon.js: startDungeon(withIntro, false, true) loads RC_MAP and sets
// dungeon.rc), so holding, hiding, jumping, the guards' cones of sight (here Clement's hooded acolytes),
// ASSASSINATE, CAUGHT and TRY AGAIN all work the same. What the cathedral adds:
//   families:   kneeling, entranced, in the side chapels (RC_FAMILIES). FREE THEM wakes one; then it follows her,
//               one family at a time, to its side door, where it slips out into the night (safe).
//   STAY/COME:  the family button (#familyBtn, ArrowDown): STAY and they wait where they are, crouching;
//               COME and they follow again. Only big cover (pews, tombs, confessionals, RC_BIG) hides them;
//               a pillar or a font hides Sarai alone. Left too long, a child cries and stands up (RC_CRY_*).
//   Clement:    not yet changed. He walks between his lectern and his altar (RC_CLEM_X0 / X1). Every few seconds
//               something in him senses outward (a pulse, RC_PULSE_*): cover does not stop it, only distance.
//               Kneeling in prayer at the altar he senses nothing; now and then he shudders, the Angel moving
//               under his skin, and senses nothing then either. Too close to him and he knows. He cannot be killed.
//               Sarai keeps track of him aloud (rcClemTrack()), every time and not once; when he comes too near, the
//               MOVE BACK button (#backBtn, ArrowLeft, rcMoveBack()) sends her to the last hiding place out of his reach.
//               RC_PRAY is long enough to walk from the pew before his lectern to beyond his altar in one go.
//   the angel:  at RC_WAKE_AT Clement wakes one of the marble angels (a short cutscene, rcWakeSteps()); it flies
//               up and down the last part of the nave, a searching beam from its weeping eyes.
// Checkpoints: as in the dungeon after every kill, but not while a family is out of its chapel: a restart puts
// every family that has not reached its door back in its chapel, entranced, and her back where she freed it.
// At the north door (DUN_EXIT) she slips out (rcEndSteps()); then Clement finds his chapels empty and the Angel
// that Weeps answers him; then the RESCUE_CLEAR dialogue and level 4.

const RC_PTS_FREE = 100, RC_PTS_SAFE = 500;
const RC_FOLLOW_GAP = 20;            // px between the family members in line behind her
const RC_RUN = 3.6;                  // a family running to cover
const RC_CRY_DIST = 360, RC_CRY_AT = 300, RC_CRY_LEN = 160;   // left this far away this long, the child cries for this long
const RC_CLEM_X0 = 3480, RC_CLEM_X1 = 4060, RC_CLEM_SPEED = 0.55;
const RC_PRAY = 600, RC_PREACH = 230, RC_SHUDDER = 110;
const RC_PULSE_EVERY = 200, RC_PULSE_WARN = 60, RC_PULSE_R = 200, RC_PULSE_GROW = 7, RC_CLEM_NEAR = 44;
const RC_WAKE_AT = 4380;             // walking past here, Clement wakes the angel
const RC_ANGEL_X0 = 4700, RC_ANGEL_X1 = 6120, RC_ANGEL_SPEED = 0.85, RC_ANGEL_LIFT = 250;
const RC_STATUES = [450, 1560, 2290, 3300, 4720, 5640, 6560];
const RC_WAKE_STATUE = 4;            // the one at RC_ANGEL_X0
const RC_BIG = { pew: 1, tomb: 1, confess: 1 };
const RC_TITLE = ['THE VIGIL', 'Clement’s cathedral, by night'];
const RC_FAM_COLS = [
  { a: '#6b4a2e', b: '#3f6a8a', c: '#8a6a3a' },
  { a: '#5a6a3a', b: '#7a3a4a', c: '#6a5a7a' },
  { a: '#4a5a7a', b: '#8a5a2a', c: '#3a6a5a' }
];
// families: the chapel they kneel in, their door, and who they are
const RC_FAMILIES = [
  { x: 1300, door: 2420, who: ['man', 'woman', 'child'] },
  { x: 3130, door: 4330, who: ['elder', 'woman'] },
  { x: 4790, door: 6110, who: ['man', 'woman', 'child', 'child'] }
];
const RC_LINES = {
  n0: 'While Cyndraxx is far away, Dragon Queen Sarai keeps watch over the city’s great cathedral. Night after night, whole families have walked into it as if in a dream, and none have come out.',
  s0: 'There they go again, eyes open and seeing nothing. Clement the Simple calls this a vigil. I call it a snare.',
  s1: 'They kneel in the side chapels. I must wake them and lead them out through the side doors, one family at a time.',
  s2: 'Hold to move, let go to hide. STAY tells them to wait where they are, and COME brings them to me.',
  s3: 'A pew, a tomb or a confessional will hide us all. A pillar will hide only me.',
  sleepers: 'They kneel like sleepers. I must wake them.',
  free: 'Wake up. Quietly now, and stay close to me.',
  small: 'That will not hide them. We need a pew, a tomb or a confessional.',
  room: 'There is not room for all of us here. We need something bigger.',
  ask: 'A family kneels here, lost in the vigil. Shall I wake them now, or go on and come back for them?',
  leave: 'I will not leave them here.',
  without: 'I will not go on without them.',
  door: 'The side door. Out, quickly, and run home.',
  safe0: 'One family safe. Clement will have to wake earlier than this.',
  safe1: 'Two families safe. One more chapel.',
  safe2: 'The last of them are out. Now for the north door.',
  clem: 'Clement. Something in him feels me whenever I come near. I will wait until he kneels to pray.',
  sense: 'He can sense me even when I’m hiding!',
  senseUs: 'He can sense us even when we’re hiding!',
  back: 'Got to move back!',
  on: 'He is coming up behind me! Got to keep moving!',
  onUs: 'He is coming up behind us! Got to keep moving!',
  pray: 'He is praying! He senses nothing now. Run, right out in the open!',
  prayUs: 'He is praying! He senses nothing now. Run, all of you, right out in the open!',
  soon: 'He is praying, but he will be up again soon. Better wait for the next time.',
  shudder: 'He clutches his head... something moves beneath his skin.',
  cry: 'The little one is crying. I must go back to them.',
  c1: 'Something stirs in my house tonight. Rise, my angel, and find it for me.',
  what: 'What strange magic is this?',
  angel: 'Its eyes are a searching light. Stay out of them.',
  caught: 'A THIEF AMONG THE FAITHFUL!',
  caughtClem: 'I KNOW YOU ARE THERE, CHILD.',
  caughtAngel: 'THE ANGEL HAS SEEN YOU.',
  caughtFam: 'A FAMILY WAS SEEN. THEY ARE TAKEN BACK.',
  e1: 'Empty. Every chapel empty. My flock is stolen from me.',
  e1b: 'Gone. Some of my flock are gone, stolen from me in the night.',
  e1c: 'Someone has walked in my house tonight. I can smell the night air on the stones.',
  e2b: 'They are being taken from me, my Angel, one family after another. What would you have me do?',
  e2c: 'A thief came for my flock, my Angel, and she will come again. What would you have me do?',
  e2: 'They are gone, my Angel. Every one of them. What would you have me do?',
  e3: 'Open yourself to me, little priest. Let me weep through your eyes.',
  e4: 'Yes... yes. I am yours.'
};

// ---- the nave: floor (x, width, height), no ledges, the cover, the acolytes ----
const RC_MAP = {
  len: 7050, exit: 6840,
  cols: [[-200, 1000, 0], [800, 240, 62], [1040, 1460, 0], [2500, 180, 64], [2680, 150, 128], [2830, 200, 64],
         [3030, 1420, 0], [4450, 220, 66], [4670, 1530, 0], [6200, 200, 64], [6400, 900, 0]],
  ledges: [],
  cover: [
    [330, 'pew', -1], [560, 'pillar', -1], [700, 'pew', -1], [875, 'font', 62], [1160, 'confess', -1],
    [1450, 'pew', -1], [1610, 'pillar', -1], [1860, 'tomb', -1], [2050, 'pew', -1], [2340, 'confess', -1],
    [2455, 'pillar', -1], [2548, 'font', 64], [2750, 'font', 128], [2880, 'pillar', 64],
    [3260, 'pew', -1], [3620, 'pew', -1], [3800, 'pew', -1], [3950, 'tomb', -1], [4170, 'pew', -1],
    [4395, 'pillar', -1], [4520, 'font', 66],
    [4930, 'pew', -1], [5110, 'confess', -1], [5430, 'tomb', -1], [5580, 'pew', -1], [5700, 'pillar', -1],
    [5930, 'pew', -1], [6040, 'confess', -1], [6275, 'font', 64], [6500, 'pew', -1], [6760, 'pillar', -1]
  ],
  // the acolytes up on raised floor stand toward its far end, with cover where her jump lands, so she can
  // jump up, hide, and wait for his back (not strike him in the middle of the jump)
  // x, on, frames looking away, frames searching, start offset
  guards: [
    [600, -1, 280, 220, 0], [995, 62, 300, 240, 120],
    [1720, -1, 300, 240, 60], [2220, -1, 280, 230, 160],
    [2645, 64, 280, 230, 40], [2960, 64, 300, 220, 100],
    [4615, 66, 280, 230, 0],
    [5300, -1, 300, 240, 80], [5790, -1, 280, 230, 150],
    [6365, 64, 280, 230, 60], [6640, -1, 300, 250, 120]
  ]
};
// the cathedral's furniture: widths and heights (for hiding and for sight, dungeon.js)
Object.assign(DUN_COVER_W, { pew: 130, tomb: 96, confess: 74, pillar: 34, font: 44 });
Object.assign(DUN_COVER_H, { pew: 40, tomb: 44, confess: 100, pillar: 420, font: 46 });

// how many families she led out (3: all of them): what Clement, Sarai and the story scroll say afterward. Kept through
// checkpoints and save codes (which only tell all, some and none apart: ui.js)
let vigilSaved = 3;
function startRescue(withIntro) { startDungeon(withIntro, false, true); }
function rcAt(D) { return !!D && !!D.rc; }

function rcInit(D, withIntro) {
  const fY = dunFloorY();
  D.s.inCell = false; D.s.dagger = true; D.door = 1; D.keys = 1;
  D.drunk = { leave: 1, slump: 1, dead: 1 };
  D.families = RC_FAMILIES.map((f, i) => rcMakeFamily(f, i));
  D.clem = { x: RC_CLEM_X0 + 60, dir: 1, st: 'walk', t: 0, pulseT: RC_PULSE_EVERY, ring: -1, pulses: 0, cast: 0 };
  D.statues = RC_STATUES.map((x, i) => ({ x: x, seed: 300 + i, glow: 0 }));
  D.angel = null;            // the woken angel { x, y, face, t, ... } (drawn by drawNaveAngel)
  D.woke = false;            // the wake cutscene has played
  D.motes = [];              // Clement's spell drifting to the statue
  D.ext = withIntro ? 0 : 1; // 1 once inside (the intro starts outside)
  D.endView = false;
  D.title = 0;
  D.choice = null;          // FREE THEM or MOVE ON at a chapel (rcOpenChoice)
  if (withIntro) D.steps = rcIntroSteps();
}
function rcMakeFamily(f, i) {
  const fY = dunFloorY(), n = f.who.length;
  return { i: i, x: f.x, door: f.door, st: 'held', cryT: 0, crying: 0, wake: 0,
    members: f.who.map((k, j) => ({ kind: k, x: f.x - (n - 1) * 13 + j * 26, y: fY, face: 1, pose: 'kneel', anim: j, hidden: false, out: 0, pal: RC_FAM_COLS[i], seed: i * 10 + j })) };
}
function rcActiveFamily(D) { return D.families.find(f => f.st === 'follow' || f.st === 'stay') || null; }
function rcEscorting(D) { return !!rcActiveFamily(D); }
function rcSafeCount(D) { return D.families.filter(f => f.st === 'safe').length; }

function rcIntroSteps() {
  return [
    { act: 'ext', frames: 330 },                       // outside: the cathedral by night, the families walking in
    { say: 'NARR', text: RC_LINES.n0 },
    { say: 'SARAI', text: RC_LINES.s0 },
    { act: 'enter', frames: 70, noSkip: true },        // in through the west door
    { say: 'SARAI', text: RC_LINES.s1 },
    { say: 'SARAI', text: RC_LINES.s2 },
    { say: 'SARAI', text: RC_LINES.s3 },
    { act: 'go' }
  ];
}
function rcWakeSteps() {
  return [
    { act: 'toClem', frames: 150 },                    // the view runs back to Clement, who raises his arms
    { say: 'CLEM', text: RC_LINES.c1 },
    { act: 'wake', frames: 220, noSkip: true },        // his spell drifts to a statue; it wakes and rises
    { say: 'SARAI', text: RC_LINES.what },
    { act: 'back', frames: 60 },
    { act: 'resume' }
  ];
}
function rcEndSteps() {
  const n = dungeon ? rcSafeCount(dungeon) : vigilSaved, all = n >= RC_FAMILIES.length;
  return [
    { act: 'out', frames: 110 },                       // out through the north door into the night
    { act: 'clemEnd', frames: 200 },                   // inside: Clement comes to an empty chapel
    { say: 'CLEM', text: all ? RC_LINES.e1 : n ? RC_LINES.e1b : RC_LINES.e1c },
    { say: 'CLEM', text: all ? RC_LINES.e2 : n ? RC_LINES.e2b : RC_LINES.e2c },
    { say: 'WEEP', text: RC_LINES.e3 },
    { say: 'CLEM', text: RC_LINES.e4 },
    { act: 'weep', frames: 200, noSkip: true },        // his eyes weep; every statue's eyes kindle
    { act: 'fin', frames: 60, noSkip: true }
  ];
}

// ---- the cutscenes (called every frame from updateDungeonScene()) ----
function rcSceneAct(D, s) {
  const S = D.s, fY = dunFloorY(), vw = dunViewW(), C = D.clem;
  rcUpdateMotes(D);
  rcUpdateStatueGlow(D);
  if (s.act === 'ext') {
    D.ext = 0;
    if (D.st === 1) D.title = 230;
  } else if (s.act === 'enter') {
    if (D.st === 1) { D.ext = 0; D.fade = 0; }
    if (D.st >= 35 && !D.ext) { D.ext = 1; D.fade = 50; D.cam = 0; }
  } else if (s.act === 'toClem') {
    if (D.st === 1) { D.camFrom = D.cam; C.st = 'cast'; C.cast = 0; C.ring = -1; sound.magicShimmer(1.2, 0.2); }
    const k = Math.min(1, D.st / 70), e = k * k * (3 - 2 * k);
    D.cam = D.camFrom + (rcCamOn(C.x) - D.camFrom) * e;
    C.cast = Math.min(1, D.st / 60);
  } else if (s.act === 'wake') {
    const st = D.statues[RC_WAKE_STATUE];
    if (D.st === 1) { D.camFrom = D.cam; }
    const k = Math.min(1, D.st / 80), e = k * k * (3 - 2 * k);
    D.cam = D.camFrom + (rcCamOn(st.x) - D.camFrom) * e;
    if (D.st < 70 && D.st % 2 === 0) D.motes.push({ x: C.x + (Math.random() - 0.5) * 20, y: fY - 80, tx: st.x, ty: fY - 150, t: 0, life: 110 + Math.random() * 30, hue: Math.random() * 360 });
    if (D.st === 90) { D.angel = rcMakeAngel(st); sound.stoneGrind(); }
    const A = D.angel;
    if (A) {
      A.t++;
      if (A.state === 'wake') { A.wake = Math.min(1, A.t / 70); A.shake = (1 - A.wake) * 3; if (A.t >= 70) { A.state = 'search'; A.t = 0; sound.angelCry(); } }
      else { A.y += (A.hy - A.y) * 0.05; A.flap += 0.2; }
    }
  } else if (s.act === 'back') {
    if (D.st === 1) D.camFrom = D.cam;
    const k = Math.min(1, D.st / 50), e = k * k * (3 - 2 * k);
    D.cam = D.camFrom + (rcCamOn(S.x, 0.3) - D.camFrom) * e;
    C.cast = Math.max(0, C.cast - 0.03);
  } else if (s.act === 'resume') {
    if (D.angel) { D.angel.state = 'search'; D.angel.wake = 1; D.angel.shake = 0; D.angel.y = D.angel.hy; }
    C.st = 'walk'; C.cast = 0; C.t = 0; C.pulseT = RC_PULSE_EVERY;
    D.steps = null; D.phase = 'play'; state = 'PLAYING';
    dunThink('angel', RC_LINES.angel, 220);
  } else if (s.act === 'out') {
    S.face = 1; S.mode = 'walk'; S.anim += 0.18; S.hidden = false;
    S.x += DUN_WALK;
    D.cam += (Math.max(0, Math.min(DUN_LEN - vw, S.x - vw * 0.4)) - D.cam) * 0.1;
    D.out = Math.max(0, Math.min(1, (D.st - 60) / 45));
  } else if (s.act === 'clemEnd') {
    if (D.st === 1) {
      D.endView = true; D.out = 0; D.fade = 50;
      C.x = RC_FAMILIES[1].x - 220; C.dir = 1; C.st = 'walk'; C.cast = 0; C.ring = -1;
      D.cam = rcCamOn(RC_FAMILIES[1].x - 60);
      D.angel = null;
    }
    if (C.x < RC_FAMILIES[1].x - 50) { C.x += 0.9; C.walkA = (C.walkA || 0) + 0.15; } else C.st = 'stand';
  } else if (s.act === 'weep') {
    if (D.st === 1) { C.st = 'weep'; sound.magicShimmer(2.5, 0.25); }
    C.weep = Math.min(1, D.st / 120);
  } else if (s.act === 'fin') {
    C.weep = 1;
  }
  if (s.say === 'CLEM' && D.endView && s.text === RC_LINES.e4) C.cast = Math.min(1, C.cast + 0.04);
}
function rcSkipAct(D, s) {
  if (s.act === 'ext') D.title = Math.min(D.title, 40);
  if (s.act === 'toClem') { D.cam = rcCamOn(D.clem.x); D.clem.cast = 1; }
  if (s.act === 'back') D.cam = rcCamOn(D.s.x, 0.3);
  if (s.act === 'out') D.out = 1;
  if (s.act === 'clemEnd') { D.clem.x = RC_FAMILIES[1].x - 50; D.clem.st = 'stand'; }
}
function rcCamOn(x, k) { const vw = dunViewW(); return Math.max(0, Math.min(DUN_LEN - vw, x - vw * (k === undefined ? 0.5 : k))); }

function rcFinish() {
  if (dungeon) vigilSaved = rcSafeCount(dungeon);
  dungeon = null;
  obstacles = []; battlements = []; archers = []; knights = []; trebuchets = []; arrows = []; trebuchetBoulders = [];
  flames = []; particles = []; floatingTexts = [];
  currentLevel = 4; levelTimerSeconds = 0;
  dragon.x = dragon.baseX || 80; dragon.y = height * 0.4; dragon.velocity = 0;
  lives = maxLives; updateHeartsDisplay();
  levelDialogueType = 'RESCUE_CLEAR';
  state = 'LEVEL_DIALOGUE';
  updateLevelBadgeUI();
}

// ---- the level (state PLAYING), from updateDungeon(): before she moves ----
function rcUpdate(D) {
  const s = D.s;
  D.ext = 1;
  rcUpdateClement(D);
  rcUpdateAngel(D);
  rcUpdateMotes(D);
  rcUpdateStatueGlow(D);
  // Clement wakes the angel
  if (!D.woke && s.x >= RC_WAKE_AT && s.ground) {
    D.woke = true;
    D.hold = false; s.mode = 'idle'; s.target = null; s.hidden = false;
    D.phase = 'scene'; D.steps = rcWakeSteps(); D.i = 0; D.st = 0; D.typed = 0; D.thought = null;
    state = 'DUNGEON';
    return;
  }
  // her thoughts
  const held = D.families.find(f => f.st === 'held' && Math.abs(f.x - s.x) < 260);
  if (held) dunThink('sleepers', RC_LINES.sleepers, 200);
  if (s.x > RC_CLEM_X0 - 290 && s.x < RC_CLEM_X1 + 200 && D.clem.st !== 'pray') dunThink('clem', RC_LINES.clem, 300);
  rcClemTrack(D);
}

// ---- keeping track of Clement: what she says about him, and MOVE BACK ----
function rcInClemZone(D) { return D.s.x > RC_CLEM_X0 - 440 && D.s.x < RC_CLEM_X1 + RC_PULSE_R + 40; }
// frames she needs to walk from where she is to beyond the reach of his altar
function rcPassFrames(D) { return (RC_CLEM_X1 + RC_PULSE_R - D.s.x) / DUN_WALK; }
// 'back': he is ahead and too near, or coming; 'on': he comes up from behind her
function rcClemThreat(D) {
  const s = D.s, C = D.clem, d = C.x - s.x, st = C.st === 'shudder' ? C.prevSt : C.st, slack = D.back ? 30 : 0;
  if (st === 'pray') return d > 0 && d < RC_PULSE_R + 90 + slack && rcPassFrames(D) > RC_PRAY - C.t + 120 ? 'back' : null;
  if (st !== 'walk' && st !== 'preach') return null;
  if (d > 0) return d < RC_PULSE_R + (st === 'walk' && C.dir < 0 ? 90 : 25) + slack ? 'back' : null;
  return -d < RC_PULSE_R + 60 && (C.dir > 0 || st === 'preach') ? 'on' : null;
}
// the last hiding place behind her that is out of his reach (or else the farthest she can run back to)
function rcBackSpot(D) {
  const s = D.s, C = D.clem, fam = D.families.some(f => f.st === 'follow');
  if (!s.ground || s.ledge >= 0) return null;
  const L = D.cover.filter(c => {
    if (c.x > s.x - 40 || c.ledge >= 0 || Math.abs(c.y - s.y) > 3 || (fam && !RC_BIG[c.kind])) return false;
    for (let x = c.x; x <= s.x; x += 8) if (Math.abs(dunColTop(x) - s.y) > 2) return false;
    return true;
  }).sort((a, b) => b.x - a.x);
  return L.find(c => C.x - c.x > RC_PULSE_R + 90) || L[L.length - 1] || null;
}
function rcSay(D, text, dur) { D.thought = { text: text, t: 0, dur: dur }; }
function rcClemTrack(D) {
  const s = D.s, C = D.clem, us = rcActiveFamily(D) && rcActiveFamily(D).st === 'follow';
  if (D.sayT > 0) D.sayT--;
  if (D.backing && !(s.mode === 'seek' && s.target === D.backing)) D.backing = null;
  if (C.st !== 'pray') C.told = false;
  const threat = rcInClemZone(D) && !dunBusy(s) && s.mode !== 'kill' ? rcClemThreat(D) : null;
  D.back = threat === 'back' && !D.backing ? rcBackSpot(D) : null;
  if (!rcInClemZone(D)) return;
  // the first time he comes near: cover does not stop him
  const busy = D.thought && D.thought.text === RC_LINES.clem && D.thought.t < 190 && !D.back;   // (let her finish her first words about him)
  if (!busy && !D.said.sense && C.st !== 'pray' && C.st !== 'shudder' && Math.abs(C.x - s.x) < RC_PULSE_R + 90) {
    D.said.sense = true; D.sayT = 130;
    rcSay(D, us ? RC_LINES.senseUs : RC_LINES.sense, 150);
    sound.magicShimmer(0.4, 0.12);
    return;
  }
  const key = D.back ? 'back' : threat === 'on' ? 'on' : null;
  if (!key) D.sayKey = null;
  else if (!(D.sayT > 0) && D.sayKey !== key) { D.sayKey = key; D.sayT = 120; rcSay(D, key === 'back' ? RC_LINES.back : us ? RC_LINES.onUs : RC_LINES.on, 170); }
  // every time he kneels, wherever he is: is there time to run past him?
  if (C.st === 'pray' && C.t >= 20 && !C.told && !D.back) {
    C.told = true;
    const time = rcPassFrames(D) < RC_PRAY - C.t;
    rcSay(D, time ? (us ? RC_LINES.prayUs : RC_LINES.pray) : RC_LINES.soon, time ? 240 : 170);
    if (time) sound.magicShimmer(0.5, 0.15);
  }
}
function rcMoveBack() {
  const D = dungeon;
  if (!dungeonPlaying() || !D.rc || D.caught || D.choice || !D.back) return;
  const s = D.s, c = D.back;
  if (!s.ground || dunBusy(s) || s.mode === 'kill') return;
  D.hold = false; D.back = null; D.backing = c;
  s.target = c; s.tx = c.x; s.mode = 'seek'; s.hidden = false; s.hideT = 0;
  sound.whoosh();
}

function rcUpdateClement(D) {
  const C = D.clem;
  C.t++;
  if (C.ring >= 0) { C.ring += RC_PULSE_GROW; if (C.ring > RC_PULSE_R + 30) C.ring = -1; }
  if (C.st === 'walk') {
    C.x += C.dir * RC_CLEM_SPEED; C.walkA = (C.walkA || 0) + 0.08;
    if (C.dir > 0 && C.x >= RC_CLEM_X1) { C.x = RC_CLEM_X1; C.st = 'pray'; C.t = 0; }
    else if (C.dir < 0 && C.x <= RC_CLEM_X0) { C.x = RC_CLEM_X0; C.st = 'preach'; C.t = 0; }
  } else if (C.st === 'pray') {
    if (C.t >= RC_PRAY) { C.st = 'walk'; C.dir = -1; C.t = 0; C.pulseT = RC_PULSE_EVERY; }
  } else if (C.st === 'preach') {
    if (C.t >= RC_PREACH) { C.st = 'walk'; C.dir = 1; C.t = 0; }
  } else if (C.st === 'shudder') {
    if (C.t >= RC_SHUDDER) { C.st = C.prevSt || 'walk'; C.t = 0; C.pulseT = RC_PULSE_EVERY; }
    return;
  }
  // the pulse: while he walks or preaches
  if (C.st === 'walk' || C.st === 'preach') {
    C.pulseT--;
    if (C.pulseT === RC_PULSE_WARN && (C.pulses + 1) % 4 === 0) {   // every fourth: the Angel moves in him instead
      C.prevSt = C.st; C.st = 'shudder'; C.t = 0; C.pulses++;
      if (Math.abs(D.s.x - C.x) < 600) dunThink('shudder', RC_LINES.shudder, 220);
      return;
    }
    if (C.pulseT <= 0) { C.ring = 0; C.pulseT = RC_PULSE_EVERY; C.pulses++; if (Math.abs(D.s.x - C.x) < 700) sound.magicShimmer(0.6, 0.1); }
  }
}
function rcClemWarn(C) { return (C.st === 'walk' || C.st === 'preach') && C.pulseT <= RC_PULSE_WARN ? 1 - C.pulseT / RC_PULSE_WARN : 0; }

function rcMakeAngel(st) {
  const fY = dunFloorY(), h = NAVE_ANGEL_H;
  return { x: st.x, y: fY - NAVE_PEDESTAL_H - h * 0.5, hy: fY - RC_ANGEL_LIFT, state: 'wake', t: 0, wake: 0, shake: 0, face: 1,
    sword: -Math.PI / 2, prevSword: -Math.PI / 2, seed: st.seed, hitFlash: 0, burn: 0, hp: NAVE_ANGEL_HP, vx: 0, vy: 0, flap: 0, trail: null, pause: 0, sweep: 0 };
}
function rcUpdateAngel(D) {
  const A = D.angel;
  if (!A) return;
  A.t++; A.flap += 0.16; A.sweep += 0.028;
  A.y += (A.hy + Math.sin(A.t * 0.03) * 10 - A.y) * 0.05;
  if (A.pause > 0) { A.pause--; if (A.pause === 0) A.face = -A.face; return; }
  A.x += A.face * RC_ANGEL_SPEED; A.vx = A.face * RC_ANGEL_SPEED;
  if ((A.face > 0 && A.x >= RC_ANGEL_X1) || (A.face < 0 && A.x <= RC_ANGEL_X0)) A.pause = 90;
}
// its searching beam: down and ahead from its weeping eyes
function rcAngelCone(A) {
  if (!A || A.state !== 'search') return null;
  const h = NAVE_ANGEL_H;
  const a = A.face > 0 ? 1.15 : Math.PI - 1.15;
  return { x: A.x + A.face * 3, y: A.y - h * 0.31, a: a + Math.sin(A.sweep) * 0.38 * A.face, hw: 0.2, len: 360, search: true };
}
function rcUpdateMotes(D) {
  D.motes.forEach(m => { m.t++; const k = Math.min(1, m.t / 90); m.cx = m.x + (m.tx - m.x) * k; m.cy = m.y + (m.ty - m.y) * k - Math.sin(k * Math.PI) * 120; });
  D.motes = D.motes.filter(m => m.t < m.life);
}
function rcUpdateStatueGlow(D) {
  const C = D.clem;
  D.statues.forEach((st, i) => {
    const near = Math.abs(st.x - C.x) < 170 || (C.st === 'weep');
    st.glow += ((near ? 1 : 0) - st.glow) * 0.05;
  });
}

// ---- after she moves: the family follows, hides, cries, leaves by its door ----
function rcAfterMove(D) {
  const s = D.s, fY = dunFloorY();
  D.families.forEach(F => {
    if (F.st === 'held') { F.members.forEach(m => { m.pose = 'kneel'; m.hidden = true; }); return; }
    if (F.st === 'safe') return;
    const live = F.members.filter(m => m.out < 1);
    // where each goes
    let spots = null;
    const c = s.target;
    const atCover = F.st === 'follow' && s.ground && s.ledge < 0 && (s.mode === 'seek' || s.mode === 'hide') && c && c.ledge < 0 && Math.abs(c.y - fY) < 3;
    let room = 0;
    if (atCover && RC_BIG[c.kind]) {
      const slots = rcCoverSlots(c);
      room = slots.length;
      // those who fit go behind it; the rest wait beside it, standing and in plain sight
      spots = live.map((m, k) => k < room ? slots[k] : c.x - c.w / 2 - 16 - (k - room) * RC_FOLLOW_GAP);
    }
    live.forEach((m, k) => {
      let tx = m.x, crouch = false;
      if (F.st === 'follow') {
        if (spots) { tx = spots[k]; crouch = s.mode === 'hide'; }
        else {
          tx = s.x - (24 + k * RC_FOLLOW_GAP);
          crouch = s.mode === 'hide' || s.mode === 'exposed';
        }
        if (m.out > 0 || tx >= F.door - 4) tx = Math.max(tx, F.door);   // at the door: out they go
      } else crouch = true;                            // STAY: they wait where they are, crouching
      if (m.out > 0) { m.out = Math.min(1, m.out + 1 / 30); m.x += (F.door - m.x) * 0.2; m.pose = 'walk'; m.anim += 0.15; return; }
      const dx = tx - m.x, far = Math.abs(dx);
      const sp = far > 50 || s.mode === 'seek' ? RC_RUN : Math.min(DUN_WALK + 0.2, far);
      if (far > 0.5) {
        const nx = m.x + Math.sign(dx) * Math.min(far, sp);
        if (dunColTop(nx + Math.sign(dx) * 6) >= fY - 2) m.x = nx;   // they cannot climb: a raised floor stops them
        m.face = Math.sign(dx); m.anim += far > 50 || s.mode === 'seek' ? 0.3 : 0.16;
        m.pose = far > 50 || s.mode === 'seek' ? 'run' : 'walk';
      } else {
        m.face = s.x >= m.x ? 1 : -1;
        m.pose = crouch && rcInBigCover(D, m.x) ? 'crouch' : 'stand';   // in the open they stand: only cover hides them
      }
      m.y = fY;
      if (F.st === 'follow' && m.x >= F.door - 6 && m.out === 0) { m.out = 0.01; if (!D.said['door' + F.i]) { D.said['door' + F.i] = true; D.thought = null; dunThink('door' + F.i, RC_LINES.door, 160); sound.knightHit(); } }
      m.hidden = m.pose === 'crouch' && rcInBigCover(D, m.x);
    });
    // she has hidden but some of them are still in the open: warn the player, every time (rcDrawExposed() marks them)
    const settled = F.st === 'follow' && (s.mode === 'hide' || s.mode === 'exposed');
    F.settleT = settled ? (F.settleT || 0) + 1 : 0;
    // only those with her at her hiding place count: on screen, beside her cover, and stopped there
    // (someone still running to her, or off screen, is not warned about)
    const reach = c && (s.mode === 'hide') ? c.w / 2 + 60 : 70;
    const vw = dunViewW();
    live.forEach(m => {
      m.exposed = settled && m.out === 0 && !m.hidden && m.pose !== 'run' && m.pose !== 'walk'
        && Math.abs(m.x - s.x) < reach && m.x > D.cam && m.x < D.cam + vw;
    });
    F.exposed = live.some(m => m.exposed);
    if (F.exposed && !F.warned) {
      F.warned = true;
      const key = c && RC_BIG[c.kind] && spots && live.length > room ? 'room' : 'small';
      D.said[key] = false; D.thought = null;
      dunThink(key, RC_LINES[key], 220);
      sound.knightHit();
    }
    if (!settled) F.warned = false;
    // a child left alone too long cries and stands up
    const kid = live.find(m => m.kind === 'child');
    if (kid && F.st === 'stay') {
      const mx = live.reduce((a, m) => a + m.x, 0) / live.length;
      if (Math.abs(mx - s.x) > RC_CRY_DIST) F.cryT++; else F.cryT = Math.max(0, F.cryT - 6);
      if (F.cryT >= RC_CRY_AT && !F.crying) { F.crying = RC_CRY_LEN; dunThink('cry', RC_LINES.cry, 200); sound.hit(); }
    } else F.cryT = 0;
    if (F.crying > 0) {
      F.crying--;
      if (kid) { kid.pose = 'cry'; kid.hidden = false; }
      if (F.crying === 0) F.cryT = RC_CRY_AT * 0.4;
      if (F.st === 'follow' && Math.abs(kid ? kid.x - s.x : 0) < 120) F.crying = 0;
    }
    // all out: safe
    if (F.members.every(m => m.out >= 1)) {
      F.st = 'safe';
      const r = addScore(RC_PTS_SAFE);
      D.pops.push({ x: F.door, y: fY - 130, text: 'FAMILY SAFE +' + r.totalPts, life: 130 });
      sound.powerup();
      D.thought = null;
      dunThink('safe' + F.i, RC_LINES['safe' + (rcSafeCount(D) - 1)], 240);
      if (s.ground && !dunBusy(s) && s.mode !== 'kill') dunCheckpoint(); else D.cpPending = true;
    }
  });
  if (D.cpPending && s.ground && !dunBusy(s) && s.mode !== 'kill' && !rcEscorting(D)) { D.cpPending = false; dunCheckpoint(); }
}
// the places behind a big cover where a family member fits, nearest her first (a pew 6, a tomb 4, a confessional 2)
function rcCoverSlots(c) {
  const out = [], half = c.w / 2 - 8;
  for (let d = 20; d <= half; d += 15) out.push(c.x - d, c.x + d);
  return out;
}
function rcInBigCover(D, x) {
  const fY = dunFloorY();
  return D.cover.some(c => RC_BIG[c.kind] && Math.abs(c.y - fY) < 3 && Math.abs(x - c.x) < c.w / 2 - 6);
}

// she cannot walk on past a family still kneeling, nor past its door while it is out of its chapel
function rcClamp(D) {
  const s = D.s;
  D.families.forEach(F => {
    if (F.st === 'held') {
      if (F.passed && Math.abs(s.x - F.x) > 160) F.passed = false;   // gone on and come back: she is asked again
      if (!F.passed && !rcEscorting(D) && s.ground && s.ledge < 0 && s.x > F.x - (F.members.length - 1) * 13 - 30 && s.x < F.x + 50 && s.mode !== 'act') rcOpenChoice(D, F);
    }
    if ((F.st === 'follow' || F.st === 'stay') && s.x > F.door + 60) { s.x = F.door + 60; if (D.hold) dunThink('without', RC_LINES.without, 200); }
  });
}

// ---- seen: the acolytes' cones and the angel's beam (her, and the family members not hidden),
// Clement's pulse (cover does not help, only distance) and Clement close by ----
function rcSeen(D) {
  const s = D.s, fY = dunFloorY();
  if (D.grace > 0) return false;
  const pts = [];                                      // [x, y head, y middle, who]
  const crouchH = s.mode === 'hide' || s.mode === 'exposed' ? 26 : 46;
  pts.push({ x: s.x, h: crouchH, sarai: true, hidden: s.hidden });
  const F = rcActiveFamily(D);
  // family members off screen pass every check: no one is caught where the player cannot see it
  const vw = dunViewW(), onScreen = x => x > D.cam - 8 && x < D.cam + vw + 8;
  if (F) F.members.forEach(m => { if (m.out === 0 && onScreen(m.x)) pts.push({ x: m.x, h: rcHeadH(m), hidden: m.hidden, m: m }); });
  // the woken angel's beam
  const acn = rcAngelCone(D.angel);
  if (acn) for (const p of pts) {
    if (p.hidden) continue;
    const py = p.sarai ? s.y : fY;
    if (dunInCone(acn, p.x, py - p.h) || dunInCone(acn, p.x, py - p.h * 0.5)) {
      rcCaught(D, { x: D.angel.x, y: D.angel.y + NAVE_ANGEL_H * 0.5 - 60, alarm: 1 }, p.sarai ? RC_LINES.caughtAngel : RC_LINES.caughtFam, 'angel');
      return true;
    }
  }
  // the acolytes see the family too (they see her in updateDungeon())
  if (F) for (const g of D.guards) {
    if (!g.alive) continue;
    const cn = dunGuardCone(g);
    if (!cn) continue;
    for (const p of pts) {
      if (p.sarai || p.hidden) continue;
      if (dunInCone(cn, p.x, fY - p.h) || dunInCone(cn, p.x, fY - p.h * 0.5)) {
        g.alarm = 1; g.face = p.x >= g.x ? 1 : -1;
        rcCaught(D, g, RC_LINES.caughtFam, 'guard');
        return true;
      }
    }
  }
  // Clement
  const C = D.clem, cy = fY - 40;
  if (C.st !== 'pray' && C.st !== 'shudder') {
    for (const p of pts) {
      const py = (p.sarai ? s.y : fY) - p.h * 0.5;
      const d = Math.hypot(p.x - C.x, py - cy);
      if (d < RC_CLEM_NEAR || (C.ring >= 0 && d <= C.ring && d <= RC_PULSE_R)) {
        rcCaught(D, { x: C.x, y: fY + 6, alarm: 1 }, RC_LINES.caughtClem, 'clem');
        return true;
      }
    }
  }
  return false;
}
function rcHeadH(m) {
  const c = m.kind === 'child';
  if (m.pose === 'crouch') return c ? 14 : 22;
  return c ? 34 : (m.kind === 'elder' ? 42 : 50);
}
function rcCaught(D, by, line, kind) {
  D.caught = { t: 0, by: by, line: line, kind: kind };
  D.title = 0; D.hold = false; D.thought = null; D.back = null;
  if (kind === 'clem') D.said.sense = false;            // she says it again after TRY AGAIN
  sound.hit(); if (kind === 'clem' || kind === 'angel') sound.magicShimmer(0.8, 0.2); else sound.knightHit();
}

// ---- checkpoints and TRY AGAIN ----
function rcSafeList(D) { return D.families.filter(f => f.st === 'safe').map(f => f.i); }
function rcRestart(D) {
  D.choice = null; D.back = D.backing = D.sayKey = null; D.sayT = 0;
  const safe = (D.cp && D.cp.safe) || [];
  D.families = RC_FAMILIES.map((f, i) => {
    const F = rcMakeFamily(f, i);
    if (safe.indexOf(i) >= 0) { F.st = 'safe'; F.members.forEach(m => { m.out = 1; }); }
    return F;
  });
  const C = D.clem;
  C.ring = -1; if (C.st === 'shudder' || C.st === 'cast') C.st = 'walk';
  C.pulseT = Math.max(C.pulseT, RC_PULSE_WARN + 40);
  D.cpPending = false;
}

// ---- at a chapel the action stops and she chooses: FREE THEM or MOVE ON (the red button only assassinates) ----
function rcAction(D) { return null; }
function rcOpenChoice(D, F) {
  const s = D.s;
  D.hold = false; s.mode = 'idle'; s.target = null; s.vx = 0; D.thought = null;
  s.x = Math.min(s.x, F.x - (F.members.length - 1) * 13 - 28);   // she stops just short of them
  s.face = 1;
  D.choice = { F: F, typed: 0, clock: 0, buttons: null,
    step: { say: 'SARAI', text: RC_LINES.ask, choice: [
      { id: 'free', label: 'FREE THEM', col: '#d4a017', edge: '#8a6a0c' },
      { id: 'move', label: 'MOVE ON', col: '#5d6d7e', edge: '#34404c' } ] } };
  sound.magicShimmer(0.3, 0.08);
}
function rcChoose(id) {
  const D = dungeon, C = D && D.choice;
  if (!C) return;
  D.choice = null;
  if (id === 'free') rcDoAction(D, { id: 'free', F: C.F });
  else { C.F.passed = true; sound.flap(); }
}
function rcChoiceTap(x, y) {
  const C = dungeon.choice;
  if (C.typed < C.step.text.length) { C.typed = C.step.text.length; return; }
  if (x === undefined || !C.buttons) return;
  const hit = C.buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (hit) rcChoose(hit.id);
}
function rcDoAction(D, a) {
  const s = D.s;
  if (a.id !== 'free') return;
  dunCheckpoint();                                     // a restart puts her here, with this family kneeling again
  s.mode = 'act'; s.act = 'free'; s.actT = 0; s.actF = a.F; s.hidden = false; s.target = null;
  s.face = a.F.x >= s.x ? 1 : -1;
  sound.magicShimmer(0.5, 0.12);
}
function rcActStep(D) {
  const s = D.s, F = s.actF;
  s.actT++;
  F.wake = Math.min(1, s.actT / 40);
  if (s.actT >= 44) {
    F.st = 'follow'; F.wake = 1;
    F.members.forEach(m => { m.pose = 'stand'; m.hidden = false; });
    const r = addScore(RC_PTS_FREE);
    D.pops.push({ x: F.x, y: dunFloorY() - 110, text: 'FAMILY FREED +' + r.totalPts, life: 110 });
    D.thought = null; D.said.free = false;
    dunThink('free', RC_LINES.free, 200);
    s.mode = 'idle';
    if (D.hold) s.mode = 'walk'; else dunSeekCover();
  }
}

// ---- STAY / COME ----
function rcFamilyToggle() {
  const D = dungeon;
  if (!dungeonPlaying() || !D.rc || D.caught || D.choice) return;
  const F = rcActiveFamily(D);
  if (!F) return;
  F.st = F.st === 'follow' ? 'stay' : 'follow';
  const lead = F.members.find(m => m.out === 0) || F.members[0];
  D.pops.push({ x: lead.x, y: dunFloorY() - 76, text: F.st === 'stay' ? 'STAY' : 'COME', life: 60 });
  sound.flap();
}
let rcBackShown = false, rcBtnShown = false, rcBtnLabel = null;
function rcUpdateFamilyBtn() {
  const btn = document.getElementById('familyBtn');
  if (!btn) return;
  const bk = document.getElementById('backBtn'), bon = !!dungeon && !!dungeon.rc && dungeonPlaying() && !!dungeon.back && !dungeon.caught && !dungeon.choice;
  if (bk && bon !== rcBackShown) { rcBackShown = bon; bk.style.display = bon ? 'block' : 'none'; }
  const D = dungeon, on = !!D && D.rc && (dungeonPlaying() || state === 'PAUSED');
  if (on !== rcBtnShown) { rcBtnShown = on; btn.style.display = on ? 'inline-block' : 'none'; rcBtnLabel = null; }
  if (!on) return;
  const F = rcActiveFamily(D);
  const lab = !F ? 'STAY <span class="btn-symbol">✋</span>' : (F.st === 'follow' ? 'STAY <span class="btn-symbol">✋</span>' : 'COME <span class="btn-symbol">👋</span>');
  if (lab !== rcBtnLabel) { rcBtnLabel = lab; btn.innerHTML = lab; }
  btn.classList.toggle('family-ready', !!F);
}
window.addEventListener('keydown', (e) => {
  if (e.repeat || !dungeonPlaying() || !dungeon.rc) return;
  if (dungeon.choice) {                                 // the chapel choice: F (or Enter) frees them, M (or the right arrow) moves on
    if (dungeon.choice.typed < dungeon.choice.step.text.length) { if (e.code === 'KeyF' || e.code === 'KeyM' || e.code === 'Enter') dungeon.choice.typed = 999; return; }
    if (e.code === 'KeyF' || e.code === 'Enter') { e.preventDefault(); rcChoose('free'); }
    else if (e.code === 'KeyM' || e.code === 'ArrowRight' || e.code === 'ArrowUp') { e.preventDefault(); rcChoose('move'); }
    return;
  }
  if (e.code === 'ArrowDown') { e.preventDefault(); rcFamilyToggle(); }
  if (e.code === 'ArrowLeft') { e.preventDefault(); rcMoveBack(); }
});
