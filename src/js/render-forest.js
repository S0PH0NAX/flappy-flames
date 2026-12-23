// render-forest.js — drawing for forest.js: the forest in cached parallax layers (forLayers(): misty far trunks,
// great redwood, oak and maple trunks, the canopy, the forest floor; palettes FOR_PAL by level), shafts of light,
// the limbs (forDrawLimb(): bark, twigs and leaves, the blight's black rot with thorns and glowing pustules, fire
// and char), the blight creatures (thornling, brute, rotten bloom), thorns and spores, hearts, the owlbear
// (drawOwlbear(): bound, rising, roaring, running, leaping, clinging), the grove (the trees the dryads step out
// of, the branch, the stump, the sword, the tree Goldleaf grows), the dryads (drawDryad(), Goldleaf a white aspen
// crowned with yellow leaves) and the painted portraits for the new speakers GOLD, BDRY and DRYAD.
// Classic script: shares global scope with the other src/js/*.js files.

SPEAKERS.GOLD = { name: 'KING GOLDLEAF', border: '#c9a227', frame: '#ffe36e', label: '#7a6510', portrait: () => forPortrait('GOLD') };
SPEAKERS.BDRY = { name: 'THE BLIGHTED DRYAD', border: '#6a3a7a', frame: '#c8ff6a', label: '#4a1a5a', portrait: () => forPortrait('BDRY') };
SPEAKERS.DRYAD = { name: 'DRYAD OF THE GROVE', border: '#4a9a5a', frame: '#b8ffb0', label: '#2a6a3a', portrait: () => forPortrait('DRYAD') };

const FOR_PAL = {
  L0: { sky: ['#f6dca0', '#a9c98c', '#3d5d3a'], far: '#86a383', mid: ['#6a4630', '#544438', '#7a4a32'], canopy: ['#2f5a2a', '#3f7a35', '#5a9a3f', '#1c3a1c'],
    floor: '#2a331a', moss: '#5a8a34', shaft: '255,236,170', mist: '236,240,200', blight: 0 },
  L1: { sky: ['#d8ecc4', '#88b78a', '#2f4f36'], far: '#7aa088', mid: ['#5e4434', '#4e4238', '#74442e'], canopy: ['#2a552a', '#3a7034', '#58963e', '#1a361c'],
    floor: '#26301a', moss: '#4f8030', shaft: '255,250,210', mist: '220,240,220', blight: 0.15 },
  L2: { sky: ['#a9b8a0', '#5d726c', '#2a2a3a'], far: '#5f716c', mid: ['#4a3a34', '#3e3634', '#5a3a2e'], canopy: ['#24402a', '#2f5530', '#4a6a34', '#16281a'],
    floor: '#1f2418', moss: '#3e5a28', shaft: '220,255,190', mist: '190,200,210', blight: 0.6 },
  boss: { sky: ['#78708a', '#3f3a52', '#1c1826'], far: '#4c465c', mid: ['#3a2e34', '#30282e', '#44302a'], canopy: ['#20302a', '#2a3a2c', '#3a4a2e', '#120e16'],
    floor: '#18161a', moss: '#2e3a22', shaft: '200,255,150', mist: '170,160,190', blight: 1 }
};
const FOR_TREE = {
  oak: { bark: '#5e4632', dark: '#3a2a1e', light: '#80664a', leaves: ['#3f7a35', '#5a9a3f', '#2f5f2a'] },
  maple: { bark: '#6e6258', dark: '#463c34', light: '#958a7e', leaves: ['#c8451f', '#e07a2a', '#a8301a'] },
  redwood: { bark: '#7a3e26', dark: '#4a2416', light: '#9e5c3c', leaves: ['#2a5a32', '#3a7040', '#1f4428'], needle: true }
};

function forRand(seed, k) { return hash2(seed, k); }

// ---- the cached layers ----
let forLayerCache = null;
function forLayers(key) {
  const gY = forFloorY(), W = width, H = height;
  const TW = Math.ceil(Math.max(W, 360) * 1.6);
  const id = key + ':' + W + 'x' + H;
  if (forLayerCache && forLayerCache.id === id) return forLayerCache;
  const P = FOR_PAL[key];
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const wrap = (fn, x, w) => { fn(x); if (x + w > TW) fn(x - TW); if (x < 0) fn(x + TW); };
  const seedBase = key.length * 97 + key.charCodeAt(key.length - 1);

  // far: misty trunks fading into the haze, and a dim canopy
  const far = mk(TW, gY);
  let g = far.getContext('2d');
  for (let i = 0; i < 11; i++) {
    const w = 22 + forRand(seedBase + i, 1) * 40, x = forRand(seedBase + i, 2) * TW;
    const a = 0.35 + forRand(seedBase + i, 3) * 0.35;
    wrap(xx => {
      g.globalAlpha = a;
      g.fillStyle = P.far;
      g.fillRect(xx, 0, w, gY);
      g.beginPath(); g.moveTo(xx - w * 0.5, gY); g.quadraticCurveTo(xx, gY - w * 0.6, xx + w * 0.1, gY - w * 1.4); g.lineTo(xx + w * 0.9, gY - w * 1.4); g.quadraticCurveTo(xx + w, gY - w * 0.6, xx + w * 1.5, gY); g.fill();
      g.globalAlpha = a * 0.35; g.fillStyle = '#ffffff';
      g.fillRect(xx + w * 0.15, 0, w * 0.12, gY);
      g.globalAlpha = 1;
    }, x - w, w * 2.5);
  }
  for (let i = 0; i < 40; i++) {
    const x = forRand(seedBase + i, 5) * TW, y = forRand(seedBase + i, 6) * 70 - 10, r = 30 + forRand(seedBase + i, 7) * 40;
    wrap(xx => { g.globalAlpha = 0.35; g.fillStyle = P.far; g.beginPath(); g.arc(xx, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }, x - r, r * 2);
  }

  // mid: the great trunks, taller than the screen
  const mid = mk(TW, gY + 30);
  g = mid.getContext('2d');
  const nT = Math.max(3, Math.round(TW / 260));
  for (let i = 0; i < nT; i++) {
    const sd = seedBase * 13 + i * 7;
    const w = 70 + forRand(sd, 1) * 70, x = (i + 0.2 + forRand(sd, 2) * 0.6) * TW / nT - w / 2;
    const col = P.mid[i % P.mid.length];
    wrap(xx => forPaintTrunk(g, xx, w, gY, col, sd, P), x - w, w * 3);
  }

  // canopy: a band of leaves along the top with moss and vines hanging from it
  const ch = Math.max(84, H * 0.12);
  const can = mk(TW, Math.ceil(ch + 90));
  g = can.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const x = forRand(seedBase + i, 31) * TW, len = 30 + forRand(seedBase + i, 32) * 80;
    wrap(xx => {
      g.strokeStyle = P.blight > 0.5 && i % 3 === 0 ? '#3a2440' : P.moss; g.lineWidth = 2;
      g.beginPath(); g.moveTo(xx, ch * 0.5); g.quadraticCurveTo(xx + 6, ch * 0.5 + len * 0.5, xx - 2, ch * 0.5 + len); g.stroke();
      g.fillStyle = P.canopy[1]; g.beginPath(); g.arc(xx - 2, ch * 0.5 + len, 3, 0, Math.PI * 2); g.fill();
    }, x - 10, 20);
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 70; i++) {
      const sd = seedBase * 3 + layer * 101 + i;
      const x = forRand(sd, 11) * TW, y = ch * (0.15 + layer * 0.28) + (forRand(sd, 12) - 0.5) * ch * 0.4, r = 18 + forRand(sd, 13) * 26 - layer * 3;
      const dead = P.blight > 0 && forRand(sd, 14) < P.blight * 0.25;
      wrap(xx => {
        g.fillStyle = dead ? (layer === 2 ? '#3a2a22' : '#2a2026') : P.canopy[layer === 2 ? 3 : layer];
        g.beginPath(); g.arc(xx, y, r, 0, Math.PI * 2); g.fill();
        if (layer < 2) { g.fillStyle = dead ? '#4a3a2a' : P.canopy[2]; g.beginPath(); g.arc(xx - r * 0.25, y - r * 0.3, r * 0.45, 0, Math.PI * 2); g.fill(); }
      }, x - r, r * 2);
    }
  }
  g.fillStyle = P.canopy[3]; g.fillRect(0, 0, TW, ch * 0.18);

  // the forest floor: moss, roots, ferns, mushrooms and fallen leaves (it starts a little above the floor line)
  const fl = mk(TW, groundHeight + 60);
  g = fl.getContext('2d');
  const top = 40;
  g.fillStyle = P.floor; g.fillRect(0, top, TW, groundHeight + 20);
  g.fillStyle = P.moss;
  g.beginPath(); g.moveTo(0, top + 6);
  for (let x = 0; x <= TW; x += 12) g.lineTo(x, top + 2 + Math.sin(x * 0.07) * 3 + forRand(seedBase, x) * 4);
  g.lineTo(TW, top + 16); g.lineTo(0, top + 16); g.closePath(); g.fill();
  for (let i = 0; i < 60; i++) {
    const x = forRand(seedBase + i, 41) * TW, y = top + 14 + forRand(seedBase + i, 42) * 30;
    g.fillStyle = ['#6a4a2a', '#8a5a2a', '#a8742e', '#4a5a28'][i % 4]; g.globalAlpha = 0.7;
    g.beginPath(); g.ellipse(x, y, 3, 1.6, forRand(seedBase + i, 43) * 3, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
  }
  for (let i = 0; i < Math.round(TW / 70); i++) {
    const x = forRand(seedBase + i, 51) * TW, k = forRand(seedBase + i, 52);
    wrap(xx => {
      if (k < 0.55) {   // a fern
        const h = 18 + k * 30;
        g.strokeStyle = P.blight > 0.5 && i % 4 === 0 ? '#4a3a2a' : P.moss; g.lineWidth = 1.6;
        for (let f = -3; f <= 3; f++) { g.beginPath(); g.moveTo(xx, top + 10); g.quadraticCurveTo(xx + f * 5, top + 2 - h * 0.6, xx + f * 9, top + 6 - h * (1 - Math.abs(f) * 0.12)); g.stroke(); }
      } else if (k < 0.75) {   // mushrooms
        for (let m = 0; m < 3; m++) {
          const mx = xx + m * 7, mh = 6 + m * 3;
          g.fillStyle = '#e8dcc0'; g.fillRect(mx - 1, top + 10 - mh, 2.5, mh);
          g.fillStyle = P.blight > 0.5 ? '#9a6aa8' : (m === 1 ? '#c0392b' : '#b8864a'); g.beginPath(); g.ellipse(mx, top + 10 - mh, 5, 3, 0, Math.PI, 0); g.fill();
        }
      } else {   // a root arching out of the soil
        g.strokeStyle = '#3a2a1e'; g.lineWidth = 6;
        g.beginPath(); g.moveTo(xx - 30, top + 20); g.quadraticCurveTo(xx, top - 2, xx + 34, top + 18); g.stroke();
        g.strokeStyle = '#5e4632'; g.lineWidth = 2; g.beginPath(); g.moveTo(xx - 26, top + 16); g.quadraticCurveTo(xx, top, xx + 28, top + 14); g.stroke();
      }
      if (P.blight > 0.4 && i % 3 === 1) {   // blight seeping through the soil
        g.fillStyle = 'rgba(42,18,48,0.85)'; g.beginPath(); g.ellipse(xx + 20, top + 14, 22, 5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(200,255,106,0.6)'; g.beginPath(); g.arc(xx + 14, top + 12, 1.6, 0, Math.PI * 2); g.arc(xx + 28, top + 15, 1.2, 0, Math.PI * 2); g.fill();
      }
    }, x - 40, 80);
  }
  forLayerCache = { id: id, TW: TW, far: far, mid: mid, can: can, canH: ch, floor: fl, floorTop: top };
  return forLayerCache;
}
function forPaintTrunk(g, x, w, gY, col, sd, P) {
  const gr = g.createLinearGradient(x, 0, x + w, 0);
  gr.addColorStop(0, lerpColor(col, '#ffffff', 0.12)); gr.addColorStop(0.35, col); gr.addColorStop(1, lerpColor(col, '#000000', 0.45));
  g.fillStyle = gr;
  g.fillRect(x, 0, w, gY);
  // buttress roots flaring into the floor
  g.beginPath(); g.moveTo(x - w * 0.45, gY + 30); g.quadraticCurveTo(x, gY - 10, x + w * 0.05, gY - w * 0.9); g.lineTo(x + w * 0.95, gY - w * 0.9);
  g.quadraticCurveTo(x + w, gY - 10, x + w * 1.45, gY + 30); g.closePath(); g.fill();
  // bark grooves
  g.strokeStyle = lerpColor(col, '#000000', 0.4); g.lineWidth = 1.4;
  for (let k = 0; k < 7; k++) {
    const gx = x + w * (0.1 + k * 0.13);
    g.beginPath(); g.moveTo(gx, 0);
    for (let y = 0; y < gY; y += 40) g.lineTo(gx + Math.sin((y + sd * 13) * 0.03 + k) * 3, y);
    g.stroke();
  }
  // moss low on the trunk, a knot or two, a broken branch stub
  g.fillStyle = P.moss; g.globalAlpha = 0.7;
  for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(x + forRand(sd, 70 + k) * w * 0.6, gY - forRand(sd, 80 + k) * gY * 0.35, 6 + forRand(sd, 90 + k) * 10, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;
  const ky = gY * (0.3 + forRand(sd, 3) * 0.3);
  g.fillStyle = lerpColor(col, '#000000', 0.5); g.beginPath(); g.ellipse(x + w * 0.5, ky, w * 0.09, w * 0.13, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = lerpColor(col, '#ffffff', 0.15); g.lineWidth = 2; g.beginPath(); g.ellipse(x + w * 0.5, ky, w * 0.13, w * 0.18, 0, 0, Math.PI * 2); g.stroke();
  if (P.blight > 0.5 && forRand(sd, 4) < 0.7) {   // black veins of blight climbing the trunk
    g.strokeStyle = 'rgba(40,16,48,0.85)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x + w * 0.3, gY);
    for (let y = gY; y > gY * 0.45; y -= 24) g.lineTo(x + w * (0.3 + Math.sin(y * 0.05 + sd) * 0.15), y);
    g.stroke();
    g.fillStyle = 'rgba(200,255,106,0.7)';
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + w * (0.25 + forRand(sd, 100 + k) * 0.3), gY - forRand(sd, 110 + k) * gY * 0.5, 2, 0, Math.PI * 2); g.fill(); }
  }
}
function forTile(img, off, y) {
  const TW = img.width, x = -(((off % TW) + TW) % TW);
  ctx.drawImage(img, x, y);
  if (x + TW < width) ctx.drawImage(img, x + TW, y);
}
function forDrawBackdrop(F, key) {
  const P = FOR_PAL[key], L = forLayers(key), gY = forFloorY(), W = width;
  const sky = ctx.createLinearGradient(0, 0, 0, gY);
  sky.addColorStop(0, P.sky[0]); sky.addColorStop(0.55, P.sky[1]); sky.addColorStop(1, P.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, gY + 4);
  forTile(L.far, F.scroll * 0.22, 0);
  const haze = ctx.createLinearGradient(0, gY * 0.4, 0, gY);
  haze.addColorStop(0, 'rgba(' + P.mist + ',0)'); haze.addColorStop(1, 'rgba(' + P.mist + ',0.35)');
  ctx.fillStyle = haze; ctx.fillRect(0, gY * 0.4, W, gY * 0.6);
  forTile(L.mid, F.scroll * 0.5, 0);
  // shafts of light slanting down through the canopy
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const x = ((i * 0.37 + 0.15) * (W + 300) - F.scroll * 0.3 + i * 911) % (W + 300) - 150;
    const x0 = (x + W + 300) % (W + 300) - 150;
    const a = 0.06 + 0.03 * Math.sin(F.t * 0.01 + i * 2);
    const gr = ctx.createLinearGradient(x0, 0, x0 + 120, gY);
    gr.addColorStop(0, 'rgba(' + P.shaft + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + P.shaft + ',0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + 60, 0); ctx.lineTo(x0 + 240, gY); ctx.lineTo(x0 + 120, gY); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function forDrawCanopy(F, key) { const L = forLayers(key); forTile(L.can, F.scroll * 0.85, -L.canH * 0.1); }
function forDrawFloor(F, key) {
  const L = forLayers(key), gY = forFloorY();
  forTile(L.floor, F.scroll, gY - L.floorTop);
  const P = FOR_PAL[key];
  const mist = ctx.createLinearGradient(0, gY - 50, 0, gY);
  mist.addColorStop(0, 'rgba(' + P.mist + ',0)'); mist.addColorStop(1, 'rgba(' + P.mist + ',0.18)');
  ctx.fillStyle = mist; ctx.fillRect(0, gY - 50, width, 50);
}

// ---- limbs ----
function forLeafClump(x, y, size, cols, seed, dead, needle) {
  if (needle && !dead) {
    ctx.strokeStyle = cols[2]; ctx.lineWidth = 2;
    for (let k = 0; k < 12; k++) {
      const a = forRand(seed, k) * Math.PI * 2, l = size * (0.6 + forRand(seed, k + 20) * 0.5);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
    ctx.strokeStyle = cols[1]; ctx.lineWidth = 1.4;
    for (let k = 0; k < 10; k++) {
      const a = forRand(seed, k + 40) * Math.PI * 2, l = size * (0.4 + forRand(seed, k + 60) * 0.5);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
    }
    return;
  }
  const n = dead ? 3 : 7;
  for (let k = 0; k < n; k++) {
    const ox = (forRand(seed, k) - 0.5) * size * 1.2, oy = (forRand(seed, k + 10) - 0.5) * size;
    const r = size * (0.32 + forRand(seed, k + 20) * 0.25);
    ctx.fillStyle = dead ? ['#4a3426', '#2a1e22', '#5a3a1e'][k % 3] : cols[k % 3];
    ctx.beginPath(); ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2); ctx.fill();
  }
  if (!dead) { ctx.fillStyle = 'rgba(255,255,220,0.18)'; ctx.beginPath(); ctx.arc(x - size * 0.2, y - size * 0.25, size * 0.25, 0, Math.PI * 2); ctx.fill(); }
}
// a bank of leaves lying flat, like a pad on a bonsai: a wide, shallow cloud, dark underneath and lit on top
// (cols: [mid, light, dark]); squash < 1 flattens it, 1 makes a round crown blob
function forLeafPad(g, x, y, rx, cols, seed, dead, needle, squash, stretch) {
  const q = squash || 0.44, st = stretch || 1.5, n = Math.max(5, Math.round(rx / 5 * st / 1.5));
  const c = dead ? ['#5a3a1e', '#7a5230', '#2a1e22'] : cols;
  const blob = (k0, col, dy, sc, shrink) => {
    g.fillStyle = col; g.beginPath();
    for (let k = 0; k < n; k++) {
      const u = n === 1 ? 0.5 : k / (n - 1), ox = (u - 0.5) * rx * st * shrink + (forRand(seed, k0 + k) - 0.5) * rx * 0.2;
      const arch = Math.sin(u * Math.PI);   // taller in the middle
      const r = rx * (0.24 + forRand(seed, k0 + k + 40) * 0.14) * sc * (0.75 + arch * 0.4);
      const oy = dy - arch * rx * q * 0.45 + (forRand(seed, k0 + k + 80) - 0.5) * rx * q * 0.3;
      g.moveTo(x + ox + r, y + oy); g.ellipse(x + ox, y + oy, r, r * Math.max(q * 1.5, 0.55), 0, 0, Math.PI * 2);
    }
    g.fill();
  };
  if (dead) { blob(0, c[2], rx * q * 0.15, 0.7, 0.9); blob(20, c[0], 0, 0.55, 0.8); return; }
  blob(0, c[2], rx * q * 0.22, 1, 1);          // the shadowed underside
  blob(20, c[0], 0, 0.9, 0.92);                 // the body of the pad
  blob(60, c[1], -rx * q * 0.3, 0.55, 0.7);    // sunlit top
  if (needle) {
    g.strokeStyle = c[1]; g.lineWidth = 1.2; g.beginPath();
    for (let k = 0; k < n * 3; k++) {
      const ox = (forRand(seed, 200 + k) - 0.5) * rx * st, oy = -Math.sin((ox / rx / st + 0.5) * Math.PI) * rx * q * 0.5;
      g.moveTo(x + ox, y + oy); g.lineTo(x + ox + (forRand(seed, 300 + k) - 0.5) * 6, y + oy - 3 - forRand(seed, 400 + k) * 4);
    }
    g.stroke();
  }
}
// blossoms opening across a limb's leaf banks (L.bloom 0..1, set when blight nearby is burned, forest.js forLimbFall())
const FOR_BLOSSOM_COLS = [['#ffc2d6', '#ff8fb4'], ['#ffffff', '#ffe0ec'], ['#fff1a0', '#ffd24a'], ['#e2c8ff', '#b88cff'], ['#ffd0b0', '#ff9a6a']];
function forDrawBlossoms(L, pads) {
  const C = FOR_BLOSSOM_COLS[L.bloomCol || 0], b = L.bloom;
  const fl = [];
  pads.forEach((pd, i) => {
    if (pd[3]) return;   // none on dead leaves
    const n = Math.round(pd[2] / 8);
    for (let k = 0; k < n; k++) {
      const r1 = forRand(L.seed, 900 + i * 31 + k), r2 = forRand(L.seed, 1300 + i * 31 + k), r3 = forRand(L.seed, 1700 + i * 31 + k);
      const open = Math.max(0, Math.min(1, b * 1.6 - r3 * 0.6));   // they open one after another
      if (open <= 0) continue;
      fl.push([pd[0] + (r1 - 0.5) * pd[2] * 2.3, pd[1] - pd[2] * 0.12 - r2 * pd[2] * 0.22, (2.6 + r3 * 2.2) * open, r3 * 6]);
    }
  });
  if (!fl.length) return;
  // the petals: five round petals each, all in one path per colour
  [0, 1].forEach(ci => {
    ctx.fillStyle = C[ci]; ctx.beginPath();
    fl.forEach(([x, y, sz, a], k) => {
      if ((k % 3 === 0) !== (ci === 1)) return;
      for (let j = 0; j < 5; j++) {
        const pa = a + j * Math.PI * 0.4, px = x + Math.cos(pa) * sz * 0.75, py = y + Math.sin(pa) * sz * 0.75;
        ctx.moveTo(px + sz * 0.6, py); ctx.arc(px, py, sz * 0.6, 0, Math.PI * 2);
      }
    });
    ctx.fill();
  });
  ctx.fillStyle = '#ffd84a'; ctx.beginPath();
  fl.forEach(([x, y, sz]) => { ctx.moveTo(x + sz * 0.35, y); ctx.arc(x, y, sz * 0.35, 0, Math.PI * 2); });
  ctx.fill();
}
function forDrawLimb(L, F) {
  if (L.gone) return;
  const s = F.scroll;
  if (L.maxX - s < -20 || L.minX - s > width + 20) return;
  const T = FOR_TREE[L.tree], n = L.pts.length;
  const left = [], right = [];
  for (let i = 0; i < n; i++) {
    const a = L.pts[Math.max(0, i - 1)], b = L.pts[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x, ty = b.y - a.y; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    const r = (L.r0 + (L.r1 - L.r0) * (L.cum[i] / L.len)) * (L.bump ? L.bump[i] : 1), p = L.pts[i];
    left.push({ x: p.x - s - ty * r, y: p.y + tx * r }); right.push({ x: p.x - s + ty * r, y: p.y - tx * r });
  }
  const path = () => {
    // a ragged bark edge: a small notch or bulge between each pair of points
    ctx.beginPath(); ctx.moveTo(left[0].x, left[0].y);
    for (let i = 1; i < n; i++) {
      const j = (forRand(L.seed, i * 3) - 0.5) * 5;
      ctx.lineTo((left[i - 1].x + left[i].x) / 2 + j, (left[i - 1].y + left[i].y) / 2 - j * 0.5);
      ctx.lineTo(left[i].x, left[i].y);
    }
    const tp = L.pts[n - 1];
    ctx.lineTo(tp.x - s + (tp.x - L.pts[n - 2].x) * 0.35, tp.y + (tp.y - L.pts[n - 2].y) * 0.35);
    ctx.lineTo(right[n - 1].x, right[n - 1].y);
    for (let i = n - 2; i >= 0; i--) {
      const j = (forRand(L.seed, i * 3 + 1) - 0.5) * 5;
      ctx.lineTo((right[i + 1].x + right[i].x) / 2 + j, (right[i + 1].y + right[i].y) / 2 + j * 0.5);
      ctx.lineTo(right[i].x, right[i].y);
    }
    ctx.closePath();
  };
  const charK = L.lit ? Math.min(1, L.burn * 1.4) : 0;
  // twigs first, so the limb covers their bases
  const rotFrom = 1 - L.rot;
  L.twigs.forEach((tw, k) => {
    const p = forLimbAt(L, tw.u), ang = Math.atan2(p.ty, p.tx) + tw.side * (0.9 + tw.bend);
    const ex = p.x - s + Math.cos(ang) * tw.len, ey = p.y + Math.sin(ang) * tw.len;
    ctx.strokeStyle = charK > 0.5 ? '#1a1210' : T.dark; ctx.lineCap = 'round';
    // a crooked side branch: thick at the base, an elbow halfway, and a fork
    const mx = (p.x - s + ex) / 2 + tw.bend * 10 + Math.sin(ang) * 5, my = (p.y + ey) / 2 - Math.cos(ang) * 5;
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(p.x - s, p.y); ctx.lineTo(mx, my); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(ex, ey); ctx.stroke();
    const fk = tw.fork || 0.5, fxp = mx + (ex - mx) * fk, fyp = my + (ey - my) * fk;
    const fa = ang + (tw.fside || 1) * 0.8, fl = tw.len * (tw.flen || 0.5);
    const fx = fxp + Math.cos(fa) * fl, fy = fyp + Math.sin(fa) * fl;
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fxp, fyp); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.lineCap = 'butt';
    if (charK < 0.6) {
      tw._pads = [[ex, ey - 4, 42 + tw.len * 0.5], [fx, fy - 3, 29 + tw.len * 0.3]];
    } else tw._pads = null;
  });
  // broken-off stubs of old branches
  if (L.stubs) L.stubs.forEach(st => {
    const p = forLimbAt(L, st.u), ang = Math.atan2(p.ty, p.tx) + st.side * 1.1;
    const bx = p.x - s, by = p.y, ex = bx + Math.cos(ang) * (p.r + st.len), ey = by + Math.sin(ang) * (p.r + st.len);
    const w = p.r * 0.45, nx = -Math.sin(ang) * w, ny = Math.cos(ang) * w;
    ctx.fillStyle = charK > 0.5 ? '#1a1210' : T.bark; ctx.strokeStyle = T.dark; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(bx + nx * 1.3, by + ny * 1.3); ctx.lineTo(ex + nx * 0.7, ey + ny * 0.7);
    ctx.lineTo(ex + Math.cos(ang) * 4, ey + Math.sin(ang) * 4); ctx.lineTo(ex - nx * 0.2, ey - ny * 0.2); ctx.lineTo(ex - nx * 0.7 + Math.cos(ang) * 2, ey - ny * 0.7 + Math.sin(ang) * 2);
    ctx.lineTo(bx - nx * 1.3, by - ny * 1.3); ctx.closePath(); ctx.fill(); ctx.stroke();
  });
  // the limb
  path();
  const mid = L.pts[Math.floor(n / 2)];
  const gr = ctx.createLinearGradient(mid.x - s - 20, mid.y - 20, mid.x - s + 20, mid.y + 20);
  gr.addColorStop(0, T.light); gr.addColorStop(0.5, T.bark); gr.addColorStop(1, T.dark);
  ctx.fillStyle = gr; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = T.dark; ctx.stroke();
  // grain running along it
  ctx.save(); path(); ctx.clip();
  // deep broken fissures running along it, wandering and stopping short, with cross cracks between the plates
  ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  [-0.62, -0.28, 0.05, 0.36, 0.66].forEach((o, li) => {
    let pen = false;
    for (let k = 0; k <= 24; k++) {
      const u = k / 24, rr = forRand(L.seed, li * 40 + k);
      if (rr < 0.18) { pen = false; continue; }
      const p = forLimbAt(L, u), oo = o + (rr - 0.5) * 0.18;
      const x = p.x - s + p.nx * p.r * oo, y = p.y + p.ny * p.r * oo;
      if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      pen = true;
    }
  });
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let k = 1; k < 22; k++) {
    const u = k / 22, o = (forRand(L.seed, 300 + k) - 0.5) * 1.2, p = forLimbAt(L, u);
    const x = p.x - s + p.nx * p.r * o, y = p.y + p.ny * p.r * o;
    ctx.moveTo(x - p.nx * p.r * 0.14, y - p.ny * p.r * 0.14); ctx.lineTo(x + p.nx * p.r * 0.14 + p.tx * 2, y + p.ny * p.r * 0.14 + p.ty * 2);
  }
  ctx.stroke();
  // light catching the upper ridges
  ctx.strokeStyle = 'rgba(255,255,230,0.10)'; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let k = 0; k < 16; k++) {
    const u = (k + 0.5) / 16, o = -0.5 + forRand(L.seed, 500 + k) * 0.5, p = forLimbAt(L, u), p2 = forLimbAt(L, u + 0.04);
    ctx.moveTo(p.x - s + p.nx * p.r * o, p.y + p.ny * p.r * o); ctx.lineTo(p2.x - s + p2.nx * p2.r * o, p2.y + p2.ny * p2.r * o);
  }
  ctx.stroke();
  // knots: a dark eye with rings of grain swirling round it
  if (L.knots) L.knots.forEach(kn => {
    const p = forLimbAt(L, kn.u), x = p.x - s + p.nx * p.r * kn.o, y = p.y + p.ny * p.r * kn.o, kr = p.r * kn.r, a = Math.atan2(p.ty, p.tx);
    ctx.fillStyle = T.dark; ctx.beginPath(); ctx.ellipse(x, y, kr * 1.6, kr, a, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(10,6,4,0.8)'; ctx.beginPath(); ctx.ellipse(x, y, kr * 0.8, kr * 0.5, a, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y, kr * 2.4, kr * 1.5, a, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = T.light; ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.ellipse(x, y, kr * 1.6, kr, a, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke(); ctx.globalAlpha /= 0.5;
  });
  // the blight: black rot from the tip back, with thorns and glowing pustules
  if (L.rot > 0.01) {
    ctx.fillStyle = 'rgba(36,18,42,0.94)';
    ctx.beginPath();
    const u0 = Math.max(0, rotFrom);
    for (let u = u0; u <= 1.001; u += 0.04) { const p = forLimbAt(L, u), j = 1.15 + forRand(L.seed, Math.floor(u * 50)) * 0.2; ctx.lineTo(p.x - s + p.nx * p.r * j, p.y + p.ny * p.r * j); }
    for (let u = 1; u >= u0 - 0.001; u -= 0.04) { const p = forLimbAt(L, u), j = 1.15 + forRand(L.seed, Math.floor(u * 50) + 9) * 0.2; ctx.lineTo(p.x - s - p.nx * p.r * j, p.y - p.ny * p.r * j); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,60,140,0.7)'; ctx.lineWidth = 1.2;
    for (let u = u0 + 0.03; u < 1; u += 0.09) { const p = forLimbAt(L, u); ctx.beginPath(); ctx.moveTo(p.x - s - p.nx * p.r * 0.6, p.y - p.ny * p.r * 0.6); ctx.lineTo(p.x - s + p.tx * 8 + p.nx * p.r * 0.5, p.y + p.ty * 8 + p.ny * p.r * 0.5); ctx.stroke(); }
  }
  if (charK > 0) { ctx.fillStyle = 'rgba(18,10,8,' + charK * 0.85 + ')'; ctx.fillRect(L.minX - s - 40, -60, L.maxX - L.minX + 80, height + 120); }
  ctx.restore();
  if (L.rot > 0.01) {
    const u0 = Math.max(0, rotFrom);
    ctx.fillStyle = '#1a0f1c';
    for (let u = u0 + 0.02; u < 0.98; u += 0.05) {
      const p = forLimbAt(L, u), side = Math.floor(u * 100) % 2 ? 1 : -1;
      const bx = p.x - s + p.nx * p.r * side, by = p.y + p.ny * p.r * side;
      ctx.beginPath(); ctx.moveTo(bx - p.tx * 3, by - p.ty * 3); ctx.lineTo(bx + p.nx * side * 8 + p.tx * 2, by + p.ny * side * 8 + p.ty * 2); ctx.lineTo(bx + p.tx * 3, by + p.ty * 3); ctx.fill();
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.6 + 0.4 * Math.sin(F.t * 0.1 + L.seed);
    for (let u = u0 + 0.05; u < 0.97; u += 0.13) {
      const p = forLimbAt(L, u), o = (forRand(L.seed, Math.floor(u * 40)) - 0.5) * p.r;
      const x = p.x - s + p.nx * o, y = p.y + p.ny * o;
      const gg = ctx.createRadialGradient(x, y, 0, x, y, 7);
      gg.addColorStop(0, 'rgba(216,255,106,' + 0.9 * pulse + ')'); gg.addColorStop(1, 'rgba(216,255,106,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // banks of leaves, lying flat like a bonsai's pads: on the side branches, along the top of the limb, and at the tip
  if (charK < 0.6) {
    const pads = [];   // [x, y, rx, dead]: where blossoms open when nearby blight is burned
    const pad = (x, y, rx, seed, dead) => { forLeafPad(ctx, x, y, rx, T.leaves, seed, dead, T.needle, 0.3, 2.8); pads.push([x, y, rx, dead]); };
    L.twigs.forEach((tw, k) => { if (tw._pads) tw._pads.forEach((pd, j) => pad(pd[0], pd[1], pd[2], L.seed + k * 7 + j * 3, tw.u >= rotFrom)); });
    (L.elbowU || [0.3, 0.5, 0.7]).forEach((u, j) => {
      if (forRand(L.seed, 600 + j) < 0.15) return;
      const p = forLimbAt(L, u), up = p.ny < 0 ? 1 : -1;   // the pad rests on the upper side
      pad(p.x - s + p.nx * p.r * 0.5 * up, p.y + p.ny * p.r * 0.5 * up - p.r * 0.6 - 8, 36 + forRand(L.seed, 610 + j) * 18, L.seed + 620 + j, u >= rotFrom);
    });
    const tp = forLimbAt(L, 1);
    pad(tp.x - s + tp.tx * 8, tp.y + tp.ty * 8 - 5, 56, L.seed + 99, L.rot > 0.05);
    if (L.bloom > 0) forDrawBlossoms(L, pads);
  }
  // fire along a burning limb
  if (L.lit) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const k = 0.6 + 0.8 * Math.min(1, L.burn * 2);
    for (let i = 0; i <= 8; i++) {
      const p = forLimbAt(L, i / 8), fl = 0.75 + 0.35 * Math.sin(F.t * 0.4 + i * 1.7);
      const r = p.r * 1.6 * k * fl + 6, x = p.x - s, y = p.y - r * 0.25;
      const fg = ctx.createRadialGradient(x, y, 0, x, y, r);
      fg.addColorStop(0, 'rgba(255,240,170,0.85)'); fg.addColorStop(0.4, 'rgba(255,140,40,0.6)'); fg.addColorStop(1, 'rgba(200,40,10,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

// ---- blight creatures ----
function forDrawCreature(c, F) {
  if (c.dead || c.x < -40 || c.x > width + 40) return;
  ctx.save();
  ctx.translate(c.x, c.y);
  const ang = c.state === 'limb' ? c.ang : Math.max(-0.6, Math.min(0.6, c.vy * 0.06));
  ctx.rotate(ang);
  const front = c.state === 'limb' ? (Math.cos(c.ang) >= 0 ? -1 : 1) : (c.vx > 0.3 ? 1 : -1);
  if (c.kind === 'bloom') forDrawBloom(c, F.t);
  else forDrawThornBeast(c, F.t, front, c.kind === 'brute');
  if (c.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,220,0.5)'; ctx.beginPath(); ctx.arc(0, -c.r * 0.4, c.r * 1.1, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
// a thornling, or a brute (bigger, horned, glowing cracks): local up is -y, front is the side it faces
function forDrawThornBeast(c, t, front, brute) {
  const r = c.r, air = c.state !== 'limb';
  // legs
  ctx.strokeStyle = '#1a0f1c'; ctx.lineWidth = brute ? 3.4 : 2;
  for (let i = 0; i < 3; i++) {
    [-1, 1].forEach(sd => {
      const ph = Math.sin(c.t * 0.3 + i * 2 + (sd > 0 ? 1 : 0)) * (air ? 0 : 3);
      const bx = sd * r * (0.2 + i * 0.25), kx = sd * r * (0.6 + i * 0.3), fx = sd * r * (0.8 + i * 0.35) + ph;
      ctx.beginPath(); ctx.moveTo(bx, -r * 0.2); ctx.lineTo(kx, air ? -r * 0.1 : -r * 0.5); ctx.lineTo(fx, air ? r * 0.6 : r * 0.2); ctx.stroke();
    });
  }
  // thorns bristling off its back
  const sp = air ? 0.8 : 0.55;
  ctx.fillStyle = '#140a16';
  for (let i = 0; i < (brute ? 13 : 9); i++) {
    const a = Math.PI + (i + 0.5) / (brute ? 13 : 9) * Math.PI;
    const bx = Math.cos(a) * r * 0.9, by = -r * 0.35 + Math.sin(a) * r * 0.65;
    const tx = Math.cos(a) * r * (0.9 + sp), ty = -r * 0.35 + Math.sin(a) * r * (0.65 + sp);
    const px = -Math.sin(a) * r * 0.16, py = Math.cos(a) * r * 0.16;
    ctx.beginPath(); ctx.moveTo(bx - px, by - py); ctx.lineTo(tx, ty); ctx.lineTo(bx + px, by + py); ctx.fill();
  }
  // body
  ctx.fillStyle = brute ? '#2e1a26' : '#2b1a2e';
  ctx.beginPath(); ctx.ellipse(0, -r * 0.35, r * (brute ? 1.1 : 0.95), r * (brute ? 0.82 : 0.7), 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6a2a6a'; ctx.lineWidth = 1.5; ctx.stroke();
  // glowing cracks
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(200,255,106,' + (0.35 + 0.25 * Math.sin(t * 0.15 + c.seed)) + ')'; ctx.lineWidth = brute ? 1.8 : 1;
  ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.6); ctx.lineTo(-r * 0.1, -r * 0.3); ctx.lineTo(r * 0.3, -r * 0.55); ctx.moveTo(-r * 0.1, -r * 0.3); ctx.lineTo(0, -r * 0.05); ctx.stroke();
  ctx.restore();
  if (brute) {   // two curved thorn horns
    ctx.fillStyle = '#1a0f1c';
    [0, 1].forEach(k => {
      const hx = front * r * (0.55 + k * 0.25);
      ctx.beginPath(); ctx.moveTo(hx - 4, -r * 0.8); ctx.quadraticCurveTo(hx + front * 6, -r * 1.5, hx + front * 14, -r * 1.55); ctx.quadraticCurveTo(hx + front * 4, -r * 1.2, hx + 4, -r * 0.75); ctx.fill();
    });
  }
  // eyes and a jagged mouth on its front
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = '#d8ff6a'; ctx.shadowColor = '#d8ff6a'; ctx.shadowBlur = 6;
  const ex = front * r * 0.62;
  ctx.beginPath(); ctx.arc(ex, -r * 0.48, r * 0.12, 0, Math.PI * 2); ctx.arc(ex - front * r * 0.3, -r * 0.58, r * 0.1, 0, Math.PI * 2); ctx.fill();
  if (brute) { ctx.beginPath(); ctx.arc(ex - front * r * 0.15, -r * 0.78, r * 0.08, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = '#d8ff6a'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(front * r * 0.85, -r * 0.2);
  for (let k = 1; k <= 4; k++) ctx.lineTo(front * r * (0.85 - k * 0.1), -r * (k % 2 ? 0.12 : 0.24));
  ctx.stroke();
}
function forDrawBloom(c, t) {
  const r = c.r, o = c.open;
  ctx.strokeStyle = '#2a3a1a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -r * 0.5, 0, -r * 0.9); ctx.stroke();
  ctx.translate(0, -r * 1.3);
  if (o > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * (0.6 + o * 0.9));
    gg.addColorStop(0, 'rgba(230,255,120,' + 0.8 * o + ')'); gg.addColorStop(1, 'rgba(200,255,90,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * (0.25 + o * 0.38);
    ctx.save(); ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = i % 2 ? '#3a1838' : '#2c1230';
    ctx.beginPath(); ctx.ellipse(0, -r * 0.55, r * 0.36, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(150,190,80,0.7)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.05); ctx.lineTo(0, -r * 1.1); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = o > 0.3 ? '#e6ff8a' : '#5a3a50';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
  // a drip of slime
  const d = (c.t * 0.4) % 14;
  ctx.fillStyle = 'rgba(200,255,106,0.7)'; ctx.beginPath(); ctx.arc(r * 0.2, r * 0.3 + d, 1.6, 0, Math.PI * 2); ctx.fill();
}
// the magenta glow round a flying thorn, trailing behind it (painted once at 2x; the spores glow green)
let forThornGlowC = null;
function forThornGlow() {
  if (forThornGlowC) return forThornGlowC;
  const c = document.createElement('canvas'); c.width = 120; c.height = 72;
  const g = c.getContext('2d');
  g.translate(68, 36); g.scale(1, 0.62);
  const gr = g.createRadialGradient(0, 0, 2, 0, 0, 52);
  gr.addColorStop(0, 'rgba(255,130,235,0.95)'); gr.addColorStop(0.4, 'rgba(235,50,200,0.55)'); gr.addColorStop(1, 'rgba(170,20,160,0)');
  g.fillStyle = gr; g.fillRect(-68, -58, 120, 116);
  return (forThornGlowC = c);
}
function forDrawShots(F) {
  F.thorns.forEach(th => {
    ctx.save(); ctx.translate(th.x, th.y); ctx.rotate(Math.atan2(th.vy, th.vx));
    const pulse = 0.85 + 0.15 * Math.sin(F.t * 0.3 + th.life);
    ctx.globalAlpha = pulse; ctx.drawImage(forThornGlow(), -34, -18, 60, 36); ctx.globalAlpha = 1;
    ctx.fillStyle = '#1e1218'; ctx.strokeStyle = '#ff9ae8'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(11, 0); ctx.lineTo(-10, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(4, -1); ctx.lineTo(11, 0); ctx.lineTo(4, 1); ctx.fill();
    ctx.restore();
  });
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  F.spores.forEach(sp => {
    const r = sp.r * (1 + 0.15 * Math.sin(sp.t * 3));
    const gg = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, r * 2.4);
    gg.addColorStop(0, 'rgba(240,255,150,0.9)'); gg.addColorStop(0.4, 'rgba(190,230,80,0.45)'); gg.addColorStop(1, 'rgba(150,200,60,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(sp.x, sp.y, r * 2.4, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}
function forDrawHearts(F) {
  F.hearts.forEach(h => {
    const x = h.wx - F.scroll, y = h.y, pulse = 1 + Math.sin(h.bob * 2) * 0.08;
    if (x < -30 || x > width + 30) return;
    if (h.carried) {   // small, held in the owlbear's beak
      heartPath(x, y + 2, 20); ctx.fillStyle = '#ff2052'; ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = '#a40021'; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 6, y - 4, 3, 3);
      return;
    }
    const g = ctx.createRadialGradient(x, y, 3, x, y, 32);
    g.addColorStop(0, 'rgba(255,90,110,0.6)'); g.addColorStop(1, 'rgba(255,90,110,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 32, y - 32, 64, 64);
    heartPath(x, y + 4, 34 * pulse); ctx.fillStyle = '#ff2052'; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = '#a40021'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 10, y - 7, 4, 5);
  });
}
function forDrawLeaves(F, key) {
  const P = FOR_PAL[key], cols = ['#d9a030', '#c8451f', '#7aa83a', '#a8742e', '#5a9a3f', '#e8c040'];
  F.leaves.forEach(l => {
    const sz = 3.2 + l.z * 3.4, fl = Math.cos(l.flip);   // fl: the leaf turning over as it flutters
    ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot); ctx.scale(1, 0.25 + Math.abs(fl) * 0.75);
    const dead = P.blight > 0.5 && l.k < 0.5;
    ctx.fillStyle = dead ? '#2a1e26' : cols[Math.floor(l.k * cols.length)];
    ctx.globalAlpha *= 0.55 + l.z * 0.35;
    ctx.beginPath(); ctx.moveTo(-sz, 0); ctx.quadraticCurveTo(0, -sz * 0.6, sz, 0); ctx.quadraticCurveTo(0, sz * 0.6, -sz, 0); ctx.fill();
    if (fl < 0 && !dead) { ctx.fillStyle = 'rgba(255,255,220,0.25)'; ctx.fill(); }   // the paler underside
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(-sz * 1.2, 0); ctx.lineTo(sz * 0.8, 0); ctx.stroke();
    ctx.restore();
  });
}

// ---- the sword ----
// Threnody's greatsword (drawColSword(), render-colossus.js) at screen (hx, hy) by its hilt, along angle a, sc px per unit.
// clipY: nothing below this line is drawn (the part sunk in the ground or the stump).
function forDrawSword(hx, hy, a, sc, t, clipY, glow) {
  ctx.save();
  if (clipY !== undefined) { ctx.beginPath(); ctx.rect(-100, -200, width + 200, clipY + 200); ctx.clip(); }
  ctx.translate(hx, hy); ctx.scale(sc, sc);
  if (glow) {   // the spell focus: the runes still burn green
    ctx.save(); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter';
    ctx.shadowColor = 'rgba(' + COL_GREEN + ',0.9)'; ctx.shadowBlur = 10;
    ctx.fillStyle = 'rgba(' + COL_GREEN + ',' + 0.18 * glow + ')'; ctx.fillRect(4, -2.5, COL_SWORD_L - 4, 5);
    ctx.restore();
  }
  drawColSword({ x: 0, y: 0 }, a, t, '#f4c430', '#a87a10', '#fff1a8', '#2a1c05', false);
  ctx.restore();
}
// the sword in his claws (forest.js forCarriedSword()): drawn before him so his claws close over the grip
function drawCarriedSword(x, y, t, vel, sc) {
  const c = forCarriedSword(x, y, t, vel);
  forDrawSword(c.hx, c.hy, c.a, sc || FOR_SWORD_SC, t, undefined, 1);
}

// ---- the grove ----
const FOR_DRYAD_PAL = {
  oak: { bark: '#5e4632', dark: '#3a2a1e', light: '#86684a', leaves: ['#3f7a35', '#5a9a3f', '#2f5f2a'], eye: '#c8ff8a' },
  maple: { bark: '#6e6258', dark: '#463c34', light: '#9a8e82', leaves: ['#c8451f', '#e07a2a', '#f0a03a'], eye: '#ffd08a' },
  birch: { bark: '#e8e4da', dark: '#2a2622', light: '#ffffff', leaves: ['#8fcf5a', '#b0e070', '#6faf40'], eye: '#c8ff8a', marks: true },
  pine: { bark: '#7a4a2e', dark: '#4a2a1a', light: '#a06a44', leaves: ['#1f4a2a', '#2f6a38', '#153a20'], eye: '#a8ffd0', needle: true },
  willow: { bark: '#6a6a54', dark: '#3e3e30', light: '#8e8e72', leaves: ['#8fb85a', '#a8cf6a', '#6f9a44'], eye: '#d0ffb0', drape: true },
  aspen: { bark: '#f2efe6', dark: '#1e1c1a', light: '#ffffff', leaves: ['#f4c430', '#ffdf5e', '#e8a820'], eye: '#fff09a', marks: true, crown: true }
};
// the great trees of the grove that the dryads step out of (and the willow's branch they perch on)
function forDrawGroveTrees(F, S) {
  const gY = forFloorY(), sx = forGroveSx();
  FOR_DRYADS.forEach((d, i) => {
    const P = FOR_DRYAD_PAL[d.kind], x = sx + d.tree * width, w = d.gold ? 92 : 64 + (i % 3) * 10;
    if (x < -w * 2 || x > width + w * 2) return;
    ctx.save();
    const gr = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    gr.addColorStop(0, P.light); gr.addColorStop(0.4, P.bark); gr.addColorStop(1, P.dark);
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(x - w / 2, -10); ctx.lineTo(x + w / 2, -10); ctx.lineTo(x + w / 2, gY - w * 0.6);
    ctx.quadraticCurveTo(x + w * 0.55, gY - 6, x + w * 1.1, gY + 10); ctx.lineTo(x - w * 1.1, gY + 10); ctx.quadraticCurveTo(x - w * 0.55, gY - 6, x - w / 2, gY - w * 0.6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.marks ? P.dark : 'rgba(0,0,0,0.3)'; ctx.lineWidth = P.marks ? 2.4 : 1.4;
    for (let k = 0; k < (P.marks ? 16 : 6); k++) {
      if (P.marks) { const yy = forRand(i * 17, k) * (gY - 40), xx = x - w * 0.35 + forRand(i * 17, k + 30) * w * 0.6; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 8 + forRand(i, k) * 10, yy + 1); ctx.stroke(); }
      else { const gx = x - w * 0.4 + k * w * 0.15; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx + Math.sin(k) * 4, gY); ctx.stroke(); }
    }
    // the seam the dryad steps out of glows while it wakes
    const dr = S && S.kind === 'grove' ? S.dryads[i] : null;
    const wake = dr ? Math.sin(Math.min(1, dr.e) * Math.PI) : 0;
    if (wake > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      const h = gY * d.h;
      ctx.strokeStyle = 'rgba(' + (d.gold ? '255,230,120' : '170,255,150') + ',' + wake * 0.9 + ')'; ctx.lineWidth = 3;
      ctx.shadowColor = d.gold ? '#ffe36e' : '#b8ff8a'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(x, gY);
      for (let y = gY; y > gY - h; y -= 16) ctx.lineTo(x + Math.sin(y * 0.11 + i) * 6, y);
      ctx.stroke();
    }
    ctx.restore();
  });
  // the willow's branch
  const B = forGroveBranch();
  if (B.x1 > -40 && B.x0 < width + 40) {
    const P = FOR_DRYAD_PAL.willow;
    ctx.fillStyle = P.bark; ctx.strokeStyle = P.dark; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(B.x0, B.y - 16); ctx.quadraticCurveTo((B.x0 + B.x1) / 2, B.y - 18, B.x1, B.y - 5); ctx.lineTo(B.x1 + 6, B.y + 2);
    ctx.lineTo(B.x1, B.y + 7); ctx.quadraticCurveTo((B.x0 + B.x1) / 2, B.y + 12, B.x0, B.y + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(B.x0, B.y); ctx.quadraticCurveTo((B.x0 + B.x1) / 2, B.y - 2, B.x1, B.y); ctx.stroke();
    // willow fronds hanging off it
    for (let k = 0; k < 9; k++) {
      const fx = B.x0 + 20 + k * (B.x1 - B.x0 - 30) / 8, fl = 30 + forRand(5, k) * 50, sw = Math.sin(F.t * 0.02 + k) * 4;
      ctx.strokeStyle = P.leaves[k % 3]; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(fx, B.y + 6); ctx.quadraticCurveTo(fx + sw, B.y + fl * 0.5, fx + sw * 1.6, B.y + fl); ctx.stroke();
    }
  }
}
function forDrawStump(F) {
  const g = forStumpGeom(), x = g.x, w = g.w, gY = forFloorY();
  if (x < -w * 1.5 || x > width + w * 1.5) return;
  ctx.save();
  const gr = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, '#7a5a3e'); gr.addColorStop(0.45, '#5a3e2a'); gr.addColorStop(1, '#2e2016');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(x - w * 0.46, g.y); ctx.lineTo(x + w * 0.46, g.y);
  ctx.quadraticCurveTo(x + w * 0.5, gY - 10, x + w * 0.85, gY + 8); ctx.lineTo(x - w * 0.85, gY + 8); ctx.quadraticCurveTo(x - w * 0.5, gY - 10, x - w * 0.46, g.y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5;
  for (let k = 0; k < 7; k++) { const gx = x - w * 0.4 + k * w * 0.13; ctx.beginPath(); ctx.moveTo(gx, g.y + 6); ctx.lineTo(gx + Math.sin(k * 2) * 3, gY); ctx.stroke(); }
  ctx.fillStyle = '#4f7a30'; ctx.globalAlpha = 0.8;
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x - w * 0.42 + forRand(3, k) * w * 0.3, g.y + 10 + forRand(4, k) * g.h * 0.7, 5 + forRand(5, k) * 6, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  // the cut face with its rings
  ctx.fillStyle = '#c8a070'; ctx.beginPath(); ctx.ellipse(x, g.y, w * 0.46, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6440'; ctx.lineWidth = 1;
  for (let k = 1; k <= 4; k++) { ctx.beginPath(); ctx.ellipse(x + 3, g.y + 0.5, w * 0.1 * k, 2.4 * k, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.strokeStyle = '#5a3e2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - w * 0.3, g.y - 3); ctx.lineTo(x - w * 0.12, g.y + 2); ctx.stroke();
  ctx.restore();
}
// the giant tree Goldleaf grows out of the stump, closing round the sword; k 0..1
function forDrawGrowTree(F, S) {
  const k = S ? S.grow : (F.treeGrown ? 1 : 0);
  if (k <= 0) return;
  const g = forStumpGeom(), gY = forFloorY(), x = g.x, w0 = g.w * 1.08;
  const topY = g.y - k * (g.y + 80);
  ctx.save();
  // roots spreading over the floor
  ctx.strokeStyle = '#4a3424'; ctx.lineCap = 'round';
  [-1, 1].forEach(sd => [0, 1].forEach(j => {
    const L = Math.min(1, k * 1.6) * (80 + j * 50);
    ctx.lineWidth = 14 - j * 5;
    ctx.beginPath(); ctx.moveTo(x + sd * w0 * 0.35, gY - 6); ctx.quadraticCurveTo(x + sd * (w0 * 0.5 + L * 0.5), gY - 18 + j * 6, x + sd * (w0 * 0.45 + L), gY + 6); ctx.stroke();
  }));
  // the trunk
  const wTop = w0 * (1 - 0.3 * k);
  const gr = ctx.createLinearGradient(x - w0 / 2, 0, x + w0 / 2, 0);
  gr.addColorStop(0, '#8a6a4a'); gr.addColorStop(0.4, '#5e4632'); gr.addColorStop(1, '#2e2016');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(x - w0 * 0.62, gY + 8); ctx.quadraticCurveTo(x - w0 * 0.5, g.y, x - wTop / 2, topY); ctx.lineTo(x + wTop / 2, topY);
  ctx.quadraticCurveTo(x + w0 * 0.5, g.y, x + w0 * 0.62, gY + 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  for (let j = 0; j < 6; j++) { const gx = x - w0 * 0.36 + j * w0 * 0.15; ctx.beginPath(); ctx.moveTo(gx, gY); ctx.bezierCurveTo(gx + 8, g.y, gx - 8, (g.y + topY) / 2, gx + Math.sin(j) * 6, topY); ctx.stroke(); }
  // golden veins of Goldleaf's magic running up it while it grows
  const lk = S ? S.lightK : 0;
  if (lk > 0.01) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,226,110,' + 0.8 * lk + ')'; ctx.lineWidth = 2; ctx.shadowColor = '#ffe36e'; ctx.shadowBlur = 12;
    for (let j = 0; j < 4; j++) {
      ctx.beginPath(); ctx.moveTo(x - w0 * 0.25 + j * w0 * 0.17, gY);
      for (let y = gY; y > topY; y -= 20) ctx.lineTo(x - w0 * 0.25 + j * w0 * 0.17 + Math.sin(y * 0.05 + j + F.t * 0.1) * 6, y);
      ctx.stroke();
    }
    ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over';
  }
  // branches and leaves once it towers over them
  if (k > 0.45) {
    const bk = Math.min(1, (k - 0.45) / 0.4);
    [[-1, 0.26, 0.9], [1, 0.18, 0.8], [-1, 0.06, 0.6], [1, 0.36, 0.5]].forEach(([sd, yf, lf], j) => {
      const by = gY * yf, ex = x + sd * width * 0.42 * lf * bk, ey = by - 40 * bk;
      ctx.strokeStyle = '#4a3424'; ctx.lineWidth = 16 - j * 2;
      ctx.beginPath(); ctx.moveTo(x + sd * wTop * 0.3, by + 30); ctx.quadraticCurveTo(x + sd * width * 0.2 * bk, by, ex, ey); ctx.stroke();
      if (bk > 0.4) forLeafClump(ex, ey, 30 * bk, ['#3f8a35', '#5aa83f', '#ffe36e'], 400 + j, false, false);
    });
  }
  if (k > 0.75) {
    ctx.globalAlpha = (k - 0.75) / 0.25;
    for (let j = 0; j < 14; j++) forLeafClump(x - width * 0.5 + j * width / 13, 10 + forRand(77, j) * 40, 34, ['#2f7a30', '#4a9a3a', '#e8c840'], 500 + j, false, false);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
// a dryad, drawn facing us with its feet at (x, footY), H px tall. o: { e: 0..1 stepping out of its tree,
// walk: stride phase, raise: 0..1 arms raised, t, glow, slim: width of the body and legs (default FOR_DRYAD_SLIM;
// the blighted dryad keeps 1, the width of her hit box) }. Arms are branches with twigs, and leaves grow all over.
const FOR_DRYAD_SLIM = 0.6;
// the dryads' crowns, painted once per kind and size: local units, the broken top of the head at y -95
const FOR_CROWN_BOX = { x: -85, y: -185, w: 170, h: 145 };
const FOR_CROWN_SHAPE = {   // canopy half-width, half-height, centre height, how flat its leaf banks are
  oak: { rx: 42, ry: 26, cy: -126, q: 0.5 },
  maple: { rx: 33, ry: 29, cy: -130, q: 0.7 },
  birch: { rx: 23, ry: 33, cy: -134, q: 0.75 },
  willow: { rx: 38, ry: 20, cy: -122, q: 0.55 },
  aspen: { rx: 27, ry: 36, cy: -136, q: 0.75 },
  pine: { rx: 30, ry: 40, cy: -134, q: 0.32 },
  blight: { rx: 40, ry: 26, cy: -126, q: 0.5 }
};
const forCrownCache = {};
function forCrownSprite(kind, P, px) {
  const res = Math.min(6, Math.max(0.5, Math.round(px * 4) / 4)), key = kind + '|' + res;
  if (forCrownCache[key]) return forCrownCache[key];
  const B = FOR_CROWN_BOX, c = document.createElement('canvas');
  c.width = Math.ceil(B.w * res); c.height = Math.ceil(B.h * res);
  const g = c.getContext('2d');
  g.scale(res, res); g.translate(-B.x, -B.y);
  const S = FOR_CROWN_SHAPE[kind] || FOR_CROWN_SHAPE.oak, seed = kind.length * 31 + 7;
  // the supporting branches: spread wide and angular like a stag's antlers, a main beam out each side
  // bending upward at each joint, with tines rising off it, and a shorter pair up the middle
  const tips = [], joints = [];
  const kx = S.rx / 34, ky = S.ry / 30;
  g.lineCap = 'round'; g.lineJoin = 'miter';
  const limb = (pts, w0, w1) => {   // an angular branch, tapering joint to joint: dark edge, then bark
    [[P.dark, 1], [P.bark, 0.5]].forEach(([col, k]) => {
      g.strokeStyle = col;
      for (let i = 1; i < pts.length; i++) {
        g.lineWidth = (w0 + (w1 - w0) * (i - 1) / Math.max(1, pts.length - 2)) * k;
        g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.stroke();
      }
    });
  };
  [-1, 1].forEach(sd => {
    const j = k => (forRand(seed + (sd > 0 ? 50 : 0), k) - 0.5);
    // the main beam: out and a little up, then turning up more at every joint
    const beam = [{ x: sd * 3, y: -95 }];
    const segs = [[17, -8], [15, -11], [11, -15], [5, -15]];
    segs.forEach(([dx, dy], k) => { const p = beam[beam.length - 1]; beam.push({ x: p.x + sd * (dx + j(k) * 4) * kx, y: p.y + (dy + j(k + 5) * 3) * ky }); });
    limb(beam, 4.4, 1.8);
    tips.push(beam[beam.length - 1]);
    // tines off the beam's joints, pointing up, each with a little kink and sometimes a fork
    [1, 2, 3].forEach(k => {
      const b = beam[k], len = (13 - k * 1.5 + j(10 + k) * 4) * ky;
      const m = { x: b.x - sd * (2 + j(20 + k) * 3) * kx, y: b.y - len * 0.55 };
      const e = { x: m.x + sd * (3 + j(30 + k) * 3) * kx, y: m.y - len * 0.6 };
      limb([b, m, e], 2.6, 1.4);
      tips.push(e); joints.push(b);
      if (k === 2) { const f = { x: m.x - sd * 7 * kx, y: m.y - 6 * ky }; limb([m, f], 1.4, 1.4); tips.push(f); }
    });
    // the brow tine: low and forward off the first joint
    const b1 = beam[1], bt = { x: b1.x + sd * 9 * kx, y: b1.y + 1 }, bt2 = { x: bt.x + sd * 4 * kx, y: bt.y - 6 * ky };
    limb([b1, bt, bt2], 2.2, 1.3); tips.push(bt2);
    // the inner pair up the middle
    const c0 = { x: sd * 1.5, y: -96 }, c1 = { x: sd * 5 * kx, y: -96 - 12 * ky }, c2 = { x: sd * 3 * kx, y: -96 - 24 * ky }, c3 = { x: sd * 7 * kx, y: -96 - 33 * ky };
    limb([c0, c1, c2, c3], 3, 1.4); tips.push(c3); joints.push(c2);
  });
  // the canopy
  if (kind === 'pine') {
    for (let i = 0; i < 5; i++) {   // tiers of needle banks narrowing to a point
      const y = S.cy + S.ry * 0.75 - i * S.ry * 0.36, w = S.rx * (1 - i * 0.17);
      forLeafPad(g, 0, y, w, P.leaves, seed + i * 9, false, true, S.q);
    }
    g.fillStyle = P.leaves[2]; g.beginPath(); g.moveTo(-5, S.cy - S.ry * 0.65); g.lineTo(0, S.cy - S.ry * 1.05); g.lineTo(5, S.cy - S.ry * 0.65); g.fill();
  } else {
    // banks of leaves on the antler tips and a few joints, with the branches showing between them
    const banks = [];
    tips.forEach((e, i) => banks.push([e.x, e.y - 2, (12 + forRand(seed, 30 + i) * 6) * (S.rx / 34)]));
    joints.forEach((e, i) => { if (forRand(seed, 90 + i) < 0.5) banks.push([e.x, e.y - 3, (9 + forRand(seed, 40 + i) * 3) * (S.rx / 34)]); });
    banks.sort((a, b) => a[1] - b[1]);   // top banks first, the lower ones in front of them
    banks.forEach((b, i) => forLeafPad(g, b[0], b[1], b[2] * (P.blightCrown ? 0.75 : 1), P.leaves, seed + 50 + i * 5, false, false, S.q));
    if (P.blightCrown) {   // the blight: vines hanging off the antlers, thorns and glowing pustules on them
      tips.forEach((e, k) => {
        const len = 18 + forRand(seed, 120 + k) * 30;
        g.strokeStyle = '#3a2440'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(e.x, e.y); g.quadraticCurveTo(e.x + 3, e.y + len * 0.5, e.x + (k % 2 ? 4 : -4), e.y + len); g.stroke();
        g.fillStyle = 'rgba(216,255,106,0.85)';
        g.beginPath(); g.arc(e.x + (k % 2 ? 4 : -4), e.y + len, 0.8, 0, Math.PI * 2); g.fill();
      });
      joints.forEach((e, k) => {
        g.fillStyle = '#140a10';
        g.beginPath(); g.moveTo(e.x - 2, e.y); g.lineTo(e.x + (k % 2 ? 6 : -6), e.y - 4); g.lineTo(e.x + 2, e.y + 1); g.fill();
      });
    }
    if (P.drape) {   // the willow's long hanging fronds from the edge of its canopy
      for (let k = 0; k < 22; k++) {
        const u = k / 21, hx = (u - 0.5) * S.rx * 2.1;
        if (Math.abs(hx) < 11) continue;   // keep its face clear
        const top = S.cy + Math.sqrt(Math.max(0, 1 - (hx / S.rx / 1.05) ** 2)) * S.ry * 0.5, len = 40 + forRand(seed, 70 + k) * 30;
        g.strokeStyle = P.leaves[k % 3]; g.lineWidth = 2;
        g.beginPath(); g.moveTo(hx, top); g.quadraticCurveTo(hx * 1.08, top + len * 0.5, hx * 1.12, top + len); g.stroke();
      }
    }
    if (P.crown) {   // Goldleaf: a gold crown resting on the leaves of his middle branches
      const base = tips[tips.length - 1].y - 4;   // the last tip is the top of an inner branch
      g.lineJoin = 'round'; g.strokeStyle = '#a87a10'; g.lineWidth = 0.9;
      for (let k = 0; k < 5; k++) {
        const cx = -14 + k * 7, cy = base - (k === 2 ? 14 : k % 2 ? 8 : 10);
        g.fillStyle = P.leaves[k % 3];
        g.beginPath(); g.moveTo(cx - 3.5, base); g.quadraticCurveTo(cx - 3, cy + 4, cx, cy); g.quadraticCurveTo(cx + 3, cy + 4, cx + 3.5, base); g.closePath(); g.fill(); g.stroke();
      }
      g.fillStyle = P.leaves[0]; g.beginPath(); g.moveTo(-17.5, base - 1); g.quadraticCurveTo(0, base + 2, 17.5, base - 1); g.lineTo(17, base + 3); g.quadraticCurveTo(0, base + 6, -17, base + 3); g.closePath(); g.fill(); g.stroke();
    }
  }
  forCrownCache[key] = c;
  return c;
}
function drawDryad(x, footY, H, kind, o) {
  const P = FOR_DRYAD_PAL[kind], t = o.t || 0, e = o.e === undefined ? 1 : o.e;
  if (e <= 0) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, e * 1.2);
  ctx.translate(x, footY);
  const s = H / 100;
  ctx.scale(s, s);
  const sway = Math.sin(t * 0.03 + (o.ph || 0)) * 1.2, walk = o.walk || 0, lift = Math.max(0, Math.sin(walk)) * 3;
  const raise = o.raise || 0, slim = o.slim || FOR_DRYAD_SLIM;
  // legs rooted in the soil (and the body, narrowed to slim)
  ctx.save(); ctx.scale(slim, 1);
  ctx.fillStyle = P.bark; ctx.strokeStyle = P.dark; ctx.lineWidth = 1.2;
  [-1, 1].forEach(sd => {
    const l = sd > 0 ? lift : Math.max(0, -Math.sin(walk)) * 3, step = Math.sin(walk) * sd * 3;
    ctx.beginPath(); ctx.moveTo(sd * 3, -40); ctx.lineTo(sd * 10, -40); ctx.lineTo(sd * 9 + step, -6 - l); ctx.lineTo(sd * 4 + step, -6 - l); ctx.closePath(); ctx.fill(); ctx.stroke();
    // root toes
    ctx.lineWidth = 2.6; ctx.strokeStyle = P.dark;
    for (let r = -1; r <= 1; r++) { ctx.beginPath(); ctx.moveTo(sd * 6.5 + step, -6 - l); ctx.quadraticCurveTo(sd * (8 + r * 3) + step, -2 - l, sd * (8 + r * 6) + step + r * 2, 0 - l * 0.3); ctx.stroke(); }
    ctx.lineWidth = 1.2;
  });
  // the trunk of its body
  // the trunk of its body and head in one: a long cylinder, broken off jagged at the top
  const body = () => { ctx.beginPath(); ctx.moveTo(-11.5, -38); ctx.quadraticCurveTo(-12.4, -56, -11, -72); ctx.lineTo(-10.6, -94);
    ctx.lineTo(-7, -97); ctx.lineTo(-4, -94.4); ctx.lineTo(-0.3, -98.6); ctx.lineTo(3.2, -95); ctx.lineTo(6.6, -97.6); ctx.lineTo(10.6, -94.4);
    ctx.lineTo(11, -72); ctx.quadraticCurveTo(12.4, -56, 11.5, -38); ctx.closePath(); };
  const gr = ctx.createLinearGradient(-12, 0, 12, 0);
  gr.addColorStop(0, P.light); gr.addColorStop(0.45, P.bark); gr.addColorStop(1, P.dark);
  body(); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = P.dark; ctx.stroke();
  ctx.save(); body(); ctx.clip();
  if (P.marks) {   // birch and aspen: dark lenticels and the eye-shaped scars where branches fell
    ctx.fillStyle = P.dark;
    for (let k = 0; k < 13; k++) ctx.fillRect(-11 + forRand(kind.length, k) * 18, -95 + forRand(kind.length, k + 9) * 55, 3 + forRand(kind.length, k + 4) * 3, 0.9);
    ctx.beginPath(); ctx.ellipse(-5, -58, 2.6, 1.1, 0.2, 0, Math.PI * 2); ctx.ellipse(6, -47, 2.2, 1, -0.2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.8;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 4, -97); ctx.quadraticCurveTo(k * 3.4 + 1, -66, k * 4.5, -38); ctx.stroke(); }
  }
  ctx.restore();
  // the pale ring of the broken top
  ctx.strokeStyle = P.light; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(-10, -94); ctx.lineTo(-7, -96.4); ctx.lineTo(-4, -93.8); ctx.lineTo(-0.3, -98); ctx.lineTo(3.2, -94.4); ctx.lineTo(6.6, -97); ctx.lineTo(10, -94.2); ctx.stroke();
  ctx.restore();
  // a glowing heart of sap in its chest
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const hg = ctx.createRadialGradient(0, -62, 0, 0, -62, 6);
  hg.addColorStop(0, kind === 'aspen' ? 'rgba(255,230,120,0.6)' : 'rgba(170,255,140,0.45)'); hg.addColorStop(1, 'rgba(170,255,140,0)');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -62, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // arms: branches tapering from the shoulder, with twigs off them, splayed twig fingers and leaves along them
  [-1, 1].forEach(sd => {
    const sh = { x: sd * 10.5 * slim, y: -71 };
    let el = { x: sd * (10.5 * slim + 7 + raise * 3), y: -54 - raise * 30 }, hd = { x: sd * (10.5 * slim + 6 + raise * 9), y: -38 - raise * 62 };
    if (o.guard) {   // both hands cupped over one spot on the trunk (the blighted dryad guarding a sore), elbows out
      const g = o.guard, k = g.k;
      const ghd = { x: g.x + sd * 2.4, y: g.y + sd * 1.2 }, gel = { x: sd * (10.5 * slim + 9), y: Math.min(-50, (sh.y + ghd.y) / 2 + 5) };
      el = { x: el.x + (gel.x - el.x) * k, y: el.y + (gel.y - el.y) * k };
      hd = { x: hd.x + (ghd.x - hd.x) * k, y: hd.y + (ghd.y - hd.y) * k };
    }
    const sw2 = 0;
    const seg = (a, b, w0, w1) => {   // a tapering piece of branch
      const nx = -(b.y - a.y), ny = b.x - a.x, d = Math.hypot(nx, ny) || 1;
      ctx.beginPath();
      ctx.moveTo(a.x + nx / d * w0, a.y + ny / d * w0); ctx.lineTo(b.x + nx / d * w1, b.y + ny / d * w1);
      ctx.lineTo(b.x - nx / d * w1, b.y - ny / d * w1); ctx.lineTo(a.x - nx / d * w0, a.y - ny / d * w0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(b.x, b.y, w1, 0, Math.PI * 2); ctx.fill();
    };
    ctx.fillStyle = P.bark; ctx.strokeStyle = P.dark; ctx.lineWidth = 0.8; ctx.lineCap = 'round';
    seg(sh, el, 2.6, 1.9);
    seg(el, hd, 1.9, 1.2);
    // twigs off the arm
    const twigs = [
      { a: sh, b: el, u: 0.5, ang: -1.0, len: 9 },
      { a: el, b: hd, u: 0.1, ang: -0.9, len: 8 },
      { a: el, b: hd, u: 0.55, ang: 0.9, len: 6 }
    ];
    const tips = [];
    twigs.forEach(tw => {
      const bx = tw.a.x + (tw.b.x - tw.a.x) * tw.u, by = tw.a.y + (tw.b.y - tw.a.y) * tw.u;
      const base = Math.atan2(tw.b.y - tw.a.y, tw.b.x - tw.a.x) + tw.ang * sd;
      const ex = bx + Math.cos(base) * tw.len + sw2, ey = by + Math.sin(base) * tw.len;
      ctx.strokeStyle = P.dark; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + ex) / 2 + sd, (by + ey) / 2 - 1.5, ex, ey); ctx.stroke();
      tips.push({ x: ex, y: ey });
    });
    // splayed twig fingers
    const ha = Math.atan2(hd.y - el.y, hd.x - el.x);
    for (let f = -2; f <= 2; f++) {
      const a = ha + f * 0.38, l = 6 + (2 - Math.abs(f)) * 1.5;
      const fx = hd.x + Math.cos(a) * l + sw2 * 0.6, fy = hd.y + Math.sin(a) * l;
      ctx.strokeStyle = P.dark; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(hd.x, hd.y); ctx.lineTo(fx, fy); ctx.stroke();
      if (f % 2 === 0) tips.push({ x: fx, y: fy });
    }
    // leaves: on the twig tips and along the arm
    tips.forEach((p, k) => forLeafClump(p.x, p.y, 4.2, P.leaves, kind.length * 17 + k * 5 + (sd > 0 ? 100 : 0), false, P.needle));
  });
  // deep hollows for eyes (no mouth)
  ctx.fillStyle = 'rgba(10,6,4,0.85)';
  [-3.2, 3.2].forEach(ex => { ctx.beginPath(); ctx.ellipse(ex, -87, 2.2, 2.7, 0, 0, Math.PI * 2); ctx.fill(); });
  // beard of moss or lichen
  if (kind === 'oak' || kind === 'aspen' || kind === 'willow') {
    ctx.strokeStyle = kind === 'aspen' ? '#d8dcb0' : '#7a9a4a'; ctx.lineWidth = 1;
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 1.4, -78.5); ctx.quadraticCurveTo(k * 1.8 + sway * 0.3, -74, k * 1.2, -69 - Math.abs(k)); ctx.stroke(); }
  }
  // glowing eyes
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowBlur = 0;
  ctx.fillStyle = P.eye;
  [-3.2, 3.2].forEach(ex => {
    ctx.globalAlpha *= 0.35; ctx.fillStyle = P.eye; ctx.beginPath(); ctx.arc(ex, -86.6, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha /= 0.35;
    ctx.beginPath(); ctx.arc(ex, -86.6, 1.1, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
  // the crown: branches growing up out of the broken top, holding a canopy like a real tree's (a cached sprite)
  if (!P.bare) {
    const spr = forCrownSprite(kind, P, Math.abs(ctx.getTransform().a));
    ctx.save(); ctx.translate(0, -95); ctx.rotate(sway * 0.012); ctx.translate(0, 95);
    ctx.drawImage(spr, FOR_CROWN_BOX.x, FOR_CROWN_BOX.y, FOR_CROWN_BOX.w, FOR_CROWN_BOX.h);
    if (P.crown) {   // Goldleaf's crown glows
      ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createRadialGradient(0, -128, 0, 0, -128, 40);
      cg.addColorStop(0, 'rgba(255,226,110,0.28)'); cg.addColorStop(1, 'rgba(255,226,110,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, -128, 40, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}
function forDrawGroveDryads(S) {
  const gY = forFloorY(), sx = forGroveSx();
  // drawn back to front: the tallest at the back, Goldleaf in front
  const order = S.dryads.map((d, i) => i).sort((a, b) => (S.dryads[a].gold ? 1 : 0) - (S.dryads[b].gold ? 1 : 0) || S.dryads[b].h - S.dryads[a].h);
  order.forEach(i => {
    const d = S.dryads[i];
    if (d.e <= 0) return;
    const x0 = sx + d.tree * width, x1 = sx + d.gather * width;
    const k = S.gather, x = x0 + (x1 - x0) * k;
    const walking = k > 0.02 && k < 0.98;
    drawDryad(x, gY + 2, gY * d.h, d.kind, { e: d.e, walk: walking ? S.clock * 0.12 + i : 0, raise: d.gold ? S.raise : 0, t: S.clock, ph: d.ph });
  });
}

// ---- the owlbear ----
// feet at (x, footY), facing right (face -1 flips), sc ~1 for a beast about 110 px long.
// o: { pose: 'run' | 'leap' | 'ride' | 'fall' | 'bound' | 'rise' | 'roar', run, t, roar 0..1, rise 0..1, twitch }
function drawOwlbear(x, footY, sc, o) {
  const t = o.t || 0, pose = o.pose || 'run';
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(sc * (o.face < 0 ? -1 : 1), sc);
  const fur = '#6b4a2e', furD = '#4a3020', furL = '#8a6440', feath = '#d8c39a', claw = '#efe3c0';
  let tilt = 0, legA = 0, rise = 0;
  if (pose === 'run') legA = Math.sin(o.run || 0);
  if (pose === 'leap' || pose === 'fall') tilt = pose === 'leap' ? -0.25 : 0.2;
  if (pose === 'ride') tilt = -0.15;
  if (pose === 'rise' || pose === 'roar') rise = o.rise === undefined ? 1 : o.rise;
  if (pose === 'bound') { tilt = 0.08; ctx.translate(Math.sin(t * 0.8) * (o.twitch ? 2 : 0.4), 0); }
  // standing up on his hind legs: the whole body pivots on the back feet
  ctx.translate(-30, 0); ctx.rotate(tilt - rise * 0.95); ctx.translate(30, 0);
  const paw = (px, py) => { ctx.fillStyle = furD; ctx.beginPath(); ctx.ellipse(px, py - 3, 9, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = claw; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(px + 4 + k * 2.4, py - 5); ctx.lineTo(px + 10 + k * 2.4, py - 1); ctx.lineTo(px + 4 + k * 2.4, py - 1); ctx.fill(); } };
  const leg = (bx, by, fx, fy, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(fx, fy); ctx.stroke(); paw(fx, fy); };
  // far legs
  const stretch = pose === 'leap' ? 1 : 0;
  leg(-24, -30, -30 - legA * 10 - stretch * 18, -2 + stretch * 6, 16, furD);
  leg(26, -32, 28 + legA * 10 + stretch * 20, -2 - stretch * 10 - rise * 30, 14, furD);
  // body
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.ellipse(0, -42, 48, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = furL; ctx.beginPath(); ctx.ellipse(4, -28, 36, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = furD; ctx.lineWidth = 1.5;
  for (let k = 0; k < 14; k++) { const fx = -40 + k * 6, fy = -60 + Math.sin(k * 1.7) * 6; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + 3, fy + 4, fx + 1, fy + 9); ctx.stroke(); }
  // feathered shoulders and chest
  for (let k = 0; k < 9; k++) {
    const fx = 22 + (k % 3) * 7, fy = -62 + Math.floor(k / 3) * 9;
    ctx.fillStyle = k % 2 ? feath : '#c4ab80';
    ctx.beginPath(); ctx.ellipse(fx, fy, 6, 4.5, 0.4, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = '#7a5434';
  for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(8 + k * 5, -68 + (k % 2) * 3, 6, 3.5, -0.3, 0, Math.PI * 2); ctx.fill(); }
  // near legs
  leg(-18, -28, -20 + legA * 10 - stretch * 22, 0 + stretch * 4, 18, fur);
  leg(30, -30, 34 - legA * 10 + stretch * 24, 0 - stretch * 14 - rise * 34, 16, fur);
  // her owlets riding on her back (o.cubs, the epilogue), bobbing as she runs
  if (o.cubs && typeof treeDrawOwlet === 'function') [[-34, 0.46, 0], [-11, 0.5, 1], [10, 0.44, 2]].forEach(([cx, cs, i]) => {
    const bob = Math.abs(Math.sin((o.run || t * 0.1) + i * 1.3)) * 3;
    treeDrawOwlet(cx, -64 - bob + Math.abs(cx) * 0.06, cs, t + i * 41, false, 1);
  });
  // the owl's head
  ctx.save();
  ctx.translate(46, -66);
  ctx.rotate(-(o.roar || 0) * 0.35 + (pose === 'bound' ? 0.35 : 0));
  ctx.fillStyle = '#7a5434'; ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.fill();
  // ear tufts
  ctx.fillStyle = '#4a3020';
  [[-8, -18], [8, -20]].forEach(([ex, ey], k) => { ctx.beginPath(); ctx.moveTo(ex - 5, ey + 4); ctx.lineTo(ex + (k ? 6 : -2), ey - 14); ctx.lineTo(ex + 5, ey + 3); ctx.fill(); });
  // the pale facial disk, two lobes round the eyes
  ctx.fillStyle = '#e6d6b4';
  ctx.beginPath(); ctx.arc(-1, 0, 11, 0, Math.PI * 2); ctx.arc(14, 0, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a07a4a'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(-1, 0, 11, Math.PI * 0.6, Math.PI * 1.5); ctx.arc(14, 0, 11, Math.PI * 1.5, Math.PI * 0.4); ctx.stroke();
  const shut = pose === 'bound' ? 0.6 : 0;
  [[-1, -1], [14, -1]].forEach(([ex, ey]) => {
    ctx.fillStyle = '#f0a020'; ctx.beginPath(); ctx.arc(ex, ey, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex + 1, ey, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(ex - 1, ey - 3, 1.8, 1.8);
    if (shut) { ctx.fillStyle = '#7a5434'; ctx.fillRect(ex - 7, ey - 7, 14, 7 * shut + 1); }
  });
  // brow feathers
  ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(4, -6); ctx.moveTo(22, -9); ctx.lineTo(10, -6); ctx.stroke();
  // hooked beak, open when he roars
  const open = (o.roar || 0) * 8;
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.moveTo(4, 3); ctx.quadraticCurveTo(16, 4, 13, 16); ctx.quadraticCurveTo(10, 10, 6, 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8a040'; ctx.beginPath(); ctx.moveTo(6, 4); ctx.quadraticCurveTo(12, 5, 12, 9); ctx.lineTo(7, 7); ctx.fill();
  if (open > 0.5) { ctx.fillStyle = '#5a1a1a'; ctx.beginPath(); ctx.moveTo(6, 9); ctx.lineTo(12, 12 + open); ctx.lineTo(5, 10 + open); ctx.fill(); ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.moveTo(5, 10 + open); ctx.lineTo(11, 12 + open); ctx.lineTo(7, 14 + open); ctx.fill(); }
  ctx.restore();
  ctx.restore();
}
// the owlbear's tree: a great trunk, the branch with LAND HERE, and the owlbear bound in blighted vines at its foot
function forDrawOwlSite(F) {
  const g = forOwlGeom(), S = F.scene && F.scene.kind === 'owl' ? F.scene : null;
  if (g.tx < -300 || g.tx > width + 300) return;
  const P = FOR_TREE.oak;
  const gr = ctx.createLinearGradient(g.tx - g.tw / 2, 0, g.tx + g.tw / 2, 0);
  gr.addColorStop(0, P.light); gr.addColorStop(0.4, P.bark); gr.addColorStop(1, P.dark);
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(g.tx - g.tw / 2, -10); ctx.lineTo(g.tx + g.tw / 2, -10); ctx.lineTo(g.tx + g.tw / 2, g.gY - 50);
  ctx.quadraticCurveTo(g.tx + g.tw * 0.6, g.gY - 4, g.tx + g.tw * 1.1, g.gY + 10); ctx.lineTo(g.tx - g.tw * 1.1, g.gY + 10); ctx.quadraticCurveTo(g.tx - g.tw * 0.6, g.gY - 4, g.tx - g.tw / 2, g.gY - 50); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.5;
  for (let k = 0; k < 6; k++) { const gx = g.tx - g.tw * 0.4 + k * g.tw * 0.16; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx + Math.sin(k) * 4, g.gY); ctx.stroke(); }
  // the branch
  ctx.fillStyle = P.bark; ctx.strokeStyle = P.dark; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(g.bx1 + 8, g.by - g.bt - 6); ctx.quadraticCurveTo((g.bx0 + g.bx1) / 2, g.by - g.bt, g.bx0, g.by - g.bt * 0.5); ctx.lineTo(g.bx0 - 6, g.by);
  ctx.lineTo(g.bx0, g.by + g.bt * 0.5); ctx.quadraticCurveTo((g.bx0 + g.bx1) / 2, g.by + g.bt, g.bx1 + 8, g.by + g.bt + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  forLeafClump(g.bx0 + 4, g.by - 10, 20, P.leaves, 321, false, false);
  // the owlbear bound at the foot of the tree, and the vines
  const freed = !!F.owlFreed;
  if (!freed) {
    const pose = S && (forStep() || {}).act === 'free' ? (S.roar > 0 ? 'roar' : 'rise') : 'bound';
    const rise = S && pose !== 'bound' ? S.rise : 0;
    drawOwlbear(g.owlX, g.gY, 0.95, { pose: pose, rise: rise, roar: S && S.roar > 0 ? Math.min(1, S.roar / 20) : 0, t: F.t, face: 1, twitch: S && S.owlTwitch > 0 });
    const vines = S ? S.vines : [0, 1, 2, 3, 4].map(k => ({ ox: [-34, -6, 20, -20, 14][k], oy: [-50, -66, -44, -18, -10][k], ty: [0.30, 0.42, 0.55, 0.75, 0.88][k], cut: false, slack: 0 }));
    vines.forEach((v, k) => {
      const m = forOwlVineMid(g, v);
      ctx.strokeStyle = '#2a1630'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      if (!v.cut) {
        ctx.beginPath(); ctx.moveTo(m.ax, m.ay); ctx.quadraticCurveTo(m.x, m.y + 10, m.bx, m.by); ctx.stroke();
        ctx.strokeStyle = 'rgba(200,255,106,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#140a16';
        for (let j = 1; j < 5; j++) { const q = j / 5, px = m.ax + (m.bx - m.ax) * q, py = m.ay + (m.by - m.ay) * q + Math.sin(q * Math.PI) * 5; ctx.beginPath(); ctx.moveTo(px - 2, py); ctx.lineTo(px, py - 6); ctx.lineTo(px + 2, py); ctx.fill(); }
      } else {
        // two cut ends hanging slack
        const sl = v.slack * 26;
        ctx.beginPath(); ctx.moveTo(m.ax, m.ay); ctx.quadraticCurveTo(m.ax - 6, m.ay + sl * 0.5, m.ax - 4, m.ay + sl); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(m.bx, m.by); ctx.quadraticCurveTo(m.bx - 8, m.by + sl * 0.6, m.bx - 10, m.by + sl * 1.2); ctx.stroke();
      }
    });
  }
}

// ---- HUD bits ----
function forDrawMarker(x, y, text, t) {
  const bob = Math.sin(t * 0.12) * 5;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px "Proxima Nova", sans-serif';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.strokeText(text, x, y - 30 + bob);
  ctx.fillStyle = '#ffe08a'; ctx.fillText(text, x, y - 30 + bob);
  ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 12, y - 22 + bob); ctx.lineTo(x + 12, y - 22 + bob); ctx.lineTo(x, y - 6 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function forDrawTitle(title, k) {
  ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center';
  ctx.fillStyle = '#e8ffd0';
  fitFont(title[0], 26, width - 30);
  ctx.shadowColor = 'rgba(160,255,120,0.8)'; ctx.shadowBlur = 14;
  ctx.fillText(title[0], width / 2, height * 0.24);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 15px "Proxima Nova", sans-serif'; ctx.fillStyle = '#d8f5c4';
  ctx.fillText(title[1], width / 2, height * 0.24 + 26);
  ctx.restore();
}
function forDrawHint(text, t, y) {
  y = y === undefined ? forFloorY() - 16 : y;
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'bold 15px "Proxima Nova", sans-serif';
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 0.1);
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.strokeText(text, width / 2, y);
  ctx.fillStyle = '#e8ffd0'; ctx.fillText(text, width / 2, y);
  ctx.restore();
}

function forDrawOwl(F) {
  const O = F.owl;
  drawOwlbear(O.x, O.y, 0.85, { pose: O.state === 'cling' ? 'ride' : O.state, run: O.run, t: F.t, face: O.face, roar: O.roar > 0 ? Math.min(1, O.roar / 12) : 0 });
}
// the thorn hulk: a thornling brute drawn huge, crouching red before it leaps, white where his fire lands
function forDrawHulk(H, F) {
  const R = FOR_HULK.r, k = R / 20, gY = forFloorY(), air = H.air || 0;
  // its shadow on the floor
  ctx.fillStyle = 'rgba(20,8,24,' + (0.45 * Math.max(0.3, 1 + air / 300)) + ')';
  ctx.beginPath(); ctx.ellipse(H.x, gY - 2, R * 1.2, R * 0.18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(H.x, H.fy - R * 0.47 + air);   // its belly rests on the floor
  ctx.rotate(H.tilt || 0);
  const cr = H.crouch || 0;
  ctx.scale(k * (1 + cr * 0.12), k * (1 - cr * 0.18));
  if (cr > 0) {   // the warning: a red glow swelling round it
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gg = ctx.createRadialGradient(0, -7, 0, 0, -7, 34);
    gg.addColorStop(0, 'rgba(255,60,40,' + 0.5 * cr * (0.6 + 0.4 * Math.sin(F.t * 0.5)) + ')'); gg.addColorStop(1, 'rgba(255,60,40,0)');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, -7, 34, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  forDrawThornBeast({ r: 20, state: H.state === 'air' ? 'air' : 'limb', t: H.t, seed: H.seed }, F.t, -1, true);
  if (H.hitT > 0) {
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,240,200,' + H.hitT * 0.04 + ')';
    ctx.beginPath(); ctx.ellipse(0, -7, 23, 17, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function forDrawHulkBar(H) {
  const W = width, bw = Math.min(300, W - 40), bx = (W - bw) / 2, by = 178, bh = 10;   // at the top, clear of the hulk on the floor
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6);
  ctx.fillStyle = '#1e1022'; ctx.fillRect(bx, by, bw, bh);
  const gr = ctx.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#6a2a7a'); gr.addColorStop(1, '#c8ff6a');
  ctx.fillStyle = gr; ctx.fillRect(bx, by, bw * Math.max(0, H.hp) / FOR_HULK.hp, bh);
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#e8ffd0';
  ctx.fillText(FOR_HULK_TITLE[0], W / 2, by - 7);
  ctx.restore();
}
// ---- weather and lakes ----
let forFogSprite = null;
function forFogPuff() {   // one soft cloud of fog, painted once and stretched
  if (forFogSprite) return forFogSprite;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  for (let k = 0; k < 9; k++) {
    const x = 50 + forRand(7, k) * 156, y = 50 + forRand(8, k) * 28, r = 30 + forRand(9, k) * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(235,242,236,0.42)'); gr.addColorStop(1, 'rgba(235,242,236,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  return (forFogSprite = c);
}
function forDrawLakes(F) {
  if (!F.lakes || !F.lakes.length) return;
  const gY = forFloorY(), top = gY - FOR_LAKE_RISE, t = F.t, rain = F.weather ? F.weather.rain : 0;
  F.lakes.forEach(k => {
    const a = k.wx0 - F.scroll, b = k.wx1 - F.scroll;
    if (b < -40 || a > width + 40) return;
    // muddy banks sloping down to the water at each end
    ctx.fillStyle = '#3a2e1e';
    ctx.beginPath(); ctx.moveTo(a - 10, gY + 4); ctx.quadraticCurveTo(a + 10, top - 6, a + 44, top + 2); ctx.lineTo(b - 44, top + 2); ctx.quadraticCurveTo(b - 10, top - 6, b + 10, gY + 4); ctx.closePath(); ctx.fill();
    // the water: dark and still, the light of the canopy on it
    const x0 = a + 26, x1 = b - 26;
    const wg = ctx.createLinearGradient(0, top, 0, gY + 30);
    wg.addColorStop(0, '#8fbcae'); wg.addColorStop(0.12, '#4e7c74'); wg.addColorStop(0.6, '#24443f'); wg.addColorStop(1, '#10201f');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x1, top); ctx.quadraticCurveTo(x1 + 14, gY, x1 + 30, gY + 40); ctx.lineTo(x0 - 30, gY + 40); ctx.quadraticCurveTo(x0 - 14, gY, x0, top); ctx.closePath(); ctx.fill();
    // the trees mirrored in it: dark wavering columns under the great trunks, and pale shafts between
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top + 2, x1 - x0, gY + 40 - top); ctx.clip();
    for (let i = 0; i < 6; i++) {
      const cx = ((forRand(k.seed, 700 + i) * (x1 - x0 + 200) - F.scroll * 0.3) % (x1 - x0 + 200) + (x1 - x0 + 200)) % (x1 - x0 + 200) + x0 - 100;
      const w = 30 + forRand(k.seed, 720 + i) * 50, wob = Math.sin(t * 0.05 + i) * 2;
      ctx.fillStyle = i % 3 ? 'rgba(10,22,20,0.35)' : 'rgba(200,236,220,0.12)';
      ctx.beginPath(); ctx.moveTo(cx, top + 2); ctx.lineTo(cx + w, top + 2); ctx.lineTo(cx + w * 0.9 + wob, gY + 40); ctx.lineTo(cx + w * 0.1 + wob, gY + 40); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // a bright edge where the surface catches the light, and slow glints along it
    ctx.strokeStyle = 'rgba(220,245,230,0.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x0, top + 0.5); ctx.lineTo(x1, top + 0.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,245,230,0.25)'; ctx.lineWidth = 1;
    for (let i = 0; i < (x1 - x0) / 40; i++) {
      const gx = x0 + ((forRand(k.seed, i) * (x1 - x0)) + t * (0.15 + forRand(k.seed, i + 50) * 0.2)) % (x1 - x0), gy = top + 4 + forRand(k.seed, i + 90) * 16;
      const w = 8 + forRand(k.seed, i + 130) * 18;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + w, gy); ctx.stroke();
    }
    // lily pads, some with a flower, bobbing
    for (let i = 0; i < (x1 - x0) / 90; i++) {
      const lx = x0 + 30 + forRand(k.seed, 200 + i) * (x1 - x0 - 60), ly = top + 3 + forRand(k.seed, 240 + i) * 10 + Math.sin(t * 0.03 + i) * 0.8, lr = 7 + forRand(k.seed, 280 + i) * 6;
      ctx.fillStyle = '#3f7a3a';
      ctx.beginPath(); ctx.ellipse(lx, ly, lr, lr * 0.32, 0, 0.25, Math.PI * 2 - 0.05); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5c9a4c'; ctx.beginPath(); ctx.ellipse(lx - lr * 0.15, ly - 0.6, lr * 0.6, lr * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      if (forRand(k.seed, 320 + i) < 0.35) {
        ctx.fillStyle = '#ffd6e6'; ctx.beginPath(); ctx.ellipse(lx + 2, ly - 2.5, 3.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(lx + 2, ly - 3, 1.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    // rings where the rain falls
    if (rain > 0.05) {
      ctx.strokeStyle = 'rgba(220,245,230,' + 0.4 * rain + ')'; ctx.lineWidth = 1;
      const n = Math.round((x1 - x0) / 30 * rain);
      for (let i = 0; i < n; i++) {
        const per = 40 + (i % 5) * 7, ph = ((t + i * 13) % per) / per;
        const rx = x0 + forRand(k.seed + Math.floor((t + i * 13) / per), i) * (x1 - x0), ry = top + 3 + forRand(k.seed, i + 400) * 18;
        ctx.globalAlpha = 1 - ph;
        ctx.beginPath(); ctx.ellipse(rx, ry, 2 + ph * 9, (2 + ph * 9) * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // reeds and cattails at the ends
    [[a + 18, 1], [b - 18, -1]].forEach(([rx, sd], e) => {
      for (let i = 0; i < 7; i++) {
        const bx = rx + sd * (i * 5 - 6), h = 26 + forRand(k.seed, 500 + e * 9 + i) * 26, sway = Math.sin(t * 0.03 + i + e) * 3 * (1 + rain);
        ctx.strokeStyle = i % 2 ? '#4f7a32' : '#6a8e3a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx, top + 4); ctx.quadraticCurveTo(bx + sway * 0.3, top - h * 0.5, bx + sway, top - h); ctx.stroke();
        if (i % 3 === 0) { ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.ellipse(bx + sway * 0.85, top - h * 0.8, 2.2, 6, sway * 0.03, 0, Math.PI * 2); ctx.fill(); }
      }
    });
  });
}
function forDrawWeather(F) {
  const Wt = F.weather;
  if (!Wt) return;
  const gY = forFloorY(), t = F.t;
  // banks of fog drifting through, and a pale haze over everything in thick fog
  if (Wt.fog > 0.01) {
    const spr = forFogPuff();
    const nk = F.night ? 0.55 : 1;   // at night (the castle levels) the fog is dimmer and greyer
    ctx.save(); ctx.globalAlpha = Math.min(1, Wt.fog * 1.4);
    ctx.fillStyle = F.night ? 'rgba(120,130,150,' + 0.16 * Wt.fog + ')' : 'rgba(220,230,224,' + 0.22 * Wt.fog + ')'; ctx.fillRect(0, 0, width, gY);
    F.fogs.forEach(f => {
      const w = f.r * 2.6, h = f.r * 0.9 * (1 + 0.08 * Math.sin(f.ph));
      ctx.globalAlpha = Math.min(1, Wt.fog * 1.4) * f.a * nk;
      ctx.drawImage(spr, f.x - w / 2, f.y - h / 2, w, h);
    });
    ctx.restore();
  }
  // rain: the wood dims, slanting streaks fall, and they splash on the floor
  if (Wt.rain > 0.01) {
    const r = Wt.rain;
    ctx.fillStyle = 'rgba(18,28,44,' + 0.4 * r + ')'; ctx.fillRect(0, 0, width, gY);
    const n = Math.round(170 * r), fall = 15, slant = -3.5;
    ctx.strokeStyle = 'rgba(205,225,240,0.55)'; ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const per = gY + 40, y = (forRand(3, i) * per + t * (fall + forRand(4, i) * 5)) % per - 20;
      const x = ((forRand(5, i) * (width + 80) + (y + 20) * slant / fall * 1 - t * 1.5) % (width + 80) + width + 80) % (width + 80) - 20;
      const len = 12 + forRand(6, i) * 10;
      ctx.moveTo(x, y); ctx.lineTo(x + slant * len / fall, y + len);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(210,228,240,' + 0.5 * r + ')'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 26 * r; i++) {
      const per = 18 + (i % 4) * 5, ph = ((t + i * 7) % per) / per;
      const x = forRand(11 + Math.floor((t + i * 7) / per), i) * width, y = forFloorAt(x) + 2;
      ctx.moveTo(x - 1 - ph * 4, y - ph * 5); ctx.lineTo(x - 2 - ph * 6, y - 1);
      ctx.moveTo(x + 1 + ph * 4, y - ph * 5); ctx.lineTo(x + 2 + ph * 6, y - 1);
    }
    ctx.stroke();
  }
  if (Wt.flash > 0.02) { ctx.fillStyle = 'rgba(235,240,255,' + 0.55 * Wt.flash + ')'; ctx.fillRect(0, 0, width, height); }
}
function drawForestScene() {
  const F = forest, W = width, H = height, gY = forFloorY();
  if (F.phase === 'boss') { drawDryadBossScene(); return; }
  if (F.phase === 'tree') { drawTreeScene(); return; }         // the Mother Tree (render-tree.js)
  if (F.phase === 'faerie') { drawFaerieScene(); return; }   // the faerie theater (render-faerie.js)
  const S = F.scene, s = forStep() || {};
  const key = 'L' + F.lvl;
  const shake = (F.shake || 0) + (S ? S.shake : 0);
  ctx.save();
  if (shake > 0.5) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  forDrawBackdrop(F, key);
  if (F.stump) forDrawGroveTrees(F, S);
  if (F.owlSite) forDrawOwlSite(F);
  F.limbs.forEach(L => forDrawLimb(L, F));
  forDrawCanopy(F, key);
  F.creatures.forEach(c => forDrawCreature(c, F));
  if (F.hulk) forDrawHulk(F.hulk, F);
  if (F.owl) forDrawOwl(F);
  forDrawFloor(F, key);
  forDrawLakes(F);
  if (F.stump) {
    forDrawStump(F);
    const Sw = F.sword;
    if (Sw) forDrawSword(Sw.wx - F.scroll, Sw.y, Sw.a, FOR_SWORD_SC, F.t, Sw.stuck ? forStumpGeom().y + 3 : undefined, 1 - (S && S.kind === 'grove' ? S.grow : 0));
    forDrawGrowTree(F, S && S.kind === 'grove' ? S : null);
    if (S && S.kind === 'grove') forDrawGroveDryads(S);
    if (F.phase === 'carry' && state === 'PLAYING' && !F.stump.missed) { const g = forStumpGeom(); if (g.x < W + 20) forDrawMarker(g.x, g.y - 40, 'DROP HERE', F.t); }
  }
  if (F.owlSite && !F.owlFreed && !F.owlLeft && state === 'PLAYING') { const g = forOwlGeom(); if (g.tx < W + 120) forDrawMarker((g.bx0 + g.bx1) / 2, g.by - 30, 'LAND HERE', F.t); }
  forDrawHearts(F);
  forDrawShots(F);
  forDrawLeaves(F, key);
  if (F.carrying) drawCarriedSword(dragon.x, dragon.y, F.t, dragon.velocity);
  drawDragon(dragon.x, dragon.y);
  drawParticles();
  forDrawWeather(F);
  if (S) S.notes.forEach(n => { ctx.globalAlpha = Math.min(1, n.life / 30); ctx.fillStyle = n.color; ctx.font = 'bold 18px "Proxima Nova", sans-serif'; ctx.fillText(n.glyph, n.x, n.y); ctx.globalAlpha = 1; });
  ctx.restore();

  // HUD
  if (state === 'FOREST' && s.say) drawCathDialogue(s, S);
  if (forCanSing()) forDrawHint(FOR_LINES.singHint, S.clock);
  if (forCanBite()) forDrawHint(FOR_LINES.biteHint, S.clock);
  if (state === 'PLAYING' || state === 'GAMEOVER') {
    if (F.title > 0) forDrawTitle(FOR_TITLES[F.lvl], Math.min(1, F.title / 40, (230 - F.title) / 30));
    if (F.hulk && F.hulk.state !== 'enter') {
      forDrawHulkBar(F.hulk);
      if (F.hulk.title > 0) forDrawTitle(FOR_HULK_TITLE, Math.min(1, F.hulk.title / 40, (200 - F.hulk.title) / 30));
    }
    renderMountedKhaleesiHUD();
  }
  if (F.cpFlash > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, F.cpFlash / 30); ctx.textAlign = 'center'; ctx.font = 'bold 16px "Proxima Nova", sans-serif'; ctx.fillStyle = '#ffe08a';
    ctx.fillText('CHECKPOINT', W / 2, H * 0.2); ctx.restore();
  }
  if (F.clear > 0) {
    const a = Math.min(1, F.clear / 40);
    ctx.save(); ctx.globalAlpha = a * (F.clear < 170 ? 1 : Math.max(0, 1 - (F.clear - 170) / 30)); ctx.textAlign = 'center';
    ctx.fillStyle = '#e8ffd0'; fitFont('THE ELDER WOOD IS CLEANSED', 22, W - 30);
    ctx.shadowColor = 'rgba(160,255,120,0.8)'; ctx.shadowBlur = 12;
    ctx.fillText('THE ELDER WOOD IS CLEANSED', W / 2, H * 0.3); ctx.restore();
    if (F.clear > 170) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (F.clear - 170) / 55) + ')'; ctx.fillRect(0, 0, W, H); }
  }
  if (S && S.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + S.fade + ')'; ctx.fillRect(0, 0, W, H); }
  if (F.fadeIn > 0) { ctx.fillStyle = 'rgba(0,0,0,' + F.fadeIn / 45 + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---- painted portraits (128 px), made once ----
const forPortraitCache = {};
function forPortrait(key) {
  if (forPortraitCache[key]) return forPortraitCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const gold = key === 'GOLD', blight = key === 'BDRY';
  const bg = g.createRadialGradient(64, 60, 10, 64, 64, 90);
  bg.addColorStop(0, gold ? '#6a8a3a' : blight ? '#3a2a44' : '#4a7a4a'); bg.addColorStop(1, gold ? '#1f3a1a' : blight ? '#120a16' : '#16301a');
  g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
  const bark = gold ? '#f2efe6' : blight ? '#3e2e30' : '#b8c8a8', dark = gold ? '#1e1c1a' : blight ? '#1a0e14' : '#4a5a3a';
  // hair or crown behind
  if (!gold) {
    for (let k = 0; k < 18; k++) {
      g.strokeStyle = blight ? (k % 3 ? '#3a2a22' : '#22102a') : ['#4a8a3a', '#6aa84a', '#3a7030'][k % 3]; g.lineWidth = 4;
      const hx = 30 + k * 4;
      g.beginPath(); g.moveTo(hx, 20); g.quadraticCurveTo(hx - 18 + k * 2, 70, hx - 10 + k * 1.5, 126); g.stroke();
    }
  }
  // the face
  const fg = g.createLinearGradient(36, 0, 92, 0);
  fg.addColorStop(0, lerpColor(bark, '#ffffff', 0.2)); fg.addColorStop(0.5, bark); fg.addColorStop(1, lerpColor(bark, '#000000', 0.35));
  g.fillStyle = fg;
  const trunk = () => { g.beginPath(); g.moveTo(36, 128); g.lineTo(34, 60); g.lineTo(35, 30); g.lineTo(44, 22); g.lineTo(52, 30); g.lineTo(60, 16);
    g.lineTo(69, 28); g.lineTo(78, 20); g.lineTo(87, 30); g.lineTo(94, 26); g.lineTo(93, 60); g.lineTo(92, 128); g.closePath(); };
  trunk(); g.fill();
  g.strokeStyle = dark; g.lineWidth = 2; g.stroke();
  if (gold) {   // aspen: black lenticels and an eye-shaped scar on his brow
    g.fillStyle = dark;
    [[44, 48, 10], [72, 44, 8], [50, 92, 12], [78, 96, 9], [40, 76, 6], [86, 70, 6]].forEach(([x, y, w]) => g.fillRect(x, y, w, 2));
    g.beginPath(); g.ellipse(64, 40, 6, 2.4, 0, 0, Math.PI * 2); g.fill();
  } else {
    g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.4;
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(46 + k * 9, 34); g.quadraticCurveTo(48 + k * 8, 70, 44 + k * 10, 106); g.stroke(); }
  }
  if (blight) {   // rot veins, thorns and a glowing pustule
    g.strokeStyle = '#6a2a7a'; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(40, 100); g.lineTo(52, 80); g.lineTo(46, 62); g.moveTo(52, 80); g.lineTo(62, 86); g.moveTo(88, 50); g.lineTo(78, 62); g.lineTo(84, 78); g.stroke();
    g.fillStyle = '#140a16';
    [[36, 60], [92, 84], [40, 40], [88, 34]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + (x < 64 ? -10 : 10), y - 6); g.lineTo(x + 3, y + 2); g.fill(); });
    const pg = g.createRadialGradient(80, 88, 0, 80, 88, 9); pg.addColorStop(0, '#f0ff9a'); pg.addColorStop(1, 'rgba(200,255,106,0)');
    g.fillStyle = pg; g.beginPath(); g.arc(80, 88, 9, 0, Math.PI * 2); g.fill();
  }
  // deep hollows for eyes (no mouth)
  g.fillStyle = 'rgba(10,6,4,0.85)';
  [52, 76].forEach(ex => { g.beginPath(); g.ellipse(ex, 64, 9, 11, 0, 0, Math.PI * 2); g.fill(); });
  // eyes
  const eye = gold ? '#fff09a' : blight ? '#d8ff6a' : '#b8ffb0';
  [52, 76].forEach(ex => {
    const eg = g.createRadialGradient(ex, 64, 0, ex, 64, 11);
    eg.addColorStop(0, eye); eg.addColorStop(0.35, eye); eg.addColorStop(1, 'rgba(255,255,200,0)');
    g.fillStyle = eg; g.beginPath(); g.arc(ex, 64, 11, 0, Math.PI * 2); g.fill();
    g.fillStyle = blight ? '#2a3a0a' : eye; g.beginPath(); g.arc(ex, 64, 3.2, 0, Math.PI * 2); g.fill();
  });
  // beard of lichen (Goldleaf) or moss
  if (gold || !blight) {
    g.strokeStyle = gold ? '#d8dcb0' : '#7a9a4a'; g.lineWidth = 2;
    for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(64 + k * 4, 102); g.quadraticCurveTo(64 + k * 5, 112, 64 + k * 4, 124); g.stroke(); }
  }
  // crown
  if (gold) {
    const lv = ['#f4c430', '#ffdf5e', '#e8a820'];
    for (let k = 0; k < 7; k++) {
      const cx = 34 + k * 10, tip = 6 + (k === 3 ? 0 : k % 2 ? 8 : 4);
      g.fillStyle = lv[k % 3];
      g.beginPath(); g.moveTo(cx - 7, 34); g.quadraticCurveTo(cx - 6, tip + 10, cx, tip); g.quadraticCurveTo(cx + 6, tip + 10, cx + 7, 34); g.closePath(); g.fill();
      g.strokeStyle = '#a87a10'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, 32); g.lineTo(cx, tip + 4); g.stroke();
    }
    for (let k = 0; k < 18; k++) {
      const a = Math.PI * (1.0 + k / 17), x = 64 + Math.cos(a) * 36, y = 52 + Math.sin(a) * 30;
      g.fillStyle = lv[k % 3]; g.beginPath(); g.ellipse(x, y, 5, 6.5, a, 0, Math.PI * 2); g.fill();
    }
    const cg = g.createRadialGradient(64, 20, 0, 64, 20, 40); cg.addColorStop(0, 'rgba(255,240,150,0.35)'); cg.addColorStop(1, 'rgba(255,240,150,0)');
    g.fillStyle = cg; g.fillRect(0, 0, 128, 70);
  } else {
    for (let k = 0; k < 14; k++) {
      const a = Math.PI * (1.0 + k / 13), x = 64 + Math.cos(a) * 34, y = 46 + Math.sin(a) * 26;
      g.fillStyle = blight ? ['#4a3426', '#2a1e22', '#5a3a1e'][k % 3] : ['#4a9a3a', '#6abf4a', '#3a8030'][k % 3];
      g.beginPath(); g.ellipse(x, y, 6, 7.5, a, 0, Math.PI * 2); g.fill();
      if (!blight && k % 4 === 1) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 2, 0, Math.PI * 2); g.fill(); }
    }
  }
  forPortraitCache[key] = c;
  return c;
}
