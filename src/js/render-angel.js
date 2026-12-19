// render-angel.js — the last fight (angel.js): Clement on his threads, the Angel that Weeps, and the dawn after.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
// The sky, the floor and its riders, the tears and needles and the Angel herself are the climb's (render-ascent.js).

function drawAngelFight(R, S, s) {
  const A = R.asc, G = R.ang, W = width, H = height, gY = retFloorY(), t = G.t, deck = ascDeckY();
  ascDrawSky(A, 3, W, H, t);
  if (G.dawn > 0) angDrawDawn(G.dawn, W, H);
  // the Angel, behind everything
  if (G.gone < 1) {
    const B = angBody();
    ctx.save(); ctx.globalAlpha = 1 - G.gone;
    ascDrawAngel(A, W, gY, t, { x: B.x, y: B.y, u: B.u, crack: G.crack, broke: G.broke, hit: G.hit });
    if (G.part === 2 || G.ak > 0) angDrawEyes(G, t);
    ctx.restore();
  }
  // Clement's threads and the climb's tears
  if (G.part === 1 || (S && S.kind === 'fallen' && retStep().act === 'drop')) angDrawThreads(G, t);
  A.obs.forEach(o => { if (o.k === 'tear') ascDrawObs(o, A, W, gY, t); });
  ascDrawDeck(A, S && S.kind === 'end' && G.gone >= 1 ? null : { kind: 'top' }, deck, W, H, t);
  angDrawClement(G, t);
  if (G.lash) angDrawLash(G, G.lash, t);
  if (G.hand) angDrawHand(G.hand, t);
  G.hearts.forEach(h => retDrawHeart(h.x, h.y, h.t));
  G.spells.forEach(p => angDrawSpell(p, t));
  drawDragon(dragon.x, dragon.y);
  if (state === 'PLAYING' || G.mk > 0.05) drawDragonMirror(G.mk, t);
  A.obs.forEach(o => { if (o.k === 'needle') ascDrawNeedle(o, W, t); });
  drawParticles();
  if (G.snow.length) angDrawSnow(G, t);
  if (G.flash > 0.02) { ctx.fillStyle = 'rgba(235,242,255,' + G.flash * 0.6 + ')'; ctx.fillRect(0, 0, W, H); }
  if (state === 'PLAYING') angDrawBar(G, W);
}

// dawn coming up under them as the floor drifts down
function angDrawDawn(k, W, H) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(70,90,150,' + 0.7 * k + ')'); g.addColorStop(0.45, 'rgba(230,140,150,' + 0.75 * k + ')'); g.addColorStop(0.8, 'rgba(255,190,110,' + 0.85 * k + ')'); g.addColorStop(1, 'rgba(255,230,160,' + 0.9 * k + ')');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  retGlow(W * 0.7, H * 0.86, H * 0.55, '255,214,140', 0.6 * k);
  ctx.fillStyle = 'rgba(255,236,190,' + k + ')'; ctx.beginPath(); ctx.arc(W * 0.7, H * 0.86 + (1 - k) * 80, 34, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) { const y = H * (0.6 + i * 0.07); ctx.fillStyle = 'rgba(255,226,200,' + 0.22 * k + ')'; ctx.fillRect(0, y, W, 4 + i * 2); }
  ctx.restore();
}

// the mask's cracks, the flash where it is hurt, and the dark behind it once it breaks (called from ascDrawAngel)
function angDrawMaskCracks(o, t) {
  ctx.save();
  if (o.hit) { ctx.fillStyle = 'rgba(255,255,255,' + o.hit / 14 + ')'; ctx.beginPath(); ctx.ellipse(-1, -1, 43, 59, 0, 0, Math.PI * 2); ctx.fill(); }
  const c = o.crack || 0;
  if (c > 0) {
    ctx.strokeStyle = 'rgba(255,214,120,' + Math.min(1, c * 2) + ')'; ctx.lineWidth = 2.5; ctx.shadowColor = 'rgba(255,220,140,1)'; ctx.shadowBlur = 10 * c;
    const lines = [[[0, -58], [-6, -30], [4, -12], [-3, 10], [6, 34], [0, 58]], [[-4, -30], [-26, -26], [-40, -10]], [[4, -12], [24, -4], [42, 6]], [[-3, 10], [-22, 24], [-34, 44]], [[6, 34], [26, 44]]];
    lines.forEach((L, j) => { const n = Math.max(0, Math.min(L.length - 1, Math.floor(c * 1.6 * L.length) - j)); if (n < 1) return; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (let i = 1; i <= n; i++) ctx.lineTo(L[i][0], L[i][1]); ctx.stroke(); });
    ctx.shadowBlur = 0;
  }
  if (o.broke) {                          // the two halves fall away: behind them only the dark and the stars
    ctx.fillStyle = '#04040c'; ctx.beginPath(); ctx.ellipse(0, 0, 44, 60, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(220,230,255,' + (0.4 + 0.5 * Math.sin(t * 0.05 + i)) + ')'; ctx.fillRect(Math.sin(i * 2.3) * 30, Math.cos(i * 1.7) * 44, 2, 2); }
    retGlow(0, 0, 70, '170,215,255', 0.4);
  }
  ctx.restore();
}

// the eyes that open in her wings: the places to burn
function angDrawEyes(G, t) {
  const u = angBody().u;
  G.eyes.forEach((e, i) => {
    const p = angEyePos(i), r = 17 * u, o = e.blind ? 0 : e.open;
    ctx.save(); ctx.translate(p.x, p.y);
    if (e.blind) {                        // burned shut: a black weal, weeping black
      ctx.fillStyle = '#1a1018'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(30,20,30,0.85)'; ctx.fillRect(-1.5, 0, 3, r * 1.4);
      ctx.strokeStyle = 'rgba(255,150,80,' + (0.3 + 0.2 * Math.sin(t * 0.2 + i)) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore(); return;
    }
    if (o > 0.05) {
      ctx.fillStyle = 'rgba(57,65,94,' + Math.min(1, o * 2) + ')'; ctx.beginPath(); ctx.ellipse(0, 0, r + 3, 3 + o * r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      retGlow(0, 0, r * 2.4, e.hit ? '255,170,140' : '170,215,255', 0.5 * o);
      ctx.fillStyle = '#eef2fb'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.62 * o, 0, 0, Math.PI * 2); ctx.fill();
      const dmg = e.dmg / ANG_EYE_BLIND, look = Math.atan2(dragon.y - p.y, dragon.x - p.x);
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.62 * o, 0, 0, Math.PI * 2); ctx.clip();
      const ix = Math.cos(look) * r * 0.3, iy = Math.sin(look) * r * 0.18;
      ctx.fillStyle = dmg > 0.01 ? 'rgb(' + Math.round(150 + 105 * dmg) + ',' + Math.round(200 - 120 * dmg) + ',' + Math.round(255 - 150 * dmg) + ')' : '#a8d0ff';
      ctx.beginPath(); ctx.arc(ix, iy, r * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0c1020'; ctx.fillRect(ix - r * 0.09, iy - r * 0.42, r * 0.18, r * 0.84);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(ix - r * 0.18, iy - r * 0.16, r * 0.1, 0, Math.PI * 2); ctx.fill();
      if (dmg > 0.2) { ctx.strokeStyle = 'rgba(200,40,50,' + dmg + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.3 + i; ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.5); ctx.lineTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.32); } ctx.stroke(); }
      ctx.restore();
      // a tear running from it
      const d = (t * 0.8 + i * 23) % 90; ctx.fillStyle = 'rgba(160,205,255,' + 0.8 * o * (1 - d / 90) + ')'; ctx.beginPath(); ctx.ellipse(r * 0.2, r * 0.5 + d * 0.6, 2.2, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      // the mark that says burn here
      if (state === 'PLAYING' && o > 0.5) {
        ctx.save(); ctx.rotate(t * 0.04); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,210,120,' + (0.55 + 0.35 * Math.sin(t * 0.2)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        ctx.fillStyle = 'rgba(255,210,120,0.85)';
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + t * 0.04, q = r + 16 + Math.sin(t * 0.25) * 3; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(q + 7, -4); ctx.lineTo(q + 7, 4); ctx.fill(); ctx.restore(); }
      }
    } else {
      ctx.strokeStyle = 'rgba(200,215,245,0.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-r * 0.7, 0); ctx.quadraticCurveTo(0, r * 0.25, r * 0.7, 0); ctx.stroke();   // shut: only a seam
    }
    ctx.restore();
  });
}

// Clement's threads: from the Angel's hidden fingers above, down to his shoulders and head
function angDrawThreads(G, t) {
  for (let i = 0; i < G.threads.length; i++) {
    const E = angThreadEnds(i), th = E.th;
    if (!th.cut) { strLine(E.x0, E.y0, E.x1, E.y1, 1, t + i * 40, th.hot > 0 || th.hp < ANG_THREAD_HP * 0.35); strLine(E.x0 + 1, E.y0, E.x1 + 1, E.y1, 0.6, t + i * 40 + 20, false); retGlow(E.x1, E.y1, 14, th.hot > 0 ? '255,190,110' : '220,235,255', 0.8); if (th.hp < ANG_THREAD_HP) angThreadBurn(E, th, t); continue; }
    if (th.cut >= 1) continue;
    // the cut ends: the top whips up and away, the bottom goes slack
    const k = th.cut, cx = th.cx === undefined ? (E.x0 + E.x1) / 2 : th.cx, cy = th.cy === undefined ? (E.y0 + E.y1) / 2 : th.cy;
    strLine(E.x0, E.y0, cx + (E.x0 - cx) * k, cy + (E.y0 - cy) * k - k * 60, 1 - k, t, true);
    strLine(E.x1, E.y1, cx + (E.x1 - cx) * k * 0.7, cy + 40 * k, 1 - k, t, true);
  }
}
function angThreadBurn(E, th, t) {          // embers along a scorched thread
  const k = 1 - th.hp / ANG_THREAD_HP;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 3 + k * 5; j++) { const q = hash2(j, 51 + Math.floor(t / 9)), x = E.x0 + (E.x1 - E.x0) * q, y = E.y0 + (E.y1 - E.y0) * q; ctx.fillStyle = 'rgba(255,' + (140 + j * 12) + ',60,' + (0.3 + 0.5 * k) + ')'; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); }
  ctx.restore();
}
function angDrawClement(G, t) {
  const S = ret.scene, end = S && S.kind === 'end';
  const x = G.cx, y = G.cy, hx = x, hy = y - 66;
  ctx.save();
  ctx.translate(x, y - 40); ctx.rotate(G.tilt); ctx.translate(-x, -(y - 40));
  if (G.part === 1) retGlow(x, y - 40, 70, '190,170,255', 0.25 + (G.hit ? 0.2 : 0));
  // the tentacles out of his head draw back once he is cut down
  const tk = Math.max(0, 1 - G.kneel * (end ? 1 : 0.7));
  drawClemTentacles(hx, hy, (50 + 40 * tk) * Math.max(0.2, tk), tk, t, 0.8, 7);
  if (G.kneel > 0) { ctx.translate(x, y); ctx.scale(1, 1 - 0.14 * G.kneel); ctx.translate(-x, -y); }
  drawClement(x, y, 1, G.part === 1 && G.cast > 0.5);
  ctx.restore();
}
function angDrawLash(G, L, t) {
  const H = angClemHead(), W = width;
  if (L.t < 70) {                         // its line: it follows him, then holds still
    const lock = L.t >= 44, ex = H.x + L.ux * (Math.hypot(L.tx - H.x, L.ty - H.y) + 80), ey = H.y + L.uy * (Math.hypot(L.tx - H.x, L.ty - H.y) + 80);
    ctx.save(); ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 2; ctx.lineWidth = lock ? 3 : 1.6;
    ctx.strokeStyle = lock ? 'rgba(255,140,150,' + (0.6 + 0.4 * Math.sin(t * 0.8)) + ')' : 'rgba(200,255,220,0.6)';
    ctx.beginPath(); ctx.moveTo(H.x, H.y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.restore();
    retGlow(H.x, H.y, 26, lock ? '255,140,150' : '150,255,200', 0.6);
    return;
  }
  if (L.len < 2) return;
  const n = 14, a = Math.atan2(L.uy, L.ux), px = -L.uy, py = L.ux;
  ctx.save(); ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass ? '#5f8a72' : '#1f3328'; ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const k = i / n, w = Math.sin(k * 9 - t * 0.5) * 8 * k, x = H.x + L.ux * L.len * k + px * w, y = H.y + L.uy * L.len * k + py * w;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.lineWidth = pass ? 5 : 10; ctx.stroke();
  }
  ctx.fillStyle = '#c8e8d0';
  for (let i = 2; i < n; i += 2) { const k = i / n, w = Math.sin(k * 9 - t * 0.5) * 8 * k; ctx.beginPath(); ctx.arc(H.x + L.ux * L.len * k + px * (w + 3), H.y + L.uy * L.len * k + py * (w + 3), 1.8, 0, Math.PI * 2); ctx.fill(); }
  if (L.cut) { ctx.fillStyle = '#ffb45e'; ctx.beginPath(); ctx.arc(H.x + L.ux * L.len, H.y + L.uy * L.len, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function angDrawHand(Hd, t) {
  const lock = Hd.t >= 70;
  // the ring: it follows him, then holds
  if (Hd.t < 140) {
    ctx.save(); ctx.setLineDash([8, 6]); ctx.lineDashOffset = t * 1.5; ctx.lineWidth = lock ? 3 : 2;
    ctx.strokeStyle = lock ? 'rgba(255,140,150,' + (0.6 + 0.4 * Math.sin(t * 0.7)) + ')' : 'rgba(220,230,255,0.65)';
    ctx.beginPath(); ctx.arc(Hd.tx, Hd.ty, 46, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    if (lock) retGlow(Hd.tx, Hd.ty, 60, '255,140,150', 0.25);
  }
  if (Hd.y > -250) { ctx.save(); ctx.translate(Hd.tx, Hd.y); ctx.scale(0.72, 0.72); strDrawHand(0, -80, lock ? 1 : 0, t, 24, false); ctx.restore(); }
}
function angDrawSpell(p, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (p.ref) {                            // turned back by the mirror: gold and violet
    sdGlow(p.x, p.y, 40, '255,210,140', 0.6); sdSigil(p.x, p.y, 16, t * 0.2, 0.9, SD_VIOLET);
    ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
  } else if (p.k === 'sphere') {          // Clement's: a sphere of colors turning over each other
    sdGlow(p.x, p.y, 44, '200,180,255', 0.5);
    for (let i = 0; i < 5; i++) { const a = t * 0.08 + i * 1.256; ctx.strokeStyle = 'hsla(' + ((t * 3 + i * 72) % 360) + ',90%,70%,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, p.y, 15, 15 * Math.abs(Math.cos(a)), a, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
  } else {                                 // hers: weeping light
    sdGlow(p.x, p.y, 38, ASC_BLUE, 0.65);
    ctx.fillStyle = 'rgba(170,215,255,0.7)'; ctx.beginPath(); ctx.ellipse(p.x - p.vx * 3, p.y - p.vy * 3, 6, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill();
    sdSigil(p.x, p.y, 13, -t * 0.15, 0.7, ASC_BLUE);
  }
  ctx.restore();
}
function angDrawSnow(G, t) {               // the threads coming down out of the sky, slack
  ctx.save(); ctx.strokeStyle = 'rgba(238,246,255,0.7)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); G.snow.forEach(q => { ctx.moveTo(q.x, q.y); ctx.quadraticCurveTo(q.x + Math.sin(t * 0.03 + q.ph) * 8, q.y + q.l * 0.5, q.x + 3, q.y + q.l); }); ctx.stroke();
  ctx.restore();
}
function angDrawBar(G, W) {
  const bw = Math.min(300, W - 40), bx = (W - bw) / 2, by = 150, bh = 10, k = bw / 2;   // under Sarai's banner
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6); ctx.fillStyle = '#141a30'; ctx.fillRect(bx, by, bw, bh);
  const left = (2 - G.part) * k;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, by, left + k * Math.max(0, G.shownHp) / 100, bh);
  const g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#dfeaff'); g.addColorStop(1, '#6a86c8'); ctx.fillStyle = g; ctx.fillRect(bx, by, left + k * Math.max(0, G.hp) / 100, bh);
  ctx.fillStyle = '#04060c'; ctx.fillRect(bx + k - 1.5, by, 3, bh);
  if (G.part === 2) { ctx.fillStyle = '#ffd45e'; ctx.fillRect(bx + k * 0.5 - 1, by - 3, 2, bh + 6); }
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.fillStyle = '#e6eeff';
  const n = G.part === 1 ? 'CLEMENT THE CHANGED' : 'THE ANGEL THAT WEEPS';
  ctx.strokeText(n, W / 2, by + bh + 16); ctx.fillText(n, W / 2, by + bh + 16);
  ctx.restore();
}
