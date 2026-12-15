// faerie.js — the faerie theater: the story after the blighted dryad is healed (blight-dryad.js bdEndSteps()), and the
// game's two endings. Goldleaf brings them to a hidden glade where a gate to the Fey Realm opens one night a year.
// The fey come through, King Oberon and Queen Titania put on A Midsummer Night's Dream, and go home again. The gate is
// still open: Sarai wants to fly through it, Cyndraxx tells her about his debt to Nyarlathotep, and the player chooses.
// forest.phase 'faerie', state 'FOREST', scene kind 'faerie', run by forest.js's scene runner (forNext() → faeEnter(),
// updateForestScene() → updateFaerieScene(), forChoose() → faeChoose()). Drawn by render-faerie.js.
// The glade is two pages side by side: the gate (S.page 0) and the stage (S.page 1, FAE_STAGE_AT screen widths to the
// left); S.camK glides between them. On the stage, S.playT is the act wanted and S.play the one shown: the curtain
// closes and opens between acts by itself. After the fireworks (the FIRE button is a FIREWORK button, faeCanFire())
// the fey go home, and the choice leads to faeFeySteps() (S.mode 'fey': the Feywild by day, then by night) or
// faeCastleSteps() (S.mode 'dawn': back toward the castle). faeFinish() shows the stats screen; faeEnding names it.
// The lines from the play are Shakespeare's (public domain).
// Classic script: shares global scope with the other src/js/*.js files.

const FAE_STAGE_AT = -1.15;       // screen widths from the gate page to the stage page (to its left)
const FAE_PROC_FRAMES = 680;      // the fey coming out of the gate
const FAE_DEPART_FRAMES = 620;    // ...and going home
const FAE_FW_FRAMES = 1200;       // 20 s of fireworks
const FAE_WALK = 1.5;             // px per frame
const FAE_PTS = 1000;
const FAE_TITLE = ['THE FAERIE THEATER', 'A hidden glade, one night a year'];
const FAE_CARDS = {
  fey: ['THE LONG DREAM', 'They were never seen in the kingdom again.'],
  castle: ['THE OATH', 'The road back to the castle begins.']
};
// who comes through the gate, in order (drawFey() kinds); the audience (FAE_SEATS) is drawn from the same folk
const FAE_FOLK = ['wisp', 'pixie', 'faun', 'gnome', 'moth', 'snail', 'shroom', 'unicorn', 'drake', 'fox', 'frog', 'nymph', 'hedgehog', 'centaur', 'pixie', 'stag'];
const FAE_SEATS = [               // x (of the stage page), row (0 back, 1 front), kind
  [0.10, 0, 'faun'], [0.25, 0, 'moth'], [0.41, 0, 'stag'], [0.57, 0, 'nymph'], [0.72, 0, 'unicorn'], [0.89, 0, 'centaur'],
  [0.05, 1, 'gnome'], [0.18, 1, 'shroom'], [0.33, 1, 'fox'], [0.48, 1, 'hedgehog'], [0.63, 1, 'frog'], [0.78, 1, 'gnome']
];
const FAE_LINES = {
  g1: 'This is the glade. Few mortals have ever seen it, and none without an invitation. Watch the gate.',
  wonder: 'Cyndraxx, look at them all! I thought they only lived in stories.',
  t1: 'Welcome, Dragon Queen Sarai. Welcome, Cyndraxx. The trees have told us what you did for them.',
  o1: 'Tonight there are no mortals here, and no fey. Only an audience! We give you A Midsummer Night\'s Dream.',
  n1: 'Four young lovers run away into an enchanted wood, every one of them in love with the wrong person.',
  lys: 'The course of true love never did run smooth.',
  n2: 'The faerie king sends Puck to mend it with a magic flower. Puck gives it to all the wrong people.',
  puck: 'Lord, what fools these mortals be!',
  n3: 'Then Puck gives a weaver named Bottom the head of a donkey, and the faerie queen wakes and falls in love with him.',
  tita: 'What angel wakes me from my flowery bed?',
  bott: 'Methinks, mistress, you should have little reason for that.',
  think1: 'Angel. Even here, that word makes my scales crawl.',
  n4: 'At last the lovers are mended, and Bottom and his friends put on a tragedy for them. It does not go well.',
  die: 'Now die, die, die, die, die.',
  s1: 'He has been dying for ten minutes! Cyndraxx, are you crying?',
  c1: 'There is smoke in my eyes.',
  ep1: 'If we shadows have offended, think but this, and all is mended, that you have but slumbered here while these visions did appear.',
  ep2: 'Give me your hands, if we be friends, and Robin shall restore amends.',
  o2: 'A triumph! They will sing of this for a hundred years. Dragon, our stage has no fire. Will you light the sky for us?',
  hint: 'LIGHT UP THE SKY',
  g2: 'The best in a thousand years, I think. I go back to my grove now. Walk softly, friends.',
  t2: 'The gate stays open until dawn. There is always room in the Feywild for those who are tired. Good night, Dragon Queen. Good night, Cyndraxx.',
  // the two of them alone
  s2: 'It is still open.',
  s3: 'We could fly through it, Cyndraxx. Right now, you and I. We could live in peace in the Feywild and never see another burning tower.',
  s4: 'Every king we bring down, another climbs up on his bones. I am so tired of the killing. It will never end, unless we leave it behind.',
  think2: 'Could Nyarlathotep find me in the Feywild? His reach is long.',
  think3: 'But she does not even know his name. I have to tell her. I cannot keep secrets from her.',
  c2: 'Sarai, there is something I have to tell you. When the siege tower fell, I died in the dark beneath it.',
  c3: 'A creature called Brown Jenkins found me there. He gave me back my life in the name of his master, Nyarlathotep, and I gave my word in return.',
  c4: 'I swore to destroy Clement, and the thing that grows inside him, the Angel that Weeps. If I go through that gate, I break my oath. I should have told you sooner.',
  s5: 'You died alone in the dark, and you have carried that all this way by yourself? Oh, my love.',
  s6: 'It does not matter. A promise wrung out of a dying heart is no promise. We could live free among the faerie folk, you and I.',
  ask: 'But I will not choose for you. Wherever you go, I go. Shall we fly through?',
  // if he refused Brown Jenkins (jenkRefused)
  c3r: 'A creature called Brown Jenkins found me there. He offered me my life if I would serve his master, Nyarlathotep. I refused him. And then I woke, healed, as if he had not heard me.',
  c4r: 'I do not know why I am alive, or what I owe for it, or what Nyarlathotep will do if I vanish. I should have told you sooner.',
  s6r: 'It does not matter. You gave no promise, and you owe that creature nothing. We could live free among the faerie folk, you and I.',
  // through the gate
  e1: 'Then let us go, my queen. Let us be done with war.',
  e2: 'They lived among the faerie folk, where there were no kings to fight and no towers to burn.',
  e3: 'Listen, Cyndraxx. No war horns. No screaming. Only the singing.',
  e4: 'She sleeps without nightmares now. I wish that I could.',
  e5: 'I gave my word, and I broke it. Somewhere behind us Clement still walks, and the Angel that Weeps grows in him.',
  e5r: 'I refused him, and still he let me live. Nobody gives away a life for nothing. And somewhere behind us Clement still walks.',
  e6: 'Every night I look up and count the stars. I tell myself that he cannot find me here.',
  e7: 'Every night, there is one more.',
  // back to the castle
  f1: 'No, my queen. I gave my word. And Clement is still out there, feeding frightened people to his angel. If we go, who will stop him?',
  f1r: 'No, my queen. Clement is still out there, feeding frightened people to his angel. If we go, who will stop him?',
  f2: 'And Phaeton. He will make another Threnody, and another after that.',
  f3: 'You are right. I could not dance in there, knowing who we had left behind.',
  f4: 'The gate opens again next year. When this is over, I will take you through it.',
  f5: 'I will hold you to that. But no more secrets, Cyndraxx. Whatever Nyarlathotep wants from you, we face it together.',
  f6: 'Clement, Phaeton and the Angel that Weeps. Let us finish it. To the castle, Cyndraxx!'
};

let faeEnding = null;             // 'fey' or 'castle' once an ending has played: the title on the last stats screen (screens.js)
let jenkRefused = false;          // he refused Brown Jenkins (boss-fall.js): there is no oath, so some lines change

function faeScene() { const S = forest && forest.phase === 'faerie' ? forest.scene : null; return S && S.kind === 'faerie' ? S : null; }
function faeCanFire() { const s = forStep(); return state === 'FOREST' && !!faeScene() && !!s && s.act === 'fireworks' && faeScene().t < s.frames - 120; }
function faeSaraiDown() { const S = faeScene(); return !!S && S.down > 0.5; }   // she stands beside him, or sleeps (khaleesiRidingNow())
function faeU() { return Math.max(0.8, Math.min(1.3, forFloorY() / 560)); }
function faeCam() { const S = faeScene(); return S ? forEase(S.camK) * FAE_STAGE_AT * width : 0; }
function faeGateGeom() {          // the ring of living wood (screen)
  const gY = forFloorY(), rx = Math.min(0.235 * width, 118), ry = Math.min(rx * 1.4, gY * 0.3);
  return { x: 0.71 * width - faeCam(), y: gY - ry * 0.9, rx: rx, ry: ry, gY: gY };
}
function faeLogGeom() { const gY = forFloorY(); return { x0: -30 - faeCam(), x1: 0.42 * width - faeCam(), y: gY - 26 }; }   // the fallen log they sit on
function faeStageGeom() {
  const gY = forFloorY(), cx = (0.5 + FAE_STAGE_AT) * width - faeCam(), hw = Math.min(0.42 * width, 230);
  return { cx: cx, hw: hw, floor: gY - 58, front: gY - 16, top: gY * 0.43, gY: gY };
}
function faeBranch() { return { x1: 0.27 * width + FAE_STAGE_AT * width - faeCam(), y: forFloorY() * 0.4 }; }   // their seats: a bough over the audience

function faeSteps() {
  const L = FAE_LINES, no = jenkRefused;
  return [
    { act: 'arrive', frames: 230 },
    { say: 'GOLD', text: L.g1 },
    { act: 'open', frames: 230, noSkip: true },
    { act: 'procession', frames: FAE_PROC_FRAMES },
    { say: 'SARAI', text: L.wonder },
    { say: 'TITA', text: L.t1 },
    { say: 'OBER', text: L.o1 },
    { act: 'pan', page: 1, frames: 190 },
    { act: 'play', play: 'lovers', frames: 210 },
    { say: 'NARR', text: L.n1 },
    { say: 'LYS', text: L.lys },
    { act: 'play', play: 'puck', frames: 190 },
    { say: 'NARR', text: L.n2 },
    { say: 'PUCK', text: L.puck, cheer: 1 },
    { act: 'play', play: 'bottom', frames: 190 },
    { say: 'NARR', text: L.n3 },
    { say: 'TITA', text: L.tita },
    { say: 'BOTT', text: L.bott, cheer: 1 },
    { say: 'THINK', text: L.think1 },
    { act: 'play', play: 'pyramus', frames: 150 },
    { say: 'NARR', text: L.n4 },
    { say: 'BOTT', text: L.die },
    { act: 'dying', frames: 260, cheer: 1 },
    { say: 'SARAI', text: L.s1 },
    { say: 'CYN', text: L.c1 },
    { act: 'play', play: 'epilogue', frames: 110 },
    { say: 'PUCK', text: L.ep1 },
    { say: 'PUCK', text: L.ep2 },
    { act: 'play', play: 'bows', frames: 280, ovation: true },
    { say: 'OBER', text: L.o2 },
    { act: 'fireworks', frames: FAE_FW_FRAMES, noSkip: true },
    { say: 'GOLD', text: L.g2 },
    { act: 'pan', page: 0, frames: 150 },
    { say: 'TITA', text: L.t2 },
    { act: 'depart', frames: FAE_DEPART_FRAMES },
    { act: 'alone', frames: 130 },
    { say: 'SARAI', text: L.s2 },
    { say: 'SARAI', text: L.s3 },
    { say: 'SARAI', text: L.s4 },
    { say: 'THINK', text: L.think2 },
    { say: 'THINK', text: L.think3 },
    { say: 'CYN', text: L.c2 },
    { say: 'CYN', text: no ? L.c3r : L.c3 },
    { say: 'CYN', text: no ? L.c4r : L.c4 },
    { act: 'embrace', frames: 150 },
    { say: 'SARAI', text: L.s5 },
    { say: 'SARAI', text: no ? L.s6r : L.s6 },
    { say: 'SARAI', text: L.ask, choice: [
      { id: 'fey', label: 'ENTER THE GATE', col: '#8e5bd0', edge: '#56318a' },
      { id: 'castle', label: 'TURN BACK', col: '#b5651d', edge: '#6e3b0e' }
    ] }
  ];
}
function faeFeySteps() {
  const L = FAE_LINES;
  return [
    { say: 'CYN', text: L.e1 },
    { act: 'mount', frames: 50 },
    { act: 'enter', frames: 170, noSkip: true },
    { act: 'feyIn', frames: 170 },
    { say: 'NARR', text: L.e2 },
    { say: 'SARAI', text: L.e3 },
    { act: 'nightfall', frames: 230 },
    { say: 'THINK', text: L.e4 },
    { say: 'THINK', text: jenkRefused ? L.e5r : L.e5 },
    { say: 'THINK', text: L.e6 },
    { say: 'THINK', text: L.e7 },
    { act: 'eye', frames: 330, noSkip: true },
    { act: 'card', card: 'fey', frames: 420 },
    { act: 'finish', frames: 2, noSkip: true }
  ];
}
function faeCastleSteps() {
  const L = FAE_LINES;
  return [
    { say: 'CYN', text: jenkRefused ? L.f1r : L.f1 },
    { say: 'CYN', text: L.f2 },
    { say: 'SARAI', text: L.f3 },
    { say: 'CYN', text: L.f4 },
    { say: 'SARAI', text: L.f5 },
    { act: 'close', frames: 220, noSkip: true },
    { act: 'mount', frames: 50 },
    { act: 'leave', frames: 110, noSkip: true },
    { act: 'dawnIn', frames: 170 },
    { say: 'SARAI', text: L.f6 },
    { act: 'onward', frames: 200 },
    { act: 'card', card: 'castle', frames: 420 },
    { act: 'finish', frames: 2, noSkip: true }
  ];
}

// the glade; at: 'choice' jumps to the two of them alone (debug, Shift+E)
function startFaerie(at) {
  forClearWorld();
  lives = maxLives;
  updateHeartsDisplay();
  forest = forNew('faerie', 2);
  const F = forest;
  F.title = 0;
  faeEnding = null;
  state = 'FOREST';
  invulnerableTimer = 0;
  F.scene = forNewScene('faerie', faeSteps(), { mode: 'glade', page: 0, camK: 0, gate: 0, gateT: 0, royals: false, play: 'lovers', playT: 'lovers',
    playClock: 0, curtain: 0, show: false, cheer: 0, down: 0, dscale: 1, white: 0, night: 0, dawn: 0, eye: 0, card: 0, petals: [], goldHere: true });
  const S = F.scene;
  if (at === 'choice') {
    S.i = S.steps.findIndex(s => s.act === 'alone');
    S.gate = S.gateT = 1; S.goldHere = false;
  }
  dragon.x = -70; dragon.y = height * 0.3; dragon.velocity = 0; dragon.wingState = 1;
  updateLevelBadgeUI();
  faeEnter(S.steps[S.i]);
}
function faeEnter(s) {
  const S = faeScene();
  if (!S || !s) return;
  if (s.page !== undefined) {
    S.page = s.page;
    if (s.page === 1) S.royals = false;                    // they go behind the curtain
    else { S.royals = true; S.show = false; S.goldHere = false; }
  }
  if (s.play) { S.playT = s.play; S.show = true; if (s.play === 'lovers') S.playClock = 0; sound.magicShimmer(0.7, 0.2); }
  if (s.cheer) { S.cheer = 1; faeApplause(1.6, 0.5); }
  if (s.ovation) {
    S.cheer = 1; faeApplause(4.5, 1);
    const r = addScore(FAE_PTS);
    floatingTexts.push({ x: width * 0.3, y: height * 0.3, text: 'A TRIUMPH! +' + r.totalPts, color: '#ffe08a', alpha: 1.0, vy: -0.5 });
  }
  if (s.act === 'open') { S.gateT = 1; sound.stoneGrind(); sound.magicShimmer(3.2, 0.4); }
  if (s.act === 'procession') S.gate = S.gateT = 1;
  if (s.say === 'TITA' || s.say === 'OBER') { if (S.page === 0 && S.mode === 'glade') S.royals = true; }
  if (s.act === 'fireworks') { fwReset(); S.cheer = 1; }
  if (s.say === 'GOLD' && S.page === 1) { fwReset(); fwButtonRelease(); }
  if (s.act === 'alone') { S.royals = false; S.gate = S.gateT = 1; }
  if (s.act === 'embrace') sound.heartbeat(0.5);
  if (s.act === 'mount') { sound.whoosh(); }
  if (s.act === 'enter') { sound.teleportWhoosh(); }
  if (s.act === 'feyIn') { S.mode = 'fey'; S.down = 1; S.dscale = 1; S.gate = S.gateT = 0; sound.magicShimmer(2.5, 0.35); }
  if (s.say === 'THINK' && S.mode === 'fey') S.night = 1;
  if (s.act === 'eye') { S.night = 1; }
  if (s.act === 'close') { S.gateT = 0; sound.stoneGrind(); }
  if (s.act === 'dawnIn') { S.mode = 'dawn'; S.down = 0; S.white = 0; dragon.x = -60; dragon.y = height * 0.5; }
  if (s.act === 'card') { faeEnding = s.card; }
}
function fwButtonRelease() { fireworks.holdStart = 0; }
function faeChoose(id) {
  const S = faeScene();
  sound.score();
  S.steps = S.steps.slice(0, S.i + 1).concat(id === 'fey' ? faeFeySteps() : faeCastleSteps());
  forNext();
}
// where he sits, flies or hovers in this step
function faeDragonGoal(S, s) {
  const t = S.clock, L = faeLogGeom(), hover = Math.sin(t * 0.05) * 7;
  if (S.mode === 'fey') return { x: width * 0.3, y: forFloorY() - 4, rest: true };
  if (S.mode === 'dawn') return s.act === 'onward' ? { x: width * 0.36 + S.t * 0.35, y: height * 0.42 - S.t * 0.3 + hover } : { x: width * 0.36, y: height * 0.42 + hover };
  if (s.act === 'arrive' && S.t < 70) return { x: width * 0.2, y: height * 0.34 + hover };
  if (s.act === 'enter') { const g = faeGateGeom(), k = forEase(S.t / 130); return { x: width * 0.21 + (g.x - width * 0.21) * k, y: L.y - 25 - Math.sin(k * Math.PI) * 60 + (g.y - L.y + 25) * k, snap: true }; }
  if (s.act === 'leave') return { x: width * 0.2 - S.t * 0.8, y: L.y - 60 - S.t * 5 };
  if (s.act === 'fireworks' && S.t < s.frames - 100) {   // he flies loops over the glade
    const a = S.t * 0.035 - Math.PI * 0.7;
    return { x: width * 0.5 + Math.cos(a) * Math.min(140, width * 0.32), y: height * 0.3 + Math.sin(a) * 80 };
  }
  // on the log by the gate, or on the bough over the audience; between the two he flies with the view
  if (S.camK > 0.02 && S.camK < 0.98) return { x: width * 0.3, y: height * 0.32 + hover };
  if (S.page === 1) { const b = faeBranch(); return { x: b.x1 - 52, y: b.y - 30, rest: true }; }
  return { x: width * 0.2, y: L.y - 25, rest: true };
}
function updateFaerieScene(S, s) {
  const F = forest;
  S.camK += Math.max(-1 / 130, Math.min(1 / 130, S.page - S.camK));
  S.gate += Math.max(-1 / 200, Math.min(1 / 200, S.gateT - S.gate));
  S.cheer = Math.max(s.ovation || s.act === 'fireworks' ? 0.7 : 0, S.cheer - 1 / 110);
  F.scroll = faeCam();
  // the curtain closes between acts and opens on the next
  if (S.show && S.play !== S.playT) { S.curtain -= 1 / 22; if (S.curtain <= 0) { S.curtain = 0; S.play = S.playT; S.playClock = 0; } }
  else if (S.show && S.camK > 0.9) { S.curtain = Math.min(1, S.curtain + 1 / 45); S.playClock++; }
  else if (!S.show) S.curtain = Math.max(0, S.curtain - 1 / 45);
  // Sarai steps down beside him for the talk, and climbs back up before they fly
  const ground = S.mode === 'fey' || (S.mode === 'glade' && S.page === 0 && S.i >= S.steps.findIndex(q => q.act === 'alone') && s.act !== 'mount' && s.act !== 'enter' && s.act !== 'leave');
  if (s.act === 'alone' && S.t < 70) S.down = 0;
  else S.down = Math.max(0, Math.min(1, S.down + (ground ? 1 / 24 : -1 / 24)));
  // him
  const g = faeDragonGoal(S, s);
  dragon.velocity = 0;
  if (g.snap) { dragon.x = g.x; dragon.y = g.y; }
  else { dragon.x += (g.x - dragon.x) * 0.07; dragon.y += (g.y - dragon.y) * 0.07; }
  const settled = g.rest && Math.hypot(g.x - dragon.x, g.y - dragon.y) < 5;
  if (!settled && S.clock % 17 === 0) { dragon.wingState = 1; if (s.act !== 'fireworks') sound.flap(); }
  else if (settled && S.clock % 70 === 0 && S.cheer > 0.3) dragon.wingState = 0.6;
  S.dscale = s.act === 'enter' ? 1 - 0.62 * forEase(S.t / 130) : 1;

  if (s.act === 'open' && S.t % 2 === 0) {
    const q = faeGateGeom(), a = Math.random() * Math.PI * 2;
    particles.push({ x: q.x + Math.cos(a) * q.rx, y: q.y + Math.sin(a) * q.ry, vx: -Math.cos(a) * 1.2, vy: -Math.sin(a) * 1.2, size: 2 + Math.random() * 2, life: 40, color: ['#e8c8ff', '#a8f0ff', '#fff0b0'][S.t % 3] });
  }
  if (s.act === 'embrace' && S.t % 14 === 0) S.notes.push({ x: dragon.x + 30, y: dragon.y - 30, vx: (Math.random() - 0.5) * 0.8, vy: -0.6, life: 80, glyph: '♥', color: '#ff8ab0' });
  if (s.act === 'dying' && S.t % 80 === 40) { S.cheer = 1; faeApplause(1.2, 0.45); }
  // petals thrown onto the stage
  if (s.ovation && S.t % 3 === 0) { const q = faeStageGeom(); S.petals.push({ x: q.cx + (Math.random() - 0.5) * q.hw * 2.2, y: q.gY, vx: (Math.random() - 0.5) * 1.6, vy: -5 - Math.random() * 3, c: Math.floor(Math.random() * 4), life: 130 }); }
  S.petals.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy = Math.min(1.1, p.vy + 0.14); p.life--; });
  S.petals = S.petals.filter(p => p.life > 0);
  if (s.act === 'fireworks') { fwUpdate(); if (S.t % 240 === 120) faeApplause(1.5, 0.35); }
  // endings
  if (s.act === 'enter') S.white = forEase((S.t - 90) / 70);
  else if (S.mode === 'fey') S.white = Math.max(0, S.white - 1 / 80);
  if (s.act === 'nightfall') S.night = Math.max(S.night, forEase(S.t / 200));
  if (s.act === 'close') S.dawn = forEase(S.t / 220);
  if (s.act === 'eye') {
    S.eye = Math.min(forEase((S.t - 60) / 70), 1 - forEase((S.t - 250) / 40));
    if (S.t === 70) sound.heartbeat(1);
    if (S.t === 130 || S.t === 190) sound.heartbeat(1);
  } else S.eye = 0;
  S.card = s.act === 'card' ? Math.min(1, S.t / 60) : 0;
  if (s.act === 'finish') { faeFinish(); return 'done'; }
  return null;
}
function faeFinish() {
  if (faeEnding === 'castle') { startStrings(true); return; }   // TURN BACK: the return to the castle (return.js)
  resetForest();
  saraiWithHim = true;
  particles = []; floatingTexts = []; flames = [];
  currentLevel = FINAL_LEVEL + 1;
  levelTimerSeconds = 0;
  levelDialogueType = 'VICTORY';
  state = 'LEVEL_DIALOGUE';
  updateLevelBadgeUI();
}
// Sarai's theme, the village music for the fey and their play, the beheading music for his nights in the Feywild
function faeMusic() {
  const S = faeScene(), s = forStep();
  if (!S || !s) return saraiMusicAudio;
  if (S.mode === 'fey') return S.night > 0.5 ? cutsceneMusicAudio : saraiMusicAudio;
  if (S.mode === 'dawn') return bgMusicAudio;
  const i = n => S.steps.findIndex(n);
  // the village music from the procession until the fey go home
  return S.i >= i(q => q.act === 'procession') && S.i < i(q => q.act === 'alone') ? uiMusicAudio : saraiMusicAudio;
}
// a crowd clapping: many tiny bursts of filtered noise
function faeApplause(dur, vol) {
  if (sound.muted || sound.hidden) return;
  sound.init();
  const c = sound.ctx;
  if (!c) return;
  const now = c.currentTime, out = c.createGain();
  out.gain.setValueAtTime(0.0001, now);
  out.gain.linearRampToValueAtTime(0.3 * vol, now + 0.25);
  out.gain.setValueAtTime(0.3 * vol, now + dur * 0.6);
  out.gain.linearRampToValueAtTime(0.0001, now + dur + 0.2);
  out.connect(c.destination);
  for (let i = 0; i < Math.min(130, dur * 34); i++) {
    const t = now + Math.random() * dur, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = sound.noiseBuffer();
    bp.type = 'bandpass'; bp.frequency.value = 900 + Math.random() * 1500; bp.Q.value = 1.2;
    g.gain.setValueAtTime(0.5 + Math.random() * 0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(bp).connect(g).connect(out);
    src.start(t, Math.random() * 0.9, 0.06);
  }
}
