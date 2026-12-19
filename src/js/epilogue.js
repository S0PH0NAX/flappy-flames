// epilogue.js — after the Angel that Weeps is devoured (angel.js): the floor falls, the broodmates, the ruins and the
// renewed festival. Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// Part of the return to the castle: ret.phase is 'epi', its state in ret.epi (E); the climb's ret.asc (the floor, its
// riders) is kept. It is all one scene, state 'RETURN', run by return.js's scene runner (epiEnter(), updateEpiScene(),
// epiTap(), steps epiSteps(), lines EPI_LINES). Drawing is render-epilogue.js.
//   The fall: nothing holds the floor up, it plunges through the clouds (E.v, the clouds streaming up past it), and
//   Cyndraxx dives and grips its edge (E.hold), flapping, but it is too heavy. Sarai thinks it is their last moment. The
//   choice (R / L keys): KEEP TRYING or LET IT GO.
//   LET IT GO: he lets go, the floor falls away into the clouds with everyone on it (E.drop), and retFinish('fell').
//   KEEP TRYING: shadows through the clouds above (E.shadow), and his broodmates come down (E.brood, EPI_BROOD: five
//   dragons, each with a dragon king or queen riding), take the floor's edges and lower it (E.v eases off, the dawn
//   comes up, E.dawn), down through the clouds onto the ruins of the castle (E.view 'ruins').
//   The ruins: Sarai steps down (E.down) and looks at what is left; Gren, Gemma and the villagers come (E.vill) and ask
//   what they can do; her answer; they kneel (E.kneel) and call her queen and Gemma brings the crown (E.crown); she
//   sets it down. Goldleaf strides in with the owlbear (E.gold, E.owl) and the wood grows over the ruins (E.grow); the
//   villagers move in and build cottages and fields among them (E.build, EPI_COTTAGES); then the renewed festival
//   (E.fest: a maypole, dancers, bunting, the dragons and their riders on the ruins), where the FIRE button is a SING
//   button for EPI_SING_FRAMES (epiCanSing(), epiSing(): his notes, the broodmates answer). The card, then
//   retFinish('angel'): THE ANGEL IS DEFEATED! VICTORY!
// Music epiMusic(): the beheading music for the fall, Sarai's theme from the broodmates on.
// Debug: Alt+1 the end of the last fight, Alt+2 the fall, Alt+3 the ruins, Alt+4 the festival.

const EPI_SING_FRAMES = 1200;            // 20 s of singing at the festival
const EPI_PTS = { sing: 50, keep: 1000 };
// the broodmates: colors (body, shade, belly, spikes, wing, sheen, bones, highlight), and where each holds the floor
// (x a fraction of the screen, y above or below the floor's top, below: under it), and their riders
const EPI_BROOD = [
  { pal: ['#3fae5a', '#1f6a34', '#d8e88a', '#16502a', '#2f8a4a', '#6ad08a', '#103a20', '#8fe0a0'], x: 0.36, dy: -36, below: false, rider: { queen: true, hair: '#2a1a10', cloak: '#c0392b', skin: '#c58c64' } },
  { pal: ['#3f6ad8', '#1f3a8a', '#bcd8ff', '#14246a', '#2f4ab8', '#6a9aff', '#0e1a4a', '#9ab8ff'], x: 0.62, dy: -40, below: false, rider: { queen: false, hair: '#d8d0c0', cloak: '#e8c55a', skin: '#e8c0a0' } },
  { pal: ['#e8b830', '#a87810', '#fff0b0', '#8a5a08', '#d89a20', '#ffe070', '#5a3a04', '#fff4c0'], x: 0.22, dy: 54, below: true, rider: { queen: true, hair: '#e8d070', cloak: '#3f6ad8', skin: '#f0c8a8' } },
  { pal: ['#c8ccd8', '#8a90a8', '#ffffff', '#5a6078', '#a8aec4', '#eef0fa', '#3a3e50', '#ffffff'], x: 0.5, dy: 60, below: true, rider: { queen: false, hair: '#1a1a1a', cloak: '#7a2aa8', skin: '#8a5a3a' } },
  { pal: ['#8a4ac8', '#4a1a7a', '#e0c8ff', '#2a0a4a', '#6a2aa8', '#b88aff', '#1a0630', '#d0b0ff'], x: 0.74, dy: 50, below: true, rider: { queen: true, hair: '#b8431f', cloak: '#2f9a5f', skin: '#e2b48c' } }
];
// cottages among the ruins once they settle there: x a fraction of the screen, size, roof color
const EPI_COTTAGES = [[0.08, 0.9, '#c9a24a'], [0.3, 0.75, '#b8902f'], [0.47, 1, '#d4ae5a'], [0.66, 0.8, '#c29840'], [0.86, 0.95, '#b8902f']];
const EPI_LINES = {
  f1: 'The floor is falling! Cyndraxx, everyone is on it!',
  f2: 'Too heavy. It is far too heavy for one dragon.',
  f3: 'Then this is how it ends. Together, at least. I am glad it is with you, Cyndraxx.',
  ch: 'I could let go and save Sarai. Or I could keep trying.',
  g1: 'I could not hold them. I could not hold them all.',
  g2: 'You held on as long as anyone could. Oh, Cyndraxx. All of them.',
  k1: 'No. I let go of her once, at the slavers\' wall. I will not let go again.',
  k2: 'Shadows, up in the clouds! Something is coming down at us!',
  k3: 'Dragons. My broodmates. I thought I was the last of us.',
  k4: 'Hold fast, Cyndraxx! Your brood heard the bells of the sky ringing, and we came.',
  k5: 'And riders on every one of them. Dragon kings and queens!',
  k6: 'Every wing to the edge! Now gently. Bring it down gently.',
  r1: 'Greed and sorcery have brought ruin to this land. If only we could return to the way we were meant to live.',
  r2: 'Sarai! We saw the dragons come down out of the sky. What can we do to help?',
  r3: 'Tell us what to do, and we will do it. All of us.',
  r4: 'We won\'t rebuild the castle. We will let its ruins stand, grown over with life. We will heal this world and live without kings, without gods, without masters.',
  r5: 'Queen Sarai! Long live Queen Sarai!',
  r6: 'We found it in the ashes of the throne room. It is yours, Queen Sarai.',
  r7: 'I am no queen. I am one of you. Just call me Sarai.',
  r8: 'Then let the wood come home to you. Let the stones become a garden.',
  b1: 'And they did. They built their homes among the ruins, and the ruins bloomed.',
  s1: 'The festival, Cyndraxx! Sing with me. All of you, sing!',
  s2: 'Without kings. Without gods. Without masters. Only us, and the song.'
};
const EPI_CARD = ['THE ANGEL THAT WEEPS IS GONE', 'Without kings, without gods, without masters.'];
const EPI_FELL_CARD = ['THE ANGEL THAT WEEPS IS GONE', 'But the floor fell, and all who rode it.'];

function epiOn() { return !!ret && ret.phase === 'epi'; }
function epiStep() { return epiOn() ? retStep() : null; }
function epiCanSing() { const s = epiStep(); return state === 'RETURN' && !!s && s.act === 'sing'; }
function epiSaraiDown() { return epiOn() && ret.epi.down > 0.5; }
function epiMusic() { return ret.epi.happy ? saraiMusicAudio : cutsceneMusicAudio; }

function startEpilogue(at) {
  const A = ret.asc, G = ret.ang;
  ret.phase = 'epi';
  A.threadsGone = 1;
  ret.epi = { t: 0, v: 0, dawn: 0, dOff: 0, hold: 0, drop: 0, shadow: 0, white: 0, view: 'sky', happy: false, down: 0,
    clemX: G ? G.cx : width * 0.5, clouds: [], brood: EPI_BROOD.map((b, i) => ({ i: i, k: 0, x: width * b.x, y: -80 - i * 40, flap: i * 7 })),
    vill: [], kneel: 0, crown: 0, crownSet: 0, gold: 0, owl: 0, grow: 0, build: 0, fest: 0, notes: [], jump: 0, singCool: 0, sung: 0, cheer: 0 };
  const E = ret.epi;
  for (let i = 0; i < 16; i++) E.clouds.push(epiCloud(Math.random() * height * 1.4));
  ret.scene = { kind: 'epi', steps: epiSteps(), i: 0, t: 0, typed: 0, clock: 0, buttons: null, fade: 0 };
  state = 'RETURN';
  isHoldingAction = false; holdTimer = 0; flames = []; khaleesiBannerTimer = 0;
  if (at) epiSkipTo(at);
  epiEnter(retStep());
}
function epiCloud(y) { return { x: Math.random() * width * 1.2 - width * 0.1, y: y, r: 40 + Math.random() * 60, d: 0.5 + Math.random() * 0.9, a: 0.5 + Math.random() * 0.5 }; }

function epiSteps() {
  const L = EPI_LINES;
  return [
    { act: 'plunge', frames: 160, noSkip: true }, { say: 'SARAI', text: L.f1 }, { act: 'grab', frames: 130, noSkip: true },
    { say: 'THINK', text: L.f2 }, { say: 'SARAI', text: L.f3 },
    { say: 'THINK', text: L.ch, choice: [{ id: 'try', label: 'KEEP TRYING', col: '#27ae60', edge: '#1b7a43' }, { id: 'go', label: 'LET IT GO', col: '#c0392b', edge: '#7f241b' }] }
  ];
}
function epiKeepSteps() {
  const L = EPI_LINES;
  return [
    { act: 'strain', frames: 150, noSkip: true }, { say: 'THINK', text: L.k1 }, { act: 'shadows', frames: 170, noSkip: true }, { say: 'SARAI', text: L.k2 },
    { act: 'brood', frames: 260, noSkip: true }, { say: 'CYN', text: L.k3 }, { say: 'RIDQ', text: L.k4 }, { say: 'SARAI', text: L.k5 }, { say: 'RIDK', text: L.k6 },
    { act: 'lower', frames: 330, noSkip: true, id: 'lower' }, { act: 'land', frames: 210, noSkip: true, id: 'ruins' }, { act: 'step', frames: 70, noSkip: true },
    { say: 'SARAI', text: L.r1 }, { act: 'villagers', frames: 240 }, { say: 'GREN', text: L.r2 }, { say: 'GEMMA', text: L.r3 }, { say: 'SARAI', text: L.r4 },
    { act: 'kneel', frames: 110 }, { say: 'VILL', text: L.r5 }, { act: 'crown', frames: 160 }, { say: 'GEMMA', text: L.r6 }, { say: 'SARAI', text: L.r7 },
    { act: 'nocrown', frames: 110 }, { act: 'goldleaf', frames: 170 }, { say: 'GOLD', text: L.r8 }, { act: 'grow', frames: 330, noSkip: true },
    { act: 'build', frames: 380, id: 'build' }, { say: 'NARR', text: L.b1 }, { act: 'festival', frames: 150, id: 'fest' }, { say: 'SARAI', text: L.s1 },
    { act: 'sing', frames: EPI_SING_FRAMES, noSkip: true }, { say: 'SARAI', text: L.s2 }, { act: 'card', card: EPI_CARD, frames: 400 }, { act: 'finish', frames: 2, noSkip: true }];
}
function epiGoSteps() {
  const L = EPI_LINES;
  return [{ act: 'release', frames: 240, noSkip: true }, { say: 'THINK', text: L.g1 }, { say: 'SARAI', text: L.g2 },
    { act: 'card', card: EPI_FELL_CARD, frames: 360 }, { act: 'finish', frames: 2, noSkip: true, fell: true }];
}
function epiChoose(id) {
  const S = ret.scene;
  sound.score();
  S.steps = S.steps.slice(0, S.i + 1).concat(id === 'try' ? epiKeepSteps() : epiGoSteps());
  S.buttons = null;
  retNext();
}
// debug and code starts: jump straight to a later part, with everything before it done
function epiSkipTo(at) {
  const E = ret.epi, S = ret.scene, keep = epiKeepSteps();
  S.steps = epiSteps().concat(keep);
  S.i = S.steps.findIndex(s => s.id === at);
  E.happy = true; E.v = 0; E.dawn = 1; E.hold = 1;
  E.brood.forEach(b => { b.k = 1; });
  if (at !== 'lower') E.view = 'ruins';
  if (at === 'fest') { E.down = 1; epiMakeVillagers(); E.vill.forEach(v => { v.x = v.tx; }); E.crownSet = 1; E.gold = 1; E.owl = 1; E.grow = 1; E.build = 1; }
}
function epiTap(x, y) {
  const S = ret.scene, s = retStep();
  if (s.act === 'sing') { epiSing(); return; }
  if (s.say) {
    if (S.typed < s.text.length) { S.typed = s.text.length; return; }
    if (s.choice) {
      if (x === undefined || !S.buttons) return;
      const hit = S.buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      if (hit) epiChoose(hit.id);
      return;
    }
    retNext(); return;
  }
  if (!s.noSkip && S.t > 30) retNext();
}
function epiKey(code) {
  const S = ret && ret.scene, s = epiStep();
  if (!S || !s || !s.choice || S.typed < s.text.length) return false;
  if (code !== 'KeyR' && code !== 'KeyL') return false;
  epiChoose(s.choice[code === 'KeyR' ? 0 : 1].id);
  return true;
}

// the villagers who come to the ruins: Gren and Gemma first, then everyone
function epiMakeVillagers() {
  const E = ret.epi, W = width;
  if (E.vill.length) return;
  const gren = wedPerson(true), gemma = wedPerson(false);
  E.vill.push({ p: gren, tx: W * 0.45, row: 1, who: 'gren' }, { p: gemma, tx: W * 0.52, row: 1, who: 'gemma' });
  for (let i = 0; i < 10; i++) {
    const p = proPerson({ dir: -1 });
    E.vill.push({ p: p, tx: W * (0.5 + (i % 5) * 0.085 + (i > 4 ? 0.04 : 0)), row: i > 4 ? 0 : 1, who: '' });
  }
  E.vill.forEach((v, i) => { v.x = W + 30 + i * 26; v.ph = Math.random() * 6; v.p.scale = (v.row ? 1.45 : 1.2) * (v.who ? 1.04 : 1); v.p.dir = -1; });
}

function epiEnter(s) {
  const E = ret.epi;
  if (!s) return;
  if (s.act === 'plunge') { sound.collapseBoom(); sound.whoosh(); ascToll(0.7, 0.4); }
  else if (s.act === 'grab') { sound.bonk(); }
  else if (s.act === 'strain') { sound.bigBreath(); }
  else if (s.act === 'shadows') { E.happy = true; }
  else if (s.act === 'brood') { sound.whoosh(); ascToll(0.5, 0.8); }
  else if (s.act === 'release') { sound.whoosh(); ascToll(0.6, 0.35); }
  else if (s.act === 'land') { sound.collapseBoom(); }
  else if (s.act === 'villagers') epiMakeVillagers();
  else if (s.act === 'kneel') sound.magicShimmer(1, 0.15);
  else if (s.act === 'goldleaf') { if (typeof treeHoot === 'function') treeHoot(0.5, 1); }
  else if (s.act === 'grow') sound.magicShimmer(3.5, 0.3);
  else if (s.act === 'card' && !E.keptScored && E.happy) { E.keptScored = true; addScore(EPI_PTS.keep); }
  else if (s.act === 'finish') retFinish(s.fell ? 'fell' : 'angel');
}

function updateEpiScene(S, s) {
  const E = ret.epi, A = ret.asc, W = width, gY = retFloorY(), u = s.frames ? Math.min(1, S.t / s.frames) : 0, e = forEase(u);
  E.t++; A.t++;
  if (E.singCool > 0) E.singCool--;
  if (E.jump > 0) E.jump--;
  if (E.cheer > 0) E.cheer = Math.max(0, E.cheer - 0.02);
  // the floor, as the camera follows it down
  const deck = E.view === 'ruins' ? 0 : ascDeckY() + E.dOff;   // in the ruins the floor is drawn scaled down, its top at 0
  A.riders.forEach(r => ascMoveRider(r, deck));
  // clouds streaming up past the falling floor
  if (E.view === 'sky') {
    E.clouds.forEach(c => { c.y -= E.v * c.d; if (c.y < -c.r * 2) Object.assign(c, epiCloud(height + c.r + Math.random() * 60)); });
  }
  // where Cyndraxx is: in the sky with the floor, or standing in the ruins
  if (E.view === 'sky') {
    let gx = W * 0.2, gy = gY * 0.5;
    if (s.act === 'plunge') { E.v = 16 * e; E.dOff = Math.sin(u * Math.PI) * 50; gx = W * 0.2 - e * W * 0.06; gy = gY * 0.5 + e * (deck - 34 - gY * 0.5); if (S.t % 12 === 0) dragon.wingState = 1; }
    else if (E.hold > 0 || s.act === 'grab') { gx = W * 0.13; gy = deck - 30; }
    if (s.act === 'grab') { E.hold = e; E.v = 16 - 4 * e; if (S.t === 40) { ret.shake = 8; sound.bonk(); } }
    if (s.act === 'strain') { E.v = 12 - 2 * e; ret.shake = Math.max(ret.shake, 2.5); }
    if (s.act === 'shadows') E.shadow = e;
    if (s.act === 'brood') {
      E.brood.forEach((b, i) => {
        const B = EPI_BROOD[i], k = Math.max(0, Math.min(1, (u - i * 0.1) / 0.5)), tx = W * B.x, ty = deck + B.dy;
        b.k = k; b.x = tx + (1 - forEase(k)) * (i % 2 ? 60 : -60); b.y = -90 + (ty + 90) * forEase(k);
        if (k >= 1 && !b.landed) { b.landed = true; sound.bonk(); ret.shake = Math.max(ret.shake, 5); }
      });
      E.v = 10 - 7 * e; E.shadow = 1 - e;
    } else if (E.brood[0].k >= 1) E.brood.forEach((b, i) => { b.x = W * EPI_BROOD[i].x; b.y = deck + EPI_BROOD[i].dy + Math.sin(E.t * 0.06 + i) * 3; });
    if (s.act === 'lower') { E.v = 3 + Math.sin(u * Math.PI) * 2; E.dawn = e; E.white = Math.max(0, (u - 0.8) / 0.2); }
    if (s.act === 'release') {             // he lets go: the floor drops away into the clouds
      E.drop = e; E.dOff = e * e * height * 1.2; E.v = 16 * (1 - e * 0.85); E.hold = 0;
      gx = W * 0.22; gy = gY * 0.42;
      if (S.t === 20) ret.shake = 6;
    }
    const grip = E.hold > 0.5 && s.act !== 'release';
    dragon.x += (gx - dragon.x) * (grip ? 0.3 : 0.08); dragon.y += (gy + (grip ? Math.sin(E.t * 0.5) * 2 : Math.sin(E.t * 0.05) * 6) - dragon.y) * (grip ? 0.3 : 0.08);
    if (E.t % (grip ? 7 : 26) === 0) dragon.wingState = 1;
    if (s.act === 'land' || E.white >= 1) { E.view = 'ruins'; E.dOff = 0; }
  }
  if (E.view === 'ruins') {
    if (s.act === 'land') { E.white = Math.max(0, 1 - u * 2.5); if (S.t === 60) { ret.shake = 6; } }
    else E.white = 0;
    if (s.act === 'step') E.down = e;
    // Cyndraxx stands on the ground at the left; at the festival he sits on a fallen block by the maypole
    const fest = E.fest > 0, gx = fest ? W * 0.16 : W * 0.16, gy = gY - 25 - (E.jump > 0 ? Math.sin((E.jump / 24) * Math.PI) * 20 : 0);
    dragon.x += (gx - dragon.x) * 0.2; dragon.y += (gy - dragon.y) * 0.3;
    if (E.t % 40 === 0) dragon.wingState = 0.4;
    // the villagers walk in from the right
    E.vill.forEach(v => { if (v.x > v.tx) { v.x = Math.max(v.tx, v.x - 1.6); v.walk = true; } else v.walk = false; });
    if (s.act === 'kneel') E.kneel = e;
    if (s.act === 'crown') E.crown = e;
    if (s.act === 'nocrown') { E.crownSet = e; E.kneel = 1 - e; }
    if (s.act === 'goldleaf') { E.gold = e; E.owl = Math.min(1, e * 1.3); }
    if (s.act === 'grow') { E.grow = e; if (S.t % 50 === 0) sound.magicShimmer(0.6, 0.1); }
    if (s.act === 'build') E.build = e;
    if (s.act === 'festival') E.fest = e;
    if (E.build >= 1 && E.fest < 1 && s.act !== 'build' && s.act !== 'festival') E.fest = 1;
    if (s.act === 'sing' && S.t === 1) E.sung = 0;
  }
  E.notes.forEach(n => { n.t++; n.x += n.vx; n.y += n.vy; n.vy *= 0.98; });
  E.notes = E.notes.filter(n => n.t < 80);
}

// the SING button at the festival: his notes, and the broodmates answer
function epiSing() {
  const E = ret.epi;
  if (E.singCool > 0) return;
  E.singCool = 14; E.jump = 24; E.cheer = 1; E.sung++;
  playSingChime();
  dragon.wingState = 1;
  const p = addScore(EPI_PTS.sing);
  retText(dragon.x - 10, dragon.y - 50, '♪ +' + p.totalPts, '#bfe6ff');
  const cols = ['#ff7fbf', '#f1c40f', '#7fd0ff', '#b8ff9a', '#d8b8ff'];
  for (let i = 0; i < 4; i++) E.notes.push({ x: dragon.x + 20, y: dragon.y - 20, vx: (Math.random() - 0.3) * 2, vy: -1.5 - Math.random() * 1.5, t: 0, c: cols[i % 5], s: Math.random() < 0.5 ? '♪' : '♫' });
  epiBroodSpots().forEach((q, i) => { if (Math.random() < 0.7) E.notes.push({ x: q.x + 18, y: q.y - 16, vx: (Math.random() - 0.5) * 1.5, vy: -1 - Math.random(), t: -6 - i * 4, c: cols[(i + 2) % 5], s: '♪' }); });
}
// where the broodmates perch on the ruins (render-epilogue.js draws the ruins at these spots)
function epiBroodSpots() {
  const W = width, gY = retFloorY();
  return [{ x: W * 0.08, y: gY - 168, f: 1 }, { x: W * 0.42, y: gY - 196, f: -1 }, { x: W * 0.62, y: gY - 150, f: 1 }, { x: W * 0.9, y: gY - 210, f: -1 }, { x: W * 0.28, y: gY - 132, f: 1 }];
}

// debug: Alt+1 the end of the last fight, Alt+2 the fall, Alt+3 the ruins, Alt+4 the festival
function epiDebugKey(code) {
  resetGame();
  saraiWithHim = true; seluMirror = true;
  startAngel(2);
  if (code === 'Digit1') { ret.ang.hp = 0; angScene('end'); return; }
  ret.ang.jA = 0; ret.ang.ward = 0; ret.ang.gone = 1;
  startEpilogue(code === 'Digit3' ? 'ruins' : code === 'Digit4' ? 'fest' : null);
}
