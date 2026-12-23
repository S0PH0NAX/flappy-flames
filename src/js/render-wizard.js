// render-wizard.js — the fight with Phaeton (wizard.js): the broken crown above the clouds, then the chase through the castle.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const WIZ_GREEN = '90,255,170';

function drawWizard(R, S, s) {
  const Z = R.wiz, W = width, H = height, gY = retFloorY(), t = Z.t, chase = Z.part === 2;
  if (chase) wizDrawCastle(R, Z, W, H, gY, t); else wizDrawSky(R, Z, W, H, gY, t);
  if (chase) Z.towers.forEach(T => wizDrawTower(T, Z, gY, t));
  Z.pillars.forEach(p => wizDrawPillar(p, gY, t));
  Z.walls.forEach(w => wizDrawWall(w, gY, t));
  Z.boulders.forEach(b => wizDrawBoulder(b, t));
  if (Z.horse) wizDrawHorses(Z, gY);
  if (Z.clem) wizDrawClem(Z.clem, t);
  if (chase) wizDrawSteps(Z);
  wizDrawHim(Z, S, s, W, gY, t);
  Z.blasts.forEach(b => { if (b.t < b.fuse) wizDrawBlast(b); });
  Z.marks.forEach(m => wizDrawMark(m, t));
  Z.rocks.forEach(k => wizDrawRock(k));
  Z.spells.forEach(p => wizDrawSpell(p, t));
  Z.hearts.forEach(h => retDrawHeart(h.x, h.y, h.t));
  wizDrawDragon(Z, t);
  Z.blasts.forEach(b => { if (b.t >= b.fuse) wizDrawBlast(b); });
  Z.chips.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.fillStyle = '#0a0f12'; ctx.fillRect(-c.r / 2 - 1, -c.r / 2 - 1, c.r + 2, c.r + 2); ctx.fillStyle = '#8fa0a4'; ctx.fillRect(-c.r / 2, -c.r / 2, c.r, c.r); ctx.restore(); });
  drawParticles();
  if (!chase) wizDrawClouds(R, Z, W, H, gY, t, true);   // the clouds round the crown hide the bottom of everything
  if (Z.flash > 0) { ctx.fillStyle = 'rgba(200,255,225,' + Math.min(1, Z.flash) + ')'; ctx.fillRect(0, 0, W, H); }
  if (Z.dark > 0) { ctx.fillStyle = 'rgba(0,0,0,' + Z.dark + ')'; ctx.fillRect(0, 0, W, H); }
  if (state === 'PLAYING' || state === 'GAMEOVER') wizDrawBar(Z, W, gY);
}
// Cyndraxx, Seluna's mirror in his claws, and the spell shield it throws up while the boost is held; lying dead at the end
function wizDrawDragon(Z, t) {
  if (Z.dead > 0) {
    ctx.save(); ctx.translate(dragon.x, dragon.y); ctx.rotate(0.35 * Z.dead); drawDragon(0, 0); ctx.restore();
    return;
  }
  drawDragon(dragon.x, dragon.y);
  if (Z.part !== 2 || !seluMirror) return;
  drawDragonMirror(Z.mk, t);
}
// Seluna's mirror in his claws, and its spell shield while the boost is held (also the climb, ascent.js)
function drawDragonMirror(mk, t) {
  const Z = { mk: mk }, M = wizMirrorPos();
  drawSeluMirror(dragon.x + 16, dragon.y + 12, 16 + 10 * Z.mk, { alpha: 1, glow: 0.3 + 0.7 * Z.mk, clock: t });
  if (Z.mk > 0.05) {
    const k = Z.mk, r = WIZ_SHIELD_R * (0.6 + 0.4 * k);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(M.x, M.y, r * 0.3, M.x, M.y, r);
    g.addColorStop(0, 'rgba(150,110,230,0)'); g.addColorStop(0.75, 'rgba(170,130,255,' + 0.22 * k + ')'); g.addColorStop(1, 'rgba(230,212,255,' + 0.5 * k + ')');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(M.x, M.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(240,228,255,' + 0.85 * k + ')'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(M.x, M.y, r, -1.3, 1.3); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = t * 0.05 + i * 1.05; ctx.fillStyle = 'rgba(255,255,255,' + 0.8 * k + ')'; ctx.fillRect(M.x + Math.cos(a) * r - 1.5, M.y + Math.sin(a) * r - 1.5, 3, 3); }
    ctx.restore();
  }
}

// the chase: the castle at night going by at a furious speed
function wizDrawCastle(R, Z, W, H, gY, t) {
  drawNightSky(); drawMoon(); drawGiantClouds(); drawParallaxCastleBackground();
  ctx.fillStyle = 'rgba(40,120,90,0.08)'; ctx.fillRect(0, 0, W, gY);
  for (let i = 0; i < 7; i++) strLine(hash2(i, 12) * W, -10, hash2(i, 12) * W + Math.sin(t * 0.006 + i) * 22, gY * 0.6, 0.08 + 0.04 * Math.sin(t * 0.02 + i), t, 0);
  // the rush of the wind
  if (Z.v > 1) {
    const n = 14, k = Math.min(1, Z.v / WIZ_CH_SPEED);
    ctx.strokeStyle = 'rgba(220,240,255,' + 0.16 * k + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const y = hash2(i, 41) * gY, x = W - ((R.scroll * (1.4 + hash2(i, 42)) + hash2(i, 43) * W) % (W + 200)), l = 40 + hash2(i, 44) * 70; ctx.moveTo(x, y); ctx.lineTo(x + l * k, y); }
    ctx.stroke();
  }
  // the bailey: trodden earth and cobbles
  ctx.fillStyle = '#17110d'; ctx.fillRect(0, gY, W, H - gY);
  ctx.fillStyle = '#3a2c20'; ctx.fillRect(0, gY, W, 3);
  ctx.fillStyle = '#2a2018'; const off = R.scroll % 34;
  for (let x = -off; x < W; x += 34) ctx.fillRect(x, gY + 8, 22, 6);
}
// a tower of the chase; a torn one shakes and glows green as it comes up out of the ground
function wizDrawTower(T, Z, gY, t) {
  if (T.gone) return;
  const r = wizTowerRect(T);
  if (r.x > width + 80 || r.x + r.w < -80) return;
  const j = T.grab ? (Math.random() - 0.5) * 4 * Math.min(1, T.gt / 20) : 0;
  ctx.save(); ctx.translate(j, 0);
  if (T.grab) retGlow(r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h) * 0.7, WIZ_GREEN, 0.5 * Math.min(1, T.gt / 30));
  drawMasonry(r.x, r.y, r.w, r.h, stonePalette, T);
  ctx.fillStyle = stonePalette.light; ctx.fillRect(r.x, r.y, 3, r.h);
  ctx.fillStyle = stonePalette.dark; ctx.fillRect(r.x + r.w - 3, r.y, 3, r.h);
  const mw = 12, n = Math.max(3, Math.floor((r.w + 12) / (mw * 2))), step = (r.w + 12) / n;
  if (!T.hang) {                           // a walkway and merlons on top
    drawMasonry(r.x - 6, r.y - 4, r.w + 12, 12, stonePalette, T);
    for (let i = 0; i < n; i++) { ctx.fillStyle = stonePalette.main; ctx.fillRect(r.x - 6 + i * step + 2, r.y - 16, mw, 12); ctx.fillStyle = stonePalette.light; ctx.fillRect(r.x - 6 + i * step + 2, r.y - 16, mw, 2); }
  } else {                                 // hanging from a bridge: a corbelled underside
    const by = r.y + r.h;
    drawMasonry(r.x - 6, by - 8, r.w + 12, 12, stonePalette, T);
    for (let i = 0; i < n; i++) { ctx.fillStyle = stonePalette.dark; ctx.beginPath(); ctx.moveTo(r.x - 6 + i * step + 2, by + 4); ctx.lineTo(r.x - 6 + i * step + 2 + mw, by + 4); ctx.lineTo(r.x - 6 + i * step + 2 + mw / 2, by + 14); ctx.fill(); }
  }
  for (let wy = r.y + 40; wy < r.y + r.h - 40; wy += 90) {
    ctx.fillStyle = hash2(T.seed, wy) < 0.3 ? '#e8a64a' : '#0b0f15';
    ctx.fillRect(r.x + r.w / 2 - 7, wy, 14, 22); ctx.beginPath(); ctx.arc(r.x + r.w / 2, wy, 7, Math.PI, 0); ctx.fill();
  }
  if (T.grab) {                            // the stone splitting along its courses
    ctx.strokeStyle = 'rgba(160,255,200,' + Math.min(1, T.gt / 40) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); for (let k = 0; k < 4; k++) { const y = r.y + r.h * (k + 1) / 5; ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w * 0.4, y + 6); ctx.lineTo(r.x + r.w, y - 4); } ctx.stroke();
  }
  ctx.restore();
}
function wizDrawRock(k) {
  ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.a);
  retGlow(0, 0, k.r * 1.6, WIZ_GREEN, 0.25);
  const r = k.r; ctx.fillStyle = '#0a0f12'; ctx.fillRect(-r - 2, -r * 0.8 - 2, r * 2 + 4, r * 1.6 + 4);
  ctx.fillStyle = k.seed % 2 ? '#6c7e82' : '#7f9094'; ctx.fillRect(-r, -r * 0.8, r * 2, r * 1.6);
  ctx.fillStyle = '#b9c6c8'; ctx.fillRect(-r, -r * 0.8, r * 2, 3); ctx.fillStyle = '#48595d'; ctx.fillRect(-r, r * 0.5, r * 2, r * 0.3);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-1, -r * 0.8, 2, r * 0.8);
  ctx.restore();
}
// his spells, drawn with Queen Seluna's sigils (sdSigil(), render-seluna-duel.js): green, and once the mirror has turned them, violet
function wizJag(x0, y0, x1, y1, n, amp, seed, col, a, w) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
  ctx.strokeStyle = 'rgba(' + col + ',' + a + ')'; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  for (let i = 1; i <= n; i++) { const u = i / n, j = i === n ? 0 : (hash2(seed + i, Math.floor(ret.wiz.t / 3)) - 0.5) * amp; ctx.lineTo(x0 + (x1 - x0) * u + nx * j, y0 + (y1 - y0) * u + ny * j); }
  ctx.stroke();
}
function wizDrawSpell(p, t) {
  const col = p.ref ? SD_VIOLET : SD_GREEN, core = p.ref ? '#f6efff' : '#eafff2', a = Math.atan2(p.vy, p.vx), sp = p.t * 0.12;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  if (p.k === 'orb') {                     // a weeping orb inside two counter-turning circles of glyphs
    sdGlow(p.x, p.y, 48, col, 0.55);
    sdSigil(p.x, p.y, 26, sp, 0.95, col);
    sdSigil(p.x, p.y, 17, -sp * 1.6, 0.8, p.ref ? SD_GREEN : SD_VIOLET);
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(p.x, p.y, 7 + Math.sin(t * 0.3 + p.t) * 1.5, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i++) { const q = sp * 2 + i * 2.09; ctx.fillStyle = 'rgba(' + SD_PALE + ',0.9)'; ctx.fillRect(p.x + Math.cos(q) * 33 - 2, p.y + Math.sin(q) * 33 - 2, 4, 4); }
  } else if (p.k === 'bolt') {             // a spear of lightning behind a spinning star
    const L = 70, bx = p.x - Math.cos(a) * L, by = p.y - Math.sin(a) * L;
    sdGlow(p.x, p.y, 44, col, 0.6);
    wizJag(bx, by, p.x, p.y, 7, 22, p.t * 7, col, 0.5, 8);
    wizJag(bx, by, p.x, p.y, 7, 22, p.t * 7, SD_PALE, 0.95, 2.4);
    wizJag(bx + 10, by - 8, p.x, p.y, 5, 30, p.t * 7 + 50, col, 0.6, 1.5);
    sdSigil(p.x, p.y, 18, sp * 2, 1, col);
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
  } else {                                 // the fan: small glyph wheels with a tail
    const L = 30;
    sdGlow(p.x, p.y, 28, col, 0.55);
    wizJag(p.x - Math.cos(a) * L, p.y - Math.sin(a) * L, p.x, p.y, 4, 12, p.t * 5, SD_PALE, 0.8, 2);
    sdSigil(p.x, p.y, 12, sp * 3, 1, col);
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// the great circles, rose and gold so they read as something else: they swell, fill and burst (no mirror turns them)
const WIZ_BLAST = '255,110,170', WIZ_BLAST2 = '255,210,120';
function wizDrawBlast(b) {
  const u = Math.min(1, b.t / b.fuse), after = b.t - b.fuse;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (after < 0) {
    const pulse = 0.6 + 0.4 * Math.sin(b.t * (0.2 + u * 0.6));
    sdGlow(b.x, b.y, b.R * (0.4 + 0.7 * u), WIZ_BLAST, 0.15 + 0.35 * u * pulse);
    sdSigil(b.x, b.y, b.R, b.rot, 0.35 + 0.6 * u, WIZ_BLAST);
    sdSigil(b.x, b.y, b.R * 0.55, -b.rot * 1.7, 0.3 + 0.6 * u, WIZ_BLAST2);
    ctx.strokeStyle = 'rgba(' + WIZ_BLAST2 + ',' + (0.5 + 0.5 * u) + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.R * (1 - u) + 6, 0, Math.PI * 2); ctx.stroke();   // the ring closing to the moment it bursts
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const q = b.rot * 0.5 + i * Math.PI / 3; ctx.moveTo(b.x + Math.cos(q) * b.R, b.y + Math.sin(q) * b.R); ctx.lineTo(b.x + Math.cos(q) * (b.R + 12), b.y + Math.sin(q) * (b.R + 12)); } ctx.stroke();
  } else {
    const k = after / 36, r = b.R * (1 + k * 0.5);
    sdGlow(b.x, b.y, r * 1.4, WIZ_BLAST2, 1 - k);
    ctx.fillStyle = 'rgba(255,240,250,' + Math.max(0, 0.9 - k * 2.5) + ')'; ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.95, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(' + WIZ_BLAST + ',' + (1 - k) + ')'; ctx.lineWidth = 6 * (1 - k) + 1; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + b.rot; wizJag(b.x, b.y, b.x + Math.cos(q) * r * 1.2, b.y + Math.sin(q) * r * 1.2, 5, 18, i * 13 + b.fuse, SD_PALE, 0.8 * (1 - k), 2); }
  }
  ctx.restore();
}
// his footsteps on the air: small flat glyph rings that spread and fade
function wizDrawSteps(Z) {
  Z.steps.forEach(q => { const u = q.t / 70; sdSigil(q.x, q.y, 9 + u * 14, q.t * 0.05, (1 - u) * (q.t < 5 ? q.t / 5 : 1), SD_GREEN, 0.3); });
}
// a sigil on him while a bolt takes aim; it locks red-gold
function wizDrawMark(m, t) {
  const k = Math.min(1, m.t / 20), r = 20 - 6 * k;
  ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(t * (m.lock ? 0 : 0.08));
  ctx.strokeStyle = m.lock ? 'rgba(255,220,140,0.95)' : 'rgba(150,255,205,' + 0.8 * k + ')'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(r + 3, 0); ctx.lineTo(r + 10, 0); ctx.stroke(); }
  ctx.restore();
}

// Phaeton: at the crown on his slab of stone; in the chase flying backward ahead, warded; on the ground at the end
function wizDrawHim(Z, S, s, W, gY, t) {
  const sc = 2.1, x = Z.x, chase = Z.part === 2, y = Z.y - (chase && state === 'PLAYING' ? Math.abs(Math.sin(t * Math.PI / 16)) * 3 : 0);   // a step on the air every 16 frames
  if (x > W + 60) return;
  if (!chase) {                            // the slab of the crown under him
    ctx.fillStyle = '#0a0f12'; ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.lineTo(x + 50, y); ctx.lineTo(x + 30, y + 24); ctx.lineTo(x + 4, y + 36); ctx.lineTo(x - 28, y + 22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#56686c'; ctx.fillRect(x - 47, y + 2, 94, 9); ctx.fillStyle = '#b9c6c8'; ctx.fillRect(x - 47, y + 2, 94, 3);
    ctx.fillStyle = '#3c4c50'; ctx.beginPath(); ctx.moveTo(x - 44, y + 11); ctx.lineTo(x + 44, y + 11); ctx.lineTo(x + 28, y + 22); ctx.lineTo(x + 4, y + 33); ctx.lineTo(x - 26, y + 20); ctx.fill();
  } else if (Z.v > 2) {                    // his wake, streaming back toward Cyndraxx
    for (let i = 1; i <= 4; i++) { ctx.save(); ctx.globalAlpha = 0.16 / i; drawPhaeton(x - i * 16, y + Math.sin(t * 0.1 - i) * 2, sc, Z.cast, t, -1); ctx.restore(); }
    ctx.strokeStyle = 'rgba(150,255,205,0.25)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 5; i++) { const yy = y - 70 + i * 16; ctx.moveTo(x - 18, yy); ctx.lineTo(x - 70 - hash2(i, Math.floor(t / 4)) * 50, yy); } ctx.stroke();
  }
  if (Z.horse && Z.horse.mounted) return;   // he rides away (wizDrawHorses)
  retGlow(x, y - 20 * sc, 44 * sc, WIZ_GREEN, 0.42 + 0.25 * Z.cast);
  const beh = !chase;
  if (beh) Z.stones.forEach(q => { if (Math.cos(q.a) < 0) wizDrawStone(wizStone(q), q); });
  const shake = Z.hit > 0 ? (Math.random() - 0.5) * 3 : 0, py = y - Z.lift;
  if (Z.thread > 0) {                      // the Angel's thread, down out of the clouds; it winds round him
    const top = -20, yy = py - 64, cut = Z.snap ? -30 - (Z.snap - 1) * 200 : 0;
    const bot = top + (yy - top) * Z.thread;
    if (Z.snap) { strLine(x - 4, top, x - 4, Math.max(top, yy - 150 + cut), 0.95, t, 0); retGlow(x - 4, yy - 150 + cut, 18, '255,170,90', Math.max(0, 1 - (Z.snap - 1))); }
    else { strLine(x - 4, top, x - 4, bot, 0.95, t, Z.hot ? 1 : 0); retGlow(x - 4, bot, 22, '200,225,255', 0.7); }
    if (Z.hot) for (let i = 0; i < 4; i++) drawFlame(x - 4, yy - 125 - i * 14, 18, 30, i * 3 + 1, 0.9);
  }
  ctx.save(); ctx.translate(x + shake, py);
  if (Z.coil > 0) ctx.rotate(Math.sin(t * 0.12) * 0.1 * Z.coil);
  if (Z.kneel > 0) ctx.scale(1, 1 - 0.2 * Z.kneel);
  drawPhaeton(0, 0, sc, Z.coil > 0 ? 1 : Z.cast, t, -1);
  ctx.restore();
  if (Z.coil > 0) {                        // the coils round his body
    ctx.save(); ctx.strokeStyle = 'rgba(238,246,255,' + 0.95 * Z.coil + ')'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { const yy = py - 14 - i * 16; ctx.beginPath(); ctx.ellipse(x, yy, 15, 5, 0.15, Math.PI * (i % 2 ? 0.1 : 1.1), Math.PI * (i % 2 ? 1.0 : 2.0)); ctx.stroke(); }
    ctx.restore();
  }
  if (Z.hit > 0) retGlow(x, py - 40, 60, '230,210,255', 0.6);
  if (beh) Z.stones.forEach(q => { if (Math.cos(q.a) >= 0) wizDrawStone(wizStone(q), q); });
  if (Z.wardK > 0) {                       // his ward, cracking as his own spells come back to him
    const r = 46, yy = py - 40, k = Math.max(0, Z.hp) / 100, a = Z.wardK;
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(' + (Z.hit > 0 ? '235,220,255' : Z.wardHit > 0 ? '255,230,170' : '150,255,205') + ',' + (0.45 + 0.45 * k) + ')'; ctx.lineWidth = 2 + 3 * k;
    ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(90,255,170,' + (0.06 + 0.1 * k) + ')'; ctx.fill();
    ctx.strokeStyle = 'rgba(235,255,245,0.8)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < (1 - k) * 9; i++) { const q = hash2(i, 4) * 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(q) * r, yy + Math.sin(q) * r); ctx.lineTo(x + Math.cos(q + 0.4) * r * 0.6, yy + Math.sin(q + 0.4) * r * 0.6); ctx.lineTo(x + Math.cos(q + 0.2) * r * 0.3, yy + Math.sin(q + 0.2) * r * 0.3); ctx.stroke(); }
    ctx.restore();
  }
}

// King Creon on a grey horse, leading a black one for Phaeton; then the two of them riding off
function wizDrawHorse(x, y, sc, t, col, gallop) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
  const leg = k => gallop ? Math.sin(t * 0.35 + k) * 4 : 0;
  [[-12, 0], [-7, 2], [7, 1], [12, 3]].forEach((L, i) => { ctx.save(); ctx.translate(L[0], -12); ctx.rotate(leg(i * 1.7) * 0.08); R(-1.5, 0, 3, 12, col.dark); R(-2, 11, 4, 2, '#151515'); ctx.restore(); });
  R(-16, -24, 32, 13, col.main); R(-16, -24, 32, 3, col.light);
  R(12, -36, 7, 15, col.main); R(16, -40, 12, 7, col.main); R(25, -38, 3, 4, col.dark); R(14, -42, 3, 4, col.main);   // neck, head
  R(11, -38, 3, 14, col.mane); R(-20, -24, 5, 14, col.mane);                                                  // mane, tail
  R(-6, -26, 13, 4, '#7a1f2a'); R(-6, -22, 13, 2, '#e8b33a');                                                  // saddle cloth
  ctx.restore();
}
function wizDrawHorses(Z, gY) {
  const H = Z.horse, gal = !!H.go || (!H.mounted && H.x > Z.x + 30), bob = gal ? Math.abs(Math.sin(H.t * 0.35)) * 3 : 0;
  const k = Math.min(1, gY / 520), sc = 2.8 * Math.max(0.7, k), csc = sc * 0.55;
  if (H.ash >= 1) { wizDrawAsh(H.x + 19 * sc, gY, sc, H.t); return; }
  const x2 = H.x, x1 = H.x + 38 * sc;   // the black horse for Phaeton, the king's grey ahead of it
  const grey = { main: '#9aa0a8', light: '#c8cdd4', dark: '#5a6068', mane: '#e8e8ee' }, black = { main: '#1c1a22', light: '#3a3644', dark: '#0c0b10', mane: '#2a2632' };
  const b = H.burn || 0, ash = H.ash || 0, char = { main: '#1a1210', light: '#3a2418', dark: '#0a0606', mane: '#ff7a30' };
  ctx.save();
  ctx.globalAlpha = (1 - b) * (1 - ash);
  wizDrawHorse(x2, gY - bob, sc, H.t + 1, black, gal);
  if (H.mounted) drawPhaeton(x2 - 2 * sc, gY - bob - 18 * sc, csc * 1.1, 0, H.t, 1);
  wizDrawHorse(x1, gY - bob, sc, H.t, grey, gal);
  drawCreon(x1 - 1 * sc, gY - bob - 24 * sc - 16 * csc, csc, true, H.t);
  if (b > 0) {                             // charred black as the fire takes them, sinking into ash
    ctx.globalAlpha = b * (1 - ash);
    ctx.translate(0, ash * 20 * sc);
    wizDrawHorse(x2, gY - bob, sc, H.t + 1, char, false); wizDrawHorse(x1, gY - bob, sc, H.t, char, false);
    ctx.fillStyle = '#120a08'; ctx.fillRect(x2 - 6 * sc, gY - 40 * sc, 8 * sc, 16 * sc); ctx.fillRect(x1 - 5 * sc, gY - 44 * sc, 8 * sc, 20 * sc);   // what is left of the riders
  }
  ctx.restore();
  if (b > 0) {
    if (ash > 0) wizDrawAsh(H.x + 19 * sc, gY, sc * ash, H.t);
    for (let i = 0; i < 9; i++) { const fx = x2 - 14 * sc + i * 7 * sc, fh = (18 + hash2(i, 31) * 22) * sc * 0.5 * (1 - 0.6 * ash); drawFlame(fx, gY - 6 - hash2(i, 32) * 30 * sc * 0.6, fh * 0.6, fh, i * 5 + Math.floor(H.t / 3), Math.min(1, b * 1.5)); }
    retGlow(H.x + 19 * sc, gY - 30, 90 * sc * 0.6, '255,140,60', 0.5 * b * (1 - 0.7 * ash));
  }
}
// what is left of them: a low heap of ash with embers, smoking
function wizDrawAsh(x, gY, sc, t) {
  ctx.fillStyle = '#1a1412'; ctx.beginPath(); ctx.ellipse(x, gY, 34 * sc, 6 * sc, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#3a302a'; ctx.beginPath(); ctx.ellipse(x - 6 * sc, gY, 18 * sc, 4 * sc, 0, Math.PI, 0); ctx.fill();
  for (let i = 0; i < 7; i++) { const a = 0.4 + 0.6 * Math.sin(t * 0.08 + i * 2); ctx.fillStyle = 'rgba(255,' + (90 + i * 15) + ',40,' + a + ')'; ctx.fillRect(x + (hash2(i, 33) - 0.5) * 50 * sc, gY - 2 - hash2(i, 34) * 4 * sc, 2.5, 2.5); }
}
// Clement, come for the chase: in a column of light, his tentacles out of his head; flying off toward the clouds
function wizDrawClem(C, t) {
  const k = forEase(C.k), x = C.x, y = C.y;
  if (C.fly < 40) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x - 30, 0, x + 30, 0); g.addColorStop(0, 'rgba(200,180,255,0)'); g.addColorStop(0.5, 'rgba(225,210,255,' + 0.5 * (1 - k * 0.6) * (1 - C.fly / 40) + ')'); g.addColorStop(1, 'rgba(200,180,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 30, 0, 60, y + 10); ctx.restore(); }
  retGlow(x, y - 40, 80, '190,170,255', 0.35 * k);
  ctx.save(); ctx.globalAlpha = k;
  drawClemTentacles(x, y - 66, 70 + 10 * Math.sin(t * 0.05), k, t, 0.8, 7);
  drawClement(x, y, k, C.fly > 0 || k > 0.6);
  ctx.restore();
}

// one bar for both parts: the crown, then the chase
function wizDrawBar(Z, W, gY) {
  const bw = Math.min(300, W - 40), bx = (W - bw) / 2, by = gY - 24, bh = 10, k = bw / 2;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6); ctx.fillStyle = '#0c2a1c'; ctx.fillRect(bx, by, bw, bh);
  const left = (2 - Z.part) * k;
  ctx.fillStyle = '#eafff2'; ctx.fillRect(bx, by, left + k * Math.max(0, Z.shownHp) / 100, bh);
  const g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#a8ffcf'); g.addColorStop(1, '#2fae6c'); ctx.fillStyle = g; ctx.fillRect(bx, by, left + k * Math.max(0, Z.hp) / 100, bh);
  ctx.fillStyle = '#04100a'; ctx.fillRect(bx + k - 1.5, by, 3, bh);
  if (Z.part === 2) { ctx.fillStyle = '#ffd45e'; ctx.fillRect(bx + k * 0.5 - 1, by - 3, 2, bh + 6); }   // the checkpoint
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.fillStyle = '#d8ffe8';
  const n = Z.part === 1 ? 'PHAETON THE WIZARD' : 'PHAETON, WARDED';
  ctx.strokeText(n, W / 2, by - 6); ctx.fillText(n, W / 2, by - 6);
  ctx.restore();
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

