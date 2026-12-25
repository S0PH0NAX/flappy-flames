// dungeon.js — Sarai's escape from the slavers' dungeon, between level 2 and level 3 (render-dungeon.js draws it)
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// The LEVEL 2 CONQUERED screen's CONTINUE starts it (startDungeon()). First a cutscene (state 'DUNGEON', a step
// list like the cathedral's): Sarai in her cell, her two guards drinking; one goes for more drink, the other
// slumps in a chair against the bars; she lifts his keys and dagger, kills him and unlocks the cell, and explains
// the controls. Then a side-scrolling stealth level (state 'PLAYING' with dungeon set, phase 'play'):
//   hold anywhere: she walks forward (right); let go: she runs for the nearest cover on her level (crates,
//   barrels, weapon racks, armor stands, drawn in front of her) and hides behind it.
//   The FIRE button is ASSASSINATE and the MODE button is JUMP (updateDungeonButtons()).
//   Guards stand with their backs to her, a dim cone of sight in front of them; then they turn and sweep a
//   lantern beam back the way she came, like a searchlight. Caught in any cone when not hidden: caught, and
//   TRY AGAIN restarts from the last guard she killed (dun.cp). From behind (or from cover right beside him)
//   ASSASSINATE kills a guard.
// At the stair at the far end (DUN_EXIT) she climbs out (end steps), then the DUNGEON_CLEAR dialogue and level 3.

const DUN_WALK = 1.9;          // px per frame while held
const DUN_RUN = 3.8;           // running for cover
const DUN_JUMP = -10.8, DUN_GRAV = 0.55;   // a jump clears about 100 px
const DUN_HOP = 2.6;           // forward speed through the air
const DUN_COVER_RANGE = 360;   // how far she will run for cover
const DUN_KILL_RANGE = 56;
const DUN_PTS_KILL = 250, DUN_PTS_ESCAPE = 1000;
let DUN_LEN = 8260, DUN_EXIT = 8080;
const DUN_TITLE = ['THE DUNGEON', 'Beneath the slavers’ keep'];
const DUN_LINES = {
  d0: 'Far below the slavers’ keep, Dragon Queen Sarai waits in a cell. Her two guards have been drinking since sundown.',
  g1: 'The jug is dry again.',
  g2: 'Then go and fill it. I am not getting up.',
  s1: 'He is asleep against the bars. The keys are on his belt, and a dagger beside them.',
  s2: 'Tap and hold to move forward. Release to hide. Don’t let them catch me.',
  s3: 'This dagger should serve, if I can sneak up on them without being seen.',
  e1: 'Night air. The battlements are above me. Cyndraxx, find me.',
  // her thoughts in the level
  jump: 'Too high to walk. I will have to jump.',
  kill: 'His back is turned. Now.',
  seen: 'Not yet. Wait for the light to pass.',
  caught: 'THE PRISONER! SHE IS LOOSE!'
};

// ---- the level: floor columns (x, width, height above the floor), ledges (x, width, height), cover and guards ----
// heights are px above the floor line dunFloorY()
let DUN_COLS = [
  [-200, 980, 0], [780, 240, 66], [1020, 760, 0], [1780, 260, 70], [2040, 190, 140],
  [2230, 890, 0], [3120, 240, 62], [3360, 760, 0], [4120, 220, 68], [4340, 120, 136],
  [4460, 810, 0], [5270, 280, 64], [5550, 930, 0], [6480, 200, 70], [6680, 200, 138],
  [6880, 370, 70], [7250, 1190, 0]
];
let DUN_LEDGES = [
  [1130, 290, 92], [2490, 230, 96], [4640, 260, 92], [5780, 300, 94], [7430, 240, 92]
];
// cover: x, kind, on (-1 the floor, a small number a ledge index, or the height of the raised column it stands on)
let DUN_COVER = [
  [450, 'crate', -1], [600, 'rack', -1], [905, 'barrels', 66], [1090, 'crate', -1], [1200, 'armor', 0],
  [1500, 'crate', -1], [1660, 'rack', -1], [1880, 'crate', 70], [2085, 'barrels', 140], [2330, 'crate', -1],
  [2560, 'armor', 1], [2690, 'crate', -1], [3000, 'rack', -1], [3210, 'barrels', 62], [3470, 'crate', -1],
  [3690, 'rack', -1], [3900, 'armor', -1], [4220, 'crate', 68], [4390, 'barrels', 136], [4550, 'rack', -1],
  [4690, 'armor', 2], [5010, 'barrels', -1], [5150, 'crate', -1], [5370, 'barrels', 64], [5640, 'crate', -1],
  [5830, 'crate', 3], [6010, 'rack', -1], [6240, 'crate', -1], [6330, 'armor', -1], [6560, 'crate', 70],
  [6740, 'barrels', 138], [7070, 'armor', 70], [7330, 'crate', -1], [7490, 'rack', 4], [7690, 'barrels', -1],
  [7940, 'armor', -1]
];
// guards (the last: back with his jug). No spot on the way may be in the searching gaze of two of them: where there are two
// levels, the ledge's guard and the next one on the floor stand at least 320 px apart. x, on (as cover), how long they look away and how long they search (frames), start offset, jug
let DUN_GUARDS = [
  [700, -1, 300, 220, 0], [1370, 0, 260, 240, 120], [1740, -1, 330, 200, 260], [2170, 140, 280, 230, 60],
  [2960, -1, 220, 200, 180], [2640, 1, 300, 240, 0], [3320, 62, 260, 220, 90], [3830, -1, 320, 260, 200],
  [4060, -1, 260, 220, 40], [4300, 68, 280, 240, 140], [4860, 2, 300, 230, 80], [5230, -1, 240, 200, 210],
  [5520, 64, 300, 250, 0], [6050, 3, 270, 230, 120], [6410, -1, 250, 210, 60], [6850, 138, 300, 260, 170],
  [7200, 70, 260, 220, 30], [7650, 4, 280, 240, 100], [8020, -1, 320, 260, 200, true]
];
// stairs: x0, x1 and the height above the floor at each end (the banquet hall's stairs to its galleries, banquet.js)
let DUN_STAIRS = [];
// the maps: the dungeon's, and the banquet hall's (BQ_MAP in banquet.js); dunUseMap() swaps the level data above
const DUN_MAP_CELL = { len: DUN_LEN, exit: DUN_EXIT, cols: DUN_COLS, ledges: DUN_LEDGES, cover: DUN_COVER, guards: DUN_GUARDS, stairs: [] };
function dunUseMap(m) {
  DUN_LEN = m.len; DUN_EXIT = m.exit; DUN_COLS = m.cols; DUN_LEDGES = m.ledges;
  DUN_COVER = m.cover; DUN_GUARDS = m.guards; DUN_STAIRS = m.stairs || [];
}

let dungeon = null;
function dungeonView() { return !!dungeon && (state === 'PLAYING' || state === 'PAUSED' || state === 'DUNGEON'); }
function dungeonPlaying() { return !!dungeon && state === 'PLAYING' && dungeon.phase === 'play'; }
function dungeonCinematic() { return !!dungeon && (state === 'DUNGEON' || (state === 'PLAYING' && !!dungeon.choice)); }   // also the vigil's chapel choice
function dungeonMusicOn() { return !!dungeon && !dungeon.bq && !dungeon.rc && (state === 'PLAYING' || state === 'DUNGEON'); }
function resetDungeon() { dungeon = null; }
// the world is drawn a little larger on tall screens, anchored at the floor line
function dunZoom() { return Math.max(1, Math.min(1.3, height / 620)) * (dungeon && dungeon.zoomK || 1); }   // (zoomK: the banquet hall pulls back for the chandelier)
function dunViewW() { return width / dunZoom(); }
function dunFloorY() { return Math.round(height - groundHeight - Math.max(26, height * 0.035)); }

// the surface at x on the floor columns (screen y)
function dunColTop(x) {
  const fY = dunFloorY();
  for (let i = 0; i < DUN_COLS.length; i++) { const c = DUN_COLS[i]; if (x >= c[0] && x < c[0] + c[1]) return fY - c[2]; }
  return fY;
}
function dunLedge(i) { const l = DUN_LEDGES[i]; return { x: l[0], w: l[1], y: dunFloorY() - l[2] }; }
// stairs (the banquet hall's): the surface at x, walking along one, and stepping onto one from a gallery's end
function dunStairY(k, x) {
  const st = DUN_STAIRS[k], u = Math.max(0, Math.min(1, (x - st[0]) / (st[1] - st[0])));
  return dunFloorY() - (st[2] + (st[3] - st[2]) * u);
}
function dunStairStep(s) {
  const st = DUN_STAIRS[s.stair];
  if (s.x >= st[0] && s.x <= st[1]) { s.y = dunStairY(s.stair, s.x); return; }
  const h = s.x > st[1] ? st[3] : st[2], fY = dunFloorY();
  s.stair = -1;
  if (h > 0) {                                         // off the top onto the gallery
    s.ledge = DUN_LEDGES.findIndex(l => Math.abs(l[2] - h) < 2 && s.x >= l[0] - 8 && s.x <= l[0] + l[1] + 8);
    s.y = fY - h;
    if (s.ledge < 0) { s.ground = false; s.vy = 0; s.airVx = 0; }
  } else { s.ledge = -1; s.y = dunColTop(s.x); }
  if (s.mode === 'climb') { if (dungeon.hold) s.mode = 'walk'; else dunSeekCover(); }
}
function dunOntoStair(s) {
  const L = DUN_LEDGES[s.ledge], end = s.x > L[0] + L[1] ? L[0] + L[1] : L[0];
  const k = DUN_STAIRS.findIndex(st => (Math.abs(st[0] - end) < 8 && Math.abs(st[2] - L[2]) < 2) || (Math.abs(st[1] - end) < 8 && Math.abs(st[3] - L[2]) < 2));
  if (k < 0) return false;
  s.ledge = -1; s.stair = k; s.y = dunStairY(k, s.x);
  return true;
}
function dunSurfY(on) { return on === -1 ? dunFloorY() : (on >= 0 && on < DUN_LEDGES.length ? dunLedge(on).y : dunFloorY() - on); }

function dunBuildCover() {
  return DUN_COVER.map((c, i) => {
    // widths (the banquet hall's furniture too: render-banquet.js); a table's width is its fifth value
    const w = c[4] || DUN_COVER_W[c[1]] || 50;
    const ledge = c[2] >= 0 && c[2] < 10 ? c[2] : -1;      // a small number is a ledge; a big one sits on a raised column
    return { i: i, x: c[0], kind: c[1], w: w, y: ledge >= 0 ? dunLedge(ledge).y : dunColTop(c[0]), ledge: ledge, group: c[3] || null, fall: 0 };
  });
}
const DUN_COVER_W = { crate: 46, barrels: 54, rack: 62, armor: 36, bookcase: 70, tapestry: 64, urn: 44, bear: 62, elk: 96, sideboard: 84, table: 200 };
function dunBuildGuards() {
  return DUN_GUARDS.map((g, i) => {
    const ledge = g[1] >= 0 && g[1] < 10 ? g[1] : -1;
    const o = g[5] && g[5] !== true ? g[5] : {};        // banquet servants: { servant, x1, butler }
    return { i: i, x: g[0], y: ledge >= 0 ? dunLedge(ledge).y : dunColTop(g[0]), ledge: ledge,
      away: g[2], search: g[3], off: g[4], jug: g[5] === true, alive: true, dying: 0, st: 'away', t: g[4], face: 1, sweep: 0, alarm: 0,
      servant: !!o.servant, butler: !!o.butler, x0: g[0], x1: o.x1 || g[0], pause: g[4], walkA: 0 };
  });
}

// ---- start ----
function startDungeon(withIntro, bq, rc) {
  dunUseMap(rc ? RC_MAP : (bq ? BQ_MAP : DUN_MAP_CELL));
  clearLevelExtras();
  flames = []; particles = []; floatingTexts = [];
  isHoldingAction = false; holdTimer = 0;
  invulnerableTimer = 0;
  khaleesiMounted = false; khaleesiCombo = 0;
  const fY = dunFloorY();
  dungeon = {
    phase: withIntro ? 'intro' : 'play', t: 0, clock: 0, fade: 50, title: 0,
    cam: 0, hold: false, cover: dunBuildCover(), guards: dunBuildGuards(),
    s: { x: 190, y: fY, vy: 0, ground: true, ledge: -1, stair: -1, mode: 'idle', target: null, hideT: 0, hidden: false,
         face: 1, anim: 0, airVx: 0, killT: 0, victim: null, dagger: !withIntro, inCell: !!withIntro },
    cp: { x: 250, killed: [] }, caught: null, said: {}, thought: null, pops: [],
    // the cutscene
    steps: withIntro ? dunIntroSteps() : null, i: 0, st: 0, typed: 0, buttons: null,
    door: withIntro ? 0 : 1, drunk: { leave: 0, slump: withIntro ? 0 : 1, dead: withIntro ? 0 : 1 }, reach: 0, slash: 0, keys: withIntro ? 0 : 1
  };
  dungeon.bq = !!bq;
  if (bq) bqInit(dungeon, withIntro);                  // the banquet hall (banquet.js)
  dungeon.rc = !!rc;
  if (rc) rcInit(dungeon, withIntro);                  // Clement's cathedral: the vigil (rescue.js)
  if (withIntro) { state = 'DUNGEON'; dungeon.title = 230; }
  else { dungeon.s.x = 250; dungeon.s.inCell = false; dunBeginPlay(true); }
  updateLevelBadgeUI();
}

function dunIntroSteps() {
  return [
    { act: 'open', frames: 130 },
    { say: 'NARR', text: DUN_LINES.d0 },
    { say: 'GUARD', text: DUN_LINES.g1 },
    { say: 'GUARD', text: DUN_LINES.g2 },
    { act: 'leave', frames: 170 },             // one staggers off for more drink; the other slumps against the bars
    { say: 'SARAI', text: DUN_LINES.s1 },
    { act: 'pick', frames: 140 },              // her hand through the bars: the keys and the dagger
    { act: 'slit', frames: 100, noSkip: true },
    { act: 'unlock', frames: 120 },
    { say: 'SARAI', text: DUN_LINES.s2 },
    { say: 'SARAI', text: DUN_LINES.s3 },
    { act: 'go' }
  ];
}
function dunEndSteps() {
  return [
    { act: 'climb', frames: 130 },
    { say: 'SARAI', text: DUN_LINES.e1 },
    { act: 'fin', frames: 60, noSkip: true }
  ];
}

function dunStep() { return dungeon && dungeon.steps ? dungeon.steps[dungeon.i] : null; }
function dunNext() {
  const D = dungeon;
  D.i++; D.st = 0; D.typed = 0;
  const s = dunStep();
  if (!s) return;
  if (s.act === 'leave') sound.flap();
  else if (s.act === 'pick') sound.magicShimmer(0.5, 0.15);
  else if (s.act === 'unlock') sound.knightHit();
  else if (s.act === 'go') dunBeginPlay(false);
  else if (s.act === 'climb') sound.whoosh();
}

function dunBeginPlay(fresh) {
  const D = dungeon;
  D.steps = null; D.phase = 'play';
  state = 'PLAYING';
  D.s.inCell = false; D.s.dagger = true; D.door = 1;
  D.drunk.slump = 1; D.drunk.dead = 1; D.drunk.leave = 1; D.keys = 1;
  D.s.mode = 'idle';
  if (fresh) D.title = 200;
  dunCheckpoint();
  updateLevelBadgeUI();
}
// a save point after every kill: the guards she killed stay dead. Her spot is kept only if no living guard,
// as he stands at a restart (looking away), could see her there; otherwise she restarts at the last safe spot.
function dunCheckpoint() {
  const D = dungeon, s = D.s;
  const killed = D.guards.filter(g => !g.alive).map(g => g.i);
  const seen = (D.rc && rcEscorting(D)) || s.stair >= 0 || D.guards.some(g => {
    if (!g.alive) return false;
    const cn = dunGuardCone({ x: g.servant ? g.x0 : g.x, y: g.y, face: 1, st: 'away', servant: g.servant });
    return dunInCone(cn, s.x, s.y - 46) || dunInCone(cn, s.x, s.y - 23) || dunInCone(cn, s.x, s.y - 26);
  });
  if (seen && D.cp) D.cp.killed = killed;
  else D.cp = { x: s.x, y: s.y, ledge: s.ledge, killed: killed, disguise: !!D.disguise };
  if (D.rc) D.cp.safe = rcSafeList(D);                // the families already out (rescue.js)
}
function dunRestart() {
  const D = dungeon, cp = D.cp;
  D.guards = dunBuildGuards();
  D.guards.forEach(g => { if (cp.killed.indexOf(g.i) >= 0 || (D.bqDead && D.bqDead.indexOf(g.i) >= 0)) { g.alive = false; g.dying = 60; } });
  const s = D.s;
  if (D.bq) { D.disguise = !!cp.disguise; s.stair = -1; }
  s.x = cp.x; s.y = cp.y !== undefined ? cp.y : dunFloorY(); s.ledge = cp.ledge !== undefined ? cp.ledge : -1; s.vy = 0; s.ground = true;
  s.mode = 'idle'; s.target = null; s.hidden = false; s.hideT = 0; s.killT = 0; s.victim = null;
  D.caught = null; D.hold = false; D.fade = 40; D.thought = null; D.killBuf = 0;
  D.grace = 100;                                       // a moment to reach cover before anyone can see her
  if (D.rc) rcRestart(D);                              // the families back in their chapels (rescue.js)
  dunSeekCover();
}

// ---- the cutscene (state 'DUNGEON') ----
function updateDungeonScene() {
  const D = dungeon, s = dunStep();
  if (!D || !s) return;
  D.t++; D.clock++; D.st++;
  if (D.fade > 0) D.fade--;
  if (D.title > 0) D.title--;
  if (s.say) D.typed = Math.min(s.text.length, D.typed + 0.9);
  dunUpdateGuardsIdle(D);
  if (D.bq) { bqTick(D); bqSceneAct(D, s); if (dungeon !== D) return; }   // the banquet hall's cutscenes (banquet.js)
  if (D.rc) { rcSceneAct(D, s); if (dungeon !== D || !D.steps) return; }  // the vigil's cutscenes (rescue.js)
  D.pops.forEach(p => { p.y -= 0.6; p.life--; });
  D.pops = D.pops.filter(p => p.life > 0);
  if (s.act === 'leave') {
    D.drunk.leave = Math.min(1, D.st / 150);
    D.drunk.slump = Math.min(1, Math.max(0, (D.st - 60) / 80));
  } else if (s.act === 'pick') {
    D.reach = Math.sin(Math.min(1, D.st / 130) * Math.PI);
    if (D.st === 70) { D.keys = 1; sound.knightHit(); }
  } else if (s.act === 'slit') {
    D.slash = Math.min(1, D.st / 30);
    if (D.st === 22) { sound.pierceHit(); for (let i = 0; i < 14; i++) particles.push({ x: 236 + (Math.random() - 0.5) * 6, y: dunFloorY() - 46, vx: 0.6 + Math.random() * 1.8, vy: -1 - Math.random() * 2, size: 2 + Math.random() * 2, life: 30 + Math.random() * 20, color: '#7a0f16' }); }
    if (D.st > 30) D.drunk.dead = Math.min(1, (D.st - 30) / 50);
  } else if (s.act === 'unlock') {
    D.door = Math.min(1, Math.max(0, (D.st - 30) / 60));
    if (D.st === 30) sound.stoneGrind ? sound.stoneGrind(0.5) : null;
    if (D.st > 70) { D.s.inCell = false; D.s.mode = 'walk'; D.s.x = Math.min(250, D.s.x + DUN_WALK); D.s.anim += 0.2; }
    if (D.st >= 119) D.s.mode = 'idle';
  } else if (s.act === 'climb') {
    const k = Math.min(1, D.st / 110);
    D.s.mode = 'walk'; D.s.anim += 0.2;
    D.s.x = DUN_EXIT + k * 70; D.s.y = dunFloorY() - k * 90;
    D.fade = 0;
  } else if (s.act === 'fin') {
    D.out = Math.min(1, D.st / 55);
    if (D.st >= 59) { dunFinish(); return; }
  }
  particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life--; });
  particles = particles.filter(p => p.life > 0);
  if (s.frames && D.st >= s.frames) dunNext();
}
function dungeonTap() {
  const D = dungeon, s = dunStep();
  if (!D || !s) return;
  if (s.say) {
    if (D.typed < s.text.length) { D.typed = s.text.length; return; }
    dunNext();
    return;
  }
  if (s.act && !s.noSkip && D.st > 30) {
    if (s.act === 'leave') { D.drunk.leave = 1; D.drunk.slump = 1; }
    if (s.act === 'pick') { D.keys = 1; D.reach = 0; }
    if (s.act === 'unlock') { D.door = 1; D.s.inCell = false; D.s.x = 250; D.s.mode = 'idle'; }
    if (s.act === 'open') D.title = Math.min(D.title, 60);
    if (D.bq) bqSkipAct(D, s);
    if (D.rc) rcSkipAct(D, s);
    dunNext();
  }
}

function dunFinish() {
  if (dungeon && dungeon.bq) { bqFinish(); return; }
  if (dungeon && dungeon.rc) { rcFinish(); return; }   // the vigil leads to level 4 (rescue.js)   // the banquet hall leads to level 5 (banquet.js)
  dungeon = null;
  // level 3 starts fresh from the dialogue
  obstacles = []; battlements = []; archers = []; knights = []; trebuchets = []; arrows = []; trebuchetBoulders = [];
  flames = []; particles = []; floatingTexts = [];
  currentLevel = 3; levelTimerSeconds = 0;
  dragon.x = dragon.baseX || 80; dragon.y = height * 0.4; dragon.velocity = 0;
  lives = maxLives; updateHeartsDisplay();
  levelDialogueType = 'DUNGEON_CLEAR';
  state = 'LEVEL_DIALOGUE';
  updateLevelBadgeUI();
}

// ---- the stealth level (state PLAYING) ----
function dunThink(key, text, dur) {
  const D = dungeon;
  if (D.said[key]) return;
  D.said[key] = true;
  D.thought = { text: text, t: 0, dur: dur || 200 };
}

// the nearest cover she can run to on the surface she stands on, with no wall or drop in the way
function dunFindCover() {
  const D = dungeon, s = D.s;
  let best = null, bd = DUN_COVER_RANGE;
  const fam = D.rc && D.families.some(f => f.st === 'follow');   // with a family in tow she makes for cover big enough for them all (rescue.js)
  if (s.stair >= 0) return null;                       // nothing to hide behind on a stair
  D.cover.forEach(c => {
    if (Math.abs(c.y - s.y) > 3) return;
    if (s.ledge >= 0 || c.ledge >= 0) {
      if (c.ledge !== s.ledge) return;
    } else {
      const a = Math.min(s.x, c.x), b = Math.max(s.x, c.x);
      for (let x = a; x <= b; x += 8) if (Math.abs(dunColTop(x) - s.y) > 2) return;
    }
    const d = Math.max(0, Math.abs(c.x - s.x) - (c.kind === 'table' ? c.w / 2 - 18 : 0));   // anywhere under a long table
    const dd = fam && !RC_BIG[c.kind] && d > 26 ? d + 120 : d;   // (but a pillar she stands beside always hides her)
    if (dd < bd) { bd = dd; best = c; }
  });
  return best;
}
// where she hides at a piece of cover: behind it, or under a table at the nearest spot
function dunCoverSpot(c, x) { return c.kind === 'table' ? Math.max(c.x - c.w / 2 + 18, Math.min(c.x + c.w / 2 - 18, x)) : c.x; }
function dunSeekCover() {
  const D = dungeon, s = D.s;
  if (!s.ground) return;
  if (D.bq && D.disguise && s.stair < 0 && s.x < BQ_DISGUISE_END) { s.mode = 'stand'; s.target = null; s.hidden = false; s.hideT = 0; return; }   // in livery she has no need to hide: she stands like any servant
  const c = dunFindCover();
  s.hidden = false; s.hideT = 0;
  if (c) { s.target = c; s.tx = dunCoverSpot(c, s.x); s.mode = 'seek'; }
  else { s.target = null; s.mode = 'exposed'; }
}

function dunPress(x, y) {
  const D = dungeon;
  if (D.rc && D.choice) { rcChoiceTap(x, y); return; }   // the vigil: FREE THEM or MOVE ON at a chapel
  if (D.caught) { if (D.caught.t > 70) dunRestart(); return; }
  if (D.phase !== 'play') return;
  D.hold = true;
}
function dunRelease() {
  const D = dungeon;
  if (!D || !D.hold) return;
  D.hold = false;
  if (D.phase === 'play' && !D.caught && D.s.mode !== 'kill') dunSeekCover();
}
// in the banquet hall, up on a gallery or a stair: the JUMP button is JUMP DOWN
function dunUpstairs(D) {
  const s = D && D.s;
  return !!(s && D.bq && s.ground && (s.stair >= 0 || (s.ledge >= 0 && DUN_LEDGES[s.ledge][2] >= 100)));
}
function dunJump() {
  const D = dungeon, s = D && D.s;
  if (!s || D.caught || D.choice || D.phase !== 'play' || !s.ground || s.mode === 'kill' || dunBusy(s)) return;
  if (dunUpstairs(D)) {                               // the banquet hall: JUMP DOWN off the gallery or stair
    s.vy = -2; s.ground = false; s.ledge = -1; s.stair = -1; s.dropT = 16;
    s.airVx = 0.8; s.face = 1;
    s.hidden = false; s.hideT = 0; s.mode = 'jump';
    sound.flap();
    return;
  }
  s.vy = DUN_JUMP; s.ground = false; s.ledge = -1; s.stair = -1;
  s.airVx = DUN_HOP; s.face = 1;
  s.hidden = false; s.hideT = 0; s.mode = 'jump';
  sound.flap();
}

// the guard she can kill now, if any: close, on her level, and not looking at her (or she is hidden beside him)
function dunKillTarget() {
  const D = dungeon, s = D && D.s;
  if (!s || D.caught || D.phase !== 'play' || s.mode === 'kill' || dunBusy(s)) return null;
  let best = null, bd = DUN_KILL_RANGE;
  D.guards.forEach(g => {
    if (!g.alive) return;
    // on his level, or in the air above it (mid-jump she strikes as she comes down on him)
    if (s.ground ? Math.abs(g.y - s.y) > 12 : (s.y > g.y + 6 || g.y - s.y > 130)) return;
    const d = Math.abs(g.x - s.x);
    if (d > bd) return;
    const behind = Math.sign(s.x - g.x) !== g.face || g.st === 'turn' || g.st === 'back';
    if (!behind && !s.hidden) return;
    bd = d; best = g;
  });
  return best;
}
// the banquet hall's scripted moves (swinging, toppling, pouring, climbing) keep her busy
function dunBusy(s) { return s.mode === 'act' || s.mode === 'swing' || s.mode === 'climb'; }
// what the red button does now: ASSASSINATE, or in the banquet hall TOPPLE, POISON, CUT ROPE, SWING or CLIMB
function dunAction() {
  const D = dungeon;
  if (!D || D.caught || D.phase !== 'play') return null;
  const g = dunKillTarget();
  if (g) return { id: 'kill', label: 'ASSASSINATE', sym: '🗡️', g: g };
  return D.bq ? bqAction(D) : (D.rc ? rcAction(D) : null);
}
function dunAssassinate() {
  const D = dungeon;
  if (D.choice) return;
  const a = dunAction();
  if (!a) { if (D.phase === 'play' && !D.caught) D.killBuf = 18; return; }   // a moment too early (mid-jump): it strikes when he comes in reach
  D.killBuf = 0;
  if (a.id !== 'kill') { if (D.rc) rcDoAction(D, a); else bqDoAction(D, a); return; }
  const g = a.g, s = D.s;
  s.mode = 'kill'; s.killT = 0; s.victim = g; s.hidden = false;
  s.face = g.x >= s.x ? 1 : -1;
  g.alive = false; g.dying = 1; g.killFace = g.face;
  awCount('blade');
  sound.swordSwing ? sound.swordSwing() : sound.whoosh();
  if (D.bq) bqOnKill(D, g);
}

// a guard's cone: origin, direction, half-width and length
// (from his eyes: the sight of a man, not a lantern)
function dunGuardCone(g) {
  if (g.servant) return { x: g.x + g.face * 5, y: g.y - 46, a: g.face > 0 ? 0.12 : Math.PI - 0.12, hw: 0.28, len: 150, search: false };
  const ox = g.x + g.face * 6, oy = g.y - 50;
  if (g.st === 'search') return { x: ox, y: oy, a: Math.PI - (0.19 + Math.sin(g.sweep) * 0.31), hw: 0.17, len: 320, search: true };
  if (g.st === 'away') return { x: ox, y: oy, a: 0.18, hw: 0.34, len: 200, search: false };
  return null;
}
// what blocks sight: the cover (crates, barrels, racks, armor) and the raised stone columns
const DUN_COVER_H = { crate: 42, barrels: 52, rack: 62, armor: 72, bookcase: 112, tapestry: 118, urn: 62, bear: 120, elk: 112, sideboard: 58, table: 38 };
function dunCoverH(c) { return c.kind === 'elk' && c.fall > 0.5 ? 40 : DUN_COVER_H[c.kind]; }   // a toppled elk lies low
function dunCoverRect(c) { const h = dunCoverH(c); return { x: c.x - c.w / 2, y: c.y - h, w: c.w, h: h }; }
function dunBlockers() {
  const D = dungeon;
  if (D.blockers && D.blockersH === height) return D.blockers;
  const fY = dunFloorY(), list = D.cover.map(dunCoverRect);
  DUN_COLS.forEach(c => { if (c[2] > 0) list.push({ x: c[0], y: fY - c[2], w: c[1], h: c[2] }); });
  D.blockers = list; D.blockersH = height;
  return list;
}
function dunInCone(cn, px, py) {
  const dx = px - cn.x, dy = py - cn.y, d = Math.hypot(dx, dy);
  if (d > cn.len || d < 4) return false;
  let da = Math.atan2(dy, dx) - cn.a;
  while (da > Math.PI) da -= Math.PI * 2;
  while (da < -Math.PI) da += Math.PI * 2;
  if (Math.abs(da) > cn.hw) return false;
  const lo = Math.min(cn.x, px), hi = Math.max(cn.x, px);
  const rs = dunBlockers().filter(r => r.x < hi && r.x + r.w > lo);
  for (let k = 1; k < 24; k++) {                       // stone and cover between them block his sight
    const qx = cn.x + dx * k / 24, qy = cn.y + dy * k / 24;
    if (qy > dunColTop(qx) + 2) return false;
    for (let j = 0; j < rs.length; j++) {               // (a blocker up on a gallery hides nothing below it)
      const r = rs[j];
      if (qx > r.x && qx < r.x + r.w && qy > r.y && qy < r.y + r.h + 1) return false;
    }
  }
  return true;
}

function dunUpdateGuardsIdle(D) {
  D.guards.forEach(g => { if (g.dying > 0 && g.dying < 60) g.dying++; });
}
function dunUpdateGuards(D) {
  D.guards.forEach(g => {
    if (!g.alive) { if (g.dying > 0 && g.dying < 60) g.dying++; return; }
    if (g.alarm > 0) { g.alarm++; return; }
    if (g.servant) {                                   // banquet servants walk to and fro with their trays, pausing to serve
      if (g.pause > 0) { if (--g.pause === 0) g.face = g.x1 === g.x0 ? -g.face : (g.x >= g.x1 ? -1 : (g.x <= g.x0 ? 1 : g.face)); return; }
      if (g.x1 === g.x0) { g.pause = g.away; return; }
      g.x += g.face * 0.8; g.walkA += 0.15;
      if (g.face > 0 && g.x >= g.x1) { g.x = g.x1; g.pause = g.search; }
      else if (g.face < 0 && g.x <= g.x0) { g.x = g.x0; g.pause = g.search; }
      return;
    }
    g.t++;
    if (g.st === 'away' && g.t >= g.away) { g.st = 'turn'; g.t = 0; }
    else if (g.st === 'turn') { if (g.t === 12) g.face = -1; if (g.t >= 24) { g.st = 'search'; g.t = 0; g.sweep = -Math.PI / 2; } }
    else if (g.st === 'search') { g.sweep += Math.PI * 2 / 150; if (g.t >= g.search) { g.st = 'back'; g.t = 0; } }
    else if (g.st === 'back') { if (g.t === 12) g.face = 1; if (g.t >= 24) { g.st = 'away'; g.t = 0; } }
  });
}

function updateDungeon() {
  const D = dungeon, s = D.s, fY = dunFloorY();
  D.t++; D.clock++;
  if (D.fade > 0) D.fade--;
  if (D.title > 0) D.title--;
  if (D.thought && ++D.thought.t >= D.thought.dur) D.thought = null;
  D.pops.forEach(p => { p.y -= 0.6; p.life--; });
  D.pops = D.pops.filter(p => p.life > 0);
  particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life--; });
  particles = particles.filter(p => p.life > 0);
  updateLevelBadgeUI();
  if (D.bq) bqTick(D);                                // the banquet: revelers, the chandelier, poison (banquet.js)

  if (D.caught) {
    D.caught.t++;
    D.title = 0;
    D.cam += (Math.max(0, Math.min(DUN_LEN - dunViewW(), s.x - dunViewW() * 0.3)) - D.cam) * 0.12;
    D.guards.forEach(g => { if (g.dying > 0 && g.dying < 60) g.dying++; });
    return;
  }
  if (D.choice) { D.choice.typed += 1.2; D.choice.clock++; return; }   // the vigil's chapel choice holds everything still
  dunUpdateGuards(D);
  if (D.bq) { bqUpdate(D); if (D.phase !== 'play') return; }
  if (D.rc) { rcUpdate(D); if (D.phase !== 'play' || D.caught) return; }   // Clement, the angel (rescue.js)

  // ASSASSINATE pressed a moment too early: try again while the press is fresh
  if (D.killBuf > 0) { D.killBuf--; if (dunKillTarget()) dunAssassinate(); }
  // moving
  const prevY = s.y, x0 = s.x;
  if (s.mode === 'act' || s.mode === 'swing') {        // a scripted move in the banquet hall: no one sees her mid-move
    if (D.rc) rcActStep(D); else bqActStep(D);
    const ct = Math.max(0, Math.min(DUN_LEN - dunViewW(), s.x - dunViewW() * 0.3));
    D.cam += ((D.bq ? bqCamTarget(D, ct) : ct) - D.cam) * 0.12;
    return;
  }
  const tb = D.bq && s.ground && s.target && s.target.kind === 'table' && (s.mode === 'hide' || s.mode === 'crawl') ? s.target : null;
  if (s.mode === 'climb') {                            // up the stair to a gallery, step by step
    s.x += DUN_WALK; s.anim += 0.16; s.face = 1; s.hidden = false;
  } else if (tb && D.hold && s.x < tb.x + tb.w / 2 - 16) {   // crawling along under a banquet table, still hidden
    s.mode = 'crawl'; s.hidden = true; s.face = 1;
    s.x += BQ_CRAWL; s.anim += 0.12;
  } else if (s.mode === 'kill') {
    s.killT++;
    if (!s.ground) {                                   // an air kill: she dives down onto his back
      const v = s.victim;
      s.x += (v.x - s.face * 16 - s.x) * 0.3;
      if (s.y >= v.y - 10) {                           // level with him (up on a ledge or a wall): she lands on his footing
        s.y = v.y; s.vy = 0; s.ground = true; s.stair = -1; s.airVx = 0;
        s.ledge = DUN_LEDGES.findIndex((l, i) => { const L = dunLedge(i); return Math.abs(L.y - v.y) < 2 && s.x >= L.x - 2 && s.x <= L.x + L.w + 2; });
        if (s.ledge >= 0) { const L = dunLedge(s.ledge); s.x = Math.max(L.x + 2, Math.min(L.x + L.w - 2, s.x)); }
        if (s.killDone === undefined) s.killDone = false;
      } else s.vy = Math.max(s.vy, 6);
    }
    if (s.killT === 8) {
      sound.pierceHit();
      const g = s.victim;
      for (let i = 0; i < 12; i++) particles.push({ x: g.x, y: g.y - 40, vx: s.face * (0.5 + Math.random() * 1.8), vy: -1 - Math.random() * 2, size: 2 + Math.random() * 2, life: 30 + Math.random() * 20, color: '#7a0f16', world: true });
      const r = addScore(DUN_PTS_KILL);
      D.pops.push({ x: g.x, y: g.y - 70, text: 'SILENT KILL +' + r.totalPts, life: 90 });
    }
    if (s.killT >= 24) {
      if (!s.ground) { s.mode = 'jump'; s.killDone = true; }   // an air kill: she finishes the fall, then the checkpoint
      else { s.mode = 'idle'; dunCheckpoint(); if (!D.hold) dunSeekCover(); else s.mode = 'walk'; }
    }
  } else if (!s.ground) {
    s.x += s.airVx;
  } else if (D.hold) {
    s.mode = 'walk'; s.hidden = false; s.hideT = 0; s.face = 1;
    s.x += DUN_WALK; s.anim += 0.16;
  } else if (s.mode === 'seek' && s.target) {
    const tx = s.tx !== undefined ? s.tx : s.target.x, dx = tx - s.x;
    s.face = dx >= 0 ? 1 : -1;
    if (Math.abs(dx) <= DUN_RUN) { s.x = tx; s.mode = 'hide'; s.hideT = 0; }
    else { s.x += Math.sign(dx) * DUN_RUN; s.anim += 0.3; }
  } else if (s.mode === 'hide') {
    s.hideT++;
    s.hidden = s.hideT >= 5;
  } else if (s.mode === 'walk' || s.mode === 'jump' || s.mode === 'idle') {
    dunSeekCover();
  }
  // walls: a column higher than her feet stops her
  if (s.x !== x0 && dunColTop(s.x + Math.sign(s.x - x0) * 9) < s.y - 3) {
    s.x = x0;
    if (s.ground && D.hold) dunThink('jump', DUN_LINES.jump, 200);   // (in the air she keeps pushing forward until she clears the edge)
  }
  s.x = Math.max(60, Math.min(DUN_LEN - 40, s.x));
  if (D.bq) bqClamp(D);
  if (D.rc) rcClamp(D);
  // gravity and landing (ledges only from above)
  if (!s.ground) {
    s.vy += DUN_GRAV; s.y += s.vy;
    let land = dunColTop(s.x), lg = -1;
    if (s.dropT > 0) s.dropT--;
    if (!(s.dropT > 0)) DUN_LEDGES.forEach((l, i) => { const L = dunLedge(i); if (s.x >= L.x && s.x <= L.x + L.w && prevY <= L.y + 0.5 && s.y >= L.y && L.y < land) { land = L.y; lg = i; } });
    let sg = -1;                                       // stairs, also only from above
    if (!(s.dropT > 0)) DUN_STAIRS.forEach((st, k) => { if (s.x >= st[0] && s.x <= st[1]) { const y = dunStairY(k, s.x); if (prevY <= y + 4 && s.y >= y && y < land) { land = y; lg = -1; sg = k; } } });
    if (s.y >= land) {
      s.y = land; s.vy = 0; s.ground = true; s.ledge = lg; s.stair = sg; s.airVx = 0;
      if (s.mode === 'kill') { /* landing mid-strike: the kill plays out on the ground */ }
      else if (s.killDone) { s.killDone = false; s.mode = 'idle'; dunCheckpoint(); if (D.hold) s.mode = 'walk'; else dunSeekCover(); }
      else if (D.hold) s.mode = 'walk'; else dunSeekCover();
    }
  } else {
    // walking off an edge
    const col = dunColTop(s.x);
    if (s.stair >= 0) dunStairStep(s);
    else if (s.ledge >= 0) { const L = dunLedge(s.ledge); if (s.x < L.x || s.x > L.x + L.w) { if (!dunOntoStair(s)) { s.ground = false; s.ledge = -1; s.vy = 0; s.airVx = 0; } } }
    else if (col > s.y + 1) { s.ground = false; s.vy = 0; s.airVx = 0; }
    else s.y = col;
  }
  // the camera keeps her a third of the way in
  let camT = Math.max(0, Math.min(DUN_LEN - dunViewW(), s.x - dunViewW() * 0.3));
  if (D.bq) camT = bqCamTarget(D, camT);              // the banquet hall: the view pulls back for the chandelier's fall
  D.cam += (camT - D.cam) * 0.12;
  if (D.rc) rcAfterMove(D);                            // the family follows her (rescue.js)

  // being seen
  const crouch = s.mode === 'hide' || s.mode === 'exposed';
  const head = s.mode === 'crawl' || (crouch && s.target && s.target.kind === 'table') ? 14 : (crouch ? 26 : 46);
  if (D.grace > 0) D.grace--;
  for (let i = 0; i < D.guards.length; i++) {
    const g = D.guards[i];
    if (!g.alive || s.hidden || D.grace > 0 || D.disguise) continue;   // (in a servant's livery no one looks twice at her: banquet.js)
    const cn = dunGuardCone(g);
    if (!cn) continue;
    if (dunInCone(cn, s.x, s.y - head) || dunInCone(cn, s.x, s.y - head * 0.5)) {
      D.caught = { t: 0, by: g };
      D.title = 0;
      g.alarm = 1; g.face = s.x >= g.x ? 1 : -1;
      D.hold = false;
      sound.hit(); sound.knightHit();
      D.thought = null;
      return;
    }
    // a hint when a beam is about to find her
    if (cn.search && Math.abs(g.x - s.x) < cn.len + 40) dunThink('seen', DUN_LINES.seen, 180);
  }
  if (D.rc && rcSeen(D)) return;                       // the angel, Clement and the family (rescue.js)
  if (dunKillTarget()) dunThink('kill', DUN_LINES.kill, 160);
  // out
  if (s.x >= DUN_EXIT && s.ground && s.ledge < 0 && s.stair < 0) {
    const r = addScore(DUN_PTS_ESCAPE);
    D.pops.push({ x: s.x, y: s.y - 80, text: 'ESCAPED +' + r.totalPts, life: 120 });
    sound.powerup();
    D.phase = 'end'; D.steps = D.bq ? bqEndSteps() : (D.rc ? rcEndSteps() : dunEndSteps()); D.i = 0; D.st = 0; D.typed = 0; D.hold = false;
    state = 'DUNGEON';
  }
}

// ---- the buttons: FIRE is ASSASSINATE, MODE is JUMP ----
let dunBtnShown = false, dunModeHTML = null, dunKillReady = null, dunBtnLabel = null, dunJumpLabel = null;
function updateDungeonButtons() {
  const on = dungeonPlaying() || (!!dungeon && state === 'PAUSED');
  if (on !== dunBtnShown) {
    dunBtnShown = on;
    if (on) {
      dunModeHTML = toggleFireModeBtn.innerHTML;
      manualFireBtn.innerHTML = 'ASSASSINATE <span class="btn-symbol">🗡️</span>';
      toggleFireModeBtn.innerHTML = 'JUMP <span class="btn-symbol-large">⤴</span>';
      manualFireBtn.style.display = 'inline-block';
    } else {
      manualFireBtn.innerHTML = FIRE_BTN_HTML;
      if (dunModeHTML !== null) toggleFireModeBtn.innerHTML = dunModeHTML;
      manualFireBtn.style.display = isFlapLockActive ? 'inline-block' : 'none';
      manualFireBtn.classList.remove('dun-ready');
    }
    manualFireBtn.classList.toggle('assassin-btn', on);
    toggleFireModeBtn.classList.toggle('jump-btn', on);
    dunKillReady = null; dunBtnLabel = null; dunJumpLabel = null;
  }
  if (on) {
    const a = dungeon.phase === 'play' && state === 'PLAYING' ? dunAction() : null, ready = !!a;
    if (ready !== dunKillReady) { dunKillReady = ready; manualFireBtn.classList.toggle('dun-ready', ready); }
    // in the banquet hall the button names what she can do here
    const lab = a ? a.label + ' <span class="btn-symbol">' + a.sym + '</span>' : 'ASSASSINATE <span class="btn-symbol">🗡️</span>';
    if (lab !== dunBtnLabel) { dunBtnLabel = lab; manualFireBtn.innerHTML = lab; }
    const jl = dunUpstairs(dungeon) ? 'JUMP DOWN <span class="btn-symbol-large">⤵</span>' : 'JUMP <span class="btn-symbol-large">⤴</span>';
    if (jl !== dunJumpLabel) { dunJumpLabel = jl; toggleFireModeBtn.innerHTML = jl; }
  }
  rcUpdateFamilyBtn();                                 // STAY / COME in the vigil (rescue.js)
}

// keyboard: Space held to move (input.js presses it), let go here; ArrowUp jumps
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' && dungeon) dunRelease();
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowUp' && !e.repeat && dungeonPlaying()) { e.preventDefault(); dunJump(); }
});
