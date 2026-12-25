// render-sarai.js — Dragon Queen Sarai's sprite, after the storybook pictures (parapet.jpg, cathedral_ride.jpg): long
// copper hair that streams out as she moves, her gold circlet, a laced green tunic with gold trim, cream sleeves,
// leather bracers, belt, pouch and tall boots. Seen from the side; one drawing for every scene:
//   drawSarai(g, x, y, sc, pose, t, face, o)   units with her feet at 0, about 42 tall (SAR_DUN px a unit in the stealth levels)
//   drawDunSarai()        the stealth levels (dungeon.js, banquet.js, rescue.js)
//   drawKhaleesiSprite()  on the towers, stepping down beside Cyndraxx, the reunion
// drawDragon() seats her on his back with the 'ride' pose.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const SAR_DUN = 1.42;            // px per unit in the stealth levels: about 60 px tall
const SAR_COL = { out: '#24130e', hair: '#c8421e', hairL: '#ee7a34', hairD: '#8a2612', skin: '#f0c4a0', skinD: '#d09a78', green: '#3b7a42', greenL: '#579a55', greenD: '#275430',
  cream: '#e0d4b8', creamD: '#b5a686', leather: '#6e4326', leatherD: '#4a2c1a', leatherL: '#94623a', legs: '#4a3a30', legsD: '#33271f', gold: '#e0b04a' };

function sarPath(g, p) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); }
function sarFill(g, p, c, w) { sarPath(g, p); g.closePath(); g.fillStyle = c; g.fill(); if (w) { g.strokeStyle = SAR_COL.out; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } }
function sarLine(g, p, c, w) { sarPath(g, p); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
function sarCurve(g, p, c, w) { g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
// a smooth closed shape through points
function sarBlob(g, p, c, w) {
  const n = p.length / 2, X = i => p[(i % n) * 2], Y = i => p[(i % n) * 2 + 1];
  g.beginPath(); g.moveTo((X(0) + X(1)) / 2, (Y(0) + Y(1)) / 2);
  for (let i = 1; i <= n; i++) g.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
  g.closePath(); g.fillStyle = c; g.fill();
  if (w) { g.strokeStyle = SAR_COL.out; g.lineWidth = w; g.stroke(); }
}
// one lock of hair, tapering from w to a point along a curve
function sarLock(g, a, b, c, d, w, col) {
  const A = [], B = [], n = 7;
  let px = 0, py = 0;
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u, k0 = v * v * v, k1 = 3 * v * v * u, k2 = 3 * v * u * u, k3 = u * u * u;
    const x = k0 * a[0] + k1 * b[0] + k2 * c[0] + k3 * d[0], y = k0 * a[1] + k1 * b[1] + k2 * c[1] + k3 * d[1];
    let dx = i ? x - px : b[0] - a[0], dy = i ? y - py : b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1, r = w + (0.3 - w) * u; dx *= r / l; dy *= r / l;
    A.push(x - dy, y + dx); B.unshift(x + dy, y - dx); px = x; py = y;
  }
  for (let i = 0; i < B.length; i += 2) A.push(B[i], B[i + 1]);
  sarFill(g, A, col, 0);
}

// where her joints are. hip [x, y]; lean of the body; legs [knee x, y, foot x, y] and arms [elbow x, y, hand x, y], N the
// near side, F the far; flow: 0 her hair hangs, 1 it streams behind her; skirt: 1 spread over her knees
function sarPose(pose, a, killT, reach) {
  const s = Math.sin(a), c = Math.cos(a);
  if (pose === 'walk') {
    const leg = (s, c) => { const up = Math.max(0, c); return [s * 2.6 + 1 + up, -9.8 - up * 0.8, s * 5.4, -up * 2.2]; };
    return { hip: [0, -19], lean: 0.06, legN: leg(s, c), legF: leg(-s, -c), armN: [-s * 2 - 0.6, -25, -s * 4.6 + 1.6, -19.4], armF: [s * 2 - 0.6, -25, s * 4.6 + 1.6, -19.6], flow: 0.5 };
  }
  if (pose === 'run') {
    const leg = (s, c) => { const up = Math.max(0, c); return [s * 5 + 2 + up * 1.6, -10.6 - up * 2.6, s * 10.4 - up * 3 - 1, -up * 7.4 - (s < 0 ? -s * 2.6 : 0)]; };
    const arm = s => [s * 5, -26 + Math.abs(s) * 0.6, s * 6 + 4, -22 - Math.max(0, s) * 7.6];
    return { hip: [0, -19 - Math.abs(c) * 0.8], lean: 0.22, legN: leg(s, c), legF: leg(-s, -c), armN: arm(-s), armF: arm(s), flow: 1 };
  }
  if (pose === 'jump') return { hip: [0, -19], lean: 0.12, legN: [5.6, -14.4, 3.4, -6.4], legF: [-2.4, -10.6, -7.4, -5.4], armN: [5.6, -29.4, 9.4, -33.4], armF: [-4.6, -29, -8.4, -32], flow: 0.8 };
  if (pose === 'hide') return { hip: [-2.4, -9.6], lean: 0.32, legN: [6, -10.4, 3.4, 0], legF: [2.4, -4.4, -4.4, -0.6], armN: [6.4, -17, 10.4, -14.8], armF: [3, -15, 7.6, -11.6], flow: 0.15, skirt: 1 };
  if (pose === 'kill') { const e = Math.sin(Math.min(1, killT / 8) * Math.PI / 2); return { hip: [0.6 * e, -19 + 1.6 * e], lean: 0.24 * e, legN: [2.2 + 5.2 * e, -9.6 - 1.4 * e, 2.6 + 4.8 * e, 0], legF: [-1.6 - 3.2 * e, -9.4, -2.4 - 8.2 * e, 0], armN: [3 + 5.6 * e, -26 - 3.4 * e, 6 + 9 * e, -26 - 4 * e], armF: [-3.8, -24.6, -5.4, -20], flow: 0.35 + 0.5 * e }; }
  if (pose === 'reach') { const d = reach * 6, h = 2.4 + reach * 21; return { hip: [d * 0.6, -19 + reach], lean: 0.34 * reach, legN: [2.2 + d, -9.8, 2.6 + d, 0], legF: [-1.6, -9.6, -2.4, 0], armN: [2.6 + (h - 2.4) * 0.6, -25.4, 4 + h, -24], armF: [-3 + d, -24.6, -3.4 + d, -19.6], flow: 0.3 }; }
  if (pose === 'crawl') return { hip: [-7, -7.6], lean: 1.3, legN: [-3.6 - s * 1.4, -1.6, -11 - s * 1.4, -0.6], legF: [-4.6 + s * 1.4, -1.6, -12 + s * 1.4, -0.6], armN: [4.6 + s * 0.8, -6, 5.6 + s * 2, -1], armF: [5 - s * 0.8, -6, 6 - s * 2, -1], flow: 0.92, skirt: 1 };
  if (pose === 'hang') return { hip: [0, -18], lean: 0, legN: [1.6, -9, 0.4, -0.6], legF: [-1.4, -9, -3.4, -1.4], armN: [2.4, -37.6, 1.8, -46], armF: [-2.4, -37.4, -2, -46], flow: 0.45, over: 1 };
  if (pose === 'push') return { hip: [-1.6, -18], lean: 0.42, legN: [3.4, -10, 1.4, 0], legF: [-4, -9.4, -9.6, 0], armN: [7.6, -26, 12, -26.4], armF: [7.4, -23.4, 11.8, -22.4], flow: 0.35 };
  if (pose === 'pour') return { hip: [0, -19], lean: 0.04, legN: [2.2, -9.6, 2.6, 0], legF: [-1.6, -9.6, -2.4, 0], armN: [5.4, -31, 8.6, -39], armF: [-4, -25, -3, -19.4], flow: 0.3 };
  if (pose === 'ride') return { hip: [0, -9], lean: 0.3, legN: [7, -7.4, 4.4, 1.6], legF: [6, -7, 5, 1], armN: [6.6, -15.6, 11, -13.4], armF: [7, -15.4, 11.6, -13], flow: 1, skirt: 1 };
  return { hip: [0, -19], lean: 0, legN: [2.2, -9.6, 2.6, 0], legF: [-1.6, -9.6, -2.4, 0], armN: [2.4, -24.6, 4.6, -19], armF: [-4.4, -25, -4.6, -19.4], flow: 0.35 };
}

// o: anim (the walk and run cycles), killT, reach, dagger, flow (wind in her hair), dress (dunSaraiDress: a servant's livery)
function drawSarai(g, x, y, sc, pose, t, face, o) {
  o = o || {};
  const q = sarPose(pose, o.anim || 0, o.killT || 0, o.reach || 0), DR = o.dress, F = o.flow === undefined ? q.flow : o.flow;
  const C = DR ? Object.assign({}, SAR_COL, { green: DR.c, greenL: DR.c, greenD: DR.d, gold: DR.trim || DR.belt, leather: DR.belt }) : SAR_COL, boot = SAR_COL.leather;
  const wave = Math.sin(t * 0.13) * 0.8, hx = q.hip[0], hy = q.hip[1];
  g.save(); g.translate(x, y); g.scale(sc * (face || 1), sc);
  // her body's frame: origin at the hip, leaning
  const c = Math.cos(q.lean), s = Math.sin(q.lean);
  const T = p => { const r = []; for (let i = 0; i < p.length; i += 2) r.push(hx + p[i] * c - p[i + 1] * s, hy + p[i] * s + p[i + 1] * c); return r; };
  const sh = T([0.4, -11.6]), hd = T([1.2, -17.2]), hl = q.lean * 0.35, hc = Math.cos(hl), hs = Math.sin(hl);
  const H = p => { const r = []; for (let i = 0; i < p.length; i += 2) r.push(hd[0] + p[i] * hc - p[i + 1] * hs, hd[1] + p[i] * hs + p[i + 1] * hc); return r; };

  const leg = (l, near) => {
    const a = near ? C.legs : C.legsD, b = near ? boot : C.leatherD, kx = l[0], ky = l[1], fx = l[2], fy = l[3], ox = hx + (near ? 0.8 : -0.8);
    const mx = kx + (fx - kx) * 0.18, my = ky + (fy - ky) * 0.18;
    sarLine(g, [ox, hy, kx, ky], C.out, 4.4); sarLine(g, [kx, ky, fx, fy - 2.4], C.out, 4);
    sarLine(g, [ox, hy, kx, ky], a, 3.6); sarLine(g, [mx, my, fx, fy - 2], b, 3.3);
    sarLine(g, [mx - 1.4, my, mx + 1.4, my + 0.2], near ? C.leatherL : boot, 1);
    sarFill(g, [fx - 1.7, fy - 2.2, fx + 1.6, fy - 2.2, fx + 3.6, fy - 0.8, fx + 3.6, fy, fx - 1.7, fy], b, 0.4);
  };
  const arm = (a, near) => {
    const cr = near ? C.cream : C.creamD, x0 = sh[0] + (near ? 0.4 : -0.6), y0 = sh[1], ex = a[0], ey = a[1], wx = a[2], wy = a[3], dx = ex - x0, dy = ey - y0, l = Math.hypot(dx, dy) || 1;
    sarLine(g, [x0, y0, ex, ey, wx, wy], C.out, 3.5); sarLine(g, [x0, y0, ex, ey], cr, 2.8);
    sarLine(g, [x0, y0, x0 + dx * 0.5, y0 + dy * 0.5], near ? C.green : C.greenD, 3.2);
    const bx = x0 + dx * 0.62, by = y0 + dy * 0.62; sarLine(g, [bx + dy / l * 1.5, by - dx / l * 1.5, bx - dy / l * 1.5, by + dx / l * 1.5], C.gold, 0.6);
    sarLine(g, [ex, ey, wx, wy], cr, 2.5); sarLine(g, [ex + (wx - ex) * 0.25, ey + (wy - ey) * 0.25, ex + (wx - ex) * 0.85, ey + (wy - ey) * 0.85], near ? boot : C.leatherD, 2.7);
    if (near && o.dagger) {
      g.save(); g.translate(wx, wy); g.rotate(pose === 'crawl' ? 0 : Math.atan2(wy - ey, wx - ex) * 0.5);
      sarFill(g, [1, -0.9, 7.4, -0.5, 9, 0.2, 7.4, 0.7, 1, 0.8], '#e6edf4', 0.35); g.fillStyle = SAR_COL.gold; g.fillRect(0.8, -2, 0.9, 4); g.restore();
    }
    g.fillStyle = near ? C.skin : C.skinD; g.beginPath(); g.arc(wx + 0.3, wy, 1.4, 0, Math.PI * 2); g.fill();
  };
  const crown = H([3.7, -2.2, 3.4, -4.6, 1.2, -6.4, -1.8, -6.6, -4.4, -5, -5.6, -2, -5.4, 1.6, -4.4, 4.6, -2.2, 5, -1.6, 2.6, -1.2, 0, -0.2, -1.8, 1.8, -2.9]);

  if (!q.over) arm(q.armF, false);
  leg(q.legF, false);
  // her hair, behind her: first its outline, then the locks, so no line crosses it
  sarBlob(g, crown, C.out, 1);
  const lock = (ox, oy, len, w, ph, col) => {
    if (DR) len *= 0.3;                                  // pinned up under a servant's cap
    const dx = -len * (0.35 + 0.65 * F), dy = len * (1 - F * 0.78), wv = Math.sin(t * 0.13 + ph) * (0.6 + F), a = [hd[0] + ox, hd[1] + oy];
    sarLock(g, a, [a[0] + dx * 0.2 - 1.6, a[1] + dy * 0.4 - F * 2.4], [a[0] + dx * 0.72, a[1] + dy * 0.66 + 2.4 + wv * 1.6], [a[0] + dx, a[1] + dy + wv], w, col);
  };
  const L4 = [[-1.4, -3.4, 14, 3.4, 0.2], [-2, -0.6, 16.4, 4, 0.9], [-1.4, 2.4, 15.4, 3.8, 1.8], [-0.6, 4.2, 12.4, 2.6, 2.7]];
  L4.forEach(k => lock(k[0], k[1], k[2] + 1, k[3] + 0.5, k[4], C.out));
  L4.forEach((k, i) => lock(k[0], k[1], k[2], k[3], k[4], i === 3 ? C.hairD : C.hair));
  [[-1.6, -4, 13, 0.9, 0.2, C.hairL], [-2, -1.6, 15, 1.1, 0.9, C.hairL], [-2, 0.8, 15, 0.8, 1.1, C.hairD], [-1.4, 2, 14, 1, 1.8, C.hairL], [-1, 3.6, 13, 0.7, 2.2, C.hairD]].forEach(k => lock(...k));
  leg(q.legN, true);

  // the skirts of her tunic, split over her leggings
  if (q.skirt) sarFill(g, T([-3.4, -3, 3.4, -3, 7.4, 1.4, 5.4, 4.2, -1, 4, -6.6 - wave * 0.6, 4.6, -6, 1]), C.green, 0.5);
  else {
    const bx = -5.8 - F * 3.4 + wave * 0.5, by = 5.6 - F;
    sarFill(g, T([-3, -3, 3.2, -3, 5.6 + F, 5, 1.6, 6.4, 0.8, 3, -0.6, 6.8, bx, by, -4.2, 1]), C.green, 0.5);
    sarFill(g, T([-3, -3, -0.8, -3, -1.4, 6.6, bx, by, -4.2, 1]), C.greenD); sarLine(g, T([0.8, 3, 1.6, 6.2, 5.4 + F, 4.8]), C.gold, 0.5);
  }
  // the bodice, laced at the front (a servant's livery has a braided front instead), belt and pouch
  sarFill(g, T([-3.3, -12.6, 2.6, -13, 4.4, -8.8, 2.9, -3, -2.9, -3, -3.9, -8]), C.green, 0.5);
  sarFill(g, T([-3.3, -12.6, -1.2, -12.8, -1.4, -3, -2.9, -3, -3.9, -8]), C.greenD);
  if (DR) sarLine(g, T([1.6, -12.4, 2.6, -8.8, 1.8, -3.4, 2.6, 2.4]), C.gold, 0.8);
  else { sarLine(g, T([1, -12.4, 3.6, -8.8, 2.4, -4.6]), C.greenL, 0.7); for (let i = 0; i < 4; i++) sarLine(g, T([1.8, -10.8 + i * 1.6, 3.2, -10.1 + i * 1.6]), C.leatherD, 0.5); }
  sarFill(g, T([-3.3, -3.9, 3.2, -3.9, 3.5, -2, -3.5, -2]), C.leather);
  const bk = T([1.8, -3]); g.fillStyle = SAR_COL.gold; g.fillRect(bk[0] - 0.9, bk[1] - 0.9, 1.8, 1.8);
  if (!DR) { sarLine(g, T([-3.2, -3.7, 3.1, -3.7]), '#9a683e', 0.4); sarFill(g, T([-3.8, -2.4, -0.9, -2.4, -1, 1, -3.7, 1]), C.leather, 0.4); sarLine(g, T([-3.7, -1.2, -1, -1.2]), C.leatherD, 0.5); }

  // neck and face
  sarFill(g, T([-0.8, -14.6, 1.8, -14.6, 2.3, -11.6, 0.2, -10.8, -1.4, -12.2]), C.skinD); sarLine(g, T([-1.8, -12.8, 0.4, -10.9, 2.6, -12.6]), C.gold, 0.7);
  sarBlob(g, H([-3, -4.4, 1.6, -4.8, 3.4, -2.6, 3.5, -0.6, 4.2, 0.6, 3.3, 1.4, 3, 2.8, 1.2, 3.8, -1.4, 2, -3, 0]), C.skin, 0.45);
  sarFill(g, H([-1.6, 1.6, 0.4, 3.2, 1.2, 3.6, -0.2, 0.6]), C.skinD);
  sarLine(g, H([1.7, -1.7, 3.3, -1.6]), C.hairD, 0.55); sarFill(g, H([1.8, -0.9, 3.1, -0.9, 3.1, 0.4, 1.9, 0.3]), '#fff'); sarFill(g, H([2.3, -0.9, 3.1, -0.9, 3.1, 0.5, 2.4, 0.5]), '#2a5a34'); sarLine(g, H([1.6, -1, 3.2, -1]), '#2a1410', 0.4);
  sarLine(g, H([2.3, 2.1, 3.3, 1.9]), '#b04a40', 0.55);
  // her hair over the crown of her head and a lock by her cheek
  sarBlob(g, crown, C.hair); sarLine(g, H([3.2, -2.5, 1.8, -2.8, -0.1, -1.7, -1.1, 0]), C.hairD, 0.4);
  if (!DR) sarFill(g, H([-1.4, -1, -5, -2, -5, 2, -4, 4.4, -2.4, 4.6, -1.8, 2]), C.hair);
  sarCurve(g, H([2.8, -4.2, 0.4, -5.6, -2.4, -5, -4.2, -2.4]), C.hairL, 0.9); sarCurve(g, H([1.8, -3.4, -0.6, -4, -2.8, -2.6, -3.8, 1.4]), C.hairL, 0.5); sarCurve(g, H([1.2, -3, -1, -2.8, -2.4, -0.6, -2.8, 3.4]), C.hairD, 0.6);
  if (DR && DR.cap) { sarBlob(g, H([3.6, -3, 3.2, -6, 0, -7.8, -4, -7, -6.2, -3.6, -5.8, -1, -3, -2.4, 0.4, -3.2]), DR.cap, 0.45); sarLine(g, H([3.3, -3.3, 0, -3.5, -5.2, -1.6]), C.out, 0.4); }
  else {
    sarCurve(g, H([-0.4, -1.8, -1.6, 1.4, 0.8, 4, -1, 8.4]), C.hair, 1.7); sarCurve(g, H([-0.4, -1.4, -1.4, 1.6, 0.8, 4, -0.9, 7.6]), C.hairL, 0.5);
    sarLine(g, H([3.5, -2.8, 0.4, -3.8, -3.6, -3.4]), SAR_COL.gold, 0.9); sarFill(g, H([2.3, -3.8, 3.7, -3.6, 3.7, -2.1, 2.3, -2.3]), '#d41f3a');   // the circlet, with its ruby
  }
  if (q.over) arm(q.armF, false);
  arm(q.armN, true);
  g.restore();
}
function sarClock() { return Date.now() / 16.7; }

// Dragon Queen Sarai outside the stealth levels: (kx, ky) is the middle of her body, her feet 10 * scale below it
function drawKhaleesiSprite(kx, ky, scale = 1.0, pose = 'stand', face = 1, anim = 0) {
  drawSarai(ctx, kx, ky + 10 * scale, 0.72 * scale, pose, sarClock(), face, { anim: anim });
}

// dunSaraiDress: null for her green tunic, or { c, d, belt, trim, cap } for a servant's livery (banquet.js)
let dunSaraiDress = null;
const sarGhosts = {};
// Sarai in the stealth levels, her feet at (x, y). ghost: the pale outline of her over what she hides behind
function drawDunSarai(x, y, face, pose, anim, dagger, killT, reach, ghost) {
  if (ghost) {
    const key = pose + (dunSaraiDress ? 1 : 0), w = 90, h = 80;
    let c = sarGhosts[key];
    if (!c) {
      c = sarGhosts[key] = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
      const g = c.getContext('2d'); g.scale(2, 2);
      drawSarai(g, w / 2, h - 4, SAR_DUN, pose, 0, 1, { dagger: true, dress: dunSaraiDress });
      g.globalCompositeOperation = 'source-in'; g.fillStyle = '#f6e6c8'; g.fillRect(0, 0, w, h);
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(face, 1); ctx.drawImage(c, -w / 2, 4 - h, w, h); ctx.restore();
    return;
  }
  drawSarai(ctx, x, y, SAR_DUN, pose, sarClock(), face, { anim: anim, dagger: dagger && pose !== 'pour' && pose !== 'push' && pose !== 'hang' && pose !== 'reach', killT: killT, reach: reach, dress: dunSaraiDress });
  if (pose === 'pour') {                                // the vial tipped over the goblet (bqDrawGoblet(), render-banquet.js)
    const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + face * (face > 0 ? a : a + w), y + b, w, h); };
    R(13.5, -59, 8, 4, '#bfe8c8'); R(17, -58.4, 4, 2.6, '#3ed46a');
    if (killT > 14 && killT < 70) R(20, -56, 1.5, 7 + Math.sin(killT * 0.5) * 1.2, '#3ed46a');
  }
}
