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
//   KEEP TRYING: the player lifts (act 'lift', E.L, epiFlap(), epiLiftTick()): every tap is a beat of his wings that
//   raises the floor, it even climbs for a while, but his strength runs out (L.str, EPI_LIFT); his wings fail (act
//   'fail') and he slips, and just then come shadows through the clouds above (E.shadow), and his broodmates come down (E.brood, EPI_BROOD: five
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
const EPI_FW_FRAMES = 1500;               // 25 s of fireworks at the very end: his FIREWORK button, and the whole brood's
const EPI_FW_FINALE = 300;                // the last frames of it: the brood fire together, salvo after salvo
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
// lifting the floor: how long he is at full strength, how long it then takes to drain, what each beat costs him, how much
// one lifts, how fast that is lost again, how fast the floor falls with no lift and climbs with all of it
const EPI_LIFT = { fresh: 300, drain: 760, cost: 0.0035, beat: 0.42, sink: 0.009, fall: 14, climb: 6 };
const EPI_LINES = {
  f1: 'The floor is falling! Cyndraxx, everyone is on it!',
  f2: 'Too heavy. It is far too heavy for one dragon.',
  f3: 'Then this is how it ends. Together, at least. I am glad it is with you, Cyndraxx.',
  ch: 'I could let go and save Sarai. Or I could keep trying.',
  g1: 'I could not hold them. I could not hold them all.',
  g2: 'You held on as long as anyone could. Oh, Cyndraxx. All of them.',
  k1: 'No. I let go of her once, at the slavers\' wall. I will not let go again.',
  l1: 'Flap, Cyndraxx, flap! Lift the platform!',
  l2: 'It is rising! You are doing it, Cyndraxx!',
  l3: 'Flap, Cyndraxx! Flap!',
  l4: 'We are sinking again! Do not stop!',
  l5: 'My wings are failing. I have nothing left.',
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
  s2: 'Without kings. Without gods. Without masters. Only us, and the song.',
  fw1: 'Look, the brood are lighting the sky! Show them your firework trick, Cyndraxx!',
  fw2: 'I never want this night to end.'
};
const EPI_CARD = ['THE ANGEL THAT WEEPS IS GONE', 'Without kings, without gods, without masters.'];
const EPI_FELL_CARD = ['THE ANGEL THAT WEEPS IS GONE', 'But the floor fell, and all who rode it.'];

function epiOn() { return !!ret && ret.phase === 'epi'; }
function epiStep() { return epiOn() ? retStep() : null; }
function epiCanFire() { const s = epiStep(); return state === 'RETURN' && !!s && s.act === 'fireworks' && ret.scene.t < s.frames - 90; }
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
    { say: 'THINK', text: L.k1 }, { say: 'SARAI', text: L.l1 }, { act: 'lift', noSkip: true, id: 'lift' }, { act: 'fail', frames: 100, noSkip: true }, { say: 'THINK', text: L.l5 }, { act: 'shadows', frames: 120, noSkip: true }, { say: 'SARAI', text: L.k2 },
    { act: 'brood', frames: 260, noSkip: true }, { say: 'CYN', text: L.k3 }, { say: 'RIDQ', text: L.k4 }, { say: 'SARAI', text: L.k5 }, { say: 'RIDK', text: L.k6 },
    { act: 'lower', frames: 330, noSkip: true, id: 'lower' }, { act: 'land', frames: 210, noSkip: true, id: 'ruins' }, { act: 'step', frames: 70, noSkip: true },
    { say: 'SARAI', text: L.r1 }, { act: 'villagers', frames: 240 }, { say: 'GREN', text: L.r2 }, { say: 'GEMMA', text: L.r3 }, { say: 'SARAI', text: L.r4 },
    { act: 'kneel', frames: 110 }, { say: 'VILL', text: L.r5 }, { act: 'crown', frames: 160 }, { say: 'GEMMA', text: L.r6 }, { say: 'SARAI', text: L.r7 },
    { act: 'nocrown', frames: 110 }, { act: 'goldleaf', frames: 170 }, { say: 'GOLD', text: L.r8 }, { act: 'grow', frames: 330, noSkip: true },
    { act: 'build', frames: 380, id: 'build' }, { say: 'NARR', text: L.b1 }, { act: 'fly', id: 'flight', noSkip: true }, { act: 'festival', frames: 150, id: 'fest' }, { say: 'SARAI', text: L.s1 },
    { act: 'sing', frames: EPI_SING_FRAMES, noSkip: true }, { say: 'SARAI', text: L.s2 }, { act: 'dusk', frames: 120 }, { say: 'SARAI', text: L.fw1 },
    { act: 'fireworks', frames: EPI_FW_FRAMES, noSkip: true, id: 'fireworks' }, { say: 'SARAI', text: L.fw2 }, { act: 'card', card: EPI_CARD, frames: 400 }, { act: 'finish', frames: 2, noSkip: true }];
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
  if (at === 'lift') { E.hold = 1; E.v = 12; return; }
  E.happy = true; E.v = 0; E.dawn = 1; E.hold = 1;
  E.brood.forEach(b => { b.k = 1; });
  if (at !== 'lower') E.view = 'ruins';
  if (at === 'flight') { E.crownSet = 1; E.gold = 1; E.owl = 1; E.grow = 1; E.build = 1; E.down = 1; epiMakeVillagers(); E.vill.forEach(v => { v.x = v.tx; }); }
  if (at === 'fireworks') { E.night = 1; fwReset(); }
  if (at === 'fest' || at === 'fireworks') { E.down = 1; epiMakeVillagers(); E.vill.forEach(v => { v.x = v.tx; }); E.crownSet = 1; E.gold = 1; E.owl = 1; E.grow = 1; E.build = 1; }
}
function epiTap(x, y) {
  const S = ret.scene, s = retStep();
  if (s.act === 'lift') { epiFlap(); return; }
  if (s.act === 'sing') { epiSing(); return; }
  if (s.act === 'fireworks') { if (epiCanFire()) fwLaunch(0); return; }
  if (s.say) {
    if (ret.epi.L && ret.epi.L.spent && S.t < 60) return;   // still tapping from the lift: don't skip what comes after it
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
  else if (s.act === 'lift') { E.L = { str: 1, lp: 0, beats: 0, idle: 0, slip: 0, gusts: [], said: {} }; sound.bigBreath(); }
  else if (s.act === 'fail') { sound.bonk(); ret.shake = 9; khaleesiBannerTimer = 0; E.L.slip = 1; }
  else if (s.act === 'shadows') { E.happy = true; }
  else if (s.act === 'brood') { sound.whoosh(); ascToll(0.5, 0.8); }
  else if (s.act === 'release') { sound.whoosh(); ascToll(0.6, 0.35); }
  else if (s.act === 'land') { sound.collapseBoom(); }
  else if (s.act === 'villagers') epiMakeVillagers();
  else if (s.act === 'kneel') sound.magicShimmer(1, 0.15);
  else if (s.act === 'goldleaf') { if (typeof treeHoot === 'function') treeHoot(0.5, 1); }
  else if (s.act === 'grow') sound.magicShimmer(3.5, 0.3);
  else if (s.act === 'card' && !E.keptScored && E.happy) { E.keptScored = true; addScore(EPI_PTS.keep); }
  else if (s.act === 'fly') epiStartFlight();
  else if (s.act === 'fireworks') { fwReset(); E.night = 1; }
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
    E.clouds.forEach(c => { c.y -= E.v * c.d; if (E.v < 0 && c.y > height + c.r * 2) Object.assign(c, epiCloud(-c.r - Math.random() * 60)); if (c.y < -c.r * 2) Object.assign(c, epiCloud(height + c.r + Math.random() * 60)); });
  }
  // where Cyndraxx is: in the sky with the floor, or standing in the ruins
  if (E.view === 'sky') {
    let gx = W * 0.2, gy = gY * 0.5;
    if (s.act === 'plunge') { E.v = 16 * e; E.dOff = Math.sin(u * Math.PI) * 50; gx = W * 0.2 - e * W * 0.06; gy = gY * 0.5 + e * (deck - 34 - gY * 0.5); if (S.t % 12 === 0) dragon.wingState = 1; }
    else if (E.hold > 0 || s.act === 'grab') { gx = W * 0.13; gy = deck - 30; }
    if (s.act === 'grab') { E.hold = e; E.v = 16 - 4 * e; if (S.t === 40) { ret.shake = 8; sound.bonk(); } }
    if (s.act === 'lift') epiLiftTick(S);
    else if (E.L) {                        // spent: the floor drags him down
      const L = E.L;
      L.lp *= 0.95; L.slip *= 0.985; L.gusts = [];
      if (!E.shadow && s.act !== 'brood') E.v += (EPI_LIFT.fall - E.v) * 0.05;
      if (s.act !== 'release') E.dOff *= 0.95;
    }
    if (s.act === 'fail') { ret.shake = Math.max(ret.shake, 3); E.shadow = 0.25 * e; }
    if (s.act === 'shadows') E.shadow = 0.25 + 0.75 * e;
    if (s.act === 'brood') {
      E.brood.forEach((b, i) => {
        const B = EPI_BROOD[i], k = Math.max(0, Math.min(1, (u - i * 0.1) / 0.5)), tx = W * B.x, ty = deck + B.dy;
        b.k = k; b.x = tx + (1 - forEase(k)) * (i % 2 ? 60 : -60); b.y = -90 + (ty + 90) * forEase(k);
        if (k >= 1 && !b.landed) { b.landed = true; sound.bonk(); ret.shake = Math.max(ret.shake, 5); }
      });
      if (S.t === 1) E.v0 = E.v;
      E.v = E.v0 + (3 - E.v0) * e; if (E.L && u > 0.5) E.L.spent = false; E.shadow = 1 - e;
    } else if (E.brood[0].k >= 1) E.brood.forEach((b, i) => { b.x = W * EPI_BROOD[i].x; b.y = deck + EPI_BROOD[i].dy + Math.sin(E.t * 0.06 + i) * 3; });
    if (s.act === 'lower') { E.v = 3 + Math.sin(u * Math.PI) * 2; E.dawn = e; E.white = Math.max(0, (u - 0.8) / 0.2); }
    if (s.act === 'release') {             // he lets go: the floor drops away into the clouds
      E.drop = e; E.dOff = e * e * height * 1.2; E.v = 16 * (1 - e * 0.85); E.hold = 0;
      gx = W * 0.22; gy = gY * 0.42;
      if (S.t === 20) ret.shake = 6;
    }
    const grip = E.hold > 0.5 && s.act !== 'release';
    if (grip && E.L) { gy += E.L.slip * 16 + (E.L.spent ? 7 : 0); gx -= E.L.slip * 8; }   // his claws slipping down its edge
    dragon.x += (gx - dragon.x) * (grip ? 0.3 : 0.08); dragon.y += (gy + (grip ? Math.sin(E.t * 0.5) * 2 : Math.sin(E.t * 0.05) * 6) - dragon.y) * (grip ? 0.3 : 0.08);
    const own = s.act === 'lift' || (E.L && E.L.spent);      // the beats are the player's; then he can hardly beat them at all
    if (own ? E.L.spent && E.t % 34 === 0 : E.t % (grip ? 7 : 26) === 0) dragon.wingState = own ? 0.4 : 1;
    if (s.act === 'land' || E.white >= 1) { E.view = 'ruins'; E.dOff = 0; }
  }
  if (E.view === 'ruins') {
    if (s.act === 'land') { E.white = Math.max(0, 1 - u * 2.5); if (S.t === 60) { ret.shake = 6; } }
    else if (E.landWhite > 0) { E.landWhite = Math.max(0, E.landWhite - 0.025); E.white = E.landWhite; }   // after the landing from the flight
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
    if (s.act === 'dusk') E.night = e;
    if (s.act === 'fireworks') epiFireworks(S, s);
  }
  E.notes.forEach(n => { n.t++; n.x += n.vx; n.y += n.vy; n.vy *= 0.98; });
  E.notes = E.notes.filter(n => n.t < 80);
}

// one beat of his wings under the floor
function epiFlap() {
  const E = ret.epi, L = E.L;
  if (!L || L.str <= 0) return;
  L.beats++; L.idle = 0;
  L.lp = Math.min(1, L.lp + EPI_LIFT.beat * (0.12 + 0.88 * L.str));
  L.str = Math.max(0, L.str - EPI_LIFT.cost);
  dragon.wingState = 1;
  sound.flap();
  for (let i = 0; i < 4; i++) L.gusts.push({ x: dragon.x - 26 + i * 15, y: dragon.y + 16, t: 0, a: 0.35 + 0.65 * L.str });
}
function epiLiftTick(S) {
  const E = ret.epi, L = E.L, K = EPI_LIFT, say = (k, d) => { if (!L.said[k]) { L.said[k] = true; showKhaleesiBanner(EPI_LINES[k], d || 170); } };
  L.idle++;
  if (S.t > K.fresh) L.str = Math.max(0, L.str - 1 / K.drain);
  L.lp = Math.max(0, Math.min(0.08 + L.str * 1.25, L.lp) - K.sink);   // the weaker he is, the less he can lift however fast he beats
  E.v += (K.fall - (K.fall + K.climb) * L.lp - E.v) * 0.07;
  E.dOff += (-retFloorY() * 0.3 * L.lp - E.dOff) * 0.05;
  ret.shake = Math.max(ret.shake, 1 + 2.5 * (1 - L.str));
  L.gusts.forEach(g => { g.t++; g.y += 7 - g.t * 0.2; }); L.gusts = L.gusts.filter(g => g.t < 20);
  if (L.str < 0.5 && Math.random() < 0.3) particles.push({ x: dragon.x + 14, y: dragon.y - 16, vx: -1 - Math.random(), vy: -1 - Math.random() * 2, size: 2, life: 20, color: '#bfe6ff' });   // sweat
  [0.45, 0.2].forEach((q, i) => { if (L.str < q && !L.said['slip' + i]) { L.said['slip' + i] = true; L.slip = 1; ret.shake = 8; sound.bonk(); } });
  L.slip *= 0.95;
  if (E.v < -2.5) say('l2');
  if (L.idle > 110) say('l3');
  if (L.str < 0.6 && E.v > 1) say('l4');
  if (L.str <= 0) { L.spent = true; retNext(); }
}

// the SING button at the festival: his notes, and the broodmates answer
function epiSing() {
  const E = ret.epi;
  if (E.singCool > 0) return;
  awCount('song');
  E.singCool = 14; E.jump = 24; E.cheer = 1; E.sung++;
  playSingChime();
  dragon.wingState = 1;
  const p = addScore(EPI_PTS.sing);
  retText(dragon.x - 10, dragon.y - 50, '♪ +' + p.totalPts, '#bfe6ff');
  const cols = ['#ff7fbf', '#f1c40f', '#7fd0ff', '#b8ff9a', '#d8b8ff'];
  for (let i = 0; i < 4; i++) E.notes.push({ x: dragon.x + 20, y: dragon.y - 20, vx: (Math.random() - 0.3) * 2, vy: -1.5 - Math.random() * 1.5, t: 0, c: cols[i % 5], s: Math.random() < 0.5 ? '♪' : '♫' });
  epiBroodSpots().forEach((q, i) => { if (Math.random() < 0.7) E.notes.push({ x: q.x + 18, y: q.y - 16, vx: (Math.random() - 0.5) * 1.5, vy: -1 - Math.random(), t: -6 - i * 4, c: cols[(i + 2) % 5], s: '♪' }); });
}
// the fireworks at the very end: his own from the FIREWORK button (fireworks.js), and the broodmates on the ruins
// send up theirs by themselves, more and more often, all five together in the finale
function epiFireworks(S, s) {
  const E = ret.epi;
  fwUpdate();
  const left = s.frames - S.t, spots = epiBroodSpots();
  if (E.broodFlap) E.broodFlap = E.broodFlap.map(f => Math.max(0, (f || 0) - 1));
  if (left > 90) {
    if (left < EPI_FW_FINALE) { if (S.t % 34 === 0) spots.forEach((q, i) => epiBroodLaunch(q, i, 0.6)); }
    else if (S.t > 40 && Math.random() < 0.012 + 0.02 * S.t / s.frames) { const i = Math.floor(Math.random() * spots.length); epiBroodLaunch(spots[i], i, Math.random() < 0.25 ? 0.7 : 0); }
  }
  if (fireworks.clock - fireworks.lastBurst < 4 || fireworks.rockets.some(k => k.npc && k.t === 1)) E.cheer = 1;
}
function epiBroodLaunch(q, i, power) {
  const E = ret.epi; E.broodFlap = E.broodFlap || []; E.broodFlap[i] = 12;
  fwLaunchFrom(q.x + q.f * 22, q.y - 2, power, true);
}
// where the broodmates perch on the ruins (render-epilogue.js draws the ruins at these spots)
function epiBroodSpots() {
  const W = width, gY = retFloorY();
  return [{ x: W * 0.08, y: gY - 168, f: 1 }, { x: W * 0.42, y: gY - 196, f: -1 }, { x: W * 0.62, y: gY - 150, f: 1 }, { x: W * 0.9, y: gY - 210, f: -1 }, { x: W * 0.28, y: gY - 132, f: 1 }];
}

// debug: Alt+1 the end of the last fight, Alt+2 the fall, Alt+3 the ruins, Alt+4 the festival, Alt+5 the flight over the renewed kingdom, Alt+6 the fireworks
function epiDebugKey(code) {
  if (code === 'Digit5') { resetGame(); epiRestart(); return; }
  resetGame();
  saraiWithHim = true; seluMirror = true;
  startAngel(2);
  if (code === 'Digit1') { ret.ang.hp = 0; angScene('end'); return; }
  ret.ang.jA = 0; ret.ang.ward = 0; ret.ang.gone = 1;
  startEpilogue(code === 'Digit3' ? 'ruins' : code === 'Digit4' ? 'fest' : code === 'Digit6' ? 'fireworks' : null);
}

// ---- the renewed kingdom: a flight over the ruins grown into a village, like the meadow and the village ----
// State PLAYING with ret.phase 'epi' and ret.epi.fly (F). Sarai rides him; fire is held (epiNoFire()). The world
// scrolls at EPI_FLY_SPEED over rolling ground (epiFlyGround(), it costs a heart like the prologue's): overgrown
// ruined towers and archways and cottages are solid (a heart each), villagers wave from the lanes and cheer when he
// flies low over them, sheep graze, petal rings drift in the gaps, his broodmates and their riders fly with him,
// the owlbear runs along below for a while, Goldleaf waves from a grove. After EPI_FLY_LEN the festival courtyard
// comes in with LAND HERE and the scroll eases to EPI_FLY_SLOW; touching it lands him (epiLand()) and the scene
// goes on at the festival (step 'fest'); missing it brings it round again. RESTART goes back to the start of the flight.
const EPI_FLY_LEN = 70;                  // seconds of flight before the festival courtyard comes in
const EPI_FLY_SPEED = 2.5, EPI_FLY_SLOW = 1.1;
const EPI_FLY_PTS = { ring: 50, arch: 60, cheer: 25, land: 500 };
const EPI_FLY_LINES = [
  [1, 'Fly with me, Cyndraxx! Let us see our home before the festival. Tap to fly, hold to boost.'],
  [9, 'Look! Your brood is flying with us, and their riders are waving!'],
  [20, 'The villagers! Fly low over them, they want to cheer for you!'],
  [31, 'Fly through the old archways, Cyndraxx! Mind the stones.'],
  [41, 'There she is! Our owlbear, running beside us!'],
  [53, 'Goldleaf! The whole wood came home with her.'],
  [63, 'I can hear the music already. Not far now!']
];
const EPI_FLY_FEST_LINE = 'The festival! Land in the old courtyard, Cyndraxx!';
const EPI_FLY_MISS_LINE = 'We flew past it! Round again, Cyndraxx!';
function epiNoFire() { return epiOn() && !!ret.epi.fly && state === 'PLAYING'; }
function epiFlyGround(sx) {               // the ground under screen x
  const wx = ret.epi.fly.sx + sx;
  return retFloorY() - 26 - Math.sin(wx * 0.0042) * 14 - Math.sin(wx * 0.011 + 1.3) * 7;
}
function epiStartFlight() {
  const E = ret.epi;
  E.view = 'fly'; E.down = 0; E.white = 0;
  E.fly = { sx: 0, v: EPI_FLY_SPEED, time: 0, t: 0, ents: [], nextWX: width + 120, rings: [], petals: [], ringGap: 260, fest: null, festPasses: 0,
    said: {}, owl: null, owlDone: false, n: 0, landed: false };
  state = 'PLAYING';
  isHoldingAction = false; holdTimer = 0; flames = [];
  dragon.x = dragon.baseX; dragon.y = retFloorY() * 0.45; dragon.velocity = 0; dragon.vx = 0;
  lives = maxLives; updateHeartsDisplay();
  retCheckpoint = { phase: 'epi' };
  ret.title = 200; ret.cpFlash = 0; ret.titleText = ['THE RENEWED KINGDOM', 'Fly over your home'];
  updateLevelBadgeUI();
}
// RESTART after a game over: the flight again from its start
function epiRestart() {
  saraiWithHim = true;
  startAngel(2);
  ret.ang.jA = 0; ret.ang.ward = 0; ret.ang.gone = 1;
  startEpilogue('flight');
}
function epiFlyProgress() { const F = ret.epi.fly; return F ? Math.min(1, F.time / EPI_FLY_LEN) : 1; }
function epiFlyAdd(e) { ret.epi.fly.ents.push(e); return e; }
function epiFlySpawn() {
  const F = ret.epi.fly, W = width, gY = retFloorY();
  while (F.nextWX < F.sx + W + 260 && F.time < EPI_FLY_LEN) {
    const r = Math.random(), x = F.nextWX;
    const maxH = Math.min(gY * 0.44, gY - 220);
    let w;
    if (F.n < 1 || r < 0.38) {           // a ruined tower, grown over
      w = 54 + Math.random() * 26;
      epiFlyAdd({ k: 'ruin', wx: x, w: w, h: Math.max(80, maxH * (0.45 + Math.random() * 0.55)), seed: Math.floor(Math.random() * 999) });
    } else if (r < 0.68 || F.time < 25) {   // cottages, one to three
      const n = 1 + Math.floor(Math.random() * 3), sc = 1.25; w = 0;
      for (let i = 0; i < n; i++) { epiFlyAdd({ k: 'cottage', wx: x + w + 30, w: 66, h: 60, sc: sc, roof: ['#c9a24a', '#b8902f', '#d4ae5a'][i % 3], seed: F.n * 3 + i }); w += 78; }
      if (Math.random() < 0.6) epiFlyAdd({ k: 'garden', wx: x + w + 4, w: 70, h: 0 });
    } else {                             // an archway of the old walls
      w = 150;
      epiFlyAdd({ k: 'arch', wx: x, w: w, h: Math.max(170, maxH * (0.7 + Math.random() * 0.3)), seed: Math.floor(Math.random() * 999), through: false });
    }
    // the gap after it: villagers, sheep, a petal ring
    const gap = 250 + Math.random() * 130, mid = x + w + gap / 2;
    const d = Math.random();
    if (d < 0.45) epiFlyAdd({ k: 'crowd', wx: mid - 40, w: 80, h: 0, people: Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => { const p = proPerson({ dir: -1 }); p.scale = 1.25; return p; }), cheered: false, jump: 0 });
    else if (d < 0.75) epiFlyAdd({ k: 'sheep', wx: mid - 30, w: 60, h: 0, flock: Array.from({ length: 2 + Math.floor(Math.random() * 3) }, (q, i) => ({ dx: i * 18 + Math.random() * 6, dir: Math.random() < 0.5 ? 1 : -1, phase: Math.random() * 99, walk: false, scared: 0, lamb: Math.random() < 0.3 })) });
    if (F.time > 50 && !F.gold) F.gold = epiFlyAdd({ k: 'gold', wx: mid + 10, w: 60, h: 0 });
    if (Math.random() < 0.65) {
      const top = 110 + PRO_RING_R, bot = Math.max(top + 20, Math.min(gY * 0.62, gY - 170 - PRO_RING_R));
      const c1 = proPick(PRO_RING_COLORS); let c2 = proPick(PRO_RING_COLORS); while (c2 === c1) c2 = proPick(PRO_RING_COLORS);
      F.rings.push({ wx: mid, x: 0, baseY: top + Math.random() * (bot - top), y: 0, t: 0, phase: Math.random() * 6, spin: Math.random() * 6, dir: Math.random() < 0.5 ? 1 : -1, colors: [c1, c2], side: 1, got: 0, missed: false });
    }
    F.nextWX = x + w + gap; F.n++;
  }
}
// solid rectangles of a thing, in screen x
function epiFlyRects(e, x, base) {
  if (e.k === 'ruin') return [[x, base - e.h, e.w, e.h]];
  if (e.k === 'cottage') return [[x - 33 * e.sc / 1.25, base - 40 * e.sc, 66 * e.sc / 1.25, 40 * e.sc], [x - 18 * e.sc, base - 58 * e.sc, 36 * e.sc, 18 * e.sc]];
  if (e.k === 'arch') return [[x + 24, base - e.h - 8, e.w - 48, 46]];   // the arch faces him: he flies through its opening, so only the stone over it is solid
  if (e.k === 'fest') return [[x, base - e.h, e.w, e.h], [x + e.w * 0.5 - 6, base - e.h - 110, 12, 110]];
  return [];
}
function epiFlyHits(rs, r) { return rs.some(q => dragon.x + r > q[0] && dragon.x - r < q[0] + q[2] && dragon.y + r > q[1] && dragon.y - r < q[1] + q[3]); }
function updateEpiFlight() {
  const E = ret.epi, F = E.fly, W = width, gY = retFloorY();
  retTick(); E.t++; F.t++;
  if (F.landed) return;
  // the festival courtyard: the scroll eases as it comes in, and it comes round again if he misses it
  if (F.time >= EPI_FLY_LEN && !F.fest) {
    F.fest = epiFlyAdd({ k: 'fest', wx: Math.max(F.nextWX, F.sx + W + 140) + 120, w: Math.min(260, W * 0.62), h: 40 });
    showKhaleesiBanner(EPI_FLY_FEST_LINE, 260);
  }
  let want = EPI_FLY_SPEED;
  if (F.fest) { const fx = F.fest.wx - F.sx; if (fx < W * 1.1 && fx + F.fest.w > dragon.x - 30) want = EPI_FLY_SLOW; }
  F.v += (want - F.v) * 0.03;
  F.sx += F.v; sunnyScroll = F.sx; backgroundParallaxX += F.v * 0.4;
  if (!F.fest) F.time += 1 / 60;
  // the flight: as the castle levels, drifting back to his spot
  retFly(dragon.baseX);
  if (dragon.y < 14) { dragon.y = 14; if (dragon.velocity < 0) dragon.velocity = 0; }
  const gnd = epiFlyGround(dragon.x);
  if (dragon.y > gnd - 14) { dragon.y = gnd - 14; dragon.velocity = -7; triggerHit(); }
  // Sarai's lines
  EPI_FLY_LINES.forEach((q, i) => { if (!F.said[i] && F.time >= q[0]) { F.said[i] = true; showKhaleesiBanner(q[1], 260); } });
  epiFlySpawn();
  // the things in the world
  F.ents.forEach(e => {
    const x = e.wx - F.sx, base = epiFlyGround(x + e.w / 2);
    if (x > W + 40 || x + e.w < -40) return;
    if (e.k === 'crowd') {
      if (e.jump > 0) e.jump--;
      if (!e.cheered && dragon.x > x && dragon.x < x + e.w && dragon.y > base - 150) {
        e.cheered = true; e.jump = 60;
        const p = addScore(EPI_FLY_PTS.cheer); retText(x, base - 90, 'THEY CHEER +' + p.totalPts, '#ffe08a'); sound.score();
      }
      return;
    }
    if (e.k === 'sheep') { e.flock.forEach(s => { s.phase++; s.scared = Math.abs(dragon.x - (x + s.dx)) < 50 && dragon.y > base - 110 ? 20 : Math.max(0, s.scared - 1); }); return; }
    const rs = epiFlyRects(e, x, base);
    if (!rs.length) return;
    if (e.k === 'fest') { if (epiFlyHits(rs, 14)) epiLand(); return; }
    if (epiFlyHits(rs, 11)) { if (invulnerableTimer <= 0) { triggerHit(); dragon.vx = -4; dragon.velocity = Math.min(dragon.velocity, -3); } }
    if (e.k === 'arch' && !e.through && dragon.x > x + e.w / 2 && dragon.y > base - e.h + 34 && dragon.y < base) {
      e.through = true; const p = addScore(EPI_FLY_PTS.arch); retText(x + 20, base - e.h - 10, 'THROUGH THE ARCH +' + p.totalPts, '#bfe6ff'); playSingChime();
    }
  });
  if (state !== 'PLAYING' || F.landed) return;
  if (F.fest && F.fest.wx - F.sx + F.fest.w < Math.min(dragon.x - 60, -60)) {    // missed it: round again
    F.fest.wx = F.sx + W + 520; F.festPasses++; showKhaleesiBanner(EPI_FLY_MISS_LINE, 220);
  }
  F.ents = F.ents.filter(e => e.wx - F.sx + e.w > -120);
  // petal rings
  F.rings.forEach(r => {
    r.t++; r.x = r.wx - F.sx; r.spin += 0.012 * r.dir; r.y = r.baseY + Math.sin(r.t * 0.018 + r.phase) * 16;
    if (r.got > 0) { r.got++; return; }
    const side = r.x > dragon.x ? 1 : -1;
    if (side < 0 && r.side > 0 && !r.missed) {
      if (Math.abs(dragon.y - r.y) < PRO_RING_R * 0.8) {
        r.got = 1; const p = addScore(EPI_FLY_PTS.ring); retText(r.x - 20, r.y - PRO_RING_R - 10, 'PETALS +' + p.totalPts, '#ff9ecf'); playSingChime();
        for (let i = 0; i < 26; i++) { const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 2.6; F.petals.push({ x: r.x + Math.cos(a) * PRO_RING_R * PRO_RING_SQUASH, y: r.y + Math.sin(a) * PRO_RING_R, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.8, rot: a, vr: (Math.random() - 0.5) * 0.3, color: proPick(PRO_RING_COLORS), life: 45 + Math.floor(Math.random() * 35), max: 80 }); }
      } else r.missed = true;
    }
    r.side = side;
  });
  F.rings = F.rings.filter(r => r.x > -90 && r.got < 40);
  F.petals.forEach(b => { b.x += b.vx - F.v * 0.6; b.y += b.vy; b.vx *= 0.97; b.vy = b.vy * 0.97 + 0.035; b.rot += b.vr; b.life--; });
  F.petals = F.petals.filter(b => b.life > 0);
  // the owlbear runs along below them for a while
  if (!F.owl && !F.owlDone && F.time >= 40) F.owl = { x: -60, t: 0 };
  if (F.owl) {
    const O = F.owl; O.t++;
    const tx = O.t < 600 ? dragon.x + 30 + Math.sin(O.t * 0.02) * 40 : W + 120;
    O.x += Math.max(-3, Math.min(4, (tx - O.x) * 0.03));
    if (O.t > 600 && O.x > W + 80) { F.owl = null; F.owlDone = true; }
  }
}
function epiLand() {
  const E = ret.epi, F = E.fly, S = ret.scene;
  F.landed = true;
  const p = addScore(EPI_FLY_PTS.land); retText(dragon.x, dragon.y - 40, 'HOME +' + p.totalPts, '#ffe08a');
  sound.score(); playSingChime();
  E.view = 'ruins'; E.fly = null; E.down = 1; E.fest = 1; E.white = 1; E.landWhite = 1;
  sunnyScroll = 0;
  khaleesiBannerTimer = 0;
  dragon.x = width * 0.16; dragon.y = retFloorY() - 25; dragon.velocity = 0; dragon.vx = 0;
  S.i = S.steps.findIndex(q => q.id === 'fest'); S.t = 0; S.typed = 0;
  state = 'RETURN';
  epiEnter(retStep());
}
