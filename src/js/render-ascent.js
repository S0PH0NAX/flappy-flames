// render-ascent.js — the climb through the clouds (ascent.js): the storm, the cathedral in pieces, the floor they ride and the Angel.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const ASC_BLUE = '170,205,255';
const ASC_SKY = [                       // top, middle, bottom of the sky, by how high they are
  ['#0b1018', '#1d2733', '#3a4654'], ['#120f26', '#2c2850', '#62548a'], ['#04050f', '#14143a', '#4a4480'], ['#05040c', '#1c1838', '#8a7a9a']
];

function ascMix(a, b, k) {
  const h = (s, i) => parseInt(s.substr(1 + i * 2, 2), 16), m = i => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k);
  return 'rgb(' + m(0) + ',' + m(1) + ',' + m(2) + ')';
}
function drawAscent(R, S, s) {
  const A = R.asc, W = width, H = height, gY = retFloorY(), t = A.t, deck = ascDeckY() + (1 - A.deckK) * 260;
  const p = S && S.kind === 'top' ? 3 : S && S.kind !== 'suck' && S.kind !== 'out' ? 0 : ascProgress() * 3;
  ascDrawSky(A, p, W, H, t);
  if (A.top > 0) ascDrawAngel(A, W, gY, t);
  A.obs.forEach(o => ascDrawObs(o, A, W, gY, t));
  if (A.deckK > 0) ascDrawDeck(A, S, deck, W, H, t);
  if (A.top > 0) ascDrawClement(A, s, W, gY, t);
  if (A.angel) ascDrawStoneAngel(A.angel, t);
  if (A.glass) ascDrawGlass(A, A.glass, t);
  if (A.glassFade) ascDrawGlassFade(A.glassFade);
  drawDragon(dragon.x, dragon.y);
  if (state === 'PLAYING' || A.mk > 0.05) drawDragonMirror(A.mk, t);
  A.shards.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.fillStyle = '#7d7465'; ctx.fillRect(-c.r / 2 - 1, -c.r / 2 - 1, c.r + 2, c.r + 2); ctx.fillStyle = '#ddd6c6'; ctx.fillRect(-c.r / 2, -c.r / 2, c.r, c.r); ctx.fillStyle = '#f6f2e8'; ctx.fillRect(-c.r / 2, -c.r / 2, c.r, 2); ctx.restore(); });
  A.obs.forEach(o => { if (o.k === 'needle') ascDrawNeedle(o, W, t); });
  drawParticles();
  // cloud going by in front, and the wind
  const wind = A.gust || 0;
  if (wind > 0 || p < 1) {
    ctx.save(); ctx.strokeStyle = 'rgba(210,225,240,' + (0.10 + 0.3 * wind) + ')'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i < 16 + wind * 30; i++) { const x = hash2(i, 41) * W, y = (hash2(i, 42) * H + t * (9 + hash2(i, 43) * 8 + wind * 16)) % (H + 80) - 40, l = 18 + hash2(i, 44) * 26 + wind * 40; ctx.moveTo(x, y); ctx.lineTo(x - 2, y - l); }
    ctx.stroke(); ctx.restore();
  }
  for (let i = 0; i < 2; i++) ascPuff(i, 60, 1.25, 0.20 * Math.max(0, 1.6 - p), A, W, H);
  if (A.flash > 0.03) { ctx.fillStyle = 'rgba(215,228,255,' + A.flash * 0.35 + ')'; ctx.fillRect(0, 0, W, H); }
}

// the broken window (ascent.js): shards of stained glass bound by the Angel's threads round a weeping heart
function ascGlassShard(s, glow, a) {
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.globalAlpha = a;
  ctx.beginPath(); s.pts.forEach((p, j) => j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  const g = ctx.createLinearGradient(-s.r, -s.r, s.r, s.r);
  g.addColorStop(0, 'rgba(' + s.col + ',0.95)'); g.addColorStop(0.55, 'rgba(' + s.col + ',0.7)'); g.addColorStop(1, 'rgba(255,255,255,0.75)');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#1a1622'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();   // the lead
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s.pts[0][0] * 0.5, s.pts[0][1] * 0.5); ctx.lineTo(s.pts[1][0] * 0.5, s.pts[1][1] * 0.5); ctx.stroke();
  if (glow > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(' + s.col + ',' + 0.45 * glow + ')'; ctx.beginPath(); s.pts.forEach((p, j) => j ? ctx.lineTo(p[0] * 1.3, p[1] * 1.3) : ctx.moveTo(p[0] * 1.3, p[1] * 1.3)); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// the Angel that Weeps in stained glass, painted once per size into a lancet window
const ascGlassPics = {};
function ascGlassPicture(w, h) {
  w = Math.round(w); h = Math.round(h);
  const key = w + 'x' + h; if (ascGlassPics[key]) return ascGlassPics[key];
  const c = document.createElement('canvas'); c.width = w + 12; c.height = h + 12;
  const g = c.getContext('2d'); g.translate(6, 6);
  const arch = () => { g.beginPath(); g.moveTo(0, h); g.lineTo(0, w * 0.55); g.quadraticCurveTo(0, 0, w / 2, 0); g.quadraticCurveTo(w, 0, w, w * 0.55); g.lineTo(w, h); g.closePath(); };
  g.save(); arch(); g.clip();
  // the ground of the window: panes of blue and violet
  const cols = 5, rows = 9, pt = (i, j) => [i / cols * w + (i % cols ? (hash2(i, j) - 0.5) * w / cols * 0.5 : 0), j / rows * h + (j % rows ? (hash2(j, i + 40) - 0.5) * h / rows * 0.5 : 0)];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], v = hash2(i * 7, j * 3);
    g.fillStyle = v < 0.45 ? '#1c3a9a' : v < 0.75 ? '#3a2a8a' : v < 0.9 ? '#2a5ab0' : '#6a2a7a';
    g.beginPath(); q.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  }
  const cx = w / 2, hy = h * 0.27, mr = w * 0.15;
  // her halo
  g.fillStyle = '#e8b840'; g.beginPath(); g.arc(cx, hy, mr * 2.1, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f6dc80'; g.beginPath(); g.arc(cx, hy, mr * 1.7, 0, Math.PI * 2); g.fill();
  // her wings, panes of white and pale blue, with eyes in them
  [-1, 1].forEach(sd => {
    for (let f = 0; f < 5; f++) {
      const a = -0.5 + f * 0.32, L = w * (0.62 - f * 0.05);
      const x0 = cx + sd * mr * 0.8, y0 = hy + mr * 1.6, x1 = x0 + sd * Math.cos(a) * L, y1 = y0 - Math.sin(a) * L * 0.9;
      g.fillStyle = f % 2 ? '#d8e4f4' : '#a8c4e8';
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - sd * 4, y1 - 6); g.lineTo(x1 + sd * 3, y1 + 8); g.lineTo(x0, y0 + h * 0.08); g.closePath(); g.fill();
      if (f % 2 === 0) { const ex = x0 + (x1 - x0) * 0.7, ey = y0 + (y1 - y0) * 0.7 + 2; g.fillStyle = '#f4f0e6'; g.beginPath(); g.ellipse(ex, ey, 4.5, 2.6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2a5ab0'; g.beginPath(); g.arc(ex, ey, 1.8, 0, Math.PI * 2); g.fill(); }
    }
  });
  // her robe
  g.fillStyle = '#e8e2d4'; g.beginPath(); g.moveTo(cx - mr * 0.9, hy + mr * 1.2); g.lineTo(cx + mr * 0.9, hy + mr * 1.2); g.lineTo(cx + w * 0.34, h); g.lineTo(cx - w * 0.34, h); g.closePath(); g.fill();
  g.fillStyle = '#c8c0b4'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(cx + k * mr * 0.3, hy + mr * 1.6); g.lineTo(cx + k * w * 0.12 - 2, h); g.lineTo(cx + k * w * 0.12 + 2, h); g.closePath(); g.fill(); }
  // the green tentacles from under her mask, writhing down over the robe
  g.lineCap = 'round';
  for (let k = 0; k < 7; k++) {
    const sx = cx + (k - 3) * mr * 0.28, sy = hy + mr * 1.05, L = h * (0.18 + hash2(k, 9) * 0.14), sw = (k - 3) * 0.35;
    g.strokeStyle = '#2f7a4a'; g.lineWidth = 5 - Math.abs(k - 3) * 0.6;
    g.beginPath(); g.moveTo(sx, sy); g.bezierCurveTo(sx + sw * 16, sy + L * 0.4, sx - sw * 14, sy + L * 0.7, sx + sw * 22, sy + L); g.stroke();
    g.strokeStyle = '#7ad89a'; g.lineWidth = 1.2; g.stroke();
  }
  // her mask, weeping
  g.fillStyle = '#f2ece0'; g.beginPath(); g.ellipse(cx, hy, mr, mr * 1.25, 0, 0, Math.PI * 2); g.fill();
  [-1, 1].forEach(sd => {
    const ex = cx + sd * mr * 0.42, ey = hy - mr * 0.1;
    g.fillStyle = '#1a2440'; g.beginPath(); g.ellipse(ex, ey, mr * 0.24, mr * 0.13, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8ac0ff'; g.beginPath(); g.arc(ex, ey, mr * 0.09, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5a9ae8'; g.beginPath(); g.moveTo(ex - 1.5, ey + mr * 0.12); g.lineTo(ex + 1.5, ey + mr * 0.12); g.lineTo(ex + 1, h * 0.75 + sd * 6); g.lineTo(ex - 1, h * 0.75 + sd * 6); g.closePath(); g.fill();   // her tears run down the whole window
  });
  g.fillStyle = '#b8b0a4'; g.beginPath(); g.ellipse(cx, hy + mr * 0.62, mr * 0.18, mr * 0.07, 0, 0, Math.PI * 2); g.fill();
  // the lead: the pane lines over everything, and round her
  g.strokeStyle = '#16121e'; g.lineWidth = 2; g.lineJoin = 'round';
  for (let i = 1; i < cols; i++) { g.beginPath(); for (let j = 0; j <= rows; j++) { const p = pt(i, j); j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
  for (let j = 1; j < rows; j++) { g.beginPath(); for (let i = 0; i <= cols; i++) { const p = pt(i, j); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
  g.lineWidth = 2.4; g.beginPath(); g.ellipse(cx, hy, mr, mr * 1.25, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(cx, hy, mr * 2.1, 0, Math.PI * 2); g.stroke();
  g.restore();
  // its stone frame
  arch(); g.strokeStyle = '#1a1622'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#b8b0c4'; g.lineWidth = 2; g.stroke();
  ascGlassPics[key] = c;
  return c;
}
function ascDrawGlassPicture(x, y, w, h, a, t) {
  const pic = ascGlassPicture(w, h);
  ctx.save(); ctx.globalAlpha = a;
  ctx.globalCompositeOperation = 'lighter';     // the light through it
  const gl = ctx.createRadialGradient(x, y, 4, x, y, h * 0.75);
  gl.addColorStop(0, 'rgba(190,210,255,' + 0.35 * (0.8 + 0.2 * Math.sin(t * 0.1)) + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl; ctx.fillRect(x - h, y - h, h * 2, h * 2);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(pic, x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12);
  ctx.restore();
}
function ascDrawGlass(A, G, t) {
  const live = G.shards.filter(s => !s.dead), formA = G.st === 'form' ? Math.min(1, G.t / 60) : 1;
  const pic = G.st === 'gather' || G.st === 'image', picK = G.st === 'gather' ? Math.min(1, G.t / ASC_GLASS_GATHER) : pic ? 1 : 0;
  // the threads: each shard hangs from the sky, and they are bound to each other round the ring
  ctx.save();
  live.forEach((s, i) => { if (i % 2 === 0) strLine(s.x + s.hx * 0.3, -10, s.x, s.y, 0.45 * formA, t + i * 9, 0); });
  ctx.strokeStyle = 'rgba(238,246,255,' + (0.5 + 0.4 * G.glow) * formA + ')'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  const gapped = G.st === 'surround' || G.st === 'shut';
  if (!pic) {
    live.forEach((s, i) => { const q = live[(i + 1) % live.length]; if (gapped && i === live.length - 1) return; ctx.moveTo(s.x, s.y); ctx.lineTo(q.x, q.y); });
    live.forEach((s, i) => { if (i % 3 === 0) { ctx.moveTo(s.x, s.y); ctx.lineTo(G.cx, G.cy); } });
  }
  ctx.stroke();
  ctx.restore();
  // while it closes round him: the ring it will shut along, and arrows out through the gap
  if (G.st === 'surround') {
    const k = Math.min(1, G.t / 30), lock = G.t >= ASC_GLASS_LOCK;
    ctx.save(); ctx.setLineDash([6, 8]); ctx.lineDashOffset = t * 0.6;
    ctx.strokeStyle = 'rgba(' + (lock ? '255,150,150' : '220,235,255') + ',' + 0.5 * k + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(G.cx, G.cy, G.R * 0.55, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 3; i++) {
      const d = G.R * (0.35 + i * 0.25) + ((t * 1.5) % 20), x = G.cx + Math.cos(G.gap) * d, y = G.cy + Math.sin(G.gap) * d, a = G.gap;
      ctx.strokeStyle = 'rgba(255,236,170,' + 0.9 * k + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(a - 0.6) * 10, y - Math.sin(a - 0.6) * 10); ctx.lineTo(x, y); ctx.lineTo(x - Math.cos(a + 0.6) * 10, y - Math.sin(a + 0.6) * 10); ctx.stroke();
    }
    ctx.restore();
  }
  // its heart: one of her eyes, weeping (hidden while it is her picture)
  const er = 10 + live.length * 0.45;
  ctx.save(); ctx.globalAlpha = 1 - picK; ctx.globalCompositeOperation = 'lighter';
  const hg = ctx.createRadialGradient(G.cx, G.cy, 1, G.cx, G.cy, er * 3.2);
  hg.addColorStop(0, 'rgba(210,230,255,' + 0.6 * formA + ')'); hg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hg; ctx.fillRect(G.cx - er * 3.2, G.cy - er * 3.2, er * 6.4, er * 6.4);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = formA * (1 - picK);
  ctx.fillStyle = '#ece6da'; ctx.beginPath(); ctx.ellipse(G.cx, G.cy, er * 1.4, er * 0.75, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6a6070'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#9fc4e8'; ctx.beginPath(); ctx.arc(G.cx + Math.max(-er * 0.5, Math.min(er * 0.5, (dragon.x - G.cx) * 0.02)), G.cy, er * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10141c'; ctx.beginPath(); ctx.arc(G.cx + Math.max(-er * 0.5, Math.min(er * 0.5, (dragon.x - G.cx) * 0.02)), G.cy, er * 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,225,255,0.85)'; const ty = G.cy + er * 0.7 + ((t * 0.8) % 30);
  ctx.beginPath(); ctx.moveTo(G.cx + 2, ty - 5); ctx.quadraticCurveTo(G.cx + 6, ty + 2, G.cx + 2, ty + 4); ctx.quadraticCurveTo(G.cx - 2, ty + 2, G.cx + 2, ty - 5); ctx.fill();
  ctx.restore();
  // the lances: a shard glowing red, its dashed line, locking, then flying along it
  if (G.st === 'lance') live.forEach(s => {
    const L = s.lance; if (!L) return;
    const lt = G.t - L.t0; if (lt < 0) return;
    const lock = lt >= ASC_LANCE_LOCK;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r * 2.2); rg.addColorStop(0, 'rgba(255,90,80,' + (0.5 + 0.3 * Math.sin(t * 0.5)) + ')'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(s.x - s.r * 2.2, s.y - s.r * 2.2, s.r * 4.4, s.r * 4.4); ctx.restore();
    if (!L.fly) {
      const dx = L.ax - s.x, dy = L.ay - s.y, d = Math.hypot(dx, dy) || 1;
      ctx.save(); ctx.setLineDash([8, 7]); ctx.lineDashOffset = -t * 0.8;
      ctx.strokeStyle = lock ? 'rgba(255,120,110,0.9)' : 'rgba(255,200,190,' + Math.min(0.7, lt / 20) + ')'; ctx.lineWidth = lock ? 3 : 2;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + dx / d * width * 1.4, s.y + dy / d * width * 1.4); ctx.stroke(); ctx.restore();
    }
  });
  // while it shuts, the glass burns red: it cuts now
  const hot = G.st === 'shut' || (G.st === 'surround' && G.t >= ASC_GLASS_LOCK);
  if (hot) live.forEach(s => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,80,70,' + (0.25 + 0.2 * Math.sin(t * 0.6)) + ')'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 1.3, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
  if (picK < 1) live.forEach(s => ascGlassShard(s, G.glow, formA * (1 - picK) * (s.set || hot || G.st === 'drift' || G.st === 'lance' ? 1 : 0.6)));   // dim while it moves round him
  if (pic) {
    const w = ascGlassWin(G);
    ascDrawGlassPicture(G.wx, G.wy, w.w, w.h, picK, t);
    if (G.st === 'image') {   // a shimmering gold edge and arrows: boost through her
      ctx.save(); ctx.strokeStyle = 'rgba(255,230,140,' + (0.5 + 0.4 * Math.sin(t * 0.25)) + ')'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.lineDashOffset = t * 0.6;
      ctx.strokeRect(G.wx - w.w / 2 - 8, G.wy - w.h / 2 - 8, w.w + 16, w.h + 16); ctx.setLineDash([]);
      for (let i = 0; i < 3; i++) { const x = G.wx - w.w / 2 - 34 + i * 10 + ((t * 0.8) % 10), y = G.wy; ctx.strokeStyle = 'rgba(255,236,170,' + (0.4 + i * 0.25) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 6, y - 8); ctx.lineTo(x, y); ctx.lineTo(x - 6, y + 8); ctx.stroke(); }
      ctx.restore();
    }
  }
  if (G.smash) {   // the picture bursting
    const k = G.smash.t / 50;
    ctx.save(); ctx.globalAlpha = (1 - k) * 0.8; ctx.translate(G.smash.x, G.smash.y); ctx.scale(1 + k * 0.4, 1 + k * 0.4);
    ascDrawGlassPicture(0, 0, G.smash.w, G.smash.h, 1 - k, t);
    ctx.restore();
  }
  G.shards.forEach(s => { if (s.dead && s.y < height + 40) ascGlassShard(s, 0, 0.8); });
  // how much glass is left
  if (G.st !== 'form') {
    ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 13px "Proxima Nova", sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.fillStyle = '#e6d4ff';
    const txt = 'GLASS LEFT ' + live.length + ' / ' + ASC_GLASS_N, y = retFloorY() - 46;
    ctx.strokeText(txt, width / 2, y); ctx.fillText(txt, width / 2, y); ctx.restore();
  }
}
function ascDrawGlassFade(F) {               // the threads go slack and pull away up into the sky
  const k = F.t / 60;
  ctx.save(); ctx.strokeStyle = 'rgba(238,246,255,' + (1 - k) * 0.8 + ')'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 0; i < 12; i++) { const x = F.cx + (hash2(i, 3) - 0.5) * 200, y = F.cy - k * 400 + hash2(i, 4) * 80; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y - 100, x, -20); }
  ctx.stroke(); ctx.restore();
}

// a stone angel from the cathedral (ascent.js), drawn by drawNaveAngel(); its rush leaves ghosts and shows its line first
function ascDrawStoneAngel(a, t) {
  if (a.state === 'rushWind' && a.t > 24) {
    const k = Math.min(1, (a.t - 24) / 20), locked = a.t >= 44;
    const dx = a.aimX - a.x, dy = a.aimY - a.y, d = Math.hypot(dx, dy) || 1;
    ctx.save(); ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 0.8;
    ctx.strokeStyle = 'rgba(' + (locked ? '255,236,190' : '200,225,255') + ',' + (0.35 + 0.45 * k) + ')'; ctx.lineWidth = locked ? 3 : 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + dx / d * width * 1.3, a.y + dy / d * width * 1.3); ctx.stroke();
    ctx.restore();
  }
  a.ghosts.forEach(g => { ctx.save(); ctx.globalAlpha = 0.22 * (1 - g.t / 14); drawNaveAngel(Object.assign({}, a, { x: g.x, y: g.y, sword: g.sword, hitFlash: 0 }), t); ctx.restore(); });
  drawNaveAngel(a, t);
}

// one cloud drifting down past them as they rise
function ascPuff(i, seed, sp, a, A, W, H) {
  if (a <= 0) return;
  const span = H + 420, y0 = hash2(i, seed) * span + A.alt * sp, n = Math.floor(y0 / span), y = y0 % span - 210;
  const w = (320 + hash2(i + n * 7, seed + 1) * 260) * (0.6 + sp * 0.5), x = hash2(i + n * 7, seed + 2) * W;
  ctx.save(); ctx.globalAlpha *= Math.min(1, a); ctx.drawImage(forFogPuff(), x - w / 2, y - w * 0.22, w, w * 0.44); ctx.restore();
}
function ascDrawSky(A, p, W, H, t) {
  const i = Math.min(2, Math.floor(p)), k = p - i, c = [0, 1, 2].map(j => ascMix(ASC_SKY[i][j], ASC_SKY[i + 1][j], k));
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c[0]); g.addColorStop(0.55, c[1]); g.addColorStop(1, c[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // stars, once the storm is below them
  const sa = Math.min(1, Math.max(0, p - 0.7));
  if (sa > 0) {
    for (let n = 0; n < 90; n++) { const y = (hash2(n, 31) * H + A.alt * 0.03) % H, tw = 0.5 + 0.5 * Math.sin(t * 0.03 + n * 2.1); ctx.fillStyle = 'rgba(235,240,255,' + sa * (0.25 + 0.6 * tw * hash2(n, 33)) + ')'; const q = n % 11 ? 1.5 : 2.6; ctx.fillRect(hash2(n, 32) * W, y, q, q); }
    // slow curtains of light
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 3; j++) {
      const x = W * (0.2 + j * 0.32) + Math.sin(t * 0.004 + j * 2) * 60, h2 = ctx.createLinearGradient(x - 90, 0, x + 90, 0);
      h2.addColorStop(0, 'rgba(120,110,255,0)'); h2.addColorStop(0.5, ['rgba(110,220,220,', 'rgba(170,120,255,', 'rgba(120,170,255,'][j] + 0.13 * sa + ')'); h2.addColorStop(1, 'rgba(120,110,255,0)');
      ctx.fillStyle = h2; ctx.beginPath(); ctx.moveTo(x - 90, 0); ctx.lineTo(x + 90, 0); ctx.lineTo(x + 50 + Math.sin(t * 0.01 + j) * 40, H); ctx.lineTo(x - 120 + Math.sin(t * 0.013 + j) * 40, H); ctx.fill();
    }
    ctx.restore();
  }
  // the light where all the threads go
  const gone = A.threadsGone || 0, L = (0.12 + p * 0.10) * (1 - gone); retGlow(W * 0.62, -20, H * (0.35 + p * 0.1), '215,225,255', L);   // threadsGone: the Angel is gone (angel.js)
  if (gone < 1) for (let n = 0; n < 11; n++) { const x = (n + 0.5) / 11 * W * 1.5 - W * 0.25; ctx.strokeStyle = 'rgba(225,235,255,' + (0.10 + 0.06 * Math.sin(t * 0.02 + n * 1.7)) * (1 - gone) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(W * 0.62 + (x - W * 0.62) * 0.12, -10); ctx.quadraticCurveTo(x + Math.sin(t * 0.008 + n) * 16, H * 0.5, x, H); ctx.stroke(); }
  for (let n = 0; n < 4; n++) ascPuff(n, 50, 0.22, 0.30, A, W, H);
  for (let n = 0; n < 5; n++) ascDrawRuin(n, A, W, H, t, c[1]);
  for (let n = 0; n < 4; n++) ascPuff(n, 55, 0.5, 0.42 * Math.max(0.35, 1.3 - p * 0.45), A, W, H);
}
// pieces of the cathedral, hauled up on threads farther off: pillars, windows, arches, pews
function ascDrawRuin(n, A, W, H, t, haze) {
  const span = H + 560, y0 = hash2(n, 71) * span + A.alt * 0.34, c = Math.floor(y0 / span), y = y0 % span - 280, r = hash2(n + c * 5, 72);
  const x = (0.08 + 0.84 * ((n * 0.23 + r * 0.4) % 1)) * W, k = Math.floor(hash2(n + c * 5, 73) * 4), sc = 0.7 + r * 0.5;
  ctx.save(); ctx.globalAlpha *= 0.75;
  ctx.strokeStyle = 'rgba(225,235,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 40 * sc); ctx.lineTo(x + 6, -10); ctx.stroke();
  ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.008 + n * 2) * 0.12 + (r - 0.5) * 0.5); ctx.scale(sc, sc);
  const D = '#232838', M = '#3d4458', L = '#5f6880';
  if (k === 0) {                        // a fluted pillar, snapped at both ends
    ctx.fillStyle = M; ctx.beginPath(); ctx.moveTo(-15, -80); ctx.lineTo(-4, -88); ctx.lineTo(6, -78); ctx.lineTo(15, -84); ctx.lineTo(15, 66); ctx.lineTo(4, 76); ctx.lineTo(-5, 68); ctx.lineTo(-15, 78); ctx.fill();
    ctx.fillStyle = L; ctx.fillRect(-12, -76, 4, 142); ctx.fillStyle = D; ctx.fillRect(-2, -78, 3, 144); ctx.fillRect(7, -76, 8, 140);
    ctx.fillStyle = L; ctx.fillRect(-19, 20, 38, 7);
  } else if (k === 1) {                 // a lancet window, its glass still lit
    ctx.fillStyle = M; ctx.beginPath(); ctx.moveTo(-38, 70); ctx.lineTo(-40, -30); ctx.lineTo(-24, -70); ctx.lineTo(4, -92); ctx.lineTo(32, -60); ctx.lineTo(40, -10); ctx.lineTo(30, 72); ctx.lineTo(0, 62); ctx.fill();
    const a = (x0, w, y1, y2, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y2); ctx.lineTo(x0, y1); ctx.quadraticCurveTo(x0, y1 - w, x0 + w / 2, y1 - w * 1.5); ctx.quadraticCurveTo(x0 + w, y1 - w, x0 + w, y1); ctx.lineTo(x0 + w, y2); ctx.fill(); };
    a(-22, 44, -10, 52, '#151a2a'); a(-19, 17, -8, 48, '#7a4a8a'); a(2, 17, -8, 48, '#4a6a9a');
    ctx.fillStyle = '#c8a860'; ctx.fillRect(-19, 14, 17, 10); ctx.fillRect(2, 26, 17, 9); ctx.fillStyle = '#151a2a'; ctx.fillRect(-19, 4, 38, 3); ctx.fillRect(-19, 30, 38, 2);
  } else if (k === 2) {                 // half an arch
    ctx.strokeStyle = M; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(30, 40, 78, Math.PI, Math.PI * 1.52); ctx.stroke();
    ctx.strokeStyle = L; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(30, 40, 86, Math.PI, Math.PI * 1.5); ctx.stroke();
    ctx.strokeStyle = D; ctx.lineWidth = 2; for (let j = 0; j < 6; j++) { const q = Math.PI + j * 0.27 + 0.1; ctx.beginPath(); ctx.moveTo(30 + Math.cos(q) * 67, 40 + Math.sin(q) * 67); ctx.lineTo(30 + Math.cos(q) * 89, 40 + Math.sin(q) * 89); ctx.stroke(); }
  } else {                              // a pew
    ctx.fillStyle = '#3a2c2a'; ctx.fillRect(-44, -22, 88, 20); ctx.fillStyle = '#57423c'; ctx.fillRect(-46, -26, 92, 6); ctx.fillRect(-46, -2, 92, 6);
    ctx.fillStyle = '#2a1f1e'; ctx.fillRect(-46, -26, 7, 46); ctx.fillRect(39, -26, 7, 46);
  }
  ctx.restore();
}

// the piece of the nave they stand on: marble, the crimson runner, two pews, threads at its corners, rubble beneath
function ascDeckW() { return width * 0.78; }
function ascDrawDeck(A, S, y, W, H, t) {
  const R = ascDeckW(), moor = A.phase === 'moor' && !(S && S.kind === 'top'), sway = Math.sin(t * 0.03) * 1.2;
  ctx.save(); ctx.translate(0, sway);
  // the threads that pull it, straining while it is held
  const strain = moor ? Math.sin(t * 0.9) * 1.5 : 0;
  if ((A.threadsGone || 0) < 1) [[10, -10, 0.10], [R * 0.44, -6, 0.30], [R - 12, -8, 0.5]].forEach((q, i) => strLine(W * (0.35 + q[2] * 0.5) , -20, q[0] + strain * (i % 2 ? 1 : -1), y + 4, 0.5 * (1 - (A.threadsGone || 0)), t + i * 30, false));
  // its torn underside, stones trailing off it
  const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#4b5064'); g.addColorStop(1, '#14161f');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, y + 20); ctx.lineTo(R + 4, y + 20);
  for (let i = 0; i <= 10; i++) ctx.lineTo(R + 4 - (R + 14) * i / 10, y + 34 + hash2(i, 81) * 34 * (i % 2 ? 1 : 0.4) + Math.sin(i / 10 * Math.PI) * 44);
  ctx.fill();
  for (let i = 0; i < 6; i++) { const q = (t * 1.4 + i * 37) % 130; ctx.fillStyle = 'rgba(90,96,118,' + (1 - q / 130) + ')'; ctx.fillRect(hash2(i, 83) * R, y + 60 + q, 5 + i % 3 * 2, 5 + i % 3); }
  // the marble floor
  ctx.fillStyle = '#b9bccb'; ctx.fillRect(-10, y, R + 14, 22);
  const tw = 34; for (let i = 0; i * tw < R; i++) { ctx.fillStyle = i % 2 ? '#d9dbe6' : '#8e93a8'; ctx.fillRect(i * tw, y + 3, tw, 13); }
  ctx.fillStyle = '#8e1f30'; ctx.fillRect(-10, y + 6, R - 24, 7); ctx.fillStyle = '#d8b45a'; ctx.fillRect(-10, y + 5, R - 24, 1.5); ctx.fillRect(-10, y + 12.5, R - 24, 1.5);
  ctx.fillStyle = '#eef0f8'; ctx.fillRect(-10, y, R + 14, 2.5); ctx.fillStyle = '#565b70'; ctx.fillRect(-10, y + 17, R + 14, 5);
  ctx.fillStyle = '#14161f'; [0.3, 0.63, 0.9].forEach((q, i) => { ctx.beginPath(); ctx.moveTo(R * q, y); ctx.lineTo(R * q + 5, y + 9); ctx.lineTo(R * q + 1, y + 13); ctx.lineTo(R * q + 8, y + 22); ctx.lineTo(R * q + 4, y + 12); ctx.lineTo(R * q + 8, y + 8); ctx.lineTo(R * q + 3, y); ctx.fill(); });
  // pews behind the people
  [0.36, 0.66].forEach(q => { const x = W * q - 26; ctx.fillStyle = '#3a2618'; ctx.fillRect(x, y - 22, 5, 24); ctx.fillRect(x + 47, y - 22, 5, 24); ctx.fillStyle = '#6a452a'; ctx.fillRect(x + 2, y - 20, 48, 9); ctx.fillStyle = '#8a5f3a'; ctx.fillRect(x, y - 23, 52, 3.5); ctx.fillRect(x, y - 9, 52, 4); });
  // the gallows of a beam that holds the bell out over the edge
  ctx.save(); ctx.translate(0, (1 - A.deckK) * H);
  const Q = ascRope(), gone = A.bellY > 0;
  if ((moor && A.deckK > 0) || A.bellV > 0 || (gone && A.dist < 260)) {
    const fall = gone ? Math.max(0, A.dist - 60) * 1.2 : 0, px = R - 16;
    ctx.save(); ctx.translate(0, fall);
    ctx.fillStyle = '#241811'; ctx.fillRect(px - 7, Q.y0 - 8, 14, y - Q.y0 + 10); ctx.fillRect(px - 14, Q.y0 - 8, Q.x - px + 30, 12);
    ctx.fillStyle = '#5a3d26'; ctx.fillRect(px - 5, Q.y0 - 6, 5, y - Q.y0 + 6); ctx.fillRect(px - 12, Q.y0 - 6, Q.x - px + 26, 4);
    ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(px, Q.y0 + 34); ctx.lineTo(px + (Q.x - px) * 0.7, Q.y0); ctx.stroke();
    ctx.restore();
    if (!gone) ascDrawRope(Q.x, Q.y0, Q.y1, A, t);
    else ascRopeSeg(Q.x, Q.y0 + fall, Math.max(Q.y0 + 6, A.cutY || Q.y0 + 40) + fall);
    if (A.bellY < H) ascDrawBell(Q.x + (gone ? 0 : Math.sin(t * 0.04) * 1.5), Q.y1 + A.bellY, 1.5, gone ? A.bellY * 0.002 : Math.sin(t * 0.04) * 0.04);
  }
  ctx.restore(); ctx.restore();
  // everyone aboard
  const top = S && S.kind === 'top';
  A.riders.slice().sort((a, b) => a.row - b.row).forEach(r => {
    const x = r.dx === undefined ? r.x : r.dx, ry = r.y + sway + (A.deckK < 1 ? 260 * (1 - A.deckK) : 0), joy = r.joy > 0 ? -Math.abs(Math.sin(r.t * 0.2)) * 6 : 0;
    const pose = r.st === 'jump' ? 'run' : top ? (r.seed % 2 ? 'crouch' : 'stand') : 'stand';
    rcDrawPerson(x, ry + joy, r.seed % 3 || top ? 1 : -1, r.kind, pose, r.t * 0.2, r.pal, 1.9, { seed: r.seed, t: r.t });
  });
  if (A.pulse > 0) retGlow(R * 0.5, y, 140, '255,220,140', A.pulse / 24 * 0.35);
}
function ascRopeSeg(x, y0, y1) {
  ctx.fillStyle = '#1c130c'; ctx.fillRect(x - 5, y0, 10, y1 - y0);
  ctx.fillStyle = '#b08a52'; ctx.fillRect(x - 3.5, y0, 7, y1 - y0);
  ctx.strokeStyle = '#6a4c28'; ctx.lineWidth = 2; ctx.beginPath(); for (let y = y0 + 2; y < y1 - 6; y += 8) { ctx.moveTo(x - 3.5, y + 5); ctx.lineTo(x + 3.5, y); } ctx.stroke();
}
function ascDrawRope(x, y0, y1, A, t) {
  const k = 1 - A.rope / ASC_ROPE_HP;
  ascRopeSeg(x, y0, y1);
  if (k > 0) { const cy = A.cutY || (y0 + y1) / 2; retGlow(x, cy, 40, '255,150,60', 0.3 + k * 0.5); drawFlame(x, cy + 8, 12 + k * 14, 22 + k * 20, t, 0.9); }
  else if (state !== 'RETURN') {        // arrows, until he starts burning it
    const a = 0.55 + 0.45 * Math.sin(t * 0.12), cy = (y0 + y1) / 2;
    ctx.strokeStyle = 'rgba(255,224,138,' + a + ')'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    [30, 44].forEach(d => { const q = x - d + Math.sin(t * 0.12) * 4; ctx.beginPath(); ctx.moveTo(q - 7, cy - 10); ctx.lineTo(q + 3, cy); ctx.lineTo(q - 7, cy + 10); ctx.stroke(); });
  }
}
function ascDrawBell(x, y, sc, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(sc, sc);
  const shape = o => { ctx.beginPath(); ctx.moveTo(-8 - o, -2 - o); ctx.quadraticCurveTo(-15 - o, 8, -15 - o, 22); ctx.quadraticCurveTo(-17 - o, 34, -25 - o, 40 + o); ctx.lineTo(25 + o, 40 + o); ctx.quadraticCurveTo(17 + o, 34, 15 + o, 22); ctx.quadraticCurveTo(15 + o, 8, 8 + o, -2 - o); ctx.fill(); };
  ctx.fillStyle = '#1c140a'; ctx.beginPath(); ctx.arc(0, 43, 7, 0, Math.PI * 2); ctx.fill(); shape(2);
  const g = ctx.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#6a4a1c'); g.addColorStop(0.3, '#e8c46a'); g.addColorStop(0.55, '#b0822e'); g.addColorStop(1, '#4a3212');
  ctx.fillStyle = g; shape(0);
  ctx.fillStyle = 'rgba(60,38,10,0.7)'; ctx.fillRect(-15, 20, 30, 2); ctx.fillRect(-18, 31, 36, 2);
  ctx.strokeStyle = 'rgba(60,38,10,0.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 12, 6, 3.4, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = 'rgba(60,38,10,0.8)'; ctx.fillRect(-1, 10, 2, 8);   // the weeping eye
  ctx.strokeStyle = '#4a3212'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -6, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

// ---- what comes down past them ----
function ascDrawObs(o, A, W, gY, t) {
  if (o.k === 'slant') {
    const y0 = ascSlantY(o, -10), y1 = ascSlantY(o, W + 10);
    if (!o.cut) { strLine(-10, y0, W + 10, y1, 1, t + o.seed, o.hp < 2); retGlow(W - 12, ascSlantY(o, W - 12), 26, '255,210,130', 0.35 + 0.2 * Math.sin(t * 0.15)); return; }
    const k = 1 - o.cut, xl = -10 + (o.cx + 10) * k, xr = W + 10 - (W + 10 - o.cx) * k;
    strLine(-10, y0, xl, ascSlantY(o, xl) + o.cut * 40, k, t, true); strLine(xr, ascSlantY(o, xr) + o.cut * 40, W + 10, y1, k, t, true);
  } else if (o.k === 'slab') {
    const y = o.y, w = o.w;
    ctx.save();
    strLine(w * 0.35, -20, w * 0.35, y - 14, 0.5, t, false);
    ctx.fillStyle = '#14161f'; ctx.beginPath(); ctx.moveTo(-10, y - 19); ctx.lineTo(w - 4, y - 19); ctx.lineTo(w + 3, y - 6); ctx.lineTo(w - 6, y + 8); ctx.lineTo(w - 16, y + 24); ctx.lineTo(w * 0.6, y + 17); ctx.lineTo(w * 0.36, y + 26); ctx.lineTo(-10, y + 18); ctx.fill();
    ctx.fillStyle = '#6a7088'; ctx.beginPath(); ctx.moveTo(-10, y - 8); ctx.lineTo(w - 2, y - 8); ctx.lineTo(w - 9, y + 6); ctx.lineTo(w - 19, y + 20); ctx.lineTo(w * 0.6, y + 13); ctx.lineTo(w * 0.36, y + 22); ctx.lineTo(-10, y + 14); ctx.fill();
    for (let i = 0; i * 34 < w - 6; i++) { ctx.fillStyle = i % 2 ? '#d9dbe6' : '#8e93a8'; ctx.fillRect(i * 34, y - 16, Math.min(34, w - 6 - i * 34), 8); }
    // which way is out
    if (y < dragon.y) {                 // gold arrows at his own height once it is time to boost
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.2); wizArrow(w + 26, y, 1, 0, true); wizArrow(w + 42, y, 1, 0, true);
      if (dragon.y - y < 215) { ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 0.5); ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; [0, 18, 36].forEach(d => { const q = dragon.x + 48 + d + Math.sin(t * 0.3) * 4; ctx.beginPath(); ctx.moveTo(q - 6, dragon.y - 11); ctx.lineTo(q + 5, dragon.y); ctx.lineTo(q - 6, dragon.y + 11); ctx.stroke(); }); }
    }
    ctx.restore();
  } else if (o.k === 'cocoon') {
    const sw = Math.sin(t * 0.05 + o.seed) * 0.08, sc = o.kind === 'child' ? 0.8 : 1;
    strLine(o.x, -20, o.x, o.y - 30, 0.8, t + o.seed, o.hp < 2);
    ctx.save(); ctx.translate(o.x, o.y - 30); ctx.rotate(sw); ctx.scale(sc, sc);
    retGlow(0, 30, 50, '255,220,160', 0.30 + 0.12 * Math.sin(t * 0.1));
    ctx.fillStyle = '#2a3044'; ctx.beginPath(); ctx.ellipse(0, 30, 19, 35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dfe5f2'; ctx.beginPath(); ctx.ellipse(0, 30, 16.5, 32.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a9b2cc'; ctx.beginPath(); ctx.ellipse(6, 33, 10, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#c8d0e2'; ctx.beginPath(); ctx.ellipse(1, 32, 12, 29, 0, 0, Math.PI * 2); ctx.fill();
    // somebody's sleeping face in the silk
    ctx.fillStyle = ['#e0b08c', '#c68a62', '#8a5a3c', '#f0cba8'][o.seed % 4]; ctx.fillRect(-7, 11, 14, 13); ctx.fillStyle = ['#3a2a1a', '#7a4a22', '#cfcac2', '#20180f'][o.seed % 4]; ctx.fillRect(-7, 9, 14, 4);
    ctx.fillStyle = '#2a2030'; ctx.fillRect(-4.5, 17, 3, 1.4); ctx.fillRect(1.8, 17, 3, 1.4); ctx.fillRect(-1.5, 21, 3, 1);
    ctx.strokeStyle = '#f6f9ff'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i < 6; i++) { const y = 26 + i * 6, w = 15.5 - Math.max(0, i - 2) * 2.2; ctx.moveTo(-w, y); ctx.quadraticCurveTo(0, y + 7, w, y - 3); } ctx.moveTo(-14, 13); ctx.lineTo(13, 6); ctx.stroke();
    ctx.restore();
  } else if (o.k === 'bell') {
    const tx = W * 0.46;
    if (!o.cut) { strLine(tx, Math.min(-20, o.y), tx, o.y, 0.7, t, false); strLine(tx, o.y, o.bx, o.by - 16, 1, t, o.hp < 2); }
    else if (o.cut < 1) strLine(tx, -20, o.cx, o.cy, 1 - o.cut, t, true);
    ascDrawBell(o.bx, o.by - 18, 1, o.cut ? o.cut * 0.2 : Math.atan2(tx - o.bx, o.by - o.y));
  } else if (o.k === 'tear') {
    if (o.warn > 0) {                   // where it will fall
      const k = 1 - o.warn / 44, g = ctx.createLinearGradient(o.x - 16, 0, o.x + 16, 0); g.addColorStop(0, 'rgba(170,210,255,0)'); g.addColorStop(0.5, 'rgba(170,210,255,' + (0.15 + 0.25 * k) + ')'); g.addColorStop(1, 'rgba(170,210,255,0)');
      ctx.fillStyle = g; ctx.fillRect(o.x - 16, 0, 32, gY - 30); retGlow(o.x, 6, 30, ASC_BLUE, 0.5 + 0.4 * k); return;
    }
    retGlow(o.x, o.y, 34, ASC_BLUE, 0.6);
    const drop = (r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI); ctx.quadraticCurveTo(o.x - r, o.y - r * 1.1, o.x, o.y - r * 2.5); ctx.quadraticCurveTo(o.x + r, o.y - r * 1.1, o.x + r, o.y); ctx.fill(); };
    drop(13, '#2a4a7a'); drop(10.5, '#9cc8ff'); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(o.x - 4, o.y - 2, 2.4, 4.4, 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (o.k === 'heart') retDrawHeart(o.x, o.y, o.t);
}
function ascDrawNeedle(o, W, t) {
  if (o.t <= 58) {                      // its line: it follows him, then holds still
    const lock = o.t >= 38; ctx.save(); ctx.setLineDash([10, 8]); ctx.lineDashOffset = t * 2; ctx.lineWidth = lock ? 3 : 1.6; ctx.strokeStyle = lock ? 'rgba(255,140,150,' + (0.6 + 0.4 * Math.sin(t * 0.8)) + ')' : 'rgba(200,220,255,0.6)';
    ctx.beginPath(); ctx.moveTo(0, o.ny); ctx.lineTo(W, o.ny); ctx.stroke(); ctx.restore();
    retGlow(W - 4, o.ny, 26, lock ? '255,140,150' : ASC_BLUE, 0.7);
  }
  const x = o.t < 58 ? W - 24 + (o.t < 38 ? 30 - o.t * 0.6 : 8 + (o.t - 38) * 0.6) : o.x;
  ctx.save(); ctx.strokeStyle = 'rgba(238,246,255,0.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 104, o.ny); ctx.quadraticCurveTo(x + 170, o.ny + Math.sin(t * 0.3) * 16, W + 160, o.ny - 40); ctx.stroke();
  ctx.fillStyle = '#1a2238'; ctx.beginPath(); ctx.moveTo(x - 14, o.ny); ctx.lineTo(x + 84, o.ny - 6); ctx.quadraticCurveTo(x + 112, o.ny - 8, x + 112, o.ny); ctx.quadraticCurveTo(x + 112, o.ny + 8, x + 84, o.ny + 6); ctx.fill();
  ctx.fillStyle = '#cfd9ea'; ctx.beginPath(); ctx.moveTo(x - 9, o.ny); ctx.lineTo(x + 84, o.ny - 4); ctx.quadraticCurveTo(x + 109, o.ny - 5.5, x + 109, o.ny); ctx.quadraticCurveTo(x + 109, o.ny + 5.5, x + 84, o.ny + 4); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 14, o.ny - 1.6, 66, 1.4); ctx.fillStyle = '#1a2238'; ctx.beginPath(); ctx.ellipse(x + 97, o.ny, 7, 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---- the top: the Angel herself, vast, behind Clement ----
function ascDrawAngel(A, W, gY, t, o) {   // o (the last fight, render-angel.js): x, y, u, crack, broke, hit
  o = o || {};
  const k = A.top, op = A.open || 0, x = o.x !== undefined ? o.x : W * 0.62, y = (o.y !== undefined ? o.y : gY * 0.30 + Math.sin(t * 0.018) * 5) + (1 - k) * -gY * 0.5, u = o.u || Math.min(W / 390, gY / 620) * 1.05;
  ctx.save(); ctx.globalAlpha = k;
  retGlow(x, y, 330 * u, '190,205,255', 0.35 + op * 0.25);
  ctx.translate(x, y); ctx.scale(u, u);
  // wings of long pale feathers that open across the whole sky
  for (let sd = -1; sd <= 1; sd += 2) for (let i = 10; i >= 0; i--) {
    const a = (-0.95 + i * 0.17 + (1 - op) * (0.75 - i * 0.02)) + Math.sin(t * 0.02 + i * 0.35) * 0.03, l = (215 + Math.sin(i * 0.33) * 85) * (0.72 + 0.28 * op);
    ctx.save(); ctx.scale(sd, 1); ctx.translate(26, 34); ctx.rotate(a);
    ctx.fillStyle = '#39415e'; ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(l * 0.6, -24, l, 2); ctx.quadraticCurveTo(l * 0.6, 22, 0, 12); ctx.fill();
    ctx.fillStyle = ['#b7c0da', '#cdd5ea', '#a6b0ce'][i % 3]; ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(l * 0.6, -21, l - 5, 2); ctx.quadraticCurveTo(l * 0.6, 17, 0, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(70,80,115,0.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(8, 0); ctx.quadraticCurveTo(l * 0.6, -6, l - 12, 2); ctx.stroke();
    if (op > 0.2 && i % 2 === 0) {      // eyes that open along them
      const ex = l * 0.66, o2 = Math.min(1, (op - 0.2) / 0.5) * (Math.sin(t * 0.03 + i * 2 + sd) > -0.93 ? 1 : 0.1);
      ctx.fillStyle = '#1c2340'; ctx.beginPath(); ctx.ellipse(ex, -2, 11, 6.5 * o2 + 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#a8d0ff'; ctx.beginPath(); ctx.arc(ex, -2, 5 * o2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#0c1020'; ctx.beginPath(); ctx.arc(ex, -2, 2.2 * o2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // the veil and robe, falling away into threads
  const g = ctx.createLinearGradient(0, -90, 0, 330); g.addColorStop(0, '#e9edf8'); g.addColorStop(0.35, '#97a2c4'); g.addColorStop(1, 'rgba(60,66,100,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -98); ctx.bezierCurveTo(-64, -96, -66, -20, -62, 30); ctx.bezierCurveTo(-72, 90, -100, 200, -122, 330); ctx.lineTo(122, 330); ctx.bezierCurveTo(100, 200, 72, 90, 62, 30); ctx.bezierCurveTo(66, -20, 64, -96, 0, -98); ctx.fill();
  ctx.strokeStyle = 'rgba(70,80,120,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = -3; i <= 3; i++) { ctx.moveTo(i * 15, 50); ctx.quadraticCurveTo(i * 22 + Math.sin(t * 0.02 + i) * 5, 150, i * 34, 280); } ctx.stroke();
  // what is under the mask: tentacles of sick green, curling out from behind it, ringed with suckers
  if (op > 0) for (let i = 0; i < 9; i++) {
    const f = i / 8 * 2 - 1, a = Math.PI * (0.05 + i * 0.1125), r = hash2(i, 431);
    weepTentacle(Math.cos(a) * 28, 12 + Math.sin(a) * 34, a + f * 0.25, (70 + r * 50) * op, 13 - Math.abs(f) * 3, (f < 0 ? 1 : -1) * (2.2 + r * 1.8), i * 1.7, t);
  }
  // the mask: cracked porcelain, gold in the cracks
  ctx.fillStyle = '#59617f'; ctx.beginPath(); ctx.ellipse(0, 0, 46, 62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.ellipse(-1, -1, 43, 59, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(150,155,185,0.45)'; ctx.beginPath(); ctx.ellipse(13, 5, 28, 49, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.ellipse(-6, -1, 31, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d8a83e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20, -52); ctx.lineTo(12, -36); ctx.lineTo(20, -24); ctx.lineTo(13, -12); ctx.moveTo(12, -36); ctx.lineTo(2, -30); ctx.moveTo(-40, 18); ctx.lineTo(-28, 22); ctx.lineTo(-24, 36); ctx.stroke();
  for (let sd = -1; sd <= 1; sd += 2) {
    const ex = sd * 17, eo = 2 + op * 8;
    ctx.fillStyle = '#20263e'; ctx.beginPath(); ctx.ellipse(ex, -6, 12, eo, sd * 0.14, 0, Math.PI * 2); ctx.fill();
    if (op > 0.1) { retGlow(ex, -6, 30 * op, '170,215,255', 0.9); ctx.fillStyle = '#d8ecff'; ctx.beginPath(); ctx.arc(ex, -6, 6 * op, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#0c1020'; ctx.fillRect(ex - 1.2, -6 - 5 * op, 2.4, 10 * op); }
    ctx.strokeStyle = '#6f7796'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ex - 12, -20 - sd * 3); ctx.quadraticCurveTo(ex, -25, ex + 12, -20 + sd * 3); ctx.stroke();
    ctx.fillStyle = 'rgba(140,195,255,0.85)'; ctx.fillRect(ex - 2, 0, 4, 34); const d = (t * 0.9 + (sd + 1) * 35) % 120; ctx.globalAlpha = k * (1 - d / 120); ctx.beginPath(); ctx.ellipse(ex, 36 + d * 1.6, 3.5, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = k;
  }
  ctx.strokeStyle = '#a9a8b4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-1, 2); ctx.lineTo(-5, 18); ctx.lineTo(2, 19); ctx.stroke();
  ctx.fillStyle = '#8a5a68'; ctx.beginPath(); ctx.ellipse(0, 33, 10, 2.6 + op * 1.5, 0, 0, Math.PI * 2); ctx.fill();
  if (o.crack || o.hit || o.broke) angDrawMaskCracks(o, t);    // render-angel.js
  // a halo of needles
  ctx.strokeStyle = 'rgba(232,206,130,0.95)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -30, 78, 78, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  for (let i = 0; i < 11; i++) { const a = Math.PI * (1.1 + i * 0.08); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 78, -30 + Math.sin(a) * 78); ctx.lineTo(Math.cos(a) * (96 + (i % 2) * 14), -30 + Math.sin(a) * (96 + (i % 2) * 14)); ctx.stroke(); }
  ctx.restore();
}
// one of the Angel's tentacles (drawn like Nyarlathotep's, render-pool.js, in her colors): it leaves (x, y) along a,
// sways, and curls in on itself toward the tip (curl: radians, its sign the way it turns)
function weepTentacle(x, y, a, len, w, curl, ph, t) {
  const n = 22, pts = [];
  for (let i = 0; i <= n; i++) {
    const v = i / n, h = a + curl * v * v * v + Math.sin(v * 5 - t * 0.05 + ph) * 0.45 * v + Math.sin(t * 0.03 + ph * 2) * 0.16;
    pts.push({ x: x, y: y });
    x += Math.cos(h) * len / n; y += Math.sin(h) * len / n;
  }
  weepTentacleAlong(pts, w, 1, curl < 0 ? -1 : 1);
}
// fills a tentacle along pts (w0 wide at the root to w1 at the tip): dark green flesh, a pale sheen down its back,
// and ringed suckers on the inside of its curl (sd: which side)
function weepTentacleAlong(pts, w0, w1, sd) {
  const n = pts.length - 1, wAt = v => w1 + (w0 - w1) * Math.pow(1 - v, 0.9);
  const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; return { x: -dy / d, y: dx / d }; };
  ctx.save();
  ctx.fillStyle = '#0e1d17'; nyarTentacle(pts, w0 + 2, w1 + 1, false, 0.9);       // a dark rim
  ctx.fillStyle = '#25443a'; nyarTentacle(pts, w0, w1, false, 0.9);
  ctx.fillStyle = 'rgba(140,215,170,0.45)';                                       // the sheen, on the outside of the curl
  nyarTentacle(pts.map((p, i) => { const N = nrm(i), o = -sd * wAt(i / n) * 0.26; return { x: p.x + N.x * o, y: p.y + N.y * o }; }), w0 * 0.24, 0.4, false, 0.9);
  for (let i = 2; i < n - 2; i += 2) {
    const ww = wAt(i / n), r = ww * 0.18, N = nrm(i), o = sd * ww * 0.25;
    if (r < 0.7) break;
    const px = pts[i].x + N.x * o, py = pts[i].y + N.y * o;
    ctx.fillStyle = 'rgba(200,245,205,0.85)'; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10241a'; ctx.beginPath(); ctx.arc(px, py, r * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function ascDrawClement(A, s, W, gY, t) {
  const k = A.top, op = A.open || 0, x = W * 0.66, y = gY * 0.80 + (1 - k) * -gY * 0.6 + Math.sin(t * 0.04) * 4, sc = 0.95;
  [[-25, -70], [25, -70], [0, -74]].forEach((q, i) => strLine(W * 0.62 + (i - 1) * 60, gY * 0.30 * k - 20, x + q[0] * sc, y + q[1] * sc, 0.85 * k, t + i * 40, false));
  drawClemTentacles(x, y - 66, 50 + 40 * op, 0.35 + 0.65 * op, t, 0.8, 7);
  drawClement(x, y, k, true);
}
