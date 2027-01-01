// render-rescue.js — drawing for the vigil (rescue.js): the cathedral from outside by night (drawCathExterior(),
// the same building as level 5's), then its nave inside (the angels' nave's own cached walls, naveLayers(), at
// their parallax and darkened for the night), the side chapels and doors, the statues on their pedestals,
// Clement (drawClement()) with his shadow of too many arms and his pulse, his lectern and altar, the hooded
// acolytes and their sight (dunDrawBeams() in render-dungeon.js), the families, Sarai, the pews, tombs,
// confessionals, pillars and fonts she hides behind, the woken angel (drawNaveAngel()) and the overlays.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const RC_SKINS = ['#e0b08c', '#c98e66', '#8d5a3b', '#f0c8a6'];
const RC_HAIRS = ['#3a2a1a', '#6b3a1a', '#1a1414', '#b08a4a'];

function drawRescueScene() {
  const D = dungeon;
  if (!D.ext) { rcDrawExterior(D); return; }
  const H = height, fY = dunFloorY(), cam = Math.round(D.cam), t = D.clock, Z = dunZoom();
  const W = width / Z, s = D.s, step = dunStep() || {};
  ctx.save();
  if (D.caught && D.caught.t < 14) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  // the nave's far wall and near pillars, darkened for the night
  const L = naveLayers();
  const bo = (cam * 0.55) % L.BW;
  for (let x = -bo; x < width; x += L.BW) ctx.drawImage(L.back, Math.floor(x), 0);
  const fo = (cam * 0.8) % L.FW;
  for (let x = -fo; x < width; x += L.FW) ctx.drawImage(L.front, Math.floor(x), 0);
  ctx.fillStyle = 'rgba(6,4,18,0.5)'; ctx.fillRect(0, 0, width, H);
  for (let x = -fo; x < width; x += L.FW) L.candles.forEach((cd, i) => drawFlame(Math.floor(x) + cd.x, cd.y + 1, cd.s * 1.4, cd.s * 3, i * 1.7 + Math.floor((cam * 0.8 + x) / L.FW)));
  // moonlight through the high windows
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let x = -bo; x < width; x += L.BW) {
    const lc = L.lancet, gr = ctx.createLinearGradient(0, lc.y + lc.h * 0.3, 0, fY);
    gr.addColorStop(0, 'rgba(140,160,230,0.1)'); gr.addColorStop(1, 'rgba(140,160,230,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(x + lc.x + lc.w * 0.2, lc.y + lc.h * 0.3); ctx.lineTo(x + lc.x + lc.w * 0.8, lc.y + lc.h * 0.3);
    ctx.lineTo(x + lc.x + lc.w * 0.8 + L.BW * 0.3, fY); ctx.lineTo(x + lc.x + lc.w * 0.2 + L.BW * 0.3, fY); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  ctx.save(); ctx.translate(0, fY); ctx.scale(Z, Z); ctx.translate(-cam, -fY);
  const vis = (x, m) => x - cam > -(m || 120) && x - cam < W + (m || 120);
  // the back plane: chapels, doors, the north door, lectern, statues, Clement's shadow
  D.families.forEach(F => { if (vis(F.x, 160)) rcDrawChapel(F, fY, t); if (vis(F.door, 120)) rcDrawSideDoor(D, F, fY, t); });
  if (vis(DUN_EXIT, 200)) rcDrawNorthDoor(fY, t);
  if (vis(RC_CLEM_X0, 100)) rcDrawLectern(RC_CLEM_X0 - 36, fY);
  D.statues.forEach((st, i) => {
    if (!vis(st.x, 120)) return;
    drawNavePedestal(st.x, fY, st.seed);
    if (i === RC_WAKE_STATUE && D.angel) return;      // its pedestal stands empty once it has flown
    if (!st.a) st.a = { x: st.x, y: fY - NAVE_PEDESTAL_H - NAVE_ANGEL_H * 0.5, state: 'statue', t: 0, wake: 0, shake: 0, face: i % 2 ? 1 : -1,
      sword: -Math.PI / 2, prevSword: -Math.PI / 2, seed: st.seed, hitFlash: 0, burn: 0, hp: NAVE_ANGEL_HP, vx: 0, flap: 0 };
    st.a.y = fY - NAVE_PEDESTAL_H - NAVE_ANGEL_H * 0.5;
    drawNaveAngel(st.a, t);
    if (st.glow > 0.03) rcStatueEyes(st.a, st.glow, t);
  });
  if (vis(D.clem.x, 200)) rcDrawClemShadow(D.clem, fY, t);
  rcDrawTerrain(cam, fY, W);
  // sight
  dunDrawBeams(D, cam, fY, t);
  D.guards.forEach(g => { if (vis(g.x)) rcDrawAcolyte(g, t); });
  // the families, then Sarai, then what they hide behind
  D.families.forEach(F => { if (F.st !== 'safe') F.members.forEach(m => { if (vis(m.x) && m.out < 1) rcDrawMember(m, F, t); }); });
  if (!D.endView && !(D.out > 0.95)) {
    ctx.save();
    if (D.grace > 0 && Math.floor(t / 5) % 2) ctx.globalAlpha = 0.45;
    const free = s.mode === 'act' && s.act === 'free';
    drawDunSarai(s.x, s.y, s.face, free ? 'reach' : dunSaraiPose(s), s.anim, s.dagger, s.killT, free ? Math.sin(Math.min(1, s.actT / 40) * Math.PI) * 0.6 : 0);
    ctx.restore();
  }
  D.cover.forEach(c => { if (vis(c.x, 90)) rcDrawCover(c, fY); });
  // Clement walks the aisle in front of the pews; kneeling, he shows over his low altar from the chest up
  if (vis(D.clem.x, 260)) rcDrawClem(D, fY, t);
  if (vis(RC_CLEM_X1, 120)) rcDrawAltar(RC_CLEM_X1, fY, t);
  if (s.hidden && !D.caught && !D.endView) {
    ctx.save(); ctx.globalAlpha = 0.28 + Math.sin(t * 0.1) * 0.06;
    drawDunSarai(s.x, s.y, s.face, 'hide', 0, true, 0, 0, true);
    ctx.restore();
  }
  const F = rcActiveFamily(D);
  if (F && !D.caught) F.members.forEach(m => {           // a faint outline of those hidden behind the cover
    if (!m.hidden || m.out > 0) return;
    ctx.save(); ctx.globalAlpha = 0.24 + Math.sin(t * 0.1 + m.seed) * 0.05;
    rcDrawPerson(m.x, m.y, m.face, m.kind, 'crouch', 0, m.pal, 3, { ghost: true, seed: m.seed });
    ctx.restore();
  });
  if (F && F.exposed && !D.caught && !D.choice) rcDrawExposed(F, t);   // NOT HIDDEN over those the cover is too small for
  // the woken angel over everything, and Clement's spell on its way to it
  if (D.angel) drawNaveAngel(D.angel, t);
  rcDrawMotes(D, t);
  particles.forEach(p => { ctx.globalAlpha = Math.min(1, p.life / 20); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); });
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.font = 'bold 14px "Proxima Nova", sans-serif';
  D.pops.forEach(p => { ctx.globalAlpha = Math.min(1, p.life / 30); ctx.fillStyle = '#f1c40f'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(p.text, p.x, p.y); ctx.fillText(p.text, p.x, p.y); });
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
  if (D.caught) {
    const g = D.caught.by;
    ctx.save(); ctx.font = 'bold 30px "Proxima Nova", sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ff3b3b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    const by = g.y - 74 - Math.abs(Math.sin(D.caught.t * 0.3)) * 6;
    ctx.strokeText('!', g.x, by); ctx.fillText('!', g.x, by);
    ctx.restore();
  }
  ctx.restore();   // camera
  ctx.restore();

  const W2 = width;
  const vg = ctx.createRadialGradient(W2 / 2, H * 0.55, Math.min(W2, H) * 0.3, W2 / 2, H * 0.55, Math.max(W2, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W2, H);
  if (D.clem.st === 'weep' && D.endView) {               // the Angel's pale light spreading
    ctx.fillStyle = 'rgba(150,200,255,' + 0.12 * (D.clem.weep || 0) + ')'; ctx.fillRect(0, 0, W2, H);
  }
  if (D.title > 0) rcDrawTitle(D);
  if (state === 'PLAYING' && !D.endView && !D.thought && !D.choice) rcDrawCount(D);   // (her thoughts use the same corner)
  if (D.thought && state === 'PLAYING') dunDrawThought(D.thought.text, Math.min(1, D.thought.t / 20, (D.thought.dur - D.thought.t) / 20));
  if (state === 'PLAYING' && !D.choice) rcDrawClemMark(D, t);
  if (state === 'DUNGEON' && step.say) drawCathDialogue(step, D);
  if (D.choice && state === 'PLAYING') drawCathDialogue(D.choice.step, D.choice);   // FREE THEM or MOVE ON
  if (D.caught && D.caught.t > 20) dunDrawCaught(D);
  if (D.out > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.out + ')'; ctx.fillRect(0, 0, W2, H); }
  if (D.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.fade / 50 + ')'; ctx.fillRect(0, 0, W2, H); }
}

function rcDrawTitle(D) {
  const W2 = width, H = height, a = Math.min(1, D.title / 40, (230 - D.title) / 30);
  ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center';
  ctx.fillStyle = '#efe2c8';
  fitFont(RC_TITLE[0], 28, W2 - 30);
  ctx.shadowColor = 'rgba(160,190,255,0.7)'; ctx.shadowBlur = 14;
  ctx.fillText(RC_TITLE[0], W2 / 2, H * 0.32);
  ctx.shadowBlur = 0;
  fitFont(RC_TITLE[1], 15, W2 - 30); ctx.fillStyle = '#cdbfa6';
  ctx.fillText(RC_TITLE[1], W2 / 2, H * 0.32 + 28);
  ctx.restore();
}
function rcDrawCount(D) {
  const n = rcSafeCount(D), txt = 'FAMILIES SAFE ' + n + '/' + D.families.length;
  ctx.save(); ctx.textAlign = 'right'; ctx.font = 'bold 13px "Proxima Nova", sans-serif';
  ctx.fillStyle = '#e8e0cc'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
  ctx.strokeText(txt, width - 12, 104); ctx.fillText(txt, width - 12, 104);
  ctx.restore();
}

// ---- outside, by night: the cathedral of level 5, the families walking in as if asleep, Sarai watching ----
function rcDrawExterior(D) {
  const W = width, H = height, t = D.clock;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.8);
  sky.addColorStop(0, '#05071a'); sky.addColorStop(0.6, '#141436'); sky.addColorStop(1, '#2a2244');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.03 + i * 1.7));
    ctx.fillStyle = 'rgba(235,235,255,' + (0.25 + 0.5 * tw * hash2(i, 5)) + ')';
    ctx.fillRect(hash2(i, 3) * W, hash2(i, 4) * H * 0.55, 1.5, 1.5);
  }
  const mx = W * 0.82, my = H * 0.13;
  const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 90);
  mg.addColorStop(0, 'rgba(220,225,255,0.35)'); mg.addColorStop(1, 'rgba(220,225,255,0)');
  ctx.fillStyle = mg; ctx.fillRect(mx - 90, my - 90, 180, 180);
  ctx.fillStyle = '#ecebf5'; ctx.beginPath(); ctx.arc(mx, my, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(150,150,175,0.35)'; ctx.beginPath(); ctx.arc(mx - 6, my - 4, 6, 0, Math.PI * 2); ctx.arc(mx + 7, my + 6, 4, 0, Math.PI * 2); ctx.fill();
  const gY = Math.round(H * 0.78);
  // the city's roofs either side
  ctx.fillStyle = '#0b0b1c';
  for (let i = 0; i < 14; i++) {
    const rx = i * W / 10 - 30, rw = 40 + hash2(i, 9) * 50, rh = 40 + hash2(i, 10) * 60;
    ctx.fillRect(rx, gY - rh, rw, rh);
    ctx.beginPath(); ctx.moveTo(rx - 4, gY - rh); ctx.lineTo(rx + rw / 2, gY - rh - 24); ctx.lineTo(rx + rw + 4, gY - rh); ctx.fill();
    if (hash2(i, 11) < 0.5) { ctx.fillStyle = 'rgba(255,190,110,0.6)'; ctx.fillRect(rx + rw * 0.4, gY - rh * 0.6, 4, 5); ctx.fillStyle = '#0b0b1c'; }
  }
  // the cathedral, as level 5 shows it, darkened by night with its windows lit from within
  const s = Math.min(W * 0.94 / 740, H * 0.6 / 480);
  const x0 = W / 2 - 195 * s;
  drawCathExterior(x0, gY, s, { west: true, t: t, dim: 0.6 });
  const dm = cathExtDims(s), wallTop = gY - dm.wallH;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, a) => { const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(255,200,120,' + a + ')'); g.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  for (let i = 0; i < 5; i++) glow(x0 + dm.bay * (i + 0.5), wallTop + 80 * s, 40 * s, 0.32 + Math.sin(t * 0.05 + i) * 0.05);
  glow(x0 - dm.westW / 2, gY - 170 * s, 34 * s, 0.4);
  glow(x0 + dm.L * 0.66, gY - 250 * s, 26 * s, 0.3);
  const doorX = x0 - dm.westW / 2;
  glow(doorX, gY - 30 * s, 60 * s, 0.5);               // the open west door
  ctx.restore();
  ctx.fillStyle = 'rgba(255,190,110,0.55)';
  gothicArchPath(ctx, doorX - 16 * s, gY - 70 * s, 32 * s, 70 * s); ctx.fill();
  // the square
  ctx.fillStyle = '#121220'; ctx.fillRect(0, gY, W, H - gY);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
  for (let y = gY + 8; y < H; y += 10) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const lp = ctx.createLinearGradient(0, gY, 0, gY + 40);
  lp.addColorStop(0, 'rgba(255,190,110,0.18)'); lp.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = lp; ctx.fillRect(doorX - 120 * s, gY, 240 * s, 40);
  // the families, walking in one after another, eyes open and seeing nothing
  const u = Math.max(0.9, 1.7 * s), kinds = ['man', 'woman', 'child', 'elder', 'woman', 'child'];
  const path = W + 30 - doorX;                          // in from the right along the front of the nave, to the west door
  for (let k = 0; k < 11; k++) {
    const px = W + 20 - ((t * 0.45 + k * path / 11) % path);
    if (px < doorX) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0, (px - doorX) / 26));
    rcDrawPerson(px, gY + 5, -1, kinds[k % kinds.length], 'walk', t * 0.1 + k, RC_FAM_COLS[k % 3], u, { seed: k, entranced: true, t: t });
    ctx.restore();
  }
  // Sarai behind a low wall in the near corner, watching
  const wy = Math.round(gY + (H - gY) * 0.62), ww = W * 0.42;
  ctx.save(); ctx.translate(W * 0.2, wy); ctx.scale(1.4, 1.4);
  drawDunSarai(0, 0, 1, 'stand', 0, true, 0, 0);
  ctx.restore();
  ctx.fillStyle = '#26232e'; ctx.fillRect(-4, wy - 36, ww, H - wy + 36);
  ctx.fillStyle = '#3a3646'; ctx.fillRect(-8, wy - 40, ww + 8, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1;
  for (let y = wy - 28; y < H; y += 12) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ww - 4, y); ctx.stroke(); for (let x = ((y / 12) % 2) * 18; x < ww; x += 36) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 12); ctx.stroke(); } }
  // a lamp on the square
  const lx = W * 0.86;
  ctx.fillStyle = '#1a1a24'; ctx.fillRect(lx - 2, wy - 90, 4, 90 + H - wy);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const lg = ctx.createRadialGradient(lx, wy - 96, 2, lx, wy - 96, 70); lg.addColorStop(0, 'rgba(255,190,110,0.55)'); lg.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = lg; ctx.fillRect(lx - 70, wy - 166, 140, 140);
  ctx.restore();
  ctx.fillStyle = '#ffd27a'; ctx.fillRect(lx - 4, wy - 100, 8, 8);
  const step = dunStep() || {};
  if (D.title > 0) rcDrawTitle(D);
  if (state === 'DUNGEON' && step.say) drawCathDialogue(step, D);
  if (step.act === 'enter') { const k = Math.min(1, D.st / 34); ctx.fillStyle = 'rgba(0,0,0,' + k + ')'; ctx.fillRect(0, 0, W, H); }
  if (D.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.fade / 50 + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---- the floor: marble with a crimson runner; the raised choir steps and chapel daises in stone and gold ----
function rcDrawTerrain(cam, fY, vw) {
  const H = height;
  DUN_COLS.forEach(c => {
    const x0 = Math.max(c[0], cam - 20), x1 = Math.min(c[0] + c[1], cam + vw + 20);
    if (x1 <= x0) return;
    const top = fY - c[2];
    ctx.fillStyle = c[2] > 0 ? '#4c4036' : '#3a2c22'; ctx.fillRect(x0, top, x1 - x0, H - top);
    const tile = 44;
    for (let x = Math.floor(x0 / tile) * tile; x < x1; x += tile) {
      ctx.fillStyle = (Math.floor(x / tile) % 2) ? 'rgba(255,240,220,0.05)' : 'rgba(0,0,0,0.18)';
      ctx.fillRect(Math.max(x, x0), top + 26, Math.min(tile, x1 - Math.max(x, x0)), H - top - 26);
    }
    if (c[2] === 0) {                                   // the runner
      ctx.fillStyle = '#5a0c12'; ctx.fillRect(x0, top + 4, x1 - x0, 18);
      ctx.fillStyle = '#7a1620'; ctx.fillRect(x0, top + 7, x1 - x0, 12);
      ctx.fillStyle = '#b8862a'; ctx.fillRect(x0, top + 4, x1 - x0, 2); ctx.fillRect(x0, top + 20, x1 - x0, 2);
    } else {                                            // stone courses
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
      for (let y = top + 16; y < fY; y += 16) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(c[0], top, 4, H - top);
    }
    ctx.fillStyle = '#d9a93a'; ctx.fillRect(x0, top, x1 - x0, 3);
  });
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(cam - 20, fY + 26, vw + 40, height);
}

// a side chapel: a dark recess with an altar and candles where a family kneels
function rcDrawChapel(F, fY, t) {
  const x = F.x, w = 170, h = 180;
  ctx.fillStyle = '#120a10';
  gothicArchPath(ctx, x - w / 2, fY - h, w, h); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#7a5a20'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = '#d9a93a'; ctx.stroke();
  ctx.fillStyle = '#6e6252'; ctx.fillRect(x - 30, fY - 46, 60, 46);
  ctx.fillStyle = '#e8e0cc'; ctx.fillRect(x - 32, fY - 48, 64, 6);
  ctx.fillStyle = '#d9a93a'; ctx.fillRect(x - 2, fY - 78, 4, 30); ctx.fillRect(x - 10, fY - 70, 20, 4);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, fY - 60, 4, x, fY - 60, 110);
  g.addColorStop(0, 'rgba(255,190,110,' + (F.st === 'safe' ? 0.12 : 0.3) + ')'); g.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 110, fY - 170, 220, 220);
  ctx.restore();
  [-24, 24].forEach((dx, i) => { ctx.fillStyle = '#f3ead2'; ctx.fillRect(x + dx - 2, fY - 62, 4, 14); drawFlame(x + dx, fY - 62, 5, 11, F.i * 3 + i); });
}
// a side door, ajar with the night beyond when the family is near; a pale marker over it while they need it
function rcDrawSideDoor(D, F, fY, t) {
  const x = F.door, w = 58, h = 108;
  const near = (F.st === 'follow' || F.st === 'stay') && F.members.some(m => Math.abs(m.x - x) < 170);
  ctx.fillStyle = '#2a2018'; gothicArchPath(ctx, x - w / 2 - 6, fY - h - 6, w + 12, h + 6); ctx.fill();
  if (near || F.members.some(m => m.out > 0 && m.out < 1)) {
    ctx.fillStyle = '#1c2448'; gothicArchPath(ctx, x - w / 2, fY - h, w, h); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x, fY - h, x - 60, fY);
    g.addColorStop(0, 'rgba(150,170,240,0.35)'); g.addColorStop(1, 'rgba(150,170,240,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, fY - h * 0.8); ctx.lineTo(x + w / 2, fY - h * 0.8); ctx.lineTo(x + w / 2 - 20, fY); ctx.lineTo(x - w / 2 - 70, fY); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#4a3220'; ctx.fillRect(x + w / 2 - 12, fY - h + 10, 12, h - 10);    // the door swung open
  } else {
    ctx.fillStyle = '#4a3220'; gothicArchPath(ctx, x - w / 2, fY - h, w, h); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; for (let k = 1; k < 4; k++) ctx.fillRect(x - w / 2 + k * w / 4, fY - h + 8, 2, h - 8);
    ctx.fillStyle = '#2a2a30'; ctx.fillRect(x - w / 2, fY - h * 0.7, w, 4); ctx.fillRect(x - w / 2, fY - h * 0.3, w, 4);
    ctx.fillStyle = '#c9a64a'; ctx.fillRect(x + w / 2 - 12, fY - 56, 4, 6);
  }
  if (F.st === 'follow' || F.st === 'stay') {           // this is where they go
    const by = fY - h - 26 + Math.sin(t * 0.08) * 4;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(190,210,255,0.7)';
    ctx.beginPath(); ctx.moveTo(x - 10, by - 8); ctx.lineTo(x + 10, by - 8); ctx.lineTo(x, by + 4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}
function rcDrawNorthDoor(fY, t) {
  const x = DUN_EXIT + 40, w = 120, h = 190;
  ctx.fillStyle = '#2a2018'; gothicArchPath(ctx, x - w / 2 - 10, fY - h - 10, w + 20, h + 10); ctx.fill();
  ctx.fillStyle = '#1c2448'; gothicArchPath(ctx, x - w / 2, fY - h, w, h); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, fY - h, 0, fY);
  g.addColorStop(0, 'rgba(160,180,255,0.3)'); g.addColorStop(1, 'rgba(160,180,255,0.05)');
  ctx.fillStyle = g; gothicArchPath(ctx, x - w / 2, fY - h, w, h); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#4a3220'; ctx.fillRect(x - w / 2, fY - h * 0.75, 22, h * 0.75); ctx.fillRect(x + w / 2 - 22, fY - h * 0.75, 22, h * 0.75);
  ctx.strokeStyle = '#d9a93a'; ctx.lineWidth = 3; gothicArchPath(ctx, x - w / 2 - 10, fY - h - 10, w + 20, h + 10); ctx.stroke();
}
function rcDrawLectern(x, fY) {
  ctx.fillStyle = '#4a2e1c'; ctx.fillRect(x - 4, fY - 62, 8, 62); ctx.fillRect(x - 16, fY - 6, 32, 6);
  ctx.save(); ctx.translate(x, fY - 64); ctx.rotate(-0.35);
  ctx.fillStyle = '#5a381f'; ctx.fillRect(-20, -6, 40, 8);
  ctx.fillStyle = '#e8e0cc'; ctx.fillRect(-17, -10, 16, 5); ctx.fillRect(1, -10, 16, 5);
  ctx.fillStyle = '#8a1a22'; ctx.fillRect(-1, -11, 2, 12);
  ctx.restore();
}
function rcDrawAltar(x, fY, t) {
  ctx.fillStyle = '#8d8371'; ctx.fillRect(x - 48, fY - 28, 96, 28);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; for (let k = 1; k < 4; k++) ctx.fillRect(x - 48 + k * 24, fY - 24, 2, 24);
  ctx.fillStyle = '#e8e0cc'; ctx.fillRect(x - 50, fY - 32, 100, 7);
  ctx.fillStyle = '#8a1a22'; ctx.fillRect(x - 6, fY - 32, 12, 22);
  ctx.fillStyle = '#d9a93a'; ctx.fillRect(x - 6, fY - 13, 12, 3);
  [-40, 40].forEach((dx, i) => { ctx.fillStyle = '#d9a93a'; ctx.fillRect(x + dx - 3, fY - 36, 6, 4); ctx.fillStyle = '#f3ead2'; ctx.fillRect(x + dx - 2, fY - 52, 4, 16); drawFlame(x + dx, fY - 52, 5, 11, 40 + i); });
}

// the statues' blank eyes kindling pale blue near Clement
function rcStatueEyes(a, k, t) {
  const h = NAVE_ANGEL_H, hy = a.y - h * 0.31 - 1, ex = a.face * h * 0.012;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  [-1, 1].forEach(sd => {
    const x = a.x + ex + sd * h * 0.026;
    const g = ctx.createRadialGradient(x, hy, 0, x, hy, 6);
    g.addColorStop(0, 'rgba(170,220,255,' + 0.9 * k * (0.7 + Math.sin(t * 0.2 + sd) * 0.3) + ')'); g.addColorStop(1, 'rgba(120,190,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 6, hy - 6, 12, 12);
  });
  ctx.restore();
}

// ---- Clement: walking, preaching, praying behind his altar, shuddering; his shadow, his pulse ----
function rcDrawClemShadow(C, fY, t) {
  const bx = C.x + 34, by = fY - 4, sh = C.st === 'shudder' ? 1.6 : 1;
  ctx.save(); ctx.globalAlpha = C.st === 'pray' ? 0.12 : 0.2; ctx.fillStyle = '#05030a'; ctx.strokeStyle = '#05030a'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(bx, by - 58, 17, 58, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(bx, by - 122, 12, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 6; i++) {                        // too many arms, and they move on their own
    const sd = i % 2 ? 1 : -1, y0 = by - 100 + Math.floor(i / 2) * 14;
    const w = Math.sin(t * 0.05 * sh + i * 1.9) * 14 * sh, len = 44 + i * 6;
    ctx.lineWidth = 5 - i * 0.4;
    ctx.beginPath(); ctx.moveTo(bx + sd * 10, y0);
    ctx.quadraticCurveTo(bx + sd * len * 0.6, y0 - 20 + w, bx + sd * len, y0 - 34 + w * 1.6); ctx.stroke();
  }
  ctx.restore();
}
function rcDrawClem(D, fY, t) {
  const C = D.clem;
  let x = C.x, foot = fY;
  const casting = (C.st === 'cast' && C.cast > 0.2) || C.st === 'shudder' || (D.endView && C.cast > 0.3);
  if (C.st === 'walk') foot -= Math.abs(Math.sin((C.walkA || 0) * 2)) * 1.5;
  if (C.st === 'pray') foot += 4 + Math.sin(t * 0.05) * 1.5;   // on his knees on the altar step, bowing a little: head and shoulders stay in view
  if (C.st === 'shudder') x += (Math.random() - 0.5) * 3;
  // the range of what he senses, faint until it is about to pulse
  const cx = C.x, cy = fY - 40, warn = rcClemWarn(C);
  if (!D.endView && C.st !== 'pray' && C.st !== 'shudder' && C.st !== 'cast') {
    ctx.save();
    ctx.strokeStyle = 'hsla(' + ((t * 2) % 360) + ',70%,80%,' + (0.12 + warn * 0.45) + ')';
    ctx.lineWidth = 1.5 + warn * 2; ctx.setLineDash([6, 8]);
    ctx.beginPath(); ctx.arc(cx, cy, RC_PULSE_R, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  if (C.ring >= 0) {
    const k = C.ring / RC_PULSE_R;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, cy, Math.max(0, C.ring - 30), cx, cy, C.ring + 4);
    g.addColorStop(0, 'hsla(' + ((t * 6) % 360) + ',90%,75%,0)'); g.addColorStop(0.8, 'hsla(' + ((t * 6 + 60) % 360) + ',90%,78%,' + 0.35 * (1 - k * 0.6) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, C.ring + 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(x - 80, fY - 240, 160, 240); ctx.clip();   // kneeling, his knees sink behind the altar, not through the floor
  const prev = cathScene; cathScene = { clock: t };     // (drawClement() reads the clock for the glint in his eyes)
  drawClement(x, foot, 1, casting);
  cathScene = prev;
  ctx.restore();
  const p = 3.3, hy = foot - 18 * p;
  if (C.st === 'pray') {                                 // his eyes closed, candlelight gathered round him, and how long he will kneel
    ctx.fillStyle = '#e0b08c'; ctx.fillRect(x - 1.8 * p, hy - 0.3 * p, 3.2 * p, 0.9 * p);
    ctx.fillStyle = '#6a4632'; ctx.fillRect(x - 1.8 * p, hy + 0.1 * p, 1.1 * p, 1.2); ctx.fillRect(x + 0.3 * p, hy + 0.1 * p, 1.1 * p, 1.2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const sh = ctx.createLinearGradient(0, fY - 330, 0, fY);
    sh.addColorStop(0, 'rgba(255,214,120,0)'); sh.addColorStop(1, 'rgba(255,214,120,' + (0.26 + 0.05 * Math.sin(t * 0.06)) + ')');
    ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(x - 22, fY - 330); ctx.lineTo(x + 22, fY - 330); ctx.lineTo(x + 66, fY); ctx.lineTo(x - 66, fY); ctx.fill();
    ctx.restore();
    retGlow(x, hy, 60, '255,214,120', 0.14);
    rcDrawPraying(C, x, hy - 44, t);
  }
  if (warn > 0 || C.st === 'cast') {                     // something gathering behind his eyes
    const k = C.st === 'cast' ? C.cast : warn;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, hy, 2, x, hy, 30 + k * 30);
    g.addColorStop(0, 'hsla(' + ((t * 6) % 360) + ',90%,80%,' + 0.5 * k + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 60, hy - 60, 120, 120);
    ctx.restore();
  }
  if (C.st === 'shudder') {                              // something moving under his skin
    ctx.save(); ctx.strokeStyle = 'rgba(40,20,50,0.75)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      const a0 = t * 0.2 + i * 1.6;
      ctx.beginPath(); ctx.moveTo(x - 6 + i * 4, hy - 8);
      ctx.quadraticCurveTo(x - 6 + i * 4 + Math.sin(a0) * 6, hy - 2, x - 5 + i * 4 + Math.cos(a0) * 5, hy + 8); ctx.stroke();
    }
    ctx.restore();
  }
  if (C.st === 'weep') {                                 // he weeps the Angel's pale tears
    const k = C.weep || 0;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    [-1.3, 0.8].forEach(ex => {
      const tx = x + ex * p, ty = hy + 1;
      ctx.fillStyle = 'rgba(190,230,255,' + 0.85 * k + ')'; ctx.fillRect(tx, ty, 2, 4 + k * 22);
      const g = ctx.createRadialGradient(tx, ty, 0, tx, ty, 10); g.addColorStop(0, 'rgba(160,210,255,' + 0.8 * k + ')'); g.addColorStop(1, 'rgba(160,210,255,0)');
      ctx.fillStyle = g; ctx.fillRect(tx - 10, ty - 10, 20, 20);
    });
    ctx.restore();
  }
}
// PRAYING over a bar of the time he has left on his knees; it flashes red as he is about to rise
function rcDrawPraying(C, x, y, t) {
  const k = Math.max(0, 1 - C.t / RC_PRAY), soon = RC_PRAY - C.t < 120, col = soon ? (Math.floor(t / 8) % 2 ? '#ff6b5a' : '#ffd0c8') : '#ffe08a';
  ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 14px "Proxima Nova", sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#000';
  ctx.strokeText('PRAYING', x, y); ctx.fillStyle = col; ctx.fillText('PRAYING', x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x - 33, y + 5, 66, 7); ctx.fillStyle = col; ctx.fillRect(x - 32, y + 6, 64 * k, 5);
  ctx.restore();
}
// while Clement is off the screen: his face at its edge on the side he is, and what he is doing (screen px)
function rcDrawClemMark(D, t) {
  const C = D.clem, Z = dunZoom(), sx = (C.x - D.cam) * Z;
  if (!rcInClemZone(D) || D.caught || D.endView || (sx > 14 && sx < width - 14)) return;
  const right = sx > width / 2, S = 46, x = right ? width - S - 14 : 14, y = dunFloorY() - 200 * Z, pray = C.st === 'pray';
  const coming = (C.st === 'walk' || C.st === 'shudder') && (right ? C.dir < 0 : C.dir > 0);
  const col = pray ? '#ffe08a' : coming ? '#ff6b5a' : '#b9c2d0', img = clemPortraitImg.complete && clemPortraitImg.naturalWidth ? clemPortraitImg : clementPortrait();
  ctx.save();
  if (pray) retGlow(x + S / 2, y + S / 2, 48, '255,214,120', 0.4);
  ctx.drawImage(img, x, y, S, S);
  ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.strokeRect(x, y, S, S);
  const ax = right ? x + S + 4 + Math.sin(t * 0.12) * 2 : x - 4 - Math.sin(t * 0.12) * 2, d = right ? 7 : -7;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(ax, y + S / 2 - 8); ctx.lineTo(ax + d, y + S / 2); ctx.lineTo(ax, y + S / 2 + 8); ctx.fill();
  const tx = right ? width - 46 : 46;
  if (pray) rcDrawPraying(C, tx, y + S + 18, t);
  else {
    const txt = coming ? 'COMING' : C.st === 'preach' ? 'PREACHING' : 'GOING AWAY';
    ctx.textAlign = 'center'; ctx.font = 'bold 13px "Proxima Nova", sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#000';
    ctx.strokeText(txt, tx, y + S + 18); ctx.fillStyle = col; ctx.fillText(txt, tx, y + S + 18);
  }
  ctx.restore();
}
function rcDrawMotes(D, t) {
  if (!D.motes.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  D.motes.forEach(m => {
    if (m.cx === undefined) return;
    const a = Math.min(1, (m.life - m.t) / 20);
    const g = ctx.createRadialGradient(m.cx, m.cy, 0, m.cx, m.cy, 8);
    g.addColorStop(0, 'hsla(' + ((m.hue + t * 4) % 360) + ',95%,82%,' + 0.9 * a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(m.cx - 8, m.cy - 8, 16, 16);
  });
  ctx.restore();
}

// ---- Clement's acolytes: grey-violet hooded robes, a rope belt, a mace at the hip ----
function rcDrawAcolyte(g, t) {
  const p = DUN_P;
  ctx.save();
  ctx.translate(g.x, g.y);
  if (!g.alive && g.dying > 0) { const k = Math.min(1, g.dying / 22); ctx.rotate((g.killFace || g.face) * k * Math.PI / 2); }
  ctx.scale(g.face * p, p);
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const robe = '#3d3450', robeD = '#29223a', rope = '#c9b27a';
  R(-2, -1, 1.8, 1, '#1a1414'); R(0.4, -1, 1.8, 1, '#1a1414');
  R(-3, -14, 6, 13, robe); R(-3.6, -6, 7.2, 5.4, robe); R(1.2, -14, 1.2, 13, robeD); R(-2.4, -6, 0.8, 5, robeD);
  R(-3, -9, 6, 0.8, rope); R(-1.2, -8.4, 0.6, 3.4, rope);
  R(-1.4, -8.2, 0.6, 5, '#5a4428'); R(-1.8, -4, 1.4, 1.8, '#7b8590');     // the mace at his hip
  R(-2.8, -20.4, 5.6, 6.6, robeD); R(-2.2, -19.8, 4.6, 5.6, robe);
  R(0.4, -18.6, 2.4, 3.8, '#120e16'); R(1.3, -17.8, 1.4, 3.2, '#c79a78');
  R(1.9, -17.2, 0.7, 0.6, g.alarm ? '#ff4040' : '#111');
  R(0.6, -13, 1.4, 5, robe); R(0.9, -8.2, 1.3, 1.3, '#c79a78');
  ctx.restore();
}

// a red mark over each family member left in the open while she hides, and NOT HIDDEN over the group
function rcDrawExposed(F, t) {
  const ms = F.members.filter(m => m.exposed);
  if (!ms.length) return;
  const a = 0.7 + Math.sin(t * 0.25) * 0.3;
  ctx.save();
  ctx.globalAlpha = a; ctx.textAlign = 'center';
  ctx.fillStyle = '#ff3b3b'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
  ctx.font = 'bold 16px "Proxima Nova", sans-serif';
  let top = Infinity;
  ms.forEach(m => { const y = m.y - rcHeadH(m) - 14; top = Math.min(top, y); ctx.strokeText('!', m.x, y); ctx.fillText('!', m.x, y); });
  const cx = ms.reduce((s, m) => s + m.x, 0) / ms.length;
  ctx.font = 'bold 11px "Proxima Nova", sans-serif';
  ctx.strokeText('NOT HIDDEN', cx, top - 16); ctx.fillText('NOT HIDDEN', cx, top - 16);
  ctx.restore();
}
// ---- a family member: man, woman, child or elder; kneeling entranced, standing, walking, running, crouching or crying ----
function rcDrawMember(m, F, t) {
  ctx.save();
  if (m.out > 0) ctx.globalAlpha = Math.max(0, 1 - m.out);
  const entranced = F.st === 'held' && F.wake < 0.5;
  let pose = m.pose;
  if (F.st === 'held' || (F.wake > 0 && F.wake < 1)) pose = F.wake > 0.6 ? 'stand' : 'kneel';
  rcDrawPerson(m.x, m.y, m.face, m.kind, pose, m.anim, m.pal, DUN_P, { seed: m.seed, entranced: entranced, t: t, crying: pose === 'cry' });
  ctx.restore();
}
function rcDrawPerson(x, y, face, kind, pose, anim, pal, u, o) {
  o = o || {};
  const seed = o.seed || 0, child = kind === 'child', elder = kind === 'elder', woman = kind === 'woman';
  const sc = child ? 0.68 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * u * sc, u * sc);
  const ghost = o.ghost;
  const R = (a, b, w, h, c) => { ctx.fillStyle = ghost ? '#f6e6c8' : c; ctx.fillRect(a, b, w, h); };
  const skin = RC_SKINS[seed % 4], hair = elder ? '#cfcac2' : RC_HAIRS[(seed * 3 + 1) % 4];
  const cloth = child ? pal.c : (woman ? pal.b : pal.a), clothD = 'rgba(0,0,0,0.25)';
  const crouch = pose === 'crouch', kneel = pose === 'kneel';
  const dy = crouch ? 7 : (kneel ? 6 : 0);
  if (elder && !crouch && !kneel) ctx.rotate(0.12);       // a stoop
  // legs (or a skirt)
  const sw = pose === 'walk' ? Math.sin(anim) * 1.4 : (pose === 'run' ? Math.sin(anim) * 2.2 : 0);
  if (kneel) { R(-3.4, -2, 4.4, 2, woman ? cloth : '#4a3a2a'); R(-0.6, -5, 2.4, 3, woman ? cloth : '#4a3a2a'); }
  else if (crouch) { R(-2.5, -1, 2, 1, '#2a1d14'); R(1, -1, 2, 1, '#2a1d14'); R(-2.6, -5, 5, 4, woman ? cloth : '#4a3a2a'); }
  else if (woman) { R(-3 - Math.abs(sw) * 0.3, -7, 6 + Math.abs(sw) * 0.6, 7, cloth); R(-3, -2, 6, 1, clothD); R(-1.4 + sw, -0.8, 1.6, 0.8, '#2a1d14'); }
  else { R(-1.8 + sw, -7, 1.8, 6, '#4a3a2a'); R(0.2 - sw, -7, 1.8, 6, '#3e3022'); R(-2 + sw, -1, 2.2, 1, '#2a1d14'); R(0 - sw, -1, 2.2, 1, '#2a1d14'); }
  // body
  R(-2.5, -13 + dy, 5, 6.4, cloth);
  R(1.2, -13 + dy, 1.3, 6.4, clothD);
  if (woman) R(-0.8, -11 + dy, 2.8, 5.4, '#d8cfb8');      // an apron
  R(-2.5, -8 + dy, 5, 0.7, '#3a2a18');
  // arms
  if (kneel) { R(0.8, -12.4 + dy, 1.4, 2.6, cloth); R(1.8, -12.8 + dy, 1.3, 1.3, skin); }   // hands clasped in prayer
  else if (pose === 'cry') { R(0.8, -14.8 + dy, 1.3, 3.4, cloth); R(1.4, -16 + dy, 1.4, 1.4, skin); }
  else if (crouch) { R(0.6, -12 + dy, 1.2, 3, cloth); R(0.8, -9.2 + dy, 1.3, 1.2, skin); }
  else { R(0.2 + sw * 0.3, -12.6 + dy, 1.2, 4.4, cloth); R(0.4 + sw, -8.4 + dy, 1.2, 1.2, skin); }
  if (elder && !kneel && !crouch) R(3, -9, 0.6, 9, '#5a4428');   // a cane
  // head (bowed when kneeling)
  const hb = kneel ? 0.8 : 0;
  R(-1.2, -18 + dy + hb, 3.6, 4, skin);
  if (woman) { R(-2, -18.8 + dy + hb, 4.6, 2, pal.c); R(-2.4, -17.2 + dy + hb, 1.6, 4, pal.c); }
  else if (child) { R(-1.6, -18.8 + dy + hb, 4, 1.6, hair); R(-1.8, -17.6 + dy + hb, 1.2, 2, hair); }
  else { R(-1.6, -18.8 + dy + hb, 3.8, 1.4, hair); R(-1.8, -17.6 + dy + hb, 1.2, 2.2, hair); if (seed % 2 || elder) R(0.4, -15.2 + dy + hb, 2.2, 1.4, hair); }
  const eye = o.entranced ? 'hsl(' + (((o.t || 0) * 6 + seed * 40) % 360) + ',90%,85%)' : '#111';
  R(1.6, -16.6 + dy + hb, 0.6, 0.6, eye);
  if (o.crying) { R(2.1, -15.6 + dy, 0.4, 1.2 + Math.sin((o.t || 0) * 0.3) * 0.5, '#bfe2ff'); }
  ctx.restore();
}

// ---- the cathedral's furniture (drawn in front of her) ----
function rcDrawCover(c, fY) {
  const x = c.x, y = c.y, R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, b, w, h); };
  if (c.kind === 'pew') {
    const x0 = x - 65;
    R(x0, y - 40, 130, 26, '#4a2e1c'); R(x0 - 2, y - 42, 134, 4, '#6b4428');
    for (let i = 0; i < 5; i++) R(x0 + 6 + i * 25, y - 36, 19, 18, '#3e2616');
    R(x0, y - 16, 130, 5, '#5a381f'); R(x0, y - 11, 130, 11, '#3a2414');
    [x0 - 4, x0 + 126].forEach(px => {
      R(px, y - 46, 8, 46, '#5a381f'); R(px + 6, y - 46, 2, 46, '#3a2414');
      ctx.fillStyle = '#6b4428'; ctx.beginPath(); ctx.arc(px + 4, y - 49, 5, 0, Math.PI * 2); ctx.fill();
    });
  } else if (c.kind === 'tomb') {
    R(x - 48, y - 40, 96, 40, '#7a7062'); R(x - 48, y - 40, 96, 3, '#968a74');
    for (let i = 0; i < 3; i++) { R(x - 40 + i * 28, y - 32, 22, 24, '#6a6052'); R(x - 38 + i * 28, y - 30, 18, 20, '#827767'); }
    R(x - 50, y - 46, 100, 7, '#8d8371');
    R(x - 36, y - 53, 66, 7, '#b0a794'); R(x + 30, y - 52, 6, 6, '#a89f8d');   // the stone effigy lying on it, hands raised
    ctx.fillStyle = '#b0a794'; ctx.beginPath(); ctx.arc(x - 38, y - 52, 5, 0, Math.PI * 2); ctx.fill();
    R(x - 6, y - 58, 4, 6, '#b0a794');
  } else if (c.kind === 'confess') {
    R(x - 37, y - 100, 74, 100, '#3e2616'); R(x - 37, y - 100, 74, 5, '#6b4428');
    ctx.fillStyle = '#5a381f'; ctx.beginPath(); ctx.moveTo(x - 40, y - 100); ctx.lineTo(x, y - 118); ctx.lineTo(x + 40, y - 100); ctx.closePath(); ctx.fill();
    R(x - 2, y - 126, 4, 12, '#d9a93a'); R(x - 6, y - 122, 12, 3, '#d9a93a');
    R(x - 31, y - 88, 26, 82, '#6a1420'); R(x + 5, y - 88, 26, 82, '#6a1420');
    for (let i = 0; i < 4; i++) { R(x - 29 + i * 6, y - 88, 1.5, 82, 'rgba(0,0,0,0.25)'); R(x + 7 + i * 6, y - 88, 1.5, 82, 'rgba(0,0,0,0.25)'); }
    R(x - 3, y - 92, 6, 90, '#4a2e1c');
  } else if (c.kind === 'pillar') {
    const top = y - 700;
    const g = ctx.createLinearGradient(x - 17, 0, x + 17, 0);
    g.addColorStop(0, '#3e322a'); g.addColorStop(0.35, '#8c7a66'); g.addColorStop(0.6, '#a8957e'); g.addColorStop(1, '#2e241e');
    ctx.fillStyle = g; ctx.fillRect(x - 17, top, 34, y - top);
    R(x - 17 + 11, top, 2, y - top, 'rgba(0,0,0,0.2)'); R(x - 17 + 22, top, 2, y - top, 'rgba(0,0,0,0.2)');
    R(x - 23, y - 18, 46, 18, '#5a4a3c'); R(x - 23, y - 18, 46, 3, '#d9a93a');
    R(x - 21, y - 170, 42, 6, '#d9a93a');
  } else if (c.kind === 'font') {
    R(x - 16, y - 6, 32, 6, '#7a7062'); R(x - 8, y - 32, 16, 26, '#8d8371'); R(x - 22, y - 46, 44, 16, '#a89f8d');
    R(x - 22, y - 46, 44, 3, '#c4bba8'); R(x - 18, y - 44, 36, 3, '#3a4a6a'); R(x - 8, y - 44, 6, 1, '#cfe2ff');
  }
}

// the voice in the glass: a cracked porcelain mask, weeping, with something moving behind it
let rcWeepPortraitCanvas = null;
function rcWeepPortrait() {
  if (rcWeepPortraitCanvas) return rcWeepPortraitCanvas;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#0a0812'; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(120,150,120,0.6)'; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(32, 34); g.quadraticCurveTo(10 + i * 9, 10 + (i % 2) * 40, i * 13, i % 2 ? 64 : 0); g.stroke(); }
  g.fillStyle = '#e8e4da'; g.beginPath(); g.ellipse(32, 33, 15, 20, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#c9c2b2'; g.beginPath(); g.ellipse(36, 36, 9, 15, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#9fd0ff'; g.fillRect(24, 28, 5, 3); g.fillRect(35, 28, 5, 3);
  g.fillStyle = 'rgba(190,230,255,0.85)'; g.fillRect(25, 31, 2, 14); g.fillRect(37, 31, 2, 16);
  g.strokeStyle = '#3a3640'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(40, 16); g.lineTo(36, 24); g.lineTo(39, 30); g.lineTo(34, 40); g.stroke();
  g.fillStyle = '#5a5060'; g.fillRect(29, 45, 6, 1);
  rcWeepPortraitCanvas = c;
  return c;
}
SPEAKERS.WEEP = { name: 'THE ANGEL THAT WEEPS', border: '#8fb8e8', frame: '#cfe4ff', label: '#3d6a9a', portrait: rcWeepPortrait };   // the vigil's ending (rescue.js)
