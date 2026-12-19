// angel.js — the last fight: Clement and the Angel that Weeps, at the top of the sky, after the climb (ascent.js).
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// Part of the return to the castle: ret.phase is 'angel', its state in ret.ang (G). The floor they rode up (ret.asc,
// its riders and sky) is still under them and safe to stand on. Play is state 'PLAYING', the scenes state 'RETURN'
// (angSteps(), lines ANG_LINES). He flies nose up as in the climb (ASC_TILT), so his fire goes up and to the right.
//   1 CLEMENT THE CHANGED: Clement hangs from the Angel's threads (G.threads, ANG_THREADS, each ANG_THREAD_HP) and is
//     swung about the right of the sky. Fire does not touch him; burning his threads does (the bar is what is left of
//     them). He throws iridescent spheres that drift after Cyndraxx (G.spells), which the mirror sends back (the boost
//     held, ascMirror()) to burn up a thread; lashes a tentacle out of his head along a line that tracks him and locks
//     (G.lash; ANG_LASH_HP flames sever it); and weeps tears down on him (the climb's tear, ret.asc.obs).
//   'fallen' scene: the last thread snaps and he drops onto the floor, a simple man again; the Angel comes down.
//   2 THE ANGEL THAT WEEPS: eyes open in her wings (G.eyes, ANG_EYES, a few at a time) and burning an open one hurts
//     her (ANG_EYE_DMG; ANG_EYE_BLIND of it shuts it for good). Her mask weeps light (bolts the mirror turns back onto
//     the mask), her porcelain hand comes down where a ring tracks him and locks (G.hand), needles and tears come down.
//     At ANG_DOOM_AT every eye opens and she weeps faster.
//   'end' scene: the mask breaks, she withdraws into the stars, the threads fall all over the kingdom, the floor drifts
//   down into the dawn with everyone on it, and retFinish('angel').
// Checkpoints: each part with hearts refilled, and part 2 at 50 (retCheckpoint { phase: 'angel', part, hp }).

RET_CODES.angel = 27;                    // save-code level character "R"
const ANG_THREADS = 4;
const ANG_THREAD_HP = 25;                // 4 threads, 100 in all: the bar in part 1
const ANG_FLAME = 0.6;                     // a breath on a thread (one hit every ANG_HIT_GAP frames: the flames of one breath count once)
const ANG_HIT_GAP = 10;
const ANG_REF = 7;                       // a sphere or bolt of light sent back by the mirror
const ANG_LASH_HP = 6;
const ANG_EYE_DMG = 0.7, ANG_EYE_BLIND = 10;   // per breath on an open eye, and how much shuts it
const ANG_DOOM_AT = 25;
const ANG_PTS = { thread: 300, sever: 60, reflect: 25, eye: 250, part: 1500, win: 5000 };
// where her eyes open in her wings and robe, as fractions of the screen across and of the sky down (kept where his fire
// can reach them on any phone; they ride her bob)
const ANG_EYES = [[0.53, 0.18], [0.58, 0.07], [0.88, 0.11], [0.95, 0.33], [0.52, 0.42], [0.62, 0.57], [0.93, 0.55], [0.80, 0.69], [0.54, 0.64], [0.70, 0.05]];
const ANG_TITLES = { 1: ['CLEMENT THE CHANGED', 'Burn the threads that hold him'], 2: ['THE ANGEL THAT WEEPS', 'Burn the eyes that open'] };
const ANG_LINES = {
  p1: 'Fire will not touch him. Burn the threads that hold him up!',
  sphere: 'His spell! Raise the mirror and send it back up his thread!',
  lash: 'A tentacle! Watch the line and get out of its way!',
  tears: 'He is weeping on us! Burn the tears or dodge them!',
  noFire: 'She shields him. Only the threads!',
  cut1: 'One thread gone! He is slipping!',
  cut3: 'One thread left! Cut him down!',
  p2: 'Her eyes! Burn them while they are open!',
  light: 'Her light! Raise the mirror and throw it back at her face!',
  hand: 'Her hand! Get out of the ring!',
  needle: 'A needle! Up or down, quickly!',
  shut: 'You burned that one shut! Find another!',
  half: 'She is weakening! Keep burning!',
  doom: 'She is opening every eye! Burn them all!',
  c1: 'It is quiet. Why is it so quiet?',
  c2: 'You are free of her, Clement.',
  c3: 'I was a simple man. I rang the bells and swept the nave. She told me I could be more than that.',
  c4: 'I only ever wanted somebody to listen to me.',
  c5: 'My robe is torn. No matter. I will wear the sky instead.',
  c6: 'She is coming down herself! Look at her wings, Cyndraxx, they are full of eyes!',
  c7: 'Eyes can burn. And whatever light she weeps at us, the mirror can send back.',
  e1: 'You cut, and cut. And still you do not know what it is you have cut.',
  e2: 'There are other worlds than this one. Other robes. I will weep there instead.',
  e3: 'She is gone. The threads are falling. All of them, everywhere.',
  e4: 'The bells. I can hear the bells again, far down there.',
  e5: 'Come down with us, Clement.',
  e6: 'Take me down, then. I should like to sweep the nave again, if there is any of it left.',
  e7: 'Look, Cyndraxx. The sun.',
  e8: 'We did it, Sarai. Together, the way it was always meant to be.'
};
const ANG_CARD = ['THE ANGEL THAT WEEPS IS GONE', 'Dawn comes up over a free kingdom.'];

function angOn() { return !!ret && ret.phase === 'angel'; }
function angProgress() { const G = ret.ang; return (G.part - Math.max(0, G.hp) / 100) / 2; }
function angSay(key, dur) { if (!ret.said[key]) { ret.said[key] = true; showKhaleesiBanner(ANG_LINES[key], dur || 220); } }
function angU() { return Math.min(width / 390, retFloorY() / 620) * 1.05; }
// where the Angel is: in part 1 behind Clement (as at the top of the climb), in part 2 come down closer and larger
function angBody() {
  const G = ret.ang, W = width, gY = retFloorY(), k = G.ak, t = G.t;
  return { x: W * (0.62 + 0.12 * k), y: gY * (0.30 - 0.05 * k) + Math.sin(t * 0.018) * 5 + G.rise, u: angU() * (1 + 0.18 * k) };
}
function angEyePos(i) { const B = angBody(), e = ANG_EYES[i], gY = retFloorY(), W = width; return { x: W * e[0] + (B.x - W * 0.74), y: gY * e[1] + (B.y - gY * 0.25) }; }
function angMask() { const B = angBody(); return { x: B.x, y: B.y - 6 * B.u }; }
// an eye he can reach: on screen, ahead of his mouth and above the floor
function angEyeOk(i) { const p = angEyePos(i); return p.x > dragon.baseX + 80 && p.x < width - 14 && p.y > 20 && p.y < ascDeckY() - 50; }
// Clement: G.cx, G.cy his feet; his head and the points his threads hold
function angClemHead() { const G = ret.ang; return { x: G.cx, y: G.cy - 70 }; }
const ANG_GRIP = [[-22, -66], [-9, -80], [9, -80], [22, -66]];
function angThreadEnds(i) {
  const G = ret.ang, th = G.threads[i], q = ANG_GRIP[i], sw = G.tilt;
  const gx = G.cx + q[0] * Math.cos(sw) - (q[1] + 40) * Math.sin(sw), gy = G.cy - 40 + q[0] * Math.sin(sw) + (q[1] + 40) * Math.cos(sw);
  return { x0: width * (0.40 + i * 0.18) + Math.sin(G.t * 0.01 + i) * 10, y0: -20, x1: gx, y1: gy, th: th };
}

// ---- starting ----
function startAngel(part, hp) {
  // keep the floor and everyone on it from the climb (or make it afresh, from a code or a restart)
  const A0 = ret && ret.asc;
  retClear();
  ret = { phase: 'angel', t: 0, rot: 0, cam: 0, scroll: 0, title: 220, fade: 30, cpFlash: 0, shake: 0, said: {}, scene: null,
    asc: A0 || { lift: 2, phase: 'ride', v: 0, dist: 0, alt: 9000, next: 0, n: 0, obs: [], riders: [], angel: null, mon: false, mk: 0, mcool: 0, shards: [], saved: 0, rope: 0, bellY: 9999, bellV: 0, deckK: 1, flash: 0, top: 1, open: 1, t: 0, pulse: 0 } };
  const A = ret.asc;
  A.top = 1; A.open = 1; A.v = 0; A.obs = []; A.angel = null; A.glass = null; A.glassFade = null; A.phase = 'ride'; A.dist = 9999; A.bellY = 9999; A.bellV = 0; A.deckK = 1;
  if (!A0) for (let i = 0; i < 6; i++) A.riders.push(ascRider(['man', 'woman', 'child', 'elder', 'woman', 'child'][i], i * 7 + 2, i));
  seluMirror = true;
  ret.ang = { part: 0, t: 0, hp: 100, shownHp: 100, ak: 0, rise: 0, cx: width * 0.66, cy: retFloorY() * 0.8, tx: width * 0.66, ty: retFloorY() * 0.6, tilt: 0, vt: 0,
    threads: [], spells: [], lash: null, hand: null, eyes: ANG_EYES.map(() => ({ open: 0, want: 0, dmg: 0, blind: false, hit: 0 })), hearts: [], chips: [],
    act: null, cool: 120, n: 0, cast: 0, flash: 0, hit: 0, crack: 0, mon: false, mk: 0, mcool: 0, spent: false, nextHeart: 1500, eyeT: 60, doom: false,
    fall: 0, kneel: 0, gone: 0, dawn: 0, snow: [], sink: 0 };
  angPart(part, hp);
  state = 'PLAYING';
}
function angPart(part, hp) {
  const G = ret.ang;
  G.part = part; G.hp = hp || 100; G.shownHp = G.hp; G.n = 0; G.act = null; G.cool = 140; G.spells = []; G.lash = null; G.hand = null; G.cast = 0;
  ret.asc.obs = []; flames = [];
  lives = maxLives; updateHeartsDisplay();
  retCheckpoint = { phase: 'angel', part: part, hp: G.hp };
  isHoldingAction = false; holdTimer = 0; invulnerableTimer = 60; dragon.velocity = -2; dragon.vx = 0;
  ret.title = 220; ret.cpFlash = part > 1 || G.hp < 100 ? 150 : 0;
  if (part === 1) {
    // what is left of his threads (a checkpoint below 100 takes them from the right)
    G.threads = []; for (let i = 0; i < ANG_THREADS; i++) G.threads.push({ hp: ANG_THREAD_HP, cut: 0, hot: 0 });
    let missing = 100 - G.hp;
    for (let i = ANG_THREADS - 1; i >= 0 && missing > 0; i--) { const take = Math.min(ANG_THREAD_HP, missing); G.threads[i].hp -= take; missing -= take; if (G.threads[i].hp <= 0) G.threads[i].cut = 1; }
    G.ak = 0; G.fall = 0; G.kneel = 0;
  } else {
    G.ak = 1; G.threads = []; G.fall = 1; G.kneel = 1; G.cx = width * 0.5; G.cy = ascDeckY() + 4;
    G.doom = G.hp <= ANG_DOOM_AT; G.said50 = G.hp <= 50;
    G.eyes.forEach(e => { e.open = 0; e.want = 0; e.dmg = 0; e.blind = false; });
  }
  updateLevelBadgeUI();
}

// ---- the fight ----
function angHit(fromX) {
  if (invulnerableTimer > 0) return false;
  triggerHit();
  dragon.vx += fromX > dragon.x ? -3 : 3;
  return true;
}
function angHurt(n, x, y) {
  const G = ret.ang;
  if (G.part === 1) {                     // in part 1 hurting him is burning a thread: the strongest takes it
    let best = null; G.threads.forEach(th => { if (!th.cut && (!best || th.hp > best.hp)) best = th; });
    if (best) angThreadDmg(best, n, x, y);
    return;
  }
  G.hp = Math.max(0, G.hp - n); G.hit = 10;
  if (G.hp <= 50 && !G.said50) { G.said50 = true; angSay('half'); retCheckpoint = { phase: 'angel', part: 2, hp: 50 }; ret.cpFlash = 150; }
  if (G.hp <= ANG_DOOM_AT && !G.doom) { G.doom = true; angSay('doom', 260); sound.angelCry(); ret.shake = 10; G.flash = 0.4; }
  if (G.hp <= 0) angPartDone();
}
function angThreadDmg(th, n, x, y) {
  const G = ret.ang;
  th.hp -= n; th.hot = 12;
  if (th.hp <= 0 && !th.cut) {
    th.cut = 0.02; th.hp = 0; th.cx = x; th.cy = y;
    sound.vineSnap(); sound.angelCry(); ret.shake = Math.max(ret.shake, 7);
    const p = addScore(ANG_PTS.thread); retText(x - 20, y - 18, 'CUT +' + p.totalPts, '#e6f2ff');
    for (let i = 0; i < 16; i++) particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 5, size: 2 + Math.random() * 2, life: 24, color: i % 2 ? '#e6f2ff' : '#ffb45e' });
    const left = G.threads.filter(q => !q.cut).length;
    if (left === 3) angSay('cut1'); if (left === 1) angSay('cut3');
    G.vt += (Math.random() < 0.5 ? -1 : 1) * 0.12;
  }
  G.hp = G.threads.reduce((s, q) => s + Math.max(0, q.hp), 0);
  G.hit = 8;
  if (G.hp <= 0) angPartDone();
}
function angPartDone() {
  const G = ret.ang, p = addScore(G.part === 1 ? ANG_PTS.part : ANG_PTS.win);
  retText(width / 2 - 40, height * 0.34, '+' + p.totalPts);
  angScene(G.part === 1 ? 'fallen' : 'end');
}
function angChips(x, y, n, sp, col) {
  for (let i = 0; i < n; i++) particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * (sp || 5), vy: (Math.random() - 0.5) * (sp || 5), size: 2 + Math.random() * 3, life: 22, color: col || (i % 2 ? '#eef4ff' : '#cfe4ff') });
}
function angSegDist(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L));
  return Math.hypot(px - x0 - dx * k, py - y0 - dy * k);
}

function updateAngel() {
  const G = ret.ang, A = ret.asc, gY = retFloorY(), deck = ascDeckY(), half = 14;
  retTick(); G.t++; A.t++;
  if (A.pulse > 0) A.pulse--;
  if (G.hit > 0) G.hit--;
  if (G.flash > 0) G.flash = Math.max(0, G.flash - 0.02);
  if (ret.shake > 0) ret.shake *= 0.9;
  G.shownHp += (G.hp - G.shownHp) * 0.06;
  A.alt += 0.3;                           // the sky still turns slowly past
  retFly(dragon.baseX);
  if (dragon.y < half) { dragon.y = half; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y > deck - half - 8) { dragon.y = deck - half - 8; if (dragon.velocity > 0) dragon.velocity = 0; }
  ascMirror(G);
  const M = wizMirrorPos(), quick = G.part === 1 ? 1 + (100 - G.hp) / 160 : 1 + (100 - G.hp) / 130 + (G.doom ? 0.25 : 0);

  if (G.part === 1) angClement(G, gY, deck, quick);
  else angWings(G, gY, deck, quick);

  // what she weeps and sews: the climb's tears and needles
  A.obs.forEach(o => ascMoveObs(o, A, deck));
  A.obs = A.obs.filter(o => !o.dead && o.y < height + 60);
  A.riders.forEach(r => ascMoveRider(r, deck));

  // spheres (his) and bolts of light (hers): the mirror sends them back
  G.spells.forEach(p => {
    p.t++;
    if (p.ref) {
      const T = G.part === 1 ? angClemHead() : angMask(), dx = T.x - p.x, dy = T.y + (G.part === 1 ? 30 : 0) - p.y, d = Math.hypot(dx, dy) || 1;
      p.vx += (dx / d * 11 - p.vx) * 0.25; p.vy += (dy / d * 11 - p.vy) * 0.25;
      if (d < 26) {
        p.dead = true; sound.glassShatter(); angChips(p.x, p.y, 10, 6, '#ffe8a8'); G.flash = 0.12; ret.shake = Math.max(ret.shake, 4);
        angHurt(ANG_REF, p.x, p.y);
      }
    } else {
      if (p.t < (p.k === 'sphere' ? 240 : 130)) { const dx = dragon.x - p.x, dy = dragon.y - p.y, d = Math.hypot(dx, dy) || 1, sp = p.k === 'sphere' ? 2.6 : 3.6; p.vx += (dx / d * sp - p.vx) * 0.035; p.vy += (dy / d * sp - p.vy) * 0.035; }
      if (G.mon && Math.hypot(p.x - M.x, p.y - M.y) < WIZ_SHIELD_R + 14) {
        p.ref = true; p.vx = -p.vx * 1.5; p.vy = -p.vy;
        sound.knightHit(); const s = addScore(ANG_PTS.reflect); retText(M.x - 20, M.y - 30, 'REFLECTED +' + s.totalPts, '#e6d4ff');
        angChips(p.x, p.y, 8, 5, '#e6d4ff');
      } else if (Math.hypot(p.x - dragon.x, p.y - dragon.y) < 20 && angHit(p.x)) { p.dead = true; angChips(p.x, p.y, 8, 4); }
    }
    p.x += p.vx; p.y += p.vy;
    if (p.t > 460) p.dead = true;
  });
  G.spells = G.spells.filter(p => !p.dead && p.x > -50 && p.x < width + 50 && p.y > -60 && p.y < height + 20);

  // hearts drift down now and then
  if (--G.nextHeart <= 0) { G.nextHeart = 1500 + Math.floor(Math.random() * 300); G.hearts.push({ x: width * (0.3 + Math.random() * 0.25), y: -20, t: 0 }); }
  G.hearts.forEach(h => { h.t++; h.y += 1.1; h.x += Math.sin(h.t * 0.04) * 0.6; if (Math.hypot(h.x - dragon.x, h.y - dragon.y) < 30) { h.dead = true; retHeart(h.x, h.y); } if (h.y > deck - 10) h.dead = true; });
  G.hearts = G.hearts.filter(h => !h.dead);

  if (state !== 'PLAYING') return;
  angFlames(G);
}

// part 1: Clement on his threads
function angClement(G, gY, deck, quick) {
  const W = width, left = G.threads.filter(q => !q.cut).length;
  G.threads.forEach(th => { if (th.hot > 0) th.hot--; if (th.cut > 0 && th.cut < 1) th.cut = Math.min(1, th.cut + 0.03); });
  // he is swung about the right of the sky; fewer threads, wilder
  if (G.t % 150 === 0 || Math.hypot(G.tx - G.cx, G.ty - G.cy) < 6) { G.tx = W * (0.56 + Math.random() * 0.24); G.ty = gY * (0.42 + Math.random() * 0.4); }
  const sp = 0.012 + (ANG_THREADS - left) * 0.006;
  G.cx += (G.tx - G.cx) * sp; G.cy += (Math.min(deck - 34, G.ty) - G.cy) * sp;
  G.vt += (-G.tilt * 0.02 + (G.tx - G.cx) * -0.00006); G.vt *= 0.96; G.tilt += G.vt;
  G.tilt = Math.max(-0.5, Math.min(0.5, G.tilt + (G.threads[0].cut && !G.threads[3].cut ? 0.002 : G.threads[3].cut && !G.threads[0].cut ? -0.002 : 0)));
  if (Math.hypot(dragon.x - G.cx, dragon.y - (G.cy - 40)) < 34) angHit(G.cx);
  if (G.cast > 0) G.cast = Math.max(0, G.cast - 0.03);
  if (G.t === 40) angSay('p1', 260);

  // his attacks
  const L = G.lash;
  if (L) {
    L.t++;
    const H = angClemHead();
    if (L.t < 44) { L.tx += (dragon.x - L.tx) * 0.2; L.ty += (dragon.y - L.ty) * 0.2; }
    const dx = L.tx - H.x, dy = L.ty - H.y, d = Math.hypot(dx, dy) || 1, full = d + 80;
    L.ux = dx / d; L.uy = dy / d;
    if (L.t === 70) sound.swordSwing();
    L.len = L.t < 70 ? 0 : L.t < 84 ? full * (L.t - 70) / 14 : L.t < 98 ? full : full * Math.max(0, 1 - (L.t - 98) / 22);
    if (L.len > 10 && !L.cut && L.t < 100 && angSegDist(dragon.x, dragon.y, H.x, H.y, H.x + L.ux * L.len, H.y + L.uy * L.len) < 13) angHit(H.x);
    if (L.t > 122 || (L.cut && L.t > L.cutT + 30)) G.lash = null;
  }
  if (G.act === 'sphere') {
    G.cast = 1;
    if (G.actT++ === 46) { const H = angClemHead(); G.spells.push({ k: 'sphere', x: H.x - 12, y: H.y + 26, vx: -2.4, vy: 0, t: 0 }); sound.magicShimmer(1.2, 0.2); angSay('sphere'); }
    if (G.actT > 70) { if (G.n2 > 0) { G.n2--; G.actT = 30; } else G.act = null; }
  } else if (G.act === 'tears') {
    if (G.actT++ % 26 === 0 && G.actT < 26 * (2 + Math.min(3, Math.floor(quick * 1.5)))) ret.asc.obs.push({ k: 'tear', x: dragon.x + (Math.random() - 0.4) * 70, warn: 44, y: -24, t: 0, hp: 1, cut: 0, seed: 0 });
    if (G.actT === 1) angSay('tears');
    if (G.actT > 26 * 5) G.act = null;
  } else if (G.act === 'lash') { if (!G.lash) { const H = angClemHead(); G.lash = { t: 0, tx: H.x, ty: H.y, hp: ANG_LASH_HP, len: 0, ux: -1, uy: 0 }; angSay('lash'); sound.spawnWail(); } G.act = null; }
  else if (--G.cool <= 0 && !G.lash) {
    const cyc = ['sphere', 'lash', 'tears', 'sphere', 'lash', 'lash', 'tears', 'sphere'];
    G.act = cyc[G.n++ % cyc.length]; G.actT = 0; G.n2 = G.act === 'sphere' && G.hp <= 50 ? 1 : 0;
    G.cool = Math.round((130 + Math.random() * 40) / quick);
  }
}

// part 2: her wings, her eyes, her hand
function angWings(G, gY, deck, quick) {
  const W = width, B = angBody();
  if (G.t === 40) angSay('p2', 240);
  // eyes open a few at a time (all of them at the end), and close again
  G.eyes.forEach((e, i) => { e.open += ((e.want && !e.blind ? 1 : 0) - e.open) * 0.08; if (e.hit > 0) e.hit--; if (!angEyeOk(i)) e.want = 0; });
  const ok = G.eyes.map((e, i) => i).filter(i => angEyeOk(i) && !G.eyes[i].blind);
  if (!ok.length) G.eyes.forEach((e, i) => { if (angEyeOk(i)) { e.blind = false; e.dmg = 0; } });   // she opens new eyes where the old ones were
  if (--G.eyeT <= 0) {
    G.eyes.forEach(e => { e.want = 0; });
    const pick = ok.slice().sort(() => Math.random() - 0.5).slice(0, G.doom ? ok.length : Math.min(ok.length, G.hp > 50 ? 2 : 3));
    pick.forEach(i => { G.eyes[i].want = 1; });
    G.eyeT = G.doom ? 9999 : 330; sound.magicShimmer(0.6, 0.12);
  }
  if (G.doom) { G.eyes.forEach((e, i) => { if (angEyeOk(i) && !e.blind) e.want = 1; }); }
  if (Math.hypot(dragon.x - B.x, dragon.y - B.y) < 60 * B.u) angHit(B.x);

  // her hand: a ring tracks him, locks, and the hand comes down on it
  const Hd = G.hand;
  if (Hd) {
    Hd.t++;
    if (Hd.t < 70) { Hd.tx += (dragon.x - Hd.tx) * 0.09; Hd.ty += (dragon.y - Hd.ty) * 0.09; }
    if (Hd.t === 100) sound.whoosh();
    Hd.y = Hd.t < 100 ? -260 : Hd.t < 114 ? -260 + (Hd.ty + 260) * forEase((Hd.t - 100) / 14) : Hd.t < 140 ? Hd.ty : Hd.ty - (Hd.ty + 300) * forEase((Hd.t - 140) / 50);
    if (Hd.t === 114) { ret.shake = 8; sound.collapseBoom(); angChips(Hd.tx, Hd.ty, 14, 7); }
    if (Hd.t >= 110 && Hd.t < 140 && Math.hypot(dragon.x - Hd.tx, dragon.y - Hd.ty) < 46) angHit(Hd.tx);
    if (Hd.t > 190) G.hand = null;
  }
  if (G.act === 'light') {
    if (G.actT++ % 34 === 20 && G.actT < 34 * (G.doom ? 3 : 2)) {
      const m = angMask();
      [-1, 1].forEach(s => G.spells.push({ k: 'light', x: m.x + s * 17 * B.u, y: m.y, vx: -3 + s * 0.4, vy: 1 + s * 1.2, t: 0 }));
      sound.arcaneBolt(0.4); angSay('light');
    }
    if (G.actT > 34 * (G.doom ? 3 : 2) + 10) G.act = null;
  } else if (G.act === 'rain') {
    if (G.actT++ % 18 === 0 && G.actT < 18 * (G.doom ? 7 : 5)) ret.asc.obs.push({ k: 'tear', x: dragon.baseX - 30 + Math.random() * W * 0.55, warn: 44, y: -24, t: 0, hp: 1, cut: 0, seed: 0 });
    if (G.actT > 18 * 7) G.act = null;
  } else if (G.act === 'hand') { if (!G.hand) { G.hand = { t: 0, tx: dragon.x, ty: dragon.y, y: -260 }; angSay('hand'); sound.stoneGrind(); } G.act = null; }
  else if (G.act === 'needle') { ret.asc.obs.push({ k: 'needle', ny: dragon.y, x: W + 60, y: 0, t: 0, hp: 2, cut: 0, seed: 0 }); angSay('needle'); G.act = null; }
  else if (--G.cool <= 0 && !G.hand) {
    const cyc = G.doom ? ['light', 'rain', 'hand', 'needle', 'light', 'hand'] : ['light', 'rain', 'hand', 'light', 'needle', 'rain', 'hand'];
    G.act = cyc[G.n++ % cyc.length]; G.actT = 0;
    G.cool = Math.round((150 + Math.random() * 40) / quick);
  }
}

function angFlames(G) {
  flames.forEach(f => {
    if (f.life <= 0) return;
    // her tears boil away
    for (const o of ret.asc.obs) if (o.k === 'tear' && !(o.warn > 0) && !o.dead && Math.hypot(f.x - o.x, f.y - o.y) < 20) {
      f.life = 0; o.dead = true; addScore(ASC_PTS.tear); angChips(o.x, o.y, 8, 3, 'rgba(225,235,245,0.7)'); return;
    }
    if (G.part === 1) {
      const L = G.lash;
      if (L && !L.cut && L.len > 10) {
        const H = angClemHead();
        if (angSegDist(f.x, f.y, H.x, H.y, H.x + L.ux * L.len, H.y + L.uy * L.len) < 11) {
          f.life = 0;
          if (--L.hp <= 0) { L.cut = true; L.cutT = L.t; L.len = Math.min(L.len, 40); sound.vineSnap(); const p = addScore(ANG_PTS.sever); retText(f.x - 20, f.y - 16, 'SEVERED +' + p.totalPts, '#b8ffd8'); angChips(f.x, f.y, 10, 5, '#5a8a6a'); }
          return;
        }
      }
      for (let i = 0; i < G.threads.length; i++) {
        const E = angThreadEnds(i);
        if (E.th.cut) continue;
        if (angSegDist(f.x, f.y, E.x0, E.y0, E.x1, E.y1) < 9) { f.life = 0; if (G.t - (E.th.last || -99) >= ANG_HIT_GAP) { E.th.last = G.t; angThreadDmg(E.th, ANG_FLAME, f.x, f.y); } return; }
      }
      if (Math.hypot(f.x - G.cx, f.y - (G.cy - 40)) < 30) {   // she shields him
        f.life = 0; angSay('noFire');
        if (Math.random() < 0.5) particles.push({ x: f.x, y: f.y, vx: -1 - Math.random() * 2, vy: (Math.random() - 0.5) * 3, size: 2, life: 12, color: Math.random() < 0.5 ? '#c8b8ff' : '#b8fff0' });
      }
      return;
    }
    for (let i = 0; i < G.eyes.length; i++) {
      const e = G.eyes[i];
      if (e.open < 0.5 || e.blind) continue;
      const p = angEyePos(i), r = 17 * angBody().u;
      if (Math.hypot(f.x - p.x, f.y - p.y) < r) {
        f.life = 0; if (G.t - (e.last || -99) < ANG_HIT_GAP) return; e.last = G.t; e.dmg += ANG_EYE_DMG; e.hit = 6;
        if (Math.random() < 0.35) particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 3, size: 2 + Math.random() * 2, life: 16, color: '#a8d0ff' });
        if (e.dmg >= ANG_EYE_BLIND) {
          e.blind = true; e.want = 0; sound.angelCry(); ret.shake = Math.max(ret.shake, 6);
          const s = addScore(ANG_PTS.eye); retText(p.x - 30, p.y - 20, 'BURNED SHUT +' + s.totalPts, '#cfe4ff');
          angChips(p.x, p.y, 14, 6, '#cfe4ff'); angSay('shut');
          if (!G.eyes.some((q, j) => q.want && !q.blind && angEyeOk(j))) G.eyeT = Math.min(G.eyeT, 40);
        }
        angHurt(ANG_EYE_DMG, p.x, p.y);
        return;
      }
    }
  });
}

// ---- the scenes ----
function angSteps(kind) {
  const L = ANG_LINES;
  if (kind === 'fallen') return [{ act: 'drop', frames: 130, noSkip: true }, { say: 'CLEM', text: L.c1 }, { say: 'SARAI', text: L.c2 }, { say: 'CLEM', text: L.c3 }, { say: 'CLEM', text: L.c4 },
    { say: 'WEEP', text: L.c5 }, { act: 'descend', frames: 210, noSkip: true }, { say: 'SARAI', text: L.c6 }, { say: 'THINK', text: L.c7 }, { act: 'part', n: 2, frames: 2, noSkip: true }];
  return [{ act: 'shatter', frames: 200, noSkip: true }, { say: 'WEEP', text: L.e1 }, { say: 'WEEP', text: L.e2 }, { act: 'leave', frames: 230, noSkip: true },
    { say: 'SARAI', text: L.e3 }, { say: 'CLEM', text: L.e4 }, { say: 'SARAI', text: L.e5 }, { say: 'CLEM', text: L.e6 }, { act: 'down', frames: 300, noSkip: true },
    { say: 'SARAI', text: L.e7 }, { say: 'CYN', text: L.e8 }, { act: 'card', card: ANG_CARD, frames: 360 }, { act: 'finish', frames: 2, noSkip: true }];
}
function angScene(kind) {
  state = 'RETURN';
  isHoldingAction = false; holdTimer = 0; flames = []; invulnerableTimer = 0; khaleesiBannerTimer = 0;
  ret.title = 0;
  const G = ret.ang; G.mon = false; G.mk = 0; G.spells = []; G.lash = null; G.hand = null; G.act = null; ret.asc.obs = [];
  ret.scene = { kind: kind, steps: angSteps(kind), i: 0, t: 0, typed: 0, clock: 0, buttons: null, fade: 0 };
  angEnter(retStep());
}
function angEnter(s) {
  const G = ret.ang;
  if (s.act === 'drop') { G.fall = 0; G.fy0 = G.cy; sound.angelCry(); }
  else if (s.act === 'descend') { sound.angelCry(); sound.stoneGrind(); ascToll(0.8, 0.45); }
  else if (s.act === 'part') { ret.scene = null; state = 'PLAYING'; angPart(s.n); }
  else if (s.act === 'shatter') { sound.glassShatter(); sound.angelCry(); G.flash = 0.6; ret.shake = 14; }
  else if (s.act === 'leave') { sound.teleportWhoosh(); ascToll(0.7, 0.5); }
  else if (s.act === 'down') { sound.whoosh(); }
  else if (s.act === 'finish') retFinish('angel');
}
function updateAngScene(S, s) {
  const G = ret.ang, A = ret.asc, gY = retFloorY(), deck = ascDeckY(), u = s.frames ? Math.min(1, S.t / s.frames) : 0, e = forEase(u);
  G.t++; A.t++;
  if (G.flash > 0) G.flash = Math.max(0, G.flash - 0.015);
  A.riders.forEach(r => ascMoveRider(r, deck));
  // he keeps his place, beating his wings
  dragon.x += (width * 0.2 - dragon.x) * 0.06; dragon.y += (gY * 0.5 + Math.sin(S.clock * 0.05) * 7 - dragon.y) * 0.07;
  dragon.velocity = 0; if (S.clock % 30 === 0) dragon.wingState = 1;
  G.eyes.forEach(q => { q.open += ((S.kind === 'end' ? 0 : q.want ? 1 : 0) - q.open) * 0.08; });
  if (S.kind === 'fallen') {
    if (s.act === 'drop') {               // the last thread snaps and he falls onto the floor
      G.threads.forEach(th => { if (th.cut < 1) th.cut = Math.min(1, th.cut + 0.03); });
      const ty = deck + 4, k = Math.min(1, S.t / 40);
      G.cx += (width * 0.5 - G.cx) * 0.04; G.cy = G.fy0 + (ty - G.fy0) * k * k; G.tilt *= 0.9;
      if (S.t === 40) { ret.shake = 10; sound.bonk(); angChips(G.cx, ty, 14, 5, '#b9bccb'); }
      G.kneel = forEase((S.t - 40) / 50); G.fall = Math.min(1, S.t / 40);
    } else { G.cx += (width * 0.5 - G.cx) * 0.05; G.cy = deck + 4; }
    if (s.act === 'descend') {
      G.ak = e; if (S.t % 40 === 0) ret.shake = 6;
      if (S.t === 120) G.eyes.forEach((q, i) => { q.want = angEyeOk(i) ? 1 : 0; });
    }
  } else {
    G.cy = deck + 4;
    if (s.act === 'shatter') { G.crack = Math.min(1, S.t / 90); if (S.t === 90) { sound.glassShatter(); G.flash = 0.8; ret.shake = 16; G.broke = true; angChips(angMask().x, angMask().y, 30, 9, '#f4f1ea'); } }
    if (s.act === 'leave') {              // she draws back up into the stars, and the threads come down like snow
      G.gone = e; G.rise = -gY * 1.1 * e; A.threadsGone = e;
      if (S.t % 3 === 0) G.snow.push({ x: Math.random() * width * 1.2, y: -20, vy: 0.6 + Math.random() * 0.9, ph: Math.random() * 6, l: 18 + Math.random() * 30 });
    }
    if (s.act === 'down' || G.gone >= 1) {
      if (S.t % 4 === 0 && G.snow.length < 90) G.snow.push({ x: Math.random() * width * 1.2, y: -20, vy: 0.6 + Math.random() * 0.9, ph: Math.random() * 6, l: 18 + Math.random() * 30 });
    }
    if (s.act === 'down') { G.dawn = e; A.alt -= 3 * (1 - e * 0.6); A.riders.forEach((r, i) => { if (S.t === 30 + i * 9) r.joy = 140; }); }
    G.snow.forEach(q => { q.y += q.vy; q.x += Math.sin(G.t * 0.02 + q.ph) * 0.5 - 0.2; });
    G.snow = G.snow.filter(q => q.y < height + 40);
  }
}
function angRestart() { const cp = retCheckpoint || {}; startAngel(cp.part || 1, cp.hp); }

// debug: Shift+O the fight with Clement, Shift+R the Angel herself
function angDebugKey(code) {
  resetGame();
  startAngel(code === 'KeyR' ? 2 : 1);
}
