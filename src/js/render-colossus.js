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
  const rivet = (rx, ry) => { ctx.fillStyle = out; ctx.fillRect(rx - 0.9, ry - 0.9, 1.8, 1.8); ctx.fillStyle = light; ctx.fillRect(rx - 0.5, ry - 0.5, 1, 1); };

  // legs: greaves, knee cops, sabatons (folded when he kneels)
  const legH = 40 - kneel * 22;
  const lift = Math.max(0, Math.sin(sp)) * 2 * (1 - kneel);
  const drawLeg = (lx, col, liftY) => {
    box(lx, -legH - liftY, 9, legH - 3, col);
    ctx.fillStyle = light; ctx.fillRect(lx + 2, -legH - liftY + 2, 2, legH - 8);
    ctx.fillStyle = dark; ctx.fillRect(lx + 6, -legH - liftY + 2, 1, legH - 8);              // fluting down the greave
    rivet(lx + 4.5, -legH - liftY + 3); rivet(lx + 4.5, -10 - liftY);
    box(lx - 1, -legH * 0.55 - liftY, 11, 6, light);
    ctx.fillStyle = gold; ctx.fillRect(lx + 2.5, -legH * 0.55 - liftY + 1.5, 5, 3);         // a rosette on the knee cop
    ctx.fillStyle = out; ctx.fillRect(lx + 4.2, -legH * 0.55 - liftY + 2.2, 1.6, 1.6);
    box(lx - 4, -4 - liftY, 14, 4, dark);
    ctx.fillStyle = light; ctx.fillRect(lx - 3, -3.6 - liftY, 12, 0.8);
    for (let k = 0; k < 3; k++) { ctx.fillStyle = out; ctx.fillRect(lx - 1 + k * 4, -2.6 - liftY, 0.6, 2.2); }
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
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = gold; ctx.fillRect(-13 + i * 7, -43, 6, 6);
    ctx.fillStyle = light; ctx.fillRect(-13 + i * 7, -38.2, 6, 0.8);                      // a bright rolled edge
    rivet(-10 + i * 7, -41);
  }
  box(-13, -72, 26, 30, gold);
  ctx.fillStyle = dark; ctx.fillRect(-13, -72, 6, 30); ctx.fillRect(-13, -45, 26, 3);
  ctx.fillStyle = light; ctx.fillRect(4, -70, 4, 14);
  ctx.strokeStyle = dark; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-8, -66); ctx.lineTo(0, -58); ctx.lineTo(8, -66); ctx.stroke();
  ctx.fillStyle = light; ctx.fillRect(-0.6, -71, 1.2, 25);                                // the raised ridge down the breastplate
  ctx.fillStyle = dark; ctx.fillRect(0.6, -71, 0.6, 25);
  // engraved borders: a band of trim along the neckline and the arms, with scrollwork
  ctx.fillStyle = light; ctx.fillRect(-12, -71.4, 24, 1.2); ctx.fillRect(10.8, -71, 1.2, 24); ctx.fillRect(-12, -71, 1.2, 24);
  ctx.strokeStyle = dark; ctx.lineWidth = 0.6;
  for (let k = 0; k < 4; k++) {
    const sy = -68 + k * 6;
    ctx.beginPath(); ctx.arc(9, sy, 1.4, Math.PI * 0.5, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-9, sy + 3, 1.4, Math.PI, Math.PI * 2.5); ctx.stroke();
  }
  // a laurel of leaves round the rune
  ctx.fillStyle = dark;
  for (let k = 0; k < 5; k++) {
    const a = Math.PI * (0.6 + k * 0.2);
    ctx.fillRect(Math.cos(a) * 8 - 0.7, -55 + Math.sin(a) * 8 - 0.4, 1.4, 0.8);
    ctx.fillRect(-Math.cos(a) * 8 - 0.7, -55 + Math.sin(a) * 8 - 0.4, 1.4, 0.8);
  }
  for (let k = 0; k < 5; k++) rivet(-10 + k * 5, -46.5);
  // the belt with a square buckle
  box(-13, -45, 26, 2.6, '#6b3a12', 0.6);
  box(-2.5, -46, 5, 4.6, gold, 0.6);
  ctx.fillStyle = out; ctx.fillRect(-1.2, -44.8, 2.4, 2.2);
  // the gorget, in three lames, under the helm
  box(-7, -76, 14, 4.4, dark);
  ctx.fillStyle = gold; ctx.fillRect(-6.5, -75.5, 13, 1); ctx.fillRect(-6.5, -73.6, 13, 1);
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
    box(px + 0.5, -67.5, 10, 2.6, i ? dark : gold, 0.6);                                   // the lames below
    box(px + 1.5, -65, 8, 2.2, i ? dark : gold, 0.6);
    ctx.fillStyle = out; ctx.fillRect(px + 2, -82, 7, 3.2);                                // a flared ridge on top
    ctx.fillStyle = i ? gold : light; ctx.fillRect(px + 2.6, -81.4, 5.8, 2);
    rivet(px + 2.5, -75); rivet(px + 8.5, -75);
    ctx.strokeStyle = i ? out : dark; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.arc(px + 5.5, -74, 2.6, Math.PI, Math.PI * 2); ctx.stroke();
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
  ctx.fillStyle = light; ctx.fillRect(-7.5, -88.6, 14, 1); ctx.fillStyle = dark; ctx.fillRect(-7.5, -87.6, 14, 0.6);   // brow band
  ctx.fillStyle = light; ctx.fillRect(-1.5, -93, 1, 6);                                       // the ridge up the face
  rivet(-6, -90.8); rivet(5, -90.8); rivet(-6, -77.4); rivet(5, -77.4);
  // a coronet of gold points: the king's champion
  ctx.fillStyle = out; ctx.fillRect(-9, -95.4, 17, 3);
  ctx.fillStyle = gold; ctx.fillRect(-8.4, -94.8, 15.8, 1.8);
  for (let k = 0; k < 4; k++) {
    const cx = -7 + k * 4.4;
    ctx.fillStyle = out; ctx.beginPath(); ctx.moveTo(cx - 1.7, -94.6); ctx.lineTo(cx, -99); ctx.lineTo(cx + 1.7, -94.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = k % 2 ? gold : light; ctx.beginPath(); ctx.moveTo(cx - 1, -94.8); ctx.lineTo(cx, -97.8); ctx.lineTo(cx + 1, -94.8); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-1.6, -94.4, 1.4, 1.2);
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

  // the shield: a great kite shield with a red boss and a gold cross, drawn last so it covers the sword arm
  const drawShield = () => {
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
  // an engraved inner border with rivets, and fleury ends on the cross
  ctx.save(); ctx.scale(0.86, 0.86); shape(); ctx.restore();
  ctx.lineWidth = 0.7; ctx.strokeStyle = dark; ctx.stroke();
  [[-S * 0.6, -S * 0.85], [S * 0.6, -S * 0.85], [-S * 0.62, S * 0.05], [S * 0.62, S * 0.05], [0, S * 1.08]].forEach(([rx, ry]) => { ctx.fillStyle = out; ctx.fillRect(rx - 0.9, ry - 0.9, 1.8, 1.8); ctx.fillStyle = light; ctx.fillRect(rx - 0.5, ry - 0.5, 1, 1); });
  ctx.fillStyle = light;
  [[0, -S + 1.6], [-S * 0.62, -0.9], [S * 0.62, -0.9], [0, S * 1.0]].forEach(([fx, fy]) => { ctx.beginPath(); ctx.arc(fx, fy, 1.3, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(0, -1, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = gold; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(0, -1, 3.6, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ff8a7a'; ctx.fillRect(-1.2, -2.6, 1.1, 1.1);
  if (P.shieldHot) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(' + COL_GREEN + ',0.25)'; shape(); ctx.fill(); }
  ctx.restore();
  };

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
    drawColSword(h, P.swordA, t, gold, dark, light, out, P.swordHot || P.glint > 0.5);
    ctx.fillStyle = out; ctx.beginPath(); ctx.arc(h.x, h.y, 3.2, 0, Math.PI * 2); ctx.fill();   // gauntlet over the grip
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(h.x, h.y, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = light; ctx.fillRect(h.x - 1.6, h.y - 1.8, 1.4, 1.2);
    if (P.glint > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const r = 3 + 4 * Math.abs(Math.sin(t * 0.3));
      ctx.fillStyle = 'rgba(255,255,230,' + Math.min(1, P.glint * 1.5) + ')';
      ctx.beginPath(); ctx.moveTo(tip.x - r, tip.y); ctx.lineTo(tip.x, tip.y - 0.6); ctx.lineTo(tip.x + r, tip.y); ctx.lineTo(tip.x, tip.y + 0.6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(tip.x, tip.y - r); ctx.lineTo(tip.x + 0.6, tip.y); ctx.lineTo(tip.x, tip.y + r); ctx.lineTo(tip.x - 0.6, tip.y); ctx.fill();
      ctx.restore();
    }
  }
  drawShield();
  ctx.restore();
}

// Threnody's greatsword, in colossus units, from the hand h along angle a (the hitbox is still the plain line
// hand to tip, COL_SWORD_L long, in colossus.js): a tapered blade with bevelled edges, a fuller etched with
// glowing runes of Phaeton's witchfire, a ricasso, swept quillons with a green gem, a wrapped grip and a pommel.
function drawColSword(h, a, t, gold, dark, light, out, hot) {
  const L = COL_SWORD_L;
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.rotate(a);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // blade: ricasso at its base, then a long taper to a sharp point
  const b0 = 4.5, r1 = 8, w0 = 2.1, w1 = 1.9, w2 = 0.8, nk = L - 6;
  const blade = () => {
    ctx.beginPath();
    ctx.moveTo(b0, -w0 * 0.75); ctx.lineTo(r1, -w0 * 0.75);       // ricasso, narrower
    ctx.lineTo(r1 + 1.2, -w1); ctx.lineTo(nk, -w2); ctx.lineTo(L, 0);
    ctx.lineTo(nk, w2); ctx.lineTo(r1 + 1.2, w1); ctx.lineTo(r1, w0 * 0.75); ctx.lineTo(b0, w0 * 0.75);
    ctx.closePath();
  };
  if (hot) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.shadowColor = 'rgba(' + COL_GREEN + ',0.9)'; ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(' + COL_GREEN + ',0.25)'; blade(); ctx.fill();
    ctx.restore();
  }
  blade(); ctx.lineWidth = 1.1; ctx.strokeStyle = out; ctx.stroke();
  // two bevels: bright steel above the ridge, shadowed steel below
  ctx.save(); blade(); ctx.clip();
  ctx.fillStyle = '#eef3f8'; ctx.fillRect(b0, -3, L, 3);
  ctx.fillStyle = '#9fadbc'; ctx.fillRect(b0, 0, L, 3);
  ctx.fillStyle = '#c8d3de'; ctx.fillRect(r1 + 1, -0.25, L, 0.5);
  // the fuller, a dark groove most of the way down, with runes glowing in it
  ctx.fillStyle = '#5f6d7c'; ctx.fillRect(r1 + 1.5, -0.45, L * 0.62, 0.9);
  ctx.globalCompositeOperation = 'lighter';
  const pulse = 0.5 + 0.4 * Math.sin(t * 0.09);
  for (let i = 0; i < 6; i++) {
    const rx = r1 + 3 + i * 3.6, k = (Math.sin(t * 0.12 - i * 0.8) + 1) / 2;
    ctx.fillStyle = 'rgba(' + COL_GREEN + ',' + (0.35 + 0.55 * k) * pulse + ')';
    if (i % 3 === 0) { ctx.fillRect(rx, -0.45, 0.5, 0.9); ctx.fillRect(rx - 0.3, -0.1, 1.1, 0.25); }
    else if (i % 3 === 1) { ctx.fillRect(rx, -0.45, 1.2, 0.3); ctx.fillRect(rx + 0.5, -0.45, 0.3, 0.9); }
    else { ctx.fillRect(rx, 0.15, 1.2, 0.3); ctx.fillRect(rx, -0.45, 0.3, 0.9); }
  }
  ctx.globalCompositeOperation = 'source-over';
  // a nick or two along the edge from earlier battles
  ctx.fillStyle = out; ctx.fillRect(L * 0.55, w1 * 0.86 - 0.4, 0.7, 0.5); ctx.fillRect(L * 0.72, -w1 * 0.8, 0.6, 0.45);
  ctx.restore();
  // swept quillons curling toward the point, with a langet down the blade
  ctx.lineWidth = 2.6; ctx.strokeStyle = out;
  const guard = () => { ctx.beginPath(); ctx.moveTo(5.5, -7); ctx.quadraticCurveTo(2.6, -3.5, 3.6, 0); ctx.quadraticCurveTo(2.6, 3.5, 5.5, 7); };
  guard(); ctx.stroke();
  ctx.lineWidth = 1.5; ctx.strokeStyle = gold; guard(); ctx.stroke();
  ctx.lineWidth = 0.5; ctx.strokeStyle = light;
  ctx.beginPath(); ctx.moveTo(5.2, -6.4); ctx.quadraticCurveTo(2.7, -3.4, 3.4, -0.6); ctx.stroke();
  [-7, 7].forEach(y => { ctx.fillStyle = out; ctx.beginPath(); ctx.arc(5.6, y, 1.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(5.6, y, 0.75, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = out; ctx.beginPath(); ctx.moveTo(3, -2.1); ctx.lineTo(7.5, -1.1); ctx.lineTo(7.5, 1.1); ctx.lineTo(3, 2.1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(3.4, -1.6); ctx.lineTo(7, -0.8); ctx.lineTo(7, 0.8); ctx.lineTo(3.4, 1.6); ctx.closePath(); ctx.fill();
  // the gem in the cross: Phaeton's witchfire
  ctx.fillStyle = out; ctx.beginPath(); ctx.arc(3.9, 0, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(' + COL_GREEN + ',' + (0.7 + 0.3 * Math.sin(t * 0.1)) + ')'; ctx.beginPath(); ctx.arc(3.9, 0, 1.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(3.5, -0.6, 0.45, 0.45);
  // grip wrapped in leather, and a faceted pommel
  ctx.fillStyle = out; ctx.fillRect(-6, -1.3, 9.4, 2.6);
  ctx.fillStyle = '#5a3a1e'; ctx.fillRect(-5.6, -0.9, 8.6, 1.8);
  ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 0.4;
  for (let x = -5.2; x < 3; x += 1.3) { ctx.beginPath(); ctx.moveTo(x, -0.9); ctx.lineTo(x + 0.9, 0.9); ctx.stroke(); }
  ctx.fillStyle = out; ctx.beginPath(); ctx.moveTo(-6, -2.4); ctx.lineTo(-8.6, -1.4); ctx.lineTo(-9.3, 0); ctx.lineTo(-8.6, 1.4); ctx.lineTo(-6, 2.4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(-6.3, -1.9); ctx.lineTo(-8.3, -1.1); ctx.lineTo(-8.8, 0); ctx.lineTo(-8.3, 1.1); ctx.lineTo(-6.3, 1.9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = light; ctx.fillRect(-7.9, -1.1, 0.9, 0.9);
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
  C.structs.forEach(s => drawColStruct(s, s.wx - C.scroll, gY));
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
    // the warning: a pale column of light down to the ground where it will land, and its shadow growing there
    const near = b.warn > 0 ? 1 - b.warn / (b.warn0 || 60) : 1;
    const fl = 0.55 + 0.45 * (Math.floor(C.t / 5) % 2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const cg = ctx.createLinearGradient(b.x - b.r, 0, b.x + b.r, 0);
    cg.addColorStop(0, 'rgba(255,240,200,0)'); cg.addColorStop(0.5, 'rgba(255,240,200,' + (0.10 + 0.14 * near) * fl + ')'); cg.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = cg; ctx.fillRect(b.x - b.r, 0, b.r * 2, gY);
    ctx.strokeStyle = 'rgba(255,230,170,' + (0.35 + 0.4 * near) * fl + ')'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(b.x - b.r, 0); ctx.lineTo(b.x - b.r, gY); ctx.moveTo(b.x + b.r, 0); ctx.lineTo(b.x + b.r, gY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,' + (0.15 + 0.35 * near) + ')';
    ctx.beginPath(); ctx.ellipse(b.x, gY + 2, b.r * (0.5 + 0.6 * near), 6, 0, 0, Math.PI * 2); ctx.fill();
    if (b.warn > 0) {
      if (Math.floor(b.warn / 6) % 2 === 0) {
        ctx.fillStyle = 'rgba(255,220,140,0.95)'; ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(b.x - 16, 8); ctx.lineTo(b.x + 16, 8); ctx.lineTo(b.x, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      return;
    }
    // a great pale block of the keep's masonry, cracked, with a bit of mortar and a dark carved edge
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
    const r = b.r;
    ctx.fillStyle = '#3a3226';
    ctx.beginPath(); ctx.moveTo(-r, -r * 0.6); ctx.lineTo(-r * 0.55, -r * 0.95); ctx.lineTo(r * 0.7, -r * 0.85); ctx.lineTo(r, -r * 0.3);
    ctx.lineTo(r * 0.85, r * 0.75); ctx.lineTo(-r * 0.3, r * 0.95); ctx.lineTo(-r * 0.95, r * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e6dcc4';
    ctx.beginPath(); ctx.moveTo(-r + 3, -r * 0.58); ctx.lineTo(-r * 0.53, -r * 0.9); ctx.lineTo(r * 0.67, -r * 0.8); ctx.lineTo(r - 3, -r * 0.28);
    ctx.lineTo(r * 0.81, r * 0.7); ctx.lineTo(-r * 0.3, r * 0.9); ctx.lineTo(-r * 0.9, r * 0.47); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.84); ctx.lineTo(r * 0.62, -r * 0.75); ctx.lineTo(r * 0.4, -r * 0.45); ctx.lineTo(-r * 0.6, -r * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8ab8e'; ctx.beginPath(); ctx.moveTo(r * 0.81, r * 0.7); ctx.lineTo(-r * 0.3, r * 0.9); ctx.lineTo(-r * 0.2, r * 0.45); ctx.lineTo(r * 0.7, r * 0.3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6b5e44'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.6); ctx.lineTo(0, -r * 0.1); ctx.lineTo(-r * 0.25, r * 0.3); ctx.moveTo(0, -r * 0.1); ctx.lineTo(r * 0.45, r * 0.05); ctx.stroke();
    ctx.fillStyle = '#8c7f63'; ctx.fillRect(-r * 0.7, r * 0.05, r * 0.25, r * 0.12); ctx.fillRect(r * 0.3, -r * 0.4, r * 0.18, r * 0.1);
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

  // the fallen greatsword: stuck in the ground (buried part clipped), or in his claws
  const Sw = C.sword;
  if (Sw) forDrawSword(Sw.x, Sw.y, Sw.a, Sw.sc, C.t, Sw.stuck && !Sw.held ? gY : undefined, 1);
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
  if (ending && s.act === 'leave' && C.st > 90) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (C.st - 90) / 55) + ')'; ctx.fillRect(0, 0, W, H); }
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

// a house, a stretch of curtain wall or a little tower of the castle town (colossus.js colUpdateStructs()),
// squashed flat as he crushes it (s.crush 0..1) and left as a smoking heap of stone, timber and roof tiles
function drawColStruct(s, x, gY) {
  if (x > width + 20 || x + s.w < -40) return;
  const k = s.crush, h = s.h * (1 - k * 0.85), tilt = k * (hash2(s.seed, 9) < 0.5 ? -0.25 : 0.25);
  const out = '#141018';
  if (k < 1) {
    ctx.save();
    ctx.translate(x + s.w / 2, gY);
    ctx.rotate(tilt * Math.min(1, k * 2));
    ctx.scale(1 + k * 0.25, 1);
    const L = -s.w / 2;
    if (s.kind === 'house') {
      // timber-framed plaster under a red-tiled or thatched roof, a lit window and a door
      const roofH = s.h * 0.55 * (1 - k * 0.7), thatch = hash2(s.seed, 5) < 0.4;
      ctx.fillStyle = out; ctx.fillRect(L - 1, -h - 1, s.w + 2, h + 1);
      ctx.fillStyle = '#d8c9a8'; ctx.fillRect(L, -h, s.w, h);
      ctx.fillStyle = '#5a3a1e';
      ctx.fillRect(L, -h, s.w, 3); ctx.fillRect(L, -h * 0.5, s.w, 2); ctx.fillRect(L, -h, 3, h); ctx.fillRect(-L - 3, -h, 3, h);
      ctx.fillRect(-1.5, -h, 3, h);
      ctx.beginPath(); ctx.moveTo(L + 3, -h * 0.5); ctx.lineTo(-1.5, -h + 3); ctx.lineTo(-1.5, -h + 7); ctx.lineTo(L + 3, -h * 0.5 + 4); ctx.fill();
      ctx.fillStyle = hash2(s.seed, 6) < 0.6 ? '#ffc861' : '#2a2030'; ctx.fillRect(L + s.w * 0.62, -h * 0.85, 7, 7);
      ctx.fillStyle = '#3a2412'; ctx.fillRect(L + s.w * 0.18, -Math.min(h, 14), 8, Math.min(h, 14));
      ctx.fillStyle = out; ctx.beginPath(); ctx.moveTo(L - 6, -h + 1); ctx.lineTo(0, -h - roofH - 2); ctx.lineTo(-L + 6, -h + 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = thatch ? '#b8913e' : '#a8432c';
      ctx.beginPath(); ctx.moveTo(L - 4, -h); ctx.lineTo(0, -h - roofH); ctx.lineTo(-L + 4, -h); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = thatch ? '#8a6a28' : '#7a2e1c'; ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) { const yy = -h - roofH * (1 - i / 4); ctx.beginPath(); ctx.moveTo(L - 4 + (s.w / 2 + 4) * (i / 4), yy); ctx.lineTo(-L + 4 - (s.w / 2 + 4) * (i / 4), yy); ctx.stroke(); }
      if (!thatch) { ctx.fillStyle = '#5b4a40'; ctx.fillRect(-L - 14, -h - roofH * 0.7, 6, roofH * 0.5); }   // chimney
    } else if (s.kind === 'wall') {
      // a stretch of curtain wall with crenels and a walkway
      ctx.fillStyle = out; ctx.fillRect(L - 1, -h - 9, s.w + 2, h + 9);
      ctx.fillStyle = '#7d7468'; ctx.fillRect(L, -h, s.w, h);
      for (let m = 0; m < s.w - 4; m += 12) ctx.fillRect(L + m, -h - 8, 7, 8);
      ctx.fillStyle = '#5f574d';
      for (let r = 0; r < h - 4; r += 8) for (let c = (r / 8) % 2 ? 6 : 0; c < s.w; c += 14) ctx.fillRect(L + c, -h + r + 7, 12, 1);
      ctx.fillStyle = '#9a9184'; ctx.fillRect(L, -h, s.w, 2);
      ctx.fillStyle = '#1a1418'; ctx.fillRect(L + s.w * 0.45, -Math.min(h, 18), 12, Math.min(h, 18));
    } else {
      // a little round tower with a conical slate roof and a pennant
      const roofH = 26 * (1 - k * 0.7);
      ctx.fillStyle = out; ctx.fillRect(L - 1, -h - 1, s.w + 2, h + 1);
      ctx.fillStyle = '#8c8376'; ctx.fillRect(L, -h, s.w, h);
      ctx.fillStyle = '#6d655a'; ctx.fillRect(L, -h, s.w * 0.3, h);
      ctx.fillStyle = '#a69d90'; ctx.fillRect(L + s.w * 0.7, -h, 3, h);
      ctx.fillStyle = hash2(s.seed, 6) < 0.6 ? '#ffc861' : '#1a1418'; ctx.fillRect(-2, -h * 0.7, 5, 9);
      ctx.fillStyle = out; ctx.beginPath(); ctx.moveTo(L - 5, -h + 1); ctx.lineTo(0, -h - roofH - 2); ctx.lineTo(-L + 5, -h + 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3f4a5c'; ctx.beginPath(); ctx.moveTo(L - 3, -h); ctx.lineTo(0, -h - roofH); ctx.lineTo(-L + 3, -h); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -h - roofH); ctx.lineTo(0, -h - roofH - 12); ctx.stroke();
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(0, -h - roofH - 12); ctx.lineTo(9, -h - roofH - 9); ctx.lineTo(0, -h - roofH - 6); ctx.fill();
    }
    ctx.restore();
  }
  if (k > 0.3) {
    // the heap: stones, broken beams and tiles, growing as it falls
    const g = Math.min(1, (k - 0.3) / 0.7), hh = Math.min(46, s.h * 0.5) * g;
    // what still stands: a jagged stump of stone, or the charred corner posts of a house
    if (g > 0.5) {
      const sh = s.h * (s.kind === 'house' ? 0.85 : 0.75) * Math.min(1, (g - 0.5) * 2);
      if (s.kind === 'house') {
        // one gable end still standing, plaster and charred timbers, with a broken top
        const gw = s.w * 0.45, gx = x + s.w * 0.1;
        ctx.fillStyle = '#141018';
        ctx.beginPath(); ctx.moveTo(gx - 1, gY); ctx.lineTo(gx - 1, gY - sh * 0.8); ctx.lineTo(gx + gw * 0.35, gY - sh); ctx.lineTo(gx + gw * 0.6, gY - sh * 0.62);
        ctx.lineTo(gx + gw * 0.8, gY - sh * 0.7); ctx.lineTo(gx + gw + 1, gY - sh * 0.4); ctx.lineTo(gx + gw + 1, gY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#c4b594';
        ctx.beginPath(); ctx.moveTo(gx, gY); ctx.lineTo(gx, gY - sh * 0.8 + 2); ctx.lineTo(gx + gw * 0.35, gY - sh + 3); ctx.lineTo(gx + gw * 0.6, gY - sh * 0.62 + 2);
        ctx.lineTo(gx + gw * 0.8, gY - sh * 0.7 + 2); ctx.lineTo(gx + gw, gY - sh * 0.4 + 2); ctx.lineTo(gx + gw, gY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2a1a0e';
        ctx.fillRect(gx, gY - sh * 0.45, gw, 3); ctx.fillRect(gx + gw * 0.45, gY - sh * 0.9, 3, sh * 0.9);
        ctx.save(); ctx.translate(gx, gY - sh * 0.45); ctx.rotate(-0.75); ctx.fillRect(0, -1.5, sh * 0.5, 3); ctx.restore();
        ctx.fillStyle = 'rgba(20,12,8,0.45)'; ctx.fillRect(gx, gY - sh * 0.8, gw, sh * 0.25);   // soot
        ctx.fillStyle = '#1a1010'; ctx.fillRect(gx + gw * 0.62, gY - sh * 0.36, 8, 9);           // an empty window
      } else {
        const sw = s.kind === 'wall' ? s.w * 0.4 : s.w;
        const sx0 = x + (s.kind === 'wall' ? s.w * 0.08 : 0);
        ctx.fillStyle = '#141018';
        ctx.beginPath(); ctx.moveTo(sx0 - 1, gY); ctx.lineTo(sx0 - 1, gY - sh);
        for (let i = 1; i <= 5; i++) ctx.lineTo(sx0 + sw * i / 5, gY - sh * (0.55 + 0.45 * hash2(s.seed, 80 + i)) - (i === 5 ? 0 : 0));
        ctx.lineTo(sx0 + sw + 1, gY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = s.kind === 'wall' ? '#9a9080' : '#a39a8a';
        ctx.beginPath(); ctx.moveTo(sx0, gY); ctx.lineTo(sx0, gY - sh + 2);
        for (let i = 1; i <= 5; i++) ctx.lineTo(sx0 + sw * i / 5 - 1, gY - sh * (0.55 + 0.45 * hash2(s.seed, 80 + i)) + 2);
        ctx.lineTo(sx0 + sw, gY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(40,30,30,0.4)';
        for (let r = 8; r < sh * 0.6; r += 9) ctx.fillRect(sx0 + 2, gY - r, sw - 4, 1);
      }
    }
    ctx.fillStyle = out;
    ctx.beginPath(); ctx.moveTo(x - 6, gY); ctx.quadraticCurveTo(x + s.w * 0.5, gY - hh * 2, x + s.w + 6, gY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = s.kind === 'house' ? '#a8916a' : '#968c7c';
    ctx.beginPath(); ctx.moveTo(x - 3, gY); ctx.quadraticCurveTo(x + s.w * 0.5, gY - hh * 2 + 3, x + s.w + 3, gY); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 9; i++) {
      const bx = x + hash2(s.seed, 20 + i) * s.w, by = gY - hash2(s.seed, 40 + i) * hh * 0.9 - 3;
      ctx.fillStyle = ['#9a9184', '#b8ab8e', '#5f574d', s.kind === 'house' ? '#a8432c' : '#7d7468'][i % 4];
      ctx.fillRect(bx - 3, by - 2, 6 + hash2(s.seed, 60 + i) * 5, 4);
    }
    if (s.kind === 'house' || g >= 1) {
      if (s.kind === 'house') { ctx.save(); ctx.translate(x + s.w * 0.45, gY - hh * 0.8); ctx.rotate(-0.5 + hash2(s.seed, 7));
      ctx.fillStyle = '#5a3a1e'; ctx.fillRect(-s.w * 0.4, -2, s.w * 0.8, 4); ctx.restore(); }
      if (g >= 1) {   // embers glowing in the wreck
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let f = 0; f < 4; f++) {                // the wreck burning
          const fx = x + s.w * (0.15 + f * 0.22), fh = 14 + 12 * Math.abs(Math.sin(colossus.t * 0.13 + f * 1.7 + s.seed));
          ctx.fillStyle = 'rgba(255,' + (110 + f * 25) + ',40,0.55)';
          ctx.beginPath(); ctx.moveTo(fx - 7, gY - hh * 0.6); ctx.quadraticCurveTo(fx - 2, gY - hh * 0.6 - fh, fx + 1, gY - hh * 0.6 - fh - 6); ctx.quadraticCurveTo(fx + 4, gY - hh * 0.6 - fh * 0.5, fx + 7, gY - hh * 0.6); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,120,40,' + (0.35 + 0.25 * Math.sin(colossus.t * 0.15 + s.seed)) + ')';
        ctx.beginPath(); ctx.arc(x + s.w * 0.4, gY - hh * 0.5, 6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }
}
