// render-clem-chase.js — Clement's chase (clem-chase.js): the castle at night rushing by, Clement flying backward with
// his tentacles out, the stone angels he calls up, and the bar of how far there is left to the clouds.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

function drawClemChase(R, S, s) {
  const C = R.cc, W = width, H = height, gY = retFloorY(), t = C.t;
  wizDrawCastle(R, C, W, H, gY, t);       // render-wizard.js
  C.towers.forEach(T => wizDrawTower(T, C, gY, t));
  C.blocks.forEach(ccDrawBlock);
  ccDrawClement(C, t, gY);
  ccDrawMotes(C, t);
  C.angels.forEach(a => ccDrawAngel(a, t));
  C.hearts.forEach(h => retDrawHeart(h.x, h.y, h.t));
  drawDragon(dragon.x, dragon.y);
  drawDragonMirror(C.mk, t);
  C.shards.forEach(q => { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.fillStyle = '#7d7465'; ctx.fillRect(-q.r / 2 - 1, -q.r / 2 - 1, q.r + 2, q.r * 0.7 + 2); ctx.fillStyle = '#ddd6c6'; ctx.fillRect(-q.r / 2, -q.r / 2, q.r, q.r * 0.7); ctx.restore(); });
  C.chips.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.fillStyle = '#0a0f12'; ctx.fillRect(-c.r / 2 - 1, -c.r / 2 - 1, c.r + 2, c.r + 2); ctx.fillStyle = '#8fa0a4'; ctx.fillRect(-c.r / 2, -c.r / 2, c.r, c.r); ctx.restore(); });
  drawParticles();
  if (state === 'PLAYING' || state === 'GAMEOVER') ccDrawBar(C, W, gY);
}
// a block of a broken tower
function ccDrawBlock(b) {
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
  const w = b.w, h = b.h;
  ctx.fillStyle = '#0a0f12'; ctx.fillRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2);
  ctx.fillStyle = b.seed % 3 ? stonePalette.main : stonePalette.light; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(-w / 2, -h / 2, w, 3); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-w / 2, h / 2 - 4, w, 4);
  ctx.fillRect(-w / 2 + w * (0.3 + (b.seed % 5) * 0.1), -h / 2, 2, h * 0.5);
  ctx.restore();
}
// Clement, flying backward ahead of him: robe streaming, a wake of light, tentacles writhing out of his head
function ccDrawClement(C, t, gY) {
  const x = C.x, y = C.y, rise = C.rise || 0;
  if (y < -120) return;
  for (let i = 1; i <= 3; i++) drawClement(x - i * 18, y + Math.sin(t * 0.1 - i) * 2, 0.12 / i, true);   // his wake (drawClement() sets its own alpha)
  ctx.strokeStyle = 'rgba(200,180,255,0.3)'; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i < 5; i++) { const yy = y - 60 + i * 13; ctx.moveTo(x - 16, yy); ctx.lineTo(x - 60 - hash2(i, Math.floor(t / 4)) * 50, yy); } ctx.stroke();
  retGlow(x, y - 40, 90, '190,170,255', 0.3 + 0.3 * C.cast + 0.3 * rise);
  drawClemTentacles(x, y - 66, 70 + 14 * Math.sin(t * 0.06), 1, t, 0.8, 7);
  drawClement(x, y, 1, C.cast > 0.3 || rise > 0);
}
// his spell: motes of pale light from his hands to where an angel is forming
function ccDrawMotes(C, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  C.motes.forEach(m => { if (m.k <= 0) return; const a = Math.max(0, 1 - Math.max(0, m.k - 1) / 0.4); ctx.fillStyle = 'rgba(225,210,255,' + 0.8 * a + ')'; ctx.fillRect(m.x - 2, m.y - 2, 4, 4); });
  ctx.restore();
}
// an angel of the host: forming out of dust, its rush line, ghosts
function ccDrawAngel(a, t) {
  const k = CC_ANGEL_SC;
  if (a.state === 'rushWind' && a.t > 24) {
    const q = Math.min(1, (a.t - 24) / 20), locked = a.t >= 44, dx = a.aimX - a.x, dy = a.aimY - a.y, d = Math.hypot(dx, dy) || 1;
    ctx.save(); ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 0.8;
    ctx.strokeStyle = 'rgba(' + (locked ? '255,236,190' : '200,225,255') + ',' + (0.35 + 0.45 * q) + ')'; ctx.lineWidth = locked ? 3 : 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + dx / d * width * 1.3, a.y + dy / d * width * 1.3); ctx.stroke(); ctx.restore();
  }
  const draw = (b, alpha) => {
    ctx.save(); if (alpha < 1) ctx.globalAlpha *= alpha;
    ctx.translate(b.x, b.y); ctx.scale(k, k); ctx.translate(-b.x, -b.y);
    drawNaveAngel(b, t); ctx.restore();
  };
  a.ghosts.forEach(g => draw(Object.assign({}, a, { x: g.x, y: g.y, sword: g.sword, hitFlash: 0 }), 0.22 * (1 - g.t / 14)));
  if (a.state === 'form') {
    retGlow(a.x, a.y, 100, '225,210,255', 0.6 * (1 - a.wake * 0.5));
    draw(Object.assign({}, a, { state: 'wake' }), a.wake);
    return;
  }
  draw(a, 1);
}
// how far to the clouds
function ccDrawBar(C, W, gY) {
  const w = Math.min(220, W * 0.56), x = (W - w) / 2, y = gY - 16, k = ccProgress();   // above the buttons
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 2, y - 2, w + 4, 10);
  ctx.fillStyle = '#c8b8ff'; ctx.fillRect(x, y, w * k, 6);
  CC_CHECKPOINTS.forEach(cp => { ctx.fillStyle = '#ffe08a'; ctx.fillRect(x + w * cp / CC_LEN - 1, y - 3, 2, 12); });
  ctx.fillStyle = '#e6deff'; ctx.font = 'bold 11px "Proxima Nova", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('THE CLOUDS', x + w / 2, y - 7); ctx.textAlign = 'left';
}
