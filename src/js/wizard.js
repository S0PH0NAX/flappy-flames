// wizard.js — the fight with Phaeton at the crown of his tower, straight after the climb (return.js).
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// Part of the return to the castle: ret.phase is 'wizard', its state in ret.wiz (Z). Play is state 'PLAYING', the scenes
// between the parts state 'RETURN' (wizSteps(), lines WIZ_LINES). Phaeton's one gift is changing the size of things, and
// each part of the fight (Z.part) is a size:
//   1 the crown: he floats behind the turning stones of his broken crown. He throws stones that swell as they fly (burn
//     the green rune and they shrink to pebbles), sweeps walls of them across with one gap, and calls witchfire up from
//     below, which has to be boosted out of.
//   2 small: he shrinks Cyndraxx and towers over him. Only the crystal on his staff can be hurt. His hand swats across
//     or slams down, and the moths round his light are as big as a dragon.
//   3 huge: the crystal cracks and the spell turns round. Cyndraxx is a giant, nothing can hurt him, and a tiny Phaeton
//     hides in his ward and flits from place to place until it is burned away.
// RESTART after a game over begins the part again (retCheckpoint { phase: 'wizard', part }).

RET_CODES.wizard = 25;                  // save-code level character "P"
const WIZ_TITLES = { 1: ['PHAETON THE WIZARD', 'Fire between the turning stones'], 2: ['SMALL', 'Burn the crystal on his staff'], 3: ['VERY LARGE INDEED', 'Burn away his ward'] };
const WIZ_SIZE = { 1: 1, 2: 0.45, 3: 3 };         // Cyndraxx, in each part
const WIZ_DMG = { 1: 0.27, 2: 0.24, 3: 0.6 };      // per flame; each part is 100
const WIZ_PTS = { part: 1000, win: 3000, ram: 100, rune: 40, moth: 25 };
const WIZ_RAM = 5;                      // what a boost into his ward does, in part 3
const WIZ_STONES = 5, WIZ_ORBIT = 84;
const WIZ_WARN = 62;                    // frames of warning before witchfire or his hand
const WIZ_LINES = {
  boulder: 'They swell as they fly! Burn the green rune and they shrink!',
  wall: 'He is throwing the whole wall! Through the gap!',
  pillar: 'Witchfire below us! Boost out of it, Cyndraxx!',
  small: 'The crystal on his staff! That is where the spell lives!',
  swat: 'His hand! Up or down, quickly!',
  slam: 'Above us! Boost, Cyndraxx!',
  moth: 'Are those moths? Burn them!',
  half1: 'He is getting tired. Keep at him!',
  big: 'You are as big as the tower! Burn him, or boost right into him!',
  s1: 'Enough! All my life I have made small men large.',
  s2: 'It works the other way, too.',
  s3: 'Cyndraxx, why is everything so big?',
  s4: 'I do not think it is everything, Sarai.',
  g1: 'My crystal! Stop! You do not know what that spell will do without it!',
  g2: 'Oh.',
  g3: 'Hello, little man.',
  e1: 'It is over, Phaeton. Call off your Angel.',
  e2: 'Call her off? Nobody calls her. I only opened the door. She wept her way in.',
  e3: 'And Threnody? He trusted you.',
  e4: 'They all trust me. It is so much easier than making them.',
  e5: 'Wizard. There is a thread on your wrist.',
  e6: 'No. That one is not mine. I hold them. I am the one who holds...',
  e7: 'You never once looked up.',
  e8: 'You tried to burn it. I saw you try.',
  e9: 'That one would not burn.',
  e10: 'Come up, little ones. There is room for you, too.',
  e11: 'Clement is up there with her, Cyndraxx. Above the clouds, where all the threads go.',
  e12: 'Then that is where we are going.'
};

function wizOn() { return !!ret && ret.phase === 'wizard'; }
function wizProgress() { const Z = ret.wiz; return (Z.part - Math.max(0, Z.hp) / 100) / 3; }
function wizSay(key, dur) { if (!ret.said[key]) { ret.said[key] = true; showKhaleesiBanner(WIZ_LINES[key], dur || 220); } }
function wizHome() { return { x: width * 0.76, y: retFloorY() * 0.42 }; }
function wizCrystal() { const Z = ret.wiz, gY = retFloorY(); return { x: width * 0.56 + Math.sin(Z.t * 0.017) * width * 0.03, y: gY * (0.46 + 0.24 * Math.sin(Z.t * 0.011)) }; }
// the pitch of the size-changing spell: up as things grow, down as they shrink
function wizSweep(up, len, vol) {
  if (sound.muted || sound.hidden) return;
  sound.init();
  const c = sound.ctx; if (!c) return;
  const now = c.currentTime, g = c.createGain();
  g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime((vol || 0.2), now + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, now + len);
  g.connect(c.destination);
  [1, 1.5, 2.02].forEach((m, i) => {
    const o = c.createOscillator(); o.type = i ? 'sine' : 'triangle';
    o.frequency.setValueAtTime((up ? 520 : 130) * m, now); o.frequency.exponentialRampToValueAtTime((up ? 65 : 1100) * m, now + len);   // bigger things sound deeper
    o.connect(g); o.start(now); o.stop(now + len + 0.05);
  });
}

// ---- starting a part (1 to 3); lead-in scenes come before 2 and 3 ----
function startWizard(part) {
  retClear();
  ret = { phase: 'wizard', t: 0, rot: 0, cam: 0, scroll: 0, title: 220, fade: 30, cpFlash: part > 1 ? 150 : 0, shake: 0, said: {}, scene: null, wiz: null };
  const h = wizHome();
  ret.wiz = { part: 0, t: 0, hp: 100, hit: 0, x: h.x, y: h.y, tx: h.x, ty: h.y, cast: 0, cool: 100, n: 0, act: null, sz: 1, giant: 0, tiny: 0, flash: 0,
    stones: Array.from({ length: WIZ_STONES }, (_, i) => ({ a: i * Math.PI * 2 / WIZ_STONES, out: 0, seed: i * 7 + 3 })),
    boulders: [], walls: [], pillars: [], moths: [], bolts: [], chips: [], hearts: [], burns: [], hand: null, spot: 0, thread: 0, lift: 0, kneel: 0 };
  wizPart(part);
  state = 'PLAYING';
  updateHeartsDisplay();
}
function wizPart(part) {
  const Z = ret.wiz;
  Z.part = part; Z.hp = 100; Z.cool = part === 1 ? 110 : 80; Z.n = 0; Z.act = null; Z.hand = null; Z.cast = 0; Z.shownHp = 100;
  Z.sz = WIZ_SIZE[part]; Z.giant = part === 2 ? 1 : 0; Z.tiny = part === 3 ? 1 : 0;
  Z.boulders = []; Z.walls = []; Z.pillars = []; Z.moths = []; Z.bolts = [];
  flames = [];
  lives = maxLives; updateHeartsDisplay();        // every part begins with his hearts refilled
  ret.title = 220;
  retCheckpoint = { phase: 'wizard', part: part };
  isHoldingAction = false; holdTimer = 0; invulnerableTimer = 60;
  dragon.velocity = -2; dragon.vx = 0;
  if (part === 3) { Z.x = width * 0.75; Z.y = retFloorY() * 0.4; Z.tx = Z.x; Z.ty = Z.y; }
  updateLevelBadgeUI();
}

// ---- the fight ----
function wizHit(fromX) {
  if (invulnerableTimer > 0 || ret.wiz.part === 3) return false;
  triggerHit();
  dragon.vx += fromX > dragon.x ? -3 : 3;
  return true;
}
function updateWizard() {
  const Z = ret.wiz, gY = retFloorY(), r = Z.part === 1 ? 14 : 8;
  retTick(); Z.t++;
  ret.scroll += 0.6; ret.rot -= 0.008;
  if (Z.hit > 0) Z.hit--;
  if (Z.flash > 0) Z.flash -= 0.04;

  if (Z.part === 3) {                      // a giant: slow and heavy, at the left
    dragon.velocity = Math.max(-5, Math.min(5, dragon.velocity + dragon.gravity * 0.8));
    dragon.y += dragon.velocity;
    if (isHoldingAction) {                 // the boost: a heavy lunge across the screen, and back to his place
      holdTimer++;
      if (holdTimer > 4 && holdTimer < 45) {
        dragon.vx += width * 0.0026; dragon.wingState = 0.8; sound.whoosh();
        if (holdTimer === 5) ret.shake = Math.max(ret.shake, 4);
        particles.push({ x: dragon.x - 50, y: dragon.y + (Math.random() - 0.5) * 90, vx: -5 - Math.random() * 4, vy: 0, size: 3 + Math.random() * 3, life: 16, color: 'rgba(200,235,225,0.7)' });
      }
    }
    dragon.x += dragon.vx; dragon.vx *= 0.9;
    dragon.x += (width * 0.2 - dragon.x) * 0.045;
    dragon.x = Math.min(width * 0.62, dragon.x);
    if (dragon.y > gY * 0.82) { dragon.y = gY * 0.82; dragon.velocity = Math.min(0, dragon.velocity); }
    if (dragon.y < gY * 0.16) { dragon.y = gY * 0.16; dragon.velocity = Math.max(0, dragon.velocity); }
  } else {
    retFly(dragon.baseX);                  // the same flight as the castle levels
    if (dragon.y < r) { dragon.y = r; if (dragon.velocity < 0) dragon.velocity = 0; }
    if (dragon.y > gY - r) { dragon.y = gY - r; wizHit(dragon.x); dragon.velocity = -7.5; }
  }
  if (state !== 'PLAYING') return;
  wizFlameSize();
  if (Z.part === 1) wizCrown(); else if (Z.part === 2) wizSmall(); else wizBig();
  if (state !== 'PLAYING') return;

  Z.hearts.forEach(h => { h.t++; h.x -= 1.1; h.y += Math.sin(h.t * 0.05) * 0.8; if (Math.hypot(h.x - dragon.x, h.y - dragon.y) < 18 + 18 * Z.sz) { h.dead = true; retHeart(h.x, h.y); } });
  Z.hearts = Z.hearts.filter(h => !h.dead && h.x > -30);
  Z.chips.forEach(c => { c.x += c.vx; c.y += c.vy; c.vy += 0.2; c.a += c.va; });
  Z.chips = Z.chips.filter(c => c.y < height + 40);
  Z.shownHp += (Z.hp - Z.shownHp) * 0.12;
  if (Z.hp <= 0) wizPartDone();
}
// his breath is as big as he is: new flames start at the mouth of a small or a huge dragon
function wizFlameSize() {
  const k = ret.wiz.sz;
  flames.forEach(f => {
    if (f.wz) return; f.wz = true;
    if (k === 1) return;
    f.x = dragon.x + (f.x - dragon.x) * k; f.y = dragon.y + (f.y - dragon.y) * k;
    f.size *= k < 1 ? 0.55 : 2.4;
    if (k > 1) { f.gravity = 0.05; f.vy *= 1.4; }
  });
}
function wizHurt(n, x, y) {
  const Z = ret.wiz, was = Z.hp;
  Z.hp -= n; Z.hit = 8;
  if (Math.random() < 0.4) particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, size: 2 + Math.random() * 3, life: 16, color: Math.random() < 0.5 ? '#b8ffd8' : '#ffd45e' });
  if (was > 50 && Z.hp <= 50 && Z.part < 3) {    // half way: a heart drifts by
    Z.hearts.push({ x: width + 20, y: retFloorY() * 0.45, t: 0 });
    if (Z.part === 1) wizSay('half1');
  }
}
function wizChips(x, y, n, sp) {
  for (let i = 0; i < n; i++) ret.wiz.chips.push({ x: x, y: y, vx: (Math.random() - 0.5) * (sp || 6), vy: -Math.random() * (sp || 6), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, r: 3 + Math.random() * 7 });
}

// ---- part 1: the crown ----
function wizStone(s) {                    // where a stone of the crown is, orbiting him
  const Z = ret.wiz;
  return { x: Z.x + Math.cos(s.a) * WIZ_ORBIT * 0.86, y: Z.y - 34 + Math.sin(s.a) * WIZ_ORBIT, r: 19 * (1 - s.out) };
}
function wizCrown() {
  const Z = ret.wiz, gY = retFloorY(), hard = Z.hp < 50, home = wizHome();
  Z.x += (home.x + Math.sin(Z.t * 0.012) * width * 0.04 - Z.x) * 0.05;
  if (Z.t % 170 === 0) Z.ty = gY * (0.28 + Math.random() * 0.42);
  Z.y += (Z.ty - Z.y) * 0.022;
  Z.cast += ((Z.act ? 1 : 0) - Z.cast) * 0.1;
  Z.stones.forEach(s => { s.a += hard ? 0.026 : 0.019; if (s.back > 0) s.back--; else if (s.out > 0) s.out = Math.max(0, s.out - 0.03); });

  // what he does next
  if (!Z.act && --Z.cool <= 0) {
    const cyc = hard ? ['boulders', 'pillars', 'wall', 'boulders', 'wall', 'pillars'] : ['boulders', 'wall', 'boulders', 'pillars'];
    Z.act = { k: cyc[Z.n++ % cyc.length], t: 0 };
    wizSay(Z.act.k === 'boulders' ? 'boulder' : Z.act.k === 'wall' ? 'wall' : 'pillar');
  }
  if (Z.act) {
    const A = Z.act; A.t++;
    let end = 150;
    if (A.k === 'boulders') {
      if (A.t === 24 || (A.t === 78) || (hard && A.t === 130)) {
        const s = Z.stones.find(s => s.out === 0) || Z.stones[0], p = wizStone(s);
        s.out = 1; s.back = 170;
        const T = 118, tx = dragon.x, ty = Math.max(40, Math.min(gY - 40, dragon.y));
        Z.boulders.push({ x: p.x, y: p.y, vx: (tx - p.x) / T, vy: (ty - p.y) / T, r: 12, hp: 3, small: 0, a: 0, seed: s.seed, t: 0 });
        wizSweep(true, 0.9, 0.12);
      }
      end = hard ? 190 : 150;
    } else if (A.k === 'wall') {
      if (A.t === 10 || (hard && A.t === 110)) {
        const last = A.gap === undefined ? dragon.y : A.gap;
        A.gap = Math.max(gY * 0.22, Math.min(gY * 0.76, last + (Math.random() < 0.5 ? -1 : 1) * (70 + Math.random() * 110)));
        Z.walls.push({ x: width * 0.60, gap: A.gap, h: 176, t: 0, v: 0 });
        sound.stoneGrind();
      }
      end = hard ? 215 : 130;
    } else {
      if (A.t === 8 || (hard && A.t === 120)) { Z.pillars.push({ x: dragon.baseX, w: Math.min(32, width * 0.085), t: 0 }); sound.magicShimmer(0.7, 0.15); }
      end = hard ? 225 : 120;
    }
    if (A.t >= end) { Z.act = null; Z.cool = hard ? 34 : 56; }
  }

  // the swelling stones
  Z.boulders.forEach(b => {
    b.t++; b.a += 0.03; b.x += b.vx; b.y += b.vy;
    if (b.small) { b.r = Math.max(5, b.r * 0.86); b.vy += 0.2; } else b.r = Math.min(58, 12 + b.t * 0.42);
    if (!b.small && Math.hypot(b.x - dragon.x, b.y - dragon.y) < b.r + 10 && wizHit(b.x)) wizChips(dragon.x, dragon.y, 6);
  });
  Z.boulders = Z.boulders.filter(b => b.x > -80 && b.y < height + 60);
  // the walls
  Z.walls.forEach(w => {
    w.t++;
    if (w.t > 58) { w.v = Math.min(4.2, w.v + 0.12); w.x -= w.v; if (w.t === 59) sound.whoosh(); }
    if (w.t > 40 && Math.abs(w.x - dragon.x) < 22 + 10 && Math.abs(dragon.y - w.gap) > w.h / 2 - 10 && wizHit(w.x)) wizChips(dragon.x, dragon.y, 6);
  });
  Z.walls = Z.walls.filter(w => w.x > -50);
  wizPillars();
  // his stones and his robe push back, but do not hurt
  Z.stones.forEach(s => { const p = wizStone(s); if (p.r > 8 && Math.hypot(p.x - dragon.x, p.y - dragon.y) < p.r + 13) { dragon.vx = -7; sound.bonk(); } });
  if (dragon.x > Z.x - 40) dragon.vx = -7;
  if (state !== 'PLAYING') return;

  flames.forEach(f => {
    if (f.life <= 0) return;
    for (const b of Z.boulders) if (!b.small && Math.hypot(f.x - b.x, f.y - b.y) < b.r + 8) {
      f.life = 0;
      if (--b.hp <= 0) {
        b.small = 1; b.vx *= 0.5; b.vy = -2; wizSweep(false, 0.35, 0.14);
        const p = addScore(WIZ_PTS.rune); retText(b.x - 20, b.y - 20, 'SHRUNK! +' + p.totalPts, '#b8ffd8');
      }
      return;
    }
    for (const w of Z.walls) if (Math.abs(f.x - w.x) < 24 && Math.abs(f.y - w.gap) > w.h / 2) { f.life = 0; return; }
    for (const s of Z.stones) { const p = wizStone(s); if (p.r > 8 && Math.hypot(f.x - p.x, f.y - p.y) < p.r + 5) { f.life = 0; if (Math.random() < 0.4) particles.push({ x: f.x, y: f.y, vx: -2 * Math.random(), vy: (Math.random() - 0.5) * 4, size: 2, life: 12, color: '#cfe0dc' }); return; } }
    if (Math.abs(f.x - Z.x) < 26 && f.y > Z.y - 96 && f.y < Z.y + 8) { f.life = 0; wizHurt(WIZ_DMG[1], f.x, f.y); }
  });
}
function wizPillars() {
  const Z = ret.wiz;
  Z.pillars.forEach(p => {
    p.t++;
    if (p.t === WIZ_WARN) { sound.fireRoar(); ret.shake = 5; }
    if (p.t > WIZ_WARN && p.t < WIZ_WARN + 24 && Math.abs(dragon.x - p.x) < p.w + 4) wizHit(p.x - 1);
  });
  Z.pillars = Z.pillars.filter(p => p.t < WIZ_WARN + 44);
}

// ---- part 2: small ----
function wizSmall() {
  const Z = ret.wiz, gY = retFloorY(), hard = Z.hp < 50, C = wizCrystal();
  if (Z.t % 10 === 0) wizSay('small', 260);
  if (!Z.hand && --Z.cool <= 0) {
    const cyc = hard ? ['swat', 'moths', 'slam', 'swat', 'slam', 'moths'] : ['swat', 'slam', 'moths'], k = cyc[Z.n++ % cyc.length];
    if (k === 'moths') {
      for (let i = 0; i < (hard ? 4 : 3); i++) Z.moths.push({ x: C.x + 20 + i * 26, y: C.y - 40 + i * 34, hp: 2, t: i * 40, ph: i * 2 });
      Z.cool = hard ? 110 : 140;
      wizSay('moth');
    } else { Z.hand = { k: k, t: 0, y: dragon.y, x: dragon.baseX }; wizSay(k); }
  }
  const H = Z.hand;
  if (H) {
    H.t++;
    const warn = hard ? 52 : WIZ_WARN;
    if (H.k === 'swat' && H.t < warn - 26) H.y += (dragon.y - H.y) * 0.12;     // it tracks him, then its path is set
    H.y = Math.max(50, Math.min(gY - 50, H.y));
    H.warn = warn;
    H.out = H.t < warn ? 0 : H.t < warn + 12 ? (H.t - warn) / 12 : H.t < warn + 30 ? 1 : Math.max(0, 1 - (H.t - warn - 30) / 26);
    if (H.t === warn) sound.whoosh();
    if (H.t === warn + 11) { ret.shake = 10; sound.collapseBoom(); if (H.k === 'slam') wizChips(H.x, gY, 8, 9); }
    if (H.t > warn + 5 && H.t < warn + 28) {
      const hit = H.k === 'swat' ? Math.abs(dragon.y - H.y) < 44 : Math.abs(dragon.x - H.x) < 44;
      if (hit) wizHit(H.k === 'slam' ? H.x - 1 : width);
    }
    if (H.t > warn + 58) { Z.hand = null; Z.cool = hard ? 40 : 66; }
  }
  Z.moths.forEach(m => {
    m.t++;
    const dx = dragon.x - m.x, dy = dragon.y - m.y, d = Math.hypot(dx, dy) || 1;
    m.x += dx / d * 1.5 + Math.sin(m.t * 0.07 + m.ph) * 1.1; m.y += dy / d * 1.3 + Math.cos(m.t * 0.09 + m.ph) * 2.2;
    if (d < 24 && wizHit(m.x)) m.dead = true;
    if (m.t > 700) m.dead = true;
  });
  if (state !== 'PLAYING') return;
  if (dragon.x > width * 0.64) dragon.vx = -6;                // his robe is a cliff
  flames.forEach(f => {
    if (f.life <= 0) return;
    for (const m of Z.moths) if (!m.dead && Math.hypot(f.x - m.x, f.y - m.y) < 24) {
      f.life = 0;
      if (--m.hp <= 0) { m.dead = true; const p = addScore(WIZ_PTS.moth); retText(m.x - 14, m.y - 18, '+' + p.totalPts, '#ffe0a0'); for (let i = 0; i < 14; i++) particles.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, size: 2 + Math.random() * 3, life: 26, color: i % 2 ? '#ff9f43' : '#e8dcc0' }); }
      return;
    }
    if (Math.hypot(f.x - C.x, f.y - C.y) < 38) { f.life = 0; wizHurt(WIZ_DMG[2], f.x, f.y); }
    else if (f.x > width * 0.8) f.life = 0;
  });
  Z.moths = Z.moths.filter(m => !m.dead);
}

// ---- part 3: huge ----
const WIZ_SPOTS = [[0.75, 0.40], [0.88, 0.22], [0.64, 0.58], [0.90, 0.66], [0.66, 0.26], [0.82, 0.50]];
function wizBig() {
  const Z = ret.wiz, gY = retFloorY();
  if (Z.t % 10 === 0) wizSay('big', 240);
  if (--Z.cool <= 0) {                      // off to somewhere else
    let n; do { n = Math.floor(Math.random() * WIZ_SPOTS.length); } while (n === Z.spot);
    Z.spot = n; Z.tx = width * WIZ_SPOTS[n][0]; Z.ty = gY * WIZ_SPOTS[n][1]; Z.cool = 75 + Math.random() * 35; Z.run = 0;
    sound.vineSnap();
  }
  Z.x += (Z.tx - Z.x) * 0.11; Z.y += (Z.ty - Z.y) * 0.11;
  // a boost can ram him: the ward rings like a bell and he is knocked away
  if (Z.ram > 0) Z.ram--;
  if (!(Z.ram > 0) && dragon.vx > 2 && Z.x > dragon.x && Z.x - dragon.x < 125 && Math.abs(Z.y - 18 - dragon.y) < 85) {
    Z.ram = 50; Z.cool = 0; ret.shake = 12; Z.flash = 0.25;
    sound.bonk(); wizChips(Z.x, Z.y, 5, 8);
    wizHurt(WIZ_RAM, Z.x, Z.y - 18);
    const p = addScore(WIZ_PTS.ram); retText(Z.x - 30, Z.y - 60, 'BONK! +' + p.totalPts, '#ffe08a');
  }
  // his furious little spells
  if (Z.t % 34 === 0) Z.bolts.push({ x: Z.x - 8, y: Z.y - 22 });
  Z.bolts.forEach(b => {
    const dx = dragon.x + 40 - b.x, dy = dragon.y - b.y, d = Math.hypot(dx, dy);
    b.x += dx / d * 5; b.y += dy / d * 5;
    if (d < 34) { b.dead = true; retText(b.x - 10, b.y - 10, 'TINK', '#b8ffd8'); particles.push({ x: b.x, y: b.y, vx: 1, vy: -1, size: 3, life: 12, color: '#7dffb0' }); }
  });
  Z.bolts = Z.bolts.filter(b => !b.dead);
  flames.forEach(f => {
    if (f.life <= 0) return;
    if (Math.hypot(f.x - Z.x, f.y - (Z.y - 18)) < 56) {
      f.life = 0; wizHurt(WIZ_DMG[3], f.x, f.y);
      if (++Z.run >= 14) Z.cool = Math.min(Z.cool, 4);        // burned out of his hiding place
    } else if (f.x > width * 0.70 && f.y > gY * 0.64) {         // his tower catches fire
      f.life = 0; if (Z.burns.length < 14 && Math.random() < 0.3) Z.burns.push({ x: f.x / width, y: f.y / gY, s: Math.random() * 9 }); if (Math.random() < 0.15) wizChips(f.x, f.y, 1, 4);
    }
  });
}

function wizPartDone() {
  const Z = ret.wiz, p = addScore(Z.part === 3 ? WIZ_PTS.win : WIZ_PTS.part);
  wizScene(Z.part === 1 ? 'shrink' : Z.part === 2 ? 'swell' : 'end');
  Z.boulders = []; Z.walls = []; Z.pillars = []; Z.moths = []; Z.bolts = []; Z.hearts = []; Z.hand = null; Z.act = null;
  floatingTexts = [];
  retText(width / 2 - 60, height * 0.36, (Z.part === 3 ? 'PHAETON DEFEATED +' : '+') + p.totalPts);
}

// ---- the scenes ----
function wizSteps(kind) {
  const L = WIZ_LINES;
  if (kind === 'shrink') return [{ say: 'PHAE', text: L.s1 }, { say: 'PHAE', text: L.s2 }, { act: 'shrink', frames: 150, noSkip: true }, { say: 'SARAI', text: L.s3 }, { say: 'CYN', text: L.s4 }, { act: 'part', n: 2, frames: 2, noSkip: true }];
  if (kind === 'swell') return [{ act: 'crack', frames: 70, noSkip: true }, { say: 'PHAE', text: L.g1 }, { act: 'swell', frames: 190, noSkip: true }, { say: 'PHAE', text: L.g2 }, { say: 'CYN', text: L.g3 }, { act: 'part', n: 3, frames: 2, noSkip: true }];
  return [{ act: 'burst', frames: 160, noSkip: true }, { say: 'SARAI', text: L.e1 }, { say: 'PHAE', text: L.e2 }, { say: 'SARAI', text: L.e3 }, { say: 'PHAE', text: L.e4 },
    { act: 'thread', frames: 130, noSkip: true }, { say: 'CYN', text: L.e5 }, { say: 'PHAE', text: L.e6 }, { say: 'CYN', text: L.e7 }, { act: 'taken', frames: 230, noSkip: true },
    { say: 'SARAI', text: L.e8 }, { say: 'CYN', text: L.e9 }, { say: 'WEEP', text: L.e10 }, { say: 'SARAI', text: L.e11 }, { say: 'CYN', text: L.e12 }, { act: 'ascent', frames: 70, noSkip: true }];   // the climb (ascent.js)
}
function wizScene(kind) {
  state = 'RETURN';
  isHoldingAction = false; holdTimer = 0; flames = []; invulnerableTimer = 0; khaleesiBannerTimer = 0;
  ret.title = 0;
  ret.scene = { kind: kind, steps: wizSteps(kind), i: 0, t: 0, typed: 0, clock: 0, buttons: null, fade: 0 };
  wizEnter(retStep());
}
function wizEnter(s) {
  if (s.act === 'shrink') wizSweep(false, 2.2, 0.3);
  else if (s.act === 'crack') sound.glassShatter();
  else if (s.act === 'swell') wizSweep(true, 2.8, 0.35);
  else if (s.act === 'burst') { sound.glassShatter(); ret.wiz.flash = 1; }
  else if (s.act === 'thread') sound.magicShimmer(2.2, 0.3);
  else if (s.act === 'part') { ret.scene = null; state = 'PLAYING'; wizPart(s.n); }
  else if (s.act === 'ascent') sound.teleportWhoosh();
}
function updateWizScene(S, s) {
  if (s.act === 'ascent' && S.t >= 68) { startAscent(true); return; }
  const Z = ret.wiz, gY = retFloorY(), u = s.frames ? Math.min(1, S.t / s.frames) : 0, e = forEase(u), h = wizHome();
  Z.t++; ret.scroll += 0.6; ret.rot -= 0.008;
  if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.025);
  Z.chips.forEach(c => { c.x += c.vx; c.y += c.vy; c.vy += 0.2; c.a += c.va; }); Z.chips = Z.chips.filter(c => c.y < height + 40);
  Z.stones.forEach(q => { q.a += 0.012; q.out = Math.max(0, q.out - 0.03); });
  const big = Z.sz > 1.5;
  dragon.x += (width * (big ? 0.2 : 0.22) - dragon.x) * 0.06; dragon.y += (gY * 0.5 + Math.sin(S.clock * 0.05) * 7 - dragon.y) * 0.07;
  dragon.velocity = 0; if (S.clock % 30 === 0) dragon.wingState = 1;
  Z.cast = Math.max(0, Z.cast - 0.03);
  if (S.kind === 'shrink') {
    Z.x += (h.x - Z.x) * 0.05; Z.y += (h.y - Z.y) * 0.05;
    if (s.act === 'shrink') {
      Z.cast = 1;
      const k = forEase((S.t - 40) / 100);
      Z.sz = 1 + (WIZ_SIZE[2] - 1) * k; Z.giant = k;
      if (S.t === 40) { Z.flash = 0.8; ret.shake = 10; }
    }
  } else if (S.kind === 'swell') {
    if (s.act === 'crack') Z.crack = u;
    if (s.act === 'swell') {
      const k = forEase((S.t - 20) / 150);
      Z.giant = Math.max(0, 1 - k * 1.5); Z.tiny = forEase((S.t - 70) / 90); Z.sz = WIZ_SIZE[2] + (WIZ_SIZE[3] - WIZ_SIZE[2]) * k;
      if (S.t === 20) { Z.flash = 1; ret.shake = 14; sound.collapseBoom(); }
      Z.x = width * 0.75; Z.y = gY * 0.4;
    }
  } else {
    if (s.act === 'burst') {                // every spell he ever cast comes undone, and they are the size they were
      const k = forEase((S.t - 30) / 110);
      Z.sz = WIZ_SIZE[3] + (1 - WIZ_SIZE[3]) * k; Z.tiny = 1 - k; Z.kneel = k; Z.burns = k > 0.5 ? [] : Z.burns;
      if (S.t === 30) wizSweep(false, 1.6, 0.25);
    }
    Z.x += (width * 0.72 - Z.x) * 0.06; if (!Z.lift) Z.y += (gY * 0.58 - Z.y) * 0.06;
    if (s.act === 'thread') Z.thread = e;
    if (s.act === 'taken') {                // he tries to burn it
      if (S.t > 20 && S.t < 110 && S.t % 5 === 0) {
        if (S.t % 30 === 0) sound.fireRoar();
        const m = dragonMouthOffset(), tx = Z.x - 12, ty = Z.y - 150 - Z.lift, a = Math.atan2(ty - dragon.y, tx - dragon.x);
        flames.push({ x: dragon.x + m.x, y: dragon.y + m.y, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, dragX: 1, gravity: 0, size: 18, life: 26, maxLife: 60, color: S.t % 10 ? '#ff9f43' : '#f1c40f', shotId: 0 });
      }
      Z.hot = S.t > 34 && S.t < 120 ? 1 : 0;
      if (S.t > 70) Z.lift += 0.4 + (S.t - 70) * 0.09;
      if (S.t === 70) { sound.angelCry(); ret.shake = 6; }
    }
  }
  if (s.act === 'part' || s.act === 'finish') return;
}

// debug: Shift+Q the fight, Shift+S small, Shift+L huge, Shift+Y his end
function wizDebugKey(code) {
  resetGame();
  startWizard(code === 'KeyQ' ? 1 : code === 'KeyS' ? 2 : 3);
  if (code === 'KeyY') { ret.wiz.hp = 0; wizPartDone(); }
}
