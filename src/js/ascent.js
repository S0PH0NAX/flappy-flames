// ascent.js — the climb through the clouds, after Phaeton (wizard.js): riding a piece of Clement's cathedral up to the Angel.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// Part of the return to the castle: ret.phase is 'ascent', its state in ret.asc (A). Play is state 'PLAYING', the scenes
// state 'RETURN' (ascSteps(), lines ASC_LINES). The wind is too strong to fly through, but the Angel is pulling Clement's
// ruined cathedral up into the sky, and the floor they stand on is only held down by its bells. Three lifts (ASC_LIFTS):
// each begins moored (A.phase 'moor') until he burns the rope that holds a great bell; then the floor is hauled upward
// ('ride') and everything comes down past it (A.obs, ascSpawn()):
//   slant   a thread across the whole sky, its right end lower: burn it as that end comes level with him
//   slab    a broken piece of the nave over the left side: boost out from under it
//   cocoon  somebody wrapped in silk: burn it and they leap down onto the floor and ride along (A.riders)
//   bell    a bell swinging on a thread: burn the thread, or keep clear
//   tear    one of the Angel's tears, falling fast; a flame boils it away
//   needle  tracks him, locks, and flies across
// Every third person freed throws him a heart. Every mooring is a checkpoint (retCheckpoint { phase: 'ascent', lift }).
// In the second and third lifts one of the cathedral's stone angels flies up alongside (ASC_ANGEL_AT, A.angel,
// ascUpdateAngel()): it keeps off to the right and takes turns between a sword strike and a rush. Fire is no use on
// marble; with nothing up here for it to crash into, the only way to break it is to ram it with Seluna's mirror raised
// (ascMirror(), the boost held, as in Phaeton's chase): ASC_ANGEL_HP rams.

RET_CODES.ascent = 26;                  // save-code level character "Q"
const ASC_LIFTS = [
  { v: 3.3, len: 5900, gap: 290, title: ['THE HANGING CATHEDRAL', 'Burn the rope that holds the bell'],
    seq: ['slant', 'cocoon', 'slant', 'slab', 'cocoon', 'slant', 'cocoon', 'slab', 'heart', 'slant', 'cocoon'] },
  { v: 3.7, len: 6700, gap: 262, title: ['THE WEAVING', 'She weeps as she pulls'],
    seq: ['bell', 'cocoon', 'slant', 'tear', 'slab', 'cocoon', 'bell', 'tear', 'slant', 'cocoon', 'heart', 'slab'] },
  { v: 4.1, len: 9400, gap: 246, title: ['ABOVE THE CLOUDS', 'She has seen you'],
    seq: ['needle', 'cocoon', 'slant', 'tear', 'needle', 'slab', 'cocoon', 'bell', 'needle', 'slant', 'heart', 'cocoon', 'tear'] }
];
const ASC_ANGEL_AT = { 1: 1500, 2: 1900 };   // how far into a lift its angel comes up (one each, the second and third lifts)
const ASC_ANGEL_HP = 3;                  // mirror rams to break one
const ASC_ANGEL_OUT = { 1: 5900, 2: 4500 };  // past this an angel still alive flies away (clear of them by about 3/4 of the climb)
const ASC_GLASS_AT = 5100;               // in the third lift: the Angel's threads bind the cathedral's broken windows into a creature
const ASC_GLASS_N = 20;                  // shards of stained glass in it; one breaks for each raise of the mirror
const ASC_GLASS_FORM = 170, ASC_GLASS_DRIFT = 120, ASC_GLASS_WARN = 110, ASC_GLASS_LOCK = 52, ASC_GLASS_SHUT = 40, ASC_GLASS_BACK = 60;
const ASC_GLASS_GATHER = 70, ASC_GLASS_IMG = 420;   // the shards come together into a stained-glass picture of her, which drifts at him
const ASC_GLASS_SMASH = 4;               // shards a boost through the picture breaks at once
const ASC_LANCE_WARN = 64, ASC_LANCE_LOCK = 42, ASC_LANCE_FLY = 80, ASC_LANCE_GAP = 24;   // a shard hurled along a dashed line
const ASC_GLASS_CYCLE = ['lance', 'image', 'surround', 'image'];
const ASC_GLASS_COLS = ['200,40,60', '40,80,200', '40,160,90', '230,180,50', '130,60,190', '230,110,40'];
const ASC_TILT = -0.42;                 // he flies nose up here, so his fire shoots diagonally up (fireTilt(), render-dragon.js)
const ASC_ROPE_HP = 14;                 // flames to burn through the rope of a mooring bell
const ASC_PTS = { free: 100, cut: 30, bell: 60, tear: 10, lift: 500, ram: 100, angel: 600, shard: 40, image: 300, glass: 1500 };
const ASC_PALS = [{ a: '#7a4a3a', b: '#4a6a8a', c: '#c8a04a' }, { a: '#4a6a4a', b: '#8a4a6a', c: '#d8d0c0' }, { a: '#5a5a8a', b: '#a86a3a', c: '#8ab0a0' }];
const ASC_LINES = {
  s1: 'The wind! It comes straight down! We cannot fly through that!',
  s2: 'What is this we landed on?',
  s3: 'A floor. With a red carpet, and pews. Cyndraxx, this is Clement\'s cathedral. What is left of it.',
  s4: 'The Angel is pulling it up into the sky. Piece by piece.',
  s5: 'Then she can pull us up with it.',
  rope: 'That bell is all that holds us down! Burn the rope!',
  rope2: 'We are caught on another bell. Burn the rope!',
  rope3: 'One more! I can see light up there!',
  slant: 'A thread, right across the sky! Burn the low end as it passes you!',
  slab: 'Stone above us! Boost out from under it!',
  cocoon: 'There is somebody in that cocoon! Burn it open!',
  first: 'They jumped aboard! Hold on tight!',
  bell: 'The bells are swinging! Burn the thread, or keep clear!',
  tear: 'Her tears! Do not let them touch us!',
  needle: 'A needle! She is trying to sew us into the sky!',
  angel: 'The statues from the cathedral! One of them followed us up!',
  angel2: 'Fire will not touch marble. Raise the mirror and ram it!',
  angelHit: 'It cracked! Again!',
  angelDead: 'Nothing up here for it to crash into but us. Good.',
  angel3: 'Another one! Raise the mirror!',
  angelLeave: 'The statue is flying off. Why would it run from us?',
  glass1: 'The windows of the cathedral! Her threads are binding the glass together!',
  glass2: 'Nothing will stop that thing closing on us. Fly clear of it!',
  glassShut: 'It is closing around us! Find the gap!',
  glassRam: 'The mirror breaks the glass! Smash it piece by piece!',
  glassImg: 'Her image, in the glass of the cathedral! Boost through it, Cyndraxx!',
  glassPull: 'That strike did a lot of damage, but I can feel a strange emanation when the window forms. Better not do it again, Cyndraxx.',
  glassLance: 'The glowing shards are coming at us! Watch their lines!',
  glassDead: 'It is only broken glass again. Fly on, Cyndraxx!',
  t1: 'Stay on the floor, all of you. Hold on to the pews.',
  t2: 'Clement.',
  t3: 'You came up. Nobody comes up. They are always carried.',
  t4: 'Let her go, Clement. Let them all go.',
  t5: 'Let her go? Oh, child. I am only the robe she wears.',
  t6: 'I have held this world in my hands since before it had a name. And still it squirms.',
  t7: 'Then we start cutting.'
};

function ascOn() { return !!ret && ret.phase === 'ascent'; }
function ascDeckY() { return retFloorY() - 30; }
function ascRope() { const gY = retFloorY(); return { x: width * 0.84, y0: gY * 0.13, y1: gY * 0.60 }; }
function ascProgress() { const A = ret.asc, L = ASC_LIFTS[A.lift]; return Math.min(1, (A.lift + (A.phase === 'ride' ? A.dist / L.len : 0)) / ASC_LIFTS.length); }
function ascSay(key, dur) { if (!ret.said[key]) { ret.said[key] = true; showKhaleesiBanner(ASC_LINES[key], dur || 230); } }
function ascToll(vol, pitch) {           // a great bell
  if (sound.muted || sound.hidden) return;
  sound.init();
  const c = sound.ctx; if (!c) return;
  const now = c.currentTime;
  [[0.5, 0.5, 3.2], [1, 0.6, 2.6], [1.19, 0.35, 2.0], [1.5, 0.25, 1.6], [2, 0.3, 1.2], [2.74, 0.15, 0.7]].forEach(q => {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = 196 * (pitch || 1) * q[0];
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.28 * q[1] * (vol || 1), now + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, now + q[2]);
    o.connect(g).connect(c.destination); o.start(now); o.stop(now + q[2] + 0.05);
  });
}

// ---- starting ----
function startAscent(intro, resume) {
  const cp = resume && retCheckpoint && retCheckpoint.phase === 'ascent' ? retCheckpoint : null;
  retClear();
  ret = { phase: 'ascent', t: 0, rot: 0, cam: 0, scroll: 0, title: 0, fade: 30, cpFlash: cp ? 150 : 0, shake: 0, said: {}, scene: null,
    asc: { lift: 0, phase: 'moor', v: 0, dist: 0, alt: 0, next: 0, n: 0, obs: [], riders: [], angel: null, mon: false, mk: 0, mcool: 0, shards: [], saved: cp ? cp.saved : 0, rope: ASC_ROPE_HP, bellY: 0, bellV: 0, deckK: 1, flash: 0, top: 0, t: 0, pulse: 0 } };
  const A = ret.asc;
  seluMirror = true;                     // no one reaches the clouds without it (wizard.js)
  if (cp) cp.riders.forEach((r, i) => A.riders.push(ascRider(r.kind, r.seed, i)));
  if (intro) { A.deckK = 0; ascScene('start'); return; }
  ascMoor(cp ? cp.lift : 0);
  if (cp && cp.glass) { A.phase = 'ride'; A.dist = ASC_GLASS_AT; A.v = ASC_LIFTS[2].v; A.angelDone = true; A.next = 1e9; ret.title = 0; ascNewGlass(A); }
  if (cp && cp.glassDone) { A.phase = 'ride'; A.dist = ASC_GLASS_AT; A.v = ASC_LIFTS[2].v; A.angelDone = true; A.glassDone = true; A.next = A.dist + 200; ret.title = 0; retCheckpoint = cp; }   // back from the glass world (stained.js)
  state = 'PLAYING';
}
function ascMoor(lift) {
  const A = ret.asc;
  A.lift = lift; A.phase = 'moor'; A.v = 0; A.angelDone = false; A.glass = null; A.glassDone = false; A.titleCard = null;
  if (A.angel && A.angel.state !== 'leave') A.angel = null; A.dist = 0; A.n = 0; A.obs = []; A.rope = ASC_ROPE_HP; A.bellY = 0; A.bellV = 0; A.t = 0;
  ret.title = 220;
  lives = maxLives; updateHeartsDisplay();
  retCheckpoint = { phase: 'ascent', lift: lift, saved: A.saved, riders: A.riders.map(r => ({ kind: r.kind, seed: r.seed })) };
  if (lift > 0) { ret.cpFlash = 150; ascToll(0.6, 0.8); }
  updateLevelBadgeUI();
}
// somebody on the floor: i is their place along it
function ascRider(kind, seed, i) {
  return { kind: kind, seed: seed, pal: ASC_PALS[seed % 3], x: width * (0.24 + ((i * 0.37) % 1) * 0.46), y: 0, row: i % 3, st: 'deck', t: i * 23 };
}

// ---- the ride ----
function ascHit(fromX) {
  if (invulnerableTimer > 0) return false;
  triggerHit();
  dragon.vx += fromX > dragon.x ? -3 : 3;
  return true;
}
function updateAscent() {
  const A = ret.asc, gY = retFloorY(), deck = ascDeckY(), L = ASC_LIFTS[A.lift], half = 14;
  retTick(); A.t++;
  if (A.pulse > 0) A.pulse--;
  if (A.flash > 0) A.flash *= 0.9;
  retFly(dragon.baseX);                   // the same flight as the castle levels
  if (dragon.y < half) { dragon.y = half; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y > deck - half - 8) { dragon.y = deck - half - 8; if (dragon.velocity > 0) dragon.velocity = 0; }   // the floor is safe to stand on (a little higher: he flies nose up, ASC_TILT)

  if (A.phase === 'moor') {
    if (A.t === 60) ascSay(['rope', 'rope2', 'rope3'][A.lift], 260);
    const R = ascRope();
    flames.forEach(f => {
      if (f.life <= 0 || A.rope <= 0) return;
      if (Math.abs(f.x - R.x) < 14 && f.y > R.y0 && f.y < R.y1 + 6) {
        f.life = 0; A.rope--; A.cutY = f.y;
        if (A.rope <= 0) { ascToll(1); sound.vineSnap(); ret.shake = 12; A.phase = 'ride'; A.dist = 0; A.next = 60; A.bellV = 1; invulnerableTimer = Math.max(invulnerableTimer, 30); }
      }
    });
  } else {
    const rem = L.len - A.dist;
    A.v = rem < 240 ? Math.max(0.5, L.v * rem / 240) : Math.min(L.v, A.v + 0.045);
    if (!A.glass) A.dist += A.v;           // the climb waits while the glass creature lives (it still rises: A.alt)
    A.alt += A.v;
    if (A.bellV > 0) { A.bellV += 0.35; A.bellY += A.bellV; if (A.bellY > height + 80) A.bellV = 0; }
    if (A.dist >= A.next && rem > gY + 320 && !A.glass && !(A.lift === 2 && !A.glassDone && A.dist > ASC_GLASS_AT - 700)) { ascSpawn(L.seq[A.n++ % L.seq.length]); A.next = A.dist + L.gap * (0.9 + Math.random() * 0.2); }
    if (A.dist >= L.len) {
      const p = addScore(ASC_PTS.lift);
      retText(width / 2 - 40, height * 0.36, '+' + p.totalPts);
      if (A.lift === ASC_LIFTS.length - 1) { A.obs = []; A.angel = null; A.glass = null; ascScene('top'); return; }
      ascMoor(A.lift + 1);
    }
  }
  if (A.lift === 0 && A.t % 420 === 300) A.flash = 1;
  if (A.lift === 0 && A.t % 420 === 330) sound.collapseBoom();   // the thunder after it
  A.obs.forEach(o => ascMoveObs(o, A, deck));
  if (state !== 'PLAYING') return;
  ascMirror(A);
  if (A.phase === 'ride' && !A.angel && !A.angelDone && ASC_ANGEL_AT[A.lift] && A.dist >= ASC_ANGEL_AT[A.lift]) ascNewAngel(A);
  if (A.angel) ascUpdateAngel(A, deck);
  if (A.angel && A.angel.state !== 'leave' && ASC_ANGEL_OUT[A.lift] && A.dist >= ASC_ANGEL_OUT[A.lift]) { ascAngelSet(A.angel, 'leave'); A.angelDone = true; ascSay('angelLeave'); sound.angelCry(); }
  if (A.lift === 2 && A.phase === 'ride' && !A.glass && !A.glassDone && A.dist >= ASC_GLASS_AT) ascNewGlass(A);
  if (A.glass) ascUpdateGlass(A, deck);
  A.shards.forEach(c => { c.x += c.vx; c.y += c.vy + A.v * 0.5; c.vy += 0.22; c.a += c.va; });
  A.shards = A.shards.filter(c => c.y < height + 40);
  if (A.glassFade && ++A.glassFade.t > 60) A.glassFade = null;
  if (state !== 'PLAYING') return;
  ascFlames(A);
  A.obs = A.obs.filter(o => !o.dead && o.y < height + 260);
  A.riders.forEach(r => ascMoveRider(r, deck));
}
function ascSpawn(k) {
  const A = ret.asc, W = width, gY = retFloorY(), o = { k: k, y: -60, t: 0, hp: 2, cut: 0, seed: Math.floor(Math.random() * 1000) };
  if (k === 'slant') { o.drop = 170 + Math.random() * 70; o.y = -o.drop - 30; }
  else if (k === 'slab') { o.w = dragon.baseX + 17; o.y = -40; }
  else if (k === 'cocoon') { o.x = W * (0.50 + Math.random() * 0.34); o.y = -50; o.kind = ['man', 'woman', 'child', 'elder', 'woman', 'child'][o.seed % 6]; }
  else if (k === 'bell') { o.len = 120; o.y = -170; o.ph = Math.random() * 6; o.bx = W * 0.5; o.by = -50; }
  else if (k === 'tear') { o.x = dragon.baseX + (Math.random() - 0.35) * 50; o.warn = 44; o.y = -24; }
  else if (k === 'needle') { o.ny = dragon.y; o.x = W + 60; o.y = 0; }
  else if (k === 'heart') { o.x = W * 0.46; }
  A.obs.push(o);
  if (ASC_LINES[k]) ascSay(k);
}
// ---- the stone angels ----
function ascMirror(A) {                  // as wizMirror() in Phaeton's chase
  if (A.mcool > 0) A.mcool--;
  if (!isHoldingAction) A.spent = false;   // spent on a shard of glass until the boost is let go
  const want = isHoldingAction && holdTimer >= 3 && holdTimer < WIZ_SHIELD_MAX && !A.spent;
  if (want && !A.mon && A.mcool <= 0) { A.mon = true; sound.magicShimmer(0.5, 0.16); }
  if (A.mon && !want) { A.mon = false; A.mcool = WIZ_SHIELD_COOL; }
  A.mk += ((A.mon ? 1 : 0) - A.mk) * 0.3;
}
function ascNewAngel(A) {
  A.angel = { x: width * 0.78, y: height + 120, face: -1, state: 'rise', t: 0, flap: 0, sword: -Math.PI / 2, prevSword: -Math.PI / 2, wake: 1,
    hp: NAVE_ANGEL_HP, rams: ASC_ANGEL_HP, burn: 0, hitFlash: 0, shake: 0, seed: 7 + A.lift * 13, vx: 0, vy: 0, n: 0, inv: 0, ghosts: [] };
  sound.stoneGrind(); sound.angelCry();
  ascSay(A.lift === 2 && ret.said.angel ? 'angel3' : 'angel', 240);
}
function ascAngelSet(a, st) { a.state = st; a.t = 0; }
function ascUpdateAngel(A, deck) {
  const a = A.angel, W = width, h = NAVE_ANGEL_H;
  a.t++; a.flap += a.state === 'rush' ? 0.1 : 0.22;
  if (a.hitFlash > 0) a.hitFlash--;
  if (a.shake > 0) a.shake *= 0.85;
  if (a.inv > 0) a.inv--;
  const hx = W * 0.76 + Math.sin(A.t * 0.02) * W * 0.05, hy = Math.max(h * 0.5, Math.min(deck - h * 0.45, dragon.y - 20 + Math.sin(A.t * 0.03) * 30));
  const go = (tx, ty, k) => { a.x += (tx - a.x) * k; a.y += (ty - a.y) * k; };
  a.ghosts = a.ghosts.filter(g => ++g.t < 14);
  if (a.state === 'leave') {              // away up into the sky, and gone
    a.y -= 2 + a.t * 0.18; a.x += (width * 0.7 - a.x) * 0.03;
    if (a.y < -h) A.angel = null;
    return;
  }
  if (a.state === 'rise') {               // up out of the clouds below, alongside the floor
    go(hx, hy, 0.035);
    if (a.t > 110) { ascAngelSet(a, 'hover'); ascSay('angel2', 260); }
  } else if (a.state === 'hover' || a.state === 'recover') {
    go(hx, hy, 0.05); a.sword += (-Math.PI / 2 - a.sword) * 0.1;
    if (a.t > (a.state === 'recover' ? 80 : 50)) ascAngelSet(a, a.n++ % 2 ? 'rushWind' : 'approach');
  } else if (a.state === 'approach') {   // in close, above him
    const tx = dragon.x + 74, ty = Math.max(h * 0.45, dragon.y - 46);
    go(tx, ty, 0.09);
    if (Math.hypot(a.x - tx, a.y - ty) < 18 || a.t > 120) { ascAngelSet(a, 'windup'); sound.stoneGrind(); }
  } else if (a.state === 'windup') {     // sword raised, a glint at the tip: the warning
    go(dragon.x + 74, Math.max(h * 0.45, dragon.y - 46), 0.03);
    a.sword += (-Math.PI * 0.62 - a.sword) * 0.2;
    if (a.t >= NAVE_WINDUP) { ascAngelSet(a, 'swing'); a.prevSword = a.sword; sound.swordSwing(); }
  } else if (a.state === 'swing') {
    a.prevSword = a.sword; a.sword = -Math.PI * 0.62 + (Math.PI * 0.62 + 1.0) * Math.min(1, a.t / NAVE_SWING);
    const P = naveSwordPts(a);
    if (ascSegDist(dragon.x, dragon.y, P.hand.x, P.hand.y, P.tip.x, P.tip.y) < 16 && !A.mon) ascHit(a.x);
    if (a.t >= NAVE_SWING + 8) ascAngelSet(a, 'recover');
  } else if (a.state === 'rushWind') {   // it draws back, points the sword at him, and the line of its charge shows
    if (a.t < 44) { a.aimX = dragon.x; a.aimY = dragon.y; }
    go(W * 0.86, Math.max(h * 0.4, Math.min(deck - h * 0.4, a.aimY - 10)), 0.06);
    const th = Math.atan2(a.aimY - a.y, a.aimX - a.x);
    a.sword = Math.PI - th;
    if (a.t === 8) sound.angelCry();
    if (a.t >= 64) { ascAngelSet(a, 'rush'); a.vx = Math.cos(th) * 13; a.vy = Math.sin(th) * 13; sound.swordRing(); }
  } else if (a.state === 'rush') {
    a.x += a.vx; a.y += a.vy;
    if (a.t % 2 === 0) a.ghosts.push({ x: a.x, y: a.y, t: 0, sword: a.sword });
    if (a.x < -h || a.y < -h || a.y > height + h) { a.x = W * 0.8; a.y = height + 120; ascAngelSet(a, 'rise'); a.t = 60; }   // nothing to break on: it wheels round and comes up again
  } else if (a.state === 'reel') {       // knocked back, cracking
    a.x += a.vx; a.y += a.vy; a.vx *= 0.9; a.vy *= 0.9;
    if (a.t > 40) ascAngelSet(a, 'recover');
  }
  // the mirror against marble; marble against him
  // its body: a box round the robe and the chest, measured from the mirror while it is up
  const M = wizMirrorPos(), inBody = (x, y, px, py) => Math.abs(x - a.x) < 26 + px && y > a.y - h * 0.42 - py && y < a.y + h * 0.42 + py;
  if (A.mon && a.state !== 'rise' && a.inv <= 0 && inBody(M.x, M.y, WIZ_SHIELD_R * 0.6, 10)) ascRamAngel(A, a);
  else if (a.state !== 'rise' && inBody(dragon.x, dragon.y, 14, 4)) {
    if (A.mon && a.inv <= 0) ascRamAngel(A, a);
    else if (!A.mon && a.state !== 'reel' && ascHit(a.x)) { if (a.state === 'rush') { a.vx *= 0.6; } }
  }
}
function ascSegDist(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / l));
  return Math.hypot(px - x0 - dx * u, py - y0 - dy * u);
}
function ascRamAngel(A, a) {
  a.rams--; a.hp = NAVE_ANGEL_HP * Math.max(0.15, a.rams / ASC_ANGEL_HP); a.inv = 40; a.hitFlash = 12; a.shake = 8;
  ret.shake = Math.max(ret.shake, 8); invulnerableTimer = Math.max(invulnerableTimer, 30);
  sound.glassShatter(); sound.knightHit();
  dragon.vx -= 4;
  for (let i = 0; i < 10; i++) A.shards.push({ x: a.x + (Math.random() - 0.5) * 40, y: a.y + (Math.random() - 0.5) * 60, vx: 2 + Math.random() * 5, vy: -Math.random() * 5, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, r: 3 + Math.random() * 6 });
  if (a.rams <= 0) {
    const p = addScore(ASC_PTS.angel);
    retText(a.x - 40, a.y - 60, 'SHATTERED +' + p.totalPts, '#f6f2e8');
    sound.angelShatter(); ret.shake = 14;
    for (let i = 0; i < 34; i++) A.shards.push({ x: a.x + (Math.random() - 0.5) * 70, y: a.y + (Math.random() - 0.5) * 120, vx: (Math.random() - 0.3) * 9, vy: -Math.random() * 7, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, r: 4 + Math.random() * 10 });
    A.angel = null; A.angelDone = true; awCount('angels');
    ascSay('angelDead');
    return;
  }
  const p = addScore(ASC_PTS.ram);
  retText(a.x - 30, a.y - 60, 'CRACK +' + p.totalPts, '#e6d4ff');
  ascAngelSet(a, 'reel'); a.vx = 9; a.vy = (a.y - dragon.y) * 0.05;
  ascSay('angelHit');
}

// ---- the broken window: the Angel's threads bind the cathedral's stained glass into a creature ----
// It holds a slow ring of shards off to the right, then closes round him (a ring with one gap, ASC_GLASS_WARN frames,
// following him until ASC_GLASS_LOCK) and collapses to its heart (ASC_GLASS_SHUT). Nothing stops that: he has to fly out
// through the gap, or smash a way out: a shard touched by the raised mirror breaks off (ascBreakShard()), and the ring
// shrinks with every one lost. The last shard ends it; the climb waits until then.
function ascNewGlass(A) {
  const W = width, gY = retFloorY();
  A.glass = { st: 'form', t: 0, cx: W * 0.7, cy: gY * 0.42, R: 0, rot: 0, gap: 0, gapW: 0, n: 0, glow: 0, shards: [] };
  for (let i = 0; i < ASC_GLASS_N; i++) {
    const r = 18 + Math.random() * 10, k = 3 + Math.floor(Math.random() * 3), pts = [];
    for (let j = 0; j < k; j++) { const q = j / k * Math.PI * 2 + (Math.random() - 0.5) * 0.9; pts.push([Math.cos(q) * r * (0.6 + Math.random() * 0.5), Math.sin(q) * r * (0.6 + Math.random() * 0.5)]); }
    A.glass.shards.push({ x: Math.random() * W, y: height + 40 + Math.random() * 200, r: r, pts: pts, col: ASC_GLASS_COLS[i % ASC_GLASS_COLS.length], rot: Math.random() * 6, spin: (Math.random() - 0.5) * 0.04, hx: (Math.random() - 0.5) * 60, dead: false });
  }
  A.titleCard = ['THE BROKEN WINDOW', 'Break the glass with the mirror']; ret.title = 220;
  retCheckpoint = { phase: 'ascent', lift: 2, saved: A.saved, riders: A.riders.map(r => ({ kind: r.kind, seed: r.seed })), glass: true };
  lives = maxLives; updateHeartsDisplay(); ret.cpFlash = 150;
  sound.glassShatter(); sound.angelCry(); ascToll(0.5, 0.7);
  ascSay('glass1', 260);
}
function ascGlassR0(G) { return Math.min(width * 0.36, 60 + G.n * 7); }           // its ring at rest: smaller as it loses glass
function ascGlassRs(G) { return Math.min(width * 0.44, retFloorY() * 0.32, 80 + G.n * 6); }   // round him
function ascGlassSet(G, st) { G.st = st; G.t = 0; }
function ascUpdateGlass(A, deck) {
  const G = A.glass, W = width, gY = retFloorY();
  G.t++; G.n = G.shards.filter(s => !s.dead).length;
  if (G.smash && ++G.smash.t > 50) G.smash = null;
  const live = G.shards.filter(s => !s.dead);
  let follow = 0.12;
  if (G.st === 'form') {
    G.R += (ascGlassR0(G) - G.R) * 0.03; G.rot += 0.01; follow = 0.035;
    if (G.t >= ASC_GLASS_FORM) { ascGlassSet(G, 'drift'); ascSay('glass2', 240); }
  } else if (G.st === 'drift') {
    G.cx += (W * 0.72 + Math.sin(A.t * 0.015) * W * 0.04 - G.cx) * 0.04; G.cy += (Math.max(gY * 0.25, Math.min(gY * 0.6, dragon.y)) - G.cy) * 0.02;
    G.R += (ascGlassR0(G) - G.R) * 0.06; G.rot += 0.012; G.glow *= 0.92;
    const next = ASC_GLASS_CYCLE[(G.cyc || 0) % ASC_GLASS_CYCLE.length];
    if (G.t >= ASC_GLASS_DRIFT - Math.min(50, (ASC_GLASS_N - G.n) * 3) && next === 'image' && G.n >= 2) {
      G.cyc = (G.cyc || 0) + 1; ascGlassSet(G, 'gather');
      const w = ascGlassWin(G, true); G.wx = W * 0.74; G.wy = Math.max(gY * 0.3 + w.h * 0.1, Math.min(gY * 0.62, dragon.y));
      sound.magicShimmer(0.6, 0.3); ascToll(0.4, 1.2);
    } else if (G.t >= ASC_GLASS_DRIFT - Math.min(50, (ASC_GLASS_N - G.n) * 3) && next === 'lance') {
      G.cyc = (G.cyc || 0) + 1; ascGlassSet(G, 'lance');
      const pick = live.slice().sort((a, b) => a.x - b.x).slice(0, G.n > 8 ? 3 : 2);   // the ones nearest him
      G.lances = pick.map((s, i) => { s.lance = { t0: i * ASC_LANCE_GAP, ax: dragon.x, ay: dragon.y, vx: 0, vy: 0, fly: false }; return s; });
      sound.swordRing(); ascSay('glassLance', 200);
    } else if (G.t >= ASC_GLASS_DRIFT - Math.min(50, (ASC_GLASS_N - G.n) * 3)) {
      G.cyc = (G.cyc || 0) + 1;
      ascGlassSet(G, 'surround');
      // the gap opens above or below him (never straight ahead: a boost does not carry him out of the ring)
      const hi = dragon.y < gY * 0.38, lo = dragon.y > gY * 0.55;
      const opts = lo ? [-Math.PI / 2, -Math.PI * 0.4, -Math.PI * 0.6] : hi ? [Math.PI / 2, Math.PI * 0.4, Math.PI * 0.6] : [-Math.PI / 2, Math.PI / 2, -Math.PI * 0.4, Math.PI * 0.4];
      G.gap = opts[Math.floor(Math.random() * opts.length)]; G.gapW = 1.25;
      sound.stoneGrind(); ascSay('glassShut', 200);
    }
  } else if (G.st === 'surround') {    // round him, closing in his wake; he must leave by the gap
    if (G.t < ASC_GLASS_LOCK) { G.cx += (dragon.x + 24 - G.cx) * 0.1; G.cy += (dragon.y - G.cy) * 0.1; }
    G.R += (ascGlassRs(G) - G.R) * 0.12; G.glow = Math.min(1, G.t / ASC_GLASS_WARN);
    if (G.t === ASC_GLASS_LOCK) { sound.swordRing(); ret.shake = Math.max(ret.shake, 4); }
    if (G.t >= ASC_GLASS_WARN) { ascGlassSet(G, 'shut'); G.R0 = G.R; sound.angelCry(); }
  } else if (G.st === 'shut') {        // and in on itself, all at once
    const u = Math.min(1, G.t / ASC_GLASS_SHUT); G.R = G.R0 * (1 - u * u); follow = 0.6; G.glow = 1;
    if (G.t >= ASC_GLASS_SHUT) { ascGlassSet(G, 'back'); ret.shake = Math.max(ret.shake, 10); sound.collapseBoom(); sound.glassShatter(); }
  } else if (G.st === 'lance') {       // a few shards light up, aim along a dashed line, lock, and fly along it
    let busy = false;
    G.lances.forEach(s => {
      const L = s.lance; if (!L) return;
      const lt = G.t - L.t0; busy = true;
      if (s.dead) { s.lance = null; return; }
      if (lt < ASC_LANCE_LOCK) { L.ax += (dragon.x - L.ax) * 0.25; L.ay += (dragon.y - L.ay) * 0.25; }
      if (lt === ASC_LANCE_LOCK) sound.swordRing();
      if (lt === ASC_LANCE_WARN) { const d = Math.hypot(L.ax - s.x, L.ay - s.y) || 1; L.vx = (L.ax - s.x) / d * 8.5; L.vy = (L.ay - s.y) / d * 8.5; L.fly = true; sound.swordSwing(); }
      if (L.fly) { s.x += L.vx; s.y += L.vy; s.rot += 0.3; }
      if (lt >= ASC_LANCE_WARN + ASC_LANCE_FLY) s.lance = null;   // back into the ring
    });
    G.rot += 0.01; G.R += (ascGlassR0(G) - G.R) * 0.06;
    if (!busy) { G.lances = null; ascGlassSet(G, 'drift'); }
  } else if (G.st === 'gather' || G.st === 'image') {   // her picture: the shards come together, and it drifts at him
    const w = ascGlassWin(G);
    G.wy += (Math.max(gY * 0.22 + w.h * 0.5, Math.min(gY - 40 - w.h * 0.5, dragon.y)) - G.wy) * 0.012;
    if (G.st === 'gather') { follow = 0.14; if (G.t >= ASC_GLASS_GATHER) { ascGlassSet(G, 'image'); ascSay('glassImg', 240); sound.angelCry(); } }
    else {
      follow = 0.5; G.wx -= 1.4 * Math.max(0.8, W / 390);
      const boosting = isHoldingAction && holdTimer >= 3 || A.mon;
      const over = Math.abs(dragon.x - G.wx) < w.w / 2 + 18 && Math.abs(dragon.y - G.wy) < w.h / 2 + 10;
      if (over && boosting) { ascSmashImage(A, G, w); return; }
      if (G.wx + w.w / 2 < dragon.x - 40 || G.t > ASC_GLASS_IMG) { G.cx = G.wx; G.cy = G.wy; ascGlassSet(G, 'back'); sound.glassShatter(); }   // it passes him by and falls apart again
    }
    G.cx += (G.wx - G.cx) * 0.2; G.cy += (G.wy - G.cy) * 0.2;
  } else if (G.st === 'back') {        // it bursts open and draws back off to the right
    G.R += (ascGlassR0(G) - G.R) * 0.1; G.cx += (W * 0.72 - G.cx) * 0.05; G.cy += (gY * 0.42 - G.cy) * 0.03; G.glow *= 0.9; G.rot += 0.03;
    if (G.t >= ASC_GLASS_BACK) ascGlassSet(G, 'drift');
  }
  // the shards take their places round the ring (with a gap while it closes round him)
  const ring = live.filter(s => !(s.lance && G.t >= s.lance.t0 && G.st === 'lance'));
  const n = ring.length, gapped = G.st === 'surround' || G.st === 'shut', span = gapped ? Math.PI * 2 - G.gapW : Math.PI * 2;
  const pic = G.st === 'gather' || G.st === 'image', win = pic ? ascGlassWin(G) : null;
  ring.forEach((s, i) => {
    if (pic) {                         // its cell in the picture
      const cols = 3, rows = Math.ceil(n / cols), c = i % cols, r = Math.floor(i / cols);
      const tx = G.wx - win.w / 2 + (c + 0.5) * win.w / cols, ty = G.wy - win.h / 2 + (r + 0.5) * win.h / rows;
      s.x += (tx - s.x) * follow; s.y += (ty - s.y) * follow; s.rot += (Math.round(s.rot / 6.283) * 6.283 - s.rot) * 0.1; s.set = false;
      return;
    }
    const th = gapped ? G.gap + G.gapW / 2 + span * (i + 0.5) / n : G.rot + i * span / n;
    const wob = G.st === 'form' ? 0 : Math.sin(A.t * 0.05 + i) * 4;
    const tx = G.cx + Math.cos(th) * (G.R + wob), ty = G.cy + Math.sin(th) * (G.R + wob);
    s.x += (tx - s.x) * follow; s.y += (ty - s.y) * follow; s.rot += s.spin * (G.st === 'shut' ? 6 : 1);
    s.set = Math.hypot(tx - s.x, ty - s.y) < 22;   // in its place in the ring: only then does it cut (not on its way round him)
  });
  // the falling shards he broke off
  G.shards.forEach(s => { if (s.dead) { s.vy += 0.3; s.x += s.vx; s.y += s.vy; s.rot += s.spin * 8; } });
  if (G.st === 'form') return;
  // the mirror breaks glass; glass cuts him
  // Breaking glass never hurts him: only its attacks do, and each is shown first (a lance's glow and line, the ring's red closing)
  const M = wizMirrorPos();
  live.forEach(s => {
    if (s.dead || pic) return;
    if (A.mon && Math.hypot(s.x - M.x, s.y - M.y) < WIZ_SHIELD_R + s.r * 0.6) {   // the mirror breaks one, and is spent
      ascBreakShard(A, G, s); A.mon = false; A.spent = true; A.mcool = WIZ_SHIELD_COOL; invulnerableTimer = Math.max(invulnerableTimer, 30); return;
    }
    if (A.mon) return;
    const hit = Math.hypot(s.x - dragon.x, s.y - dragon.y) < s.r * 0.6 + 8;
    if (hit && (s.lance && s.lance.fly || G.st === 'shut')) ascHit(s.x);
  });
  if (!G.shards.some(s => !s.dead)) ascGlassDies(A, G);
}
// the picture of her the shards make, a lancet window; smaller as glass is lost
function ascGlassWin(G, full) {
  const n = full ? ASC_GLASS_N : Math.max(2, G.n), h = Math.min(retFloorY() * 0.46, 230) * (0.7 + 0.3 * Math.sqrt(n / ASC_GLASS_N));
  return { w: h * 0.56, h: h };
}
function ascSmashImage(A, G, w) {        // a boost through her picture breaks several shards at once; the second one is the trap (stained.js)
  A.crashes = (A.crashes || 0) + 1;
  if (A.crashes === 2) { ascScene('suck'); return; }
  const live = G.shards.filter(s => !s.dead).sort((a, b) => Math.hypot(a.x - dragon.x, a.y - dragon.y) - Math.hypot(b.x - dragon.x, b.y - dragon.y));
  live.slice(0, ASC_GLASS_SMASH).forEach(s => ascBreakShard(A, G, s, true));
  const p = addScore(ASC_PTS.image); retText(G.wx - 40, G.wy - w.h / 2 - 16, 'SHATTERED +' + p.totalPts, '#ffe08a');
  for (let i = 0; i < 40; i++) particles.push({ x: G.wx + (Math.random() - 0.5) * w.w, y: G.wy + (Math.random() - 0.5) * w.h, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.7) * 8, size: 2 + Math.random() * 4, life: 34, color: 'rgba(' + ASC_GLASS_COLS[i % ASC_GLASS_COLS.length] + ',0.9)' });
  G.smash = { x: G.wx, y: G.wy, w: w.w, h: w.h, t: 0 };
  sound.angelShatter(); sound.angelCry(); ret.shake = Math.max(ret.shake, 9); A.flash = 0.4;
  A.spent = true; A.mon = false; A.mcool = WIZ_SHIELD_COOL; invulnerableTimer = Math.max(invulnerableTimer, 50);
  G.cx = G.wx; G.cy = G.wy; ascGlassSet(G, 'back');
  if (!G.shards.some(s => !s.dead)) ascGlassDies(A, G); else { khaleesiBannerTimer = 0; ascSay('glassPull', 380); }
}
function ascBreakShard(A, G, s, quiet) {
  s.dead = true; s.vx = (s.x - dragon.x) * 0.05 + 2; s.vy = -3 - Math.random() * 2;
  s.lance = null; awCount('glass');
  if (!quiet) sound.glassShatter();
  const p = addScore(ASC_PTS.shard); if (!quiet) retText(s.x - 12, s.y - 20, '+' + p.totalPts, '#e6d4ff');
  for (let i = 0; i < 12; i++) particles.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.5) * 7, size: 2 + Math.random() * 3, life: 26, color: 'rgba(' + s.col + ',0.9)' });
  if (!quiet) ascSay('glassRam');
}
function ascGlassDies(A, G) {
  const p = addScore(ASC_PTS.glass);
  retText(width / 2 - 70, height * 0.36, 'THE WINDOW BREAKS +' + p.totalPts, '#ffe08a');
  sound.angelShatter(); ascToll(0.9, 0.9); ret.shake = 14; A.flash = 0.8;
  A.glassFade = { cx: G.cx, cy: G.cy, t: 0 };
  A.glass = null; A.glassDone = true; A.titleCard = null;
  A.next = A.dist + 200;
  ascSay('glassDead', 220);
}

// where a slanting thread is at x
function ascSlantY(o, x) { return o.y + o.drop * x / width; }
function ascMoveObs(o, A, deck) {
  o.t++;
  if (o.cut > 0) { o.cut += 0.05; if (o.cut >= 1 && o.k !== 'bell') o.dead = true; }
  if (o.k === 'needle') {
    if (o.t < 38) o.ny += (Math.min(deck - 16, dragon.y) - o.ny) * 0.16;
    if (o.t === 58) sound.swordSwing();
    if (o.t > 58) { o.x -= 16; if (Math.abs(o.ny - dragon.y) < 15 && o.x - 10 < dragon.x && o.x + 100 > dragon.x) ascHit(width); }
    if (o.x < -width * 0.9) o.dead = true;
    return;
  }
  if (o.k === 'tear') {
    if (o.warn > 0) { o.warn--; return; }
    o.y += A.v + 3.2;
    if (Math.hypot(o.x - dragon.x, o.y - dragon.y) < 22) { ascHit(o.x); o.dead = true; }
    if (o.y > deck) o.dead = true;
    if (o.dead) for (let i = 0; i < 10; i++) particles.push({ x: o.x, y: o.y, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 4, size: 2 + Math.random() * 2, life: 18, color: '#cfe4ff' });
    return;
  }
  o.y += A.v;
  if (o.k === 'slant') {
    const s = Math.hypot(1, o.drop / width);
    if (!o.cut && Math.abs(ascSlantY(o, dragon.x) - dragon.y) / s < 13) ascHit(dragon.x + 1);
  } else if (o.k === 'slab') {
    if (dragon.x < o.w + 6 && Math.abs(dragon.y - o.y) < 22) ascHit(0);
  } else if (o.k === 'bell') {
    if (o.cut) { o.vy = (o.vy || 0) + 0.4; o.by += o.vy + A.v; if (o.by > height + 40) o.dead = true; return; }
    const a = Math.sin(o.t * 0.035 + o.ph) * 0.95;
    o.bx = width * 0.46 + Math.sin(a) * o.len * 1.1; o.by = o.y + Math.cos(a) * o.len;
    if (Math.hypot(o.bx - dragon.x, o.by - dragon.y) < 34 && ascHit(o.bx)) ascToll(0.4, 1.6);
  } else if (o.k === 'heart') {
    if (Math.hypot(o.x - dragon.x, o.y - dragon.y) < 34) { o.dead = true; retHeart(o.x, o.y); }
  }
}
function ascSnap(o, x, y) {
  o.cut = 0.05; o.cx = x; o.cy = y;
  sound.vineSnap();
  for (let i = 0; i < 12; i++) particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 5, size: 2 + Math.random() * 2, life: 22, color: i % 2 ? '#e6f2ff' : '#ffb45e' });
}
function ascFlames(A) {
  flames.forEach(f => {
    if (f.life <= 0) return;
    const a = A.angel;
    if (a && a.state !== 'rise' && Math.abs(f.x - a.x) < 26 && Math.abs(f.y - a.y) < 64) {   // fire only blackens marble
      f.life = 0; a.burn = Math.min(0.5, a.burn + 0.02);
      if (Math.random() < 0.4) particles.push({ x: f.x, y: f.y, vx: 1 + Math.random() * 2, vy: (Math.random() - 0.5) * 3, size: 2, life: 12, color: '#ffd08a' });
      if (a.burn > 0.2) ascSay('angel2');
      return;
    }
    for (const o of A.obs) {
      if (o.cut || o.dead) continue;
      if (o.k === 'slant' && Math.abs(f.y - ascSlantY(o, f.x)) < 15) {
        f.life = 0;
        if (--o.hp <= 0) { ascSnap(o, f.x, f.y); const p = addScore(ASC_PTS.cut); retText(f.x - 10, f.y - 16, 'SNAP +' + p.totalPts, '#e6f2ff'); }
        return;
      }
      if (o.k === 'slab' && f.x < o.w && Math.abs(f.y - o.y) < 17) { f.life = 0; return; }
      if (o.k === 'bell') {
        // the thread, from its top down to the bell
        const k = (f.y - o.y) / (o.by - o.y), tx = width * 0.46 + (o.bx - width * 0.46) * k;
        if (k > 0 && k < 0.85 && Math.abs(f.x - tx) < 14) { f.life = 0; if (--o.hp <= 0) { ascSnap(o, f.x, f.y); ascToll(0.5, 1.4); const p = addScore(ASC_PTS.bell); retText(f.x - 10, f.y - 16, '+' + p.totalPts, '#ffe08a'); } return; }
        if (Math.hypot(f.x - o.bx, f.y - o.by) < 26) { f.life = 0; if (Math.random() < 0.2) ascToll(0.12, 2); return; }
      }
      if (o.k === 'tear' && !(o.warn > 0) && Math.hypot(f.x - o.x, f.y - o.y) < 20) {
        f.life = 0; o.dead = true; addScore(ASC_PTS.tear);
        for (let i = 0; i < 10; i++) particles.push({ x: o.x, y: o.y, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random() * 2, size: 3 + Math.random() * 4, life: 24, color: 'rgba(225,235,245,0.7)' });
        return;
      }
      if (o.k === 'cocoon' && Math.abs(f.x - o.x) < 24 && f.y > o.y - 60 && f.y < o.y + 34) { f.life = 0; if (--o.hp <= 0) ascFree(o); return; }
    }
  });
}
function ascFree(o) {
  const A = ret.asc, p = addScore(ASC_PTS.free);
  o.dead = true; awCount('free'); A.saved++; A.pulse = 24;
  const r = ascRider(o.kind, o.seed, A.riders.length);
  r.st = 'jump'; r.t = 0; r.jx = o.x; r.jy = o.y + 20;
  A.riders.push(r);
  if (A.riders.length > 24) A.riders.shift();
  sound.score(); sound.vineSnap();
  retText(o.x - 30, o.y - 34, 'FREE! +' + p.totalPts, '#ffe08a');
  for (let i = 0; i < 22; i++) particles.push({ x: o.x + (Math.random() - 0.5) * 24, y: o.y + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 4, size: 2 + Math.random() * 4, life: 34, color: i % 3 ? '#eef4ff' : '#ffb45e' });
  ascSay('first');
  if (A.saved % 3 === 0) A.obs.push({ k: 'heart', x: o.x, y: o.y, t: 0, hp: 1, cut: 0, gift: true });
}
function ascMoveRider(r, deck) {
  r.t++;
  const ty = deck + 6 + r.row * 5;
  if (r.st === 'jump') {
    const k = Math.min(1, r.t / 46), x1 = r.x1 === undefined ? (r.x1 = r.x) : r.x1;
    r.dx = r.jx + (x1 - r.jx) * k; r.y = r.jy + (ty - r.jy) * k * k - Math.sin(k * Math.PI) * 26;
    if (k >= 1) { r.st = 'deck'; r.joy = 110; }
  } else { r.dx = r.x; r.y = ty; if (r.joy > 0) r.joy--; }
}

// ---- the scenes ----
function ascSteps(kind) {
  const L = ASC_LINES;
  if (kind === 'start') return [{ act: 'fly', frames: 120, noSkip: true }, { act: 'gust', frames: 110, noSkip: true }, { say: 'SARAI', text: L.s1 }, { say: 'CYN', text: L.s2 }, { say: 'SARAI', text: L.s3 }, { say: 'SARAI', text: L.s4 }, { say: 'CYN', text: L.s5 }, { act: 'moor', frames: 2, noSkip: true }];
  if (kind === 'suck') return [{ act: 'suck', frames: 140, noSkip: true }];   // into the glass (stained.js)
  if (kind === 'out') return (ret.asc.newHeart ? [{ act: 'heart', frames: 220 }] : [{ act: 'free', frames: 60 }]).concat([{ say: 'SARAI', text: GW_LINES.o1 }, { say: 'CYN', text: GW_LINES.o2 }, { say: 'SARAI', text: GW_LINES.o3 }, { act: 'on', frames: 2, noSkip: true }]);
  return [{ act: 'arrive', frames: 190, noSkip: true }].concat(ret.asc.saved ? [{ say: 'SARAI', text: L.t1 }] : [], [
    { say: 'SARAI', text: L.t2 }, { say: 'CLEM', text: L.t3 }, { say: 'SARAI', text: L.t4 }, { say: 'CLEM', text: L.t5 }, { act: 'open', frames: 190, noSkip: true },
    { say: 'WEEP', text: L.t6 }, { say: 'CYN', text: L.t7 }, { act: 'angel', frames: 2, noSkip: true }]);   // the last fight (angel.js)
}
function ascScene(kind) {
  state = 'RETURN';
  isHoldingAction = false; holdTimer = 0; flames = []; invulnerableTimer = 0; khaleesiBannerTimer = 0;
  ret.title = 0; ret.asc.mon = false; ret.asc.mk = 0;
  ret.scene = { kind: kind, steps: ascSteps(kind), i: 0, t: 0, typed: 0, clock: 0, buttons: null, fade: kind === 'start' ? 1 : 0 };
  if (kind === 'suck') { sound.angelCry(); sound.teleportWhoosh(); sound.magicShimmer(2.4, 0.4); ascToll(0.8, 0.6); }
  if (kind === 'out') sound.powerup();
}
function ascEnter(s) {
  if (s.act === 'gust') { sound.whoosh(); sound.teleportWhoosh(); }
  else if (s.act === 'open') { sound.angelCry(); ascToll(0.8, 0.5); }
  else if (s.act === 'moor') { ret.scene = null; state = 'PLAYING'; ascMoor(0); }
  else if (s.act === 'on') { ret.scene = null; state = 'PLAYING'; invulnerableTimer = 60; }
  else if (s.act === 'finish') retFinish('ascent');
  else if (s.act === 'angel') startAngel(1);
}
function updateAscScene(S, s) {
  const A = ret.asc, gY = retFloorY(), deck = ascDeckY();
  A.t++;
  if (A.flash > 0) A.flash *= 0.9;
  if (s.act === 'suck') {                // round and round into the heart of the picture
    const G = A.glass, k = S.t / s.frames; dragon.x += (G.wx - dragon.x) * 0.06; dragon.y += (G.wy - dragon.y) * 0.06;
    ret.shake = Math.max(ret.shake, 4 + k * 6); if (S.t === 70) sound.whoosh();
    if (S.t >= s.frames - 1) startGlassWorld(true);
    return;
  }
  if (S.kind === 'out') A.alt += 1.5;
  dragon.velocity = 0; if (S.clock % 28 === 0) dragon.wingState = 1;
  let gx = dragon.baseX + 20, gy = gY * 0.5 + Math.sin(S.clock * 0.05) * 7;
  if (S.kind === 'start') {
    if (s.act === 'fly') { A.alt += 4; gy = gY * 0.42; if (S.t % 14 === 0) { dragon.wingState = 1; sound.flap(); } }
    else if (s.act === 'gust') {          // blown back down, onto something hard
      const k = S.t / s.frames; A.alt -= 9 * (1 - k); A.gust = 1 - k;
      A.deckK = forEase((S.t - 20) / 60); gy = deck - 14;
      if (S.t === 72) { ret.shake = 10; sound.bonk(); ascToll(0.3, 1.3); }
    } else { A.gust = 0; A.deckK = 1; gy = deck - 14; }
  } else {
    if (s.act === 'arrive') { A.v = 1.6 * (1 - S.t / s.frames); A.alt += A.v; A.top = forEase(S.t / 150); }
    if (s.act === 'open') { A.open = forEase((S.t - 20) / 110); if (S.t === 40) ret.shake = 9; }
    gx = width * 0.2; gy = gY * 0.6 + Math.sin(S.clock * 0.05) * 7;
  }
  dragon.x += (gx - dragon.x) * 0.06; dragon.y += (gy - dragon.y) * (s.act === 'gust' ? 0.14 : 0.07);
  A.riders.forEach(r => ascMoveRider(r, deck));
}

// debug: Shift+C the opening, Shift+V the second lift, Shift+Z the third, Shift+I the top
function ascDebugKey(code) {
  resetGame();
  if (code === 'KeyC') { startAscent(true); return; }
  startAscent(false);
  for (let i = 0; i < 5; i++) ret.asc.riders.push(ascRider(['man', 'woman', 'child', 'elder', 'woman'][i], i * 7 + 2, i));
  ret.asc.saved = 5;
  ascMoor(code === 'KeyV' ? 1 : 2);   // (Shift+U: the third lift, just before the broken window)
  if (code === 'KeyI') { ret.asc.dist = 1; ascScene('top'); }
  if (code === 'KeyU') { const A = ret.asc; A.phase = 'ride'; A.dist = ASC_GLASS_AT - 20; A.v = ASC_LIFTS[2].v; A.angelDone = true; A.next = 1e9; ret.title = 0; }   // debug: just before the broken window
}
