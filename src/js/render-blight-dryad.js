// render-blight-dryad.js — drawing for blight-dryad.js: the blighted dryad (drawBlightDryad(): drawDryad() from
// render-forest.js with the 'blight' palette, then thorns, a crown of dead branches with hanging vines, rot veins and
// the glowing sores; healing turns her into a silver birch dryad), her lashing branch and its warning line, the roots
// of thorns and their glowing cracks, Goldleaf at the end, her life bar and the title card.
// Classic script: shares global scope with the other src/js/*.js files.

FOR_DRYAD_PAL.blight = { bark: '#3e2e30', dark: '#1a0e14', light: '#5e484a', leaves: ['#4a2a3a', '#5e3a4a', '#2a1a22'], eye: '#d8ff6a', blightCrown: true };

function drawBlightDryad(B, t) {
  const u = bdU(), gY = forFloorY(), x = bdX(), H = 100 * u;
  const rise = (1 - B.e) * H * 1.05;
  ctx.save();
  ctx.beginPath(); ctx.rect(-50, -200, width + 100, gY + 200); ctx.clip();
  ctx.translate(0, rise);
  const heal = B.heal || 0;
  // her shadow of blight on the floor
  if (heal < 1) {
    ctx.fillStyle = 'rgba(30,12,36,' + 0.6 * (1 - heal) + ')';
    ctx.beginPath(); ctx.ellipse(x, gY - rise, 28 * u, 4 * u, 0, 0, Math.PI * 2); ctx.fill();
  }
  // the body: blighted, then the healed dryad fading over it
  const G = B.guard, guard = G && G.k > 0 ? { x: BD_SORES[G.i].x, y: BD_SORES[G.i].y, k: forEase(G.k) } : null;
  if (heal < 1) drawDryad(x, gY, H, 'blight', { t: t, raise: B.raise * (guard ? 1 - guard.k : 1), ph: 0, slim: BD_SL, guard: guard });
  if (heal > 0) { ctx.save(); ctx.globalAlpha = heal; drawDryad(x, gY, H, 'birch', { t: t, raise: B.raise * (1 - heal), ph: 0, slim: BD_SL }); ctx.restore(); }
  if (heal < 1) {
    ctx.save(); ctx.globalAlpha = 1 - heal;
    // thorns bristling from her
    ctx.fillStyle = '#140a10';
    for (let k = 0; k < 22; k++) {
      const yy = -40 - k * 1.7, sd = k % 2 ? 1 : -1, w = k < 12 ? 12 : 13 - (k - 12) * 0.1;
      const bx = x + sd * w * u * 0.95 * BD_SL, by = gY + yy * u;
      ctx.beginPath(); ctx.moveTo(bx, by - 1.2 * u); ctx.lineTo(bx + sd * 3.6 * u, by - 2.4 * u); ctx.lineTo(bx, by + 1.2 * u); ctx.fill();
    }
    // purple veins of rot
    ctx.strokeStyle = 'rgba(120,50,140,0.85)'; ctx.lineWidth = Math.max(1.2, u * 0.4);
    // they run between the sores, feeding them
    const vx = (lx, ly) => [x + lx * u, gY + ly * u];
    ctx.beginPath();
    [[[-5, -38], [-3, -46], [0, -52], [2.5, -59], [-1, -66], [-4, -72], [-7, -76]],
     [[2.5, -59], [5, -66], [2.5, -74], [2.5, -80], [4, -90]],
     [[-3, -46], [-5.5, -40], [-6, -20]]].forEach(line => line.forEach((pt, k) => { const q = vx(pt[0], pt[1]); if (k) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }));
    ctx.stroke();
    ctx.restore();
  }
  // the sores: swollen, glowing pustules of blight, each marked as a weak point by a turning ring of light with
  // four arrows pointing in; a flame on one makes it swell, flash white-hot and throw off a ring. Burned out, a
  // scar of golden sap.
  BD_SORES.forEach((d, i) => {
    const s = B.sores[i], p = { x: x + d.x * u, y: gY + d.y * u }, r = d.r * u;
    if (s.hp > 0 && heal < 1) {
      // a guarded sore glows only faintly between her fingers, and its marker dims
      const gk = G && G.i === i ? forEase(G.k) : 0;
      ctx.save(); ctx.globalAlpha *= 1 - 0.8 * gk;
      const k = s.hp / BD_HP_SORE, hk = (s.hitT || 0) / 14, pulse = 0.7 + 0.3 * Math.sin(t * 0.12 + i * 1.7);
      const sw = 1 + 0.12 * Math.sin(t * 0.12 + i * 1.7) + 0.45 * hk;   // it throbs, and swells when hit
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.5 * sw);
      g.addColorStop(0, hk > 0 ? 'rgba(255,255,220,' + (0.7 + 0.3 * hk) + ')' : 'rgba(220,255,110,' + 0.85 * pulse + ')');
      g.addColorStop(0.35, 'rgba(170,240,70,' + (0.45 * pulse + 0.4 * hk) * (0.4 + 0.6 * k) + ')'); g.addColorStop(1, 'rgba(150,220,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.5 * sw, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // the pustule itself
      ctx.fillStyle = '#2a0f30';
      ctx.beginPath(); ctx.arc(p.x, p.y, r * (0.85 + 0.35 * k) * sw, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hk > 0.3 ? '#ffffff' : '#e8ff8a';
      ctx.beginPath(); ctx.arc(p.x, p.y, r * (0.45 + 0.2 * k) * sw, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#140a16'; ctx.lineWidth = 1.4;
      for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2 + i; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * r * sw, p.y + Math.sin(a) * r * sw); ctx.lineTo(p.x + Math.cos(a) * r * 1.7 * sw, p.y + Math.sin(a) * r * 1.7 * sw); ctx.stroke(); }
      // the weak-point marker: a dashed ring turning round it, and four arrows pointing in
      const rr = r * 1.85 * (1 + 0.08 * Math.sin(t * 0.15 + i));
      ctx.save();
      ctx.strokeStyle = 'rgba(232,255,140,' + (0.55 + 0.35 * pulse) + ')'; ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]); ctx.lineDashOffset = -t * 0.8;
      ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(232,255,140,' + (0.6 + 0.4 * pulse) + ')';
      for (let j = 0; j < 4; j++) {
        const a = s.ring + j * Math.PI / 2, ax = p.x + Math.cos(a) * (rr + 7), ay = p.y + Math.sin(a) * (rr + 7);
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(a + Math.PI);
        ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-3, -5); ctx.lineTo(-3, 5); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      // a ring thrown off when a flame lands on it
      if (hk > 0) {
        ctx.strokeStyle = 'rgba(255,255,200,' + hk + ')'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * (1.2 + (1 - hk) * 2.4), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    } else if (heal < 1) {
      const k = s.heal;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 1.6);
      g.addColorStop(0, 'rgba(255,226,110,' + 0.7 * k + ')'); g.addColorStop(1, 'rgba(255,226,110,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(p.x - r * 0.6, p.y); ctx.quadraticCurveTo(p.x, p.y - r * 0.5, p.x + r * 0.6, p.y); ctx.stroke();
    }
  });
  // her hands cupped over the guarded sore: two bark palms with twig fingers laced across it, drawn over the glow
  if (G && G.k > 0 && heal < 1) {
    const d = BD_SORES[G.i], k = forEase(G.k), P = FOR_DRYAD_PAL.blight;
    ctx.save();
    ctx.translate(x + d.x * u, gY + d.y * u); ctx.scale(u, u);
    ctx.globalAlpha *= k;
    [-1, 1].forEach(sd => {
      const cx = sd * 2.6 * (2 - k), cy = sd * 0.8;
      ctx.fillStyle = P.bark; ctx.strokeStyle = P.dark; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.ellipse(cx + sd * 1.5, cy, 4.2, 3.4, sd * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = P.dark; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
      for (let f = 0; f < 4; f++) {
        const fy = cy - 3 + f * 2;
        ctx.beginPath(); ctx.moveTo(cx + sd * 2, fy); ctx.quadraticCurveTo(cx - sd * 2, fy - 0.6, cx - sd * 5.5, fy + 0.4); ctx.stroke();
      }
    });
    // the blight's light leaking between the fingers
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(200,255,110,' + (0.25 + 0.15 * Math.sin(t * 0.2)) + ')';
    for (let f = 0; f < 3; f++) { ctx.beginPath(); ctx.ellipse(0, -2 + f * 2, 3, 0.45, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  // white flash when a sore bursts or she calls her spawn
  if (B.flash > 0 && heal < 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(216,255,106,' + B.flash * 0.03 + ')';
    ctx.beginPath(); ctx.ellipse(x, gY - 55 * u, 22 * u, 55 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  // the light of her healing
  if (heal > 0 && heal < 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, gY - 55 * u, 0, x, gY - 55 * u, 70 * u);
    g.addColorStop(0, 'rgba(255,236,150,' + 0.5 * Math.sin(heal * Math.PI) + ')'); g.addColorStop(1, 'rgba(255,236,150,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 70 * u, gY - 125 * u, 140 * u, 140 * u);
    ctx.restore();
  }
  ctx.restore();
}
// the lash: the warning line, then her arm sweeping along it
function bdDrawLash(B, t) {
  const A = B.atk;
  if (!A || A.kind !== 'lash') return;
  const u = bdU(), sh = bdToScreen(-8, -71);
  if (A.t < A.w) {
    const flick = A.locked ? 1 : 0.45 + 0.3 * Math.sin(t * 0.6);
    ctx.save();
    ctx.setLineDash([10, 8]); ctx.lineDashOffset = t * 2;
    ctx.strokeStyle = A.locked ? 'rgba(255,90,70,' + flick + ')' : 'rgba(216,255,106,' + flick + ')';
    ctx.lineWidth = A.locked ? 3 : 2;
    ctx.beginPath(); ctx.moveTo(sh.x - 10 * u, A.ty); ctx.lineTo(0, A.ty); ctx.stroke();
    ctx.restore();
    return;
  }
  const ext = A.ext || 0;
  if (ext <= 0.02) return;
  const ex = A.front, ey = A.ty, kx = sh.x - 14 * u, ky = ey;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = '#1a0e14'; ctx.lineWidth = 4 * u * 0.6 + 4;
  ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.quadraticCurveTo(sh.x - 6 * u, (sh.y + ky) / 2, kx, ky); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = '#3e2e30'; ctx.lineWidth = 4 * u * 0.6;
  ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.quadraticCurveTo(sh.x - 6 * u, (sh.y + ky) / 2, kx, ky); ctx.lineTo(ex, ey); ctx.stroke();
  // thorns along it and a twiggy claw at its end
  ctx.fillStyle = '#140a10';
  for (let xx = kx - 10; xx > ex + 6; xx -= 18) {
    const sd = Math.floor(xx / 18) % 2 ? 1 : -1;
    ctx.beginPath(); ctx.moveTo(xx - 4, ey); ctx.lineTo(xx - 1, ey + sd * 11); ctx.lineTo(xx + 4, ey); ctx.fill();
  }
  ctx.strokeStyle = '#1a0e14'; ctx.lineWidth = 3;
  [-0.6, 0, 0.6].forEach(a => { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - Math.cos(a) * 18, ey + Math.sin(a) * 18); ctx.stroke(); });
  // a streak of motion behind the sweep
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(ex, 0, ex + 120, 0); g.addColorStop(0, 'rgba(216,255,106,0.35)'); g.addColorStop(1, 'rgba(216,255,106,0)');
  ctx.fillStyle = g; ctx.fillRect(ex, ey - 12, 120, 24);
  ctx.restore();
}
function bdDrawRoots(B, t, warnOnly) {
  const gY = forFloorY();
  B.roots.forEach(r => {
    if (r.warn > 0) {
      if (!warnOnly) return;
      const near = 1 - r.warn / r.warn0, fl = 0.55 + 0.45 * (Math.floor(t / 5) % 2);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(r.x, gY, 0, r.x, gY, 40);
      g.addColorStop(0, 'rgba(216,255,106,' + (0.25 + 0.5 * near) * fl + ')'); g.addColorStop(1, 'rgba(216,255,106,0)');
      ctx.fillStyle = g; ctx.fillRect(r.x - 40, gY - 40, 80, 50);
      ctx.strokeStyle = 'rgba(216,255,106,' + (0.4 + 0.5 * near) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(r.x - 26, gY + 2); ctx.lineTo(r.x - 8, gY - 3); ctx.lineTo(r.x + 4, gY + 2); ctx.lineTo(r.x + 24, gY - 2); ctx.stroke();
      ctx.restore();
      return;
    }
    if (warnOnly || r.h <= 0) return;
    const top = gY - r.h * gY * BD_ROOT_H;
    ctx.save();
    ctx.fillStyle = '#2a1a22'; ctx.strokeStyle = '#140a10'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r.x - 16, gY + 6);
    ctx.quadraticCurveTo(r.x - 12, (gY + top) / 2, r.x - 2, top + 8); ctx.lineTo(r.x + 1, top); ctx.lineTo(r.x + 4, top + 8);
    ctx.quadraticCurveTo(r.x + 12, (gY + top) / 2, r.x + 16, gY + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#140a10';
    for (let y = gY - 12; y > top + 16; y -= 16) {
      const sd = Math.floor(y / 16) % 2 ? 1 : -1, w = 12 * (y - top) / (gY - top) + 3;
      ctx.beginPath(); ctx.moveTo(r.x + sd * w, y - 3); ctx.lineTo(r.x + sd * (w + 9), y - 8); ctx.lineTo(r.x + sd * w, y + 3); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(216,255,106,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(r.x - 4, gY); ctx.lineTo(r.x, top + 12); ctx.stroke();
    ctx.restore();
  });
}
function bdDrawHpBar(B) {
  const gY = forFloorY(), W = width, tot = BD_HP_SORE * BD_SORES.length;
  const bw = Math.min(300, W - 40), bx = (W - bw) / 2, by = gY - 24, bh = 10;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6);
  ctx.fillStyle = '#1e1022'; ctx.fillRect(bx, by, bw, bh);
  const gr = ctx.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#6a2a7a'); gr.addColorStop(1, '#c8ff6a');
  ctx.fillStyle = gr; ctx.fillRect(bx, by, bw * B.hp / tot, bh);
  for (let i = 1; i < BD_SORES.length; i++) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(bx + bw * i / BD_SORES.length - 0.5, by, 1, bh); }
  BD_CHECKPOINTS.forEach(c => { ctx.fillStyle = bdCheckpoint && bdCheckpoint.hp <= c ? '#ffffff' : '#e8b33a'; ctx.fillRect(bx + bw * c / tot - 1, by - 3, 2, bh + 6); });
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#e8ffd0';
  ctx.fillText('THE BLIGHTED DRYAD', W / 2, by - 7);
  if (forest.cpFlash > 0) { ctx.globalAlpha = Math.min(1, forest.cpFlash / 30); ctx.fillStyle = '#ffe08a'; ctx.fillText('CHECKPOINT', W / 2, by - 24); }
  ctx.restore();
}

function drawDryadBossScene() {
  const F = forest, B = F.boss, W = width, H = height, gY = forFloorY();
  const S = F.scene, s = forStep() || {};
  const key = 'boss';
  const shake = (F.shake || 0) + (S ? S.shake : 0);
  ctx.save();
  if (shake > 0.5) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  forDrawBackdrop(F, key);
  // as she heals, the grove's light comes back
  if (B.heal > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,236,170,' + 0.12 * B.heal + ')'; ctx.fillRect(0, 0, W, gY); ctx.restore();
  }
  forDrawCanopy(F, key);
  bdDrawRoots(B, F.t, true);
  drawBlightDryad(B, B.t);
  bdDrawLash(B, F.t);
  F.creatures.forEach(c => forDrawCreature(c, F));
  if (F.owl) forDrawOwl(F);
  forDrawFloor(F, key);
  bdDrawRoots(B, F.t, false);
  if (B.gold) drawDryad(B.gold.x, gY + 2, gY * 0.62, 'aspen', { t: F.t, walk: B.gold.walk, ph: 1 });
  forDrawHearts(F);
  forDrawShots(F);
  forDrawLeaves(F, key);
  drawDragon(dragon.x, dragon.y);
  drawParticles();
  ctx.restore();

  // HUD
  if (state === 'FOREST' && s.say) drawCathDialogue(s, S);
  if (state === 'PLAYING' || state === 'GAMEOVER' || state === 'PAUSED') {
    bdDrawHpBar(B);
    if (B.hint > 0 && B.title <= 0) forDrawHint(BD_LINES.weak, B.hint, forFloorY() - 46);
    if (B.title > 0) forDrawTitle(BD_TITLE, Math.min(1, B.title / 40, (200 - B.title) / 30));
    renderMountedKhaleesiHUD();
  }
  if (S && s.act === 'end') { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, S.t / 60) + ')'; ctx.fillRect(0, 0, W, H); }
  if (F.fadeIn > 0) { ctx.fillStyle = 'rgba(0,0,0,' + F.fadeIn / 45 + ')'; ctx.fillRect(0, 0, W, H); }
}
