// banquet.js — the banquet hall, Sarai's second stealth level, between level 4 and level 5 (render-banquet.js draws it)
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// It runs on the dungeon's engine (dungeon.js: startDungeon(withIntro, true) loads BQ_MAP, and dungeon.bq is set),
// so holding, hiding, jumping, the guards' cones of sight, ASSASSINATE, CAUGHT and TRY AGAIN all work the same.
// What the hall adds (the red button names the move it can make, dunAction() / bqAction()):
//   tables:     let go beside one and she hides under it; hold and she crawls along under it, still hidden
//   TOPPLE:     hidden behind a stuffed elk with revelers in front of it, she pushes it over onto its antlers
//   livery:     assassinating a servant puts her in his livery (dungeon.disguise): no one looks twice at her
//               until she hides somewhere past BQ_DISGUISE_END
//   POISON:     in livery at a feast table, she poisons the cups; the nobles there choke and die
//   CLIMB:      at the foot of a stair, up to the gallery on top of the bookcases; its carved balustrade
//               is drawn only: guards see through it, and no floor guard looks that high
//   SWING:      from the end of the west gallery, across on the great chandelier to the east gallery
//   CUT ROPE:   at the cleat on the east gallery: the chandelier crashes onto the great table
// Every noble killed is a noble head (a continue), as in the main game (bqKillNoble()).
// Checkpoints: after every kill and move, as in the dungeon, and at BQ_CHECKPOINTS.
// At the far end she breaks out through the window onto a parapet (bqEndSteps()); the view pulls back to
// Cyndraxx coming, she calls him, and level 5 starts straight from the scene.

const BQ_CRAWL = 1.15;            // px per frame crawling under a table
const BQ_RAIL_H = 44;             // the galleries' balustrade
const BQ_PTS_NOBLE = 300;
const BQ_CHOKE = 150;             // frames a poisoned noble chokes before he dies
const BQ_DISGUISE_END = 3790;
const BQ_CHECKPOINTS = [1900, 2700, 3800, 5700];
const BQ_GAL_A = 1, BQ_GAL_B = 2; // the galleries either side of the great chandelier (DUN_LEDGES indexes)
let bqWhipIn = 0;                 // frames left of the light fading off level 5's opening (render-banquet.js)
const BQ_WHIP_IN = 36;
const BQ_CRASH_PAN = 260, BQ_CRASH_ZOOM = 0.6;   // frames the view stays pulled back after the crash, and how far back
const BQ_CH_X = 4820, BQ_CH_Y = 230, BQ_CH_ANCHOR = 520, BQ_CLEAT = 5080;   // the chandelier: x, ring height, ceiling hook, rope cleat
const BQ_HANG = 66;               // from her hands on the ring to her feet
const BQ_PAN_FROM = 2300;         // the opening pan starts this far along the hall
const BQ_TITLE = ['THE FEAST', 'The slavers’ banquet hall'];
const BQ_LIVERY = { c: '#24305e', d: '#151d3d', belt: '#c9a64a', trim: '#e8c55a', cap: '#151d3d' };
const BQ_LINES = {
  lord: 'More wine! Let the dragon break his teeth on our walls. Tonight we feast!',
  s1: 'These fools. How they feast and make merry while they send their soldiers to die on the battlements.',
  s2: 'If I can just sneak through this banquet hall I can reach my Cyndraxx.',
  s3: 'Hold to move, let go to hide. When I can strike, the red button will tell me how.',
  elkSee: 'Those great beasts are only stuffed. If I hide behind one, I could push it over onto them.',
  topple: 'One good push, and those antlers will find them.',
  livery: 'A servant. If I take his livery, no one will look twice at me.',
  dressed: 'It fits well enough. Now, a little something for their wine.',
  poison: 'Their cups are full. A few drops of this, and they will feast no more.',
  drink: 'Drink deep, my lords.',
  wine: 'More wine, milady?',
  come: 'Come to me, Cyndraxx.',
  stranger: 'The nobility pay no attention to a stranger, and don\'t notice my knife.',
  unmask: 'Too many eyes ahead who know every servant by name. I must hide and lose the livery.',
  climb: 'A stair to the gallery. No one ever looks up.',
  swing: 'The great chandelier. If I can reach it, I can swing across.',
  cut: 'The rope that holds it up is tied off here. One cut...',
  caught: 'AN INTRUDER! SEIZE HER!',
  e1: 'Where did she go? She was right here!',
  e2: 'The cellars! The kitchens! Search everywhere! She cannot have gone far!',
  e3: 'I know you are near, beloved. At last we will be reunited.'
};

// ---- the hall: floor (x, width, height), galleries on the bookcases, stairs, furniture, guards and servants ----
const BQ_MAP = {
  len: 7450, exit: 7240,
  cols: [[-200, 1000, 0], [800, 220, 44], [1020, 1680, 0], [2700, 200, 44], [2900, 2800, 0], [5700, 240, 44], [5940, 1700, 0]],
  ledges: [[1320, 380, 150], [3980, 620, 150], [5040, 460, 150]],
  stairs: [[1180, 1320, 0, 150], [1700, 1840, 150, 0], [3820, 3980, 0, 150], [5500, 5660, 150, 0]],
  // x, kind, on (-1 the floor, a small number a gallery, or the height of a dais), group (the nobles it can kill), width
  cover: [
    [250, 'tapestry', -1], [520, 'bookcase', -1], [845, 'sideboard', 44], [1110, 'bear', -1],
    [1400, 'tapestry', -1], [1560, 'table', -1, null, 170], [1500, 'urn', 0], [1880, 'bookcase', -1],
    [1980, 'elk', -1, 'elk0'], [2190, 'tapestry', -1], [2320, 'bear', -1], [2440, 'elk', -1, 'elk1'], [2630, 'urn', -1],
    [2742, 'sideboard', 44], [2990, 'bookcase', -1], [3110, 'tapestry', -1], [3350, 'table', -1, 'feast', 260],
    [3530, 'bookcase', -1],
    [3900, 'tapestry', -1], [4120, 'urn', 1], [4240, 'bookcase', -1], [4470, 'urn', 1],
    [4820, 'table', -1, 'great', 360], [5160, 'urn', 2], [5400, 'bookcase', -1], [5580, 'urn', -1],
    [5745, 'sideboard', 44], [6000, 'tapestry', -1], [6420, 'elk', -1, 'elk2'], [6680, 'bookcase', -1],
    [6850, 'table', -1, null, 180], [7200, 'urn', -1]
  ],
  // x, on, frames looking away, frames searching, start offset; servants: { servant, x1 (walks x..x1), butler }
  // (for a servant the third value is how long a still one stands, the fourth how long he pauses to serve)
  // every guard stands in the open, well clear of the furniture, the nobles and the elk
  guards: [
    [680, -1, 300, 220, 0], [985, 44, 280, 230, 120], [1640, 0, 280, 230, 60],
    [2880, 44, 280, 220, 140], [2930, -1, 0, 80, 0, { servant: true, x1: 3200 }], [3480, -1, 0, 70, 100, { servant: true, x1: 3560, butler: true }],
    [3680, -1, 300, 240, 100],
    [4300, 1, 300, 240, 60], [4000, -1, 0, 90, 40, { servant: true, x1: 4140 }], [4420, -1, 280, 220, 0],
    [5200, -1, 300, 240, 150], [5440, 2, 300, 240, 40],
    [5900, 44, 280, 230, 60], [6160, -1, 300, 240, 120], [7080, -1, 320, 260, 90]
  ]
};
// the revelers: x, pose (drink, dance, sit), a lady, the group that can kill them (null: no one)
const BQ_NOBLES = [
  [360, 'drink', false, null], [395, 'drink', true, null], [1250, 'drink', false, null], [1530, 'sit', true, null], [1590, 'sit', false, null],
  [2040, 'dance', true, 'elk0'], [2075, 'dance', false, 'elk0'], [2110, 'dance', true, 'elk0'],
  [2500, 'drink', false, 'elk1'], [2535, 'drink', true, 'elk1'],
  [3250, 'sit', false, 'feast'], [3300, 'sit', true, 'feast'], [3350, 'sit', false, 'feast'], [3400, 'sit', true, 'feast'], [3450, 'sit', false, 'feast'],
  [4690, 'sit', false, 'great'], [4755, 'sit', true, 'great'], [4820, 'sit', false, 'great', true], [4885, 'sit', true, 'great'], [4950, 'sit', false, 'great'],
  [6480, 'dance', true, 'elk2'], [6515, 'dance', false, 'elk2'], [6550, 'drink', false, 'elk2'],
  [6820, 'sit', true, null], [6880, 'sit', false, null]
];

// storybook pictures, shown as steps { act: 'story', pic } (drawBanquetScene() in render-banquet.js)
const BQ_STORY = {
  feast: { src: 'assets/images/feast.jpg', cap: 'Dragon Queen Sarai slipped among the revelers with a dagger in her hand, and not one of them looked twice.' },
  parapet: { src: 'assets/images/parapet.jpg', cap: 'On the high parapet Sarai watched the burning sky, and listened for the beat of his wings.' }
};
const BQ_STORY_FRAMES = 540;       // 9 s each (a tap moves on)
Object.keys(BQ_STORY).forEach(k => { const im = new Image(); im.src = BQ_STORY[k].src; BQ_STORY[k].img = im; });

function startBanquet(withIntro) { startDungeon(withIntro, true); }
function bqMusic() {           // the feast's merry music in the hall, the beheading music on the parapet (audio.js)
  if (!dungeon || !dungeon.bq || !(state === 'PLAYING' || state === 'DUNGEON')) return null;
  return dungeon.outside ? 'sad' : 'ui';
}

function bqInit(D, withIntro) {
  D.steps = withIntro ? bqIntroSteps() : null;
  D.s.inCell = false; D.s.dagger = true; D.door = 1; D.keys = 1;
  D.drunk = { leave: 1, slump: 1, dead: 1 };
  D.nobles = BQ_NOBLES.map((n, i) => ({ i: i, x: n[0], y: dunColTop(n[0]), pose: n[1], female: n[2], group: n[3], crown: !!n[4],
    alive: true, dying: 0, how: null, choke: 0, poisoned: false, ph: hash2(i, 17) * 6.28, col: i % 6 }));
  D.chand = { x: BQ_CH_X, st: 'hang', ang: 0, av: 0, dy: 0, vy: 0, fx: BQ_CH_X, cutT: 0 };
  D.disguise = false; D.bqDead = []; D.cpNext = 0; D.shake = 0; D.fires = []; D.chaos = false;
  D.outside = false; D.ot = 0; D.winBroken = false;
  if (withIntro) D.cam = BQ_PAN_FROM;
}

function bqIntroSteps() {
  return [
    { act: 'open', frames: 260 },                     // the view glides back along the hall to her, past the feast
    { say: 'LORD', text: BQ_LINES.lord },
    { act: 'story', pic: 'feast', frames: BQ_STORY_FRAMES },
    { say: 'SARAI', text: BQ_LINES.s1 },
    { say: 'SARAI', text: BQ_LINES.s2 },
    { say: 'SARAI', text: BQ_LINES.s3 },
    { act: 'go' }
  ];
}
function bqEndSteps() {
  return [
    { act: 'window', frames: 80, noSkip: true },      // through the glass
    { say: 'GUARD', text: BQ_LINES.e1 },
    { say: 'GUARD', text: BQ_LINES.e2 },
    { act: 'parapet', frames: 170 },                  // outside: she waits on the parapet in the wind
    { act: 'story', pic: 'parapet', frames: BQ_STORY_FRAMES },
    { say: 'SARAI', text: BQ_LINES.e3 },
    { act: 'pull', frames: 230 },                     // the view pulls back: Cyndraxx comes over the castle
    { say: 'SARAI', text: BQ_LINES.come },
    { act: 'launch', frames: 40, noSkip: true }        // he swoops at us, and level 5 begins on the move
  ];
}

// the cutscene parts (called every frame from updateDungeonScene())
function bqSceneAct(D, s) {
  const S = D.s;
  if (D.phase === 'end' && !D.outside) {               // the view settles on the window she breaks
    const vw = dunViewW();
    D.cam += (Math.max(0, Math.min(DUN_LEN - vw, DUN_EXIT + 50 - vw * 0.6)) - D.cam) * 0.15;
  }
  if (s.act === 'open') {
    const k = Math.min(1, D.st / 230), e = k * k * (3 - 2 * k);
    D.cam = BQ_PAN_FROM * (1 - e);
  } else if (D.phase === 'intro') {
    D.cam = 0;
  } else if (s.act === 'window') {
    S.face = 1; S.anim += 0.3; S.hidden = false;       // a run at the window, then a dive into it
    if (D.st < 14) { S.mode = 'run'; S.x += (DUN_EXIT + 50 - S.x) * 0.22; }
    else S.leap = Math.min(1, (D.st - 14) / 10);
    if (D.st === 22) bqShatter(D);
    if (D.st > 24) S.gone = true;
    D.chaos = true;
  } else if (s.act === 'parapet' || s.act === 'pull' || s.act === 'launch' || (D.outside && s.say)) {
    if (!D.outside) { D.outside = true; D.fade = 40; D.ot = 0; }
    if (s.act === 'pull') { const k = Math.min(1, D.st / 200); D.pull = k * k * (3 - 2 * k); }
    if (s.act === 'launch') { D.pull = 1; D.launch = Math.min(1, D.st / 40); if (D.st === 1) sound.whoosh(); if (D.st >= 40) { dunFinish(); return; } }
    if (D.pull > 0 && D.ot % 22 === 0) { dragon.wingState = 1; if (D.pull > 0.5) sound.flap(); }
  }
}
function bqSkipAct(D, s) {
  if (s.act === 'open') D.cam = 0;
  if (s.act === 'pull') D.pull = 1;
}
function bqShatter(D) {
  const fY = dunFloorY(), wx = DUN_EXIT + 70;
  D.winBroken = true;
  sound.glassShatter ? sound.glassShatter() : sound.hit();
  for (let i = 0; i < 40; i++) particles.push({ x: wx + (Math.random() - 0.3) * 20, y: fY - 30 - Math.random() * 170, vx: 1 + Math.random() * 4, vy: -2 - Math.random() * 3,
    size: 2 + Math.random() * 3, life: 40 + Math.random() * 30, color: Math.random() < 0.5 ? '#cfe2ff' : '#9fb8e8' });
}

function bqFinish() {
  dungeon = null;
  obstacles = []; battlements = []; archers = []; knights = []; trebuchets = []; arrows = []; trebuchetBoulders = [];
  flames = []; particles = []; floatingTexts = [];
  currentLevel = 5; levelTimerSeconds = 0;
  dragon.x = dragon.baseX || 80; dragon.y = height * 0.4; dragon.velocity = 0;
  lives = maxLives; updateHeartsDisplay();
  // no START LEVEL screen: the parapet's swoop carries straight into level 5 (bqDrawWhipIn() fades the rush of light)
  state = 'PLAYING';
  dragon.velocity = dragon.jump; dragon.wingState = 1.0;
  sound.flap();
  bqWhipIn = BQ_WHIP_IN;
  announceLevelStart();
  updateLevelBadgeUI();
}

// ---- every frame (the level and the cutscenes): revelers, poison, the chandelier, the hall in uproar ----
function bqTick(D) {
  if (D.shake > 0.3) D.shake *= 0.88; else D.shake = 0;
  if (D.outside) D.ot++;
  D.nobles.forEach(n => {
    if (n.alive && n.poisoned) {
      n.choke++;
      if (n.choke === 1) sound.hit();
      if (n.choke >= BQ_CHOKE) { bqKillNoble(D, n, 'poison'); bqDone(D); }
    }
    if (!n.alive && n.dying > 0 && n.dying < 60) n.dying++;
  });
  const C = D.chand;
  if (C.st === 'sway' || C.st === 'hang') { C.av -= Math.sin(C.ang) * 0.0024; C.av *= 0.993; C.ang += C.av; }
  else if (C.st === 'fall') {
    C.vy += 0.75; C.dy += C.vy; C.cutT++;
    if (C.dy >= BQ_CH_Y - 38 - 30) { C.dy = BQ_CH_Y - 38 - 30; bqCrash(D); }
  }
  if (C.st === 'down') C.downT++;
  // the view pulls back to take in the whole table as the chandelier comes down, then eases in again
  const zk = bqCrashPan(D) ? BQ_CRASH_ZOOM : 1;
  D.zoomK = (D.zoomK || 1) + (zk - (D.zoomK || 1)) * (zk < 1 ? 0.06 : 0.04);
  if (Math.abs(D.zoomK - 1) < 0.002) D.zoomK = 1;
  if (C.st === 'down' && D.t % 4 === 0) {           // the wreck burns on the table
    const fY = dunFloorY();
    particles.push({ x: C.fx + (Math.random() - 0.5) * 220, y: fY - 44 - Math.random() * 20, vx: (Math.random() - 0.5) * 0.6, vy: -1.2 - Math.random() * 1.4,
      size: 2 + Math.random() * 2, life: 26 + Math.random() * 20, color: Math.random() < 0.5 ? '#ffb347' : '#ff6a2a' });
  }
  if (D.chaos) {                                       // after she is gone: the guards look every way but the right one
    D.guards.forEach(g => {
      if (!g.alive) return;
      g.alarm = 0;
      if (!g.servant) { if (g.st !== 'search') { g.st = 'search'; g.sweep = 0; } g.sweep += 0.07; }
      if ((D.t + g.i * 17) % 50 === 0) g.face = -g.face;
    });
  }
}

// ---- the level (state PLAYING): the livery wearing off, checkpoints, her thoughts ----
function bqUpdate(D) {
  const s = D.s;
  // past BQ_DISGUISE_END she means to lose the livery, but only sheds it once she is hidden behind something
  if (D.disguise && s.x >= BQ_DISGUISE_END) dunThink('unmask', BQ_LINES.unmask, 220);
  if (D.disguise && s.x >= BQ_DISGUISE_END && s.hidden) {
    D.disguise = false;
    D.pops.push({ x: s.x, y: s.y - 80, text: 'LIVERY DROPPED', life: 100 });
    dunCheckpoint();
  }
  // walking past a reveler for the first time
  if (!D.said.stranger && s.ledge < 0 && s.stair < 0 && D.nobles.some(n => n.alive && Math.abs(n.x - s.x) < 30)) dunThink('stranger', BQ_LINES.stranger, 260);
  const free = s.ground && s.stair < 0 && !dunBusy(s) && s.mode !== 'kill';
  if (D.cpPending && free) { D.cpPending = false; dunCheckpoint(); }
  if (D.cpNext < BQ_CHECKPOINTS.length && s.x >= BQ_CHECKPOINTS[D.cpNext] && free) {
    D.cpNext++;
    dunCheckpoint();
    D.pops.push({ x: s.x, y: s.y - 84, text: 'CHECKPOINT', life: 100 });
    sound.magicShimmer ? sound.magicShimmer(0.3, 0.08) : null;
  }
  // her thoughts: what the hall offers here
  const a = dunAction();
  if (a && a.id !== 'kill') dunThink(a.id, BQ_LINES[a.id], 220);
  if (a && a.id === 'kill' && a.g.servant && !D.disguise && s.x < BQ_DISGUISE_END) dunThink('livery', BQ_LINES.livery, 220);
  if (!D.said.elkSee) D.cover.forEach(c => {
    if (c.kind === 'elk' && !c.fall && Math.abs(c.x - s.x) < 170 && bqGroupAlive(D, c.group)) dunThink('elkSee', BQ_LINES.elkSee, 240);
  });
}
// while the chandelier hangs, the west gallery's carved end post stops her: the way on is the swing
function bqClamp(D) {
  const s = D.s, C = D.chand;
  // walking onto the foot of a stair takes her up it on her own, all the way to the gallery
  if (s.ground && s.mode === 'walk' && s.ledge < 0 && s.stair < 0) {
    const k = DUN_STAIRS.findIndex(st => st[2] === 0 && st[3] > 0 && s.x >= st[0] && s.x <= st[0] + 14);
    if (k >= 0) {
      s.stair = k; s.y = dunStairY(k, s.x); s.mode = 'climb'; s.hidden = false; s.target = null;
      dunThink('climb', BQ_LINES.climb, 200);
      return;
    }
  }
  if (s.ledge !== BQ_GAL_A || !s.ground || !(C.st === 'hang' || C.st === 'sway')) return;
  const A = dunLedge(BQ_GAL_A), xm = A.x + A.w - 8;
  if (s.x > xm) { s.x = xm; if (D.hold) dunThink('swing', BQ_LINES.swing, 220); }
}
function bqGroupAlive(D, group) { return !!group && D.nobles.some(n => n.alive && !n.poisoned && n.group === group); }

// what the red button can do here besides ASSASSINATE (dunAction() asks for a kill first)
function bqAction(D) {
  const s = D.s;
  if (!s.ground || dunBusy(s) || s.mode === 'kill') return null;
  const C = D.chand;
  if (s.mode === 'hide' && s.target && s.target.kind === 'elk' && !s.target.fall && bqGroupAlive(D, s.target.group))
    return { id: 'topple', label: 'TOPPLE', sym: '🦌', c: s.target };
  if (D.disguise && s.ledge < 0 && s.stair < 0) {
    const tb = D.cover.find(c => c.kind === 'table' && c.group && !c.poisoned && !c.broken && Math.abs(s.x - c.x) < c.w / 2 + 12 && bqGroupAlive(D, c.group));
    if (tb) return { id: 'poison', label: 'POISON', sym: '🧪', c: tb };
  }
  if (s.ledge === BQ_GAL_B && (C.st === 'hang' || C.st === 'sway')) return { id: 'cut', label: 'CUT ROPE', sym: '🔪' };
  if (s.ledge === BQ_GAL_A && (C.st === 'hang' || C.st === 'sway')) {
    const A = dunLedge(BQ_GAL_A);
    if (s.x > A.x + A.w - 150) return { id: 'swing', label: 'SWING', sym: '🕯️' };
  }
  if (s.ledge < 0 && s.stair < 0) {
    const k = DUN_STAIRS.findIndex(st => st[2] === 0 && st[3] > 0 && Math.abs(s.x - st[0]) < 38);
    if (k >= 0) return { id: 'climb', label: 'CLIMB', sym: '⬆' , k: k };
  }
  return null;
}
function bqDoAction(D, a) {
  const s = D.s;
  s.target = a.c && a.id === 'topple' ? s.target : s.target;
  if (a.id === 'climb') {
    s.stair = a.k; s.x = Math.max(s.x, DUN_STAIRS[a.k][0] + 1); s.y = dunStairY(a.k, s.x);
    s.mode = 'climb'; s.hidden = false; s.hideT = 0; s.target = null;
    sound.flap();
    return;
  }
  s.actT = 0; s.face = 1;
  if (a.id === 'swing') {
    s.mode = 'swing'; s.sx0 = s.x; s.sy0 = s.y; s.hidden = false; s.ledge = -1; s.target = null;
    D.chand.st = 'swing';
    sound.whoosh();
    return;
  }
  s.mode = 'act'; s.act = a.id; s.actC = a.c || null;
  if (a.id !== 'topple') { s.hidden = false; s.target = null; }
}

// the moves, frame by frame (updateDungeon() calls this instead of moving her)
function bqActStep(D) {
  const s = D.s, C = D.chand, fY = dunFloorY();
  s.actT++;
  if (s.mode === 'swing') { bqSwingStep(D); return; }
  if (s.act === 'topple') {
    const c = s.actC;
    if (s.actT === 6) sound.stoneGrind ? sound.stoneGrind(0.6) : sound.whoosh();
    c.fall = Math.min(1, Math.pow(Math.max(0, (s.actT - 6) / 30), 2));
    if (c.fall >= 0.8 && !c.impaled) { c.impaled = true; D.blockers = null; bqImpale(D, c); }
    if (s.actT >= 44) { c.fall = 1; s.mode = 'hide'; s.hideT = 5; s.hidden = true; s.target = c; dunCheckpoint(); }
  } else if (s.act === 'poison') {
    // in the livery no one looks twice: she offers a lady more wine and tips the vial into her goblet
    if (s.actT === 1) { D.said.wine = false; dunThink('wine', BQ_LINES.wine, 90); }
    if (s.actT === 40) sound.magicShimmer ? sound.magicShimmer(0.4, 0.1) : null;
    if (s.actT >= 82) {
      const tb = s.actC;
      tb.poisoned = true;                             // (she keeps the livery: no need to hide)
      let i = 0;
      D.nobles.forEach(n => { if (n.alive && n.group === tb.group) { n.poisoned = true; n.choke = -i * 24; i++; } });
      dunThink('drink', BQ_LINES.drink, 200);
      D.pops.push({ x: tb.x, y: tb.y - 90, text: 'THE WINE IS POISONED', life: 120 });
      s.mode = D.hold ? 'walk' : 'stand'; s.hidden = false;
      dunCheckpoint();
    }
  } else if (s.act === 'cut') {
    if (Math.abs(s.x - BQ_CLEAT) > 6 && s.actT <= 2) {  // first she goes to the cleat where the rope is tied off
      s.face = Math.sign(BQ_CLEAT - s.x); s.x += s.face * Math.min(DUN_RUN, Math.abs(BQ_CLEAT - s.x)); s.actT = 1; s.anim = (s.anim || 0) + 0.25;
      return;
    }
    if (s.actT === 10) {
      C.fx = C.x + Math.sin(C.ang) * (BQ_CH_ANCHOR - BQ_CH_Y);
      C.st = 'fall'; C.vy = 0; C.dy = 0; C.cutT = 0;
      sound.swordSwing ? sound.swordSwing() : sound.whoosh();
    }
    if (s.actT >= 26) { s.mode = 'idle'; if (D.hold) s.mode = 'walk'; else dunSeekCover(); }
  }
}
// across on the chandelier: a leap to its ring, a swing, a leap down onto the east gallery
function bqSwingStep(D) {
  const s = D.s, C = D.chand, fY = dunFloorY();
  const B = dunLedge(BQ_GAL_B), ax = C.x, ay = fY - BQ_CH_ANCHOR, L = BQ_CH_ANCHOR - BQ_CH_Y, t = s.actT;
  const ring = th => ({ x: ax + Math.sin(th) * L, y: ay + Math.cos(th) * L });
  s.face = 1;
  if (t <= 26) {
    const k = t / 26, r = ring(0);
    s.x = s.sx0 + (r.x - s.sx0) * k;
    s.y = s.sy0 + (r.y + BQ_HANG - s.sy0) * k - Math.sin(k * Math.PI) * 50;
    s.rot = 0; C.ang = 0; C.av = 0; s.swingPose = k < 0.75 ? 'jump' : 'hang';
  } else if (t <= 76) {
    const u = (t - 26) / 50, th = -0.3 * Math.sin(u * Math.PI * 2) * (1 - u) + 0.68 * u * u;
    if (t === 27) sound.knightHit();
    C.ang = th;
    const r = ring(th);
    s.x = r.x + Math.sin(th) * BQ_HANG; s.y = r.y + Math.cos(th) * BQ_HANG;
    s.rot = th; s.swingPose = 'hang';
  } else if (t <= 100) {
    if (t === 77) { C.st = 'sway'; C.av = 0.004; s.rx = s.x; s.ry = s.y; sound.whoosh(); }
    const k = (t - 76) / 24, tx = B.x + 34, ty = B.y;
    s.x = s.rx + (tx - s.rx) * k; s.y = s.ry + (ty - s.ry) * k - Math.sin(k * Math.PI) * 28;
    s.rot = 0; s.swingPose = 'jump';
  } else {
    s.x = B.x + 34; s.y = B.y; s.ledge = BQ_GAL_B; s.stair = -1; s.ground = true; s.rot = 0; s.swingPose = null;
    s.mode = 'idle';
    if (D.hold) s.mode = 'walk'; else dunSeekCover();
    dunCheckpoint();
  }
}

// the elk comes down: every reveler in front of it on the antlers
function bqImpale(D, c) {
  let n0 = 0;
  D.nobles.forEach(n => {
    if (!n.alive || n.group !== c.group) return;
    bqKillNoble(D, n, 'elk'); n0++;
    for (let i = 0; i < 14; i++) particles.push({ x: n.x, y: n.y - 20 - Math.random() * 20, vx: (Math.random() - 0.3) * 2.4, vy: -1 - Math.random() * 2.4, size: 2 + Math.random() * 2, life: 30 + Math.random() * 20, color: '#7a0f16', world: true });
  });
  sound.pierceHit(); sound.collapseBoom ? sound.collapseBoom() : null;
  D.shake = 7;
  bqDone(D, n0);
}
// the chandelier on the great table: the nobles, and the guards who stood beside it
function bqCrash(D) {
  const C = D.chand, fY = dunFloorY();
  C.st = 'down'; C.downT = 0;
  let n0 = 0;
  D.nobles.forEach(n => { if (n.alive && n.group === 'great') { bqKillNoble(D, n, 'crush'); n0++; } });
  D.guards.forEach(g => {
    if (!g.alive || g.ledge >= 0 || Math.abs(g.x - C.x) > 232) return;    // everyone at the great table, ends included
    g.alive = false; g.dying = 1; g.killFace = g.x < C.fx ? -1 : 1;
    D.bqDead.push(g.i);
  });
  const tb = D.cover.find(c => c.group === 'great');
  if (tb) tb.broken = true;
  sound.collapseBoom ? sound.collapseBoom() : null;
  sound.glassShatter ? sound.glassShatter() : null;
  D.shake = 14;
  for (let i = 0; i < 60; i++) {
    const crystal = i % 2 === 0;
    particles.push({ x: C.fx + (Math.random() - 0.5) * 120, y: fY - 50 - Math.random() * 20, vx: (Math.random() - 0.5) * 7, vy: -2 - Math.random() * 5,
      size: crystal ? 2 + Math.random() * 2 : 3 + Math.random() * 3, life: 40 + Math.random() * 30, color: crystal ? '#e8f4ff' : (Math.random() < 0.5 ? '#ffb347' : '#ff6a2a'), world: true });
  }
  D.pops.push({ x: C.fx, y: fY - 140, text: 'THE CHANDELIER FALLS!', life: 130 });
  bqDone(D, n0);
  D.cpPending = true;
}
// while the chandelier falls and for a moment after, the view frames both her and the great table
function bqCrashPan(D) { const C = D.chand; return C.st === 'fall' || (C.st === 'down' && C.downT < BQ_CRASH_PAN); }
function bqCamTarget(D, camT) {
  const C = D.chand;
  if (!bqCrashPan(D)) return camT;
  const vw = dunViewW(), mid = C.x * 0.75 + D.s.x * 0.25;     // the whole table, and her on the gallery
  return Math.max(0, Math.min(DUN_LEN - vw, mid - vw / 2));
}
// a burst of heads: the sound of it
function bqDone(D, n) { if (n === undefined || n > 0) sound.powerup(); }

// a noble killed: a head for the wall, a continue, as in the main game
function bqKillNoble(D, n, how) {
  n.alive = false; n.dying = 1; n.how = how; n.poisoned = false;
  awCount('blade');
  const type = n.female ? 'QUEEN' : 'KING';
  royalHeads++;
  royalHeadTypes.push(type);
  royalHeadNobles.push(randomNoble(type));
  if (type === 'KING') gameStats.kingsBeheaded++; else gameStats.queensBeheaded++;
  const r = addScore(BQ_PTS_NOBLE);
  const stack = D.pops.filter(p => p.head && p.life > 80).length;
  D.pops.push({ x: n.x, y: n.y - 78 - stack * 16, text: 'NOBLE HEAD +' + r.totalPts, life: 120, head: true });
  updateHeartsDisplay();
}

// a servant's death gives her his livery
function bqOnKill(D, g) {
  if (!g.servant || D.disguise || D.s.x >= BQ_DISGUISE_END) return;
  D.disguise = true;
  D.pops.push({ x: g.x, y: g.y - 90, text: 'DISGUISED', life: 110 });
  D.thought = null;
  dunThink('dressed', BQ_LINES.dressed, 220);
}
