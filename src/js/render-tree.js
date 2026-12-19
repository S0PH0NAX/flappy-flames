// render-tree.js — the Mother Tree (tree.js): the turning trunk, its boughs, the blight, and the owlbear's nest.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

SPEAKERS.OWLB = { name: 'THE OWLBEAR', border: '#8a6440', frame: '#e8c27a', label: '#6b4a2e', portrait: () => treeOwlPortrait() };
FOR_PAL.TREE = Object.assign({}, FOR_PAL.L1, { blight: 0.6 });

const treeSprites = {};
function treeSprite(key, w, h, paint) {
  if (!treeSprites[key]) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); paint(g); treeSprites[key] = c; }
  return treeSprites[key];
}
// a bank of leaves, and the same bank in blossom (col: FOR_BLOSSOM_COLS)
function treeLeaves(v) { return treeSprite('leaf' + v, 130, 64, g => forLeafPad(g, 65, 36, 34, FOR_TREE.oak.leaves, 60 + v * 17, false, false, 0.5, 2.1)); }
function treeBlooms(v, col) {
  return treeSprite('bloom' + v + '|' + col, 130, 64, g => {
    const C = FOR_BLOSSOM_COLS[col];
    for (let i = 0; i < 46; i++) {
      const u = hash2(v * 31 + i, 1), x = 12 + u * 106, y = 40 - Math.sin(u * Math.PI) * 24 * hash2(i, v + 2) - 2 + hash2(i, v + 9) * 8;
      g.fillStyle = C[i % 3 ? 0 : 1];
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; g.beginPath(); g.arc(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, 2, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(x, y, 1.2, 0, Math.PI * 2); g.fill();
    }
  });
}

function drawTreeScene() {
  const F = forest, T = F.tree, W = width, H = height, S = F.scene, s = forStep() || {};
  const shake = (F.shake || 0) + (S ? S.shake : 0);
  ctx.save();
  if (shake > 0.5) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  if (S && S.nest) drawTreeNest(F, S, s, W, H); else drawTreeClimb(F, T, W, H);
  ctx.restore();
  if (state === 'FOREST' && s.say) drawCathDialogue(s, S);
  if (state === 'PLAYING' || state === 'GAMEOVER') {
    if (F.title > 0) forDrawTitle(TREE_TITLE, Math.min(1, F.title / 40, (230 - F.title) / 30));
    treeDrawBelow(F.tree, W);
    treeDrawCount(F.tree, W);
    renderMountedKhaleesiHUD();
  }
  if (F.cpFlash > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, F.cpFlash / 30); ctx.textAlign = 'center'; ctx.font = 'bold 16px "Proxima Nova", sans-serif'; ctx.fillStyle = '#ffe08a';
    ctx.fillText('CHECKPOINT', W / 2, H * 0.2); ctx.restore();
  }
  if (S && S.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + S.fade + ')'; ctx.fillRect(0, 0, W, H); }
  if (F.fadeIn > 0) { ctx.fillStyle = 'rgba(0,0,0,' + F.fadeIn / 45 + ')'; ctx.fillRect(0, 0, W, H); }
}

// the light: deep green gloom at the foot, opening to a golden evening over the canopy
function treeSky(k, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, lerpColor('#4d6a58', '#f6c88a', k)); g.addColorStop(0.5, lerpColor('#2f4a3e', '#d98f7a', k)); g.addColorStop(1, lerpColor('#141f1c', '#5a5a80', k));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function drawTreeClimb(F, T, W, H) {
  const t = F.t, cx = W / 2, R = treeR(), RR = treeRR(), gY = forFloorY(), k = Math.min(1, T.cam / treeAlt(TREE_RINGS.length)), P = FOR_TREE.oak;
  treeSky(k * k, W, H);
  // far trunks, falling away as he climbs above them
  for (let i = 0; i < 7; i++) {
    const x = hash2(i, 2) * W, w = 16 + hash2(i, 3) * 26, top = gY + T.cam * 0.35 - 900 - hash2(i, 4) * 900;
    ctx.fillStyle = 'rgba(40,62,52,0.55)'; ctx.fillRect(x - w / 2, top, w, H - top);
    ctx.beginPath(); for (let j = 0; j < 5; j++) ctx.ellipse(x + (j - 2) * 20, top + Math.abs(j - 2) * 12, 40, 26, 0, 0, Math.PI * 2); ctx.fill();
  }
  treeShafts(W, H, t);

  // the trunk: furrowed bark round a vast cylinder, the furrows crowding toward its edges as it turns
  const g = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
  g.addColorStop(0, '#1c130d'); g.addColorStop(0.15, '#46331f'); g.addColorStop(0.42, '#86684a'); g.addColorStop(0.64, '#6a4f37'); g.addColorStop(0.9, '#2e2016'); g.addColorStop(1, '#150e09');
  ctx.fillStyle = g; ctx.fillRect(cx - R, 0, R * 2, H);
  ctx.save(); ctx.beginPath(); ctx.rect(cx - R, 0, R * 2, H); ctx.clip();
  const y0 = Math.floor((T.cam - 60) / 46) * 46, rows = Math.ceil((H + 140) / 46) + 1;
  const N = 24;
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass ? 'rgba(190,155,115,0.20)' : 'rgba(22,13,8,0.55)'; ctx.lineWidth = pass ? 2 : 4; ctx.beginPath();
    for (let j = 0; j < N; j++) {
      const a = j * Math.PI * 2 / N + T.rot; if (Math.cos(a) < 0.02) continue;
      for (let q = 0; q <= rows; q++) {
        const alt = y0 + q * 46 - 80, w = (hash2(j, Math.floor(alt / 46) + 900) - 0.5) * 0.16, x = cx + R * Math.sin(a + w) + (pass ? 4 * Math.cos(a) : 0), y = treeY(alt);
        if (q && hash2(j + 50, Math.floor(alt / 46) + 900) > 0.12) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
    }
    ctx.stroke();
  }
  // knots, shelf mushrooms, moss, and glowing veins of rot
  const c0 = Math.floor((T.cam - 80) / 150), c1 = c0 + Math.ceil((H + 240) / 150);
  for (let c = c0; c <= c1; c++) for (let j = 0; j < 4; j++) {
    const a = hash2(c + 300, j) * Math.PI * 2 + T.rot, cs = Math.cos(a); if (cs < 0.1) continue;
    const x = cx + R * Math.sin(a), y = treeY(c * 150 + hash2(c + 300, j + 9) * 150), v = hash2(c + 300, j + 20);
    if (v < 0.3) {
      ctx.strokeStyle = '#1e130b'; ctx.lineWidth = 3; ctx.fillStyle = '#2c1d12'; ctx.beginPath(); ctx.ellipse(x, y, 15 * cs, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(150,118,84,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 20 * cs, 27, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (v < 0.5) {
      ctx.fillStyle = 'rgba(96,140,62,0.5)'; for (let q = 0; q < 6; q++) { ctx.beginPath(); ctx.ellipse(x + (q - 2.5) * 9 * cs, y + (q % 3) * 9, 13 * cs, 8, 0, 0, Math.PI * 2); ctx.fill(); }
    } else if (v < 0.68) {
      for (let q = 0; q < 3; q++) { ctx.fillStyle = '#c98a4a'; ctx.beginPath(); ctx.ellipse(x + q * 5 * cs, y + q * 13, (18 - q * 3) * cs, 7, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#f0d8ae'; ctx.fillRect(x + q * 5 * cs - (18 - q * 3) * cs, y + q * 13 - 1, (36 - q * 6) * cs, 2.5); }
    } else {
      const sick = T.total ? T.left / T.total : 1; if (sick <= 0) continue;   // the veins fade as the tree is cleaned
      ctx.strokeStyle = 'rgba(30,14,34,' + (0.2 + 0.65 * sick) + ')'; ctx.lineWidth = 6 * cs; ctx.lineCap = 'round'; const pa = () => { ctx.beginPath(); ctx.moveTo(x, y - 44); ctx.quadraticCurveTo(x + 18 * cs, y - 16, x - 4 * cs, y + 6); ctx.quadraticCurveTo(x - 20 * cs, y + 26, x + 6 * cs, y + 52); ctx.moveTo(x - 4 * cs, y + 6); ctx.lineTo(x + 24 * cs, y + 26); ctx.stroke(); };
      pa(); ctx.strokeStyle = 'rgba(200,255,106,' + (0.35 + 0.2 * Math.sin(t * 0.06 + c + j)) * sick + ')'; ctx.lineWidth = 1.6 * cs; pa();
    }
  }
  ctx.restore();
  // the roots and the forest floor, at the very bottom
  if (treeY(0) < H + 120) {
    const y = treeY(0);
    ctx.fillStyle = '#3a2818'; ctx.beginPath(); ctx.moveTo(cx - R, y - 130); ctx.quadraticCurveTo(cx - R - 6, y - 20, -30, y + 12); ctx.lineTo(W + 30, y + 12); ctx.quadraticCurveTo(cx + R + 6, y - 20, cx + R, y - 130);
    ctx.quadraticCurveTo(cx + R * 0.6, y - 30, cx + R * 0.35, y + 4); ctx.quadraticCurveTo(cx, y - 60, cx - R * 0.35, y + 4); ctx.quadraticCurveTo(cx - R * 0.6, y - 30, cx - R, y - 130); ctx.fill();
    ctx.fillStyle = '#1c2416'; ctx.fillRect(0, y + 2, W, H - y + 4); ctx.fillStyle = '#4f8030'; for (let i = 0; i < 26; i++) ctx.fillRect(i * W / 26, y - 3 - hash2(i, 8) * 7, 3, 12);
  }

  const O = T.owl;
  if (O && O.st !== 'pounce' && O.st !== 'tear') treeDrawOwl(O, F);      // on the trunk, behind the boughs
  T.clusters.forEach(c => { if (c.trunk) treeDrawCluster(c, t); });
  T.rings.forEach(r => treeDrawRing(F, T, r, W, H));
  T.clusters.forEach(c => { if (!c.trunk) treeDrawCluster(c, t); });
  F.creatures.forEach(c => { if (c.x > -900) { const st = c.state; if (st === 'ring') c.state = 'limb'; forDrawCreature(c, F); c.state = st; } });
  if (O && (O.st === 'pounce' || O.st === 'tear')) treeDrawOwl(O, F);
  forDrawHearts(F);
  T.pods.forEach(p => treeDrawPod(p, H));
  forDrawShots(F);
  forDrawLeaves(F, 'TREE');
  drawDragon(dragon.x, dragon.y);
  drawParticles();
}

function treeShafts(W, H, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const x = W * (0.1 + i * 0.3) + Math.sin(t * 0.004 + i) * 20;
    ctx.fillStyle = 'rgba(230,240,170,0.05)'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 46, 0); ctx.lineTo(x - 50, H); ctx.lineTo(x - 130, H); ctx.fill();
  }
  ctx.restore();
}

// a ring of boughs. Each run of wood is one gnarled limb bent round the trunk, with banks of leaves along its top
function treeDrawRing(F, T, r, W, H) {
  const y = treeY(treeAlt(r.i) + TREE_TH), bot = y + TREE_TH, t = F.t; if (y > H + 60 + TREE_LIFT || bot < -120 - TREE_LIFT) return;
  const st = Math.PI / 3, RR = treeRR(), cx = W / 2, X = a => cx + RR * Math.sin(a);
  const norm = a => { a %= Math.PI * 2; if (a > Math.PI) a -= Math.PI * 2; if (a < -Math.PI) a += Math.PI * 2; return a; };
  r.segs.forEach((g, j) => {
    if (g.k === '.') return;
    const mid = norm(r.a + (j + 0.5) * st), a0 = Math.max(-Math.PI / 2, mid - st / 2), a1 = Math.min(Math.PI / 2, mid + st / 2);
    if (a1 <= a0) return;
    const L = r.segs[(j + 5) % 6], N = r.segs[(j + 1) % 6], endL = L.k === '.' && a0 === mid - st / 2, endR = N.k === '.' && a1 === mid + st / 2;
    const rot = g.k === 'X' ? 1 : g.rot, fire = g.lit ? g.burn : 0;
    // the ragged edge is keyed to the place along the bough, smoothly, so it does not shimmer as the bough turns or
    // as its end slides past the edge of the trunk (that made the boughs flicker)
    const n = 14, up = [], dn = [], O = a => treeOffA(r, a), base = r.a + j * st;
    const rag = (a, k) => { let u = ((a - base) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); u = u / st * 9 + j * 13; const f = Math.floor(u), e = u - f; return hash2(f, k) * (1 - e) + hash2(f + 1, k) * e - 0.5; };
    for (let q = 0; q <= n; q++) {
      const a = a0 + (a1 - a0) * q / n, o = O(a);
      up.push([X(a), y - 2 + o + rag(a, r.i + 3) * 5]); dn.push([X(a), bot + o + rag(a, r.i + 7) * 8]);
    }
    ctx.save();
    if (fire > 0.4) ctx.globalAlpha = 1 - (fire - 0.4) / 0.6;
    if (g.torn) { ctx.globalAlpha = 1 - g.burn; ctx.translate(0, g.burn * g.burn * 120); }
    if (g.k === 'X') treeDrawVines(g, r, j, mid, st, X, bot, t);
    const path = d => { ctx.beginPath(); up.forEach((p, q) => q ? ctx.lineTo(p[0], p[1] - d) : ctx.moveTo(p[0], p[1] - d)); if (endR) ctx.quadraticCurveTo(X(a1) + 16 + d, (up[n][1] + dn[n][1]) / 2, dn[n][0], dn[n][1] + d); for (let q = n; q >= 0; q--) ctx.lineTo(dn[q][0], dn[q][1] + d); if (endL) ctx.quadraticCurveTo(X(a0) - 16 - d, (up[0][1] + dn[0][1]) / 2, up[0][0], up[0][1] - d); ctx.closePath(); };
    ctx.save(); ctx.translate(0, 10); path(0); ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.fill(); ctx.restore();
    if (g.k === 'H' && g.twig) treeDrawTwig(r, j, g, rot, t, true);
    path(2); ctx.fillStyle = '#150d08'; ctx.fill();
    const gr = ctx.createLinearGradient(0, y, 0, bot);
    gr.addColorStop(0, lerpColor('#b08a62', '#4a3450', rot)); gr.addColorStop(0.3, lerpColor('#7c5b3e', '#2c1c30', rot)); gr.addColorStop(1, lerpColor('#3c2818', '#120a14', rot));
    path(0); ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = 'rgba(15,8,5,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let q = 0; q < 3; q++) { ctx.moveTo(up[0][0], up[0][1] + 10 + q * 7); for (let m = 1; m <= n; m++) ctx.lineTo(up[m][0], up[m][1] + 10 + q * 7 + rag(a0 + (a1 - a0) * m / n, r.i * 6 + j + q * 5) * 4); }
    ctx.stroke();
    if (rot > 0.2) {                                     // pustules of blight
      for (let q = 0; q < 6; q++) { const a = mid + (hash2(q, r.i * 6 + j) - 0.5) * st * 0.9, c = Math.cos(a); if (a <= a0 || a >= a1) continue; const yy = y + O(a) + 6 + hash2(q + 8, j) * 18, p = 3 + 1.2 * Math.sin(t * 0.08 + q);
        ctx.fillStyle = 'rgba(200,255,106,' + rot * 0.9 + ')'; ctx.beginPath(); ctx.ellipse(X(a), yy, p * c + 0.5, p, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    if (g.k === 'H') for (let q = 0; q < 3; q++) {        // leaves, blossom
      const a = mid + (q - 1) * st * 0.3, c = Math.cos(a); if (c < 0.12) continue;
      const w = 96 * c, v = (r.i + j + q) % 4, edge = Math.min(1, (c - 0.12) / 0.15); ctx.globalAlpha = (1 - rot * 0.85) * edge;
      ctx.drawImage(treeLeaves(v), X(a) - w / 2, y + O(a) - 36, w, 48);
      if (g.bloom > 0) { ctx.globalAlpha = g.bloom * edge; ctx.drawImage(treeBlooms(v, g.col), X(a) - w / 2, y + O(a) - 36, w, 48); }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    if (g.k === 'H' && g.twig) treeDrawTwig(r, j, g, rot, t, false);
    if (g.k === 'H') [[endL, a0], [endR, a1]].forEach(([e, a]) => { if (e) retGlow(X(a), (y + bot) / 2 + O(a), 24, '255,220,130', 0.5); });   // fireflies at the open ends, so a gap is easy to see coming
    if (g.lit) for (let q = 0; q < 6; q++) { const a = a0 + (a1 - a0) * (q + 0.5) / 6; drawFlame(X(a), bot + O(a) + 8, 30 * Math.cos(a) + 6, 58 + 20 * Math.sin(t * 0.2 + q), q * 1.7 + j, 1 - fire * 0.5); }
  });
}
// the thorny vines that hang below a rotten bough: what hurts, and what his fire catches on
function treeDrawVines(g, r, j, mid, st, X, bot0, t) {
  const L = TREE_HANG * g.hang;
  for (let q = 0; q < 8; q++) {
    const a = mid + (q - 3.5) / 8 * st * 0.94, c = Math.cos(a); if (Math.abs(a) > Math.PI / 2 || c < 0.06) continue;
    const x = X(a), len = L * (0.72 + 0.28 * hash2(q, r.i * 6 + j)), sw = Math.sin(t * 0.03 + q) * 5, bot = bot0 + treeOffA(r, a);
    ctx.strokeStyle = '#1a0e1e'; ctx.lineWidth = 5 * c + 1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, bot - 4); ctx.bezierCurveTo(x - 8 * c, bot + len * 0.3, x + 10 * c, bot + len * 0.6, x + sw, bot + len); ctx.stroke();
    ctx.strokeStyle = '#4d2f58'; ctx.lineWidth = 1.6 * c + 0.3; ctx.stroke();
    ctx.fillStyle = '#d9cfe0';
    for (let m = 1; m < 5; m++) { const yy = bot + len * m / 5, sd = m % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(x + sw * m / 5, yy - 4); ctx.lineTo(x + sw * m / 5 + sd * 10 * c, yy + 1); ctx.lineTo(x + sw * m / 5, yy + 3); ctx.fill(); }
    if (q % 2) { retGlow(x + sw, bot + len, 13, '200,255,106', 0.55); ctx.fillStyle = '#d8ff6a'; ctx.beginPath(); ctx.arc(x + sw, bot + len, 3 * c + 1, 0, Math.PI * 2); ctx.fill(); }
  }
}

function treeDrawPod(p, H) {
  if (p.warn > 0) {
    ctx.fillStyle = 'rgba(200,255,106,' + (0.08 + 0.12 * (1 - p.warn / 62)) + ')'; ctx.fillRect(p.x - p.r, 0, p.r * 2, H);
    if (Math.floor(p.warn / 6) % 2) { ctx.fillStyle = '#e6ff9a'; ctx.strokeStyle = '#1c2410'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x - 13, 70); ctx.lineTo(p.x + 13, 70); ctx.lineTo(p.x, 88); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    return;
  }
  retGlow(p.x, p.y, 34, '200,255,106', 0.45);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
  ctx.fillStyle = '#1a0e1e'; for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-4, -p.r + 2); ctx.lineTo(0, -p.r - 8); ctx.lineTo(4, -p.r + 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#4d2f58'; ctx.beginPath(); ctx.arc(-2, -2, p.r * 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8ff6a'; [[3, -4], [-5, 2], [4, 5]].forEach(q => { ctx.beginPath(); ctx.arc(q[0], q[1], 2.4, 0, Math.PI * 2); ctx.fill(); }); ctx.restore();
}

// the count, just above the buttons: BLIGHT DESTROYED 12 / 43
function treeDrawCount(T, W) {
  const k = T.pulse / 24, done = T.total - T.left, y = forFloorY() - 22, t1 = 'BLIGHT DESTROYED', t2 = done + ' / ' + T.total;
  ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; const w1 = ctx.measureText(t1).width;
  ctx.font = 'bold 18px "Proxima Nova", sans-serif'; const w2 = ctx.measureText(t2).width, w = w1 + w2 + 34, x = (W - w) / 2;
  ctx.translate(W / 2, y); ctx.scale(1 + k * 0.1, 1 + k * 0.1); ctx.translate(-W / 2, -y);
  ctx.fillStyle = 'rgba(16,12,20,0.82)'; ctx.strokeStyle = k > 0 ? '#ffc2d6' : '#7fae4a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.rect(x, y - 15, w, 30); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7fae4a'; ctx.fillRect(x + 1, y + 11, (w - 2) * done / T.total, 3);
  ctx.fillStyle = '#e8ffd0'; ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.fillText(t1, x + 12, y - 1);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18px "Proxima Nova", sans-serif'; ctx.fillText(t2, x + w1 + 22, y - 1);
  ctx.restore();
}

// a side branch: a tapering limb that bends once, and a bank of leaves at its tip (back: the shadow and the limb, drawn
// behind the bough; front: the leaves over it)
function treeDrawTwig(r, j, g, rot, t, back) {
  const P = treeTwigPts(r, j); if (!P) return;
  const w = g.twig, c = Math.cos(r.a + (j + w.u) * Math.PI / 3), c2 = Math.cos(r.a + (j + w.u) * Math.PI / 3 + w.da), fade = Math.min(1, (Math.min(c, c2) - 0.08) / 0.18);
  ctx.save(); ctx.globalAlpha *= Math.max(0, fade);
  if (back) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const line = (lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[1][0], P[1][1]); ctx.lineTo(P[2][0], P[2][1]); ctx.stroke(); };
    line(13, '#150d08'); line(10, lerpColor('#7c5b3e', '#2c1c30', rot));
    ctx.strokeStyle = lerpColor('#b08a62', '#4a3450', rot); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(P[0][0] - 2, P[0][1]); ctx.lineTo(P[1][0] - 2, P[1][1]); ctx.stroke();
    // a fork and a broken stub
    const fx = (P[1][0] + P[2][0]) / 2, fy = (P[1][1] + P[2][1]) / 2, s = w.down ? 1 : -1;
    ctx.strokeStyle = '#3c2818'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (P[2][0] - P[1][0]) * 0.3, fy + s * 16); ctx.stroke();
    ctx.restore(); return;
  }
  const lw = 74 * c + 10, x = P[2][0], y = P[2][1] - (w.down ? 14 : 30), a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0 * (1 - rot * 0.85);
  ctx.drawImage(treeLeaves(w.v), x - lw / 2, y, lw, 38);
  if (g.bloom > 0) { ctx.globalAlpha = a0 * g.bloom; ctx.drawImage(treeBlooms(w.v, g.col), x - lw / 2, y, lw, 38); }
  ctx.restore();
}
// a big blight cluster: a dark swollen mass with thorns and glowing lumps, each lump a target
function treeDrawCluster(c, t) {
  treeClusterPos(c);
  if (c.face <= 0.05 || c.y < -100 || c.y > height + 100) return;
  const sx = 0.45 + 0.55 * c.face, R = c.R, sw = c.open * 0.25 + Math.sin(c.t * 0.07) * 0.04;
  ctx.save(); ctx.translate(c.x, c.y); ctx.scale(sx * (1 + sw), 1 + sw);
  if (c.face < 0.3) ctx.globalAlpha = (c.face - 0.05) / 0.25;
  retGlow(0, 0, R * 2.1, '200,255,106', 0.22 + 0.25 * c.open);
  // tendrils of rot creeping out into the wood or the bark
  ctx.strokeStyle = 'rgba(30,14,34,0.85)'; ctx.lineCap = 'round';
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9 + c.seed + (c.trunk ? 0 : -Math.PI / 2 * 0.5), L = R * (1.2 + hash2(k, c.seed + 3) * 0.7);
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a + 0.5) * L * 0.6, Math.sin(a + 0.5) * L * 0.6, Math.cos(a) * L, Math.sin(a) * L * (c.trunk ? 1 : 0.6) - (c.trunk ? 0 : R * 0.5)); ctx.stroke();
  }
  // the mass
  ctx.fillStyle = '#1a0e1e'; ctx.beginPath();
  for (let k = 0; k <= 20; k++) { const a = k / 20 * Math.PI * 2, rr = R * (0.92 + 0.12 * Math.sin(a * 5 + c.seed) + 0.05 * Math.sin(c.t * 0.09 + k)); k ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.fill();
  ctx.fillStyle = '#3a2440'; ctx.beginPath(); ctx.ellipse(-R * 0.15, -R * 0.2, R * 0.7, R * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9cfe0';
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + c.seed; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(R * 0.86, -3); ctx.lineTo(R * 1.28, 0); ctx.lineTo(R * 0.86, 3); ctx.fill(); ctx.restore(); }
  // the lumps: swelling, glowing, white when hit; burst ones leave a dark pit
  c.lumps.forEach((h, k) => {
    const [lx, ly] = treeLumpXY(c, k), lr = (k ? 8 : 10.5) + c.n * 0.4;
    if (h <= 0) { ctx.fillStyle = '#0c060e'; ctx.beginPath(); ctx.arc(lx, ly, lr * 0.6, 0, Math.PI * 2); ctx.fill(); return; }
    const p = lr * (1 + 0.1 * Math.sin(c.t * 0.12 + k * 1.7) + c.open * 0.18) * (0.7 + 0.3 * h / TREE_LUMP_HP);
    ctx.fillStyle = c.flash > 0 ? '#ffffff' : '#7a9a2a'; ctx.beginPath(); ctx.arc(lx, ly, p, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.flash > 0 ? '#ffffff' : '#d8ff6a'; ctx.beginPath(); ctx.arc(lx - p * 0.15, ly - p * 0.15, p * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,230,0.8)'; ctx.beginPath(); ctx.arc(lx - p * 0.35, ly - p * 0.38, p * 0.22, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}
// blight left below the screen: an arrow at the bottom pointing down toward the nearest of it, and how much is there
function treeDrawBelow(T, W) {
  if (forest.scene) return;
  const floor = forFloorY(), below = treeBlightSpots().filter(p => p.y > floor + 6);
  if (!below.length) return;
  const n = below.reduce((a, p) => a + (p.n || 1), 0), near = below.sort((a, b) => a.y - b.y)[0];
  const x = Math.max(34, Math.min(W - 34, near.x)), t = forest.t, y = floor - 72 + Math.abs(Math.sin(t * 0.09)) * 9;
  ctx.save();
  retGlow(x, y, 30, '200,255,106', 0.35 + 0.15 * Math.sin(t * 0.18));
  ctx.fillStyle = '#d8ff6a'; ctx.strokeStyle = '#1c2410'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x - 7, y - 16); ctx.lineTo(x + 7, y - 16); ctx.lineTo(x + 7, y - 2); ctx.lineTo(x + 15, y - 2); ctx.lineTo(x, y + 15); ctx.lineTo(x - 15, y - 2); ctx.lineTo(x - 7, y - 2); ctx.closePath();
  ctx.stroke(); ctx.fill();
  ctx.textAlign = 'center'; ctx.font = 'bold 11px "Proxima Nova", sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(16,12,20,0.85)';
  const txt = n + ' BELOW'; ctx.strokeText(txt, x, y - 22); ctx.fillStyle = '#e8ffd0'; ctx.fillText(txt, x, y - 22);
  ctx.restore();
}
// she climbs head up, claws in the bark
function treeDrawOwl(O, F) {
  const y = treeY(O.alt); if (y > height + 120 || y < -140) return;
  const still = state === 'FOREST' && !forest.scene.rise;                       // waiting at the foot of the tree, looking up
  if (still) { drawOwlbear(O.x, y + 46, 0.8, { pose: O.run > 18 ? 'rise' : 'run', rise: 0.55, run: O.run, t: F.t, face: -1, roar: 0 }); return; }
  ctx.save(); ctx.translate(O.x, y); ctx.rotate(O.st === 'pounce' ? -0.7 : -1.25 + Math.sin(O.run) * 0.06); ctx.translate(-8, 34);
  drawOwlbear(0, 0, 0.78, { pose: O.st === 'pounce' ? 'leap' : 'run', run: O.run, t: F.t, face: 1, roar: O.roar > 0 ? Math.min(1, O.roar / 12) : 0 });
  ctx.restore();
}

// ==========================================
// THE NEST
// ==========================================
function drawTreeNest(F, S, s, W, H) {
  const G = treeNestGeom(), t = S.clock;
  treeSky(1, W, H);
  retGlow(W * 0.3, H * 0.42, W * 0.7, '255,220,150', 0.55);
  ctx.fillStyle = '#fff0c8'; ctx.beginPath(); ctx.arc(W * 0.3, H * 0.42, 26, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,235,215,0.30)'; ctx.beginPath(); ctx.ellipse((i * 97 + t * 0.12) % (W + 160) - 80, H * (0.22 + hash2(i, 4) * 0.2), 70, 7, 0, 0, Math.PI * 2); ctx.fill(); }
  // the forest far below, all the way to the edge of the world
  for (let k = 0; k < 3; k++) { ctx.fillStyle = ['#a8806e', '#6f6a5c', '#42533f'][k]; ctx.beginPath(); ctx.moveTo(0, H); for (let x = -10; x <= W + 20; x += 14) ctx.lineTo(x, H * (0.50 + k * 0.055) - Math.abs(Math.sin(x * 0.045 + k * 2)) * 12 - hash2(Math.floor(x / 14), k) * 8); ctx.lineTo(W, H); ctx.fill(); }
  // the crown of the tree: great limbs spreading out to hold the nest
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const limb = (p, w) => [['#1c120a', w + 5], ['#6a4f37', w], ['#957150', w * 0.3]].forEach(([c, lw], i) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(p[0] - i * 2, p[1] - i * 2); ctx.bezierCurveTo(p[2], p[3] - i * 4, p[4], p[5] - i * 4, p[6], p[7] - i * 3); ctx.stroke(); });
  limb([G.x - 20, H + 60, G.x - 30, G.y + 180, W * 0.2, G.y + 90, -30, G.perchY + 28], 34);
  limb([G.x, H + 60, G.x - 10, G.y + 160, G.x - G.rx, G.y + 100, G.x - G.rx - 14, G.y - 14], 30);
  limb([G.x + 10, H + 60, G.x + 20, G.y + 160, G.x + G.rx, G.y + 100, G.x + G.rx + 18, G.y - 40], 32);
  limb([G.x, H + 80, G.x, G.y + 200, G.x, G.y + 120, G.x, G.y + 50], 74);
  // blossoming leaves round it
  [[0.02, 0.02, 0], [0.12, 0.10, 1], [0.99, -0.14, 2], [0.90, 0.10, 3], [0.28, 0.14, 2], [1.02, 0.04, 1], [0.75, 0.16, 0], [0.48, 0.17, 3]].forEach(([fx, fy, v]) => {
    const x = fx * W, y = G.y + fy * H + Math.sin(t * 0.02 + v) * 2; ctx.drawImage(treeLeaves(v), x - 75, y - 40, 150, 74); ctx.drawImage(treeBlooms(v, v), x - 75, y - 40, 150, 74);
  });
  treeDrawNestBack(G);
  // three owlets, bouncing when their mother is home; two in front of her
  const hop = i => S.home ? Math.abs(Math.sin(t * 0.14 + i * 1.3)) * 9 : Math.sin(t * 0.05 + i) * 1.5;
  const beg = !S.home || (s.act === 'cuddle');
  if (S.owlX < 1.3 || S.home) {
    const roar = S.puff > 0 ? Math.sin(S.puff / 26 * Math.PI) * 0.7 : 0;
    drawOwlbear(W * S.owlX, G.y + 12 - S.owlHop, 0.95, { pose: S.home ? 'run' : 'leap', run: S.home ? 0 : S.t * 0.3, t: t, face: -1, roar: roar });
  }
  [[-0.66, 0.74], [-0.30, 0.86], [0.10, 0.70]].forEach(([fx, sc], i) => treeDrawOwlet(G.x + fx * G.rx, G.y + 10 - hop(i), sc * 1.1, t + i * 37, beg, S.home ? 1 : -1));
  treeDrawNestFront(G, t);
  S.hearts.forEach(h => { if (h.t < 0) return; ctx.globalAlpha = Math.min(1, (100 - h.t) / 40); heartPath(h.x + Math.sin(h.t * 0.08) * 8, h.y - h.t * 0.7, 15); ctx.fillStyle = '#ff6b81'; ctx.fill(); ctx.globalAlpha = 1; });
  if (s.act === 'hoot' || s.say === 'OWLB') {
    const k = s.act === 'hoot' ? ((S.t - 30) % 70) / 70 : -1;
    if (k >= 0 && S.t < 170) { ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); ctx.textAlign = 'center'; ctx.font = 'bold 26px "Proxima Nova", sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(60,35,20,0.8)'; ctx.fillStyle = '#fff1c8'; const x = W * S.owlX - 70, y = G.y - 130 - k * 26; ctx.strokeText('HOO HOO HOOO', x, y); ctx.fillText('HOO HOO HOOO', x, y); ctx.restore(); }
  }
  forDrawLeaves(F, 'TREE');
  drawDragon(dragon.x, dragon.y);
  drawParticles();
}
function treeTwigs(G, n, y0, y1, seed, cols) {
  for (let i = 0; i < n; i++) {
    const u = hash2(seed + i, 1) * 2 - 1, v = hash2(seed + i, 2), x = G.x + u * G.rx * (1 - v * 0.22), y = G.y + y0 + (y1 - y0) * v + u * u * -14, L = 26 + hash2(seed + i, 3) * 34, a = (hash2(seed + i, 4) - 0.5) * 0.7 - u * 0.35;
    ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 2.5 + hash2(seed + i, 5) * 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * L / 2, y - Math.sin(a) * L / 2); ctx.lineTo(x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2); ctx.stroke();
  }
}
function treeDrawNestBack(G) {
  ctx.fillStyle = '#24170e'; ctx.beginPath(); ctx.ellipse(G.x, G.y + 6, G.rx, 30, 0, 0, Math.PI * 2); ctx.fill();
  treeTwigs(G, 34, -22, 2, 500, ['#4a3420', '#5c4229', '#3a2817']);
}
function treeDrawNestFront(G, t) {
  ctx.fillStyle = '#3a2817'; ctx.beginPath(); ctx.moveTo(G.x - G.rx, G.y); ctx.quadraticCurveTo(G.x - G.rx * 0.8, G.y + 78, G.x, G.y + 80); ctx.quadraticCurveTo(G.x + G.rx * 0.8, G.y + 78, G.x + G.rx, G.y); ctx.quadraticCurveTo(G.x, G.y + 34, G.x - G.rx, G.y); ctx.fill();
  treeTwigs(G, 70, 18, 66, 700, ['#7a5a38', '#5c4229', '#93714a', '#4a3420']);
  for (let i = 0; i < 7; i++) { const x = G.x + (i - 3) * G.rx * 0.27; ctx.fillStyle = i % 2 ? '#e6d6b4' : '#c4ab80'; ctx.save(); ctx.translate(x, G.y + 26 + (i % 3) * 7); ctx.rotate(-0.6 + i * 0.2); ctx.beginPath(); ctx.ellipse(0, 0, 11, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }   // downy feathers
}
// a ball of down with round eyes and bear's ears
function treeDrawOwlet(x, y, sc, t, beg, face) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * face, sc);
  ctx.fillStyle = '#8a6a48'; ctx.beginPath(); ctx.ellipse(0, -18, 23, 22, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.arc(Math.cos(a) * 20, -18 + Math.sin(a) * 19, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#b8966a'; ctx.beginPath(); ctx.ellipse(3, -10, 14, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a2e'; [[-13, -56], [13, -56]].forEach(e => { ctx.beginPath(); ctx.arc(e[0], e[1], 6.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = '#8a6a48'; ctx.beginPath(); ctx.arc(0, -44, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0e2c4'; ctx.beginPath(); ctx.arc(-6, -43, 9.5, 0, Math.PI * 2); ctx.arc(8, -43, 9.5, 0, Math.PI * 2); ctx.fill();
  const bl = t % 130 < 7;
  [-6, 8].forEach(e => { if (bl) { ctx.fillStyle = '#6b4a2e'; ctx.fillRect(e - 6, -44, 12, 2.5); return; } ctx.fillStyle = '#f0a020'; ctx.beginPath(); ctx.arc(e, -43, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(e + 0.6, -43, 4.4, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(e - 2, -46, 2.2, 2.2); });
  const o = beg ? Math.max(0, Math.sin(t * 0.22)) * 6 : 0;
  ctx.fillStyle = '#5a1a1a'; if (o > 1) { ctx.beginPath(); ctx.moveTo(-3, -37); ctx.lineTo(5, -37); ctx.lineTo(1, -32 + o); ctx.fill(); }
  ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.moveTo(-3, -39); ctx.lineTo(5, -39); ctx.lineTo(1, -32); ctx.fill();
  ctx.restore();
}
function treeOwlPortrait() {
  return treeSprite('portrait', 64, 64, g => {
    const bg = g.createRadialGradient(32, 28, 4, 32, 32, 46); bg.addColorStop(0, '#f0b878'); bg.addColorStop(1, '#5a3a3a'); g.fillStyle = bg; g.fillRect(0, 0, 64, 64);
    const C = (x, y, r, c, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry || r, 0, 0, Math.PI * 2); g.fill(); };
    C(32, 70, 30, '#6b4a2e', 22); for (let i = 0; i < 12; i++) C(8 + (i % 6) * 10, 55 + Math.floor(i / 6) * 7, 6, i % 2 ? '#d8c39a' : '#c4ab80', 4.5);
    g.fillStyle = '#4a3020'; [[12, 14, 4, -1], [52, 14, 60, -1]].forEach(([x, y, tx, ty]) => { g.beginPath(); g.moveTo(x - 6, y + 9); g.lineTo(tx, ty); g.lineTo(x + 7, y + 5); g.fill(); });
    C(32, 32, 24, '#7a5434'); for (let i = 0; i < 9; i++) C(16 + i * 4, 14 + Math.abs(i - 4), 3, '#8a6440', 4);
    C(22, 32, 12.5, '#a07a4a'); C(42, 32, 12.5, '#a07a4a'); C(22, 32, 11.5, '#e6d6b4'); C(42, 32, 11.5, '#e6d6b4');
    [22, 42].forEach(x => { C(x, 31, 7.5, '#f0a020'); C(x, 31, 4.4, '#111'); g.fillStyle = '#fff'; g.fillRect(x - 3, 27, 2.4, 2.4); });
    g.strokeStyle = '#4a3020'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(12, 21); g.lineTo(26, 25); g.moveTo(52, 21); g.lineTo(38, 25); g.stroke();
    g.fillStyle = '#3a2a1a'; g.beginPath(); g.moveTo(27, 36); g.quadraticCurveTo(32, 33, 37, 36); g.quadraticCurveTo(36, 46, 32, 50); g.quadraticCurveTo(28, 46, 27, 36); g.fill(); g.fillStyle = '#c8a040'; g.beginPath(); g.moveTo(29.5, 36.5); g.lineTo(34.5, 36.5); g.lineTo(32, 43); g.fill();
  });
}
