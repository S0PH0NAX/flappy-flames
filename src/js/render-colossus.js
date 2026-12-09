// render-colossus.js — drawing for colossus.js: the castle at dusk scrolling past, Threnody the colossus (gold
// plate, white plume, green witchfire in his visor and the rune Phaeton burned into his cuirass), his greatsword
// and shield, the warnings (the dashed line of a thrust, the ring of a bash, the cracked ground and the rubble
// markers of a slam), shockwaves, rubble and dust, his life bar on the ground strip, his voice in a bubble, the
// ending (kneeling, the armor breaking apart around the man), and reuDrawBurst() for reunion.js (the colossus
// breaking out of the keep). Classic script: shares global scope with the other src/js/*.js files.

const COL_GREEN = '125,255,176';

// the figure, in colossus units (feet at 0, facing left), drawn at screen (x, footY) with u px per unit.
// P: pose from colPose(); o: { heat, flash, kneel, step, rise, t }
function drawColossusFigure(x, footY, u, P, o) {
  const heat = o.heat || 0, kneel = o.kneel || 0, t = o.t || 0;
  const gold = lerpColor('#f4c430', '#ff7a30', heat * 0.7);
  const dark = lerpColor('#a87a10', '#9e3a0e', heat * 0.7);
  const light = lerpColor('#fff1a8', '#ffd2a0', heat * 0.7);
  const out = '#2a1c05';
  const sp = o.step || 0;
  const flashOn = (o.flash || 0) > 0;
  ctx.save();
  ctx.translate(x, footY + (o.rise || 0) * u);
  ctx.scale(u, u);
  const box = (bx, by, bw, bh, col, ol) => { ctx.fillStyle = out; ctx.fillRect(bx - (ol || 1), by - (ol || 1), bw + (ol || 1) * 2, bh + (ol || 1) * 2); ctx.fillStyle = col; ctx.fillRect(bx, by, bw, bh); };

  // legs: greaves, knee cops, sabatons (folded when he kneels)
  const legH = 40 - kneel * 22;
  const lift = Math.max(0, Math.sin(sp)) * 2 * (1 - kneel);
  const drawLeg = (lx, col, liftY) => {
    box(lx, -legH - liftY, 9, legH - 3, col);
    ctx.fillStyle = light; ctx.fillRect(lx + 2, -legH - liftY + 2, 2, legH - 8);
    box(lx - 1, -legH * 0.55 - liftY, 11, 6, light);
    box(lx - 4, -4 - liftY, 14, 4, dark);
  };
  drawLeg(1, dark, kneel ? 0 : lift);
  drawLeg(-10, gold, kneel ? 0 : Math.max(0, -Math.sin(sp)) * 2);

  ctx.translate(0, kneel * 22);
  ctx.rotate(-(P.lean || 0) - kneel * 0.12);
  // the far arm, reaching to the shield
  const sB = colShoulder(false);
  ctx.strokeStyle = out; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sB.x, sB.y + 2); ctx.lineTo(P.shield.x + 4, P.shield.y); ctx.stroke();
  ctx.strokeStyle = dark; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(sB.x, sB.y + 2); ctx.lineTo(P.shield.x + 4, P.shield.y); ctx.stroke();

  // tassets and cuirass with the rune of the spell
  box(-14, -44, 28, 8, dark);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = gold; ctx.fillRect(-13 + i * 7, -43, 6, 6); }
  box(-13, -72, 26, 30, gold);
  ctx.fillStyle = dark; ctx.fillRect(-13, -72, 6, 30); ctx.fillRect(-13, -45, 26, 3);
  ctx.fillStyle = light; ctx.fillRect(4, -70, 4, 14);
  ctx.strokeStyle = dark; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-8, -66); ctx.lineTo(0, -58); ctx.lineTo(8, -66); ctx.stroke();
  const pulse = 0.55 + 0.35 * Math.sin(t * 0.08);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(' + COL_GREEN + ',' + pulse * (1 - (o.broken || 0)) + ')'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(0, -55, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(0, -48); ctx.moveTo(-5, -55); ctx.lineTo(5, -55); ctx.moveTo(-3.5, -58.5); ctx.lineTo(3.5, -51.5); ctx.stroke();
  // seams of witchfire between the plates
  ctx.strokeStyle = 'rgba(' + COL_GREEN + ',' + 0.35 * pulse + ')'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(-13, -44); ctx.lineTo(13, -44); ctx.moveTo(-10, -72); ctx.lineTo(10, -72); ctx.stroke();
  ctx.restore();

  // pauldrons
  [[-18, '#'], [7, '#']].forEach(([px], i) => {
    ctx.fillStyle = out; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(px - 1, -79, 13, 13, 4); else ctx.rect(px - 1, -79, 13, 13); ctx.fill();
    ctx.fillStyle = i ? dark : light; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(px, -78, 11, 11, 4); else ctx.rect(px, -78, 11, 11); ctx.fill();
    ctx.fillStyle = gold; ctx.fillRect(px + 1, -72, 9, 2);
  });

  // the helm: a closed great helm with a visor slit and a white plume streaming back
  const wave = Math.sin(t * 0.07) * 1.5;
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath(); ctx.moveTo(-2, -93); ctx.quadraticCurveTo(6, -104, 18 + wave, -98); ctx.quadraticCurveTo(10, -97, 4, -91); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath(); ctx.moveTo(2, -93); ctx.quadraticCurveTo(10, -99, 20 + wave, -94); ctx.quadraticCurveTo(10, -94, 4, -91); ctx.closePath(); ctx.fill();
  box(-8, -93, 15, 18, gold);
  ctx.fillStyle = dark; ctx.fillRect(-8, -93, 4, 18);
  ctx.fillStyle = light; ctx.fillRect(2, -91, 2, 8);
  ctx.fillStyle = '#120c02'; ctx.fillRect(-8, -86, 11, 2.4); ctx.fillRect(-5, -83.6, 2, 5);
  for (let i = 0; i < 3; i++) ctx.fillRect(-7 + i * 3, -80, 1.2, 1.2);
  // the eyes: witchfire behind the visor (white-hot when burned)
  const eye = (1 - (o.broken || 0)) * (kneel > 0.5 ? Math.max(0, 1 - (kneel - 0.5) * 1.5) : 1);
  if (eye > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const ex = -3, ey = -84.8;
    const gl = ctx.createRadialGradient(ex, ey, 0, ex, ey, 10);
    gl.addColorStop(0, flashOn ? 'rgba(255,255,255,0.95)' : 'rgba(' + COL_GREEN + ',' + 0.8 * eye + ')');
    gl.addColorStop(1, 'rgba(' + COL_GREEN + ',0)');
    ctx.fillStyle = gl; ctx.fillRect(ex - 10, ey - 10, 20, 20);
    ctx.fillStyle = flashOn ? '#ffffff' : 'rgba(210,255,230,' + eye + ')';
    ctx.fillRect(-7, -85.6, 3, 1.4); ctx.fillRect(-2.5, -85.6, 3, 1.4);
    ctx.restore();
  }

  // the shield: a great kite shield with a red boss and a gold cross
  ctx.save();
  ctx.translate(P.shield.x, P.shield.y);
  const guard = P.shield.y < -76;
  ctx.rotate(guard ? -0.1 : 0.05);
  const S = 13;
  const shape = () => { ctx.beginPath(); ctx.moveTo(-S * 0.75, -S); ctx.lineTo(S * 0.75, -S); ctx.lineTo(S * 0.75, S * 0.15); ctx.quadraticCurveTo(S * 0.65, S * 0.85, 0, S * 1.3); ctx.quadraticCurveTo(-S * 0.65, S * 0.85, -S * 0.75, S * 0.15); ctx.closePath(); };
  shape(); ctx.lineWidth = 2.4; ctx.strokeStyle = out; ctx.stroke();
  ctx.fillStyle = gold; ctx.fill();
  ctx.fillStyle = dark; ctx.fillRect(-S * 0.75, -S, S * 0.3, S * 1.1);
  ctx.fillStyle = light; ctx.fillRect(-0.6, -S + 1, 1.2, S * 2.2); ctx.fillRect(-S * 0.65, -1.5, S * 1.3, 1.2);
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(0, -1, 2.8, 0, Math.PI * 2); ctx.fill();
  if (P.shieldHot) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(' + COL_GREEN + ',0.25)'; shape(); ctx.fill(); }
  ctx.restore();

  // the sword arm and the greatsword
  if (P.sword) {
    const sF = colShoulder(true), h = P.hand;
    const mx = (sF.x + h.x) / 2, my = (sF.y + h.y) / 2;
    const dx = h.x - sF.x, dy = h.y - sF.y, L = Math.hypot(dx, dy) || 1;
    const bend = Math.max(0, 16 - L * 0.4);
    const ex = mx + (-dy / L) * bend * -1, ey = my + (dx / L) * bend * -1 + bend * 0.3;
    ctx.strokeStyle = out; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(sF.x, sF.y + 2); ctx.lineTo(ex, ey); ctx.lineTo(h.x, h.y); ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(sF.x, sF.y + 2); ctx.lineTo(ex, ey); ctx.lineTo(h.x, h.y); ctx.stroke();
    ctx.fillStyle = light; ctx.beginPath(); ctx.arc(ex, ey, 2.4, 0, Math.PI * 2); ctx.fill();
    const tip = colSwordTip(P), ca = Math.cos(P.swordA), sa = Math.sin(P.swordA);
    if (P.swordHot) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(' + COL_GREEN + ',0.35)'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(h.x + ca * 6, h.y + sa * 6); ctx.lineTo(tip.x, tip.y); ctx.stroke();
      ctx.restore();
    }
    ctx.lineCap = 'butt';
    ctx.strokeStyle = out; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(h.x + ca * 4, h.y + sa * 4); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    ctx.strokeStyle = '#dfe6ee'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(h.x + ca * 4, h.y + sa * 4); ctx.lineTo(tip.x - ca * 2, tip.y - sa * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(h.x + ca * 6, h.y + sa * 6 - 0.6); ctx.lineTo(tip.x - ca * 3, tip.y - sa * 3 - 0.6); ctx.stroke();
    // crossguard, grip, pommel
    const px = -sa, py = ca;
    ctx.strokeStyle = dark; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(h.x + ca * 4 + px * 6, h.y + sa * 4 + py * 6); ctx.lineTo(h.x + ca * 4 - px * 6, h.y + sa * 4 - py * 6); ctx.stroke();
    ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(h.x - ca * 5, h.y - sa * 5); ctx.lineTo(h.x + ca * 3, h.y + sa * 3); ctx.stroke();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(h.x - ca * 6, h.y - sa * 6, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(h.x, h.y, 2.6, 0, Math.PI * 2); ctx.fill();   // gauntlet
    if (P.glint > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const r = 3 + 4 * Math.abs(Math.sin(t * 0.3));
      ctx.fillStyle = 'rgba(255,255,230,' + Math.min(1, P.glint * 1.5) + ')';
      ctx.beginPath(); ctx.moveTo(tip.x - r, tip.y); ctx.lineTo(tip.x, tip.y - 0.6); ctx.lineTo(tip.x + r, tip.y); ctx.lineTo(tip.x, tip.y + 0.6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(tip.x, tip.y - r); ctx.lineTo(tip.x + 0.6, tip.y); ctx.lineTo(tip.x, tip.y + r); ctx.lineTo(tip.x - 0.6, tip.y); ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// the castle at dusk: sky, distant walls, and cracked flagstones scrolling past
function drawColBackdrop(C) {
  drawNightSky();
  drawMoon();
  drawGiantClouds();
  drawParallaxCastleBackground();
  const gY = colFloorY(), W = width;
  // a ruined curtain wall in the middle distance
  const off = (C.scroll * 0.5) % 220;
  for (let x = -off - 220; x < W + 220; x += 220) {
    const seg = Math.floor((x + C.scroll * 0.5) / 220);
    const h = 70 + hash2(seg, 7) * 60;
    ctx.fillStyle = '#1f2833'; ctx.fillRect(x, gY - h, 200, h);
    for (let m = 0; m < 200; m += 20) ctx.fillRect(x + m, gY - h - 10, 11, 10);
    if (hash2(seg, 9) < 0.5) { ctx.fillStyle = '#0d1218'; ctx.beginPath(); ctx.moveTo(x + 60, gY - h - 10); ctx.lineTo(x + 100, gY - h + 30); ctx.lineTo(x + 130, gY - h - 10); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,200,120,0.5)'; if (hash2(seg, 3) < 0.6) ctx.fillRect(x + 150, gY - h + 24, 6, 12);
  }
  ctx.fillStyle = 'rgba(30,20,30,0.25)'; ctx.fillRect(0, 0, W, gY);
  drawGround();
  // flagstones and rubble on the ground strip
  const off2 = C.scroll % 48;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = -off2; x < W; x += 48) { ctx.fillRect(x, gY + 10, 2, groundHeight - 10); }
  for (let i = 0; i < 8; i++) {
    const wx = Math.floor((C.scroll + i * 97) / 97);
    const sx = ((i * 97 - C.scroll) % (W + 60) + W + 60) % (W + 60) - 30;
    ctx.fillStyle = hash2(wx, i) < 0.5 ? '#3a4552' : '#2a3440';
    ctx.fillRect(sx, gY + 12 + hash2(i, wx) * 20, 8 + hash2(wx, 2) * 8, 5);
  }
}

function drawColossusScene() {
  const C = colossus, W = width, H = height, gY = colFloorY(), u = colU();
  const ending = state === 'COLOSSUS';
  const s = ending ? colStep() || {} : {};
  ctx.save();
  if (C.shake > 0.5) ctx.translate((Math.random() - 0.5) * C.shake, (Math.random() - 0.5) * C.shake);
  drawColBackdrop(C);
  const P = colPose();

  // warnings: the slam's cracked ground and the rubble markers
  const A = !ending && C.atk;
  if (A && A.kind === 'slam' && A.t < A.w + COL_SLAM_GO) {
    const k = Math.min(1, A.t / 20);
    const x0 = colX() - 50 * u, x1 = colX() - 18 * u;
    const gr = ctx.createLinearGradient(0, gY - 40, 0, gY + 6);
    gr.addColorStop(0, 'rgba(255,60,40,0)'); gr.addColorStop(1, 'rgba(255,60,40,' + (0.35 + 0.2 * Math.sin(C.t * 0.4)) * k + ')');
    ctx.fillStyle = gr; ctx.fillRect(x0, gY - 40, x1 - x0, 46);
  }
  C.rubble.forEach(b => {
    if (b.warn > 0) {
      if (Math.floor(b.warn / 6) % 2 === 0) {
        ctx.fillStyle = 'rgba(255,90,60,0.9)';
        ctx.beginPath(); ctx.moveTo(b.x - 9, 6); ctx.lineTo(b.x + 9, 6); ctx.lineTo(b.x, 20); ctx.closePath(); ctx.fill();
      }
      return;
    }
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
    ctx.fillStyle = '#2c3e50'; ctx.fillRect(-b.r, -b.r * 0.8, b.r * 2, b.r * 1.6);
    ctx.fillStyle = '#3e5871'; ctx.fillRect(-b.r, -b.r * 0.8, b.r * 2, 3);
    ctx.fillStyle = '#1a252f'; ctx.fillRect(-b.r + 2, 0, b.r * 2 - 4, 2);
    ctx.restore();
  });

  // the colossus
  if (C.broken < 1) {
    ctx.save(); ctx.globalAlpha = 1 - C.broken;
    drawColossusFigure(colX(), gY, u, P, { heat: C.heat, flash: C.flash, kneel: C.kneel, step: C.stepPh * 2, t: C.t, broken: C.broken });
    ctx.restore();
  }
  if (C.broken > 0) {
    // the plates flying apart; the witchfire leaving him; the man inside
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const cx = colX(), cy = gY - 50 * u + C.kneel * 22 * u;
    const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60 * u * (1 - C.broken * 0.6));
    gl.addColorStop(0, 'rgba(' + COL_GREEN + ',' + 0.6 * (1 - C.broken) + ')'); gl.addColorStop(1, 'rgba(' + COL_GREEN + ',0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, W, gY);
    ctx.restore();
  }
  if (C.broken >= 1 || (ending && C.broken > 0.6)) {
    // the colossus is gone: the giant plates lie scattered and Threnody, a man again, lies among them
    ctx.save(); ctx.translate(colX() - 10 * u, gY - 6); ctx.rotate(-Math.PI / 2); ctx.scale(1.4, 1.4); ctx.translate(-11, -26);
    drawGoldKnightFigure({ mode: 'WALK', state: 'X', relX: 0, heat: 0 }, false);
    ctx.restore();
  }
  C.pieces.forEach(p => {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = '#2a1c05'; ctx.fillRect(-p.w / 2 - 1, -p.h / 2 - 1, p.w + 2, p.h + 2);
    ctx.fillStyle = '#f4c430'; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.fillStyle = '#a87a10'; ctx.fillRect(-p.w / 2, -p.h / 2, p.w * 0.25, p.h);
    ctx.restore();
  });
  // shockwaves rolling along the ground
  C.waves.forEach(w => {
    ctx.save();
    const gr = ctx.createLinearGradient(w.x - 10, 0, w.x + 40, 0);
    gr.addColorStop(0, 'rgba(120,90,60,0.95)'); gr.addColorStop(1, 'rgba(120,90,60,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(w.x - 16, gY); ctx.quadraticCurveTo(w.x - 4, gY - w.h * 1.1, w.x + 12, gY - w.h * 0.6); ctx.lineTo(w.x + 50, gY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(' + COL_GREEN + ',0.35)';
    ctx.fillRect(w.x - 8, gY - 3, 60, 3);
    ctx.restore();
  });
  C.dust.forEach(d => { ctx.fillStyle = 'rgba(120,105,95,' + Math.min(0.5, d.life / 60) + ')'; ctx.beginPath(); ctx.arc(d.x, d.y, d.s, 0, Math.PI * 2); ctx.fill(); });

  // the thrust's line of light and the bash's ring
  if (A && (A.kind === 'thrust' || A.kind === 'bash') && A.t < A.w) {
    const flick = A.locked ? 1 : 0.45 + 0.3 * Math.sin(C.t * 0.6);
    ctx.save();
    if (A.kind === 'thrust') {
      const sF = colToScreen(colShoulder(true).x, colShoulder(true).y);
      const dx = A.tx - sF.x, dy = A.ty - sF.y, L = Math.hypot(dx, dy) || 1;
      const ex = sF.x + dx / L * 2000, ey = sF.y + dy / L * 2000;
      ctx.setLineDash([10, 8]); ctx.lineDashOffset = -C.t * 2;
      ctx.strokeStyle = A.locked ? 'rgba(255,90,70,' + flick + ')' : 'rgba(' + COL_GREEN + ',' + flick + ')';
      ctx.lineWidth = A.locked ? 3 : 2;
      ctx.beginPath(); ctx.moveTo(sF.x, sF.y); ctx.lineTo(ex, ey); ctx.stroke();
    } else {
      const r = 13 * u * (A.locked ? 1 : 1.2 + 0.1 * Math.sin(C.t * 0.3));
      ctx.strokeStyle = A.locked ? 'rgba(255,90,70,' + flick + ')' : 'rgba(' + COL_GREEN + ',' + flick + ')';
      ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.lineDashOffset = C.t;
      ctx.beginPath(); ctx.arc(A.tx, A.ty, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  drawDragon(dragon.x, dragon.y);
  drawParticles();
  ctx.restore();

  // HUD
  if (!ending) {
    drawColHpBar(C);
    if (C.say) colDrawThrenBubble(C.say.text, Math.min(1, C.say.t / 20, (C.say.dur - C.say.t) / 20));
    if (C.title > 0) {
      const a = Math.min(1, C.title / 40, (200 - C.title) / 30);
      ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
      ctx.fillStyle = '#fff1a8';
      fitFont(COL_TITLE[0], 26, W - 30);
      ctx.shadowColor = 'rgba(' + COL_GREEN + ',0.8)'; ctx.shadowBlur = 14;
      ctx.fillText(COL_TITLE[0], W / 2, H * 0.24);
      ctx.shadowBlur = 0;
      ctx.font = 'bold 15px "Proxima Nova", sans-serif'; ctx.fillStyle = '#d8f5e4';
      ctx.fillText(COL_TITLE[1], W / 2, H * 0.24 + 26);
      ctx.restore();
    }
    if (state === 'PLAYING' || state === 'GAMEOVER') renderMountedKhaleesiHUD();
  } else if (s.say) drawCathDialogue(s, C);
  if (C.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + C.fade / 40 + ')'; ctx.fillRect(0, 0, W, H); }
  if (ending && s.act === 'end') { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, C.st / 50) + ')'; ctx.fillRect(0, 0, W, H); }
}

// his life on the ground strip, with gold marks at the checkpoints
function drawColHpBar(C) {
  const gY = colFloorY(), W = width;
  const bw = Math.min(300, W - 40), bx = (W - bw) / 2, by = gY - 24, bh = 10;   // just above the button strip, which covers the ground
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6);
  ctx.fillStyle = '#3a2a08'; ctx.fillRect(bx, by, bw, bh);
  const k = C.hp / COL_HP;
  const gr = ctx.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, '#f4c430'); gr.addColorStop(1, '#7dffb0');
  ctx.fillStyle = gr; ctx.fillRect(bx, by, bw * k, bh);
  COL_CHECKPOINTS.forEach(c => { ctx.fillStyle = colCheckpoint && colCheckpoint.hp <= c ? '#ffffff' : '#e8b33a'; ctx.fillRect(bx + bw * c / COL_HP - 1, by - 3, 2, bh + 6); });
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff1a8';
  ctx.fillText('THRENODY THE COLOSSUS', W / 2, by - 7);
  if (C.cpFlash > 0) { ctx.globalAlpha = Math.min(1, C.cpFlash / 30); ctx.fillStyle = '#ffe08a'; ctx.fillText('CHECKPOINT', W / 2, by - 24); }
  ctx.restore();
}

// Threnody's voice, low on the screen with his portrait
function colDrawThrenBubble(text, a) {
  const pSize = 54, pX = 12, pY = colFloorY() - 150;
  ctx.save();
  ctx.globalAlpha = Math.max(0, a);
  ctx.fillStyle = '#11161d'; ctx.fillRect(pX, pY, pSize, pSize);
  ctx.drawImage(reuPortrait('THREN'), pX, pY, pSize, pSize);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(' + COL_GREEN + ',' + (0.25 + 0.15 * Math.sin(Date.now() / 120)) + ')'; ctx.fillRect(pX + pSize * 0.33, pY + pSize * 0.42, pSize * 0.4, pSize * 0.06); ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = '#f4c430'; ctx.strokeRect(pX, pY, pSize, pSize);
  ctx.font = 'bold 14px "Proxima Nova", sans-serif';
  const maxW = width - pX - pSize - 34;
  const lines = cathWrap(text, maxW);
  let longest = 0; lines.forEach(l => { longest = Math.max(longest, ctx.measureText(l).width); });
  const bW = longest + 24, bH = lines.length * 18 + 14, bX = pX + pSize + 10, bY = pY + 4;
  ctx.fillStyle = 'rgba(255,250,230,0.95)';
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bX, bY, bW, bH, 9); else ctx.rect(bX, bY, bW, bH); ctx.fill();
  ctx.fillStyle = '#3a2a08'; ctx.textAlign = 'left';
  lines.forEach((l, i) => ctx.fillText(l, bX + 12, bY + 19 + i * 18));
  ctx.restore();
}

// ---- reunion.js: the colossus breaking out of the keep behind the towers ----
function reuDrawBurst(S, keep, settled) {
  const t = settled ? 999 : S.t, u = colU(), gY = reuFloorY();
  const cx = colX();
  if (t < 70) {
    // the keep trembles, the throne room's windows burning green
    S.throneGlow = Math.min(1, t / 60) * (0.6 + 0.4 * Math.sin(t * 0.4));
    return;
  }
  S.throneGlow = Math.max(0, 1 - (t - 70) / 60);
  // a jagged hole torn in the keep's wall
  const hx = cx, hy = keep.ky + 30;
  ctx.save();
  ctx.fillStyle = '#07090d';
  ctx.beginPath();
  for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI * 2, r = 30 * u * (0.7 + hash2(k, 5) * 0.4); ctx.lineTo(hx + Math.cos(a) * r * 0.75, hy + 20 * u + Math.sin(a) * r); }
  ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(hx, hy + 20 * u, 0, hx, hy + 20 * u, 40 * u);
  gl.addColorStop(0, 'rgba(' + COL_GREEN + ',0.35)'); gl.addColorStop(1, 'rgba(' + COL_GREEN + ',0)');
  ctx.fillStyle = gl; ctx.fillRect(hx - 40 * u, hy - 20 * u, 80 * u, 80 * u);
  ctx.restore();
  // he rises through it and steps forward
  const k = Math.min(1, (t - 70) / 110), e = 1 - (1 - k) * (1 - k);
  const P = { hand: { x: -16, y: -46 }, swordA: -Math.PI * 0.62, sword: true, shield: { x: -3, y: -56 }, shieldR: 13, lean: 0, glint: 0 };
  if (t < 150) { P.hand = { x: -20, y: -80 }; P.swordA = -Math.PI / 2 - 0.3; P.shield = { x: -10, y: -70 }; }   // arms flung up, bursting out
  drawColossusFigure(cx, gY, u, P, { rise: (1 - e) * 70, t: S.clock, step: 0 });
  // stones flying from the breach
  if (!settled && t < 140 && S.clock % 2 === 0) S.sparks.push({ x: hx + (Math.random() - 0.5) * 40 * u, y: hy + Math.random() * 30 * u, vx: (Math.random() - 0.6) * 7, vy: -3 - Math.random() * 5, g: 0.3, life: 60, col: Math.random() < 0.5 ? '#3e5871' : '#2c3e50' });
}
