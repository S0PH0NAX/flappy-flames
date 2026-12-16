// render-wizard.js — the fight with Phaeton (wizard.js): the broken crown above the clouds, the giant, the tiny wizard.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const WIZ_GREEN = '90,255,170';

function drawWizard(R, S, s) {
  const Z = R.wiz, W = width, H = height, gY = retFloorY(), t = Z.t;
  wizDrawSky(R, Z, W, H, gY, t);
  if (Z.tiny > 0) wizDrawTower(Z, W, gY, t, Z.tiny);
  if (Z.giant > 0.35) wizDrawGiant(Z, W, gY, t, Math.min(1, (Z.giant - 0.35) / 0.35), s);
  if (Z.giant < 0.6) wizDrawHim(Z, S, s, W, gY, t);
  Z.pillars.forEach(p => wizDrawPillar(p, gY, t));
  Z.walls.forEach(w => wizDrawWall(w, gY, t));
  Z.boulders.forEach(b => wizDrawBoulder(b, t));
  Z.moths.forEach(m => wizDrawMoth(m.x, m.y, m.t, m.hp < 2));
  Z.hearts.forEach(h => retDrawHeart(h.x, h.y, h.t));
  wizDrawDragon(Z);
  if (Z.hand) wizDrawHandAttack(Z.hand, W, gY, t);
  Z.bolts.forEach(b => { retGlow(b.x, b.y, 12, WIZ_GREEN, 0.9); ctx.fillStyle = '#eafff2'; ctx.fillRect(b.x - 2, b.y - 2, 4, 4); });
  Z.chips.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.fillStyle = '#0a0f12'; ctx.fillRect(-c.r / 2 - 1, -c.r / 2 - 1, c.r + 2, c.r + 2); ctx.fillStyle = '#8fa0a4'; ctx.fillRect(-c.r / 2, -c.r / 2, c.r, c.r); ctx.restore(); });
  drawParticles();
  // the clouds they fight above hide the bottom of everything
  wizDrawClouds(R, Z, W, H, gY, t, true);
  if (Z.flash > 0) { ctx.fillStyle = 'rgba(200,255,225,' + Math.min(1, Z.flash) + ')'; ctx.fillRect(0, 0, W, H); }
  if (state === 'PLAYING' || state === 'GAMEOVER') wizDrawBar(Z, W, gY);
}
function wizDrawDragon(Z) {
  if (Math.abs(Z.sz - 1) < 0.01) { drawDragon(dragon.x, dragon.y); return; }
  if (Z.sz < 0.7) retGlow(dragon.x, dragon.y, 30, '255,190,120', 0.35);      // so a tiny dragon never gets lost
  ctx.save(); ctx.translate(dragon.x, dragon.y); ctx.scale(Z.sz, Z.sz); drawDragon(0, 0); ctx.restore();
}

// above the clouds at night: the moon, the far pale threads going up and up, green lightning in the cloud tops
function wizDrawSky(R, Z, W, H, gY, t) {
  ctx.fillStyle = '#05090d'; ctx.fillRect(0, 0, W, H);
  drawNightSky(); drawMoon();
  const g = ctx.createLinearGradient(0, 0, 0, gY); g.addColorStop(0, 'rgba(6,20,30,0.35)'); g.addColorStop(0.6, 'rgba(10,50,46,0.35)'); g.addColorStop(1, 'rgba(60,150,120,0.45)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, gY);
  for (let i = 0; i < 9; i++) strLine(hash2(i, 2) * W, gY, hash2(i, 2) * W + Math.sin(t * 0.006 + i) * 22, -10, 0.10 + 0.05 * Math.sin(t * 0.02 + i), t, 0);
  wizDrawClouds(R, Z, W, H, gY, t, false);
}
function wizDrawClouds(R, Z, W, H, gY, t, front) {
  for (let k = front ? 2 : 0; k < (front ? 3 : 2); k++) {
    const y = gY - [78, 44, 4][k], sp = [0.25, 0.5, 1][k];
    ctx.fillStyle = ['rgba(70,110,112,0.75)', 'rgba(48,82,86,0.9)', 'rgba(26,48,54,0.96)'][k];
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, y);
    const off = (R.scroll * sp) % 64;
    for (let i = -1; i < W / 64 + 2; i++) { const n = i + Math.floor(R.scroll * sp / 64), r = 30 + hash2(n, k + 5) * 16; ctx.arc(i * 64 - off + 32, y + 12, r, Math.PI, 0); }
    ctx.lineTo(W, H); ctx.fill();
  }
  if (!front && t % 200 < 10 && t % 4 < 2) { const x = hash2(Math.floor(t / 200), 3) * W; retGlow(x, gY - 40, 170, WIZ_GREEN, 0.4); }
}

// Phaeton at his own size (or tiny): on a floating slab of the crown, its stones turning round him
function wizDrawHim(Z, S, s, W, gY, t) {
  const tiny = Z.tiny, fade = Math.max(0, 1 - Z.giant * 1.7), sc = (2.1 + Z.giant * 13) * (1 - tiny) + 0.95 * tiny;
  if (fade <= 0) return;
  const x = Z.x, y = Z.y - Z.lift, end = S && S.kind === 'end', ward = Z.part === 3 && !(end && s.act !== 'burst');
  ctx.save(); ctx.globalAlpha *= fade;
  if (!Z.giant && tiny < 0.5 && !Z.lift) {
    ctx.fillStyle = '#0a0f12'; ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x + 50, y); ctx.lineTo(x + 30, y + 24); ctx.lineTo(x + 4, y + 36); ctx.lineTo(x - 28, y + 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#56686c'; ctx.fillRect(x - 47, y + 2, 94, 9); ctx.fillStyle = '#b9c6c8'; ctx.fillRect(x - 47, y + 2, 94, 3);
    ctx.fillStyle = '#3c4c50'; ctx.beginPath(); ctx.moveTo(x - 44, y + 11); ctx.lineTo(x + 44, y + 11); ctx.lineTo(x + 28, y + 22); ctx.lineTo(x + 4, y + 33); ctx.lineTo(x - 26, y + 20); ctx.fill();
  } else if (end && Z.lift) {                              // the empty slab
    ctx.fillStyle = '#56686c'; ctx.fillRect(x - 47, Z.y + 2, 94, 9); ctx.fillStyle = '#b9c6c8'; ctx.fillRect(x - 47, Z.y + 2, 94, 3);
  }
  retGlow(x, y - 20 * sc, 44 * sc, WIZ_GREEN, 0.42 + 0.25 * Z.cast);
  const beh = Z.part === 1 && !Z.giant;
  if (beh) Z.stones.forEach(q => { if (Math.cos(q.a) < 0) wizDrawStone(wizStone(q), q); });
  const shake = Z.hit > 0 ? (Math.random() - 0.5) * 3 : 0;
  if (Z.thread > 0) {                                      // the Angel's thread, down out of the clouds to his wrist
    const top = -20, yy = y - 60; strLine(x - 14, top, x - 14, top + (yy - top) * Z.thread, 0.95, t, Z.hot ? 1 : 0);
    retGlow(x - 14, top + (yy - top) * Z.thread, 22, '200,225,255', 0.7);
    if (Z.hot) for (let i = 0; i < 5; i++) drawFlame(x - 14, yy - 50 - i * 26, 20, 34, i * 3 + 1, 0.9);
  }
  ctx.save(); ctx.translate(x + shake, y);
  if (Z.lift) ctx.rotate(Math.sin(t * 0.09) * 0.16);
  if (Z.kneel > 0 && !Z.lift) ctx.scale(1, 1 - 0.2 * Z.kneel);
  drawPhaeton(0, 0, sc, Z.lift || Z.thread >= 1 ? 1 : Z.cast, t, -1);
  ctx.restore();
  if (Z.hit > 0 && !ward) retGlow(x, y - 20 * sc, 30 * sc, '255,220,150', 0.6);
  if (beh) Z.stones.forEach(q => { if (Math.cos(q.a) >= 0) wizDrawStone(wizStone(q), q); });
  if (ward) {                                              // his ward, thinner the more of it is burned away
    const r = 34, yy = y - 18, k = Math.max(0, Z.hp) / 100;
    ctx.strokeStyle = 'rgba(' + (Z.hit > 0 ? '255,230,170' : '150,255,205') + ',' + (0.45 + 0.5 * k) + ')'; ctx.lineWidth = 2 + 3 * k; ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(90,255,170,' + (0.08 + 0.14 * k) + ')'; ctx.fill();
    ctx.strokeStyle = 'rgba(235,255,245,0.8)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < (1 - k) * 7; i++) { const a = hash2(i, 4) * 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, yy + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a + 0.4) * r * 0.6, yy + Math.sin(a + 0.4) * r * 0.6); ctx.lineTo(x + Math.cos(a + 0.1) * r * 0.3, yy + Math.sin(a + 0.1) * r * 0.3); ctx.stroke(); }
  }
  ctx.restore();
}
function wizDrawStone(p, q) {
  if (p.r < 3) return;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(q.a * 1.3 + q.seed) * 0.5);
  const r = p.r; ctx.fillStyle = '#0a0f12'; ctx.fillRect(-r - 2, -r * 0.8 - 2, r * 2 + 4, r * 1.6 + 4); ctx.fillStyle = '#76888c'; ctx.fillRect(-r, -r * 0.8, r * 2, r * 1.6); ctx.fillStyle = '#b9c6c8'; ctx.fillRect(-r, -r * 0.8, r * 2, r * 0.25);
  ctx.fillStyle = '#4a5c60'; ctx.fillRect(-r, r * 0.5, r * 2, r * 0.3); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-r * 0.1, -r * 0.5, 2, r); ctx.restore();
}

// a swelling stone: the green rune on it throbs until it is burned
function wizDrawBoulder(b, t) {
  ctx.save(); ctx.translate(b.x, b.y);
  if (!b.small) retGlow(0, 0, b.r * 1.8, WIZ_GREEN, 0.4);
  ctx.rotate(b.a);
  const P = k => { ctx.beginPath(); for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9, r = (b.r + k) * (0.86 + hash2(i, b.seed) * 0.22); i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); };
  P(3); ctx.fillStyle = '#0a0f12'; ctx.fill();
  const g = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, 1, 0, 0, b.r * 1.1); g.addColorStop(0, '#b9c6c8'); g.addColorStop(0.5, '#76888c'); g.addColorStop(1, '#3a4a4e');
  P(0); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(10,18,20,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-b.r * 0.8, b.r * 0.1); ctx.lineTo(-b.r * 0.2, b.r * 0.35); ctx.lineTo(b.r * 0.1, b.r * 0.8); ctx.moveTo(b.r * 0.2, -b.r * 0.8); ctx.lineTo(b.r * 0.45, -b.r * 0.3); ctx.stroke();
  if (!b.small) {
    ctx.rotate(-b.a); const q = b.r * 0.42, l = 0.75 + 0.25 * Math.sin(t * 0.3);
    for (let i = 0; i < 2; i++) { ctx.strokeStyle = i ? '#eafff2' : 'rgba(90,255,170,' + l + ')'; ctx.lineWidth = i ? 1.6 : 5; ctx.beginPath(); ctx.arc(0, 0, q, 0, Math.PI * 2); ctx.moveTo(0, q * 0.6); ctx.lineTo(0, -q * 0.6); ctx.moveTo(-q * 0.4, -q * 0.15); ctx.lineTo(0, -q * 0.6); ctx.lineTo(q * 0.4, -q * 0.15); ctx.stroke(); }
  }
  ctx.restore();
}
function wizDrawWall(w, gY, t) {
  const B = 44, grow = Math.min(1, w.t / 45), top = w.gap - w.h / 2, bot = w.gap + w.h / 2;
  const block = (y, i) => {
    const k = Math.max(0, Math.min(1, grow * 2 - hash2(i, 3))), r = B / 2 * k, j = w.t < 58 ? Math.sin(t * 0.7 + i) * 1.4 : 0; if (r < 2) return;
    ctx.fillStyle = '#0a0f12'; ctx.fillRect(w.x - r - 2 + j, y - r - 2, r * 2 + 4, r * 2 + 4); ctx.fillStyle = i % 2 ? '#6c7e82' : '#7f9094'; ctx.fillRect(w.x - r + j, y - r, r * 2, r * 2);
    ctx.fillStyle = '#b9c6c8'; ctx.fillRect(w.x - r + j, y - r, r * 2, 4 * k); ctx.fillStyle = '#48595d'; ctx.fillRect(w.x - r + j, y + r - 6 * k, r * 2, 6 * k);
  };
  for (let y = top - B / 2, i = 0; y > -B; y -= B + 1, i++) block(y, i);
  for (let y = bot + B / 2, i = 20; y < gY + B; y += B + 1, i++) block(y, i);
  // the edges of the gap burn green, so it is plain where to go
  [top, bot].forEach(y => { retGlow(w.x, y, 40, WIZ_GREEN, 0.7 * grow); ctx.fillStyle = 'rgba(216,255,232,' + grow + ')'; ctx.fillRect(w.x - 22, y - 2, 44, 4); });
  if (w.t < 58) { ctx.strokeStyle = 'rgba(150,255,205,' + 0.5 * grow + ')'; ctx.lineWidth = 2; ctx.setLineDash([7, 8]); ctx.lineDashOffset = t; ctx.beginPath(); [top, bot].forEach(y => { ctx.moveTo(0, y); ctx.lineTo(w.x - 24, y); }); ctx.stroke(); ctx.setLineDash([]); }
}
function wizWarnColumn(x, hw, k, gY) {
  ctx.fillStyle = 'rgba(125,255,176,' + (0.10 + 0.18 * k) + ')'; ctx.fillRect(x - hw, 0, hw * 2, gY);
  ctx.fillStyle = 'rgba(216,255,232,' + (0.4 + 0.5 * k) + ')'; ctx.fillRect(x - hw, 0, 2, gY); ctx.fillRect(x + hw - 2, 0, 2, gY);
}
function wizArrow(x, y, dx, dy, on) {       // a chevron, pointing the way out
  if (!on) return; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ['#0a2018', '#e2ffee'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = i ? 5 : 9; ctx.beginPath(); ctx.moveTo(-6, -11); ctx.lineTo(6, 0); ctx.lineTo(-6, 11); ctx.moveTo(8, -11); ctx.lineTo(20, 0); ctx.lineTo(8, 11); ctx.stroke(); }); ctx.restore();
}
function wizDrawPillar(p, gY, t) {
  if (p.t < WIZ_WARN) {
    wizWarnColumn(p.x, p.w, p.t / WIZ_WARN, gY);
    for (let i = 0; i < 3; i++) drawFlame(p.x + (i - 1) * 18, gY + 4, 22, 30 + 40 * p.t / WIZ_WARN, i * 3, 0.9, FLAME_PAL_GREEN);
    wizArrow(p.x + p.w + 22, dragon.y, 1, 0, Math.floor(p.t / 8) % 2 === 0);
    return;
  }
  const u = p.t - WIZ_WARN, a = u < 24 ? 1 : Math.max(0, 1 - (u - 24) / 20), h = gY * Math.min(1.15, u / 7);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(p.x - p.w, 0, p.x + p.w, 0);
  g.addColorStop(0, 'rgba(40,200,110,0)'); g.addColorStop(0.5, 'rgba(190,255,220,' + 0.75 * a + ')'); g.addColorStop(1, 'rgba(40,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - p.w, gY - h, p.w * 2, h); ctx.restore();
  for (let i = 0; i < 12; i++) { const y = gY - i / 12 * h; drawFlame(p.x + Math.sin(t * 0.5 + i * 2) * p.w * 0.45, y + 20, p.w * 1.5, 110, i * 5 + 1, a * 0.9, FLAME_PAL_GREEN); }
}

// ==========================================
// THE GIANT
// ==========================================
let wizGiantCache = null;
function wizGiantSprite() {                  // head and shoulders, 420 x 620: painted once
  if (wizGiantCache) return wizGiantCache;
  const c = document.createElement('canvas'); c.width = 420; c.height = 620; const g = c.getContext('2d');
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
  const lin = (x0, x1, a, b, d) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, a); q.addColorStop(0.45, b); q.addColorStop(1, d); return q; };
  // the robe
  g.fillStyle = lin(0, 420, '#3a3080', '#241c52', '#0e0a24');
  g.beginPath(); g.moveTo(10, 620); g.bezierCurveTo(6, 430, 40, 330, 120, 300); g.lineTo(300, 300); g.bezierCurveTo(390, 330, 420, 420, 420, 620); g.fill();
  g.strokeStyle = 'rgba(8,5,24,0.55)'; g.lineWidth = 9; [[70, 350, 40], [120, 340, 100], [320, 350, 350], [365, 380, 400]].forEach(f => { g.beginPath(); g.moveTo(f[0], f[1]); g.quadraticCurveTo((f[0] + f[2]) / 2 + 8, 470, f[2], 620); g.stroke(); });
  // the hood: a deep peaked cowl
  g.fillStyle = lin(60, 360, '#4a3f98', '#2c2262', '#120d30');
  g.beginPath(); g.moveTo(84, 330); g.bezierCurveTo(50, 230, 66, 110, 150, 52); g.quadraticCurveTo(196, 14, 262, 6); g.quadraticCurveTo(252, 34, 276, 60); g.bezierCurveTo(352, 120, 362, 240, 322, 334); g.closePath(); g.fill();
  g.fillStyle = '#0b0820'; g.beginPath(); g.moveTo(106, 322); g.bezierCurveTo(82, 230, 98, 134, 180, 100); g.bezierCurveTo(264, 112, 286, 220, 276, 322); g.closePath(); g.fill();
  g.strokeStyle = '#9fe8c4'; g.lineWidth = 4; g.beginPath(); g.moveTo(106, 322); g.bezierCurveTo(82, 230, 98, 134, 180, 100); g.bezierCurveTo(264, 112, 286, 220, 276, 322); g.stroke();
  // the face, lit green from the staff at the left
  g.fillStyle = lin(112, 262, '#dfe6c4', '#b3a088', '#4a3f48');
  g.beginPath(); g.moveTo(118, 190); g.quadraticCurveTo(122, 140, 180, 132); g.quadraticCurveTo(246, 140, 254, 200); g.lineTo(248, 290); g.lineTo(130, 290); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(60,40,40,0.55)'; g.lineWidth = 3;
  [[134, 160, 178, 150, 226, 160], [140, 174, 178, 166, 220, 174]].forEach(q => { g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[2], q[3], q[4], q[5]); g.stroke(); });
  g.fillStyle = 'rgba(30,16,36,0.75)'; [[148, 212, 22, 15], [212, 212, 24, 15]].forEach(e => { g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3], 0, 0, Math.PI * 2); g.fill(); });
  // the beard, in long locks
  g.fillStyle = lin(110, 270, '#f2fff6', '#c9cbd6', '#70708a');
  g.beginPath(); g.moveTo(120, 250); g.quadraticCurveTo(140, 262, 172, 262); g.quadraticCurveTo(230, 264, 256, 246); g.bezierCurveTo(276, 340, 250, 450, 204, 540); g.quadraticCurveTo(190, 560, 178, 536); g.bezierCurveTo(120, 440, 106, 340, 120, 250); g.fill();
  for (let i = 0; i < 15; i++) { const x = 128 + i * 9; g.strokeStyle = i % 3 ? 'rgba(90,90,120,0.45)' : 'rgba(255,255,255,0.55)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, 268 + (i % 4) * 5); g.bezierCurveTo(x - 10 + i, 350, x + 8 - i, 420, 190 + (x - 190) * 0.25, 520 - (i % 5) * 16); g.stroke(); }
  g.strokeStyle = '#5a4a50'; g.lineWidth = 5; g.beginPath(); g.moveTo(146, 294); g.quadraticCurveTo(176, 284, 220, 288); g.stroke();
  // moustache, and the great hooked nose
  g.fillStyle = '#f0f2f4'; g.beginPath(); g.moveTo(176, 262); g.quadraticCurveTo(140, 264, 112, 306); g.quadraticCurveTo(146, 288, 178, 280); g.quadraticCurveTo(224, 286, 258, 304); g.quadraticCurveTo(226, 262, 176, 262); g.fill();
  poly([[170, 196], [190, 196], [202, 254], [186, 272], [154, 276], [140, 262], [158, 240]], '#8a7466'); poly([[170, 196], [181, 196], [180, 244], [174, 268], [152, 273], [143, 262], [160, 240]], '#e2d8b4');
  g.fillStyle = '#4a3430'; g.beginPath(); g.ellipse(166, 270, 8, 3.5, -0.1, 0, Math.PI * 2); g.ellipse(188, 266, 6, 3.5, 0.2, 0, Math.PI * 2); g.fill();
  // embroidery round the cowl's collar
  g.strokeStyle = '#9fe8c4'; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 372); g.quadraticCurveTo(110, 336, 124, 330); g.moveTo(276, 330); g.quadraticCurveTo(330, 344, 370, 384); g.stroke();
  for (let i = 0; i < 9; i++) { g.fillStyle = '#9fe8c4'; g.save(); g.translate(i < 5 ? 34 + i * 12 : 330 + (i - 5) * 18, i < 5 ? 420 - i * 10 : 410 + (i - 5) * 16); g.rotate(0.8); g.fillRect(-4, -4, 8, 8); g.restore(); }
  return wizGiantCache = c;
}
function wizDrawGiant(Z, W, gY, t, a, s) {
  const h = gY * 0.98, w = h * 420 / 620, x = W * 0.86 - w * 0.5 + Math.sin(t * 0.013) * 5, y = gY - h + 22 + Math.sin(t * 0.02) * 6 + (1 - a) * 80, C = wizCrystal(), k = h / 620;
  ctx.save(); ctx.globalAlpha = a;
  retGlow(W * 0.86, gY * 0.4, W * 0.6, WIZ_GREEN, 0.16);
  ctx.drawImage(wizGiantSprite(), x, y, w, h);
  // his eyes find the dragon
  const open = t % 190 < 8 ? 0.15 : 1;
  [148, 212].forEach(ex => {
    const px = x + ex * k, py = y + 212 * k, d = Math.atan2(dragon.y - py, dragon.x - px);
    ctx.fillStyle = '#e8ffe9'; ctx.beginPath(); ctx.ellipse(px, py, 16 * k, 10 * k * open, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1f9a5a'; ctx.beginPath(); ctx.ellipse(px + Math.cos(d) * 6 * k, py + Math.sin(d) * 4 * k, 8 * k, 8 * k * open, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#06110b'; ctx.beginPath(); ctx.arc(px + Math.cos(d) * 6 * k, py + Math.sin(d) * 4 * k, 3.6 * k * open, 0, Math.PI * 2); ctx.fill();
  });
  // heavy lids and brows, drawn down in fury
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = '#8f7f72'; ctx.beginPath(); ctx.moveTo(126, 190); ctx.lineTo(172, 190); ctx.lineTo(170, 214); ctx.quadraticCurveTo(148, 202, 128, 205); ctx.fill(); ctx.beginPath(); ctx.moveTo(236, 190); ctx.lineTo(190, 190); ctx.lineTo(190, 214); ctx.quadraticCurveTo(212, 202, 234, 205); ctx.fill();
  ctx.fillStyle = '#f2f4f6'; ctx.strokeStyle = 'rgba(40,30,50,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(108, 172); ctx.quadraticCurveTo(140, 172, 174, 198); ctx.lineTo(171, 212); ctx.quadraticCurveTo(140, 192, 106, 192); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(256, 170); ctx.quadraticCurveTo(222, 172, 188, 198); ctx.lineTo(191, 212); ctx.quadraticCurveTo(222, 192, 258, 190); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  // the staff, a tree trunk of a thing, and the hand that holds it
  const bx = W * 0.70, by = gY + 60;
  ctx.lineCap = 'round'; [['#150c06', 22], ['#5a3a1e', 16], ['#8a6038', 5]].forEach((q, i) => { ctx.strokeStyle = q[0]; ctx.lineWidth = q[1]; ctx.beginPath(); ctx.moveTo(C.x - i * 1.5, C.y + 34); ctx.lineTo(bx - i * 1.5, by); ctx.stroke(); });
  const hy = C.y + (by - C.y) * 0.52, hx = C.x + (bx - C.x) * 0.52;
  ctx.strokeStyle = '#0e0a24'; ctx.lineWidth = 74; ctx.beginPath(); ctx.moveTo(hx + 62, hy + 18); ctx.lineTo(W + 60, gY * 0.95); ctx.stroke(); ctx.strokeStyle = '#2c2262'; ctx.lineWidth = 64; ctx.stroke(); ctx.strokeStyle = '#9fe8c4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + 34, hy - 22); ctx.lineTo(hx + 30, hy + 50); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#2a1d1c'; ctx.beginPath(); ctx.roundRect(hx - 21, hy - 25 + i * 15, 48, 16, 8); ctx.fill(); ctx.fillStyle = i % 2 ? '#c4b294' : '#d2c2a4'; ctx.beginPath(); ctx.roundRect(hx - 19, hy - 23 + i * 15, 44, 12, 6); ctx.fill(); }
  // the crystal
  const hp = Z.part === 2 && !(s && s.act === 'part') ? Math.max(0, Z.hp) / 100 : 1, r = 34, pulse = 1 + Math.sin(t * 0.1) * 0.05;
  const broken = s && s.act === 'swell';
  if (!broken) {
    retGlow(C.x, C.y, 110 * pulse, Z.hit > 0 ? '255,235,170' : WIZ_GREEN, 0.85);
    ctx.save(); ctx.translate(C.x, C.y); ctx.scale(pulse, pulse);
    const G = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0] * r, p[1] * r) : ctx.moveTo(p[0] * r, p[1] * r)); ctx.closePath(); ctx.fill(); };
    G([[0, -1.35], [0.82, -0.4], [0.62, 0.8], [0, 1.2], [-0.62, 0.8], [-0.82, -0.4]], '#0c3a24'); G([[0, -1.22], [0.72, -0.36], [0.54, 0.74], [0, 1.08], [-0.54, 0.74], [-0.72, -0.36]], Z.hit > 0 ? '#eafff2' : '#4fe894'); G([[0, -1.22], [-0.72, -0.36], [-0.16, -0.2]], '#d8ffe8'); G([[-0.72, -0.36], [-0.54, 0.74], [-0.16, -0.2]], '#8dffbf'); G([[0.72, -0.36], [0.54, 0.74], [0.2, 0.1]], '#249a5c');
    ctx.strokeStyle = '#07160e'; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let i = 0; i < (1 - hp) * 9; i++) { const an = hash2(i, 8) * 6.28; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * 0.4 * r, Math.sin(an) * 0.5 * r); ctx.lineTo(Math.cos(an + 0.35) * 0.62 * r, Math.sin(an + 0.35) * 0.9 * r); }
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
// a hand bigger than a house: fingers along +y, the sleeve behind it
function wizDrawHand(x, y, rot, sc) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.fillStyle = '#0e0a24'; ctx.beginPath(); ctx.moveTo(-40, -70); ctx.lineTo(-84, -900); ctx.lineTo(84, -900); ctx.lineTo(40, -70); ctx.fill(); ctx.fillStyle = '#2c2262'; ctx.beginPath(); ctx.moveTo(-36, -74); ctx.lineTo(-78, -900); ctx.lineTo(66, -900); ctx.lineTo(28, -74); ctx.fill();
  ctx.fillStyle = '#9fe8c4'; ctx.fillRect(-42, -82, 84, 7);
  const F = [[-34, 46, 15], [-12, 62, 16], [11, 60, 16], [33, 44, 14]];
  ['#2a1d1c', '#cdbb9c'].forEach((col, i) => {
    ctx.fillStyle = ctx.strokeStyle = col; const o = i ? 0 : 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.roundRect(-44 - o, -78 - o, 88 + o * 2, 76 + o * 2, 22); ctx.fill();
    F.forEach(f => { ctx.lineWidth = f[2] * 1.3 + o * 2; ctx.beginPath(); ctx.moveTo(f[0], -14); ctx.lineTo(f[0] * 1.15, f[1] - 12); ctx.stroke(); });
    ctx.lineWidth = 21 + o * 2; ctx.beginPath(); ctx.moveTo(-36, -50); ctx.quadraticCurveTo(-66, -34, -62, -4); ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(90,64,56,0.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); F.forEach(f => { ctx.moveTo(f[0] * 1.1 - 7, 14); ctx.lineTo(f[0] * 1.1 + 7, 14); }); ctx.moveTo(-26, -40); ctx.quadraticCurveTo(0, -24, 28, -42); ctx.stroke();
  ctx.fillStyle = '#efe6cf'; F.forEach(f => { ctx.beginPath(); ctx.ellipse(f[0] * 1.15, f[1] - 8, 5, 7, 0, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
}
function wizDrawHandAttack(H, W, gY, t) {
  const warn = H.t < H.warn, k = Math.min(1, H.t / H.warn), blink = Math.floor(H.t / 8) % 2 === 0;
  if (H.k === 'swat') {
    if (warn) {
      ctx.fillStyle = 'rgba(125,255,176,' + (0.08 + 0.20 * k) + ')'; ctx.fillRect(0, H.y - 48, W, 96); ctx.fillStyle = 'rgba(216,255,232,' + (0.4 + 0.5 * k) + ')'; ctx.fillRect(0, H.y - 48, W, 2); ctx.fillRect(0, H.y + 46, W, 2);
      wizArrow(150, H.y - 66, 0, -1, blink && H.y > 120); wizArrow(150, H.y + 66, 0, 1, blink && H.y < gY - 120);
      wizDrawHand(W + 50 - 34 * k, H.y, Math.PI / 2, 0.98);
    } else wizDrawHand(W + 16 + (64 - W - 16) * H.out, H.y, Math.PI / 2, 0.98);
  } else {
    if (warn) { wizWarnColumn(H.x, 50, k, gY); wizArrow(H.x + 72, dragon.y, 1, 0, blink); wizDrawHand(H.x, -70 + 40 * k, 0, 1); }
    else wizDrawHand(H.x, -30 + (gY - 20) * H.out, 0, 1);
  }
}
function wizDrawMoth(x, y, t, hurt) {
  const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.32));
  retGlow(x, y, 34, '235,225,190', 0.25);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.05) * 0.3);
  [-1, 1].forEach(q => { ctx.save(); ctx.scale(q * f, 1);
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.moveTo(0, -5); ctx.quadraticCurveTo(20, -30, 34, -20); ctx.quadraticCurveTo(34, 2, 12, 5); ctx.quadraticCurveTo(26, 12, 16, 25); ctx.quadraticCurveTo(4, 20, 0, 6); ctx.fill();
    ctx.fillStyle = hurt ? '#e0a070' : '#d9ccae'; ctx.beginPath(); ctx.moveTo(1, -4); ctx.quadraticCurveTo(19, -26, 31, -18); ctx.quadraticCurveTo(31, 0, 11, 3); ctx.quadraticCurveTo(22, 12, 15, 21); ctx.quadraticCurveTo(5, 17, 1, 5); ctx.fill();
    ctx.fillStyle = '#7a4a2e'; ctx.beginPath(); ctx.arc(21, -12, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.arc(21, -12, 2.4, 0, Math.PI * 2); ctx.fill(); ctx.restore(); });
  ctx.fillStyle = '#4a3828'; ctx.beginPath(); ctx.ellipse(0, 2, 5, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#d8c8a8'; ctx.beginPath(); ctx.arc(0, -10, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a01818'; ctx.fillRect(-4, -12, 3, 3); ctx.fillRect(1, -12, 3, 3);
  ctx.strokeStyle = '#d8c8a8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-2, -15); ctx.quadraticCurveTo(-8, -22, -13, -20); ctx.moveTo(2, -15); ctx.quadraticCurveTo(8, -22, 13, -20); ctx.stroke(); ctx.restore();
}

// part 3: his whole tower, no taller than Cyndraxx's leg, and the castle like a toy below it
function wizDrawTower(Z, W, gY, t, a) {
  const cx = W * 0.79, top = gY * 0.70, R = 30;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 160);
  ctx.fillStyle = '#16262c'; for (let i = 0; i < 9; i++) { const x = W * 0.36 + i * W * 0.08, h = 26 + hash2(i, 6) * 30; ctx.fillRect(x, gY - h - 12, 20, h + 20); ctx.beginPath(); ctx.moveTo(x - 3, gY - h - 12); ctx.lineTo(x + 10, gY - h - 34); ctx.lineTo(x + 23, gY - h - 12); ctx.fill(); }
  ctx.fillRect(W * 0.34, gY - 26, W * 0.7, 40); ctx.fillStyle = '#ffd98a'; for (let i = 0; i < 12; i++) ctx.fillRect(W * 0.37 + i * W * 0.052, gY - 30 - hash2(i, 9) * 14, 2, 4);
  const g = ctx.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, '#1b272c'); g.addColorStop(0.4, '#7f9094'); g.addColorStop(1, '#121c20');
  ctx.fillStyle = '#0a0f12'; ctx.fillRect(cx - R - 2, top - 2, R * 2 + 4, gY - top); ctx.fillStyle = g; ctx.fillRect(cx - R, top, R * 2, gY - top);
  for (let y = top + 12, i = 0; y < gY; y += 17, i++) {
    ctx.fillStyle = '#0a0f12'; ctx.fillRect(cx - R - 7, y - 1, R * 2 + 14, 7); ctx.fillStyle = '#93a4a8'; ctx.fillRect(cx - R - 6, y, R * 2 + 12, 4);
    const q = (t * 0.02 * (i % 2 ? 1 : -1) + i) % 2, gx = cx + Math.sin(q * Math.PI) * (R + 2); if (Math.cos(q * Math.PI) > 0) { ctx.fillStyle = '#2a3a3f'; ctx.fillRect(gx - 6, y - 1, 12, 7); }
    ctx.fillStyle = 'rgba(125,255,176,0.8)'; ctx.fillRect(cx - 14 + (i * 11) % 26, y + 8, 2.5, 4);
  }
  for (let i = -3; i <= 3; i++) { ctx.fillStyle = '#0a0f12'; ctx.fillRect(cx + i * 10 - 4, top - 10, 8, 12); ctx.fillStyle = '#93a4a8'; ctx.fillRect(cx + i * 10 - 3, top - 9, 6, 10); }
  Z.burns.forEach(b => drawFlame(b.x * W, b.y * gY + 8, 16, 30 + 8 * Math.sin(t * 0.2 + b.s), b.s, 0.95));
  ctx.restore();
}

// three lives in one bar: the part being fought drains from the right
function wizDrawBar(Z, W, gY) {
  const bw = Math.min(300, W - 40), bx = (W - bw) / 2, by = gY - 24, bh = 10, k = bw / 3;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6); ctx.fillStyle = '#0c2a1c'; ctx.fillRect(bx, by, bw, bh);
  const left = (3 - Z.part) * k;
  ctx.fillStyle = '#eafff2'; ctx.fillRect(bx, by, left + k * Math.max(0, Z.shownHp) / 100, bh);
  const g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#a8ffcf'); g.addColorStop(1, '#2fae6c'); ctx.fillStyle = g; ctx.fillRect(bx, by, left + k * Math.max(0, Z.hp) / 100, bh);
  ctx.fillStyle = '#04100a'; ctx.fillRect(bx + k - 1.5, by, 3, bh); ctx.fillRect(bx + k * 2 - 1.5, by, 3, bh);
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.fillStyle = '#d8ffe8'; const n = ['', 'PHAETON THE WIZARD', 'PHAETON THE ENORMOUS', 'PHAETON THE VERY SMALL'][Z.part]; ctx.strokeText(n, W / 2, by - 7); ctx.fillText(n, W / 2, by - 7);
  ctx.restore();
}
