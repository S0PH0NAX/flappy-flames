// tree.js — forest 3: the climb up the Mother Tree, between forest 2 and the blighted dryad.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// Part of the forest (forest.js): `forest.phase` is 'tree', its state in `forest.tree` (T). The moves are those of
// Phaeton's tower (return.js): rings of boughs (TREE_RINGS) turn round a gigantic trunk and he slips through their gaps,
// but here he flies freely up and down, because every bit of blight on the tree has to go (treeLeft(), the counter
// T.total - left). Each ring is six stretches: 'H' healthy wood (solid, will not burn, can be rested on), '.' a gap,
// 'X' rotten: thorny vines hang below it and cost a heart, and his fire burns it away (treeBurnSeg()), which makes the
// healthy boughs near it blossom. Creatures (the forest's own: forLeap(), forShoot(), forDamageCreature() ...) cling
// under the boughs and sicken the wood they sit on; it recovers once they are gone. Sarai says when he leaves some
// behind, and where to look if he finds none for a while (treeHints()). The owlbear climbs beside him (T.owl): she
// pounces on creatures and tears down rotten boughs. With the last of the blight gone the tree bursts into blossom and
// they rise to its top (scene kind 'tree', S.rise), to her nest (treeNestSteps()): she hoots to thank them. If they left
// her bound in forest 1 they find her owlets alone, go back and free her, so she is with them for the dryad either way.

const TREE_CODE = 24;                   // save-code level character "O"
const TREE_TITLE = ['THE MOTHER TREE', 'Destroy every trace of the blight'];
const TREE_GAP = 245, TREE_TH = 30;     // px between two rings, and a bough's thickness
const TREE_HANG = 78;                   // how far the thorny vines hang below a rotten bough
const TREE_HEAT = 3;                    // flames to set a rotten bough alight
const TREE_BURN = 60;                   // frames for it to burn away
const TREE_ROT = 0.0016;                // how fast a creature sickens the healthy wood it sits on (it recovers once the creature is gone)
const TREE_PTS = { ring: 20, bough: 40, owl: 20, top: 1000, lump: 30, cluster: 120 };
// the boughs are grown like the forest's limbs, not flat bands: each stretch sits up to TREE_LIFT px above or below its
// ring's level, and bends to meet its neighbor over the last TREE_ELBOW of its length (bevelled bonsai elbows); a
// healthy stretch may grow a side branch (g.twig, TREE_TWIG), solid wood with a bank of leaves at its tip
const TREE_LIFT = 42, TREE_ELBOW = 0.26, TREE_TWIG = 0.5;
// big blight clusters, each a mass of glowing lumps (TREE_LUMP_HP flames each, and each lump counts as blight):
// hanging under a healthy bough of ring r, or grown on the trunk itself above ring r (they turn with the trunk, so only
// the ones facing him can be burned). They sicken the wood round them and spit spores at him.
const TREE_LUMP_HP = 3;
const TREE_CLUSTERS = [
  { r: 2, n: 3 }, { r: 4, n: 3, trunk: true }, { r: 6, n: 4 }, { r: 8, n: 4, trunk: true }, { r: 10, n: 4 },
  { r: 12, n: 5, trunk: true }, { r: 14, n: 5 }, { r: 16, n: 5, trunk: true }
];
// s: the six stretches; w: radians a frame; c: creatures clinging under it; heart: one floats above it
const TREE_RINGS = [
  { s: 'H.HH.H', w: -0.008 }, { s: 'H.H.HH', w: -0.009, heart: 1 }, { s: 'HXHXHX', w: -0.009 },
  { s: 'H.HH.H', w: -0.009, c: ['thorn'] }, { s: 'HXH.HX', w: -0.010, c: ['thorn'] }, { s: 'HXHHXH', w: -0.010, heart: 1 },
  { s: 'H.HH.H', w: 0.010, c: ['thorn', 'thorn'] }, { s: 'HX.HHX', w: -0.011, c: ['bloom'], heart: 1 }, { s: 'XHXHXH', w: -0.011, c: ['thorn', 'thorn'] },
  { s: 'H.HHH.', w: 0.011, c: ['brute'], heart: 1 }, { s: 'HXHX.H', w: -0.012, c: ['thorn', 'bloom'] }, { s: 'HHXHHX', w: -0.012, c: ['thorn'], heart: 1 },
  { s: 'H.HXH.', w: -0.013, c: ['thorn', 'thorn'] }, { s: 'HH.HHX', w: -0.013, c: ['brute'] }, { s: 'H.H.HH', w: 0.014, c: ['bloom', 'thorn'], heart: 1 },
  { s: 'XHXHHX', w: -0.013, c: ['thorn', 'thorn'], heart: 1 }, { s: 'HX.HXH', w: -0.014, c: ['brute', 'bloom'] }, { s: 'XXHXXH', w: -0.012, c: ['brute', 'thorn', 'thorn'], heart: 1 }
];
const TREE_LINES = {
  in1: 'The blight runs up into that tree, Cyndraxx. It is the mother tree. Every tree in this forest grew from her seeds.',
  in2: 'She is as big as a castle. And still alive. I can hear her creaking.',
  in3: 'Look at our owlbear! She wants to climb it. She keeps staring at the top.',
  in3b: 'Listen. Something is crying, high up in the branches.',
  in4: 'Then up we go.',
  in5: 'We must destroy all of it, Cyndraxx. Every rotten bough and every creature. If any blight is left on her, the whole forest will sicken again.',
  cluster: 'A great clot of blight! Burn every one of those glowing lumps!',
  rot: 'No way through! Burn the rotten boughs, where the thorny vines hang!',
  free: 'Fly up and down as you like. We have to find every last bit of it.',
  below: ['Wait, we missed some! There is still blight below us.', 'Go back down, Cyndraxx. We left some behind.', 'I can still smell rot below us.'],
  above: ['Wait, we missed some! There is still blight above us.', 'Back up, Cyndraxx. We left some behind.', 'I can still see rot above us.'],
  here: 'It is close. Wait for the tree to turn, it must be round the other side.',
  top: 'We are at the top, but she is not clean yet. There is still blight below us.',
  few: 'Only a few left! Search every bough.',
  one: 'Just one left! Find it, Cyndraxx!',
  clean1: 'That was the last of it! The mother tree is clean!',
  clean2: 'Look, Cyndraxx. She is blossoming!',
  owl: 'She is clearing the way for us! Good girl!',
  peep: 'Do you hear that? Little voices, right above us!',
  n1: 'Cyndraxx, look. It is a nest!',
  n2: 'She has babies! That is why she climbed so hard. She was going home.',
  n3: 'Hoo. Hoo hoo. Hooooo.',
  n4: 'I think that means thank you.',
  n5: 'She says the wood will remember us. She also says I smell of smoke.',
  n6: 'You speak owlbear?',
  n7: 'Enough to be insulted.',
  l1: 'A nest of owlets, all alone. They are so hungry. Where is their mother?',
  l2: 'Bound in the vines below, where we left her.',
  l3: 'Then we go back for her. Right now.',
  l4: 'There. You are home. I am sorry we did not stop the first time.',
  d1: 'Look down there. Something is moving in the rot. It is one of the dryads!',
  d2: 'The blight has her. Come, Sarai. One more fire to light.',
  d3: 'And our owlbear is coming with us!'
};

function treeOn() { return !!forest && forest.phase === 'tree'; }
function treeR() { return width * 0.43; }               // the trunk
function treeRR() { return width * 0.56; }              // the boughs stand out from it
function treeAlt(i) { return 340 + i * TREE_GAP; }
function treeY(alt) { return forFloorY() - (alt - forest.tree.cam); }
function treeAltAt(y) { return forest.tree.cam + forFloorY() - y; }
// the blight: every rotten bough and every creature on the tree
function treeRingLeft(r) { return r.segs.filter(g => g.k === 'X').length + forest.creatures.filter(c => !c.dead && c.ring === r).length + forest.tree.clusters.filter(c => c.ring === r).reduce((n, c) => n + c.lumps.filter(h => h > 0).length, 0); }
function treeLeft() { return forest.tree.rings.reduce((n, r) => n + treeRingLeft(r), 0); }
function treeProgress() { const T = forest.tree; return T.total ? 1 - T.left / T.total : 0; }

function startTree(intro, resume) {
  if (!resume) forCheckpoint = null;
  const cp = resume && forCheckpoint && forCheckpoint.lvl === 3 ? forCheckpoint : null;
  forClearWorld();
  lives = maxLives;
  forest = forNew('tree', 3);
  const F = forest;
  F.title = intro || cp ? 0 : 230;
  if (cp) F.cpFlash = 150;
  F.owlFreed = forOwlAlly;
  F.weather.next = 1e9;                  // no weather up here
  F.tree = { cam: 0, rot: 0, passed: cp ? cp.passed : 0, left: 0, total: 0, marks: cp ? cp.marks : 0, idle: 0, sayCool: 0, pulse: 0, pods: [], nextPod: 320,
    rings: TREE_RINGS.map((d, i) => ({ d: d, i: i, a: hash2(i, 13) * 6,
      segs: d.s.split('').map((k, j) => ({ k: k, rot: k === 'X' ? 1 : 0, hang: k === 'X' ? 1 : 0, heat: 0, lit: false, torn: false, burn: 0, bloom: 0, bloomTo: 0, col: Math.floor(hash2(i, j + 30) * 5),
        lv: i ? Math.round((hash2(i, j + 50) * 2 - 1) * TREE_LIFT) : 0,
        twig: k === 'H' && i && hash2(i, j + 70) < TREE_TWIG ? { u: 0.32 + hash2(i, j + 71) * 0.36, da: (0.16 + hash2(i, j + 72) * 0.12) * (hash2(i, j + 73) < 0.5 ? 1 : -1), h: 46 + hash2(i, j + 74) * 26, down: false, v: (i + j) % 4 } : null })) })),
    clusters: [],
    owl: forOwlAlly ? { x: width * 0.72, alt: 120, run: 0, roar: 0, st: 'climb', t: 0, cool: 200, target: null, seg: null } : null };
  const T = F.tree;
  T.rings.forEach(r => {
    if (r.d.heart) F.hearts.push({ wx: width * (0.3 + hash2(r.i, 95) * 0.36), alt: treeAlt(r.i) + TREE_GAP * 0.55, y: -999, ty: -999, bob: 0 });
    if (!r.d.c) return;
    r.d.c.forEach((kind, n) => {
      // each on its own healthy stretch
      const H = r.d.s.split('').map((k, j) => k === 'H' ? j : -1).filter(j => j >= 0), j = H[(n * 2 + r.i) % H.length], K = FOR_KINDS[kind];
      F.creatures.push({ kind: kind, limb: null, ring: r, seg: j, u: 0.5, dir: n % 2 ? 1 : -1, crawl: 0.0012 + hash2(r.i, n) * 0.001, state: 'ring', hp: K.hp, r: K.r,
        cool: 60, shoot: 120 + hash2(r.i, n + 5) * 120, open: 0, t: 0, seed: r.i * 10 + n, flash: 0, x: -999, y: -999, vx: 0, vy: 0, ang: Math.PI, dead: false });
    });
  });
  TREE_CLUSTERS.forEach((d, n) => {
    const r = T.rings[d.r], H = r.d.s.split('').map((k, j) => k === 'H' ? j : -1).filter(j => j >= 0 && !F.creatures.some(c => c.ring === r && c.seg === j));
    T.clusters.push({ ring: r, trunk: !!d.trunk, j: H.length ? H[n % H.length] : 0, u: 0.5, alt: treeAlt(d.r) + TREE_TH + 118, a: hash2(n, 90) * Math.PI * 2,
      lumps: Array(d.n).fill(TREE_LUMP_HP), n: d.n, R: 16 + d.n * 5, t: n * 37, cool: 200 + n * 40, open: 0, flash: 0, x: -999, y: -999, vis: false, seed: n });
  });
  // a side branch only hangs down from a bough with nothing else hanging there
  T.rings.forEach(r => r.segs.forEach((g, j) => { if (g.twig && hash2(r.i, j + 75) < 0.35 && !F.creatures.some(c => c.ring === r && c.seg === j) && !T.clusters.some(c => !c.trunk && c.ring === r && c.j === j)) g.twig.down = true; }));
  T.total = T.left = treeLeft();
  if (cp) {                              // the tree as it was: what was burned stays burned
    T.rings.forEach((r, i) => r.segs.forEach((g, j) => { g.k = cp.rings[i][j]; }));
    F.creatures = F.creatures.filter(c => cp.alive.includes(c.seed));
    F.hearts = F.hearts.filter(h => cp.hearts.includes(h.alt));
    if (cp.clusters) T.clusters.forEach((c, n) => { c.lumps = cp.clusters[n].slice(); });
    T.clusters = T.clusters.filter(c => c.lumps.some(h => h > 0));
    T.left = treeLeft();
    T.cam = Math.max(0, cp.alt - forFloorY() * 0.48);
    if (T.owl) T.owl.alt = cp.alt - 40;
    F.said = { rot: true, free: true, owl: true, thorn: true, bloom: true, brute: true, peep: true };
  }
  dragon.x = dragon.targetX = dragon.baseX; dragon.vx = 0; dragon.wingState = 1;
  dragon.y = cp ? treeY(cp.alt) : forFloorY() * 0.62; dragon.velocity = cp ? 0 : -3;
  invulnerableTimer = 60;
  if (intro) {
    state = 'FOREST';
    F.scene = forNewScene('tree', [
      { act: 'arrive', frames: 120 }, { say: 'SARAI', text: TREE_LINES.in1 }, { act: 'lookUp', frames: 170 }, { say: 'CYN', text: TREE_LINES.in2 },
      { say: 'SARAI', text: forOwlAlly ? TREE_LINES.in3 : TREE_LINES.in3b }, { say: 'SARAI', text: TREE_LINES.in5 }, { say: 'CYN', text: TREE_LINES.in4 }, { act: 'go', frames: 60, noSkip: true }], { up: 0 });
  } else state = 'PLAYING';
  updateLevelBadgeUI();
  updateHeartsDisplay();
}

// the stretch of a ring in his way at x (a little to either side too), or null in a gap
function treeSegAt(r, x) {
  const phi = Math.asin(Math.max(-1, Math.min(1, (x - width / 2) / treeRR()))), st = Math.PI / 3;
  let u = (phi - r.a) % (Math.PI * 2); if (u < 0) u += Math.PI * 2;
  return r.segs[Math.min(5, Math.floor(u / st))];
}
function treeSegU(r, x) {             // which stretch is at x, and how far along it
  const phi = Math.asin(Math.max(-1, Math.min(1, (x - width / 2) / treeRR()))), st = Math.PI / 3;
  let u = (phi - r.a) % (Math.PI * 2); if (u < 0) u += Math.PI * 2;
  const j = Math.min(5, Math.floor(u / st));
  return { j: j, u: u / st - j };
}
// how far (px, down) the bough sits from its ring's level at a point along stretch j: its own level, bending at each end
// to meet its neighbor halfway (or staying level out to a tip at a gap)
function treeOffU(r, j, u) {
  const g = r.segs[j], b = g.lv || 0, L = r.segs[(j + 5) % 6], N = r.segs[(j + 1) % 6];
  const jl = L.k === '.' ? b : ((L.lv || 0) + b) / 2, jr = N.k === '.' ? b : ((N.lv || 0) + b) / 2;
  if (u < TREE_ELBOW) return jl + (b - jl) * u / TREE_ELBOW;
  if (u > 1 - TREE_ELBOW) return b + (jr - b) * (u - 1 + TREE_ELBOW) / TREE_ELBOW;
  return b;
}
function treeOffAt(r, x) { const q = treeSegU(r, x); return treeOffU(r, q.j, q.u); }
function treeOffA(r, a) { const st = Math.PI / 3; let u = (a - r.a) % (Math.PI * 2); if (u < 0) u += Math.PI * 2; const j = Math.min(5, Math.floor(u / st)); return treeOffU(r, j, u / st - j); }
// a side branch: screen points base, elbow, tip (null round the back)
function treeTwigPts(r, j) {
  const g = r.segs[j], w = g.twig; if (!w) return null;
  const st = Math.PI / 3, a = r.a + (j + w.u) * st, cx = width / 2, RR = treeRR();
  if (Math.cos(a) < 0.08 || Math.cos(a + w.da) < 0.08) return null;
  const off = treeOffU(r, j, w.u), base = w.down ? treeY(treeAlt(r.i)) + off - 2 : treeY(treeAlt(r.i) + TREE_TH) + off + 2, s = w.down ? 1 : -1;
  return [[cx + RR * Math.sin(a), base], [cx + RR * Math.sin(a + w.da * 0.45), base + s * w.h * 0.82], [cx + RR * Math.sin(a + w.da), base + s * w.h]];
}
function treeSolid(g) { return g.k !== '.'; }
function treeBlock(r, x, pad) {
  for (const dx of [0, -pad, pad]) { const g = treeSegAt(r, x + dx); if (treeSolid(g)) return g; }
  return null;
}
function treeSegX(r, j, u) {           // the screen x of a point along stretch j (u 0..1), and how much it faces us
  const a = r.a + (j + u) * Math.PI / 3;
  return { x: width / 2 + treeRR() * Math.sin(a), c: Math.cos(a) };
}
function treeGone(r, j) {
  const g = r.segs[j], F = forest, T = F.tree;
  g.k = '.'; g.lit = g.torn = false;
  const p = treeSegX(r, j, 0.5), y = treeY(treeAlt(r.i)), s = addScore(TREE_PTS.bough);
  if (p.c > 0) floatingTexts.push({ x: Math.max(6, Math.min(width - 190, p.x - 60)), y: y - 30, text: 'THE TREE BLOSSOMS +' + s.totalPts, color: '#ffc2d6', alpha: 1, vy: -0.9 });
  sound.magicShimmer(0.8, 0.2);
  T.rings.forEach(q => { if (Math.abs(q.i - r.i) <= 1) q.segs.forEach(h => { if (h.k === 'H' && h.rot < 0.3) h.bloomTo = 1; }); });
}
function treeBurnSeg(g) { if (!g.lit) { g.lit = true; sound.fireRoar(); } }

// ---- the climb ----
function updateTree() {
  const F = forest, T = F.tree, half = 14;
  F.time += 1 / 60; levelTimerSeconds = F.time;
  if (F.t % 20 === 0) updateLevelBadgeUI();
  T.rot -= 0.0075;
  if (F.t === 240) forSayOnce('free', TREE_LINES.free, 260);

  retFly(dragon.baseX);                  // the same flight as Phaeton's tower and the castle levels
  dragon.velocity = Math.max(-8.5, Math.min(8.5, dragon.velocity));
  treeRings(half);
  if (state !== 'PLAYING') return;

  const alt = treeAltAt(dragon.y);
  while (T.passed < T.rings.length && alt > treeAlt(T.passed) + TREE_TH + half) {
    const r = T.rings[T.passed++];
    addScore(TREE_PTS.ring);
    const nx = T.rings[T.passed];
    if (nx && !nx.segs.some(g => g.k === '.')) forSayOnce('rot', TREE_LINES.rot, 240);
    if (T.passed === T.rings.length - 2) forSayOnce('peep', TREE_LINES.peep, 200);
  }
  // the crown closes over the last ring, and the ground only stops him
  const roof = treeAlt(T.rings.length - 1) + TREE_TH + 190;
  if (alt > roof) { dragon.y = treeY(roof); if (dragon.velocity < 0) dragon.velocity = 0; }
  if (dragon.y > treeY(0) - half) { dragon.y = treeY(0) - half; if (dragon.velocity > 0) dragon.velocity = 0; }

  // the view follows him, and everything on screen moves with it
  const dc = Math.max(-9, Math.min(9, (Math.max(0, alt - forFloorY() * 0.48) - T.cam) * 0.09));
  T.cam += dc;
  dragon.y += dc;
  [flames, particles, floatingTexts, F.thorns, F.spores, T.pods, F.leaves].forEach(A => A.forEach(p => { p.y += dc; }));
  F.creatures.forEach(c => { if (c.state !== 'ring') c.y += dc; });
  F.hearts.forEach(h => { if (h.alt === undefined) { h.y += dc; h.ty += dc; } else { h.y = h.ty = treeY(h.alt) + Math.sin(F.t * 0.05) * 6; } });

  const k = treeProgress();
  treeCreatures();
  if (state !== 'PLAYING') return;
  forUpdateShots();
  if (state !== 'PLAYING') return;
  forFlames();                            // creatures and spores first
  treeClusters();
  if (state !== 'PLAYING') return;
  treeFlames();
  forUpdateHearts();
  forUpdateLeaves(0);
  F.leaves.forEach(l => { l.y += 0.5; });

  // rotten pods dropping from the blight above him
  if (T.passed >= 2 && T.rings.some(r => treeAlt(r.i) > alt && treeRingLeft(r)) && --T.nextPod <= 0) {
    T.nextPod = 340 - 100 * k + Math.random() * 120;
    T.pods.push({ x: dragon.x + (Math.random() - 0.3) * 70, y: -30, v: 2, warn: 62, r: 14, rot: 0 });
  }
  T.pods.forEach(p => {
    if (p.warn > 0) { p.warn--; p.y = -30; return; }
    p.v += 0.12; p.y += p.v; p.rot += 0.08;
    if (Math.hypot(p.x - dragon.x, p.y - dragon.y) < p.r + half) { p.dead = true; forHitDragon(p.x); }
  });
  flames.forEach(f => { if (f.life > 0) T.pods.forEach(p => { if (p.warn <= 0 && !p.dead && Math.hypot(f.x - p.x, f.y - p.y) < p.r + 8) { p.dead = true; f.life = 0; addScore(5); sound.spiderSquish(); for (let i = 0; i < 12; i++) particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, size: 2 + Math.random() * 3, life: 22, color: i % 2 ? '#d8ff6a' : '#3a2440' }); } }); });
  T.pods = T.pods.filter(p => !p.dead && p.y < height + 40);
  if (state !== 'PLAYING') return;
  if (T.owl) treeOwl();

  // the count
  const left = treeLeft();
  if (left < T.left) {
    T.left = left; T.pulse = 24; T.idle = 0;
    if (!left) { treeClean(); return; }
    if (left === 5 || left === 1) showKhaleesiBanner(left === 1 ? TREE_LINES.one : TREE_LINES.few, 220);
    const m = Math.floor((1 - left / T.total) * 4);      // a checkpoint at each quarter of the blight
    if (m > T.marks) { T.marks = m; treeCheckpoint(); F.cpFlash = 150; }
  }
  if (T.pulse > 0) T.pulse--;
  treeHints(treeAltAt(dragon.y));
}
// where RESTART brings him back: the tree as it is now, and the open air above the ring below him
function treeCheckpoint() {
  const F = forest, T = F.tree, i = Math.max(-1, Math.min(T.rings.length - 1, Math.floor((treeAltAt(dragon.y) - treeAlt(0)) / TREE_GAP)));
  forCheckpoint = { lvl: 3, marks: T.marks, passed: T.passed, alt: i < 0 ? 180 : treeAlt(i) + TREE_TH + 78, rings: T.rings.map(r => r.segs.map(g => g.lit || g.torn ? '.' : g.k).join('')),
    alive: F.creatures.filter(c => !c.dead && c.state === 'ring').map(c => c.seed), hearts: F.hearts.filter(h => h.alt !== undefined && !h.drop).map(h => h.alt),
    clusters: TREE_CLUSTERS.map((d, n) => { const c = T.clusters.find(c => c.seed === n); return c ? c.lumps.slice() : Array(d.n).fill(0); }) };
}
// Sarai keeps watch: she speaks up when he leaves blight behind, at the top, and when he finds none for a while
function treeHints(alt) {
  const T = forest.tree, L = TREE_LINES, reach = TREE_GAP * 1.35;
  T.idle++;
  if (T.sayCool > 0) T.sayCool--;
  let missed = 0;
  T.rings.forEach(r => {
    const d = alt - treeAlt(r.i), todo = r.segs.some(g => g.k === 'X' && !g.lit && !g.torn) || forest.creatures.some(c => !c.dead && c.ring === r && c.state === 'ring') || T.clusters.some(c => c.ring === r);
    if (Math.abs(d) < TREE_GAP * 0.6) r.near = true;
    else if (r.near && Math.abs(d) > reach) { if (!todo) r.near = false; else if (!missed) missed = d > 0 ? -1 : 1; }
  });
  if (T.sayCool > 0 || khaleesiBannerTimer > 0) return;
  const say = t => { showKhaleesiBanner(t, 220); T.sayCool = 420; T.idle = 0; };
  if (missed) {
    T.rings.forEach(r => { if (Math.abs(alt - treeAlt(r.i)) > reach) r.near = false; });
    const lines = missed < 0 ? L.below : L.above;
    say(lines[(T.said = (T.said || 0) + 1) % lines.length]);
  } else if (alt > treeAlt(T.rings.length - 1) + 150 && !T.rings.slice(-1).some(treeRingLeft)) say(L.top);
  else if (T.idle > 720) {                 // nothing found for 12 seconds: the nearest of it
    const n = T.rings.filter(treeRingLeft).sort((a, b) => Math.abs(alt - treeAlt(a.i)) - Math.abs(alt - treeAlt(b.i)))[0];
    if (n) { const d = treeAlt(n.i) - alt; say(Math.abs(d) < forFloorY() * 0.5 ? L.here : d > 0 ? L.above[2] : L.below[2]); }
  }
}
// the last of it is gone: the whole tree blossoms, and they rise through it to the top
function treeClean() {
  const F = forest, T = F.tree;
  state = 'FOREST';
  isHoldingAction = false; holdTimer = 0; invulnerableTimer = 0; khaleesiBannerTimer = 0;
  flames = []; F.thorns = []; F.spores = []; T.pods = [];
  T.rings.forEach(r => r.segs.forEach(g => { g.bloomTo = 1; g.rot = 0; }));
  if (T.owl) { T.owl.st = 'climb'; T.owl.roar = 0; }
  const far = Math.max(0, treeAlt(T.rings.length - 1) - T.cam);
  F.scene = forNewScene('tree', [{ say: 'SARAI', text: TREE_LINES.clean1 }, { say: 'CYN', text: TREE_LINES.clean2 }, { act: 'rise', frames: Math.round(130 + far * 0.055), noSkip: true }], { rise: true, dy: dragon.y });
  sound.powerup(); sound.magicShimmer(2.5, 0.35);
}

function treeRings(half) {
  const F = forest, T = F.tree;
  T.rings.forEach(r => {
    r.a += r.d.w;
    r.segs.forEach((g, j) => {
      if (g.bloom < g.bloomTo) g.bloom = Math.min(1, g.bloom + 0.015);
      if (g.k === 'H' && g.rot > 0 && F.t - (g.sick || 0) > 2) g.rot = Math.max(0, g.rot - 0.004);   // the creature is gone: it recovers
      if (g.k === 'X') {
        g.hang = Math.min(1, g.hang + 0.015);
        if (g.lit || g.torn) { g.burn += 1 / TREE_BURN; if (g.burn >= 1) treeGone(r, j); }
      }
    });
    const top0 = treeY(treeAlt(r.i) + TREE_TH);
    if (top0 > height + 60 + TREE_LIFT || top0 + TREE_TH < -160 - TREE_LIFT) return;
    const y = dragon.y, off = treeOffAt(r, dragon.x), top = top0 + off, bot = top + TREE_TH;
    treeTwigHit(r, half);
    // the thorny vines under a rotten bough
    const v = treeSegAt(r, dragon.x);
    if (v.k === 'X' && !v.lit && !v.torn && v.hang > 0.6 && y - half < bot + TREE_HANG * 0.85 && y > bot - 6 && invulnerableTimer <= 0) { triggerHit(); dragon.velocity = 4.5; }
    if (y + half <= top || y - half >= bot) return;
    const g = treeBlock(r, dragon.x, 9);
    if (!g) return;
    const below = y > (top + bot) / 2, vel = dragon.velocity;
    dragon.y = below ? bot + half : top - half;
    if (below ? vel < 0 : vel > 0) { if (Math.abs(vel) > 2.6) sound.bonk(); dragon.velocity = below ? -vel * 0.25 : 0; }
  });
}

function treeFlames() {
  const F = forest, T = F.tree;
  flames.forEach(f => {
    if (f.life <= 0) return;
    for (const r of T.rings) {
      const top = treeY(treeAlt(r.i) + TREE_TH) + treeOffAt(r, f.x), bot = top + TREE_TH;
      if (f.y < top - 4 || f.y > bot + TREE_HANG + 6) continue;
      const g = treeSegAt(r, f.x);
      if (g.k === 'X') { f.life = 0; if (++g.heat >= TREE_HEAT) treeBurnSeg(g); return; }
      if (g.k === 'H' && f.y <= bot + 2) {        // green wood will not catch
        f.life = 0; F.fizzles++;
        if (F.fizzles > 24) forSayOnce('bark', FOR_LINES.bark, 220);
        if (Math.random() < 0.5) particles.push({ x: f.x, y: f.y, vx: -0.5 + Math.random(), vy: 0.6 + Math.random(), size: 3 + Math.random() * 3, life: 20, color: 'rgba(220,220,210,0.7)' });
        return;
      }
    }
  });
}

function treeCreatures() {
  const F = forest;
  for (const c of F.creatures) {
    if (c.dead) continue;
    c.t++;
    if (c.flash > 0) c.flash--;
    if (c.cool > 0) c.cool--;
    if (c.state === 'ring') {
      const r = c.ring, g = r.segs[c.seg], bot = treeY(treeAlt(r.i));
      if (g.k === '.') { c.state = 'fall'; c.vx = 0; c.vy = 0; if (c.x < -100) c.dead = true; continue; }   // its bough is gone
      if (c.kind !== 'bloom') { c.u += c.dir * c.crawl; if (c.u > 0.8) c.dir = -1; if (c.u < 0.2) c.dir = 1; }
      if (g.k === 'H') { g.sick = F.t; g.rot = Math.min(0.8, g.rot + TREE_ROT * (c.kind === 'brute' ? 1.8 : 1)); }
      const p = treeSegX(r, c.seg, c.u);
      if (bot < -60 || bot > height + 60 || p.c < 0.2) { c.x = c.y = -999; continue; }   // round the back, or off screen
      c.x = p.x; c.y = bot + treeOffU(r, c.seg, c.u) + c.r * 0.6; c.ang = Math.PI;
      if (g.k === 'H' && g.rot > 0.3) g.bloomTo = g.bloom = 0;
      if (c.shoot > 0) c.shoot--;
      if (!F.said[c.kind]) { F.said[c.kind] = true; showKhaleesiBanner(FOR_LINES[c.kind], 220); }
      const d = Math.hypot(dragon.x - c.x, dragon.y - c.y);
      if (c.kind === 'bloom') forUpdateBloom(c, d);
      else if (c.cool <= 0 && d < FOR_LEAP_RANGE && dragon.y > c.y - 10) forLeap(c);
      else if (c.shoot <= 0 && dragon.y > c.y && c.x > dragon.x + 50 && d < 360) forShoot(c);
      if (d < c.r + 12) forHitDragon(c.x);
    } else {
      c.vy += 0.25; c.x += c.vx; c.y += c.vy;
      if (c.state === 'air' && Math.hypot(dragon.x - c.x, dragon.y - c.y) < c.r + 14) { forHitDragon(c.x); c.state = 'fall'; c.vx = 2; c.vy = -2; }
      if (c.y > height + 40) c.dead = true;
    }
    if (state !== 'PLAYING') return;
  }
  F.creatures = F.creatures.filter(c => !c.dead);
}

// a side branch is solid healthy wood: he bumps off it (it never costs a heart)
function treeTwigHit(r, half) {
  r.segs.forEach((g, j) => {
    const P = g.twig && treeTwigPts(r, j); if (!P) return;
    for (let q = 0; q < 2; q++) {
      const [x0, y0] = P[q], [x1, y1] = P[q + 1], dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
      const k = Math.max(0, Math.min(1, ((dragon.x - x0) * dx + (dragon.y - y0) * dy) / L2)), px = x0 + dx * k, py = y0 + dy * k;
      const ex = dragon.x - px, ey = dragon.y - py, d = Math.hypot(ex, ey), need = half + (q ? 3.5 : 5);
      if (d >= need) continue;
      const nx = d > 0.01 ? ex / d : 0, ny = d > 0.01 ? ey / d : -1;
      dragon.x += nx * (need - d); dragon.y += ny * (need - d);
      const vn = dragon.velocity * ny;
      if (vn < 0) { if (Math.abs(dragon.velocity) > 2.6) sound.bonk(); dragon.velocity -= dragon.velocity * ny * ny * 1.2; }
    }
  });
}

// ---- the big blight clusters ----
// where a cluster is on screen, and whether it faces him (round the back it can't be seen, burned or touched)
function treeClusterPos(c) {
  const T = forest.tree;
  if (c.trunk) { const a = c.a + T.rot, cs = Math.cos(a); c.x = width / 2 + treeR() * Math.sin(a); c.y = treeY(c.alt); c.face = cs; }
  else { const p = treeSegX(c.ring, c.j, c.u); c.x = p.x; c.y = treeY(treeAlt(c.ring.i)) + treeOffU(c.ring, c.j, c.u) + c.R * 0.72; c.face = p.c; }
  c.vis = c.face > 0.3 && c.y > -80 && c.y < height + 80;
}
// each lump's place in the mass (local px, before the turn squeezes it)
function treeLumpXY(c, k) {
  if (!k) return [0, c.trunk ? 0 : 4];
  const a = k * 2.4 + c.seed, d = c.R * (0.42 + 0.14 * (k % 2));
  return [Math.cos(a) * d, Math.sin(a) * d * (c.trunk ? 1 : 0.8) + (c.trunk ? 0 : 2)];
}
function treeClusters() {
  const F = forest, T = F.tree, half = 14;
  T.clusters.forEach(c => {
    c.t++; if (c.flash > 0) c.flash--; if (c.cool > 0) c.cool--;
    treeClusterPos(c);
    if (!c.trunk) { const g = c.ring.segs[c.j]; if (g.k === 'H') { g.sick = F.t; g.rot = Math.min(0.85, g.rot + TREE_ROT * 1.5); g.bloomTo = g.bloom = 0; } }
    if (!c.vis) { c.open = Math.max(0, c.open - 0.03); return; }
    if (!F.said.cluster) { F.said.cluster = true; showKhaleesiBanner(TREE_LINES.cluster, 240); }
    const sx = 0.45 + 0.55 * c.face;
    // his flames: each one bursts into the lump it reaches
    flames.forEach(f => {
      if (f.life <= 0 || Math.hypot((f.x - c.x) / sx, f.y - c.y) > c.R + 8) return;
      let best = -1, bd = 1e9;
      c.lumps.forEach((h, k) => { if (h <= 0) return; const [lx, ly] = treeLumpXY(c, k), d = Math.hypot(c.x + lx * sx - f.x, c.y + ly - f.y); if (d < bd) { bd = d; best = k; } });
      if (best < 0) return;
      f.life = 0; c.flash = 6;
      if (--c.lumps[best] <= 0) {
        const [lx, ly] = treeLumpXY(c, best), s = addScore(TREE_PTS.lump);
        sound.spiderSquish(); F.shake = Math.max(F.shake || 0, 2);
        for (let i = 0; i < 16; i++) particles.push({ x: c.x + lx * sx, y: c.y + ly, vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.6) * 7, size: 2 + Math.random() * 3, life: 26, color: i % 3 ? '#d8ff6a' : '#3a2440' });
        floatingTexts.push({ x: Math.max(6, Math.min(width - 90, c.x - 20)), y: c.y - 30, text: '+' + s.totalPts, color: '#d8ff6a', alpha: 1, vy: -0.9 });
      } else for (let i = 0; i < 3; i++) particles.push({ x: f.x, y: f.y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, size: 2 + Math.random() * 2, life: 14, color: '#d8ff6a' });
    });
    const alive = c.lumps.filter(h => h > 0).length;
    if (!alive) { treeClusterDies(c); return; }
    // it swells, then spits spores at him
    const d = Math.hypot(dragon.x - c.x, dragon.y - c.y);
    if (c.cool <= 0 && d < 420) {
      c.open = Math.min(1, c.open + 1 / 46);
      if (c.open >= 1) {
        const ang = Math.atan2(dragon.y - c.y, dragon.x - c.x), n = Math.min(5, 1 + alive);
        for (let k = 0; k < n; k++) { const a = ang + (k - (n - 1) / 2) * 0.3; F.spores.push({ x: c.x, y: c.y, vx: Math.cos(a) * 1.7, vy: Math.sin(a) * 1.7, life: 300, r: 7, t: Math.random() * 6 }); }
        c.cool = 300 + Math.random() * 120; c.open = 0; sound.spawnWail(0.2);
      }
    } else c.open = Math.max(0, c.open - 1 / 30);
    if (d < c.R * 0.8 + half && state === 'PLAYING') forHitDragon(c.x);
  });
  T.clusters = T.clusters.filter(c => !c.dead);
}
function treeClusterDies(c) {
  const F = forest, T = F.tree, s = addScore(TREE_PTS.cluster);
  c.dead = true;
  sound.magicShimmer(1, 0.25); F.shake = Math.max(F.shake || 0, 5);
  floatingTexts.push({ x: Math.max(6, Math.min(width - 190, c.x - 70)), y: c.y - 46, text: 'CLUSTER BURNED +' + s.totalPts, color: '#ffc2d6', alpha: 1, vy: -0.9 });
  for (let i = 0; i < 26; i++) particles.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.7) * 8, size: 2 + Math.random() * 3, life: 34, color: ['#ffc2d6', '#fff6c0', '#d8ff6a'][i % 3] });
  T.rings.forEach(q => { if (Math.abs(q.i - c.ring.i) <= 1) q.segs.forEach(h => { if (h.k === 'H') h.bloomTo = 1; }); });
  // and leaves a heart, floating where it was (out in front of the trunk, clear of the boughs)
  const alt = c.trunk ? c.alt : treeAlt(c.ring.i) - TREE_GAP * 0.42;
  F.hearts.push({ wx: Math.max(40, Math.min(width - 40, c.x)) + (F.scroll || 0), alt: alt, y: c.y, ty: c.y, bob: 0, drop: true });
}
// every bit of blight left, as points on screen (y may be far off it): for the arrow to what is left below him
function treeBlightSpots() {
  const F = forest, T = F.tree, out = [], side = p => p.c > 0 ? p.x : width - p.x;
  T.rings.forEach(r => r.segs.forEach((g, j) => { if (g.k === 'X' && !g.lit && !g.torn) out.push({ x: side(treeSegX(r, j, 0.5)), y: treeY(treeAlt(r.i)) }); }));
  F.creatures.forEach(c => { if (!c.dead && c.state === 'ring') out.push({ x: side(treeSegX(c.ring, c.seg, c.u)), y: treeY(treeAlt(c.ring.i)) }); });
  T.clusters.forEach(c => { treeClusterPos(c); out.push({ x: c.face > 0 ? c.x : width - c.x, y: c.y, n: c.lumps.filter(h => h > 0).length }); });
  return out;
}

// the owlbear climbing the trunk at his side: she pounces on creatures, and now and then tears down a rotten bough
function treeOwl() {
  const F = forest, T = F.tree, O = T.owl, alt = treeAltAt(dragon.y);
  O.t++;
  if (O.cool > 0) O.cool--;
  if (O.roar > 0) O.roar--;
  if (O.st === 'climb') {
    const gx = width * 0.72 + Math.sin(F.t * 0.013) * width * 0.07, da = alt - 46 - O.alt, v = Math.max(-5.5, Math.min(5.5, da * 0.05));
    O.x += (gx - O.x) * 0.04; O.alt += v; O.run += 0.05 + Math.abs(v) * 0.09; O.v = v;
    if (O.alt < 50) O.alt = 50;
    if (O.cool > 0) return;
    const y = treeY(O.alt), c = F.creatures.filter(c => c.state === 'ring' && c.x > 0 && c.x < width && Math.hypot(c.x - O.x, c.y - y) < 230).sort((a, b) => Math.hypot(a.x - O.x, a.y - y) - Math.hypot(b.x - O.x, b.y - y))[0];
    if (c) { O.st = 'pounce'; O.t = 0; O.target = c; O.x0 = O.x; O.a0 = O.alt; sound.whoosh(); return; }
    const r = T.rings.find(r => treeAlt(r.i) > O.alt + 60);   // the ring above her
    if (r && O.alt > treeAlt(r.i) - 200) {
      const j = r.segs.findIndex((g, j) => g.k === 'X' && !g.lit && !g.torn && treeSegX(r, j, 0.5).c > 0.5 && Math.abs(treeSegX(r, j, 0.5).x - O.x) < 110);
      if (j >= 0) { O.st = 'tear'; O.t = 0; O.seg = { r: r, j: j }; O.x0 = O.x; O.a0 = O.alt; sound.owlbearRoar(0.4); O.roar = 30; }
    }
  } else if (O.st === 'pounce') {
    const c = O.target, k = Math.min(1, O.t / 22);
    if (c.dead || c.state !== 'ring' || c.x < -100) { O.st = 'climb'; O.cool = 60; return; }
    O.x = O.x0 + (c.x - O.x0) * k; O.alt = O.a0 + (treeAltAt(c.y) - 34 - O.a0) * k + Math.sin(k * Math.PI) * 30;
    if (k >= 1) { forKillCreature(c, false, true); O.roar = 26; sound.owlbearRoar(0.35); O.st = 'climb'; O.cool = 230; forSayOnce('owl', TREE_LINES.owl, 200); }
  } else {                                  // 'tear': up to the bough, and rip it down
    const r = O.seg.r, g = r.segs[O.seg.j], k = Math.min(1, O.t / 26), p = treeSegX(r, O.seg.j, 0.5);
    O.x = O.x0 + (p.x - O.x0) * k; O.alt = O.a0 + (treeAlt(r.i) - 84 - treeOffU(r, O.seg.j, 0.5) - O.a0) * k;
    if (O.t === 34 && g.k === 'X') { g.torn = true; sound.vineSnap(); F.shake = 5; forSayOnce('owl', TREE_LINES.owl, 200); }
    if (O.t > 60) { O.st = 'climb'; O.cool = 520; }
  }
}

// ---- the scenes: arriving at the foot of the tree, and the nest at the top (state 'FOREST', kind 'tree') ----
function treeNestSteps() {
  const L = TREE_LINES, ally = forOwlAlly;
  return [{ act: 'land', frames: 110 }].concat(ally ? [
    { say: 'SARAI', text: L.n1 }, { act: 'owlIn', frames: 130, noSkip: true }, { say: 'SARAI', text: L.n2 }
  ] : [
    { say: 'SARAI', text: L.l1 }, { say: 'CYN', text: L.l2 }, { say: 'SARAI', text: L.l3 }, { act: 'fetch', frames: 170, noSkip: true },
    { act: 'owlIn', frames: 130, noSkip: true }, { say: 'SARAI', text: L.l4 }
  ], [
    { act: 'hoot', frames: 190, noSkip: true }, { say: 'OWLB', text: L.n3 }, { say: 'SARAI', text: L.n4 }, { say: 'CYN', text: L.n5 }, { say: 'SARAI', text: L.n6 }, { say: 'CYN', text: L.n7 },
    { act: 'cuddle', frames: 150 }, { say: 'SARAI', text: L.d1 }, { say: 'CYN', text: L.d2 }, { act: 'leave', frames: 110, noSkip: true }, { say: 'SARAI', text: L.d3 }, { act: 'dryad', frames: 70, noSkip: true }
  ]);
}
function startNest() {
  const F = forest;
  state = 'FOREST';
  isHoldingAction = false; holdTimer = 0; invulnerableTimer = 0; khaleesiBannerTimer = 0;
  flames = []; F.creatures = []; F.thorns = []; F.spores = []; F.hearts = []; F.tree.pods = [];
  const r = addScore(TREE_PTS.top);
  lives = maxLives; updateHeartsDisplay();
  F.scene = forNewScene('tree', treeNestSteps(), { nest: true, fade: 1, owlX: 1.35, owlHop: 0, hoot: 0, hearts: [], gone: 0 });
  floatingTexts = [{ x: width * 0.22, y: height * 0.32, text: 'THE TREETOP +' + r.totalPts, color: '#ffe08a', alpha: 1.6, vy: -0.4 }];
  sound.powerup();
}
// where things are at the treetop (screen): the nest, and the branch he perches on
function treeNestGeom() { const y = height * 0.66; return { x: width * 0.60, y: y, rx: Math.min(150, width * 0.36), perchX: width * 0.17, perchY: y - 30 }; }
function treeEnter(s) {
  const S = forest.scene;
  if (s.act === 'owlIn') sound.whoosh();
  else if (s.act === 'lookUp') sound.stoneGrind();
  else if (s.act === 'hoot') S.hoot = 1;
  else if (s.act === 'cuddle') treeHoot(0.6, 1.5);
  else if (s.say === 'OWLB') treeHoot(0.8, 1);
}
function updateTreeScene(S, s) {
  const F = forest, T = F.tree;
  if (S.clock % 26 === 0) dragon.wingState = 0.8;
  dragon.velocity = 0;
  if (S.rise) {                            // up through the blossom
    T.rot -= 0.005; T.rings.forEach(r => { r.a += r.d.w * 0.5; r.segs.forEach(g => { g.bloom = Math.min(g.bloomTo, g.bloom + 0.012); }); });
    if (S.cam0 === undefined) S.cam0 = T.cam;
    const e = s.act === 'rise' ? forEase(S.t / s.frames) : 0, top = treeAlt(T.rings.length - 1) - forFloorY() * 0.35, v = T.cam;
    T.cam = S.cam0 + (Math.max(top, S.cam0) - S.cam0) * e;
    dragon.x += (width * 0.3 - dragon.x) * 0.04; dragon.y += (forFloorY() * 0.5 + Math.sin(S.clock * 0.06) * 8 - dragon.y) * 0.04;
    if (T.owl) { const O = T.owl, a = treeAltAt(forFloorY() * 0.62); O.run += 0.04 + Math.abs(T.cam - v) * 0.03; O.x += (width * 0.7 - O.x) * 0.05; O.alt += (a - O.alt) * 0.2; }
    if (s.act === 'rise' && S.t > s.frames - 40) S.fade = Math.min(1, S.fade + 1 / 38);
    if (s.act === 'rise' && S.t >= s.frames) { startNest(); return 'done'; }
    return null;
  }
  if (!S.nest) {                            // at the foot of the tree: the view tips up it and back
    const up = s.act === 'lookUp' ? Math.sin(Math.min(1, S.t / s.frames) * Math.PI) : 0;
    const want = up * 900, d = want - T.cam;
    T.cam = want; T.rot -= 0.003; T.rings.forEach(r => { r.a += r.d.w * 0.4; });
    S.dy = (S.dy === undefined ? forFloorY() * 0.62 : S.dy);
    dragon.x += (dragon.baseX + 10 - dragon.x) * 0.06;
    dragon.y = S.dy + Math.sin(S.clock * 0.05) * 7 + T.cam;
    if (T.owl) { T.owl.alt = 60; T.owl.x = width * 0.78 - Math.min(1, S.clock / 90) * width * 0.06; T.owl.run += S.clock < 90 ? 0.2 : 0; }
    if (s.act === 'go' && S.t >= s.frames) {
      F.scene = null; F.title = 230; T.cam = 0; dragon.y = S.dy; dragon.velocity = -4; state = 'PLAYING'; invulnerableTimer = 60; F.t = 0;
      return 'done';
    }
    return null;
  }
  const G = treeNestGeom();
  if (S.fade > 0 && s.act !== 'fetch' && s.act !== 'dryad') S.fade = Math.max(0, S.fade - 1 / 45);
  const off = s.act === 'leave' || S.left;
  if (s.act === 'leave') S.left = true;
  const tx = off ? width * 0.40 : G.perchX, ty = off ? height * 0.34 + Math.sin(S.clock * 0.06) * 8 : G.perchY;
  dragon.x += (tx - dragon.x) * 0.05; dragon.y += (ty - dragon.y) * 0.05;
  if (s.act === 'fetch') {                  // back down for her, and up again
    S.fade = S.t < 45 ? S.t / 45 : S.t > 125 ? Math.max(0, 1 - (S.t - 125) / 45) : 1;
    if (S.t === 70 || S.t === 88 || S.t === 104) sound.vineSnap();
    if (S.t === 118) { forOwlAlly = true; F.owlFreed = true; sound.owlbearRoar(0.5); }
  }
  if (s.act === 'owlIn') {                  // she comes up over the edge and into the nest
    const k = Math.min(1, S.t / 90), e = forEase(k);
    S.owlX = 1.35 + (0.80 - 1.35) * e; S.owlHop = Math.abs(Math.sin(k * Math.PI * 2)) * 34;
    if (S.t === 90) { S.owlHop = 0; S.shake = 4; S.home = true; }
  }
  if (s.act === 'hoot') {
    if (S.t === 30 || S.t === 100) { treeHoot(1, 1); S.puff = 26; S.hearts.push({ x: width * S.owlX - 24, y: G.y - 130, t: 0 }, { x: width * S.owlX + 4, y: G.y - 144, t: -14 }); }
    if (S.t === 140) treeHoot(0.5, 1.9);
  }
  if (S.puff > 0) S.puff--;
  if (s.act === 'cuddle' && S.t % 40 === 10) S.hearts.push({ x: G.x - 30 + Math.random() * 60, y: G.y - 70, t: 0 });
  S.hearts.forEach(h => { h.t++; }); S.hearts = S.hearts.filter(h => h.t < 100);
  if (s.act === 'leave') S.owlX = 0.80 - forEase(S.t / s.frames) * 0.02;
  if (s.act === 'dryad') {
    S.fade = Math.min(1, S.t / 60);
    if (S.t >= s.frames) { startDryadBoss(true, false); return 'done'; }
  }
  return null;
}
// an owlbear's hoot: deep and soft, one long and two short; pitch 1.5 and up is the owlets
function treeHoot(vol, pitch) {
  if (sound.muted || sound.hidden) return;
  sound.init();
  const c = sound.ctx; if (!c) return;
  [[0, 0.16], [0.26, 0.16], [0.52, 0.55]].forEach(([at, len]) => {
    const now = c.currentTime + at + 0.02, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
    o.type = 'sine'; o2.type = 'triangle'; g2.gain.value = 0.25;
    [[o, 1], [o2, 2]].forEach(([q, m]) => { q.frequency.setValueAtTime(250 * pitch * m, now); q.frequency.linearRampToValueAtTime(300 * pitch * m, now + len * 0.3); q.frequency.linearRampToValueAtTime(235 * pitch * m, now + len); });
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.32 * vol, now + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, now + len + 0.08);
    o.connect(g); o2.connect(g2).connect(g); g.connect(c.destination);
    o.start(now); o2.start(now); o.stop(now + len + 0.1); o2.stop(now + len + 0.1);
  });
}

// debug: Shift+B the Mother Tree from its foot, Shift+H the tree with its lower half clean, Shift+M the nest (Shift+X: the owlbear was left behind)
function treeDebugKey(code) {
  forOwlAlly = code !== 'KeyX';
  if (code === 'KeyH') {   // half the tree clean
    startTree(false, false);
    const T = forest.tree; T.rings.forEach(r => { if (r.i < 9) r.segs.forEach(g => { if (g.k === 'X') g.k = '.'; }); });
    forest.creatures = forest.creatures.filter(c => c.ring.i >= 9);
    T.clusters = T.clusters.filter(c => c.ring.i >= 9);
    T.marks = 2; T.passed = 9; treeCheckpoint(); forCheckpoint.alt = treeAlt(8) + 85; startTree(false, true); return;
  }
  startTree(code === 'KeyB', false);
  if (code !== 'KeyB') { startNest(); }
}
