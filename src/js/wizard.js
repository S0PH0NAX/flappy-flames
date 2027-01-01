// wizard.js — the fight with Phaeton, straight after the climb (return.js): at the crown of his tower, then the chase.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// Part of the return to the castle: ret.phase is 'wizard', its state in ret.wiz (Z). Play is state 'PLAYING', the scenes
// between the parts state 'RETURN' (wizSteps(), lines WIZ_LINES). Phaeton is a scholar of spells, and moves things with
// his mind.
//   1 the crown: he floats behind the turning stones of his broken crown. He throws stones that swell as they fly (burn
//     the green rune and they shrink to pebbles), sweeps walls of them across with one gap, and calls witchfire up from
//     below, which has to be boosted out of. Fire hurts him here.
//   2 the chase ('flee' scene first): he wards himself and flees through the castle at a furious speed, and Cyndraxx
//     gives chase (Z.v, WIZ_CH_SPEED) between towers that cost a heart, like a castle level with no other enemies. He
//     tears towers out of the ground and hurls their rubble back (wizHurl(), Z.rocks), and casts like Queen Seluna:
//     bolts that lock on (Z.marks), drifting orbs of witchfire, fans of bolts (Z.spells), and great circles of glyphs
//     that swell and burst (Z.blasts, WIZ_BLAST_FUSE), which cannot be reflected. He walks on glyphs in the air (Z.steps). His ward turns fire. Only his
//     own spells can hurt him: holding the boost raises Seluna's mirror (seluMirror) as a spell shield for a moment
//     (wizMirror(), WIZ_SHIELD_MAX, then WIZ_SHIELD_COOL), and a spell that touches it flies back at him (WIZ_REF).
//     Without the mirror the chase cannot be won: his last heart starts the 'helpless' scene, Cyndraxx's death, and the
//     game ends there (retFinish('helpless')), with no game over and no checkpoint.
// The end ('end' scene): his ward breaks, a thread of the Angel winds round him, Cyndraxx burns it through, Sarai
// spares him, and he and King Creon ride away north; then the climb through the clouds (ascent.js).
// RESTART after a game over begins the part again (retCheckpoint { phase: 'wizard', part, hp }).

RET_CODES.wizard = 25;                  // save-code level character "P"
const WIZ_DMG = 0.27;                   // a flame, at the crown; the crown is 100
const WIZ_PTS = { part: 1000, win: 3000, rune: 40, reflect: 25, orb: 15, rock: 10 };
const WIZ_STONES = 5, WIZ_ORBIT = 84;
const WIZ_WARN = 62;                    // frames of warning before witchfire
const WIZ_CH_SPEED = 6.2;               // the chase: how fast the castle goes by
const WIZ_REF = { bolt: 8, orb: 6, fan: 3 };   // what one of his spells does to him when the mirror sends it back
const WIZ_SHIELD_MAX = 48;              // frames of a held boost the mirror stays up
const WIZ_SHIELD_COOL = 26;             // and before it can be raised again
const WIZ_SHIELD_R = 34;
const WIZ_BLAST_FUSE = 84;             // frames a great circle swells before it bursts
const WIZ_TITLES = { 1: ['PHAETON THE WIZARD', 'Fire between the turning stones'], get 2() { return ['THE CHASE', seluMirror ? 'Hold the boost to raise the mirror' : 'Catch him if you can']; } };
const WIZ_LINES = {
  boulder: 'They swell as they fly! Burn the green rune and they shrink!',
  wall: 'He is throwing the whole wall! Through the gap!',
  pillar: 'Witchfire below us! Boost out of it, Cyndraxx!',
  half1: 'He is getting tired. Keep at him!',
  r1: 'Enough. You will not touch me again.',
  r2: 'A crown of stones is a poor place to fight a dragon. Follow me, if you can keep up. The castle is full of things to throw.',
  r3: 'He is getting away! After him, Cyndraxx!',
  r4: 'My fire only splashes off his ward. But Seluna\'s mirror showed Clement what hid inside him. It turns magic back.',
  r5: 'The mirror! Hold the boost to raise it, and let his own spells strike him!',
  r4n: 'My fire only splashes off his ward. How do I hurt a wizard?',
  ward: 'Fire will not get through his ward!',
  bolt: 'He has marked us! Raise the mirror!',
  boltN: 'He has marked us! Dodge it!',
  orbs: 'Witchfire! Burn it, or send it back with the mirror!',
  orbsN: 'Witchfire! Burn it before it reaches us!',
  hurl: 'He is tearing the towers apart! Burn the stones or dodge them!',
  blast: 'The mirror cannot turn that one! Get out of the circles!',
  first: 'His own spell! It cracked his ward!',
  half2: 'His ward is breaking! Keep sending them back!',
  e1: 'My ward. Broken by my own spells. How very elegant.',
  e2: 'No. Not me! I will not hang from a thread like a doll!',
  e3: 'Come up, little one. There is room for you, too.',
  e4: 'Cyndraxx, the thread! Burn it!',
  e5: 'Even you, hateful man, should not be enslaved.',
  e6: 'You could have let it take me. I would have let it take you. I do not understand you.',
  e7: 'No. You never did. Take your king and go, Phaeton.',
  e8: 'Phaeton! The horses! We ride north to my brother, tonight!',
  m1: 'I did not want to see them enslaved to the Angel that Weeps, but these are cowardly, corrupt men who will only seek to amass power by any means if we let them live.',
  m2: 'Your will is my command, Sarai.',
  m3: 'Mercy! Mercy, Dragon Queen! Spare us and we will serve you all our days!',
  m4: 'Spare us, and I swear to serve you. My knowledge is yours, every page of it.',
  m5: 'Their lives are in my jaws.',
  k1: 'It is done. They will never rule anyone again.',
  k2: 'They would have been good vessels for the seed of the Angel.',
  s1: 'Ride north and keep your oath. Break it, and he will find you.',
  s2: 'No matter. I will find them and use them as hosts to bring forth the Angel that Weeps.',
  c1: 'Clement! He is alive, and her threads are still in him.',
  c2: 'Come then, dragon. My angels have been waiting for you.',
  c3: 'He is flying away toward the clouds! After him, Cyndraxx!',
  d1: 'Cyndraxx! No, no, get up!',
  d2: 'A dragon is only a large animal, girl. I did tell the king.',
  d3: 'I\'m helpless against magic. I wish I had a wizard as an ally.'
};
// the storybook picture as he flees into the castle (step { act: 'story' }, drawn by drawReturnScene())
const WIZ_STORY = { src: 'assets/images/phaeton_hurls.jpg', cap: 'Phaeton tears a tower apart with his magic and hurls the stones.', frames: 540, img: new Image() };
WIZ_STORY.img.src = WIZ_STORY.src;
const WIZ_DEATH_CARD = ['CYNDRAXX IS DEAD', 'No fire can burn through a ward.'];

function wizOn() { return !!ret && ret.phase === 'wizard'; }
function wizProgress() { const Z = ret.wiz; return (Z.part - Math.max(0, Z.hp) / 100) / 2; }
function wizSay(key, dur) { if (!ret.said[key]) { ret.said[key] = true; showKhaleesiBanner(WIZ_LINES[key], dur || 220); } }
function wizHome() { return { x: width * 0.76, y: retFloorY() * 0.42 }; }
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

// ---- starting a part: 1 the crown, 2 the chase (hp: where a checkpoint resumes it) ----
function startWizard(part, hp) {
  retClear();
  ret = { phase: 'wizard', t: 0, rot: 0, cam: 0, scroll: 0, title: 220, fade: 30, cpFlash: part > 1 ? 150 : 0, shake: 0, said: {}, scene: null, wiz: null };
  const h = wizHome();
  ret.wiz = { part: 0, t: 0, hp: 100, hit: 0, x: h.x, y: h.y, tx: h.x, ty: h.y, cast: 0, cool: 100, n: 0, act: null, flash: 0, wardK: part > 1 ? 1 : 0,
    stones: Array.from({ length: WIZ_STONES }, (_, i) => ({ a: i * Math.PI * 2 / WIZ_STONES, out: 0, seed: i * 7 + 3 })),
    boulders: [], walls: [], pillars: [], chips: [], hearts: [],
    v: 0, towers: [], nextTower: 0, spells: [], marks: [], rocks: [], blasts: [], steps: [], foot: false, mon: false, mk: 0, mcool: 0, ambient: 80, refs: 0,
    thread: 0, coil: 0, lift: 0, snap: 0, kneel: 0, horse: null, dead: 0, dark: 0 };
  wizPart(part, hp);
  state = 'PLAYING';
  updateHeartsDisplay();
}
function wizPart(part, hp) {
  const Z = ret.wiz;
  Z.part = part; Z.hp = hp || 100; Z.shownHp = Z.hp; Z.cool = part === 1 ? 110 : 150; Z.n = 0; Z.act = null; Z.cast = 0;
  Z.boulders = []; Z.walls = []; Z.pillars = []; Z.spells = []; Z.marks = []; Z.rocks = []; Z.blasts = []; Z.steps = [];
  flames = [];
  lives = maxLives; updateHeartsDisplay();        // every part begins with his hearts refilled
  ret.title = 220;
  retCheckpoint = { phase: 'wizard', part: part, hp: Z.hp };
  isHoldingAction = false; holdTimer = 0; invulnerableTimer = 60;
  dragon.velocity = -2; dragon.vx = 0;
  if (part === 2) {
    Z.v = WIZ_CH_SPEED; Z.wardK = 1; Z.x = width * 0.8; Z.y = retFloorY() * 0.4; Z.tx = Z.x; Z.ty = Z.y;
    ret.scroll = 0; Z.towers = []; Z.nextTower = width * 0.9; ret.fade = 30;
    Z.said50 = Z.hp <= 50; Z.said66 = Z.hp <= 66; Z.said33 = Z.hp <= 33;
    dragon.x = dragon.baseX; dragon.y = retFloorY() * 0.4;
  }
  updateLevelBadgeUI();
}

// ---- the fight ----
function wizHit(fromX) {
  if (invulnerableTimer > 0) return false;
  const Z = ret.wiz;
  if (Z.part === 2 && !seluMirror && lives <= 1) {        // without the mirror there is no winning: his death, and the end
    lives = 0; updateHeartsDisplay(); sound.knightHit();
    wizScene('helpless');
    return true;
  }
  triggerHit();
  dragon.vx += fromX > dragon.x ? -3 : 3;
  return true;
}
function updateWizard() {
  const Z = ret.wiz, gY = retFloorY(), r = 14;
  retTick(); Z.t++;
  if (Z.part === 2) { ret.scroll += Z.v; backgroundParallaxX += Z.v * 0.1; }
  else { ret.scroll += 0.6; ret.rot -= 0.008; }
  if (Z.hit > 0) Z.hit--;
  if (Z.flash > 0) Z.flash -= 0.04;
  retFly(dragon.baseX);                    // the same flight as the castle levels
  if (dragon.y < r) { dragon.y = r; if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y > gY - r) { dragon.y = gY - r; wizHit(dragon.x); dragon.velocity = -7.5; }
  if (state !== 'PLAYING') return;
  if (Z.part === 1) wizCrown(); else { wizMirror(); wizChase(); }
  if (state !== 'PLAYING') return;

  Z.hearts.forEach(h => { h.t++; h.x -= Z.part === 2 ? 2.2 : 1.1; h.y += Math.sin(h.t * 0.05) * 0.8; if (Math.hypot(h.x - dragon.x, h.y - dragon.y) < 36) { h.dead = true; retHeart(h.x, h.y); } });
  Z.hearts = Z.hearts.filter(h => !h.dead && h.x > -30);
  Z.chips.forEach(c => { c.x += c.vx - (Z.part === 2 ? Z.v * 0.5 : 0); c.y += c.vy; c.vy += 0.2; c.a += c.va; });
  Z.chips = Z.chips.filter(c => c.y < height + 40 && c.x > -60);
  Z.shownHp += (Z.hp - Z.shownHp) * 0.12;
  if (Z.hp <= 0) wizPartDone();
}
function wizHurt(n, x, y) {
  const Z = ret.wiz, was = Z.hp;
  Z.hp -= n; Z.hit = 8;
  if (Math.random() < 0.4) particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, size: 2 + Math.random() * 3, life: 16, color: Math.random() < 0.5 ? '#b8ffd8' : '#ffd45e' });
  if (Z.part === 1 && was > 50 && Z.hp <= 50) { Z.hearts.push({ x: width + 20, y: retFloorY() * 0.45, t: 0 }); wizSay('half1'); }
  if (Z.part === 2) {
    [66, 33].forEach(m => { if (was > m && Z.hp <= m) Z.hearts.push({ x: width + 20, y: retFloorY() * (0.3 + Math.random() * 0.3), t: 0 }); });
    if (was > 50 && Z.hp <= 50) { wizSay('half2'); retCheckpoint = { phase: 'wizard', part: 2, hp: 50 }; ret.cpFlash = 150; }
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
    if (Math.abs(f.x - Z.x) < 26 && f.y > Z.y - 96 && f.y < Z.y + 8) { f.life = 0; wizHurt(WIZ_DMG, f.x, f.y); }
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

// ---- part 2: the chase ----
// the mirror: up while the boost is held, for WIZ_SHIELD_MAX frames at most
function wizMirror() {
  const Z = ret.wiz;
  if (Z.mcool > 0) Z.mcool--;
  const want = seluMirror && isHoldingAction && holdTimer >= 3 && holdTimer < WIZ_SHIELD_MAX;
  if (want && !Z.mon && Z.mcool <= 0) { Z.mon = true; sound.magicShimmer(0.5, 0.16); }
  if (Z.mon && !want) { Z.mon = false; Z.mcool = WIZ_SHIELD_COOL; }
  Z.mk += ((Z.mon ? 1 : 0) - Z.mk) * 0.3;
}
function wizMirrorPos() { return { x: dragon.x + 30, y: dragon.y + 2 }; }
function wizHand() { const Z = ret.wiz; return { x: Z.x - (PHAE_HAND.x + 3) * 2.1, y: Z.y + PHAE_HAND.y * 2.1 }; }

// towers: from the ground, or hanging from a bridge above; world x (wx), screen x = wx - ret.scroll
function wizMakeTower(wx) {
  // kept to the edges, low from the ground or short from a bridge above, so the middle of the sky is his to fight in
  const gY = retFloorY(), seed = Math.floor(wx) * 7 + 11, hang = hash2(seed, 9) < 0.45;
  const w = 56 + Math.floor(hash2(seed, 1) * 40);
  return { wx: wx, w: w, hang: hang, top: hang ? 0 : gY - gY * (0.13 + hash2(seed, 2) * 0.14), bot: hang ? gY * (0.1 + hash2(seed, 2) * 0.12) : gY,
    seed: seed, brickSeed: seed % 997, brickStyle: Math.floor(hash2(seed, 3) * 4), grab: 0, lift: 0, gone: false };
}
function wizTowerRect(T) { return { x: T.wx - ret.scroll - T.w / 2, y: T.top - T.lift, w: T.w, h: T.bot - T.top }; }
function wizInTower(x, y, pad) {
  for (const T of ret.wiz.towers) {
    if (T.gone) continue;
    const r = wizTowerRect(T);
    if (x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad) return T;
  }
  return null;
}
// a spell of his: kind 'bolt', 'orb' or 'fan'; aimed at (tx, ty)
function wizCast(kind, tx, ty, sp) {
  const Z = ret.wiz, h = wizHand(), a = Math.atan2(ty - h.y, tx - h.x), v = sp || (kind === 'orb' ? 2.6 : kind === 'fan' ? 5.4 : 8);
  Z.spells.push({ k: kind, x: h.x, y: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, ref: false });
  Z.cast = 1;
}
// he tears a tower out of the ground with his mind and throws it at him, a stone at a time
function wizHurl(T) {
  T.grab = 1; T.gt = 0;
  sound.stoneGrind();
}
// a stone flung back down the castle: not at him, just back along the way they came, tumbling in an arc
function wizRock(x, y, r, fromTop) {
  const Z = ret.wiz;
  Z.rocks.push({ x: x, y: y, vx: -2.6 - Math.random() * 2.8, vy: fromTop ? Math.random() * 1.5 : -1.5 - Math.random() * 3.5, r: r, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, seed: Math.floor(Math.random() * 99) });
}
function wizChase() {
  const Z = ret.wiz, gY = retFloorY(), hard = Z.hp < 50, M = wizMirrorPos();
  // the castle rushes past
  while (Z.nextTower < ret.scroll + width + 260) { Z.towers.push(wizMakeTower(Z.nextTower)); Z.nextTower += 150 + Math.random() * 110; }
  Z.towers = Z.towers.filter(T => T.wx - ret.scroll > -160 && !(T.gone && T.gt > 200));
  // Phaeton, flying backward ahead of him, weaving
  if (Z.t % 120 === 0) Z.ty = gY * (0.32 + Math.random() * 0.34);   // below the banner at the top
  Z.tx = width * (0.78 + Math.sin(Z.t * 0.013) * 0.05);
  Z.x += (Z.tx - Z.x) * 0.05; Z.y += (Z.ty - Z.y) * 0.03;
  Z.cast = Math.max(0, Z.cast - 0.04);

  // what he does next: Seluna's kind of spells, and the towers
  if (!Z.act && --Z.cool <= 0) {
    const cyc = hard ? ['bolt', 'blast', 'orbs', 'hurl', 'fan', 'blast', 'bolt', 'orbs'] : ['bolt', 'hurl', 'orbs', 'blast', 'fan', 'hurl'];
    Z.act = { k: cyc[Z.n++ % cyc.length], t: 0 };
  }
  if (Z.act) {
    const A = Z.act; A.t++;
    let end = 120;
    if (A.k === 'bolt') {                  // a sigil tracks him, locks, and the bolt follows it
      const shots = hard ? [10, 70] : [10];
      shots.forEach(s0 => { if (A.t === s0) { Z.marks.push({ x: dragon.x, y: dragon.y, t: 0, lock: 0 }); sound.magicShimmer(0.4, 0.12); } });
      Z.marks.forEach(m => { m.t++; if (m.t < 34) { m.x += (dragon.x + 10 - m.x) * 0.25; m.y += (dragon.y - m.y) * 0.25; } else m.lock = 1;
        if (m.t === 46) { wizCast('bolt', m.x, m.y); sound.arcaneBolt(0.5); m.dead = true; } });
      if (A.t === 12) wizSay(seluMirror ? 'bolt' : 'boltN');
      end = hard ? 130 : 80;
    } else if (A.k === 'orbs') {
      if ([20, 50, 80].includes(A.t) || (hard && A.t === 110)) { wizCast('orb', dragon.x, dragon.y); sound.magicShimmer(0.6, 0.12); }
      if (A.t === 20) wizSay(seluMirror ? 'orbs' : 'orbsN');
      end = hard ? 130 : 110;
    } else if (A.k === 'fan') {
      if (A.t === 30 || (hard && A.t === 80)) { const a0 = Math.atan2(dragon.y - wizHand().y, dragon.x - wizHand().x); for (let i = -2; i <= 2; i++) { const a = a0 + i * 0.2; wizCast('fan', wizHand().x + Math.cos(a) * 100, wizHand().y + Math.sin(a) * 100); } sound.arcaneBolt(0.4); }
      end = hard ? 110 : 90;
    } else if (A.k === 'blast') {          // great circles of glyphs that swell and burst: no mirror turns these
      if (A.t === 1) {
        const n = hard ? 4 : 3, pts = [[dragon.x + 10, dragon.y]];
        for (let i = 1; i < n; i++) pts.push([Math.max(50, Math.min(width - 60, dragon.x + 40 + (Math.random() - 0.3) * 260)), Math.max(60, Math.min(gY - 50, dragon.y + (Math.random() - 0.5) * 300))]);
        pts.forEach((q, i) => Z.blasts.push({ x: q[0], y: q[1], R: 62 + Math.random() * 22, t: 0, fuse: WIZ_BLAST_FUSE + i * 16, rot: Math.random() * 6 }));
        wizSay('blast'); sound.magicShimmer(1.4, 0.2); Z.cast = 1;
      }
      end = hard ? 120 : 140;
    } else {                               // a whole tower, torn up and thrown
      if (A.t === 1) {
        const T = Z.towers.filter(T => !T.grab && !T.gone && T.wx - ret.scroll > dragon.x + 140 && T.wx - ret.scroll < width + 40).sort((a, b) => a.wx - b.wx)[0];
        if (T) { wizHurl(T); wizSay('hurl'); } else A.t = end;
      }
      end = 70;
    }
    if (A.t >= end) { Z.act = null; Z.cool = hard ? 30 : 48; }
  }
  Z.marks = Z.marks.filter(m => !m.dead);
  // the great circles: they drift back with the castle a little, swell, and burst
  Z.blasts.forEach(b => {
    b.t++; b.x -= 0.6; b.rot += 0.02 + b.t * 0.0006;
    if (b.t === b.fuse) { sound.collapseBoom(); sound.arcaneBolt(0.7); ret.shake = Math.max(ret.shake, 9); Z.flash = Math.max(Z.flash, 0.12);
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; particles.push({ x: b.x, y: b.y, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, size: 3, life: 22, color: i % 2 ? '#ffd0f0' : '#ff7ab0' }); } }
    if (b.t >= b.fuse && b.t < b.fuse + 10 && Math.hypot(dragon.x - b.x, dragon.y - b.y) < b.R + 8) wizHit(b.x);
  });
  Z.blasts = Z.blasts.filter(b => b.t < b.fuse + 36);
  // he walks on the air: a ring of glyphs under every step, left behind in the sky
  if (Z.t % 16 === 0) { Z.foot = !Z.foot; Z.steps.push({ x: Z.x + (Z.foot ? 7 : -7), y: Z.y + 2, t: 0 }); }
  Z.steps.forEach(q => { q.t++; q.x -= Z.v * 0.55; });
  Z.steps = Z.steps.filter(q => q.t < 70 && q.x > -40);
  // the torn towers: up out of the ground, shaking, then flung stone by stone
  Z.towers.forEach(T => {
    if (!T.grab) return;
    T.gt++;
    const r = wizTowerRect(T);
    if (T.gt < 46) { T.lift = (T.hang ? -1 : 1) * Math.min(1, T.gt / 40) * 40; if (T.gt % 9 === 0) wizChips(r.x + Math.random() * r.w, T.hang ? r.y + r.h : gY, 2, 5); }
    else if (!T.gone) {
      T.gone = true; ret.shake = Math.max(ret.shake, 8); sound.collapseBoom();
      const n = hard ? 5 : 4;
      T.queue = Array.from({ length: n }, (_, i) => ({ x: r.x + r.w * (0.2 + 0.6 * Math.random()), y: r.y + r.h * (i + 0.5) / n, at: T.gt + i * 11 }));
      wizChips(r.x + r.w / 2, r.y + r.h / 2, 14, 8);
      Z.cast = 1;
    }
    if (T.queue) T.queue = T.queue.filter(q => { if (T.gt >= q.at) { wizRock(q.x, q.y, 12 + Math.random() * 6, T.hang); return false; } return true; });
  });
  // between it all, he keeps ripping the tops off towers and throwing them
  if (--Z.ambient <= 0) {
    Z.ambient = hard ? 55 : 80;
    const T = Z.towers.filter(T => !T.grab && !T.gone && T.wx - ret.scroll > dragon.x + 140 && T.wx - ret.scroll < width - 10 && T.bot - T.top > 60)[0];
    if (T) { const r = wizTowerRect(T), ey = T.hang ? r.y + r.h : r.y; if (T.hang) T.bot -= 14; else T.top += 14; wizChips(r.x + r.w / 2, ey, 6, 5); wizRock(r.x + r.w / 2, ey + (T.hang ? 6 : -6), 10, T.hang); sound.stoneGrind(); Z.cast = Math.max(Z.cast, 0.6); }
  }

  // rubble: dodge it or burn it; the mirror is for spells only
  Z.rocks.forEach(k => {
    k.x += k.vx; k.y += k.vy; k.vy += 0.12; k.a += k.va;
    if (k.x > dragon.x - 6 && Math.hypot(k.x - dragon.x, k.y - dragon.y) < k.r + 10 && wizHit(k.x)) { k.dead = true; wizChips(k.x, k.y, 6); }   // only from ahead: nothing he cannot see hurts him
  });
  Z.rocks = Z.rocks.filter(k => !k.dead && k.x > -60 && k.y < height + 40 && k.x < width + 80);

  // his spells, and the mirror
  Z.spells.forEach(p => {
    p.t++;
    if (p.ref) {                           // sent back: it seeks him out
      const tx = Z.x, ty = Z.y - 40, dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
      p.vx += (dx / d * 11 - p.vx) * 0.25; p.vy += (dy / d * 11 - p.vy) * 0.25;
      if (d < 30) {
        p.dead = true; wizHurt(WIZ_REF[p.k], p.x, p.y); Z.flash = 0.15; ret.shake = Math.max(ret.shake, 4);
        sound.glassShatter(); wizChips(p.x, p.y, 4, 5);
        if (++Z.refs === 1) wizSay('first');
      }
    } else {
      if (p.k === 'orb' && p.t < 300) { const dx = dragon.x - p.x, dy = dragon.y - p.y, d = Math.hypot(dx, dy) || 1; p.vx += (dx / d * 2.8 - p.vx) * 0.03; p.vy += (dy / d * 2.8 - p.vy) * 0.03; }
      if (Z.mon && Math.hypot(p.x - M.x, p.y - M.y) < WIZ_SHIELD_R + (p.k === 'orb' ? 16 : 8)) {
        p.ref = true; p.vx = -p.vx * 1.4; p.vy = -p.vy;
        sound.knightHit(); const s = addScore(WIZ_PTS.reflect); retText(M.x - 20, M.y - 30, 'REFLECTED +' + s.totalPts, '#e6d4ff');
        for (let i = 0; i < 8; i++) particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.3) * 5, vy: (Math.random() - 0.5) * 5, size: 2 + Math.random() * 2, life: 18, color: i % 2 ? '#e6d4ff' : '#b8ffd8' });
      } else if (Math.hypot(p.x - dragon.x, p.y - dragon.y) < (p.k === 'orb' ? 22 : p.k === 'bolt' ? 18 : 14) && wizHit(p.x)) p.dead = true;
    }
    p.x += p.vx; p.y += p.vy;
    if (p.t > 420) p.dead = true;
  });
  Z.spells = Z.spells.filter(p => !p.dead && p.x > -40 && p.x < width + 40 && p.y > -40 && p.y < height + 20);

  // the towers cost a heart, as in a castle level
  const T = wizInTower(dragon.x, dragon.y, 10);
  if (T && wizHit(T.wx - ret.scroll)) { sound.bonk(); }
  if (state !== 'PLAYING') return;

  // fire: it pops his orbs, stops on stone and splashes off his ward
  flames.forEach(f => {
    if (f.life <= 0) return;
    for (const p of Z.spells) if (!p.ref && p.k === 'orb' && Math.hypot(f.x - p.x, f.y - p.y) < 26) {
      f.life = 0; p.dead = true; const s = addScore(WIZ_PTS.orb); retText(p.x - 10, p.y - 16, '+' + s.totalPts, '#b8ffd8');
      for (let i = 0; i < 10; i++) particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, size: 2 + Math.random() * 2, life: 18, color: '#7dffb0' });
      return;
    }
    for (const k of Z.rocks) if (!k.dead && Math.hypot(f.x - k.x, f.y - k.y) < k.r + 12) {   // his fire bursts a flung stone
      f.life = 0; k.dead = true; wizChips(k.x, k.y, 5, 4); sound.knightHit();
      for (let i = 0; i < 6; i++) particles.push({ x: k.x, y: k.y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, size: 2 + Math.random() * 2, life: 16, color: i % 2 ? '#ffb347' : '#ff6b2b' });
      const s = addScore(WIZ_PTS.rock); retText(k.x - 10, k.y - 16, '+' + s.totalPts, '#ffd08a');
      return;
    }
    if (wizInTower(f.x, f.y, 0)) { f.life = 0; return; }
    if (Math.hypot(f.x - Z.x, f.y - (Z.y - 40)) < 46) {
      f.life = 0; Z.wardHit = 6;
      if (Math.random() < 0.5) particles.push({ x: f.x, y: f.y, vx: -2 - Math.random() * 3, vy: (Math.random() - 0.5) * 4, size: 2, life: 14, color: '#b8ffd8' });
      wizSay('ward');
    }
  });
  if (Z.wardHit > 0) Z.wardHit--;
}

function wizPartDone() {
  const Z = ret.wiz, p = addScore(Z.part === 2 ? WIZ_PTS.win : WIZ_PTS.part);
  wizScene(Z.part === 1 ? 'flee' : 'end');
  Z.boulders = []; Z.walls = []; Z.pillars = []; Z.spells = []; Z.marks = []; Z.rocks = []; Z.blasts = []; Z.act = null;
  floatingTexts = [];
  retText(width / 2 - 60, height * 0.36, (Z.part === 2 ? 'PHAETON DEFEATED +' : '+') + p.totalPts);
}

// ---- the scenes ----
function wizSteps(kind) {
  const L = WIZ_LINES;
  if (kind === 'flee') return [{ act: 'reel', frames: 90, noSkip: true }, { say: 'PHAE', text: L.r1 }, { say: 'PHAE', text: L.r2 }, { act: 'flee', frames: 80, noSkip: true }, { act: 'story', frames: WIZ_STORY.frames },
    { say: 'SARAI', text: L.r3 }, ...(seluMirror ? [{ say: 'THINK', text: L.r4 }, { say: 'SARAI', text: L.r5 }] : [{ say: 'THINK', text: L.r4n }]),
    { act: 'part', n: 2, frames: 2, noSkip: true }];
  if (kind === 'helpless') return [{ act: 'crash', frames: 120, noSkip: true }, { say: 'SARAI', text: L.d1 }, { say: 'PHAE', text: L.d2 }, { say: 'CYN', text: L.d3 },
    { act: 'die', frames: 220, noSkip: true }, { act: 'card', card: WIZ_DEATH_CARD, frames: 320 }, { act: 'finish', frames: 2, noSkip: true }];
  return [{ act: 'fall', frames: 130, noSkip: true }, { say: 'PHAE', text: L.e1 }, { act: 'thread', frames: 160, noSkip: true }, { say: 'PHAE', text: L.e2 }, { say: 'WEEP', text: L.e3 },
    { say: 'SARAI', text: L.e4 }, { act: 'sever', frames: 120, noSkip: true }, { say: 'SARAI', text: L.e5 }, { say: 'PHAE', text: L.e6 }, { say: 'SARAI', text: L.e7 },
    { act: 'horses', frames: 170, noSkip: true }, { say: 'CREON', text: L.e8, afraid: true }, { act: 'mount', frames: 50, noSkip: true },
    { say: 'SARAI', text: L.m1 }, { say: 'CYN', text: L.m2 }, { act: 'loom', frames: 90, noSkip: true },
    { say: 'CREON', text: L.m3, afraid: true }, { say: 'PHAE', text: L.m4 },
    { say: 'THINK', text: L.m5, choice: [{ id: 'kill', label: 'KILL THEM', col: '#c0392b', edge: '#7f241b' }, { id: 'live', label: 'LET THEM LIVE', col: '#27ae60', edge: '#1b7a43' }] }];
}
// after the choice: he burns them where they sit, or lets them ride away; then Clement comes, and the chase (clem-chase.js)
function wizChoiceSteps(id) {
  const L = WIZ_LINES;
  const after = [{ act: 'clem', frames: 130, noSkip: true }, { say: 'CLEM', text: id === 'kill' ? L.k2 : L.s2 }, { say: 'SARAI', text: L.c1 }, { say: 'CLEM', text: L.c2 },
    { act: 'clemFly', frames: 70, noSkip: true }, { say: 'SARAI', text: L.c3 }, { act: 'chase', frames: 60, noSkip: true }];
  return (id === 'kill' ? [{ act: 'burn', frames: 210, noSkip: true }, { say: 'SARAI', text: L.k1 }]
    : [{ act: 'ride', frames: 210, noSkip: true }, { say: 'SARAI', text: L.s1 }]).concat(after);
}
function wizChoose(id) {
  const S = ret.scene;
  S.steps = S.steps.slice(0, S.i + 1).concat(wizChoiceSteps(id));
  S.buttons = null;
  ret.wiz.killed = id === 'kill';
  kingsFate = id === 'kill' ? 'killed' : 'spared';      // for the story scroll (story.js)
  retNext();
}
// K / L at the choice: KILL THEM / LET THEM LIVE
function wizKey(code) {
  const S = ret && ret.scene, s = S && ret.phase === 'wizard' ? retStep() : null;
  if (!s || !s.choice || S.typed < s.text.length || (code !== 'KeyK' && code !== 'KeyL')) return false;
  wizChoose(code === 'KeyK' ? 'kill' : 'live');
  return true;
}
function wizScene(kind) {
  state = 'RETURN';
  isHoldingAction = false; holdTimer = 0; flames = []; invulnerableTimer = 0; khaleesiBannerTimer = 0;
  ret.title = 0;
  ret.wiz.mon = false; ret.wiz.mk = 0;
  if (kind !== 'flee') { ret.wiz.towers.forEach(T => { if (!T.gone) wizChips(T.wx - ret.scroll, T.hang ? T.bot * 0.5 : T.top + 30, 8, 6); }); ret.wiz.towers = []; ret.wiz.rocks = []; ret.wiz.spells = []; ret.wiz.marks = []; ret.wiz.blasts = []; }   // the last towers fall
  ret.scene = { kind: kind, steps: wizSteps(kind), i: 0, t: 0, typed: 0, clock: 0, buttons: null, fade: 0 };
  wizEnter(retStep());
}
function wizEnter(s) {
  const Z = ret.wiz;
  if (s.act === 'reel') { sound.glassShatter(); Z.flash = 0.5; ret.shake = 10; }
  else if (s.act === 'flee') sound.teleportWhoosh();
  else if (s.act === 'story') { sound.arcaneBolt(); sound.collapseBoom(); }
  else if (s.act === 'part') { ret.scene = null; state = 'PLAYING'; wizPart(s.n); }
  else if (s.act === 'fall') { sound.glassShatter(); Z.flash = 0.6; ret.shake = 12; }
  else if (s.act === 'thread') sound.magicShimmer(2.2, 0.3);
  else if (s.act === 'sever') sound.fireRoar();
  else if (s.act === 'horses') sound.stoneGrind();
  else if (s.act === 'crash') { sound.collapseBoom(); ret.shake = 10; }
  else if (s.act === 'finish') retFinish('helpless');
  else if (s.act === 'loom') { sound.whoosh(); }
  else if (s.act === 'burn') { sound.fireRoar(); sound.collapseBoom(); }
  else if (s.act === 'ride') { if (Z.horse) Z.horse.go = true; sound.stoneGrind(); }
  else if (s.act === 'clem') { Z.clem = { k: 0, x: width * 0.74, y: retFloorY() * 0.55, fly: 0 }; sound.teleportWhoosh(); sound.magicShimmer(1.8, 0.3); }
  else if (s.act === 'clemFly') { sound.angelCry(); }
  else if (s.act === 'chase') sound.teleportWhoosh();
}
function updateWizScene(S, s) {
  if (s.act === 'chase' && S.t >= 58) { startClemChase(true); return; }   // Clement's chase, then the climb (clem-chase.js)
  const Z = ret.wiz, gY = retFloorY(), u = s.frames ? Math.min(1, S.t / s.frames) : 0, e = forEase(u);
  Z.t++;
  if (Z.part === 2) { Z.v *= 0.95; ret.scroll += Z.v; backgroundParallaxX += Z.v * 0.1; } else { ret.scroll += 0.6; ret.rot -= 0.008; }
  if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.025);
  Z.chips.forEach(c => { c.x += c.vx; c.y += c.vy; c.vy += 0.2; c.a += c.va; }); Z.chips = Z.chips.filter(c => c.y < height + 40);
  Z.stones.forEach(q => { q.a += 0.012; });
  Z.cast = Math.max(0, Z.cast - 0.03);
  const dead = S.kind === 'helpless';
  if (!dead) {                             // he keeps his place, beating his wings; at the choice he hangs over the two of them
    if (s.act === 'loom' || s.act === 'burn' || (s.choice && Z.horse) || (Z.loomK > 0 && s.say && !Z.clem)) Z.loomK = Math.min(1, (Z.loomK || 0) + 0.025);
    else Z.loomK = Math.max(0, (Z.loomK || 0) - 0.03);
    const lk = forEase(Z.loomK || 0), hx = Z.horse ? Z.horse.x : width * 0.5;
    const gx = width * 0.22 + (hx + 6 - width * 0.22) * lk, gy0 = gY * 0.5 + (gY * 0.4 - gY * 0.5) * lk;
    dragon.x += (gx - dragon.x) * 0.06; dragon.y += (gy0 + Math.sin(S.clock * 0.05) * 7 - dragon.y) * 0.07;
    dragon.velocity = 0; if (S.clock % 30 === 0) dragon.wingState = 1;
  }
  if (S.kind === 'flee') {
    if (s.act === 'reel') { Z.wardK = e; Z.stones.forEach(q => { if (!q.out && S.t > 20) { q.out = 1; wizChips(wizStone(q).x, wizStone(q).y, 4, 4); } }); }
    if (s.act === 'flee') { Z.x += (width + 120 - Z.x) * 0.06 * e; Z.y += (gY * 0.8 - Z.y) * 0.04; }
  } else if (S.kind === 'end') {
    if (s.act === 'fall') {                // the ward breaks and he drops to the ground
      Z.wardK = Math.max(0, 1 - S.t / 12); Z.kneel = e;
      Z.x += (width * 0.52 - Z.x) * 0.08; Z.y += (gY - Z.y) * Math.min(1, 0.02 + S.t * 0.002);
      if (S.t === 8) wizChips(Z.x, Z.y - 40, 16, 7);
    } else { Z.x += (width * 0.52 - Z.x) * 0.08; Z.y += (gY - Z.y) * 0.2; }
    if (s.act === 'thread') { Z.thread = Math.min(1, S.t / 80); Z.coil = forEase((S.t - 70) / 80); Z.lift = Z.coil * 34; Z.kneel = 1 - Z.coil; if (S.t === 80) sound.angelCry(); }
    if (s.act === 'sever') {               // he burns the thread through above Phaeton's head
      if (S.t > 10 && S.t < 70 && S.t % 5 === 0) {
        if (S.t % 30 === 0) sound.fireRoar();
        const m = dragonMouthOffset(), tx = Z.x - 4, ty = Z.y - Z.lift - 200, a = Math.atan2(ty - dragon.y, tx - dragon.x);
        flames.push({ x: dragon.x + m.x, y: dragon.y + m.y, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, dragX: 1, gravity: 0, size: 18, life: 24, maxLife: 60, color: S.t % 10 ? '#ff9f43' : '#f1c40f', shotId: 0 });
      }
      Z.hot = S.t > 24 && S.t < 76 ? 1 : 0;
      if (S.t === 70) { Z.snap = 1; sound.vineSnap(); sound.angelCry(); ret.shake = 6; }
      if (Z.snap) { Z.snap = Math.min(2, Z.snap + 0.02); Z.coil = Math.max(0, Z.coil - 0.04); Z.lift = Math.max(0, Z.lift - 2); }
    }
    if (s.act === 'horses') {              // the king rides up out of the gate, leading a second horse
      if (!Z.horse) Z.horse = { x: width + 160, t: 0, mounted: false };
      Z.horse.x += (Z.x + 4 - Z.horse.x) * 0.05;
    }
    if (s.act === 'mount') Z.horse.mounted = true;
    if (s.act === 'ride') { Z.horse.mounted = true; Z.horse.go = true; Z.horse.x += Math.min(7, 0.5 + S.t * 0.06); }
    if (s.act === 'burn') {                // a torrent of fire down onto them, and nothing left but ash
      const H = Z.horse, sc = 2.8 * Math.max(0.7, Math.min(1, gY / 520)), tx = H.x + 19 * sc;
      if (S.t > 14 && S.t < 120 && S.t % 3 === 0) {
        if (S.t % 30 === 0) sound.fireRoar();
        const m = dragonMouthOffset(), ty = gY - 40 - Math.random() * 40, a = Math.atan2(ty - dragon.y, tx + (Math.random() - 0.5) * 90 - dragon.x);
        flames.push({ x: dragon.x + m.x, y: dragon.y + m.y, vx: Math.cos(a) * 13, vy: Math.sin(a) * 13, dragX: 1, gravity: 0, size: 20, life: 26, maxLife: 60, color: S.t % 6 ? '#ff9f43' : '#f1c40f', shotId: 0 });
      }
      if (S.t > 30) H.burn = Math.min(1, (S.t - 30) / 70);
      if (S.t > 80) H.ash = Math.min(1, (S.t - 80) / 70);
      if (S.t === 40) { ret.shake = 8; sound.collapseBoom(); }
      if (S.t > 30 && S.t < 160 && S.t % 4 === 0) particles.push({ x: tx + (Math.random() - 0.5) * 110, y: gY - Math.random() * 90, vx: (Math.random() - 0.5) * 1.5, vy: -1 - Math.random() * 2, size: 2 + Math.random() * 3, life: 40, color: Math.random() < 0.5 ? '#ff9f43' : '#3a3030' });
    }
    if (Z.clem) {                          // Clement in his column of light, then away up toward the clouds
      const C = Z.clem; C.k = Math.min(1, C.k + 0.015);
      if (s.act === 'clemFly' || C.fly > 0) { C.fly++; C.x += (width + 80 - C.x) * 0.03; C.y -= 1 + C.fly * 0.12; }
    }
    if (Z.horse) Z.horse.t++;
  } else if (dead) {
    if (s.act === 'crash') {               // down onto the ground, wings broken
      dragon.velocity = Math.min(9, dragon.velocity + 0.35); dragon.y = Math.min(gY - 16, dragon.y + dragon.velocity);
      dragon.x += (width * 0.3 - dragon.x) * 0.03; Z.dead = Math.min(1, Z.dead + 0.02);
    }
    Z.x += (width * 0.72 - Z.x) * 0.04; Z.y += (gY * 0.42 - Z.y) * 0.04;
    if (s.act === 'die') { Z.dark = e; if ([30, 100, 170].includes(S.t)) sound.heartbeat(0.9 - S.t / 300); }
    if (s.act === 'card' || s.act === 'finish') Z.dark = 1;
  }
}
// RESTART after a game over (return.js)
function wizRestart() { const cp = retCheckpoint || {}; startWizard(cp.part || 1, cp.hp); }

// debug: Shift+Q the fight, Shift+S the chase, Shift+L the chase without the mirror, Shift+Y his end
function wizDebugKey(code) {
  resetGame();
  seluMirror = code !== 'KeyL';
  startWizard(code === 'KeyQ' ? 1 : 2);
  if (code === 'KeyY') { ret.wiz.hp = 0; wizPartDone(); }
}
