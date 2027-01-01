// clem-chase.js — Clement's chase, after Phaeton and King Creon (wizard.js) and before the climb through the clouds
// (ascent.js). ret.phase 'clem', state in ret.cc (C). Classic script: shares global scope with the other src/js files.
//
// The castle at night rushes by as in Phaeton's chase (CC_SPEED), with towers from the ground and from bridges above
// (ccMakeTower(), one heart each). Clement flies backward ahead of Cyndraxx, tentacles writhing out of his head, and
// summons a host of the cathedral's stone angels (ccSummon(): a spell of motes from his hands, an angel forming out of
// the dust, CC_MAX_ALIVE at once, more and faster as it goes on). Each angel (drawn by drawNaveAngel() at CC_ANGEL_SC)
// keeps its own place on the right (ccHome()) and takes its turn (C.atk, at most ccMaxAttackers() at once) between a
// sword strike (approach, NAVE_WINDUP, swing) and a rush along a dashed line that locks. Fire only blackens marble.
// The raised mirror (the boost held, ascMirror()) turns a sword and cracks an angel it touches (ccCrack()); an angel
// whose rush carries it into a tower, or that is knocked into one, cracks too. CC_ANGEL_HP cracks shatter one. They are
// big and heavy: a tower an angel flies into bursts into its blocks (ccSmashTower(), C.blocks), which hurt nobody.
// It lasts CC_LEN; then Clement rises up into the clouds (scene 'end') and the climb starts (startAscent(true)).
// Checkpoints: the start and CC_CHECKPOINTS (retCheckpoint { phase: 'clem', t }). Save-code character S.

RET_CODES.clem = 28;                     // save-code level character "S"
const CC_LEN = 4500;                     // 75 s
const CC_SPEED = 6.4;
const CC_ANGEL_SC = 1.12;                // the angels are drawn bigger than in the nave
const CC_REACH = 78;                     // how far ahead of him one strikes from
const CC_ANGEL_HP = 2;                   // cracks to break one
const CC_MAX_ALIVE = [3, 4, 6];          // by thirds of the chase
const CC_CHECKPOINTS = [2250];
const CC_PTS = { crack: 100, angel: 400, crash: 150, win: 2000 };
const CC_TITLE = ['THE STONE HOST', 'Hold the boost to raise the mirror'];
const CC_LINES = {
  start: 'He is calling the angels out of the stone! Raise the mirror and smash them!',
  noFire: 'Fire only blackens marble! Use the mirror!',
  crash: 'It flew into the tower! Lead them into the stone!',
  crack: 'The mirror cracks them! Again!',
  many: 'There are so many! Keep moving, Cyndraxx!',
  half: 'He is tiring! The clouds are close now!',
  heart: 'A heart! Take it!',
  e1: 'He is gone up into the clouds.',
  e2: 'Every thread goes up into the clouds. That is where he waits.'
};

function ccOn() { return !!ret && ret.phase === 'clem'; }
function ccSay(key, dur) { if (!ret.said[key]) { ret.said[key] = true; showKhaleesiBanner(CC_LINES[key], dur || 220); } }
function ccProgress() { return Math.min(1, ret.cc.t / CC_LEN); }
function ccThird() { return Math.min(2, Math.floor(ret.cc.t / (CC_LEN / 3))); }
function ccMaxAttackers() { const C = ret.cc; return C.t < 900 ? 1 : C.t < 3600 ? 2 : 3; }

function startClemChase(intro, resume) {
  retClear();
  seluMirror = true;                     // he took Phaeton's ward down with it (wizard.js)
  const t0 = resume && retCheckpoint && retCheckpoint.phase === 'clem' ? retCheckpoint.t || 0 : 0;
  ret = { phase: 'clem', t: 0, rot: 0, cam: 0, scroll: 0, title: 220, fade: 30, cpFlash: t0 ? 150 : 0, shake: 0, said: {}, scene: null,
    cc: { t: t0, v: CC_SPEED, x: width * 0.82, y: retFloorY() * 0.5, ty: retFloorY() * 0.5, cast: 0, towers: [], nextTower: width * 1.1,
      angels: [], motes: [], shards: [], chips: [], blocks: [], hearts: [], nextAngel: 70, nextHeart: 1000, atkCool: 140, slot: 0,
      mon: false, mk: 0, mcool: 0, spent: false, rise: 0, broken: 0 } };
  if (t0) ret.said.start = true;
  retCheckpoint = { phase: 'clem', t: t0 };
  lives = maxLives; updateHeartsDisplay();
  dragon.x = dragon.baseX; dragon.y = retFloorY() * 0.45; dragon.velocity = -2;
  state = 'PLAYING';
  updateLevelBadgeUI();
}
function ccHit(fromX) {
  if (invulnerableTimer > 0) return false;
  triggerHit();
  dragon.vx += fromX > dragon.x ? -3 : 3;
  return true;
}

// towers: as in Phaeton's chase but a little taller, so there is stone to lead the angels into
function ccMakeTower(wx) {
  const gY = retFloorY(), seed = Math.floor(wx) * 7 + 23, hang = hash2(seed, 9) < 0.45;
  const w = 58 + Math.floor(hash2(seed, 1) * 44), hk = 0.15 + hash2(seed, 2) * 0.17;
  return { wx: wx, w: w, hang: hang, top: hang ? 0 : gY - gY * hk, bot: hang ? gY * hk : gY,
    seed: seed, brickSeed: seed % 997, brickStyle: Math.floor(hash2(seed, 3) * 4), grab: 0, lift: 0, gone: false };
}
function ccInTower(x, y, pad) {
  for (const T of ret.cc.towers) {
    if (T.gone) continue;
    const r = wizTowerRect(T);
    if (x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad) return T;
  }
  return null;
}
// keep a height clear of the towers near x
function ccClearY(x, y, pad) {
  const gY = retFloorY(), hh = NAVE_ANGEL_H * CC_ANGEL_SC * 0.5 + pad;
  for (const T of ret.cc.towers) {
    if (T.gone) continue;
    const r = wizTowerRect(T);
    if (x < r.x - 40 || x > r.x + r.w + 40) continue;
    if (T.hang) y = Math.max(y, r.y + r.h + hh); else y = Math.min(y, r.y - hh);
  }
  return Math.max(hh * 0.8, Math.min(gY - hh, y));
}

// a tower bursting into its blocks, thrown away from where the angel (x, y) struck it with speed (vx, vy)
function ccSmashTower(T, x, y, vx, vy) {
  const C = ret.cc, r = wizTowerRect(T), nx = Math.max(2, Math.round(r.w / 24)), ny = Math.max(3, Math.round(r.h / 20)), bw = r.w / nx, bh = r.h / ny;
  T.gone = true;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const bx = r.x + (i + 0.5) * bw, by = r.y + (j + 0.5) * bh, d = Math.hypot(bx - x, by - y), k = Math.max(0.15, 1 - d / 170), a = Math.atan2(by - y, bx - x);
    C.blocks.push({ x: bx, y: by, w: bw - 1, h: bh - 1, vx: vx * 0.35 * k + Math.cos(a) * 5 * k + (Math.random() - 0.5) * 2, vy: vy * 0.3 * k + Math.sin(a) * 4 * k - Math.random() * 3 * k, a: 0, va: (Math.random() - 0.5) * 0.24 * (0.4 + k), wait: Math.floor(d / 22), seed: Math.floor(Math.random() * 99), hits: 0 });
  }
  ccChips(Math.max(r.x, Math.min(r.x + r.w, x)), Math.max(r.y, Math.min(r.y + r.h, y)), 16, 8);
  ret.shake = Math.max(ret.shake, 12);
  sound.collapseBoom(); sound.stoneGrind();
}
function ccUpdateBlocks() {
  const C = ret.cc, gY = retFloorY();
  C.blocks.forEach(b => {
    b.x -= C.v;                          // they belong to the castle, which rushes past
    if (b.wait > 0) { b.wait--; return; }
    b.x += b.vx; b.y += b.vy; b.vy += 0.34; b.a += b.va;
    if (b.y > gY - b.h / 2 && b.vy > 0 && b.hits < 3) { b.hits++; b.y = gY - b.h / 2; b.vy *= -0.38; b.vx *= 0.6; b.va *= 0.6; if (b.hits === 3) { b.vy = -0.34; b.rest = true; } }
    if (b.rest) { b.y = gY - b.h / 2; b.vy = 0; b.vx = 0; b.va = 0; }
  });
  C.blocks = C.blocks.filter(b => b.x > -60);
}
// the tower an angel's body is in
function ccAngelTower(a, dx) {
  const hw = 20 * CC_ANGEL_SC, hh = NAVE_ANGEL_H * CC_ANGEL_SC * 0.38;
  return ret.cc.towers.find(T => { if (T.gone) return false; const r = wizTowerRect(T); return a.x + hw > r.x + Math.min(0, dx) && a.x - hw < r.x + r.w && a.y + hh > r.y && a.y - hh < r.y + r.h; });
}

// ---- the angels ----
function ccHome(a) {
  const W = width, gY = retFloorY(), C = ret.cc, s = a.slot % 6;
  const x = W * (0.6 + (s % 3) * 0.12) + Math.sin(C.t * 0.012 + s) * 14;
  const y = gY * (0.26 + ((s * 3) % 5) * 0.11) + Math.sin(C.t * 0.02 + s * 2) * 16;
  return { x: x, y: ccClearY(x, y, 10) };
}
function ccSummon() {
  const C = ret.cc, gY = retFloorY(), slot = C.slot++;
  const a = { x: 0, y: 0, face: -1, state: 'form', t: 0, flap: 0, sword: -Math.PI / 2, prevSword: -Math.PI / 2, wake: 0,
    hp: NAVE_ANGEL_HP, cracks: CC_ANGEL_HP, burn: 0, hitFlash: 0, shake: 0, seed: 11 + slot * 13, vx: 0, vy: 0, n: slot % 2, inv: 0, ghosts: [], slot: slot, wait: 0 };
  const h = ccHome(a); a.x = h.x; a.y = h.y;
  C.angels.push(a);
  C.cast = 1;
  for (let i = 0; i < 16; i++) C.motes.push({ x: C.x + (Math.random() - 0.5) * 20, y: C.y - 70, tx: a.x + (Math.random() - 0.5) * 40, ty: a.y + (Math.random() - 0.5) * 70, k: -i * 0.04 });
  sound.magicShimmer(1.2, 0.2); sound.stoneGrind();
}
function ccChips(x, y, n, sp) {
  for (let i = 0; i < n; i++) ret.cc.chips.push({ x: x, y: y, vx: (Math.random() - 0.5) * sp, vy: -Math.random() * sp, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, r: 3 + Math.random() * 7 });
}
function ccSet(a, st) { a.state = st; a.t = 0; }
function ccBody(a, x, y, px, py) { const h = NAVE_ANGEL_H * CC_ANGEL_SC; return Math.abs(x - a.x) < 26 * CC_ANGEL_SC + px && y > a.y - h * 0.42 - py && y < a.y + h * 0.42 + py; }
function ccSwordPts(a) {
  const P = naveSwordPts(a), k = CC_ANGEL_SC, f = q => ({ x: a.x + (q.x - a.x) * k, y: a.y + (q.y - a.y) * k });
  return { sh: f(P.sh), hand: f(P.hand), tip: f(P.tip) };
}
// a crack: from the mirror (from 'mirror') or from charging into stone ('tower')
function ccCrack(a, from) {
  const C = ret.cc;
  a.cracks--; a.hp = NAVE_ANGEL_HP * Math.max(0.15, a.cracks / CC_ANGEL_HP); a.inv = 40; a.hitFlash = 12; a.shake = 8;
  ret.shake = Math.max(ret.shake, from === 'tower' ? 10 : 7);
  sound.glassShatter(); sound.knightHit();
  for (let i = 0; i < 10; i++) C.shards.push({ x: a.x + (Math.random() - 0.5) * 30, y: a.y + (Math.random() - 0.5) * 50, vx: (from === 'tower' ? -2 : 2) + Math.random() * 4, vy: -Math.random() * 5, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, r: 3 + Math.random() * 5 });
  if (from === 'mirror') { invulnerableTimer = Math.max(invulnerableTimer, 30); dragon.vx -= 4; }
  if (a.cracks <= 0) {
    const p = addScore(CC_PTS.angel);
    retText(a.x - 40, a.y - 50, 'SHATTERED +' + p.totalPts, '#f6f2e8');
    sound.angelShatter(); ret.shake = 14; C.broken++; awCount('angels');
    for (let i = 0; i < 28; i++) C.shards.push({ x: a.x + (Math.random() - 0.5) * 50, y: a.y + (Math.random() - 0.5) * 90, vx: (Math.random() - 0.3) * 8, vy: -Math.random() * 6, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, r: 3 + Math.random() * 8 });
    a.dead = true;
    return;
  }
  const p = addScore(from === 'tower' ? CC_PTS.crash : CC_PTS.crack);
  retText(a.x - 30, a.y - 50, 'CRACK +' + p.totalPts, '#e6d4ff');
  ccSet(a, 'reel'); a.vx = from === 'tower' ? 5 : 8; a.vy = (a.y - dragon.y) * 0.04 - (from === 'tower' ? 2 : 0);
  ccSay(from === 'tower' ? 'crash' : 'crack');
}
function ccAttacking(a) { return ['approach', 'windup', 'swing', 'rushWind', 'rush'].includes(a.state); }
function ccUpdateAngel(a) {
  const C = ret.cc, W = width, gY = retFloorY(), h = NAVE_ANGEL_H * CC_ANGEL_SC;
  a.t++; a.flap += a.state === 'rush' ? 0.1 : 0.22;
  if (a.hitFlash > 0) a.hitFlash--;
  if (a.shake > 0) a.shake *= 0.85;
  if (a.inv > 0) a.inv--;
  a.ghosts = a.ghosts.filter(g => ++g.t < 14);
  const go = (tx, ty, k) => { a.x += (tx - a.x) * k; a.y += (ty - a.y) * k; };
  const H = ccHome(a);
  if (a.state === 'form') {              // out of the dust of his spell
    a.wake = Math.min(1, a.t / 60);
    if (a.t > 60) { ccSet(a, 'hover'); sound.angelCry(); }
    return;
  }
  if (a.state === 'fall') {              // at the end: they drop out of the sky like stone
    a.vy += 0.35; a.y += a.vy; a.x -= C.v * 0.4;
    if (a.y > height + h) a.dead = true;
    return;
  }
  if (a.state === 'hover' || a.state === 'recover' || a.state === 'return') {
    go(H.x, H.y, a.state === 'return' ? 0.04 : 0.05); a.sword += (-Math.PI / 2 - a.sword) * 0.1; a.wait++;
    if (a.state !== 'hover' && a.t > 70) ccSet(a, 'hover');
  } else if (a.state === 'approach') {   // in close, above him
    const tx = dragon.x + CC_REACH, ty = ccClearY(tx, Math.max(h * 0.45, dragon.y - 36), 0);
    go(tx, ty, 0.09);
    if (Math.hypot(a.x - tx, a.y - ty) < 16 || a.t > 110) { ccSet(a, 'windup'); sound.stoneGrind(); }
  } else if (a.state === 'windup') {     // sword raised, a glint at the tip: the warning
    go(dragon.x + CC_REACH, Math.max(h * 0.45, dragon.y - 36), 0.03);
    a.sword += (-Math.PI * 0.62 - a.sword) * 0.2;
    if (a.t >= NAVE_WINDUP) { ccSet(a, 'swing'); a.prevSword = a.sword; sound.swordSwing(); }
  } else if (a.state === 'swing') {
    a.prevSword = a.sword; a.sword = -Math.PI * 0.62 + (Math.PI * 0.62 + 1.0) * Math.min(1, a.t / NAVE_SWING);
    const P = ccSwordPts(a);
    if (ascSegDist(dragon.x, dragon.y, P.hand.x, P.hand.y, P.tip.x, P.tip.y) < 14) {
      if (C.mon && a.inv <= 0) { ccCrack(a, 'mirror'); return; }   // the mirror turns the blade, and the shock cracks the stone
      if (!C.mon) ccHit(a.x);
    }
    if (a.t >= NAVE_SWING + 8) ccSet(a, 'recover');
  } else if (a.state === 'rushWind') {   // it draws back, points the sword at him, and the line of its charge shows
    if (a.t < 44) { a.aimX = dragon.x; a.aimY = dragon.y; }
    go(W * 0.88, ccClearY(W * 0.88, Math.max(h * 0.4, Math.min(gY - h * 0.4, a.aimY - 10)), 0), 0.06);
    const th = Math.atan2(a.aimY - a.y, a.aimX - a.x);
    a.sword = Math.PI - th;
    if (a.t === 8) sound.angelCry();
    if (a.t >= 64) { ccSet(a, 'rush'); a.vx = Math.cos(th) * 13; a.vy = Math.sin(th) * 13; sound.swordRing(); }
  } else if (a.state === 'rush') {
    a.x += a.vx; a.y += a.vy;
    if (a.t % 2 === 0) a.ghosts.push({ x: a.x, y: a.y, t: 0, sword: a.sword });
    if (a.x < -h || a.y < -h || a.y > height + h) { a.x = W + h; a.y = H.y; ccSet(a, 'return'); }   // it wheels round and comes back in
  } else if (a.state === 'reel') {       // knocked back, cracking
    a.x += a.vx; a.y += a.vy; a.vx *= 0.9; a.vy *= 0.9;
    if (a.t > 40) ccSet(a, 'recover');
  }
  // stone against stone: the tower bursts into blocks, and the angel cracks if it came at it with force
  const T = ccAngelTower(a, a.vx);
  if (T) {
    const fast = a.state === 'rush' || (a.state === 'reel' && a.inv <= 20);
    ccSmashTower(T, a.x, a.y, fast ? a.vx : -2, fast ? a.vy : 0);
    a.shake = Math.max(a.shake, 5);
    if (fast) { ccCrack(a, 'tower'); if (a.dead) return; }
  }
  // the mirror against marble; marble against him
  const M = wizMirrorPos();
  if (C.mon && a.inv <= 0 && ccBody(a, M.x, M.y, WIZ_SHIELD_R * 0.6, 10)) ccCrack(a, 'mirror');
  else if (!C.mon && a.state !== 'reel' && a.state !== 'return' && ccBody(a, dragon.x, dragon.y, 12, 2) && ccHit(a.x)) { if (a.state === 'rush') a.vx *= 0.6; }
}

function updateClemChase() {
  const C = ret.cc, gY = retFloorY(), r = 14, W = width;
  retTick(); C.t++;
  ret.scroll += C.v; backgroundParallaxX += C.v * 0.1;
  retFly(dragon.baseX);
  if (dragon.y < r) { dragon.y = r; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y > gY - r) { dragon.y = gY - r; ccHit(dragon.x); dragon.velocity = -7.5; }
  if (state !== 'PLAYING') return;
  if (C.t === 40) ccSay('start', 260);
  ascMirror(C);
  // the castle rushes past
  while (C.nextTower < ret.scroll + W + 260) { C.towers.push(ccMakeTower(C.nextTower)); C.nextTower += 170 + Math.random() * 130; }
  C.towers = C.towers.filter(T => T.wx - ret.scroll > -160);
  // Clement, flying backward ahead of him, weaving
  if (C.t % 140 === 0) C.ty = gY * (0.36 + Math.random() * 0.3);
  const cx = W * (0.84 + Math.sin(C.t * 0.011) * 0.04);
  C.x += (cx - C.x) * 0.05; C.y += (ccClearY(C.x, C.ty, 10) - C.y) * 0.03;
  C.cast = Math.max(0, C.cast - 0.02);
  // he calls them out of the stone
  const alive = C.angels.filter(a => !a.dead).length, third = ccThird();
  if (--C.nextAngel <= 0 && alive < CC_MAX_ALIVE[third]) {
    ccSummon(); C.nextAngel = Math.max(150, 330 - third * 70 - Math.random() * 60);
    if (alive + 1 >= 4) ccSay('many');
  }
  C.motes.forEach(m => { m.k += 0.03; const k = Math.max(0, Math.min(1, m.k)); m.x += (m.tx - m.x) * 0.12 * k; m.y += (m.ty - m.y) * 0.12 * k; });
  C.motes = C.motes.filter(m => m.k < 1.4);
  // whose turn it is to strike
  if (--C.atkCool <= 0) {
    const busy = C.angels.filter(a => !a.dead && ccAttacking(a)).length;
    const free = C.angels.filter(a => !a.dead && a.state === 'hover').sort((a, b) => b.wait - a.wait)[0];
    if (free && busy < ccMaxAttackers()) { ccSet(free, free.n++ % 2 ? 'rushWind' : 'approach'); free.wait = 0; C.atkCool = Math.max(40, 110 - third * 25); }
    else C.atkCool = 20;
  }
  C.angels.forEach(a => { if (!a.dead) ccUpdateAngel(a); });
  C.angels = C.angels.filter(a => !a.dead);
  if (state !== 'PLAYING') return;
  // marble shards, stone chips and the blocks of broken towers
  ccUpdateBlocks();
  C.shards.forEach(q => { q.x += q.vx - C.v * 0.3; q.y += q.vy; q.vy += 0.25; q.a += q.va; });
  C.shards = C.shards.filter(q => q.y < height + 30 && q.x > -40);
  C.chips.forEach(c => { c.x += c.vx - C.v * 0.5; c.y += c.vy; c.vy += 0.2; c.a += c.va; });
  C.chips = C.chips.filter(c => c.y < height + 40 && c.x > -60);
  // hearts drift in now and then
  if (--C.nextHeart <= 0) { C.hearts.push({ x: W + 20, y: gY * (0.3 + Math.random() * 0.4), t: 0 }); C.nextHeart = 1100 + Math.random() * 300; }
  C.hearts.forEach(h => { h.t++; h.x -= 2.4; h.y += Math.sin(h.t * 0.05) * 0.8; if (Math.hypot(h.x - dragon.x, h.y - dragon.y) < 36) { h.dead = true; retHeart(h.x, h.y); } });
  C.hearts = C.hearts.filter(h => !h.dead && h.x > -30);
  // the towers cost a heart, as in a castle level
  const T = ccInTower(dragon.x, dragon.y, 10);
  if (T && ccHit(T.wx - ret.scroll)) sound.bonk();
  if (state !== 'PLAYING') return;
  // fire: it stops on stone and only blackens marble
  flames.forEach(f => {
    if (f.life <= 0) return;
    if (ccInTower(f.x, f.y, 0)) { f.life = 0; return; }
    for (const a of C.angels) if (a.state !== 'form' && ccBody(a, f.x, f.y, 4, 4)) {
      f.life = 0; a.burn = Math.min(1, (a.burn || 0) + 0.01);
      if (Math.random() < 0.4) particles.push({ x: f.x, y: f.y, vx: -1 - Math.random() * 2, vy: (Math.random() - 0.5) * 3, size: 2, life: 14, color: '#ffb347' });
      if (C.t > 300) ccSay('noFire');
      return;
    }
  });
  // checkpoint
  CC_CHECKPOINTS.forEach(cp => { if (C.t === cp) { retCheckpoint = { phase: 'clem', t: cp }; lives = maxLives; updateHeartsDisplay(); ret.cpFlash = 150; ccSay('half'); } });
  if (C.t >= CC_LEN) ccScene();
}

// ---- the end: the angels fall, and he rises up into the clouds ----
function ccSteps() {
  const L = CC_LINES;
  return [{ act: 'rise', frames: 170, noSkip: true }, { say: 'SARAI', text: L.e1 }, { say: 'CYN', text: L.e2 }, { act: 'ascent', frames: 70, noSkip: true }];
}
function ccScene() {
  const C = ret.cc, p = addScore(CC_PTS.win);
  retText(width / 2 - 70, height * 0.36, 'THE STONE HOST +' + p.totalPts);
  state = 'RETURN';
  isHoldingAction = false; holdTimer = 0; flames = []; invulnerableTimer = 0; khaleesiBannerTimer = 0;
  ret.title = 0; C.mon = false; C.mk = 0;
  C.angels.forEach(a => { a.state = 'fall'; a.t = 0; a.vy = -1 - Math.random() * 2; });
  ret.scene = { kind: 'end', steps: ccSteps(), i: 0, t: 0, typed: 0, clock: 0, buttons: null, fade: 0 };
  ccEnter(retStep());
}
function ccEnter(s) {
  if (s.act === 'rise') { sound.angelCry(); sound.teleportWhoosh(); }
  else if (s.act === 'ascent') sound.teleportWhoosh();
}
function updateCcScene(S, s) {
  if (s.act === 'ascent' && S.t >= 68) { startAscent(true); return; }
  const C = ret.cc, gY = retFloorY();
  C.t++; C.v *= 0.97; ret.scroll += C.v; backgroundParallaxX += C.v * 0.1;
  dragon.x += (width * 0.24 - dragon.x) * 0.05; dragon.y += (gY * 0.5 + Math.sin(S.clock * 0.05) * 7 - dragon.y) * 0.06;
  dragon.velocity = 0; if (S.clock % 30 === 0) dragon.wingState = 1;
  C.rise = Math.min(1, C.rise + 0.008);
  C.y -= 0.6 + C.rise * 3; C.x += (width * 0.7 - C.x) * 0.02;
  ccUpdateBlocks();
  C.angels.forEach(a => ccUpdateAngel(a)); C.angels = C.angels.filter(a => !a.dead);
  C.shards.forEach(q => { q.x += q.vx; q.y += q.vy; q.vy += 0.25; q.a += q.va; }); C.shards = C.shards.filter(q => q.y < height + 30);
}

// debug: Alt+G the chase, Alt+H Phaeton's end just before Sarai's misgivings
function ccDebugKey(alt) {
  resetGame();
  seluMirror = true;
  if (!alt) { startClemChase(true); return; }
  startWizard(2); ret.wiz.hp = 0; wizPartDone();
  Object.assign(ret.wiz, { x: width * 0.52, y: retFloorY(), wardK: 0, kneel: 0, v: 0 });
  const S = ret.scene, i = S.steps.findIndex(q => q.act === 'horses');
  ret.wiz.horse = { x: ret.wiz.x + 4, t: 0, mounted: true };
  S.i = i + 1; S.t = 0; S.typed = 0;
}
