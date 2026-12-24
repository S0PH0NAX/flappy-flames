// render-banquet.js — drawing for the banquet hall (banquet.js): the cached back wall (crimson damask, oak wainscot,
// coffered ceiling, tall leaded windows with velvet drapes, and great millefleur tapestries of a lady, a lion and
// a unicorn), marble pilasters, sconces and banners at their own parallax, chandeliers, the checkered marble floor
// and daises, the galleries on top of the bookcases with their balustrades, the stairs, the furniture she hides
// behind (bookcases, tapestries on frames, urns, a rearing bear, stuffed elk that topple, sideboards, laden tables),
// the nobles (drinking, dancing, feasting, choking, impaled), servants with trays, the great chandelier and its
// rope, Sarai (in her dress or a servant's livery), the window she breaks and the parapet where she waits.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const BQ_NOBLE_COLS = ['#7a1f3d', '#2d4a8a', '#5a2d82', '#1f6b4f', '#a8641c', '#8a1c1c'];

// ---- a millefleur tapestry after the lady and the unicorn: red ground strewn with flowers, a blue island,
// a lady in the middle, a lion on the left and a unicorn on the right holding banners, two trees, small beasts ----
function bqTapestry(g, x, y, w, h, seed, small) {
  const u = w / 170;
  g.fillStyle = '#1e2a55'; g.fillRect(x, y, w, h);
  g.fillStyle = '#c9a64a'; g.fillRect(x + 2, y + 2, w - 4, 2); g.fillRect(x + 2, y + h - 4, w - 4, 2);
  const ix = x + 5 * u + 2, iy = y + 5 * u + 2, iw = w - 10 * u - 4, ih = h - 10 * u - 4;
  g.fillStyle = '#a3222c'; g.fillRect(ix, iy, iw, ih);
  const fl = ['#f2e6c8', '#e8c55a', '#7a9ad8', '#e88a9a', '#3f7a4a', '#3f7a4a'];
  const nF = Math.floor(iw * ih / (small ? 30 : 34));
  for (let k = 0; k < nF; k++) {
    const px = ix + hash2(k, seed * 7 + 1) * iw, py = iy + hash2(k, seed * 7 + 2) * ih;
    g.fillStyle = fl[Math.floor(hash2(k, seed * 7 + 3) * fl.length)];
    const sz = small ? 1 : 1.4;
    g.fillRect(px, py, sz, sz);
    if (!small && hash2(k, seed * 7 + 4) < 0.25) { g.fillRect(px - sz, py, sz, sz); g.fillRect(px + sz, py, sz, sz); g.fillRect(px, py - sz, sz, sz); }
  }
  // the island
  const cx = ix + iw / 2, cy = iy + ih * 0.6;
  g.fillStyle = '#26356e'; g.beginPath(); g.ellipse(cx, cy, iw * 0.44, ih * 0.34, 0, 0, Math.PI * 2); g.fill();
  for (let k = 0; k < nF * 0.25; k++) {
    const a = hash2(k, seed + 31) * 6.283, r = Math.sqrt(hash2(k, seed + 32));
    g.fillStyle = fl[Math.floor(hash2(k, seed + 33) * 4)];
    g.fillRect(cx + Math.cos(a) * r * iw * 0.42, cy + Math.sin(a) * r * ih * 0.32, 1.2, 1.2);
  }
  // two trees rising behind the island
  [-1, 1].forEach(sd => {
    const tx = cx + sd * iw * 0.3, ty = cy - ih * 0.3;
    g.fillStyle = '#4a2e18'; g.fillRect(tx - 2 * u, ty, 4 * u, ih * 0.28);
    g.fillStyle = '#2f5a35'; g.beginPath(); g.arc(tx, ty, 16 * u, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#244a2a'; g.beginPath(); g.arc(tx + 4 * u, ty + 4 * u, 10 * u, 0, Math.PI * 2); g.fill();
    g.fillStyle = sd < 0 ? '#e8902a' : '#f2e6c8';
    for (let k = 0; k < 9; k++) g.fillRect(tx + (hash2(k, seed + sd + 50) - 0.5) * 26 * u, ty + (hash2(k, seed + sd + 51) - 0.5) * 24 * u, 2 * u, 2 * u);
  });
  // a pavilion behind the lady, on some of them
  if (seed % 2 === 0 && !small) {
    g.fillStyle = '#2a3f8a';
    g.beginPath(); g.moveTo(cx - 22 * u, cy + 4 * u); g.lineTo(cx - 18 * u, cy - 40 * u); g.lineTo(cx, cy - 56 * u); g.lineTo(cx + 18 * u, cy - 40 * u); g.lineTo(cx + 22 * u, cy + 4 * u); g.closePath(); g.fill();
    g.fillStyle = '#e8c55a'; for (let k = 0; k < 14; k++) g.fillRect(cx + (hash2(k, seed + 60) - 0.5) * 34 * u, cy - hash2(k, seed + 61) * 48 * u, 1.5 * u, 2 * u);
    g.fillStyle = '#7a1f2a'; g.fillRect(cx - 6 * u, cy - 36 * u, 12 * u, 40 * u);
  }
  // the lady: a gown of blue and gold, a veil
  const lg = seed % 3 === 1 ? '#8a1c2a' : '#3a4f9a';
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(cx - 5 * u, cy - 22 * u); g.lineTo(cx + 5 * u, cy - 22 * u); g.lineTo(cx + 11 * u, cy + 10 * u); g.lineTo(cx - 11 * u, cy + 10 * u); g.closePath(); g.fill();
  g.fillStyle = '#e8c55a'; g.fillRect(cx - 11 * u, cy + 8 * u, 22 * u, 2 * u); g.fillRect(cx - 5 * u, cy - 14 * u, 10 * u, 1.5 * u);
  g.fillStyle = '#f0d0b0'; g.fillRect(cx - 3 * u, cy - 30 * u, 6 * u, 7 * u);
  g.fillStyle = '#c9a64a'; g.fillRect(cx - 4 * u, cy - 33 * u, 8 * u, 3 * u);
  g.fillStyle = 'rgba(240,235,220,0.8)'; g.fillRect(cx - 5 * u, cy - 31 * u, 2 * u, 14 * u);
  g.fillStyle = '#f0d0b0'; g.fillRect(cx + 5 * u, cy - 14 * u, 5 * u, 2 * u);                  // a hand holding out a jewel
  g.fillStyle = '#e8c55a'; g.fillRect(cx + 9 * u, cy - 15 * u, 2 * u, 2 * u);
  // the banners: red, a blue bend with three white crescents
  const banner = (bx, by, flip) => {
    g.fillStyle = '#6a4a2a'; g.fillRect(bx, by, 1.5 * u, 46 * u);
    g.fillStyle = '#b02030'; g.fillRect(bx + (flip ? -20 * u : 1.5 * u), by, 20 * u, 14 * u);
    g.fillStyle = '#2a3f8a'; g.save(); g.beginPath(); g.rect(bx + (flip ? -20 * u : 1.5 * u), by, 20 * u, 14 * u); g.clip();
    g.beginPath(); g.moveTo(bx + (flip ? -20 * u : 1.5 * u), by); g.lineTo(bx + (flip ? -20 * u : 1.5 * u) + 6 * u, by); g.lineTo(bx + (flip ? 0 : 21.5 * u), by + 14 * u); g.lineTo(bx + (flip ? -6 * u : 15.5 * u), by + 14 * u); g.closePath(); g.fill();
    g.restore();
    g.fillStyle = '#f2efe6'; for (let k = 0; k < 3; k++) g.fillRect(bx + (flip ? -16 * u : 5 * u) + k * 5 * u, by + 3 * u + k * 3.4 * u, 2 * u, 2 * u);
  };
  // the lion, golden, on the left
  const lx = cx - iw * 0.3, ly = cy + 2 * u;
  g.fillStyle = '#d9a43a'; g.beginPath(); g.ellipse(lx, ly - 8 * u, 12 * u, 6 * u, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(lx - 10 * u, ly - 6 * u, 3 * u, 9 * u); g.fillRect(lx + 7 * u, ly - 6 * u, 3 * u, 9 * u);
  g.fillStyle = '#a8701c'; g.beginPath(); g.arc(lx + 11 * u, ly - 15 * u, 6.5 * u, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8b84a'; g.beginPath(); g.arc(lx + 12 * u, ly - 15 * u, 3.5 * u, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#a8701c'; g.lineWidth = 1.4 * u; g.beginPath(); g.moveTo(lx - 12 * u, ly - 9 * u); g.quadraticCurveTo(lx - 20 * u, ly - 22 * u, lx - 14 * u, ly - 24 * u); g.stroke();
  banner(lx + 13 * u, ly - 50 * u, false);
  // the unicorn, white, on the right: a long spiral horn
  const ux = cx + iw * 0.3, uy = cy + 2 * u;
  g.fillStyle = '#f2efe6'; g.beginPath(); g.ellipse(ux, uy - 9 * u, 13 * u, 6 * u, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(ux - 11 * u, uy - 6 * u, 2.4 * u, 10 * u); g.fillRect(ux + 8 * u, uy - 6 * u, 2.4 * u, 10 * u); g.fillRect(ux - 6 * u, uy - 6 * u, 2.4 * u, 9 * u);
  g.beginPath(); g.moveTo(ux - 8 * u, uy - 12 * u); g.lineTo(ux - 14 * u, uy - 26 * u); g.lineTo(ux - 9 * u, uy - 28 * u); g.lineTo(ux - 3 * u, uy - 13 * u); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(ux - 14 * u, uy - 28 * u, 5 * u, 3 * u, -0.4, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#e8dcb8'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(ux - 16 * u, uy - 31 * u); g.lineTo(ux - 22 * u, uy - 44 * u); g.stroke();
  g.strokeStyle = '#f2efe6'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(ux + 12 * u, uy - 10 * u); g.quadraticCurveTo(ux + 20 * u, uy - 8 * u, ux + 18 * u, uy); g.stroke();
  banner(ux - 15 * u, uy - 50 * u, true);
  // small beasts in the flowers: rabbits, a fox, a little dog
  for (let k = 0; k < (small ? 2 : 6); k++) {
    const bx = ix + 8 + hash2(k, seed + 70) * (iw - 16), by = hash2(k, seed + 71) < 0.5 ? iy + 6 + hash2(k, seed + 72) * ih * 0.18 : iy + ih * 0.88 + hash2(k, seed + 73) * ih * 0.08;
    g.fillStyle = k % 3 === 2 ? '#c46a2a' : '#f2efe6';
    g.fillRect(bx, by, 5 * u, 3 * u); g.fillRect(bx + 4 * u, by - 2 * u, 2 * u, 2 * u); if (k % 3 !== 2) g.fillRect(bx + 4.5 * u, by - 4.5 * u, 1 * u, 2.5 * u);
  }
  // fringe
  g.fillStyle = '#c9a64a'; for (let fx = x + 2; fx < x + w - 2; fx += 3) g.fillRect(fx, y + h, 1.4, 4 + (fx % 2));
}

// ---- the back wall, cached once per size (0.6 parallax) ----
let bqWallCache = null;
function bqWall() {
  const H = height, fY = dunFloorY();
  if (bqWallCache && bqWallCache.H === H && bqWallCache.fY === fY) return bqWallCache;
  const BW = 1100, c = document.createElement('canvas'); c.width = BW; c.height = H;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#4a0f18'); gr.addColorStop(1, '#2e0a10');
  g.fillStyle = gr; g.fillRect(0, 0, BW, H);
  // damask: rows of faint gold lozenges and fleurs
  g.fillStyle = 'rgba(232,186,96,0.09)';
  for (let r = 0; r * 30 < H; r++) for (let x = (r % 2) * 18; x < BW; x += 36) {
    const y = r * 30;
    g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 5, y); g.lineTo(x, y + 7); g.lineTo(x - 5, y); g.closePath(); g.fill();
    g.fillRect(x - 1, y - 11, 2, 3); g.fillRect(x - 1, y + 8, 2, 3);
  }
  // the coffered ceiling and the gilded cornice
  const ch = Math.round(Math.max(40, H * 0.12));
  g.fillStyle = '#1e120a'; g.fillRect(0, 0, BW, ch);
  for (let x = 0; x < BW; x += 55) {
    g.fillStyle = '#2e1c10'; g.fillRect(x + 5, 4, 45, ch - 12);
    g.fillStyle = '#3a2414'; g.fillRect(x + 9, 8, 37, ch - 20);
    g.fillStyle = '#c9a64a'; g.beginPath(); g.arc(x + 27, ch / 2 - 2, 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e8c55a'; g.fillRect(x + 26, ch / 2 - 3, 2, 2);
  }
  g.fillStyle = '#c9a64a'; g.fillRect(0, ch - 6, BW, 4);
  g.fillStyle = '#8a6a2a'; g.fillRect(0, ch - 2, BW, 3);
  g.fillStyle = '#e8c55a'; for (let x = 0; x < BW; x += 9) g.fillRect(x, ch + 1, 5, 4);         // dentils
  // the oak wainscot
  const wt = fY - 74;
  g.fillStyle = '#2e1a0e'; g.fillRect(0, wt, BW, H - wt);
  for (let x = 0; x < BW; x += 60) {
    g.fillStyle = '#3e2414'; g.fillRect(x + 6, wt + 10, 48, fY - wt - 18);
    g.fillStyle = '#4a2e1a'; g.fillRect(x + 10, wt + 14, 40, fY - wt - 26);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + 10, wt + 14, 40, 2);
  }
  g.fillStyle = '#c9a64a'; g.fillRect(0, wt - 3, BW, 4); g.fillStyle = '#5a3a1e'; g.fillRect(0, wt + 1, BW, 4);
  // tall leaded windows with velvet drapes
  const winTop = ch + 34, winBot = wt - 30;
  [90, 640].forEach((wx, wi) => {
    const ww = 116, wcx = wx + ww / 2;
    g.fillStyle = '#cbb89a';
    g.beginPath(); g.moveTo(wx - 10, winBot + 10); g.lineTo(wx - 10, winTop + 58); g.arc(wcx, winTop + 58, ww / 2 + 10, Math.PI, 0); g.lineTo(wx + ww + 10, winBot + 10); g.closePath(); g.fill();
    const sky = g.createLinearGradient(0, winTop, 0, winBot);
    sky.addColorStop(0, '#0b1634'); sky.addColorStop(1, '#22386a');
    g.fillStyle = sky;
    g.beginPath(); g.moveTo(wx, winBot); g.lineTo(wx, winTop + 58); g.arc(wcx, winTop + 58, ww / 2, Math.PI, 0); g.lineTo(wx + ww, winBot); g.closePath(); g.fill();
    g.save(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.7)'; for (let k = 0; k < 14; k++) g.fillRect(wx + hash2(k, wi + 90) * ww, winTop + hash2(k, wi + 91) * (winBot - winTop) * 0.6, 1.2, 1.2);
    g.fillStyle = 'rgba(220,230,255,0.85)'; g.beginPath(); g.arc(wx + ww * 0.7, winTop + 50, 9, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(20,18,26,0.75)'; g.lineWidth = 1.4;                                // diamond leading
    for (let d = -400; d < 400; d += 16) { g.beginPath(); g.moveTo(wx + d, winTop); g.lineTo(wx + d + 400, winTop + 400); g.stroke(); g.beginPath(); g.moveTo(wx + d + 400, winTop); g.lineTo(wx + d, winTop + 400); g.stroke(); }
    ['#b02030', '#2a5fb0', '#e8b83a', '#2f8a4a'].forEach((col, k) => {                        // stained roundels in the arch
      g.fillStyle = col; g.globalAlpha = 0.75; g.beginPath(); g.arc(wcx + (k - 1.5) * 22, winTop + 40 + Math.abs(k - 1.5) * 8, 7, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    });
    g.restore();
    g.fillStyle = '#9a8a6a'; g.fillRect(wcx - 2, winTop + 20, 4, winBot - winTop - 20); g.fillRect(wx, (winTop + winBot) / 2, ww, 3);
    // the drapes
    [-1, 1].forEach(sd => {
      const dx = sd < 0 ? wx - 30 : wx + ww + 4;
      g.fillStyle = '#6a0e1a'; g.fillRect(dx, winTop - 14, 26, winBot - winTop + 30);
      for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#4a0812' : '#82162a'; g.fillRect(dx + k * 6.5, winTop - 14, 3, winBot - winTop + 30); }
      g.fillStyle = '#e8c55a'; g.fillRect(dx - 2, winTop + (winBot - winTop) * 0.55, 30, 4); g.fillRect(dx + 11, winTop + (winBot - winTop) * 0.55 + 4, 4, 10);
    });
    g.fillStyle = '#c9a64a'; g.fillRect(wx - 36, winTop - 18, ww + 72, 5);
  });
  // the great tapestries
  bqTapestry(g, 300, ch + 26, 200, Math.min(270, wt - ch - 56), 2);
  bqTapestry(g, 850, ch + 26, 180, Math.min(250, wt - ch - 60), 5);
  [300, 850].forEach((tx, k) => { const tw = k ? 180 : 200; g.fillStyle = '#c9a64a'; g.fillRect(tx - 8, ch + 20, tw + 16, 5); g.beginPath(); g.arc(tx - 8, ch + 22, 5, 0, 7); g.arc(tx + tw + 8, ch + 22, 5, 0, 7); g.fill(); });
  bqWallCache = { H: H, fY: fY, img: c, BW: BW };
  return bqWallCache;
}

// ---- marble pilasters, sconces, garlands and banners (0.8 parallax, before the zoom) ----
function bqDrawMid(cam, fY, t) {
  const k = 0.8, gap = 520, W = width;
  const ch = Math.max(40, height * 0.12);
  const first = Math.floor((cam * k - 200) / gap);
  for (let i = first; i < first + W / gap + 3; i++) {
    const x = i * gap - cam * k;
    // a garland swagged to the next pilaster
    ctx.strokeStyle = '#2f5a2a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x + 20, ch + 30); ctx.quadraticCurveTo(x + gap / 2, ch + 90, x + gap - 20, ch + 30); ctx.stroke();
    ctx.strokeStyle = '#c9303a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 20, ch + 30); ctx.quadraticCurveTo(x + gap / 2, ch + 94, x + gap - 20, ch + 30); ctx.stroke();
    // a banner on some bays: crimson with a gold lion, swallow-tailed
    if (hash2(i, 41) < 0.5) {
      const bx = x + gap * 0.5, by = ch + 6, bh = Math.min(170, fY * 0.4);
      ctx.fillStyle = '#7a1424'; ctx.beginPath(); ctx.moveTo(bx - 26, by); ctx.lineTo(bx + 26, by); ctx.lineTo(bx + 26, by + bh); ctx.lineTo(bx, by + bh - 20); ctx.lineTo(bx - 26, by + bh); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8c55a'; ctx.fillRect(bx - 26, by, 52, 4); ctx.fillRect(bx - 24, by + 6, 2, bh - 12); ctx.fillRect(bx + 22, by + 6, 2, bh - 12);
      ctx.fillStyle = '#d9a43a';                                                                    // a rampant lion
      ctx.beginPath(); ctx.ellipse(bx, by + bh * 0.45, 7, 14, 0.3, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(bx + 5, by + bh * 0.45 - 16, 6, 0, 7); ctx.fill();
      ctx.fillRect(bx - 10, by + bh * 0.45 - 10, 12, 3); ctx.fillRect(bx + 4, by + bh * 0.45 - 6, 10, 3); ctx.fillRect(bx - 6, by + bh * 0.45 + 10, 3, 12); ctx.fillRect(bx + 4, by + bh * 0.45 + 8, 3, 13);
    }
    // the pilaster: cream marble with grey veins, a gilded capital and base
    const pw = 40;
    ctx.fillStyle = '#d9cfbd'; ctx.fillRect(x - pw / 2, ch, pw, fY - ch);
    ctx.fillStyle = '#bfb39c'; ctx.fillRect(x - pw / 2, ch, 6, fY - ch); ctx.fillRect(x + pw / 2 - 4, ch, 4, fY - ch);
    ctx.strokeStyle = 'rgba(120,110,100,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - 8, ch + 20); ctx.lineTo(x + 4, ch + 90); ctx.lineTo(x - 4, ch + 170); ctx.lineTo(x + 8, fY - 40); ctx.stroke();
    for (let f = -12; f <= 12; f += 8) { ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x + f - 1, ch + 30, 3, fY - ch - 70); }
    ctx.fillStyle = '#c9a64a'; ctx.fillRect(x - pw / 2 - 6, ch, pw + 12, 14); ctx.fillRect(x - pw / 2 - 4, fY - 22, pw + 8, 22);
    ctx.fillStyle = '#e8c55a'; ctx.fillRect(x - pw / 2 - 6, ch + 3, pw + 12, 2);
    ctx.beginPath(); ctx.arc(x - pw / 2, ch + 14, 5, 0, 7); ctx.arc(x + pw / 2, ch + 14, 5, 0, 7); ctx.fill();
    // a sconce of three candles
    const sy = fY - 150;
    ctx.fillStyle = '#c9a64a'; ctx.fillRect(x - 14, sy, 28, 3); ctx.fillRect(x - 2, sy, 4, 16);
    ctx.fillStyle = '#efe6cf'; [-12, 0, 12].forEach(o => ctx.fillRect(x + o - 1.5, sy - 10, 3, 10));
    const fk = 1 + Math.sin(t * 0.3 + i * 2) * 0.12;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(x, sy - 14, 2, x, sy - 14, 120 * fk);
    gl.addColorStop(0, 'rgba(255,190,100,0.36)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - 130, sy - 140, 260, 260);
    ctx.fillStyle = '#ffd27a'; [-12, 0, 12].forEach(o => { ctx.beginPath(); ctx.ellipse(x + o, sy - 14, 2, 4 * fk, 0, 0, 7); ctx.fill(); });
    ctx.restore();
  }
}

// small chandeliers along the hall (world positions)
function bqDrawHangingLights(cam, fY, t) {
  for (let i = 0; i * 760 < DUN_LEN + 760; i++) {
    const x = 480 + i * 760;
    if (Math.abs(x - BQ_CH_X) < 420 || x - cam < -200 || x - cam > dunViewW() + 200) continue;
    const y = fY - 330;
    ctx.strokeStyle = '#5a4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 400); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = '#c9a64a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y + 12, 34, 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 34, y + 12); ctx.moveTo(x, y); ctx.lineTo(x + 34, y + 12); ctx.stroke();
    const fk = 1 + Math.sin(t * 0.27 + i) * 0.1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(x, y + 4, 4, x, y + 4, 150 * fk);
    gl.addColorStop(0, 'rgba(255,200,120,0.3)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - 160, y - 150, 320, 320);
    for (let k = -2; k <= 2; k++) { ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.ellipse(x + k * 15, y + 2 - Math.abs(k), 2, 4 * fk, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
}

// ---- the floor: checkered marble, a crimson runner, the daises ----
function bqDrawFloor(cam, fY) {
  const H = height;
  DUN_COLS.forEach(c => {
    const x0 = Math.max(c[0], cam - 20), x1 = Math.min(c[0] + c[1], cam + dunViewW() + 20);
    if (x1 <= x0) return;
    const top = fY - c[2];
    ctx.fillStyle = '#1e1814'; ctx.fillRect(x0, top, x1 - x0, H - top);
    const ts = 22;
    for (let r = 0; top + r * ts < H; r++) {
      const y = top + r * ts;
      for (let x = Math.floor(x0 / ts) * ts; x < x1; x += ts) {
        if (((x / ts) + r) % 2) continue;
        ctx.fillStyle = r === 0 ? '#e8dfcf' : 'rgba(232,223,207,' + Math.max(0.15, 0.85 - r * 0.18) + ')';
        ctx.fillRect(Math.max(x0, x), y, Math.min(x + ts, x1) - Math.max(x0, x), ts);
      }
    }
    if (c[2] > 0) {                                    // a dais: gilded edge and a step face
      ctx.fillStyle = '#c9a64a'; ctx.fillRect(c[0], top, c[1], 4);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(c[0], top, 4, H - top); ctx.fillRect(c[0] + c[1] - 4, top, 4, H - top);
      ctx.fillStyle = '#7a1424'; ctx.fillRect(x0, top - 3, x1 - x0, 3);
    } else {                                           // the crimson runner along the floor
      ctx.fillStyle = '#7a1424'; ctx.fillRect(x0, top - 2, x1 - x0, 6);
      ctx.fillStyle = '#c9a64a'; ctx.fillRect(x0, top - 2, x1 - x0, 1); ctx.fillRect(x0, top + 3, x1 - x0, 1);
    }
  });
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(cam - 20, fY + 26, dunViewW() + 40, height);
}

// ---- the galleries: a wall of books beneath each (cached), the walkway, and the balustrade in front of her ----
let bqGalCache = {};
function bqGalleryImg(i) {
  const L = dunLedge(i), fY = dunFloorY(), key = i + '|' + height;
  if (bqGalCache[key]) return bqGalCache[key];
  const w = L.w, h = fY - L.y, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#2a170c'; g.fillRect(0, 0, w, h);
  const cols = ['#7a1f2a', '#1f3f6a', '#2f5a35', '#6a4a1a', '#4a2a5a', '#8a6a2a', '#20304a', '#5a1a1a'];
  for (let sx = 0; sx < w; sx += 70) {
    g.fillStyle = '#3e2414'; g.fillRect(sx, 0, 5, h);
    for (let sy = 18; sy < h - 8; sy += 28) {
      g.fillStyle = '#4a2e1a'; g.fillRect(sx, sy + 22, 70, 4);
      for (let bx = sx + 6; bx < sx + 66;) {
        const bw = 3 + Math.floor(hash2(bx, sy + i * 31) * 5), bh = 14 + Math.floor(hash2(bx + 1, sy + i * 31) * 8);
        if (bx + bw > sx + 66) break;
        g.fillStyle = cols[Math.floor(hash2(bx + 2, sy + i) * cols.length)];
        g.fillRect(bx, sy + 22 - bh, bw, bh);
        g.fillStyle = 'rgba(232,197,90,0.6)'; g.fillRect(bx, sy + 22 - bh + 3, bw, 1); g.fillRect(bx, sy + 18, bw, 1);
        bx += bw + (hash2(bx, sy + 5) < 0.08 ? 4 : 0.6);
      }
    }
  }
  g.fillStyle = '#5a3820'; g.fillRect(0, 0, w, 10);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 10, w, 6);
  // a library ladder
  const lx = w * 0.62;
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(lx, 6); g.lineTo(lx + 24, h); g.moveTo(lx + 16, 6); g.lineTo(lx + 40, h); g.stroke();
  g.lineWidth = 2; for (let k = 1; k < 9; k++) { const yy = k * h / 9; g.beginPath(); g.moveTo(lx + yy * 24 / h, yy); g.lineTo(lx + 16 + yy * 24 / h, yy); g.stroke(); }
  bqGalCache[key] = c;
  return c;
}
function bqDrawGalleryBack(cam) {
  DUN_LEDGES.forEach((l, i) => {
    const L = dunLedge(i);
    if (L.x + L.w < cam - 40 || L.x > cam + dunViewW() + 40) return;
    ctx.drawImage(bqGalleryImg(i), L.x, L.y);
    ctx.fillStyle = '#3e2414'; ctx.fillRect(L.x - 4, L.y, L.w + 8, 12);                           // the walkway
    ctx.fillStyle = '#c9a64a'; ctx.fillRect(L.x - 4, L.y, L.w + 8, 2); ctx.fillRect(L.x - 4, L.y + 10, L.w + 8, 2);
  });
}
function bqDrawGalleryFront(cam) {
  DUN_LEDGES.forEach((l, i) => {
    const L = dunLedge(i), top = L.y - BQ_RAIL_H;
    if (L.x + L.w < cam - 40 || L.x > cam + dunViewW() + 40) return;
    ctx.fillStyle = '#4a2e1a';
    for (let x = L.x + 6; x < L.x + L.w - 4; x += 11) {                                          // turned balusters
      ctx.fillRect(x - 1.5, top + 6, 3, BQ_RAIL_H - 8);
      ctx.beginPath(); ctx.ellipse(x, top + BQ_RAIL_H * 0.55, 3.2, 6, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#3a2214'; ctx.fillRect(L.x - 4, top, L.w + 8, 7); ctx.fillRect(L.x - 4, L.y - 4, L.w + 8, 4);
    ctx.fillStyle = '#c9a64a'; ctx.fillRect(L.x - 4, top, L.w + 8, 2);
    [L.x - 2, L.x + L.w + 2].forEach(px => {                                                     // newel posts with gilt finials
      ctx.fillStyle = '#3a2214'; ctx.fillRect(px - 4, top - 6, 8, BQ_RAIL_H + 6);
      ctx.fillStyle = '#e8c55a'; ctx.beginPath(); ctx.arc(px, top - 9, 4, 0, 7); ctx.fill();
    });
  });
}

// ---- the stairs: oak treads on a stringer behind her, the banister in front ----
function bqDrawStairs(fY, front) {
  DUN_STAIRS.forEach((st, k) => {
    const x0 = st[0], x1 = st[1], y0 = fY - st[2], y1 = fY - st[3];
    if (!front) {
      ctx.fillStyle = '#2e1a0e';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, fY); ctx.lineTo(x0, fY); ctx.closePath(); ctx.fill();
      const n = Math.round((x1 - x0) / 14);
      for (let i = 0; i < n; i++) {
        const xa = x0 + (x1 - x0) * i / n, ya = y0 + (y1 - y0) * i / n, xb = x0 + (x1 - x0) * (i + 1) / n;
        const yt = Math.min(ya, y0 + (y1 - y0) * (i + 1) / n);
        ctx.fillStyle = '#5a3820'; ctx.fillRect(xa, yt, xb - xa + 1, 4);
        ctx.fillStyle = '#7a1424'; ctx.fillRect(xa + 2, yt - 1, xb - xa - 3, 2);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.moveTo(x0, y0 + 8); ctx.lineTo(x1, y1 + 8); ctx.lineTo(x1, fY); ctx.lineTo(x0, fY); ctx.closePath(); ctx.fill();
    } else {
      const off = 40;
      ctx.strokeStyle = '#4a2e1a'; ctx.lineWidth = 2;
      for (let x = x0 + 8; x < x1; x += 14) { const y = y0 + (y1 - y0) * (x - x0) / (x1 - x0); ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x, y - off); ctx.stroke(); }
      ctx.strokeStyle = '#3a2214'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x0, y0 - off); ctx.lineTo(x1, y1 - off); ctx.stroke();
      ctx.strokeStyle = '#c9a64a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x0, y0 - off - 2); ctx.lineTo(x1, y1 - off - 2); ctx.stroke();
      const nx = st[2] === 0 ? x0 : x1, ny = fY;
      ctx.fillStyle = '#3a2214'; ctx.fillRect(nx - 5, ny - off - 8, 10, off + 8);
      ctx.fillStyle = '#e8c55a'; ctx.beginPath(); ctx.arc(nx, ny - off - 11, 5, 0, 7); ctx.fill();
    }
  });
}

// ---- the window at the far end and the end wall ----
function bqDrawWindow(D, fY, t) {
  const wx = DUN_EXIT + 50, ww = 96, top = fY - 236, sill = fY - 36;
  ctx.fillStyle = '#cbb89a';
  ctx.beginPath(); ctx.moveTo(wx - ww / 2 - 12, sill + 8); ctx.lineTo(wx - ww / 2 - 12, top + 48); ctx.arc(wx, top + 48, ww / 2 + 12, Math.PI, 0); ctx.lineTo(wx + ww / 2 + 12, sill + 8); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.moveTo(wx - ww / 2, sill); ctx.lineTo(wx - ww / 2, top + 48); ctx.arc(wx, top + 48, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww / 2, sill); ctx.closePath(); ctx.clip();
  const sky = ctx.createLinearGradient(0, top, 0, sill);
  sky.addColorStop(0, '#0b1634'); sky.addColorStop(1, '#2a3f70');
  ctx.fillStyle = sky; ctx.fillRect(wx - ww, top, ww * 2, sill - top);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 10; k++) ctx.fillRect(wx - ww / 2 + hash2(k, 400) * ww, top + hash2(k, 401) * 120, 1.3, 1.3);
  ctx.fillStyle = '#16141c'; ctx.fillRect(wx - ww / 2, sill - 40, ww, 40);                        // the parapet beyond
  for (let m = 0; m < 4; m++) ctx.fillRect(wx - ww / 2 + m * 28, sill - 54, 16, 16);
  if (!D.winBroken) {
    ctx.fillStyle = 'rgba(160,190,240,0.22)'; ctx.fillRect(wx - ww, top, ww * 2, sill - top);
    ctx.strokeStyle = 'rgba(30,28,36,0.85)'; ctx.lineWidth = 1.5;
    for (let d = -300; d < 300; d += 16) { ctx.beginPath(); ctx.moveTo(wx - ww / 2 + d, top); ctx.lineTo(wx - ww / 2 + d + 300, top + 300); ctx.stroke(); ctx.beginPath(); ctx.moveTo(wx - ww / 2 + d + 300, top); ctx.lineTo(wx - ww / 2 + d, top + 300); ctx.stroke(); }
    ctx.fillStyle = '#9a8a6a'; ctx.fillRect(wx - 2, top + 10, 4, sill - top); ctx.fillRect(wx - ww / 2, top + 110, ww, 3);
  } else {                                             // jagged glass left in the frame
    ctx.fillStyle = 'rgba(170,200,245,0.4)';
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * Math.PI * 2, ex = wx + Math.cos(a) * ww * 0.55, ey = (top + sill) / 2 + Math.sin(a) * (sill - top) * 0.55;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + (wx - ex) * (0.18 + hash2(k, 402) * 0.25), ey + ((top + sill) / 2 - ey) * (0.18 + hash2(k, 403) * 0.25)); ctx.lineTo(ex + Math.cos(a + 1.6) * 30, ey + Math.sin(a + 1.6) * 30); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  ctx.fillStyle = '#cbb89a'; ctx.fillRect(wx - ww / 2 - 16, sill, ww + 32, 8);
  // the end wall of the hall
  const ex = wx + ww / 2 + 30;
  ctx.fillStyle = '#3a2a22'; ctx.fillRect(ex, fY - 700, 600, 760);
  ctx.fillStyle = '#4a362a'; for (let y = fY - 700; y < fY; y += 26) ctx.fillRect(ex + ((y / 26) % 2 ? 0 : 20), y, 600, 2);
  ctx.fillStyle = '#c9a64a'; ctx.fillRect(ex, fY - 700, 5, 700);
}

// ---- the furniture, painted once each ----
let bqSprites = {};
function bqSprite(key, w, h, draw) {
  if (bqSprites[key]) return bqSprites[key];
  const pad = 40, c = document.createElement('canvas'); c.width = Math.ceil(w + pad * 2); c.height = Math.ceil(h + pad * 2);
  const g = c.getContext('2d');
  g.translate(pad + w / 2, pad + h);                   // origin: the middle of its base
  draw(g);
  bqSprites[key] = { c: c, ox: pad + w / 2, oy: pad + h };
  return bqSprites[key];
}
function bqBlit(sp, x, y) { ctx.drawImage(sp.c, Math.round(x - sp.ox), Math.round(y - sp.oy)); }

function bqBookcaseSprite() {
  return bqSprite('bookcase', 70, 130, g => {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R(-35, -112, 70, 112, '#2a170c'); R(-35, -112, 6, 112, '#3e2414'); R(29, -112, 6, 112, '#3e2414');
    R(-39, -122, 78, 10, '#4a2e1a'); R(-39, -122, 78, 2, '#c9a64a'); R(-37, -6, 74, 6, '#3e2414');
    const cols = ['#7a1f2a', '#1f3f6a', '#2f5a35', '#6a4a1a', '#4a2a5a', '#8a6a2a', '#20304a'];
    for (let s = 0; s < 4; s++) {
      const sy = -112 + 8 + s * 26;
      R(-29, sy + 20, 58, 3, '#4a2e1a');
      if (s === 1) {                                    // a globe on one shelf
        g.fillStyle = '#2a5a8a'; g.beginPath(); g.arc(14, sy + 11, 8, 0, 7); g.fill();
        g.fillStyle = '#4a8a4a'; g.fillRect(10, sy + 7, 6, 4); g.fillRect(15, sy + 13, 4, 3);
        R(13, sy + 19, 2, 2, '#c9a64a');
      }
      for (let bx = -27; bx < (s === 1 ? 2 : 26);) {
        const bw = 3 + Math.floor(hash2(bx, s + 11) * 4), bh = 12 + Math.floor(hash2(bx + 1, s + 11) * 8);
        R(bx, sy + 20 - bh, bw, bh, cols[Math.floor(hash2(bx + 2, s + 3) * cols.length)]);
        R(bx, sy + 23 - bh, bw, 1, 'rgba(232,197,90,0.6)');
        bx += bw + 0.6;
      }
    }
    g.fillStyle = '#e8dccb'; g.beginPath(); g.arc(-18, -128, 5, 0, 7); g.fill();               // a skull on top
    R(-21, -127, 2, 2, '#2a170c'); R(-16, -127, 2, 2, '#2a170c');
    R(16, -134, 3, 12, '#efe6cf'); R(12, -123, 11, 2, '#c9a64a');
  });
}
function bqTapestrySprite() {
  return bqSprite('tapestry', 64, 124, g => {
    g.fillStyle = '#3a2214'; g.fillRect(-36, -122, 4, 122); g.fillRect(32, -122, 4, 122);
    g.fillRect(-42, -2, 16, 3); g.fillRect(26, -2, 16, 3);
    g.fillStyle = '#c9a64a'; g.fillRect(-38, -120, 76, 4);
    g.beginPath(); g.arc(-38, -118, 4, 0, 7); g.arc(38, -118, 4, 0, 7); g.fill();
    bqTapestry(g, -30, -116, 60, 104, 9, true);
  });
}
function bqUrnSprite() {
  return bqSprite('urn', 44, 100, g => {
    g.fillStyle = '#3a2214'; g.fillRect(-16, -12, 32, 12); g.fillStyle = '#c9a64a'; g.fillRect(-16, -12, 32, 2);
    g.fillStyle = '#e8e4da'; g.beginPath(); g.moveTo(-10, -12); g.quadraticCurveTo(-26, -36, -14, -56); g.lineTo(14, -56); g.quadraticCurveTo(26, -36, 10, -12); g.closePath(); g.fill();
    g.strokeStyle = '#2a4a9a'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-18, -30); g.quadraticCurveTo(0, -40, 18, -30); g.stroke();
    g.beginPath(); g.arc(-6, -24, 3, 0, 7); g.arc(7, -40, 3, 0, 7); g.stroke();
    g.fillStyle = '#2a4a9a'; g.fillRect(-15, -58, 30, 4);
    g.strokeStyle = '#c9a64a'; g.lineWidth = 2; g.beginPath(); g.arc(-20, -44, 4, 0, 7); g.arc(20, -44, 4, 0, 7); g.stroke();
    g.strokeStyle = '#2f6a35'; g.lineWidth = 3;                                                  // a palm in it
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.38; g.beginPath(); g.moveTo(0, -58); g.quadraticCurveTo(Math.cos(a) * 20, -58 + Math.sin(a) * 30, Math.cos(a) * 32, -58 + Math.sin(a) * 26 + 14); g.stroke(); }
  });
}
function bqBearSprite() {
  return bqSprite('bear', 62, 132, g => {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R(-34, -12, 68, 12, '#3a2214'); R(-34, -12, 68, 2, '#c9a64a');
    g.fillStyle = '#5a3a22';
    R(-18, -40, 12, 28, '#5a3a22'); R(6, -40, 12, 28, '#4a2e1a');                                // legs
    R(-22, -14, 16, 4, '#4a2e1a'); R(4, -14, 16, 4, '#4a2e1a');
    g.beginPath(); g.ellipse(0, -66, 22, 34, 0, 0, 7); g.fill();                                  // body
    g.fillStyle = '#7a5232'; g.beginPath(); g.ellipse(4, -62, 12, 24, 0, 0, 7); g.fill();
    g.strokeStyle = '#5a3a22'; g.lineWidth = 10; g.lineCap = 'round';                             // arms raised
    g.beginPath(); g.moveTo(-14, -86); g.lineTo(-28, -112); g.moveTo(14, -86); g.lineTo(30, -110); g.stroke();
    g.lineCap = 'butt';
    g.fillStyle = '#efe6cf'; [-31, -27, -23].forEach(cx => R(cx, -122, 2, 7)); [27, 31, 35].forEach(cx => R(cx, -120, 2, 7));
    g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(4, -104, 14, 0, 7); g.fill();                   // head
    g.beginPath(); g.arc(-6, -116, 5, 0, 7); g.arc(12, -117, 5, 0, 7); g.fill();
    R(8, -102, 16, 9, '#4a2e1a');                                                                  // snout, open jaws
    R(10, -94, 14, 4, '#8a1c1c'); R(11, -95, 2, 3, '#f2efe6'); R(20, -95, 2, 3, '#f2efe6');
    R(22, -103, 3, 3, '#1a0f0a'); R(6, -108, 3, 3, '#f1c40f'); R(7, -108, 1, 1, '#fff');
  });
}
function bqSideboardSprite() {
  return bqSprite('sideboard', 84, 86, g => {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R(-42, -58, 84, 50, '#3e2414'); R(-44, -60, 88, 5, '#5a3820'); R(-44, -60, 88, 1.5, '#c9a64a');
    R(-38, -50, 36, 36, '#4a2e1a'); R(2, -50, 36, 36, '#4a2e1a');
    R(-34, -46, 28, 28, '#3a2214'); R(6, -46, 28, 28, '#3a2214');
    R(-6, -34, 3, 6, '#e8c55a'); R(3, -34, 3, 6, '#e8c55a');
    R(-40, -8, 6, 8, '#2a170c'); R(34, -8, 6, 8, '#2a170c');
    g.fillStyle = '#c8ccd4'; g.beginPath(); g.ellipse(-22, -62, 16, 3.5, 0, 0, 7); g.fill();        // a silver platter with a pheasant
    g.fillStyle = '#8a5a2a'; g.beginPath(); g.ellipse(-22, -67, 10, 6, 0, 0, 7); g.fill();
    R(-14, -76, 3, 10, '#3a5a8a'); R(-13, -80, 2, 5, '#8a1c1c');
    g.fillStyle = '#e8c55a'; R(10, -78, 6, 16, '#a8701c'); R(9, -80, 8, 3, '#c9a64a');            // a jug and a candlestick
    R(28, -84, 3, 22, '#efe6cf'); R(24, -63, 11, 2, '#c9a64a');
  });
}
// the elk, without its plinth (it topples off it): a great deer with palmate antlers, facing right
function bqElkSprite() {
  return bqSprite('elk', 96, 150, g => {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const by = -14;                                     // it stands on the plinth's top
    R(-26, by - 36, 6, 36, '#4a2e1a'); R(-14, by - 34, 6, 34, '#3e2414'); R(16, by - 36, 6, 36, '#4a2e1a'); R(26, by - 34, 6, 34, '#3e2414');
    R(-27, by - 3, 8, 3, '#1a0f0a'); R(15, by - 3, 8, 3, '#1a0f0a');
    g.fillStyle = '#7a5232'; g.beginPath(); g.ellipse(0, by - 50, 36, 17, 0, 0, 7); g.fill();
    g.fillStyle = '#9a7048'; g.beginPath(); g.ellipse(-2, by - 56, 26, 7, 0, 0, 7); g.fill();
    g.fillStyle = '#6a4428';                            // neck and mane
    g.beginPath(); g.moveTo(18, by - 60); g.lineTo(34, by - 92); g.lineTo(46, by - 86); g.lineTo(36, by - 46); g.closePath(); g.fill();
    g.fillStyle = '#4a2e1a'; g.beginPath(); g.moveTo(26, by - 50); g.lineTo(34, by - 40); g.lineTo(40, by - 56); g.closePath(); g.fill();
    g.fillStyle = '#7a5232'; g.beginPath(); g.ellipse(46, by - 92, 12, 7, 0.4, 0, 7); g.fill();  // head
    R(50, by - 90, 12, 6, '#6a4428'); R(60, by - 89, 3, 3, '#1a0f0a');
    R(44, by - 96, 3, 3, '#1a0f0a'); R(45, by - 96, 1, 1, '#fff');
    g.fillStyle = '#d8c8a0';                            // the antlers: two broad palms with tines
    [[-1, 0.9], [1, 1]].forEach(([sd, sc]) => {
      g.save(); g.translate(42, by - 99); g.scale(sc, sc);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * 20 - 12, -16, sd * 34 - 18, -22);
      g.lineTo(sd * 30 - 14, -40); g.lineTo(sd * 22 - 14, -30); g.lineTo(sd * 14 - 10, -44); g.lineTo(sd * 8 - 8, -32);
      g.lineTo(-2, -42); g.lineTo(2, -18); g.closePath(); g.fill();
      g.strokeStyle = '#d8c8a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(4, -6); g.lineTo(18, -20); g.lineTo(26, -14); g.stroke();
      g.restore();
    });
    g.fillStyle = 'rgba(120,96,60,0.5)'; g.fillRect(28, by - 132, 30, 2);
  });
}
// a laden table: carved legs, a white cloth with a gold hem, plates, goblets, candelabra, a roast
function bqTableSprite(c) {
  const w = c.w, key = 'table' + w + (c.group || '');
  return bqSprite(key, w, 80, g => {
    const R = (x, y, ww, h, col) => { g.fillStyle = col; g.fillRect(x, y, ww, h); };
    const hw = w / 2;
    for (let lx = -hw + 10; lx <= hw - 10; lx += Math.max(60, (w - 20) / Math.max(1, Math.round((w - 20) / 90)))) R(lx - 3, -24, 6, 24, '#3a2214');
    R(-hw, -40, w, 6, '#4a2e1a');
    R(-hw, -38, w, 20, '#efe9de');                                                                 // the cloth
    for (let x = -hw; x < hw; x += 16) { g.fillStyle = '#efe9de'; g.beginPath(); g.arc(x + 8, -18, 8, 0, Math.PI); g.fill(); }
    R(-hw, -21, w, 2, '#c9a64a');
    g.fillStyle = 'rgba(0,0,0,0.06)'; for (let x = -hw + 8; x < hw; x += 16) g.fillRect(x, -38, 2, 20);
    for (let x = -hw + 18; x < hw - 10; x += 34) {                                                  // plates and goblets
      g.fillStyle = '#c9a64a'; g.beginPath(); g.ellipse(x, -41, 8, 2, 0, 0, 7); g.fill();
      R(x + 10, -48, 4, 6, '#e8c55a'); R(x + 11, -42, 2, 2, '#c9a64a'); R(x + 10.5, -47, 3, 2, '#8a1c2a');
    }
    if (c.group) {                                                                                  // a roast boar on a platter
      g.fillStyle = '#c8ccd4'; g.beginPath(); g.ellipse(0, -42, 26, 4, 0, 0, 7); g.fill();
      g.fillStyle = '#8a4a1e'; g.beginPath(); g.ellipse(0, -50, 20, 10, 0, 0, 7); g.fill();
      g.fillStyle = '#6a3414'; g.beginPath(); g.ellipse(18, -52, 7, 6, 0, 0, 7); g.fill();
      R(23, -53, 4, 4, '#c0392b');
      g.fillStyle = '#e8902a'; g.beginPath(); g.arc(-34, -45, 4, 0, 7); g.arc(-28, -46, 4, 0, 7); g.fill();
    } else {
      g.fillStyle = '#a8701c'; g.beginPath(); g.ellipse(0, -44, 12, 4, 0, 0, 7); g.fill();          // a bowl of fruit
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(-5, -48, 4, 0, 7); g.fill(); g.fillStyle = '#6a2a7a'; g.beginPath(); g.arc(3, -49, 4, 0, 7); g.fill();
    }
    bqCandelabraXs(c).forEach(cx => {
      R(cx - 1.5, -60, 3, 20, '#c9a64a'); R(cx - 10, -60, 20, 2, '#c9a64a'); R(cx - 5, -42, 10, 2, '#c9a64a');
      [-9, 0, 9].forEach(o => R(cx + o - 1.5, -70, 3, 10, '#efe6cf'));
    });
  });
}
function bqCandelabraXs(c) { const hw = c.w / 2, out = []; for (let x = -hw + 40; x < hw - 30; x += 110) out.push(x + (c.group ? 30 : 10)); return out; }

function bqDrawCover(c, t, D) {
  const x = c.x, y = c.y;
  if (c.kind === 'bookcase') bqBlit(bqBookcaseSprite(), x, y);
  else if (c.kind === 'tapestry') bqBlit(bqTapestrySprite(), x, y);
  else if (c.kind === 'urn') bqBlit(bqUrnSprite(), x, y);
  else if (c.kind === 'bear') bqBlit(bqBearSprite(), x, y);
  else if (c.kind === 'sideboard') bqBlit(bqSideboardSprite(), x, y);
  else if (c.kind === 'elk') {
    ctx.fillStyle = '#3a2214'; ctx.fillRect(x - 45, y - 14, 90, 14); ctx.fillStyle = '#c9a64a'; ctx.fillRect(x - 45, y - 14, 90, 2); ctx.fillRect(x - 45, y - 4, 90, 1);
    const sp = bqElkSprite();
    if (c.fall > 0) {                                  // toppling off the plinth onto its antlers
      ctx.save();
      ctx.translate(x + 38, y - 14);
      ctx.rotate(c.fall * Math.PI / 2 * 0.92);
      ctx.drawImage(sp.c, Math.round(-38 - sp.ox), Math.round(14 - sp.oy));
      ctx.restore();
    } else bqBlit(sp, x, y);
  } else if (c.kind === 'table') {
    bqBlit(bqTableSprite(c), x, y);
    if (c.poisoned) {                                  // spilled cups
      ctx.fillStyle = 'rgba(70,200,90,0.45)';
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x - c.w / 2 + 30 + k * c.w / 5, y - 40, 7, 1.6, 0, 0, 7); ctx.fill(); }
    }
    if (c.broken) {                                    // split under the chandelier, the cloth scorched
      ctx.fillStyle = 'rgba(20,10,6,0.55)'; ctx.fillRect(x - c.w / 2, y - 40, c.w, 24);
      ctx.fillStyle = '#1e1814'; ctx.beginPath(); ctx.moveTo(x - 30, y - 42); ctx.lineTo(x, y - 14); ctx.lineTo(x + 34, y - 42); ctx.closePath(); ctx.fill();
    } else {                                           // candle flames
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      bqCandelabraXs(c).forEach((cx, i) => {
        const fk = 1 + Math.sin(t * 0.35 + i * 3 + x) * 0.15;
        const gl = ctx.createRadialGradient(x + cx, y - 74, 2, x + cx, y - 74, 70 * fk);
        gl.addColorStop(0, 'rgba(255,200,110,0.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gl; ctx.fillRect(x + cx - 75, y - 150, 150, 150);
        ctx.fillStyle = '#ffd27a'; [-9, 0, 9].forEach(o => { ctx.beginPath(); ctx.ellipse(x + cx + o, y - 73, 1.8, 3.8 * fk, 0, 0, 7); ctx.fill(); });
      });
      ctx.restore();
    }
  }
}

// ---- a noble: a lord in a doublet and feathered cap (or a crown), a lady in a gown and hennin ----
function bqDrawNoble(n, t, D) {
  const p = DUN_P, col = BQ_NOBLE_COLS[n.col];
  let x = n.x, y = n.y, face = n.i % 2 ? -1 : 1, rot = 0, bob = 0, arm = 0;
  if (n.pose === 'dance' && n.alive) {
    const a = t * 0.035 + n.ph;
    x += Math.sin(a) * 12; bob = Math.abs(Math.sin(t * 0.12 + n.ph)) * 1.2; face = Math.cos(a) > 0 ? 1 : -1; arm = 2;
  } else if (n.pose === 'drink' && n.alive) {
    rot = Math.sin(t * 0.03 + n.ph) * 0.09;              // swaying, deep in their cups
    arm = Math.sin(t * 0.02 + n.ph) > 0.6 ? 1 : 0;
  } else if (n.pose === 'sit' && n.alive) {
    arm = Math.sin(t * 0.025 + n.ph) > 0.5 ? 1 : 0;
  }
  const seated = n.pose === 'sit';
  const choking = n.alive && n.poisoned && n.choke > 0;
  ctx.save();
  if (choking) x += (Math.random() - 0.5) * 1.6;
  ctx.translate(x, y - bob * p);
  if (seated) {                                        // the chair's tall back, behind them
    const C = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(a * p, b * p, w * p, h * p); };
    C(-4.6, -24, 1.4, 24, '#3a2214'); C(3.2, -24, 1.4, 24, '#3a2214'); C(-4.6, -25, 9.2, 2, '#4a2e1a');
    C(-4.8, -26.4, 1.8, 1.6, '#e8c55a'); C(3, -26.4, 1.8, 1.6, '#e8c55a'); C(-3.2, -23, 6.4, 9, '#5a1424');
  }
  if (!n.alive && n.dying > 0) {
    const k = Math.min(1, n.dying / 26);
    if (seated) { ctx.translate(0, -40); ctx.rotate(face * k * 0.95); ctx.translate(0, 40); }   // slumped across the table
    else ctx.rotate((n.how === 'elk' ? 1 : face) * k * Math.PI / 2);
  } else ctx.rotate(rot);
  if (!n.alive && n.how === 'elk' && n.dying > 20) {    // blood beneath them
    ctx.fillStyle = 'rgba(110,10,18,0.8)'; ctx.fillRect(-4, -30, 8, 30);
  }
  ctx.scale(face * p, p);
  const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
  const skin = choking ? '#9ab48a' : (n.pose === 'drink' ? '#e0a084' : '#e8b896');
  const sy = seated ? -6 : 0;                           // seated high in a carved chair behind the table, which hides the legs
  if (n.female) {
    if (!seated) { R(-4.5, -8, 9, 8, col); R(-4.5, -1, 9, 1, '#e8c55a'); }
    R(-3, -14 + sy, 6, 7, col); R(-3, -9 + sy, 6, 1, '#e8c55a');
    R(-1.5, -18 + sy, 3.4, 4, skin);
    R(-2.4, -18.6 + sy, 1.6, 4, '#6a3a1a');
    if (n.col % 2 === 0) {                              // a hennin and its veil
      ctx.fillStyle = BQ_NOBLE_COLS[(n.col + 2) % 6];
      ctx.beginPath(); ctx.moveTo(-2, -18.4 + sy); ctx.lineTo(2.2, -18.4 + sy); ctx.lineTo(-3.5, -27 + sy); ctx.closePath(); ctx.fill();
      R(-5, -26 + sy, 1.2, 9, 'rgba(240,235,225,0.75)');
    } else { R(-2, -19 + sy, 4.4, 1, '#e8c55a'); R(0, -19.6 + sy, 1, 1, '#c0392b'); }
  } else {
    if (!seated) { R(-2, -2, 2, 2, '#1a1010'); R(0.5, -2, 2, 2, '#1a1010'); R(-1.8, -7, 1.8, 5, col); R(0.4, -7, 1.8, 5, BQ_NOBLE_COLS[(n.col + 3) % 6]); }
    R(-3, -14 + sy, 6, 7, col); R(-3.6, -14 + sy, 2, 3, BQ_NOBLE_COLS[(n.col + 1) % 6]);
    R(-3, -8 + sy, 6, 1, '#3a2414'); R(-0.5, -8 + sy, 1, 1, '#e8c55a');
    if (n.pose === 'drink') R(-3.4, -12 + sy, 6.8, 4, col);                                        // a feasting belly
    R(-1.5, -18 + sy, 3.5, 4, skin);
    R(-1, -15 + sy, 3, 1.4, '#6a4a2a');
    if (n.pose === 'drink') R(1.6, -16.2 + sy, 0.8, 0.8, '#c0392b');
    if (n.crown) { R(-2, -19.6 + sy, 4.4, 1.6, '#e8c55a'); R(-2, -20.6 + sy, 0.8, 1, '#e8c55a'); R(-0.2, -21 + sy, 0.8, 1.4, '#e8c55a'); R(1.6, -20.6 + sy, 0.8, 1, '#e8c55a'); }
    else { R(-2.4, -19.6 + sy, 5, 1.8, BQ_NOBLE_COLS[(n.col + 4) % 6]); R(-3, -20.8 + sy, 1, 2.4, '#f2efe6'); }
  }
  R(1.3, -16.8 + sy, 0.7, 0.7, n.alive ? '#111' : '#555');
  // the arms: hands to the throat when choking, a goblet raised, or held out to dance
  if (choking) { R(0.2, -14 + sy, 1.4, 1.4, skin); R(1, -15 + sy, 1.4, 1.4, skin); }
  else if (arm === 2) { R(1, -13 + sy, 4, 1.2, col); R(4.6, -13.4 + sy, 1.3, 1.3, skin); }
  else if (arm === 1) { R(0.8, -14.5 + sy, 1.3, 3, col); R(1, -16 + sy, 1.3, 1.3, skin); R(1.2, -18 + sy, 1.4, 2, '#e8c55a'); }
  else { R(0.6, -13 + sy, 1.3, 4, col); R(0.8, -9.4 + sy, 1.3, 1.3, skin); if (n.pose !== 'dance') { R(1.4, -11 + sy, 1.4, 2, '#e8c55a'); R(1.6, -10.8 + sy, 1, 0.6, '#8a1c2a'); } }
  ctx.restore();
}

// ---- a servant in blue livery with a tray of cups (a butler in black with a bottle) ----
function bqDrawServant(g, t) {
  const p = DUN_P;
  ctx.save();
  ctx.translate(g.x, g.y);
  if (!g.alive && g.dying > 0) { const k = Math.min(1, g.dying / 22); ctx.rotate((g.killFace || g.face) * k * Math.PI / 2); }
  ctx.scale(g.face * p, p);
  const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
  const coat = g.butler ? '#1a1a22' : '#24305e', coatD = g.butler ? '#0e0e14' : '#151d3d';
  const w = g.alive && g.pause <= 0 && g.x1 !== g.x0 ? Math.sin(g.walkA) * 1.4 : 0;
  R(-2 + w, -2, 2, 2, '#111'); R(0.5 - w, -2, 2, 2, '#111');
  R(-1.8 + w * 0.6, -7, 1.8, 5, '#efe9de'); R(0.4 - w * 0.6, -7, 1.8, 5, '#e2dccf');
  R(-3, -14, 6, 7.5, coat); R(-3, -8, 6, 1.5, coatD);
  R(-0.4, -14, 0.8, 7, '#e8c55a'); R(-1.6, -12, 0.8, 0.8, '#e8c55a'); R(-1.6, -10, 0.8, 0.8, '#e8c55a');
  R(-1.5, -18, 3.5, 4, '#e2b28e');
  R(-2.2, -18.8, 4.4, 1.6, g.butler ? '#c8c8c8' : '#3a2414'); R(-2.4, -18, 1.2, 2.6, g.butler ? '#c8c8c8' : '#3a2414');
  R(1.3, -16.8, 0.7, 0.7, g.alive ? '#111' : '#555');
  if (g.butler) { R(0.6, -13, 1.3, 4.6, coat); R(0.9, -8.6, 1.3, 1.3, '#e2b28e'); R(1.2, -11, 1.2, 4, '#2a4a2a'); R(1.4, -12, 0.8, 1, '#c9a64a'); }
  else if (g.alive) {                                  // a tray of cups held up on one hand
    R(0.8, -15.5, 1.3, 3, coat); R(1, -16.6, 1.3, 1.3, '#e2b28e');
    R(-1, -17.4, 6, 0.7, '#c8ccd4');
    R(0, -19, 1, 1.6, '#e8c55a'); R(2.2, -19, 1, 1.6, '#e8c55a'); R(3.6, -19.6, 1.2, 2.2, '#a8701c');
  }
  ctx.restore();
  if (!g.alive && !g.butler && g.dying > 10) {          // the dropped tray
    ctx.fillStyle = '#c8ccd4'; ctx.fillRect(g.x + g.face * 10 - 9, g.y - 2, 18, 2);
    ctx.fillStyle = '#e8c55a'; ctx.fillRect(g.x + g.face * 18, g.y - 4, 3, 4);
  }
}

// ---- the great chandelier, its ceiling hook, pulleys, and the rope tied off on the east gallery ----
function bqDrawChandelier(D, fY, t) {
  const C = D.chand, ax = C.x, ay = fY - BQ_CH_ANCHOR, L = BQ_CH_ANCHOR - BQ_CH_Y;
  const B = dunLedge(BQ_GAL_B), cleatY = B.y - 22;
  const fallen = C.st === 'fall' || C.st === 'down';
  const ang = fallen ? 0 : C.ang;
  const rx = fallen ? C.fx : ax + Math.sin(ang) * L, ry = fallen ? fY - BQ_CH_Y + C.dy : ay + Math.cos(ang) * L;
  // pulleys and the rope
  ctx.fillStyle = '#8a6a2a'; ctx.beginPath(); ctx.arc(ax, ay, 7, 0, 7); ctx.arc(BQ_CLEAT, ay, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(ax - 2, ay - 400, 4, 400); ctx.fillRect(BQ_CLEAT - 2, ay - 400, 4, 400);
  ctx.strokeStyle = '#b8955a'; ctx.lineWidth = 2.5;
  if (!fallen) {
    ctx.beginPath(); ctx.moveTo(rx, ry - 26); ctx.lineTo(ax, ay); ctx.lineTo(BQ_CLEAT, ay); ctx.lineTo(BQ_CLEAT, cleatY); ctx.stroke();
  } else {                                             // cut: the loose end whipped up over the pulley, a frayed stub at the cleat
    const whip = Math.min(1, C.cutT / 30);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(BQ_CLEAT, ay);
    ctx.lineTo(BQ_CLEAT + Math.sin(t * 0.2) * 6 * (1 - whip * 0.5), ay + 40 + (cleatY - ay - 40) * (1 - whip)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + Math.sin(t * 0.17) * 8, ay + 60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(BQ_CLEAT, cleatY); ctx.lineTo(BQ_CLEAT + 3, cleatY - 8); ctx.stroke();
  }
  ctx.fillStyle = '#5a5a62'; ctx.fillRect(BQ_CLEAT - 7, cleatY - 2, 14, 4); ctx.fillRect(BQ_CLEAT - 2, cleatY - 2, 4, 10);   // the cleat
  // the chandelier
  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(C.st === 'down' ? 0.12 : -ang);
  const sq = C.st === 'down' ? 0.7 : 1;
  ctx.scale(1, sq);
  ctx.strokeStyle = '#c9a64a'; ctx.lineWidth = 2;
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(k * 19, 0); ctx.stroke(); }
  ctx.fillStyle = '#c9a64a'; ctx.beginPath(); ctx.arc(0, -28, 6, 0, 7); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#a8801c';
  ctx.beginPath(); ctx.ellipse(0, 0, 62, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = '#e8c55a';
  ctx.beginPath(); ctx.ellipse(0, -1, 62, 9, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = '#a8801c';
  ctx.beginPath(); ctx.ellipse(0, 18, 30, 5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.stroke();
  ctx.fillStyle = '#e8f4ff'; ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(-4, 36); ctx.lineTo(0, 46); ctx.lineTo(4, 36); ctx.closePath(); ctx.fill();
  for (let k = 0; k < 12; k++) {                       // crystal drops
    const a = k / 12 * Math.PI * 2, px = Math.cos(a) * 60, py = Math.sin(a) * 8;
    ctx.fillStyle = 'rgba(232,244,255,0.85)'; ctx.fillRect(px - 1, py + 3, 2, 6 + (k % 2) * 3);
  }
  const lit = C.st !== 'down';
  for (let k = 0; k < 9; k++) {                        // candles round the ring
    const a = Math.PI + k / 8 * Math.PI, px = Math.cos(a) * 58;
    ctx.fillStyle = '#efe6cf'; ctx.fillRect(px - 2, -12, 4, 10);
  }
  ctx.restore();
  if (lit) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fk = 1 + Math.sin(t * 0.3) * 0.08;
    const gl = ctx.createRadialGradient(rx, ry - 6, 6, rx, ry - 6, 200 * fk);
    gl.addColorStop(0, 'rgba(255,205,120,0.42)'); gl.addColorStop(0.5, 'rgba(255,170,80,0.12)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(rx - 210, ry - 210, 420, 420);
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + k / 8 * Math.PI, px = Math.cos(a) * 58, cos = Math.cos(-ang), sin = Math.sin(-ang);
      const fx = rx + px * cos - (-16) * sin, fy = ry + px * sin + (-16) * cos;
      ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.ellipse(fx, fy, 2, 4.5 * fk, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
  } else {                                             // the wreck burning on the table
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 7; k++) {
      const fx = rx - 90 + k * 30, fh = 16 + Math.sin(t * 0.3 + k * 2) * 6 + hash2(k, 77) * 10;
      const gl = ctx.createRadialGradient(fx, ry, 2, fx, ry, 40);
      gl.addColorStop(0, 'rgba(255,150,60,0.4)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl; ctx.fillRect(fx - 40, ry - 40, 80, 80);
      ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.moveTo(fx - 6, ry + 4); ctx.quadraticCurveTo(fx - 4, ry - fh * 0.6, fx, ry - fh); ctx.quadraticCurveTo(fx + 4, ry - fh * 0.6, fx + 6, ry + 4); ctx.fill();
    }
    ctx.restore();
  }
}

// her pose in the hall
function bqPose(s) {
  if (s.mode === 'kill') return 'kill';
  if (s.mode === 'act' && s.act === 'cut' && s.actT <= 1) return 'run';    // going to the cleat
  if (s.mode === 'act') return s.act === 'topple' ? 'push' : (s.act === 'poison' ? 'pour' : 'kill');
  if (s.mode === 'swing') return s.swingPose || 'jump';
  if (!s.ground || s.leap > 0) return 'jump';
  if (s.mode === 'crawl' || (s.mode === 'hide' && s.target && s.target.kind === 'table')) return 'crawl';
  if (s.mode === 'hide' || s.mode === 'exposed') return 'hide';
  if (s.mode === 'seek' || s.mode === 'run') return 'run';
  if (s.mode === 'walk' || s.mode === 'climb') return 'walk';
  return 'stand';
}
// the lady's gold goblet on the table, the wine in it turning green as the poison drips in
function bqDrawGoblet(gx, by, t) {
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const k = Math.max(0, Math.min(1, (t - 14) / 50));
  R(gx - 5, by - 2, 10, 2, '#a8761e');
  R(gx - 1, by - 8, 2, 6, '#d4a43a');
  R(gx - 5, by - 16, 10, 8, '#d4a43a'); R(gx - 4, by - 15, 2, 6, '#f2d27a');
  R(gx - 4, by - 16, 8, 2, k > 0.5 ? '#3a8a3e' : '#6a1020');
  if (k > 0 && k < 1 && Math.floor(t / 4) % 2) R(gx - 1, by - 18, 2, 2, '#3ed46a');
  if (k > 0.6) { ctx.globalAlpha *= 0.5; R(gx - 2, by - 21 - (t % 12), 2, 2, '#7cf09a'); ctx.globalAlpha *= 2; }
}
function bqDrawSarai(D, t) {
  const s = D.s;
  ctx.save();
  if (D.grace > 0 && Math.floor(t / 5) % 2) ctx.globalAlpha = 0.45;
  const pose = bqPose(s);
  if (s.mode === 'swing' && s.swingPose === 'hang') {
    const th = s.rot || 0, rx = s.x - Math.sin(th) * BQ_HANG, ry = s.y - Math.cos(th) * BQ_HANG;
    ctx.translate(rx, ry); ctx.rotate(-th);
    drawDunSarai(0, BQ_HANG, 1, 'hang', 0, true, 0, 0);
  } else if (s.leap > 0) {                             // diving into the window
    const k = s.leap, sc = 1 - 0.45 * k;
    ctx.translate(s.x, s.y - k * 70); ctx.scale(sc, sc);
    drawDunSarai(0, 0, 1, 'jump', 0, true, 0, 0);
  } else {
    drawDunSarai(s.x, s.y, s.face, pose, s.anim, s.dagger, s.mode === 'act' ? s.actT : s.killT, 0);
    if (pose === 'pour') bqDrawGoblet(s.x + s.face * 20, s.y - 38, s.actT);
  }
  ctx.restore();
}

// ---- the scene ----
function drawBanquetScene() {
  const pic = (state === 'DUNGEON' && dunStep()) || {};
  if (pic.act === 'story') { drawStoryPicture(BQ_STORY[pic.pic].img, BQ_STORY[pic.pic].cap, dungeon.st, pic.frames); return; }
  const D = dungeon, H = height, fY = dunFloorY(), cam = Math.round(D.cam), t = D.clock, Z = dunZoom();
  const W = width / Z, s = D.s, step = dunStep() || {};
  if (D.outside) { bqDrawParapet(D, step); return; }
  ctx.save();
  if (D.shake > 0.3) ctx.translate((Math.random() - 0.5) * D.shake, (Math.random() - 0.5) * D.shake);
  if (D.caught && D.caught.t < 14) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  const Wl = bqWall();
  const wo = (cam * 0.6) % Wl.BW;
  for (let x = -wo; x < width; x += Wl.BW) ctx.drawImage(Wl.img, Math.floor(x), 0);
  bqDrawMid(cam, fY, t);
  ctx.fillStyle = 'rgba(18,6,4,0.2)'; ctx.fillRect(0, 0, width, H);
  ctx.save(); ctx.translate(0, fY); ctx.scale(Z, Z); ctx.translate(-cam, -fY);
  const vis = (x, m) => x - cam > -m && x - cam < W + m;
  bqDrawHangingLights(cam, fY, t);
  bqDrawWindow(D, fY, t);
  bqDrawFloor(cam, fY);
  bqDrawGalleryBack(cam);
  bqDrawStairs(fY, false);
  dunDrawBeams(D, cam, fY, t);
  D.nobles.forEach(n => { if (vis(n.x, 140)) bqDrawNoble(n, t, D); });
  D.guards.forEach(g => { if (vis(g.x, 120)) { if (g.servant) bqDrawServant(g, t); else dunDrawGuard(g, t); } });
  dunSaraiDress = D.disguise ? BQ_LIVERY : null;
  const front = s.mode === 'swing' || (s.mode === 'act' && s.act === 'poison');   // on the chandelier, or pouring at the table: in front
  if (!s.gone && !front) bqDrawSarai(D, t);
  bqDrawGalleryFront(cam);
  bqDrawStairs(fY, true);
  D.cover.forEach(c => { if (vis(c.x, c.w / 2 + 160)) bqDrawCover(c, t, D); });
  bqDrawChandelier(D, fY, t);
  if (front) bqDrawSarai(D, t);
  if (s.hidden && !D.caught && !s.gone) {
    ctx.save(); ctx.globalAlpha = 0.28 + Math.sin(t * 0.1) * 0.06;
    drawDunSarai(s.x, s.y, s.face, bqPose(s) === 'crawl' ? 'crawl' : 'hide', 0, true, 0, 0, true);
    ctx.restore();
  }
  dunSaraiDress = null;
  particles.forEach(p => { ctx.globalAlpha = Math.min(1, p.life / 20); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); });
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.font = 'bold 14px "Proxima Nova", sans-serif';
  D.pops.forEach(p => { ctx.globalAlpha = Math.min(1, p.life / 30); ctx.fillStyle = p.head ? '#ffd84a' : '#f1c40f'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(p.text, p.x, p.y); ctx.fillText(p.text, p.x, p.y); });
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
  if (D.caught) {
    const g = D.caught.by;
    ctx.save(); ctx.font = 'bold 30px "Proxima Nova", sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ff3b3b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    const by = g.y - 74 - Math.abs(Math.sin(D.caught.t * 0.3)) * 6;
    ctx.strokeText('!', g.x, by); ctx.fillText('!', g.x, by);
    ctx.restore();
  }
  ctx.restore();   // camera
  ctx.restore();

  const W2 = width;
  const vg = ctx.createRadialGradient(W2 / 2, H * 0.55, Math.min(W2, H) * 0.32, W2 / 2, H * 0.55, Math.max(W2, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,6,2,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W2, H);
  if (D.disguise && state === 'PLAYING') {             // a reminder she is in livery
    ctx.save(); ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'right';
    ctx.fillStyle = '#e8c55a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.strokeText('IN LIVERY: UNSEEN', W2 - 12, 104); ctx.fillText('IN LIVERY: UNSEEN', W2 - 12, 104);
    ctx.restore();
  }
  if (D.title > 0) {
    const a = Math.min(1, D.title / 40, (230 - D.title) / 30);
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center';
    ctx.fillStyle = '#f6e7c4';
    fitFont(BQ_TITLE[0], 28, W2 - 30);
    ctx.shadowColor = 'rgba(255,190,90,0.8)'; ctx.shadowBlur = 14;
    ctx.fillText(BQ_TITLE[0], W2 / 2, H * 0.32);
    ctx.shadowBlur = 0;
    fitFont(BQ_TITLE[1], 15, W2 - 30); ctx.fillStyle = '#dccaa6';
    ctx.fillText(BQ_TITLE[1], W2 / 2, H * 0.32 + 28);
    ctx.restore();
  }
  if (D.thought && state === 'PLAYING') dunDrawThought(D.thought.text, Math.min(1, D.thought.t / 20, (D.thought.dur - D.thought.t) / 20));
  if (state === 'DUNGEON' && step.say) drawCathDialogue(step, D);
  if (D.caught && D.caught.t > 20) dunDrawCaught(D);
  if (D.out > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.out + ')'; ctx.fillRect(0, 0, W2, H); }
  if (D.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.fade / 50 + ')'; ctx.fillRect(0, 0, W2, H); }
}

// ---- outside: she waits on the parapet in the wind, the broken window glowing behind her ----
function bqDrawParapet(D, step) {
  const W = width, H = height, t = D.ot;
  drawNightSky(); drawMoon(); drawGiantClouds(); drawParallaxCastleBackground();
  // far off, a dragon crosses the moon
  if (t > 120 && !(D.pull > 0)) {
    const k = (t - 120) / 260, dx = W * (1.1 - k * 1.4), dy = H * 0.2 + Math.sin(k * 6) * 10, fl = Math.sin(t * 0.25) * 5;
    ctx.fillStyle = 'rgba(12,8,14,0.9)';
    ctx.beginPath(); ctx.ellipse(dx, dy, 9, 3, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(dx - 2, dy); ctx.lineTo(dx + 6, dy - 10 - fl); ctx.lineTo(dx + 10, dy - 1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(dx - 4, dy); ctx.lineTo(dx - 12, dy - 9 - fl); ctx.lineTo(dx - 8, dy); ctx.closePath(); ctx.fill();
    ctx.fillRect(dx - 15, dy - 1, 6, 1.5);
  }
  const gY = H * 0.8, wallR = W * 0.3, sx = W * 0.58;
  // Cyndraxx coming over the castle as the view pulls back, then swooping at us
  const pull = D.pull || 0, lau = D.launch || 0;
  if (pull > 0) bqDrawCyndraxxComing(W, H, pull, lau);
  const z = 1 - 0.48 * pull, X0 = -W * 1.6, XW = W * 4.2;
  ctx.save();
  ctx.translate(sx, gY); ctx.scale(z, z); ctx.translate(-sx, -gY);
  // the keep's wall and the broken window, warm light spilling out
  ctx.fillStyle = '#2a2420'; ctx.fillRect(X0, -H, wallR - X0, gY + H);
  ctx.fillStyle = '#3a322a'; for (let y = -H + 6; y < gY; y += 22) for (let x = X0 + (((y + H) / 22) % 2 ? 0 : -18); x < wallR; x += 36) ctx.fillRect(x + 1, y + 1, 34, 20);
  const wx = wallR * 0.55, wt = gY - 160, wb = gY - 20;
  ctx.fillStyle = '#ffb860';
  ctx.beginPath(); ctx.moveTo(wx - 28, wb); ctx.lineTo(wx - 28, wt + 26); ctx.arc(wx, wt + 26, 28, Math.PI, 0); ctx.lineTo(wx + 28, wb); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(wx, wb - 50, 10, wx, wb - 50, 180);
  gl.addColorStop(0, 'rgba(255,170,80,0.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl; ctx.fillRect(wx - 200, wb - 240, 400, 400);
  ctx.restore();
  ctx.fillStyle = 'rgba(170,200,245,0.6)';
  for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(wx - 28 + k * 9, wt + 20 + hash2(k, 500) * 60); ctx.lineTo(wx - 24 + k * 9, wt + 40 + hash2(k, 501) * 70); ctx.lineTo(wx - 30 + k * 9, wt + 44 + hash2(k, 502) * 60); ctx.closePath(); ctx.fill(); }
  // the walkway
  ctx.fillStyle = '#3a322a'; ctx.fillRect(X0, gY, XW, H * 2);
  ctx.fillStyle = 'rgba(200,220,255,0.7)'; for (let k = 0; k < 9; k++) ctx.fillRect(wallR - 10 + hash2(k, 503) * 90, gY + 2 + hash2(k, 504) * 6, 2, 1.5);
  // a pennant on a pole, cracking in the wind
  const px = W * 0.86;
  ctx.fillStyle = '#2a2018'; ctx.fillRect(px - 2, gY - 150, 4, 150);
  ctx.fillStyle = '#8e2a2a'; ctx.beginPath(); ctx.moveTo(px + 2, gY - 148);
  for (let k = 0; k <= 8; k++) ctx.lineTo(px + 2 + k * 7, gY - 148 + Math.sin(t * 0.25 - k * 0.8) * 4 + k * 0.6);
  for (let k = 8; k >= 0; k--) ctx.lineTo(px + 2 + k * 7, gY - 128 + Math.sin(t * 0.25 - k * 0.8) * 4 - k * 0.9);
  ctx.closePath(); ctx.fill();
  // Sarai between the merlons, her hair streaming in the wind
  const sc = Math.max(1.6, Math.min(2.4, H / 360));
  ctx.save(); ctx.translate(sx, gY); ctx.scale(sc, sc);
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = k % 2 ? DUN_HAIR_D : DUN_HAIR;
    const len = 12 + k * 4 + Math.sin(t * 0.2 + k) * 3;
    ctx.fillRect(-3 * DUN_P - len, -17.5 * DUN_P + k * 2.4 + Math.sin(t * 0.3 + k * 1.3) * 2, len, 2.4);
  }
  drawDunSarai(0, 0, 1, 'stand', 0, true, 0, 0);
  ctx.restore();
  // the parapet in front of her, a crenel where she stands
  const pTop = gY - 26 * sc / 1.4;
  ctx.fillStyle = '#4a4038'; ctx.fillRect(X0, pTop, XW, H * 2);
  ctx.fillStyle = '#5a4e44'; for (let x = X0; x < X0 + XW; x += 30) ctx.fillRect(x + 1, pTop + 1, 28, 12);
  const mw = 34, gap = 26;
  for (let x = -10 - (mw + gap) * 20; x < X0 + XW; x += mw + gap) {
    if (Math.abs(x + mw / 2 - sx) < mw * 0.9) continue;
    ctx.fillStyle = '#4a4038'; ctx.fillRect(x, pTop - 30, mw, 32);
    ctx.fillStyle = '#5a4e44'; ctx.fillRect(x, pTop - 30, mw, 3);
  }
  for (let y = pTop + 16; y < gY + (H - gY) / z + 22; y += 22) {             // the curtain wall's face falling away below
    for (let x = X0 + (((y - pTop) / 22) % 2 ? -20 : 0); x < X0 + XW; x += 40) {
      ctx.fillStyle = 'rgb(' + Math.round(58 + hash2(Math.floor(x / 40), Math.floor(y / 22)) * 14) + ',' + Math.round(50 + hash2(Math.floor(x / 40), Math.floor(y / 22) + 3) * 10) + ',44)';
      ctx.fillRect(x + 1, y + 1, 38, 20);
    }
  }
  const sh = ctx.createLinearGradient(0, pTop, 0, H);
  sh.addColorStop(0, 'rgba(0,0,0,0.1)'); sh.addColorStop(1, 'rgba(0,0,0,0.7)');
  ctx.fillStyle = sh; ctx.fillRect(X0, pTop + 14, XW, H * 2);
  ctx.restore();
  if (lau > 0.25) bqDrawCyndraxxComing(W, H, pull, lau, true);   // swooping past, in front of everything
  if (lau > 0) {                                       // a rush of dusk light carrying into level 5
    ctx.fillStyle = 'rgba(255,190,110,' + Math.pow(lau, 1.6) + ')'; ctx.fillRect(0, 0, W, H);
  }
  if (step.say) drawCathDialogue(step, D);
  if (D.out > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.out + ')'; ctx.fillRect(0, 0, W, H); }
  if (D.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.fade / 50 + ')'; ctx.fillRect(0, 0, W, H); }
}

// Cyndraxx in the night sky: far over the castle, beating toward her as the view pulls back; at the launch he
// banks and swoops straight at us (front: drawn again over the parapet once he is that close)
function bqDrawCyndraxxComing(W, H, pull, lau, front) {
  const e = lau * lau;
  const x = W * (1.18 - 0.36 * pull) - e * W * 0.25, y = H * (0.3 + 0.04 * Math.sin(Date.now() / 700)) + e * H * 0.15;
  const sc = 0.42 + 0.22 * pull + e * 2.8;
  if (!front && lau > 0.25) return;
  const it = invulnerableTimer; invulnerableTimer = 0;
  ctx.save();
  ctx.translate(x, y); ctx.scale(-sc, sc);            // facing her, toward the keep
  drawDragon(0, 0, -0.1 - lau * 0.4);
  ctx.restore();
  invulnerableTimer = it;
}
// level 5 opens out of the swoop's rush of light (bqFinish() sets bqWhipIn; counted per game step: render() runs every step)
function bqDrawWhipIn() {
  if (!(bqWhipIn > 0)) return;
  ctx.fillStyle = 'rgba(255,190,110,' + Math.pow(bqWhipIn / BQ_WHIP_IN, 1.4) + ')'; ctx.fillRect(0, 0, width, height);
  bqWhipIn--;
}

// the drunken lord's portrait for the dialogue
let bqLordCanvas = null;
function bqLordPortrait() {
  if (bqLordCanvas) return bqLordCanvas;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#3a0e16'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#7a1f3d'; g.fillRect(8, 48, 48, 16);
  g.fillStyle = '#e8c55a'; for (let x = 12; x < 52; x += 5) g.fillRect(x, 50 + Math.abs(x - 32) * 0.15, 3, 3);
  g.fillStyle = '#e0a084'; g.fillRect(18, 18, 28, 28);
  g.fillStyle = '#c86a5a'; g.fillRect(38, 30, 7, 7); g.fillRect(22, 32, 6, 4);                   // a drinker's nose and cheeks
  g.fillStyle = '#111'; g.fillRect(34, 26, 4, 3);
  g.fillStyle = '#6a4a2a'; g.fillRect(18, 38, 28, 12); g.fillStyle = '#8a1c2a'; g.fillRect(32, 41, 8, 3);
  g.fillStyle = '#2d4a8a'; g.fillRect(12, 10, 40, 10); g.fillStyle = '#f2efe6'; g.fillRect(10, 2, 6, 14);
  g.fillStyle = '#e8c55a'; g.fillRect(48, 28, 9, 12); g.fillRect(50, 40, 5, 6); g.fillStyle = '#8a1c2a'; g.fillRect(49, 28, 7, 3);
  bqLordCanvas = c;
  return c;
}
SPEAKERS.LORD = { name: 'A DRUNKEN LORD', border: '#c9a64a', frame: '#e8c55a', label: '#7a1f3d', portrait: bqLordPortrait };
