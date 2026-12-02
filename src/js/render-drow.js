// render-drow.js — Drawing for Sherazzendar (drow.js): the cavern city in parallax lit by neon fungus and
// glowing plants, the towers and hanging palaces he flies through, the drow on spider steeds and spider carts,
// the queen's terrace and palace, Queen Seluna Kilnshay'd (portrait and sprite), the ride to the lake of
// tears and the burning of the pool, and her banishing him.
// Classic script: shares global scope with the other src/js files.

const DROW_NEON = [185, 300, 95, 265];      // cyan, magenta, lime, violet
const DROW_SKIN = '#3e3049', DROW_SKIN_D = '#2c2236', DROW_HAIR = '#f4f1ff', DROW_HAIR_D = '#c9c3e0';
function drowNeon(h, l, a) { return 'hsla(' + h + ',100%,' + (l || 62) + '%,' + (a === undefined ? 1 : a) + ')'; }

// ---- the cached parallax layers ----
let drowLayerCache = null;
function drowLayers() {
  const H = height;
  if (drowLayerCache && drowLayerCache.H === H && drowLayerCache.W === width) return drowLayerCache;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const gY = H - groundHeight;
  // far: the cavern air, roof stalactites, a distant skyline of spires and webs of bridges, faint glows
  const BW0 = 1100, far = mk(BW0, H), g0 = far.getContext('2d');
  const sky = g0.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#07040f'); sky.addColorStop(0.5, '#170c30'); sky.addColorStop(1, '#2e1655');
  g0.fillStyle = sky; g0.fillRect(0, 0, BW0, H);
  g0.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const x = hash2(i, 31) * BW0, y = gY - hash2(i, 32) * H * 0.3, r = 120 + hash2(i, 33) * 160;
    const gl = g0.createRadialGradient(x, y, 4, x, y, r);
    gl.addColorStop(0, drowNeon(DROW_NEON[i % 4], 50, 0.26)); gl.addColorStop(1, 'rgba(0,0,0,0)');
    g0.fillStyle = gl; g0.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g0.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 22; i++) {                       // distant spires, needle-thin and crooked
    const x = (i + hash2(i, 1) * 0.6) * BW0 / 22, h = H * (0.2 + hash2(i, 2) * 0.38), w = 6 + hash2(i, 3) * 14;
    g0.fillStyle = '#1b1232';
    g0.beginPath(); g0.moveTo(x - w, gY); g0.quadraticCurveTo(x - w * 0.3, gY - h * 0.6, x + Math.sin(i) * 10, gY - h); g0.quadraticCurveTo(x + w * 0.4, gY - h * 0.5, x + w, gY); g0.fill();
    for (let k = 0; k < 5; k++) { g0.fillStyle = drowNeon(DROW_NEON[(i + k) % 4], 70, 0.55); g0.fillRect(x - 1 + Math.sin(k * 3 + i) * w * 0.3, gY - h * (0.15 + k * 0.14), 2, 2); }
  }
  g0.strokeStyle = 'rgba(120,90,180,0.18)'; g0.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) {                        // thin bridges hung between them
    const x = hash2(i, 41) * BW0, y = gY - H * (0.2 + hash2(i, 42) * 0.3), L = 60 + hash2(i, 43) * 140;
    g0.beginPath(); g0.moveTo(x, y); g0.quadraticCurveTo(x + L / 2, y + 18, x + L, y - 6); g0.stroke();
  }
  g0.fillStyle = '#05030b';                            // the roof of the cavern and its stalactites
  g0.fillRect(0, 0, BW0, 14);
  for (let i = 0; i < 40; i++) {
    const x = hash2(i, 51) * BW0, w = 8 + hash2(i, 52) * 26, h = 20 + hash2(i, 53) * H * 0.16;
    g0.beginPath(); g0.moveTo(x - w / 2, 0); g0.lineTo(x + w / 2, 0); g0.lineTo(x + Math.sin(i) * 4, h); g0.closePath(); g0.fill();
  }
  // mid: bigger buildings: fungus towers, ribbed domes like crouching spiders, arches, hanging glow-vines
  const BW1 = 950, mid = mk(BW1, H), g1 = mid.getContext('2d');
  for (let i = 0; i < 9; i++) {
    const x = (i + 0.3 + hash2(i, 61) * 0.4) * BW1 / 9, h = H * (0.22 + hash2(i, 62) * 0.32), w = 26 + hash2(i, 63) * 30;
    const hue = DROW_NEON[i % 4], kind = i % 3;
    g1.fillStyle = '#251a42';
    if (kind === 0) {                                  // a fungus tower: stalk and a wide, glowing cap
      g1.fillRect(x - w * 0.3, gY - h, w * 0.6, h);
      g1.beginPath(); g1.ellipse(x, gY - h, w * 1.1, w * 0.45, 0, Math.PI, 0); g1.fill();
      g1.fillStyle = drowNeon(hue, 55, 0.35); g1.fillRect(x - w * 1.0, gY - h - 1, w * 2, 3);
    } else if (kind === 1) {                           // a ribbed dome on legs
      g1.beginPath(); g1.ellipse(x, gY - h * 0.55, w, h * 0.3, 0, 0, Math.PI * 2); g1.fill();
      g1.strokeStyle = '#251a42'; g1.lineWidth = 5;
      for (let k = -2; k <= 2; k++) if (k) { g1.beginPath(); g1.moveTo(x + k * w * 0.3, gY - h * 0.5); g1.quadraticCurveTo(x + k * w * 0.9, gY - h * 0.75, x + k * w * 1.1, gY); g1.stroke(); }
      g1.fillRect(x - 3, gY - h, 6, h * 0.2);
    } else {                                           // a crooked stack of offset tiers
      let y = gY, ww = w * 1.2;
      for (let k = 0; k < 5; k++) { const th = h / 5, off = Math.sin(k * 1.7 + i) * 8; g1.fillRect(x - ww / 2 + off, y - th, ww, th + 1); y -= th; ww *= 0.8; }
    }
    for (let k = 0; k < 8; k++) {                      // lit windows
      g1.fillStyle = drowNeon(DROW_NEON[(i + k) % 4], 68, 0.7);
      g1.fillRect(x - w * 0.25 + hash2(i * 9 + k, 64) * w * 0.5, gY - h * (0.1 + hash2(i * 9 + k, 65) * 0.8), 2, 4);
    }
  }
  g1.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) {                       // glow-vines from the roof, beads of light
    const x = hash2(i, 71) * BW1, L = H * (0.1 + hash2(i, 72) * 0.3), hue = DROW_NEON[i % 4];
    g1.strokeStyle = drowNeon(hue, 40, 0.25); g1.lineWidth = 1.5;
    g1.beginPath(); g1.moveTo(x, 0); g1.quadraticCurveTo(x + 10, L / 2, x - 4, L); g1.stroke();
    for (let k = 1; k <= 6; k++) { const yy = L * k / 6; g1.fillStyle = drowNeon(hue, 70, 0.6); g1.beginPath(); g1.arc(x + Math.sin(k) * 4, yy, 2, 0, Math.PI * 2); g1.fill(); }
  }
  g1.globalCompositeOperation = 'source-over';
  // near: giant glowing plants: fungus caps, fronds with bright tips, crystals, at the foot of the screen
  const BW2 = 820, near = mk(BW2, H), g2 = near.getContext('2d');
  for (let i = 0; i < 10; i++) {
    const x = (i + hash2(i, 81)) * BW2 / 10, hue = DROW_NEON[(i + 1) % 4], k = i % 3;
    if (k === 0) {                                     // a great fungus
      const h = 50 + hash2(i, 82) * 90, r = 22 + hash2(i, 83) * 26;
      g2.fillStyle = '#1a1028'; g2.fillRect(x - 4, gY - h, 8, h);
      g2.fillStyle = '#24163a'; g2.beginPath(); g2.ellipse(x, gY - h, r, r * 0.45, 0, Math.PI, 0); g2.fill();
      g2.globalCompositeOperation = 'lighter';
      const gl = g2.createRadialGradient(x, gY - h + 2, 2, x, gY - h + 2, r * 1.6);
      gl.addColorStop(0, drowNeon(hue, 60, 0.5)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      g2.fillStyle = gl; g2.fillRect(x - r * 1.6, gY - h - r, r * 3.2, r * 3);
      g2.fillStyle = drowNeon(hue, 70, 0.8); g2.fillRect(x - r * 0.9, gY - h, r * 1.8, 2);
      g2.globalCompositeOperation = 'source-over';
    } else if (k === 1) {                              // fronds curling up, tips alight
      for (let f = 0; f < 5; f++) {
        const L = 40 + hash2(i * 7 + f, 84) * 70, a = -Math.PI / 2 + (f - 2) * 0.32;
        const ex = x + Math.cos(a) * L, ey = gY + Math.sin(a) * L;
        g2.strokeStyle = '#1c1430'; g2.lineWidth = 3;
        g2.beginPath(); g2.moveTo(x, gY); g2.quadraticCurveTo(x + (f - 2) * 4, gY - L * 0.5, ex, ey); g2.stroke();
        g2.globalCompositeOperation = 'lighter';
        const gl = g2.createRadialGradient(ex, ey, 1, ex, ey, 14);
        gl.addColorStop(0, drowNeon(hue, 75, 0.9)); gl.addColorStop(1, 'rgba(0,0,0,0)');
        g2.fillStyle = gl; g2.fillRect(ex - 14, ey - 14, 28, 28);
        g2.globalCompositeOperation = 'source-over';
      }
    } else {                                           // a cluster of crystals
      for (let c = 0; c < 4; c++) {
        const h = 24 + hash2(i * 5 + c, 85) * 50, w = 6 + c * 2, cx = x + (c - 1.5) * 9, lean = (c - 1.5) * 0.15;
        g2.fillStyle = drowNeon(hue, 30, 0.9);
        g2.beginPath(); g2.moveTo(cx - w / 2, gY); g2.lineTo(cx + lean * h - 1, gY - h); g2.lineTo(cx + w / 2, gY); g2.fill();
        g2.fillStyle = drowNeon(hue, 70, 0.6); g2.fillRect(cx - 1 + lean * h * 0.5, gY - h * 0.7, 2, h * 0.5);
      }
    }
  }
  // the street: dark flagstones edged with glowing moss
  const FW = 600, gh = groundHeight + 4, street = mk(FW, gh), g3 = street.getContext('2d');
  const sg = g3.createLinearGradient(0, 0, 0, gh);
  sg.addColorStop(0, '#1d1430'); sg.addColorStop(1, '#09060f');
  g3.fillStyle = sg; g3.fillRect(0, 0, FW, gh);
  g3.strokeStyle = 'rgba(0,0,0,0.55)'; g3.lineWidth = 2;
  for (let r = 0; r < 4; r++) { const y = 10 + r * 18; g3.beginPath(); g3.moveTo(0, y); g3.lineTo(FW, y); g3.stroke();
    for (let x = (r % 2) * 30; x < FW; x += 60) { g3.beginPath(); g3.moveTo(x, y); g3.lineTo(x, y + 18); g3.stroke(); } }
  g3.globalCompositeOperation = 'lighter';
  for (let x = 0; x < FW; x += 3) {
    const hue = DROW_NEON[Math.floor(x / 75) % 4];
    g3.fillStyle = drowNeon(hue, 60, 0.35 + hash2(x, 91) * 0.4);
    g3.fillRect(x, 0, 3, 2 + hash2(x, 92) * 4);
  }
  for (let i = 0; i < 14; i++) {                       // tiny glowing mushrooms in the cracks
    const x = hash2(i, 93) * FW, y = 6 + hash2(i, 94) * (gh - 14), hue = DROW_NEON[i % 4];
    g3.fillStyle = drowNeon(hue, 70, 0.8); g3.beginPath(); g3.ellipse(x, y, 4, 2, 0, Math.PI, 0); g3.fill();
  }
  drowLayerCache = { H: H, W: width, far: far, mid: mid, near: near, street: street, BW0: BW0, BW1: BW1, BW2: BW2, FW: FW };
  return drowLayerCache;
}

// ---- a structure, painted once into its own canvas ----
function drowStructCanvas(s) {
  if (s._c && s._cH === height) return s._c;
  const gY = drowFloorY(), w = s.w, M = 14;
  const c = document.createElement('canvas');
  c.width = w + M * 2; c.height = Math.ceil(gY);
  const g = c.getContext('2d');
  const cx = c.width / 2, hue = DROW_NEON[Math.floor(hash2(s.seed, 9) * 4)], hue2 = DROW_NEON[Math.floor(hash2(s.seed, 10) * 4)];
  const stone = (x0, x1) => { const sg = g.createLinearGradient(x0, 0, x1, 0); sg.addColorStop(0, '#9a82d6'); sg.addColorStop(0.2, '#6650a6'); sg.addColorStop(0.65, '#3e2d70'); sg.addColorStop(1, '#22163f'); return sg; };
  // part: top..bot on screen, grows 'up' (from the floor) or 'down' (from the roof)
  const part = (top, bot, dir) => {
    const h = bot - top, tip = h * 0.22;
    const bTop = dir === 'up' ? top + tip : top, bBot = dir === 'up' ? bot : bot - tip;
    const glow = (x, y, r, hh, a) => { g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(x, y, 0, x, y, r); gl.addColorStop(0, drowNeon(hh, 65, a)); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; };
    if (s.style === 0) {                               // a spine of bulging vertebrae, ribs curling out like legs
      g.fillStyle = stone(cx - w * 0.3, cx + w * 0.3);
      g.fillRect(cx - w * 0.22, bTop, w * 0.44, bBot - bTop);
      for (let y = bTop + 12, k = 0; y < bBot; y += 26, k++) {
        const ww = w * (0.36 + 0.12 * Math.sin(k * 1.3 + s.seed));
        g.fillStyle = stone(cx - ww, cx + ww);
        g.beginPath(); g.ellipse(cx + Math.sin(k * 0.9) * 3, y, ww, 12, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = drowNeon(k % 2 ? hue : hue2, 65, 0.55); g.fillRect(cx - ww * 0.8, y + 9, ww * 1.6, 1.5);
      }
      g.strokeStyle = '#140c24'; g.lineWidth = 5; g.lineCap = 'round';
      for (let y = bTop + 40; y < bBot - 50; y += 78) {
        [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(cx + sd * w * 0.15, y); g.quadraticCurveTo(cx + sd * w * 0.62, y - 22, cx + sd * w * 0.46, y + 40); g.lineTo(cx + sd * w * 0.5, y + 56); g.stroke(); });
        g.strokeStyle = 'rgba(230,220,255,0.35)'; g.lineWidth = 0.8;   // webs strung between the ribs
        for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(cx - w * 0.46, y + 10 + k * 10); g.quadraticCurveTo(cx, y + 18 + k * 12, cx + w * 0.46, y + 10 + k * 10); g.stroke(); }
        g.strokeStyle = '#140c24'; g.lineWidth = 5;
      }
    } else if (s.style === 1) {                        // a fungus tower: a fluted stalk under glowing, gilled caps
      g.fillStyle = stone(cx - w * 0.36, cx + w * 0.36);
      g.beginPath(); g.moveTo(cx - w * 0.3, bTop); g.quadraticCurveTo(cx - w * 0.42, (bTop + bBot) / 2, cx - w * 0.34, bBot); g.lineTo(cx + w * 0.34, bBot); g.quadraticCurveTo(cx + w * 0.28, (bTop + bBot) / 2, cx + w * 0.3, bTop); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.3)';
      for (let k = 1; k < 4; k++) g.fillRect(cx - w * 0.3 + k * w * 0.15 - 1, bTop, 2, bBot - bTop);
      const step = 84;
      for (let y = dir === 'up' ? bTop + 6 : bBot - 6, k = 0; dir === 'up' ? y < bBot - 30 : y > bTop + 30; y += dir === 'up' ? step : -step, k++) {
        const cw = w * (0.5 - k * 0.03);
        glow(cx, y + (dir === 'up' ? 8 : -8), cw * 1.4, k % 2 ? hue : hue2, 0.45);
        g.fillStyle = '#3a2a5e';
        g.beginPath(); g.ellipse(cx, y, cw, 14, 0, dir === 'up' ? Math.PI : 0, dir === 'up' ? 0 : Math.PI); g.fill();
        g.fillStyle = drowNeon(k % 2 ? hue : hue2, 70, 0.95);
        for (let gi = -4; gi <= 4; gi++) g.fillRect(cx + gi * cw * 0.2 - 0.5, y - (dir === 'up' ? 0 : 3), 1, 3);   // the gills
        g.fillRect(cx - cw, y - 1, cw * 2, 2);
      }
    } else {                                           // a twisted helix of two stones, with a spiral of windows
      const n = Math.max(4, Math.floor((bBot - bTop) / 22)), th = (bBot - bTop) / n;
      for (let k = 0; k < n; k++) {
        const y = bTop + k * th, tw = Math.sin(k * 0.55 + s.seed);
        const ww = w * (0.78 + 0.14 * Math.cos(k * 0.55 + s.seed));
        g.fillStyle = stone(cx - ww / 2 + tw * 4, cx + ww / 2 + tw * 4);
        g.fillRect(cx - ww / 2 + tw * 4, y, ww, th + 1);
        g.fillStyle = k % 2 ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.04)';
        g.beginPath(); g.moveTo(cx - ww / 2 + tw * 4, y); g.lineTo(cx + tw * ww * 0.5, y); g.lineTo(cx + tw * ww * 0.5 + 8, y + th); g.lineTo(cx - ww / 2 + tw * 4, y + th); g.fill();
        const wx = cx + Math.sin(k * 0.9 + s.seed) * ww * 0.32;
        g.fillStyle = drowNeon(k % 3 ? hue : hue2, 68, 0.95);
        g.beginPath(); g.arc(wx, y + th / 2, 2.6, 0, Math.PI * 2); g.fill();
      }
      for (let k = 0; k < 3; k++) {                    // lanterns on chains from little balconies
        const by = bTop + (k + 0.5) * (bBot - bTop) / 3, sd = k % 2 ? 1 : -1, bx = cx + sd * w * 0.4;
        g.fillStyle = '#2a1f44'; g.fillRect(bx - 8, by, 16, 4);
        g.strokeStyle = '#6a5a8a'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by + 4); g.lineTo(bx, by + 16); g.stroke();
        glow(bx, by + 19, 14, hue2, 0.8);
        g.fillStyle = drowNeon(hue2, 78, 1); g.beginPath(); g.arc(bx, by + 19, 3, 0, Math.PI * 2); g.fill();
      }
    }
    // a strange growth on one side: a pod of glowing round windows
    const py = bTop + (bBot - bTop) * (0.25 + hash2(s.seed, 15) * 0.5), psd = hash2(s.seed, 16) < 0.5 ? -1 : 1;
    g.fillStyle = stone(cx + psd * w * 0.1, cx + psd * w * 0.5);
    g.beginPath(); g.ellipse(cx + psd * w * 0.28, py, w * 0.22, 26, psd * 0.3, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 3; k++) { g.fillStyle = drowNeon(hue, 72, 0.95); g.beginPath(); g.arc(cx + psd * w * 0.28 + (k - 1) * 6, py - 8 + k * 8, 2.2, 0, Math.PI * 2); g.fill(); }
    // the crown: curved horns around a glowing orb
    const t0 = dir === 'up' ? top : bot, t1 = dir === 'up' ? top + tip : bot - tip, sgn = dir === 'up' ? -1 : 1;
    g.fillStyle = stone(cx - w * 0.17, cx + w * 0.17);
    [-1, 0, 1].forEach(k => {
      const hx = cx + k * w * 0.11, len = k ? 0.75 : 1;
      g.beginPath(); g.moveTo(hx - w * 0.06, t1); g.quadraticCurveTo(hx + k * w * 0.28, t1 + sgn * (t1 - t0) * 0.6 * len * sgn * sgn, hx + k * w * 0.16, t1 + (t0 - t1) * len); g.lineTo(hx + w * 0.06, t1); g.closePath(); g.fill();
    });
    g.fillRect(cx - w * 0.17, Math.min(t1, t1 - sgn * 4) - 2, w * 0.34, 6);
    glow(cx, t1 + (t0 - t1) * 0.55, 20, hue, 0.9);
    g.fillStyle = drowNeon(hue, 82, 1); g.beginPath(); g.arc(cx, t1 + (t0 - t1) * 0.55, 3.5, 0, Math.PI * 2); g.fill();
    // a neon rim down the lit edge, so it stands out from the city behind
    g.fillStyle = drowNeon(hue, 70, 0.55); g.fillRect(cx - w * 0.44, bTop, 2, bBot - bTop);
  };
  if (s.upTop !== undefined) part(s.upTop, gY, 'up');
  if (s.downBot !== undefined) part(0, s.downBot, 'down');
  s._c = c; s._cH = height;
  return c;
}

// ---- a spider steed: eight legs in a walking gait; rider 'knight', 'queen', 'driver' or none ----
// x, footY: where it stands; sc: size; ph: gait phase; dir: 1 facing right, -1 left
function drawSpiderSteed(x, footY, sc, ph, dir, rider, o) {
  o = o || {};
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(dir * sc, sc);
  const bodyY = -22, bob = Math.sin(ph * 2) * 1.2;
  // legs: four a side, the far side darker
  for (let side = 0; side < 2; side++) {
    ctx.strokeStyle = side ? '#3a2d55' : '#6a56a0';
    ctx.lineWidth = side ? 2.4 : 3;
    for (let i = 0; i < 4; i++) {
      const hipX = 4 - i * 4, hipY = bodyY + 2 + bob;
      const sw = Math.sin(ph + i * 1.6 + side * Math.PI) * 6;
      const footX = hipX + (i - 1.5) * 13 + sw + (side ? 3 : 0);
      const kneeX = hipX + (i - 1.5) * 9 + sw * 0.5, kneeY = bodyY - 14 - Math.max(0, Math.cos(ph + i * 1.6 + side * Math.PI)) * 4;
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kneeX, kneeY); ctx.lineTo(footX, -Math.max(0, -Math.sin(ph + i * 1.6 + side * Math.PI)) * 3); ctx.stroke();
    }
  }
  // abdomen behind, head in front
  ctx.fillStyle = '#2c2042';
  ctx.beginPath(); ctx.ellipse(-16, bodyY - 3 + bob, 17, 12, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(170,130,240,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = 'rgba(150,110,220,0.35)';
  ctx.beginPath(); ctx.ellipse(-20, bodyY - 9 + bob, 8, 3, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = o.markHue !== undefined ? drowNeon(o.markHue, 60, 0.7) : 'rgba(190,120,255,0.55)';   // a mark on its back
  ctx.fillRect(-19, bodyY - 4 + bob, 6, 2); ctx.fillRect(-17, bodyY - 6 + bob, 2, 6);
  ctx.fillStyle = '#362850';
  ctx.beginPath(); ctx.ellipse(6, bodyY + bob, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
  // eyes, a cluster that catches the light
  ctx.fillStyle = o.eyes || '#c9a2ff';
  [[13, -3], [14, 0], [11, -5], [11, 1]].forEach(e => { ctx.beginPath(); ctx.arc(e[0], bodyY + e[1] + bob, 1.3, 0, Math.PI * 2); ctx.fill(); });
  // a saddle cloth
  if (rider) { ctx.fillStyle = rider === 'queen' ? '#5b2a9a' : '#3a2560'; ctx.fillRect(-8, bodyY - 9 + bob, 12, 4); ctx.fillStyle = '#b8a6e0'; ctx.fillRect(-8, bodyY - 6 + bob, 12, 1); }
  ctx.restore();
  if (rider === 'knight' || rider === 'driver') drawDrowFigure(x - dir * 2 * sc, footY + (bodyY - 8 + bob) * sc, sc, dir, { seated: true, lance: rider === 'knight', look: o.look });
  if (rider === 'queen') drawDrowFigure(x - dir * 2 * sc, footY + (bodyY - 8 + bob) * sc, sc, dir, { seated: true, queen: true, angry: o.angry, raise: o.raise });
}

// A drow: dark skin, long white hair, black armor with violet trim; seated on a steed or standing.
// x, y: the seat (or the feet when standing). o: { seated, lance, queen, look, angry, raise }
function drawDrowFigure(x, y, sc, dir, o) {
  const p = sc * 1.25;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const R = (cx, cy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(cx * p, cy * p, w * p, h * p); };
  const armor = o.queen ? '#2a1846' : '#1f1830', trim = o.queen ? '#c0a0ff' : '#8f6ad8';
  const base = o.seated ? 0 : -6;
  if (!o.seated) { R(-1.6, -6, 1.4, 6, '#14101d'); R(0.4, -6, 1.4, 6, '#14101d'); }   // legs when standing
  // hair streaming behind
  const flow = Math.sin(Date.now() / 300 + x) * 0.4;
  R(-4.2, base - 13.5, 2.6, o.queen ? 10 : 7 + flow, DROW_HAIR_D);
  R(-3.2, base - 14, 2.2, o.queen ? 11 : 8, DROW_HAIR);
  // body
  R(-2.2, base - 8, 4.4, 8, armor);
  if (o.queen) { R(-3.4, base - 3, 6.8, 4, '#3a1f66'); R(-3.4, base + 0.6, 6.8, 0.5, trim); }   // her gown over the saddle
  R(-2.2, base - 8, 4.4, 0.7, trim); R(-0.3, base - 7.3, 0.6, 6, trim);
  R(-2.6, base - 8.4, 1.2, 1.4, '#3a2f52'); R(1.4, base - 8.4, 1.2, 1.4, '#3a2f52');   // pauldrons
  // arm: the lance, a raised hand, or resting
  if (o.lance) {
    R(1.6, base - 6.5, 1.2, 3.5, armor);
    ctx.strokeStyle = '#b9b2cc'; ctx.lineWidth = Math.max(1, p * 0.6);
    ctx.beginPath(); ctx.moveTo(2.4 * p, base * p - 3 * p); ctx.lineTo(10 * p, base * p - 18 * p); ctx.stroke();
    ctx.fillStyle = '#7a3fd6';
    ctx.beginPath(); ctx.moveTo(9 * p, base * p - 16 * p); ctx.lineTo(5.5 * p, base * p - 15.2 * p + Math.sin(Date.now() / 200 + x) * p * 0.6); ctx.lineTo(8.2 * p, base * p - 13.6 * p); ctx.fill();
  } else if (o.raise) {
    R(1.6, base - 13, 1.2, 6, armor); R(1.5, base - 14.2, 1.4, 1.4, DROW_SKIN);
  } else {
    R(1.6, base - 7, 1.2, 4.5, armor); R(1.6, base - 2.8, 1.2, 1.1, DROW_SKIN);
  }
  // head: dark skin, a long pointed ear, white hair
  R(-1.6, base - 12.6, 3.6, 4.4, DROW_SKIN);
  R(-1.6, base - 9.2, 3.6, 1, DROW_SKIN_D);
  R(-2.6, base - 11.6, 1.1, 0.8, DROW_SKIN); R(-3.4, base - 12.4, 1, 0.8, DROW_SKIN);   // the ear, swept back
  R(-2, base - 13.6, 4.2, 1.4, DROW_HAIR); R(-2, base - 12.4, 1.2, 3.2, DROW_HAIR);
  const eye = o.angry ? '#ff4a5a' : (o.queen ? '#e3c2ff' : '#c8a8ff');
  R(0.9, base - 11.4, 0.9, 0.7, eye);
  if (o.queen) {                                       // her crown: silver points and a violet stone
    R(-1.8, base - 14.6, 4, 0.8, '#d9d4ea');
    R(-1.6, base - 15.8, 0.6, 1.2, '#d9d4ea'); R(-0.1, base - 16.4, 0.6, 1.8, '#d9d4ea'); R(1.4, base - 15.8, 0.6, 1.2, '#d9d4ea');
    R(0, base - 14.5, 0.5, 0.5, '#b26bff');
  } else {
    R(-1.8, base - 13.9, 4, 0.5, '#6d5a96');            // a dark circlet
  }
  ctx.restore();
  if (o.queen && o.angry) {                            // her eyes flare
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const ex = x + dir * 1.3 * p, ey = y + (base - 11) * p;
    const gl = ctx.createRadialGradient(ex, ey, 0, ex, ey, 6 * p);
    gl.addColorStop(0, 'rgba(255,80,110,0.8)'); gl.addColorStop(1, 'rgba(255,80,110,0)');
    ctx.fillStyle = gl; ctx.fillRect(ex - 6 * p, ey - 6 * p, 12 * p, 12 * p);
    ctx.restore();
  }
}

// a cart of glowing fungus drawn by a spider, a drow at the reins
function drawSpiderCart(x, footY, sc, ph, dir, seed) {
  const cartX = x - dir * 44 * sc;
  ctx.save();
  ctx.translate(cartX, footY);
  ctx.scale(dir * sc, sc);
  ctx.strokeStyle = '#3b2e4e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(12, -16); ctx.lineTo(30, -20); ctx.stroke();   // the shaft
  ctx.fillStyle = '#2a1f38'; ctx.fillRect(-18, -26, 32, 14);
  ctx.fillStyle = '#4a3a66'; ctx.fillRect(-18, -26, 32, 2);
  const hue = DROW_NEON[seed % 4];
  for (let i = 0; i < 4; i++) { ctx.fillStyle = drowNeon(DROW_NEON[(seed + i) % 4], 62, 0.95); ctx.beginPath(); ctx.ellipse(-12 + i * 8, -27, 4, 3, 0, Math.PI, 0); ctx.fill(); }
  [-10, 7].forEach(wx => {                             // wheels
    ctx.save(); ctx.translate(wx, -8); ctx.rotate(-ph * 0.5);
    ctx.strokeStyle = '#4a3a66'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(cartX, footY - 28 * sc, 1, cartX, footY - 28 * sc, 26 * sc);
  gl.addColorStop(0, drowNeon(hue, 60, 0.35)); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl; ctx.fillRect(cartX - 26 * sc, footY - 54 * sc, 52 * sc, 52 * sc);
  ctx.restore();
  drawDrowFigure(cartX + dir * 4 * sc, footY - 26 * sc, sc * 0.9, dir, { seated: true });
  drawSpiderSteed(x, footY, sc * 0.85, ph, dir, null, { markHue: hue });
}

function drawDrowFolk() {
  const D = drow, gY = drowFloorY();
  D.folk.forEach(f => {
    const x = f.wx - D.scroll;
    if (x < -120 || x > width + 120) return;
    if (f.kind === 'cart') drawSpiderCart(x, gY + 3, 1.5, f.ph, f.dir, f.seed);
    else drawSpiderSteed(x, gY + 3, 1.6, f.ph, f.dir, 'knight', { markHue: DROW_NEON[f.seed % 4] });
  });
}

// knights riding their spiders up and down the towers' walls, and watchers on the ledges
function drawDrowClimbers() {
  const D = drow, gY = drowFloorY();
  D.structs.forEach(s => {
    const x = s.wx - D.scroll;
    if (x < -80 || x > width + 80 || s.upTop === undefined) return;
    const r = hash2(s.seed, 21);
    const h = gY - s.upTop, tip = h * 0.22, ledge = s.upTop + tip;
    if (r < 0.5) {                                     // a climber on the wall
      const side = hash2(s.seed, 22) < 0.5 ? -1 : 1;
      const span = Math.max(20, h - tip - 60);
      const u = (Math.sin(D.t * 0.008 + s.seed) + 1) / 2;
      const y = gY - 30 - u * span, up = Math.cos(D.t * 0.008 + s.seed) < 0 ? -1 : 1;
      ctx.save();
      ctx.translate(x + side * (s.w / 2 + 1), y);
      ctx.rotate(side * Math.PI / 2);
      drawSpiderSteed(0, 0, 0.9, D.t * 0.12, -side * up, 'knight', {});
      ctx.restore();
    } else if (r < 0.8) {                              // a watcher on the ledge, looking up at him
      const sx = x + (hash2(s.seed, 23) < 0.5 ? -1 : 1) * s.w * 0.3;
      drawDrowFigure(sx, ledge, 1.0, dragon.x < sx ? -1 : 1, { raise: (D.t + s.seed) % 200 < 60 });
    }
  });
}

// ---- the queen's palace and terrace ----
function drawDrowPalace() {
  const D = drow;
  if (!D.terrace) return;
  const g = drowTerraceGeom(), gY = drowFloorY(), t = D.t;
  const cx = g.x + g.w / 2;
  // the palace behind: a great ribbed dome on crooked legs, twin hooked spires, rows of violet windows
  ctx.save();
  ctx.globalAlpha = 0.92;
  const dw = g.w * 0.9, dh = (gY - g.y) * 0.6 + 120;
  ctx.fillStyle = '#1a1230';
  ctx.beginPath(); ctx.ellipse(cx + g.w * 0.25, g.y - dh * 0.35, dw * 0.55, dh * 0.5, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(cx + g.w * 0.25 - dw * 0.55, g.y - dh * 0.36, dw * 1.1, dh * 0.36);
  ctx.strokeStyle = '#120b22'; ctx.lineWidth = 6;
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(cx + g.w * 0.25 + k * dw * 0.12, g.y - dh * 0.84); ctx.quadraticCurveTo(cx + g.w * 0.25 + k * dw * 0.2, g.y - dh * 0.5, cx + g.w * 0.25 + k * dw * 0.19, g.y); ctx.stroke(); }
  [-1, 1].forEach(sd => {
    const sx = cx + g.w * 0.25 + sd * dw * 0.62;
    ctx.fillStyle = '#1a1230';
    ctx.beginPath(); ctx.moveTo(sx - 12, g.y); ctx.lineTo(sx - 6, g.y - dh * 1.1); ctx.quadraticCurveTo(sx + sd * 26, g.y - dh * 1.25, sx + sd * 10, g.y - dh * 1.32); ctx.quadraticCurveTo(sx + 2, g.y - dh * 1.1, sx + 12, g.y); ctx.fill();
  });
  for (let r = 0; r < 3; r++) for (let k = -3; k <= 3; k++) {
    ctx.fillStyle = drowNeon(265, 65 + Math.sin(t * 0.05 + k + r) * 8, 0.9);
    ctx.fillRect(cx + g.w * 0.25 + k * dw * 0.12 - 2, g.y - dh * (0.12 + r * 0.17), 4, 9);
  }
  ctx.restore();
  // the pillar and deck
  const pg = ctx.createLinearGradient(g.px, 0, g.px + g.pw, 0);
  pg.addColorStop(0, '#4d3b75'); pg.addColorStop(0.25, '#2b2045'); pg.addColorStop(1, '#130d20');
  ctx.fillStyle = pg; ctx.fillRect(g.px, g.y, g.pw, gY - g.y);
  for (let k = 0; k < 6; k++) { ctx.fillStyle = drowNeon(185, 65, 0.6 + Math.sin(t * 0.06 + k) * 0.3); ctx.fillRect(g.px + g.pw / 2 - 1.5, g.y + 30 + k * ((gY - g.y - 50) / 6), 3, 8); }
  const dg = ctx.createLinearGradient(0, g.y, 0, g.y + g.deckH);
  dg.addColorStop(0, '#5a4685'); dg.addColorStop(1, '#1d1530');
  ctx.fillStyle = dg; ctx.fillRect(g.x, g.y, g.w, g.deckH);
  ctx.fillStyle = drowNeon(265, 70, 0.9); ctx.fillRect(g.x, g.y - 1, g.w, 2);
  for (let k = 0; k <= 10; k++) { ctx.fillStyle = '#2a1f44'; ctx.fillRect(g.x + k * (g.w - 6) / 10, g.y + g.deckH, 6, 10); }
  // banners of the queen's house hanging from the deck: a silver web on violet
  [0.12, 0.88].forEach(u => {
    const bx = g.x + g.w * u - 14;
    ctx.fillStyle = '#4a2382'; ctx.fillRect(bx, g.y + g.deckH, 28, 70);
    ctx.beginPath(); ctx.moveTo(bx, g.y + g.deckH + 70); ctx.lineTo(bx + 14, g.y + g.deckH + 82); ctx.lineTo(bx + 28, g.y + g.deckH + 70); ctx.fill();
    ctx.strokeStyle = 'rgba(220,210,255,0.8)'; ctx.lineWidth = 1;
    const wcx = bx + 14, wcy = g.y + g.deckH + 36;
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(wcx, wcy); ctx.lineTo(wcx + Math.cos(a) * 11, wcy + Math.sin(a) * 11); ctx.stroke(); }
    [4, 8, 11].forEach(rr => { ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2; k ? ctx.lineTo(wcx + Math.cos(a) * rr, wcy + Math.sin(a) * rr) : ctx.moveTo(wcx + Math.cos(a) * rr, wcy + Math.sin(a) * rr); } ctx.stroke(); });
  });
  // guards on their spiders at the pillar's foot
  drawSpiderSteed(g.px - 26, gY + 3, 1.2, 0, 1, 'knight', { look: true });
  drawSpiderSteed(g.px + g.pw + 26, gY + 3, 1.2, 0, -1, 'knight', { look: true });
  // LAND HERE while flying in
  if (state === 'PLAYING' && D.terrace.announced) {
    const ax = g.x + g.w * 0.3;
    const ay = g.y - 60 - Math.abs(Math.sin(Date.now() / 220)) * 10;
    ctx.save();
    ctx.fillStyle = '#ffe14d'; ctx.strokeStyle = '#5a3a00'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ax - 12, ay); ctx.lineTo(ax + 12, ay); ctx.lineTo(ax + 12, ay + 10); ctx.lineTo(ax + 20, ay + 10);
    ctx.lineTo(ax, ay + 28); ctx.lineTo(ax - 20, ay + 10); ctx.lineTo(ax - 12, ay + 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.font = 'bold 13px "Proxima Nova", sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 3; ctx.strokeText('LAND HERE', ax, ay - 6); ctx.fillText('LAND HERE', ax, ay - 6);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

// the tunnel he comes out of, receding as the city opens before him
function drawDrowTunnelMouth() {
  const D = drow, x = -D.scroll;
  if (x + 420 < 0) return;
  ctx.fillStyle = '#07050c';
  ctx.beginPath();
  ctx.moveTo(x - 10, 0); ctx.lineTo(x + 260, 0);
  for (let k = 0; k <= 12; k++) { const u = k / 12; ctx.lineTo(x + 260 + u * 160, height * (0.3 * (1 - u)) + Math.sin(k * 2.1) * 10); }
  ctx.lineTo(x + 420, 0); ctx.lineTo(x + 420, -2); ctx.lineTo(x - 10, -2);
  ctx.closePath(); ctx.fill();
  const gY = drowFloorY();
  ctx.beginPath();
  ctx.moveTo(x - 10, height); ctx.lineTo(x + 260, height);
  for (let k = 0; k <= 12; k++) { const u = k / 12; ctx.lineTo(x + 260 + u * 160, gY - (gY * 0.32) * (1 - u) + Math.sin(k * 1.7) * 10); }
  ctx.lineTo(x + 420, height);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 10, 0, 272, height * 0.3);
  ctx.fillRect(x - 10, gY - gY * 0.32, 272, height);
}

function drowDrawThought(text, a) {
  const pSize = 64, pX = 15, pY = 15;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = '#11161d';
  ctx.fillRect(pX, pY, pSize, pSize);
  if (cynPortrait.complete && cynPortrait.naturalWidth) ctx.drawImage(cynPortrait, pX, pY, pSize, pSize);
  ctx.lineWidth = 3; ctx.strokeStyle = '#f1c40f'; ctx.strokeRect(pX, pY, pSize, pSize);
  ctx.font = 'bold 15px "Proxima Nova", sans-serif';
  const lines = cathWrap(text, width * 0.76);
  let longest = 0;
  lines.forEach(l => { longest = Math.max(longest, ctx.measureText(l).width); });
  const bW = longest + 28, bH = lines.length * 20 + 20;
  const bX = Math.min(width - bW - 15, pX), bY = pY + pSize + 14;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bX, bY, bW, bH, 10); else ctx.rect(bX, bY, bW, bH); ctx.fill();
  ctx.fillStyle = '#111111'; ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, bX + bW / 2, bY + 24 + i * 20));
  ctx.restore();
}

function drawDrowScene() {
  const D = drow, S = drowScene;
  if (S && S.lake && (drowStep() || {}).act !== 'land') { drawDrowLakeScenes(); return; }
  const W = width, H = height, gY = drowFloorY();
  const L = drowLayers();
  ctx.save();
  const shake = S && S.banish > 0.3 && S.banish < 0.5 ? 4 : 0;
  if (shake) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  const lay = (img, BW, k) => { const off = (D.scroll * k) % BW; for (let x = -off; x < W; x += BW) ctx.drawImage(img, Math.floor(x), 0); };
  lay(L.far, L.BW0, 0.12);
  lay(L.mid, L.BW1, 0.3);
  ctx.globalAlpha = 0.85; lay(L.near, L.BW2, 0.55); ctx.globalAlpha = 1;
  const off = D.scroll % L.FW;
  for (let x = -off; x < W; x += L.FW) ctx.drawImage(L.street, Math.floor(x), gY);
  // spores
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  D.motes.forEach(m => { ctx.fillStyle = drowNeon(m.hue, 70, Math.min(0.8, m.life / 100)); ctx.fillRect(m.x, m.y, m.s, m.s); });
  ctx.restore();
  drawDrowTunnelMouth();
  drawDrowPalace();
  D.structs.forEach(s => { const x = s.wx - D.scroll; if (x > -120 && x < W + 120) { const c = drowStructCanvas(s); ctx.drawImage(c, Math.round(x - c.width / 2), 0); } });
  drawDrowClimbers();
  drawDrowFolk();
  // the queen on her giant spider
  if (S && S.queen > 0 && !S.lake) {
    const q = drowQueenSpot(), step = drowStep() || {};
    ctx.save(); ctx.globalAlpha = S.queen;
    drawSpiderSteed(q.x + (1 - S.queen) * 90, q.y + 2, 2.0, S.queen < 1 ? S.clock * 0.2 : 0, -1, 'queen', { angry: !!step.angry || step.act === 'banish', raise: step.act === 'banish', markHue: 265 });
    ctx.restore();
  }
  // Cyndraxx (looking back over his shoulder in the opening shot)
  const gone = S && S.gone;
  if (!gone) {
    ctx.save();
    if (S && S.banish > 0.55) ctx.globalAlpha = Math.max(0, 1 - (S.banish - 0.55) / 0.2);
    if (D.look) { ctx.translate(dragon.x * 2, 0); ctx.scale(-1, 1); }
    drawDragon(dragon.x, dragon.y);
    ctx.restore();
  }
  if (S && S.banish > 0) drawDrowBanish(S);
  drawParticles();
  ctx.restore();

  // a soft violet edge
  const vg = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.45, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,2,14,0.45)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

  if (D.title > 0) {
    const a = Math.min(1, D.title / 40, (220 - D.title) / 30);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
    ctx.fillStyle = '#e7d6ff';
    fitFont(DROW_TITLE[0], 28, W - 30);
    ctx.shadowColor = 'rgba(160,100,255,0.8)'; ctx.shadowBlur = 14;
    ctx.fillText(DROW_TITLE[0], W / 2, H * 0.3);
    ctx.shadowBlur = 0;
    ctx.font = 'bold 15px "Proxima Nova", sans-serif'; ctx.fillStyle = '#c9b8e8';
    ctx.fillText(DROW_TITLE[1], W / 2, H * 0.3 + 28);
    ctx.restore();
  }
  if (D.thought && state !== 'DROW') drowDrawThought(D.thought.text, Math.min(1, D.thought.t / 20, (D.thought.dur - D.thought.t) / 20));
  if (S) { const s = drowStep(); if (s && s.say) drawCathDialogue(s, S); }
  if (S && S.banish > 0.75) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (S.banish - 0.75) / 0.25) + ')'; ctx.fillRect(0, 0, W, H); }
  if (D.fadeIn > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.fadeIn / 50 + ')'; ctx.fillRect(0, 0, W, H); }
}

// her spell: a violet sigil under him, a heart cracking and shattering, a column of light carrying him away
function drawDrowBanish(S) {
  const u = S.banish, x = dragon.x, y = dragon.y, t = S.clock;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const R = 50 + u * 30;
  ctx.strokeStyle = 'rgba(190,120,255,' + Math.min(0.9, u * 3) + ')'; ctx.lineWidth = 2;
  ctx.save(); ctx.translate(x, y + dragon.size * 0.6); ctx.scale(1, 0.3); ctx.rotate(t * 0.03);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, R * 0.7, 0, Math.PI * 2); ctx.stroke();
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.7, Math.sin(a) * R * 0.7); ctx.lineTo(Math.cos(a + 2) * R * 0.7, Math.sin(a + 2) * R * 0.7); ctx.stroke(); }
  ctx.restore();
  if (u > 0.45) {
    const k = Math.min(1, (u - 0.45) / 0.15);
    const gr = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
    gr.addColorStop(0, 'rgba(150,80,255,0)'); gr.addColorStop(0.5, 'rgba(200,150,255,' + 0.8 * k + ')'); gr.addColorStop(1, 'rgba(150,80,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - 40, 0, 80, y + dragon.size);
  }
  ctx.restore();
  // the heart above him: whole, cracking, then in pieces
  if (u < 0.6) {
    const hx = x, hy = y - 60, s = 34;
    ctx.save();
    if (u < 0.35) {
      ctx.fillStyle = '#e8304a'; heartPath(hx, hy, s); ctx.fill();
      if (u > 0.2) { ctx.strokeStyle = '#2a0008'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, hy - s * 0.3); ctx.lineTo(hx - 4, hy - s * 0.05); ctx.lineTo(hx + 3, hy + s * 0.1); ctx.lineTo(hx - 2, hy + s * 0.3); ctx.stroke(); }
    } else {
      const sp = (u - 0.35) * 160;
      [-1, 1].forEach(sd => {
        ctx.save(); ctx.translate(hx + sd * sp, hy + sp * sp * 0.02); ctx.rotate(sd * sp * 0.02);
        ctx.beginPath(); ctx.rect(sd < 0 ? -s : 0, -s, s, s * 2); ctx.clip();
        ctx.globalAlpha = Math.max(0, 1 - (u - 0.35) / 0.25);
        ctx.fillStyle = '#e8304a'; heartPath(0, 0, s); ctx.fill();
        ctx.restore();
      });
    }
    ctx.restore();
  }
}

// ---- the ride to the lake, and the lake of tears ----
function drawDrowLakeScenes() {
  const S = drowScene, s = drowStep() || {}, W = width, H = height, t = S.clock;
  if (s.act === 'ride') { drawDrowRide(S); return; }
  const lakeY = H * 0.6;
  const burnU = s.act === 'burn' ? S.burn : (S.burn >= 1 ? 1 : 0);
  ctx.save();
  if (s.act === 'burn' && S.t > 60 && S.t < 200) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  // the cavern chamber
  const bg = ctx.createLinearGradient(0, 0, 0, lakeY);
  bg.addColorStop(0, '#030207'); bg.addColorStop(1, '#120a1f');
  ctx.fillStyle = bg; ctx.fillRect(-10, -10, W + 20, lakeY + 10);
  ctx.fillStyle = '#06040b';
  for (let i = 0; i < 18; i++) {
    const x = hash2(i, 201) * W, w = 14 + hash2(i, 202) * 30, h = 30 + hash2(i, 203) * H * 0.22;
    ctx.beginPath(); ctx.moveTo(x - w / 2, -10); ctx.lineTo(x + w / 2, -10); ctx.lineTo(x + Math.sin(i) * 5, h); ctx.closePath(); ctx.fill();
  }
  // far walls with a little glowing life
  ctx.fillStyle = '#0b0714';
  ctx.beginPath(); ctx.moveTo(0, lakeY);
  for (let k = 0; k <= 20; k++) ctx.lineTo(k / 20 * W, lakeY - 30 - hash2(k, 204) * 60);
  ctx.lineTo(W, lakeY); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) { ctx.fillStyle = drowNeon(DROW_NEON[i % 4], 65, 0.4 + Math.sin(t * 0.05 + i) * 0.2); ctx.fillRect(hash2(i, 205) * W, lakeY - 20 - hash2(i, 206) * 50, 2, 2); }
  ctx.restore();
  // the water: bands of shifting, sickly colors, dimming to a dull red glow once it burns
  const bands = 40, bh = (H - lakeY) / bands;
  for (let b = 0; b < bands; b++) {
    const y = lakeY + b * bh, depth = b / bands;
    const gr = ctx.createLinearGradient(0, 0, W, 0);
    for (let k = 0; k <= 4; k++) {
      const hue = (t * 1.6 + b * 9 + k * 70 + Math.sin(t * 0.02 + b * 0.3) * 40) % 360;
      const l = 22 + 16 * (1 - depth) + Math.sin(t * 0.08 + b + k) * 5;
      const col = burnU > 0.4 ? 'hsla(' + (10 + k * 6) + ',80%,' + (l * 0.7) + '%,1)' : 'hsla(' + hue + ',55%,' + l + '%,1)';
      gr.addColorStop(k / 4, col);
    }
    ctx.fillStyle = gr; ctx.fillRect(0, y, W, bh + 1);
  }
  ctx.fillStyle = 'rgba(5,2,10,0.5)'; ctx.fillRect(0, lakeY, W, H - lakeY);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
  for (let k = 0; k < 8; k++) { const y = lakeY + 8 + k * (H - lakeY) / 9; ctx.beginPath(); for (let x = 0; x <= W; x += 16) { const yy = y + Math.sin(x * 0.04 + t * 0.06 + k) * 2; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
  // the tentacle moving over the surface (thrashing, then sinking, as the fire takes it)
  const sink = s.act === 'burn' ? Math.max(0, (S.t - 140) / 120) : (S.burn >= 1 ? 1 : 0);
  if (sink < 1) drawLakeTentacle(W * (0.62 + Math.sin(t * 0.008) * 0.12), lakeY, t, s.act === 'burn' && S.t > 60 ? 3 : 1, sink);
  // the shore and the queen on her spider
  ctx.fillStyle = '#100a19';
  ctx.beginPath(); ctx.moveTo(0, lakeY - 14); ctx.quadraticCurveTo(W * 0.22, lakeY - 22, W * 0.34, lakeY + 6); ctx.quadraticCurveTo(W * 0.24, lakeY + 30, W * 0.12, lakeY + 46); ctx.lineTo(0, lakeY + 54); ctx.fill();
  drawSpiderSteed(W * 0.14, lakeY - 14, 1.5, 0, 1, 'queen', { markHue: 265 });
  // Cyndraxx: over the shore, then out over the water to burn it
  const k = s.act === 'burn' ? Math.min(1, S.t / 50) : (S.burn >= 1 ? 1 : 0);
  dragon.x = W * (0.3 + k * 0.12); dragon.y = H * (0.36 - k * 0.04) + Math.sin(t * 0.05) * 6;
  // the fire: his breath down to the water, then a column of flame roaring up to the roof
  if (s.act === 'burn' && S.t > 30 && S.t < 230) {
    const fx = W * (0.62 + Math.sin(t * 0.008) * 0.12);
    const mx = dragon.x + 26, my = dragon.y + 4;
    for (let i = 0; i < 10; i++) { const u = i / 10; drawFlame(mx + (fx - mx) * u, my + (lakeY - my) * u + 10, 14 + u * 22, 26 + u * 20, i + t * 0.1, 0.9); }
  }
  if (s.act === 'burn' && S.t > 60) {
    const u = Math.min(1, (S.t - 60) / 40) * Math.max(0, Math.min(1, (300 - S.t) / 70));
    const fx = W * (0.62 + Math.sin(t * 0.008) * 0.12);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(fx, lakeY - H * 0.25, 10, fx, lakeY - H * 0.25, H * 0.6);
    gl.addColorStop(0, 'rgba(255,150,60,' + 0.45 * u + ')'); gl.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    for (let i = 0; i < 7; i++) drawFlame(fx + Math.sin(t * 0.2 + i) * 8, lakeY + 6 - i * (lakeY / 7) * u, 90 * u * (1 - i * 0.08), lakeY / 5 * u + 40, 300 + i, u);
    if (Math.random() < 0.6) particles.push({ x: fx + (Math.random() - 0.5) * 80, y: lakeY, vx: (Math.random() - 0.5) * 2, vy: -2 - Math.random() * 3, size: 3 + Math.random() * 5, life: 40, color: 'rgba(200,200,210,0.5)', isSmoke: true });
  }
  drawDragon(dragon.x, dragon.y);
  drawParticles();
  ctx.restore();
  const vg = ctx.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (s.say) drawCathDialogue(s, S);
  if (s.act === 'lake' && S.t < 45) { ctx.fillStyle = 'rgba(0,0,0,' + (1 - S.t / 45) + ')'; ctx.fillRect(0, 0, W, H); }
}

// one long tentacle rising out of the water in an arch, sliding along the surface
function drawLakeTentacle(bx, y0, t, thrash, sink) {
  const L = 170, Hh = 90 * (1 - sink), steps = 26;
  const pts = [];
  for (let k = 0; k <= steps; k++) {
    const u = k / steps;
    pts.push([bx + (u - 0.5) * L + Math.sin(t * 0.03 * thrash + u * 5) * 10 * thrash, y0 + 6 - Math.sin(u * Math.PI) * Hh + Math.sin(t * 0.05 * thrash + u * 8) * 6 * thrash + sink * 30]);
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, width, y0 + 4); ctx.clip();   // only what is above the water
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'hsla(' + (t * 3 % 360) + ',90%,70%,0.15)'; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  pts.forEach((p, k) => {
    const u = k / steps, r = 12 * Math.sin(u * Math.PI * 0.9 + 0.15) + 2;
    ctx.fillStyle = sink > 0 ? 'hsl(15,25%,' + (40 - sink * 25) + '%)' : 'hsl(' + (290 - u * 30) + ',22%,' + (60 - u * 15) + '%)';
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
    if (k % 2 === 0) { ctx.fillStyle = 'rgba(245,220,235,0.7)'; ctx.beginPath(); ctx.arc(p[0], p[1] + r * 0.6, r * 0.3, 0, Math.PI * 2); ctx.fill(); }
  });
  ctx.restore();
  // rings where it breaks the surface
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1;
  [pts[0], pts[steps]].forEach((p, i) => { for (let r = 0; r < 3; r++) { const rr = ((t * 0.6 + r * 12 + i * 6) % 36) + 6; ctx.beginPath(); ctx.ellipse(p[0], y0 + 4, rr, rr * 0.25, 0, 0, Math.PI * 2); ctx.stroke(); } });
}

// Seluna's spider races out of the city along the cavern road, Cyndraxx flying after her
function drawDrowRide(S) {
  const W = width, H = height, gY = drowFloorY(), L = drowLayers(), u = S.ride, scr = S.t * 7;
  const lay = (img, BW, k) => { const off = (scr * k) % BW; for (let x = -off; x < W; x += BW) ctx.drawImage(img, Math.floor(x), 0); };
  lay(L.far, L.BW0, 0.12);
  ctx.globalAlpha = Math.max(0, 1 - u * 1.6); lay(L.mid, L.BW1, 0.3); ctx.globalAlpha = 1;   // the city falls behind
  ctx.globalAlpha = 0.8; lay(L.near, L.BW2, 0.55); ctx.globalAlpha = 1;
  const off = scr % L.FW;
  for (let x = -off; x < W; x += L.FW) ctx.drawImage(L.street, Math.floor(x), gY);
  ctx.fillStyle = 'rgba(0,0,0,' + Math.min(0.6, u * 0.8) + ')'; ctx.fillRect(0, 0, W, H);
  drawSpiderSteed(W * 0.62, gY + 3, 1.7, S.t * 0.55, 1, 'queen', { markHue: 265 });
  dragon.x = W * 0.3; dragon.y = H * 0.42 + Math.sin(S.t * 0.08) * 12;
  drawDragon(dragon.x, dragon.y);
  if (u > 0.8) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (u - 0.8) / 0.2) + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---- Queen Seluna's portrait (painted 32x32 blocks) ----
let seluPortraitCanvas = null;
function seluPortrait() {
  if (seluPortraitCanvas) return seluPortraitCanvas;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const q = 4;
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x * q, y * q, w * q, h * q); };
  const bg = g.createRadialGradient(64, 54, 6, 64, 64, 100);
  bg.addColorStop(0, '#3d2170'); bg.addColorStop(1, '#090512');
  g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
  [[3, 6, 185], [28, 9, 300], [4, 21, 95], [29, 18, 185], [2, 13, 265]].forEach(s => R(s[0], s[1], 1, 1, drowNeon(s[2], 70, 0.9)));
  const HAIR = '#f3f0ff', HAIR2 = '#d3cde8', HAIR3 = '#aaa2c8', SK = '#4a3a58', SK2 = '#3a2c48', SK3 = '#5c4a6c';
  // long white hair falling behind her to the shoulders
  R(8, 6, 16, 6, HAIR);
  R(6, 9, 5, 21, HAIR2); R(21, 9, 5, 21, HAIR2);
  R(7, 9, 3, 20, HAIR); R(22, 9, 3, 20, HAIR);
  R(8, 12, 1, 16, HAIR3); R(23, 12, 1, 16, HAIR3);
  // a dark gown with a silver collar
  R(4, 26, 24, 6, '#26153f'); R(6, 25, 20, 2, '#26153f');
  R(4, 26, 4, 6, '#1a0e2c'); R(24, 26, 4, 6, '#1a0e2c');
  R(11, 25, 10, 1, '#d9d4ea'); R(12, 26, 8, 1, '#a99fc6'); R(15, 26, 2, 2, '#6fe8ff');
  // neck
  R(14, 21, 4, 5, SK2); R(14, 21, 1, 4, SK);
  // face: an oval of dark skin
  R(11, 8, 10, 1, SK); R(10, 9, 12, 10, SK); R(11, 19, 10, 1, SK); R(12, 20, 8, 1, SK); R(13, 21, 6, 1, SK2);
  R(20, 10, 2, 9, SK2); R(19, 19, 2, 1, SK2);            // shadow on her far side
  R(11, 15, 2, 2, SK3); R(19, 16, 1, 1, SK3);            // cheekbones
  // the hair over her brow, parted, falling past her temples
  R(9, 6, 14, 3, HAIR); R(15, 6, 1, 2, HAIR2);
  R(9, 8, 2, 6, HAIR); R(21, 8, 2, 6, HAIR); R(11, 8, 2, 2, HAIR); R(19, 8, 2, 2, HAIR);
  // long pointed ears sweeping up out of the hair
  R(9, 13, 1, 2, SK); R(8, 12, 1, 2, SK); R(7, 11, 1, 1, SK); R(6, 10, 1, 1, SK3);
  R(22, 13, 1, 2, SK2); R(23, 12, 1, 2, SK2); R(24, 11, 1, 1, SK2); R(25, 10, 1, 1, SK);
  // pale brows, glowing violet eyes
  R(12, 12, 3, 1, '#e6e1f4'); R(17, 12, 3, 1, '#e6e1f4');
  R(12, 13, 3, 1, '#1a1122'); R(17, 13, 3, 1, '#1a1122');
  R(12, 14, 3, 1, '#b67cff'); R(17, 14, 3, 1, '#b67cff');
  R(13, 14, 1, 1, '#2a1640'); R(18, 14, 1, 1, '#2a1640');
  R(12, 14, 1, 1, '#efdcff'); R(17, 14, 1, 1, '#efdcff');
  // nose and dark lips
  R(16, 15, 1, 3, SK2); R(15, 17, 2, 1, SK2);
  R(14, 19, 4, 1, '#6e2f5e'); R(15, 19, 2, 1, '#8a3f74');
  // her crown: silver points and a violet stone
  R(9, 5, 14, 1.5, '#dcd7ee'); R(9, 6, 14, 0.5, '#9d93bf');
  R(9, 3, 1, 2, '#dcd7ee'); R(12, 2, 1, 3, '#dcd7ee'); R(15, 0.5, 2, 4.5, '#dcd7ee'); R(19, 2, 1, 3, '#dcd7ee'); R(22, 3, 1, 2, '#dcd7ee');
  R(15.5, 4.5, 1, 1, '#c07bff');
  seluPortraitCanvas = c;
  return c;
}
