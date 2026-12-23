// render-angel.js — the last fight (angel.js): Clement on his threads, the Angel that Weeps, and the dawn after.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
// The sky, the floor and its riders, the tears and needles and the Angel herself are the climb's (render-ascent.js).

function drawAngelFight(R, S, s) {
  const A = R.asc, G = R.ang, W = width, H = height, gY = retFloorY(), t = G.t, deck = ascDeckY();
  if (G.tear && !G.pieces && !logicOnlyPass) angSnapshot(A, W, H, gY, t);   // before anything else is drawn this frame
  ascDrawSky(A, 3, W, H, t);
  if (G.dawn > 0) angDrawDawn(G.dawn, W, H);
  // Nyarlathotep rising behind her, then the Angel (or the pieces he tears her into)
  if (G.nyar > 0) angDrawNyar(G, t);
  if (G.pieces) angDrawPieces(G, t);
  else if (G.gone < 1) {
    const B = angBody();
    ctx.save(); ctx.globalAlpha = 1 - G.gone;
    if (G.rend > 0) ctx.translate((Math.random() - 0.5) * 4 * G.rend, (Math.random() - 0.5) * 3 * G.rend);   // she struggles in his grip
    ascDrawAngel(A, W, gY, t, { x: B.x, y: B.y, u: B.u, crack: G.crack, broke: G.broke, hit: G.hit });
    if (G.part === 2 || G.ak > 0) angDrawEyes(G, t);
    ctx.restore();
  }
  if (G.glyph > 0 && !G.pieces) angDrawGlyph(G, t);
  if (G.rend > 0) angDrawRend(G, t);
  // Clement's threads and the climb's tears
  if (G.part === 1 || (S && S.kind === 'fallen' && retStep().act === 'drop')) angDrawThreads(G, t);
  A.obs.forEach(o => { if (o.k === 'tear') ascDrawObs(o, A, W, gY, t); });
  ascDrawDeck(A, S && S.kind === 'end' && G.gone >= 1 ? null : { kind: 'top' }, deck, W, H, t);
  angDrawClement(G, t);
  if (G.jA > 0) angDrawJenkins(G, S, s, t, deck);
  if (G.ward > 0) angDrawWard(G, t);
  if (G.lash) angDrawLash(G, G.lash, t);
  if (G.hand) angDrawHand(G.hand, t);
  G.hearts.forEach(h => retDrawHeart(h.x, h.y, h.t));
  G.spells.forEach(p => angDrawSpell(p, t));
  drawDragon(dragon.x, dragon.y);
  if (state === 'PLAYING' || G.mk > 0.05) drawDragonMirror(G.mk, t);
  A.obs.forEach(o => { if (o.k === 'needle') ascDrawNeedle(o, W, t); });
  drawParticles();
  if (G.ench >= 1 && state === 'PLAYING') angDrawSpellFire(t);
  if (S && S.kind === 'fallen' && s && s.act === 'enchant') angDrawEnchant(G, S, s, t, deck);
  if (S && S.kind === 'end' && s && s.act === 'glyph' && G.glyph < 0.3) angDrawGlyph(G, t);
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
  // cut down, he is dead: the threads were all that kept him alive
  if (G.tossed) return;                   // the Angel flung his body off the floor
  if (G.toss) {                           // her thread hooks him and flings him away
    const T = G.toss, top = -20, hy0 = T.y - 30;
    if (T.lift < 1 || T.vx === 0) {
      const ey = top + (hy0 - top) * Math.min(1, T.lift);
      ctx.save(); ctx.strokeStyle = 'rgba(235,240,255,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(T.x + 30, top); ctx.lineTo(T.x - 6, ey); ctx.stroke(); ctx.restore();
      retGlow(T.x - 6, ey, 14, '220,230,255', 0.5);
    }
    ctx.save(); ctx.translate(T.x, T.y - 18); ctx.rotate(T.r); ctx.translate(-T.x, -(T.y - 18));
    drawClementDead(T.x, T.y, 1, t); ctx.restore();
    return;
  }
  if (G.kneel > 0) { drawClementDead(x, y, G.kneel, t); return; }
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
  // a tentacle out of his head, thick at the root, writhing, tapering to a whip (weepTentacleAlong(), render-ascent.js)
  const n = 22, px = -L.uy, py = L.ux, pts = [];
  for (let i = 0; i <= n; i++) { const k = i / n, w = Math.sin(k * 9 - t * 0.5) * 9 * k; pts.push({ x: H.x + L.ux * L.len * k + px * w, y: H.y + L.uy * L.len * k + py * w }); }
  weepTentacleAlong(pts, 16, 2, 1);
  if (L.cut) { ctx.fillStyle = '#ffb45e'; ctx.beginPath(); ctx.arc(pts[n].x, pts[n].y, 5, 0, Math.PI * 2); ctx.fill(); }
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

// ---- Brown Jenkins (angel.js) ----
// he sits on the floor right of the riders, in a ring of marks while he comes, a sign turning over his paws while he keeps the dome
function angDrawJenkins(G, S, s, t, deck) {
  const x = angJenkX(), y = deck + 6;
  if (s && s.act === 'jenkins' && G.jA < 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    sdSigil(x, y - 4, 46 * (0.4 + G.jA * 0.6), t * 0.03, 0.9 * (1 - G.jA * 0.5), SD_GREEN, 0.32);
    sdGlow(x, y - 30, 70, SD_GREEN, 0.6 * (1 - G.jA));
    ctx.restore();
  }
  ctx.save(); ctx.scale(1, 1);
  drawJenkins(x, y, 'sit', t, G.jA);
  ctx.restore();
  const casting = G.ward > 0 && G.jA > 0.5;
  if (casting) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = G.jA;
    sdSigil(x - 14, y - 52, 13, t * 0.06, 0.8, SD_GREEN);
    const D = angWard();
    ctx.strokeStyle = 'rgba(' + SD_GREEN + ',0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 14, y - 52); ctx.quadraticCurveTo(x - 30, D.y - D.ry - 20, D.x + D.rx * 0.6, D.y - D.ry * 0.8); ctx.stroke();
    ctx.restore();
  }
}
// the sign that leaves his paws and wraps round the dragon's jaws
function angDrawEnchant(G, S, s, t, deck) {
  const u = Math.min(1, S.t / (s.frames * 0.62)), x0 = angJenkX() - 14, y0 = deck - 46, M = { x: dragon.x + 36, y: dragon.y - 6 };
  const k = forEase(u), x = x0 + (M.x - x0) * k, y = y0 + (M.y - y0) * k - Math.sin(k * Math.PI) * 90;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (u < 1) { sdGlow(x, y, 60, SD_GREEN, 0.7); sdSigil(x, y, 22, t * 0.1, 1, SD_GREEN); sdSigil(x, y, 14, -t * 0.14, 0.9, SD_VIOLET); }
  else { const q = Math.min(1, (S.t - s.frames * 0.62) / 40); sdGlow(M.x, M.y, 80 * (1 - q * 0.5), SD_GREEN, 0.8 * (1 - q)); sdSigil(M.x, M.y, 18 + q * 30, t * 0.1, 1 - q, SD_GREEN); }
  ctx.restore();
}
// every flame of his breath carries a turning sign
function angDrawSpellFire(t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < flames.length; i++) {
    const f = flames[i], k = f.life / (f.maxLife || 30);
    if (k <= 0) continue;
    // glyph circles turning round the black flame, orbiting it as it flies
    const r = 9 + (1 - k) * 10, o = t * 0.09 + i * 1.7, ox = Math.cos(o) * (6 + 6 * (1 - k)), oy = Math.sin(o) * (5 + 6 * (1 - k));
    ctx.globalAlpha = Math.min(1, k * 1.8);
    sdSigil(f.x + ox, f.y + oy, r, t * 0.12 + i, 0.9, i % 3 ? SD_VIOLET : SD_GREEN);
  }
  ctx.restore();
}
// the dome he keeps over the riders, and the ripples where her tears and light break on it
function angDrawWard(G, t) {
  const D = angWard(), k = G.ward;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath(); ctx.ellipse(D.x, D.y, D.rx * (0.3 + 0.7 * k), D.ry * k, 0, Math.PI, Math.PI * 2); ctx.closePath();
  const g = ctx.createRadialGradient(D.x, D.y, 4, D.x, D.y, D.rx);
  g.addColorStop(0, 'rgba(' + SD_GREEN + ',0)'); g.addColorStop(0.8, 'rgba(' + SD_GREEN + ',' + 0.06 * k + ')'); g.addColorStop(1, 'rgba(' + SD_GREEN + ',' + 0.2 * k + ')');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(' + SD_GREEN + ',' + (0.4 + 0.15 * Math.sin(t * 0.08)) * k + ')'; ctx.lineWidth = 2; ctx.stroke();
  // runes running round its rim
  ctx.fillStyle = 'rgba(' + SD_PALE + ',' + 0.55 * k + ')';
  for (let i = 0; i < 18; i++) { const a = Math.PI + ((i / 18 + t * 0.0015) % 1) * Math.PI, x = D.x + Math.cos(a) * D.rx * (0.3 + 0.7 * k), y = D.y + Math.sin(a) * D.ry * k; ctx.fillRect(x - 1.5, y - 3, 3, 6); ctx.fillRect(x - 3, y - 1, 6, 2); }
  G.wardHits.forEach(h => {
    const q = h.t / 40;
    ctx.strokeStyle = 'rgba(' + SD_PALE + ',' + (1 - q) * 0.9 + ')'; ctx.lineWidth = 3 * (1 - q) + 1;
    ctx.beginPath(); ctx.ellipse(h.x, h.y, 8 + q * 40, 4 + q * 16, 0, 0, Math.PI * 2); ctx.stroke();
    sdGlow(h.x, h.y, 40, SD_GREEN, 0.5 * (1 - q));
  });
  ctx.restore();
}

// ---- the end: the great sign, Nyarlathotep, and the Angel torn apart ----
// the sign out of his fire: it flies from his jaws to her, grows round her and throws chains of light onto her
function angDrawGlyph(G, t) {
  const B = angBody(), u = G.glyph, M = { x: dragon.x + 36, y: dragon.y - 6 };
  const k = forEase(Math.min(1, u / 0.45)), x = M.x + (B.x - M.x) * k, y = M.y + (B.y + 20 * B.u - M.y) * k, R = 14 + k * 150 * B.u;
  const a = Math.max(0, Math.min(1, (G.rend > 0 ? 1 - G.rend * 3 : 1)));
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  if (k < 1) {                            // its wake of fire and signs
    for (let i = 0; i < 8; i++) { const q = i / 8, px = M.x + (x - M.x) * q, py = M.y + (y - M.y) * q; sdGlow(px, py, 26 + q * 20, i % 2 ? '255,180,94' : SD_GREEN, 0.35); }
  }
  sdGlow(x, y, R * 1.5, SD_GREEN, 0.35);
  sdSigil(x, y, R, t * 0.02, 1, SD_GREEN);
  sdSigil(x, y, R * 0.72, -t * 0.03, 0.9, SD_VIOLET);
  sdSigil(x, y, R * 0.45, t * 0.05, 0.8, SD_PALE);
  // the chains: from points round the ring to her wings, mask and veil
  const c = G.chain;
  if (c > 0) {
    const tg = [[-150, -40], [150, -40], [-90, 90], [90, 90], [-40, -70], [40, -70], [0, 160], [-200, 40], [200, 40]];
    tg.forEach((q, i) => {
      const ang = i / tg.length * Math.PI * 2 + t * 0.01, x0 = x + Math.cos(ang) * R, y0 = y + Math.sin(ang) * R;
      const x1 = B.x + q[0] * B.u, y1 = B.y + q[1] * B.u, ex = x0 + (x1 - x0) * Math.min(1, c * 1.4), ey = y0 + (y1 - y0) * Math.min(1, c * 1.4);
      const n = Math.max(3, Math.floor(Math.hypot(ex - x0, ey - y0) / 9)), dx = (ex - x0) / n, dy = (ey - y0) / n, ra = Math.atan2(dy, dx);
      for (let j = 0; j < n; j++) {
        ctx.save(); ctx.translate(x0 + dx * (j + 0.5), y0 + dy * (j + 0.5)); ctx.rotate(ra + (j % 2 ? Math.PI / 2 : 0));
        ctx.strokeStyle = 'rgba(' + (j % 2 ? SD_GREEN : SD_PALE) + ',0.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 6, j % 2 ? 2 : 3.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (c >= 0.7) sdGlow(x1, y1, 18, SD_GREEN, 0.5);
    });
  }
  ctx.restore();
}
// Nyarlathotep: the dark falls, and he rises behind her, a robe of night full of eyes, his head with its crown and burning eye
function angDrawNyar(G, t) {
  const W = width, H = height, u = G.nyar, N = angNyarGeom(), cx = N.cx, top = N.top, bw = N.bw;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,' + 0.62 * u + ')'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = Math.min(1, u * 1.4);
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(150,100,255,0.9)'; ctx.shadowBlur = 10;
  nyarCrown(cx, top, bw, t, false);
  ctx.shadowColor = 'rgba(140,90,255,0.6)'; ctx.shadowBlur = 18;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.moveTo(cx - bw * 0.18, top + bw * 0.16);
  ctx.quadraticCurveTo(cx - bw * 0.8, top + bw * 0.3, cx - bw * 0.8, top + bw * 0.7);
  ctx.quadraticCurveTo(cx - bw * 1.2, H * 0.8, cx - bw * 1.6 + Math.sin(t * 0.02) * 10, H + 10);
  ctx.lineTo(cx + bw * 1.6 + Math.sin(t * 0.025) * 10, H + 10);
  ctx.quadraticCurveTo(cx + bw * 1.2, H * 0.8, cx + bw * 0.8, top + bw * 0.7);
  ctx.quadraticCurveTo(cx + bw * 0.8, top + bw * 0.3, cx + bw * 0.18, top + bw * 0.16);
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {           // eyes opening all over him, one after another
    if (u < i / 30) continue;
    const sp = hash2(i, 404), ex = cx + (hash2(i, 402) - 0.5) * bw * (1 + sp * 1.8), ey = top + bw * 0.3 + sp * (H - top - bw * 0.3);
    const open = Math.min(1, (u - i / 30) * 6) * Math.max(0.1, Math.min(1, Math.abs(Math.sin(t * 0.01 + i * 2.3)) * 5)), r = 3 + hash2(i, 405) * 5;
    ctx.fillStyle = 'rgba(220,255,120,' + 0.85 * open + ')'; ctx.beginPath(); ctx.ellipse(ex, ey, r * 1.6, r * 0.7 * open, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fillRect(ex - 0.8, ey - r * 0.6 * open, 1.6, r * 1.2 * open); ctx.globalCompositeOperation = 'lighter';
  }
  ctx.globalCompositeOperation = 'source-over';
  drawNyarHead(cx, top, bw, t, Math.max(0.6, u), G.rend > 0.5 ? Math.min(0.6, (G.rend - 0.5) * 2) : 0);
  ctx.restore();
}
// a snapshot of her as she is when he tears her, to cut the pieces from (taken in a real draw: a logic step draws nothing)
function angSnapshot(A, W, H, gY, t) {
  const G = ret.ang, B = angBody(), c = document.createElement('canvas'); c.width = W; c.height = H;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  ascDrawAngel(A, W, gY, t, { x: B.x, y: B.y, u: B.u, crack: 1, broke: true, hit: 0 });
  ctx.restore();
  c.getContext('2d').drawImage(canvas, 0, 0);
  G.snapImg = c;
  angMakePieces();
}
function angDrawPieces(G, t) {
  const img = G.snapImg;
  if (!img) return;
  G.pieces.forEach(p => {
    if (p.done || p.k <= 0.02) return;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.k, p.k);
    if (p.rot !== 0 || p.k < 1) { ctx.beginPath(); p.poly.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.clip(); }   // torn into jagged pieces
    ctx.drawImage(img, p.sx - p.sw * 0.25, p.sy - p.sh * 0.25, p.sw * 1.5, p.sh * 1.5, -p.sw * 0.75, -p.sh * 0.75, p.sw * 1.5, p.sh * 1.5);
    ctx.restore();
  });
}
// his tentacles: they come round her and coil, then each holds a piece of her and draws it in to his mouth
function angDrawRend(G, t) {
  const N = angNyarGeom(), B = angBody(), u = G.rend, Mo = angNyarMouth();
  ctx.save(); ctx.lineCap = 'round';
  ctx.globalAlpha = Math.min(1, G.nyar * 1.4);
  ctx.shadowColor = 'rgba(140,90,255,0.7)'; ctx.shadowBlur = 10;
  ctx.fillStyle = '#07030f';
  const arm = (sx, sy, ex, ey, w, sd, ph) => {
    const kx = (sx + ex) / 2 + sd * 60, ky = Math.min(sy, ey) - 50, pts = [];
    for (let i = 0; i <= 26; i++) {
      const v = i / 26, q = 1 - v;
      const x = q * q * sx + 2 * q * v * kx + v * v * ex, y = q * q * sy + 2 * q * v * ky + v * v * ey;
      const wob = Math.sin(v * 8 - t * 0.12 + ph) * 10 * Math.sin(v * Math.PI);
      pts.push({ x: x + wob, y: y + wob * 0.6 * sd });
    }
    ctx.fillStyle = '#07030f'; nyarTentacle(pts, w, 3, true, 0.85);
    return pts[pts.length - 1];
  };
  if (!G.pieces) {
    // reaching round her, then coiling tight round her wings and waist
    const reach = Math.min(1, u / 0.18);
    [[-1, -150, -30], [1, 150, -30], [-1, -60, 120], [1, 60, 120], [-1, -230, 60], [1, 230, 60]].forEach((q, i) => {
      const sx = N.cx + q[0] * N.bw * (0.55 + (i >> 1) * 0.15), sy = N.top + N.bw * (0.4 + (i >> 1) * 0.25);
      const tx = B.x + q[1] * B.u, ty = B.y + q[2] * B.u;
      const tip = arm(sx, sy, sx + (tx - sx) * reach, sy + (ty - sy) * reach, 30 - i * 2, q[0], i * 1.3);
      // once there, its tip curls tight round her wing or veil
      if (reach >= 1) nyarHeadTentacle(tip.x, tip.y, q[0] < 0 ? 0.3 : Math.PI - 0.3, 46 * Math.min(1, (u - 0.18) * 8), 8, q[0] * -4.5, i * 2, t, true);
    });
  } else {
    // a tentacle holding each of the bigger pieces, drawing it in
    G.pieces.forEach((p, i) => {
      if (p.done || i % 2) return;
      const sd = p.x < N.cx ? -1 : 1, sx = N.cx + sd * N.bw * 0.5, sy = N.top + N.bw * 0.45;
      arm(sx, sy, p.x, p.y, 20, sd, i);
    });
    // his eye blazes as he eats
    ctx.globalCompositeOperation = 'lighter'; ctx.shadowBlur = 0;
    sdGlow(Mo.x, Mo.y, 90, '120,255,170', 0.3 + 0.2 * Math.sin(t * 0.3));
  }
  ctx.restore();
}

// Clement dead on the floor: he topples onto his back (k 0 to 1), his head mostly eaten away by the tentacles, a ragged
// hollow with a few limp grey stumps of them, a dark stain spreading. Also drawn on the falling floor (render-epilogue.js).
function drawClementDead(x, footY, k, t) {
  const p = 3.3, e = Math.max(0, Math.min(1, k));
  ctx.save();
  ctx.translate(Math.round(x), Math.round(footY));
  // the stain under his head
  ctx.fillStyle = 'rgba(40,6,10,' + (0.55 * e) + ')';
  ctx.beginPath(); ctx.ellipse(-20 * p * e, 1, (3 + 5 * e) * p, 1.6 * p, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(-9 * p * e, 1, (7 + 6 * e) * p, 1.6 * p, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, -e * 5.6 * p);           // lying on his back, his body rests on the floor
  ctx.rotate(-e * Math.PI / 2);           // his feet stay where they are, his head falls to the left
  const R = (cx, cy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(cx * p, cy * p, w * p, h * p); };
  // robe, torn
  R(-5, -7, 10, 7, '#5b4632'); R(-4.5, -15, 9, 8, '#5b4632'); R(1.5, -15, 3, 15, '#47362a');
  R(-4, -2, 1, 2, '#47362a'); R(0, -5, 1, 5, '#47362a'); R(-5, -4, 1.5, 1, '#2a2018'); R(3.5, -11, 1, 2, '#2a2018');
  R(-4.5, -9, 9, 1, '#c9b27a'); R(-2, -8, 1, 4, '#c9b27a');
  R(-3.5, -0.5, 2.5, 1, '#3a2a1a'); R(1, -0.5, 2.5, 1, '#3a2a1a');
  // arms flung out, limp, the hands grey
  R(-7.5, -14, 3, 6, '#5b4632'); R(4.5, -14, 3, 6, '#5b4632');
  R(-7.5, -8.5, 2, 2, '#b8a898'); R(5.5, -8.5, 2, 2, '#b8a898');
  R(-4, -16, 8, 2, '#47362a');            // hood
  // what is left of his head: the neck, a jaw, a sliver of grey fringe, and a ragged hollow where the rest was
  R(-1.5, -17, 3, 1.5, '#c9a890');
  R(-2.5, -18.5, 5, 1.8, '#c4a48c');      // the lower jaw
  R(-1.2, -17.9, 2.4, 0.5, '#5a2a2a');
  R(2, -20.5, 1, 2.5, '#9a958e');         // a tuft of the fringe at one side
  ctx.fillStyle = '#2a0c10';             // the hollow, ragged
  ctx.beginPath(); ctx.moveTo(-2.6 * p, -18.4 * p);
  [[-3, -19.6], [-2.2, -20.4], [-2.6, -21.6], [-1.2, -21], [-0.6, -22.4], [0.4, -21.2], [1.4, -22], [1.8, -20.6], [2.7, -19.8], [2.4, -18.4]].forEach(q => ctx.lineTo(q[0] * p, q[1] * p));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6a1c22'; ctx.fillRect(-1.8 * p, -19.4 * p, 3.4 * p, 0.9 * p);
  ctx.fillStyle = '#e8dccb';             // splinters of skull at the rim
  [[-2.6, -19.8], [-1.0, -21.2], [1.3, -21.4], [2.3, -20]].forEach(q => ctx.fillRect(q[0] * p, q[1] * p, 0.7 * p, 0.7 * p));
  // the tentacles that ate it, dead now: grey, limp, slumping toward the floor
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const bx = (-1.6 + i * 1.1) * p, by = -20.6 * p, L = (4 + hash2(i, 881) * 3) * p * (1 - 0.35 * e);
    const sag = e * (2 + i) * p;            // in his frame the floor is to his right once he lies down
    ctx.strokeStyle = i % 2 ? '#7d8a80' : '#68746c'; ctx.lineWidth = (1.1 - i * 0.12) * p;
    ctx.beginPath(); ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + (i - 1.5) * p + sag * 0.6, by - L * 0.7, bx + (i - 1.5) * 1.6 * p + sag, by - L * (1 - 0.5 * e));
    ctx.stroke();
  }
  ctx.restore();
}
