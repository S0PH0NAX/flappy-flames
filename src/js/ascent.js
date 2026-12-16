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

RET_CODES.ascent = 26;                  // save-code level character "Q"
const ASC_LIFTS = [
  { v: 3.3, len: 5900, gap: 290, title: ['THE HANGING CATHEDRAL', 'Burn the rope that holds the bell'],
    seq: ['slant', 'cocoon', 'slant', 'slab', 'cocoon', 'slant', 'cocoon', 'slab', 'heart', 'slant', 'cocoon'] },
  { v: 3.7, len: 6700, gap: 262, title: ['THE WEAVING', 'She weeps as she pulls'],
    seq: ['bell', 'cocoon', 'slant', 'tear', 'slab', 'cocoon', 'bell', 'tear', 'slant', 'cocoon', 'heart', 'slab'] },
  { v: 4.1, len: 7700, gap: 246, title: ['ABOVE THE CLOUDS', 'She has seen you'],
    seq: ['needle', 'cocoon', 'slant', 'tear', 'needle', 'slab', 'cocoon', 'bell', 'needle', 'slant', 'heart', 'cocoon', 'tear'] }
];
const ASC_ROPE_HP = 14;                 // flames to burn through the rope of a mooring bell
const ASC_PTS = { free: 100, cut: 30, bell: 60, tear: 10, lift: 500 };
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
    asc: { lift: 0, phase: 'moor', v: 0, dist: 0, alt: 0, next: 0, n: 0, obs: [], riders: [], saved: cp ? cp.saved : 0, rope: ASC_ROPE_HP, bellY: 0, bellV: 0, deckK: 1, flash: 0, top: 0, t: 0, pulse: 0 } };
  const A = ret.asc;
  if (cp) cp.riders.forEach((r, i) => A.riders.push(ascRider(r.kind, r.seed, i)));
  if (intro) { A.deckK = 0; ascScene('start'); return; }
  ascMoor(cp ? cp.lift : 0);
  state = 'PLAYING';
}
function ascMoor(lift) {
  const A = ret.asc;
  A.lift = lift; A.phase = 'moor'; A.v = 0; A.dist = 0; A.n = 0; A.obs = []; A.rope = ASC_ROPE_HP; A.bellY = 0; A.bellV = 0; A.t = 0;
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
  if (dragon.y > deck - half) { dragon.y = deck - half; if (dragon.velocity > 0) dragon.velocity = 0; }   // the floor is safe to stand on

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
    A.dist += A.v; A.alt += A.v;
    if (A.bellV > 0) { A.bellV += 0.35; A.bellY += A.bellV; if (A.bellY > height + 80) A.bellV = 0; }
    if (A.dist >= A.next && rem > gY + 320) { ascSpawn(L.seq[A.n++ % L.seq.length]); A.next = A.dist + L.gap * (0.9 + Math.random() * 0.2); }
    if (A.dist >= L.len) {
      const p = addScore(ASC_PTS.lift);
      retText(width / 2 - 40, height * 0.36, '+' + p.totalPts);
      if (A.lift === ASC_LIFTS.length - 1) { A.obs = []; ascScene('top'); return; }
      ascMoor(A.lift + 1);
    }
  }
  if (A.lift === 0 && A.t % 420 === 300) A.flash = 1;
  if (A.lift === 0 && A.t % 420 === 330) sound.collapseBoom();   // the thunder after it
  A.obs.forEach(o => ascMoveObs(o, A, deck));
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
  o.dead = true; A.saved++; A.pulse = 24;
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
  return [{ act: 'arrive', frames: 190, noSkip: true }].concat(ret.asc.saved ? [{ say: 'SARAI', text: L.t1 }] : [], [
    { say: 'SARAI', text: L.t2 }, { say: 'CLEM', text: L.t3 }, { say: 'SARAI', text: L.t4 }, { say: 'CLEM', text: L.t5 }, { act: 'open', frames: 190, noSkip: true },
    { say: 'WEEP', text: L.t6 }, { say: 'CYN', text: L.t7 }, { act: 'card', frames: 320 }, { act: 'finish', frames: 2, noSkip: true }]);
}
function ascScene(kind) {
  state = 'RETURN';
  isHoldingAction = false; holdTimer = 0; flames = []; invulnerableTimer = 0; khaleesiBannerTimer = 0;
  ret.title = 0;
  ret.scene = { kind: kind, steps: ascSteps(kind), i: 0, t: 0, typed: 0, clock: 0, buttons: null, fade: kind === 'start' ? 1 : 0 };
}
function ascEnter(s) {
  if (s.act === 'gust') { sound.whoosh(); sound.teleportWhoosh(); }
  else if (s.act === 'open') { sound.angelCry(); ascToll(0.8, 0.5); }
  else if (s.act === 'moor') { ret.scene = null; state = 'PLAYING'; ascMoor(0); }
  else if (s.act === 'finish') retFinish('ascent');
}
function updateAscScene(S, s) {
  const A = ret.asc, gY = retFloorY(), deck = ascDeckY();
  A.t++;
  if (A.flash > 0) A.flash *= 0.9;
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
  ascMoor(code === 'KeyV' ? 1 : 2);
  if (code === 'KeyI') { ret.asc.dist = 1; ascScene('top'); }
}
