// render-return.js — the return to the castle (return.js): the puppet castle and Phaeton's turning tower.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

SPEAKERS.KNIGHT = { name: 'A GOLD KNIGHT', border: '#d4a017', frame: '#f4c430', label: '#8a6a08', portrait: () => reuPortrait('KNIGHT') };

function drawReturnScene() {
  const R = ret, W = width, H = height, S = state === 'RETURN' ? R.scene : null, s = S ? retStep() : null;
  if (S && S.kind === 'court') {          // the throne room, before the puppet castle
    drawRetCourt(S, s);
    if (s.say) drawCathDialogue(s, S);
    if (S.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + S.fade + ')'; ctx.fillRect(0, 0, W, H); }
    if (s.act === 'cut' || s.act === 'arrive') { ctx.fillStyle = 'rgba(0,0,0,' + (s.act === 'arrive' ? 1 : Math.min(1, S.t / 50)) + ')'; ctx.fillRect(0, 0, W, H); }
    return;
  }
  if (s && s.act === 'story') {           // Phaeton tearing a tower apart (WIZ_STORY, wizard.js)
    drawStoryPicture(WIZ_STORY.img, WIZ_STORY.cap, S.t, s.frames);
    return;
  }
  ctx.save();
  if (R.shake > 0.5) ctx.translate((Math.random() - 0.5) * R.shake, (Math.random() - 0.5) * R.shake);
  if (R.phase === 'glass') drawGlassWorld(R, S, s); else if (R.phase === 'clem') drawClemChase(R, S, s); else if (R.phase === 'epi') drawEpilogue(R, S, s); else if (R.phase === 'angel') drawAngelFight(R, S, s); else if (R.phase === 'ascent') drawAscent(R, S, s); else if (R.phase === 'wizard') drawWizard(R, S, s); else if (R.phase === 'tower') drawTower(R, S, s); else drawStrings(R, S, s);
  ctx.restore();
  if (S) {
    if (s.act === 'suck') gwDrawSuck(R.asc, S.t / s.frames, S.clock);          // into the glass world, and its heart container (stained.js)
    if (S.kind === 'out' && s.act === 'heart') drawHeartContainer(S.t, 'They broke out of the Angel\'s glass. Cyndraxx is stronger.');
    if (s.say) drawCathDialogue(s, S);
    if (s.act === 'lift') renderMountedKhaleesiHUD();     // Sarai's calls while he lifts the floor (epilogue.js)
    if (s.act === 'enter') { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, Math.max(0, (S.t - 40) / 45)) + ')'; ctx.fillRect(0, 0, W, H); }
    if (S.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + S.fade + ')'; ctx.fillRect(0, 0, W, H); }
    if (s.act === 'ascent') { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, S.t / 60) + ')'; ctx.fillRect(0, 0, W, H); }
    if (s.act === 'card' || s.act === 'finish') {
      const k = s.act === 'finish' ? 1 : Math.min(1, S.t / 60);
      ctx.save(); ctx.fillStyle = 'rgba(4,8,10,' + 0.92 * k + ')'; ctx.fillRect(0, 0, W, H);
      const C = (S.steps.find(q => q.act === 'card') || {}).card || ['THE ANGEL THAT WEEPS', 'One thread left to cut.'];   // the ending card (wizard.js has its own)
      ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.fillStyle = C === WIZ_DEATH_CARD ? '#ffb0a0' : '#cfe4ff'; fitFont(C[0], 32, W - 40); ctx.fillText(C[0], W / 2, H * 0.44);
      ctx.fillStyle = '#e8eef0'; fitFont(C[1], 16, W - 40); ctx.fillText(C[1], W / 2, H * 0.44 + 32);
      ctx.restore();
    }
    return;
  }
  if (R.title > 0) {
    const T = R.phase === 'glass' ? GW_TITLE : R.phase === 'clem' ? CC_TITLE : R.phase === 'epi' ? R.titleText || ['', ''] : R.phase === 'angel' ? ANG_TITLES[R.ang.part] : R.phase === 'ascent' ? R.asc.titleCard || ASC_LIFTS[R.asc.lift].title : R.phase === 'wizard' ? WIZ_TITLES[R.wiz.part] : R.phase === 'tower' ? TOW_TITLE : STR_TITLE, a = Math.min(1, R.title / 40, (220 - R.title) / 30);
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center';
    ctx.fillStyle = R.phase === 'epi' ? '#fff2b8' : R.phase !== 'strings' && R.phase !== 'ascent' ? '#b8ffd8' : '#e6f2ff'; fitFont(T[0], 30, W - 30);
    ctx.shadowColor = R.phase === 'epi' ? 'rgba(255,170,80,0.9)' : R.phase !== 'strings' && R.phase !== 'ascent' ? 'rgba(90,255,170,0.9)' : 'rgba(150,200,255,0.9)'; ctx.shadowBlur = 14;
    ctx.fillText(T[0], W / 2, H * 0.3); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff'; fitFont(T[1], 16, W - 30); ctx.fillText(T[1], W / 2, H * 0.3 + 28);
    ctx.restore();
  }
  if (R.cpFlash > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, R.cpFlash / 30); ctx.textAlign = 'center'; ctx.fillStyle = '#ffe08a';
    ctx.font = 'bold 18px "Proxima Nova", sans-serif'; ctx.fillText('CHECKPOINT', W / 2, H * 0.24); ctx.restore();
  }
  if (state === 'PLAYING' || state === 'GAMEOVER') renderMountedKhaleesiHUD();
  if (R.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + R.fade / 30 + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---- the throne room: Phaeton sees the threads for the first time (return.js, scene kind 'court') ----
// the hall is still cracked from Threnody's change, and part of the vault has fallen in; the threads come down
// through that hole onto the knights, lift them onto their toes and walk them out like dolls
const RET_COURT_KN = [0.09, 0.25, 0.41];
function retCourtKnight(S, i, fy, t) {
  const kx = width * RET_COURT_KN[i] - S.march * (width * 0.5 + 90), lift = S.lift;
  const bob = S.march > 0 && S.march < 1 ? Math.abs(Math.sin(t * 0.2 + i * 1.7)) * 7 : 0;
  return { x: kx + (lift ? Math.sin(t * 0.09 + i * 2) * 2 * lift : 0), y: fy + 4 - lift * 10 - bob - (lift ? Math.sin(t * 0.13 + i) * 2 * lift : 0), tilt: lift * Math.sin(t * 0.05 + i * 1.3) * 0.07 };
}
function drawRetCourt(S, s) {
  const W = width, H = height, G = throneGeom(), t = S.clock, fy = G.floorY, kSc = 2.6, th = S.th;
  ctx.save();
  ctx.drawImage(reuThroneLayer(), 0, 0);
  // the hole in the vault: night sky, the clouds lit pale from above
  const hx0 = W * 0.02, hx1 = W * 0.5, hy = H * 0.1;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(hx0, 0);
  for (let k = 0; k <= 10; k++) { const x = hx0 + (hx1 - hx0) * k / 10; ctx.lineTo(x, hy * (0.45 + 0.55 * Math.sin(k / 10 * Math.PI)) + (hash2(k, 31) - 0.5) * 14); }
  ctx.lineTo(hx1, 0); ctx.closePath(); ctx.clip();
  const sky = ctx.createLinearGradient(0, 0, 0, hy * 1.4); sky.addColorStop(0, '#0a1124'); sky.addColorStop(1, '#22345a');
  ctx.fillStyle = sky; ctx.fillRect(hx0, 0, hx1 - hx0, hy * 1.5);
  for (let k = 0; k < 14; k++) { ctx.fillStyle = 'rgba(230,240,255,' + (0.4 + 0.5 * hash2(k, 7)) + ')'; ctx.fillRect(hx0 + hash2(k, 3) * (hx1 - hx0), hash2(k, 5) * hy, 1.5, 1.5); }
  retGlow((hx0 + hx1) / 2, 0, hy * 2.2, '200,220,255', 0.12 + 0.3 * th);
  ctx.restore();
  ctx.strokeStyle = '#120e18'; ctx.lineWidth = 3;
  ctx.beginPath(); for (let k = 0; k <= 10; k++) { const x = hx0 + (hx1 - hx0) * k / 10, y = hy * (0.45 + 0.55 * Math.sin(k / 10 * Math.PI)) + (hash2(k, 31) - 0.5) * 14; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  // the cracks Threnody left in the walls, and fallen stones
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2;
  for (let k = 0; k < 7; k++) {
    let x = W * (0.1 + hash2(k, 13) * 0.85), y = hy * 0.6;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 6; j++) { x += (hash2(k, j + 40) - 0.5) * 36; y += 18 + hash2(j, k + 40) * 22; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  for (let k = 0; k < 9; k++) {
    const x = W * (0.04 + hash2(k, 21) * 0.62), s0 = 5 + hash2(k, 22) * 10;
    ctx.save(); ctx.translate(x, fy + 6 + hash2(k, 23) * 30); ctx.rotate(hash2(k, 24) * 3);
    ctx.fillStyle = '#3a3040'; ctx.fillRect(-s0 / 2, -s0 / 2, s0, s0); ctx.fillStyle = '#4e4458'; ctx.fillRect(-s0 / 2, -s0 / 2, s0, 2); ctx.restore();
  }
  // the cold light of the threads over the hall
  if (th > 0) { ctx.fillStyle = 'rgba(120,150,210,' + 0.1 * th + ')'; ctx.fillRect(0, 0, W, H); }

  // the king, and the one thread that comes down for him as Phaeton leaves
  const seatY = drawThroneSeat(G), cx = G.tx + G.tw * 0.5, crownY = seatY - 6 - 28 * 2.4;
  drawCreon(cx, seatY - 6, 2.4, S.fear || !!s.afraid, t);
  if (S.kth > 0) {
    strLine(cx + 6, 0, cx + 2, crownY * S.kth, 1, t, false);
    if (S.kth >= 1) retGlow(cx + 2, crownY, 16, '220,235,255', 0.6 + 0.3 * Math.sin(t * 0.2));
  }

  // the knights: at attention, then still, then strung up and walked out of the hall
  for (let i = 0; i < RET_COURT_KN.length; i++) {
    const k = retCourtKnight(S, i, fy, t);
    if (k.x < -80) continue;
    ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.tilt); ctx.translate(-k.x, -k.y);
    drawThroneKnight(k.x, k.y, kSc, {});
    ctx.restore();
    if (S.still > 0 && th <= 0) retGlow(k.x, k.y - 40 * kSc, 30, '200,220,255', 0.2 * S.still);   // they look up
    if (th > 0) {
      const topX = Math.max(hx0 + 10, Math.min(hx1 - 10, k.x + (W * 0.12 - k.x) * 0.2)), headY = k.y - 42 * kSc;
      const endY = hy * 0.5 + (headY - hy * 0.5) * th;
      strLine(topX, hy * 0.5, topX + (k.x - topX) * th, endY, 1, t + i * 30, false);
      if (th < 1) retGlow(topX + (k.x - topX) * th, endY, 10, '230,240,255', 0.8);
    }
  }

  // Phaeton: facing the throne; he turns to the knights when the threads come; his ward; then he leaves
  const phX = G.phX - S.gone * (G.phX + 90) + S.shock * 8, phY = fy + 4;
  const face = s.act === 'hall' || (S.i < 8 && th <= 0) ? 1 : -1;
  if (phX > -60) {
    drawPhaeton(phX, phY, 3.0, s.act === 'ward' ? Math.max(0.2, S.ward) : (s.act === 'threads' ? 0.15 : 0), t, face);
    if (S.ward > 0) {                    // a ward of green runes round him alone
      const a = S.ward, wy = phY - 52;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(125,255,176,' + (0.35 + 0.15 * Math.sin(t * 0.1)) * a + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(phX, wy, 36, 66, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(phX, phY, 40, 9, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.font = 'bold 12px serif'; ctx.fillStyle = 'rgba(180,255,210,' + 0.9 * a + ')';
      for (let k = 0; k < 8; k++) { const q = t * 0.03 + k / 8 * Math.PI * 2; ctx.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹ'[k], phX + Math.cos(q) * 36 - 4, wy + Math.sin(q) * 66 + 4); }
      ctx.restore();
    }
  }
  ctx.restore();
}

function retGlow(x, y, r, col, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function retDrawHeart(x, y, t) {
  const p = 1 + Math.sin(t * 0.1) * 0.08;
  retGlow(x, y, 34, '255,80,120', 0.5);
  heartPath(x, y, 24 * p); ctx.fillStyle = '#ff2052'; ctx.fill();
  ctx.lineWidth = 1.6; ctx.strokeStyle = '#a40021'; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 7, y - 5, 3, 3);
}

// ==========================================
// THE PUPPET CASTLE
// ==========================================
function drawStrings(R, S, s) {
  const W = width, gY = retFloorY();
  drawNightSky(); drawMoon(); drawGiantClouds(); drawParallaxCastleBackground();
  // a cold pale light over everything, and the far threads going up into the clouds
  ctx.fillStyle = 'rgba(120,150,200,0.13)'; ctx.fillRect(0, 0, W, gY);
  const calm = S && S.kind === 'totower';
  if (!calm) {
    for (let i = 0; i < 16; i++) {
      const x = ((i * 67 + hash2(i, 4) * 40 - R.scroll * 0.35) % (W + 80) + W + 80) % (W + 80) - 40, b = gY - 40 - hash2(i, 6) * gY * 0.3;
      ctx.strokeStyle = 'rgba(215,232,255,' + (0.10 + 0.07 * Math.sin(R.t * 0.03 + i)) + ')'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 16, 0); ctx.quadraticCurveTo(x + 4 + Math.sin(R.t * 0.02 + i) * 4, b * 0.5, x, b); ctx.stroke();
    }
  }
  // the arrival: a hand in the clouds, far off; the way to the tower: Phaeton's tower comes in
  if (S && S.kind === 'arrive') {
    const i = S.steps.findIndex(q => q.act === 'hands');
    const k = S.i < i ? 0 : S.i === i ? Math.min(1, S.t / 90) : 1;
    if (k > 0) { ctx.save(); ctx.globalAlpha = 0.6 * k; ctx.translate(W * 0.62, -60 + 240 * k); ctx.scale(0.8, 0.8); strDrawHand(0, 0, 0, R.t, 62, null); ctx.restore(); }
  }
  if (calm) {
    const i = S.steps.findIndex(q => q.act === 'see');
    const k = S.i < i ? 0 : S.i === i ? Math.min(1, S.t / 120) : 1;
    if (k > 0) retFarTower(W * (1.25 - 0.5 * k * (2 - k)), gY, R.t);
  }
  R.walls.forEach(w => strDrawWall(w, w.wx - R.scroll, gY));
  drawGround();

  R.people.forEach(p => p.th.forEach(th => strDrawThread(p, th, R.t)));
  if (R.hand) { strDrawHand(strHandX(), R.hand.y, R.hand.glow || 0, R.t, Math.min(62, W * 0.14), R.hand); }
  R.people.forEach(p => strDrawPerson(p, R.t));

  R.hooks.forEach(h => {
    const cut = h.cut, a = cut ? Math.max(0, 1 - (h.gone || 0) / 40) : 1;
    strLine(h.x + 10, -10, h.x, cut ? Math.min(h.cut, h.len) : h.len, a, R.t + h.x);
    if (!cut || h.gone < 40) {
      const hy = h.len + (cut ? h.gone * h.gone * 0.15 : 0);
      ctx.strokeStyle = 'rgba(235,243,255,' + a + ')'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(h.x, hy - 8); ctx.lineTo(h.x, hy); ctx.arc(h.x - 7, hy, 7, 0, Math.PI * 0.95); ctx.stroke();
      retGlow(h.x - 5, hy, 20, '170,205,255', 0.45 * a);
    }
    if (!cut && h.t < 60 && h.x > W - 14) { ctx.fillStyle = 'rgba(215,232,255,0.8)'; ctx.beginPath(); ctx.moveTo(W - 18, 10); ctx.lineTo(W - 4, 10); ctx.lineTo(W - 11, 22); ctx.fill(); }
  });
  R.shots.forEach(a => strDrawArrow(a.x, a.y, Math.atan2(a.vy, a.vx), '#cfd8e2', '#e74c3c'));
  R.golds.forEach(a => { retGlow(a.x, a.y, 18, '255,210,90', 0.6); strDrawArrow(a.x, a.y, a.a || 0, '#ffe9a0', '#f4c430'); });
  R.hearts.forEach(h => retDrawHeart(h.x, h.y, h.t));
  drawDragon(dragon.x, dragon.y);
  drawParticles();
  if (!S && R.hand && !R.hand.out) {                    // how many fingers still hold
    const n = R.people.filter(p => p.finger !== undefined && p.st === 'strung').length;
    ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 14px "Proxima Nova", sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.fillStyle = '#e6f2ff';
    ctx.strokeText('THREADS LEFT ' + n, W / 2, gY - 12); ctx.fillText('THREADS LEFT ' + n, W / 2, gY - 12); ctx.restore();
  }
}

function strDrawArrow(x, y, a, shaft, fl) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = shaft; ctx.fillRect(-12, -1, 22, 2); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(8, -4); ctx.lineTo(8, 4); ctx.fill();
  ctx.fillStyle = fl; ctx.fillRect(-13, -3, 5, 2); ctx.fillRect(-13, 1, 5, 2); ctx.restore();
}
// a glowing thread: a dark edge so it reads on any sky, a pale core and a bead of light sliding down it
function strLine(x0, y0, x1, y1, a, t, hot) {
  const mx = (x0 + x1) / 2 + Math.sin(t * 0.07) * 3, my = (y0 + y1) / 2;
  const L = (w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); };
  L(7, 'rgba(150,190,255,' + 0.20 * a + ')'); L(4, 'rgba(20,28,50,' + 0.45 * a + ')');
  L(2, hot ? 'rgba(255,190,110,' + a + ')' : 'rgba(238,246,255,' + 0.95 * a + ')');
  const k = (t * 0.012) % 1, u = 1 - k;
  ctx.fillStyle = 'rgba(255,255,255,' + a + ')';
  ctx.beginPath(); ctx.arc(u * u * x0 + 2 * u * k * mx + k * k * x1, u * u * y0 + 2 * u * k * my + k * k * y1, 2.4, 0, Math.PI * 2); ctx.fill();
}
function strDrawThread(p, th, t) {
  if (th.cut >= 1 || p.x < -90 || p.x > width + 90) return;
  const hy = p.y - STR_HEAD[p.kind], a = strThreadTop(p, th);
  if (!th.cut) { strLine(a.x, a.y, p.x + th.dx, hy, 1, t + p.t, th.hp < STR_THREAD_HP); return; }
  // burning away up and down from the cut
  const up = a.y + (th.cy - a.y) * (1 - th.cut), x = strThreadX(p, th, up);
  strLine(a.x, a.y, x, up, 1 - th.cut * 0.5, t, true);
  drawFlame(x, up + 6, 10, 18, p.t, 1 - th.cut);
}

function strDrawWall(w, x, gY) {
  if (x > width + 20 || x + w.w < -20) return;
  drawMasonry(x, w.top, w.w, gY - w.top, stonePalette, w);
  ctx.fillStyle = '#1a252f'; ctx.fillRect(x - 5, w.top - 2, w.w + 10, 8);
  ctx.fillStyle = '#3e5871'; ctx.fillRect(x - 5, w.top - 2, w.w + 10, 2);
  // a torn banner with a weeping eye, where the king's arms used to hang
  const bx = x + w.w / 2, by = w.top + 22, sw = Math.sin(ret.t * 0.04 + w.seed) * 2;
  if (gY - w.top > 100) {
    ctx.fillStyle = '#c9d4e6'; ctx.beginPath(); ctx.moveTo(bx - 15, by); ctx.lineTo(bx + 15, by); ctx.lineTo(bx + 15 + sw, by + 52); ctx.lineTo(bx + 6 + sw, by + 44); ctx.lineTo(bx + sw, by + 58); ctx.lineTo(bx - 7 + sw, by + 46); ctx.lineTo(bx - 15 + sw, by + 54); ctx.fill();
    ctx.strokeStyle = '#4a5f8c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(bx, by + 20, 9, 5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#4a5f8c'; ctx.beginPath(); ctx.arc(bx, by + 20, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(bx - 1, by + 26, 2, 9);
    ctx.fillStyle = '#10161c'; ctx.fillRect(bx - 18, by - 3, 36, 3);
  }
}
// merlons in front of the people's feet would hide them, so the parapet is only a low lip
function strDrawPerson(p, t) {
  if (p.x < -60 || p.x > width + 60) return;
  ctx.save(); ctx.translate(p.x, p.y);
  const strung = p.st === 'strung';
  const jerk = strung ? Math.round(Math.sin(p.t * 0.21) * 1.4) : 0;
  const hang = strung && p.y < retFloorY() - 4 && p.kind !== 'archer';
  // swinging puppets tilt about the end of their thread
  if (p.lean) { ctx.translate(0, -STR_HEAD[p.kind]); ctx.rotate(-p.lean); ctx.translate(0, STR_HEAD[p.kind]); }
  if (p.st === 'burned') ctx.globalAlpha = 0.9;
  const free = p.st === 'free', hop = free && p.t < 90 ? -Math.abs(Math.sin(p.t * 0.16)) * 7 : 0;
  ctx.translate(0, hop + (strung ? jerk * 0.6 : 0));
  if (p.kind === 'archer') {
    ctx.save(); ctx.scale(1.7, 1.7); ctx.translate(0, -11);
    if (free) ctx.scale(-1, 1);                          // turned round, on his side now
    drawArcherDetail(p.st === 'burned' ? 'alert' : strung && p.shoot < 45 ? 'draw' : free ? 'ready' : 'alert', p.t, true);
    ctx.restore();
  } else {
    ctx.save(); ctx.scale(1.5, 1.5);
    if (p.kind === 'gold') { ctx.translate(-11, -26); drawGoldKnightFigure({ mode: 'WALK', state: 'X', relX: 0, heat: 0 }, !hang); }
    else { ctx.translate(-11, 0); drawSmallKnight({ obsRef: { x: 0, bottomY: 0 }, relX: 0, heat: 0, direction: free ? 1 : -1, aim: free ? -1.2 : Math.PI + 0.3 + Math.sin(p.t * 0.08) * 0.3, thrustT: 0, deflectT: 0, state: 'X' }); }
    ctx.restore();
  }
  const h = STR_HEAD[p.kind];
  if (strung) {
    // the thread's knot at the crown of the head, pale blank eyes
    retGlow(0, -h, 14, '170,205,255', 0.55);
    ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.arc(p.th.length > 1 ? p.th[0].dx : 0, -h, 2.6, 0, Math.PI * 2); ctx.fill();
    if (p.th.length > 1) { ctx.beginPath(); ctx.arc(p.th[1].dx, -h, 2.6, 0, Math.PI * 2); ctx.fill(); }
    if (p.kind === 'archer') { ctx.fillStyle = '#eaf4ff'; ctx.fillRect(-6, -28, 4, 3); }
  } else if (free && p.t < 120) {
    ctx.globalAlpha = Math.min(1, (120 - p.t) / 30); ctx.fillStyle = '#ffe08a'; ctx.textAlign = 'center'; ctx.font = 'bold 16px "Proxima Nova", sans-serif';
    ctx.fillText('!', 0, -h - 8);
  }
  if (p.st === 'burned') { drawFlame(0, 0, 34, 54, p.t, 0.9); }
  ctx.restore();
}

// the Angel's hand reaching down: cracked porcelain, gold in the cracks, a weeping eye in the palm
function strDrawHand(x, y, glow, t, sp, H) {
  ctx.save(); ctx.translate(x, y);
  retGlow(0, 10, 150, glow > 0 ? '255,130,140' : '150,190,255', 0.28 + glow * 0.5);
  const pal = ['#8e9bb8', '#e9edf6', '#ffffff'];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // the wrist, and robes of cloud above it
  ctx.fillStyle = pal[0]; ctx.beginPath(); ctx.moveTo(-34, -20); ctx.quadraticCurveTo(-26, -90, -42, -200); ctx.lineTo(42, -200); ctx.quadraticCurveTo(26, -90, 34, -20); ctx.fill();
  ctx.fillStyle = pal[1]; ctx.beginPath(); ctx.moveTo(-30, -20); ctx.quadraticCurveTo(-22, -90, -36, -200); ctx.lineTo(28, -200); ctx.quadraticCurveTo(16, -90, 24, -20); ctx.fill();
  // fingers: three joints each, spread and curling down
  for (let i = 0; i < 5; i++) {
    const fx = (i - 2) * sp, fy = 92 - Math.abs(i - 2.2) * 11 + (H ? Math.sin(t * 0.045 + i * 1.7) * 9 : Math.sin(t * 0.03 + i) * 5);
    const bx = (i - 2) * 19, by = 14 - Math.abs(i - 2) * 5, kx = bx + (fx - bx) * 0.62, ky = by + (fy - by) * 0.30;
    const seg = (w0, w1, c, o) => { ctx.strokeStyle = c; ctx.lineWidth = w0; ctx.beginPath(); ctx.moveTo(bx + o, by); ctx.quadraticCurveTo(bx + (kx - bx) * 0.5 + o, by + (ky - by) * 0.2, kx + o, ky); ctx.stroke(); ctx.lineWidth = w1; ctx.beginPath(); ctx.moveTo(kx + o, ky); ctx.quadraticCurveTo(fx + o, ky + (fy - ky) * 0.3, fx + o, fy); ctx.stroke(); };
    seg(22, 16, pal[0], 0); seg(17, 11, pal[1], -1); seg(5, 3, pal[2], -5);
    ctx.fillStyle = pal[0]; ctx.beginPath(); ctx.arc(kx, ky, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8b45a'; ctx.beginPath(); ctx.arc(kx, ky, 2, 0, Math.PI * 2); ctx.fill();
    retGlow(fx, fy, 14, '190,215,255', 0.7);
  }
  ctx.fillStyle = pal[0]; ctx.beginPath(); ctx.ellipse(0, 0, 52, 36, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pal[1]; ctx.beginPath(); ctx.ellipse(-3, -3, 47, 31, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d8b45a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-44, -8); ctx.lineTo(-30, -14); ctx.lineTo(-24, -26); ctx.moveTo(-30, -14); ctx.lineTo(-22, -6); ctx.moveTo(40, 8); ctx.lineTo(28, 12); ctx.lineTo(24, 24); ctx.stroke();
  const bl = t % 190 < 8 ? 0.15 : 1;
  ctx.fillStyle = '#2a3350'; ctx.beginPath(); ctx.ellipse(0, 2, 19, 10 * bl + 1, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = glow > 0.1 ? '#ff8a9a' : '#a8d0ff'; ctx.beginPath(); ctx.arc(-2, 2, 8 * bl, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0c1020'; ctx.beginPath(); ctx.arc(-3, 2, 3.4 * bl, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,220,255,0.9)';
  for (let i = 0; i < 3; i++) { const d = (t * 1.3 + i * 40) % 120; ctx.globalAlpha = 1 - d / 120; ctx.beginPath(); ctx.ellipse((i - 1) * 9, 14 + d, 2, 4, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

// the wizard's tower from a distance, its rings turning
function retFarTower(x, gY, t) {
  const h = gY * 1.15, w = 62;
  retGlow(x, gY * 0.35, 230, '90,255,170', 0.22);
  const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#0c1418'); g.addColorStop(0.45, '#4a5c62'); g.addColorStop(1, '#0a1013');
  ctx.fillStyle = g; ctx.fillRect(x - w, gY - h, w * 2, h);
  for (let i = 0; i < 12; i++) {
    const y = gY - 40 - i * 62;
    for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + t * 0.01 * (i % 2 ? 1 : -1) + i; if (Math.cos(a) > 0) { ctx.fillStyle = 'rgba(125,255,176,' + 0.8 * Math.cos(a) + ')'; ctx.fillRect(x + Math.sin(a) * w - 4 * Math.cos(a), y - 34, 8 * Math.cos(a), 16); } }
    for (let j = 0; j < 3; j++) {
      const a0 = j * Math.PI * 2 / 3 + t * 0.012 * (i % 2 ? 1 : -1) + i;
      ctx.fillStyle = '#26343a';
      for (let q = 0; q < 8; q++) { const a = a0 + q * 0.17; if (Math.cos(a) > 0) ctx.fillRect(x + Math.sin(a) * w * 1.25 - 8, y, 16, 12); }
    }
  }
}

// ==========================================
// PHAETON'S TOWER
// ==========================================
function drawTower(T, S, s) {
  const W = width, H = height, cx = towCx(), R = towR(), RR = towRingR(), t = T.t;
  // the sky wheels by on both sides
  ctx.fillStyle = '#05090d'; ctx.fillRect(0, 0, W, H);
  drawNightSky();
  ctx.fillStyle = 'rgba(6,26,24,0.5)'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) {
    const y = ((i * 131 + T.cam * 0.5) % (H + 120)) - 60, x = (i * 97 + t * 0.2) % (W + 200) - 100;
    ctx.fillStyle = 'rgba(160,220,200,0.10)'; ctx.beginPath(); ctx.ellipse(x, y, 90, 13, 0, 0, Math.PI * 2); ctx.fill();
  }
  const yTop = Math.max(-10, towY(towTopAlt()));

  // the body: a round wall, the joints crowding together toward its edges as it turns
  ctx.save();
  ctx.beginPath(); ctx.rect(cx - R, yTop, R * 2, H - yTop); ctx.clip();
  const g = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
  g.addColorStop(0, '#0d1619'); g.addColorStop(0.16, '#2a3a3f'); g.addColorStop(0.42, '#56686c'); g.addColorStop(0.62, '#43545a'); g.addColorStop(0.88, '#1b272c'); g.addColorStop(1, '#080d10');
  ctx.fillStyle = g; ctx.fillRect(cx - R, yTop, R * 2, H - yTop);
  const CH = 30, N = 22, c0 = Math.floor((T.cam + retFloorY() - H) / CH) - 1, c1 = Math.floor((T.cam + retFloorY() - yTop) / CH) + 1;
  for (let c = c0; c <= c1; c++) {                                       // odd stones, darker or mossy
    const y = towY(c * CH) - CH;
    for (let j = 0; j < N; j++) {
      const v = hash2(c, j + 40); if (v > 0.24) continue;
      const a = (j + (c & 1) * 0.5) * Math.PI * 2 / N + T.rot, b = a + Math.PI * 2 / N;
      if (Math.cos((a + b) / 2) < 0.1) continue;
      ctx.fillStyle = v < 0.08 ? 'rgba(60,140,90,0.28)' : v < 0.16 ? 'rgba(0,0,0,0.20)' : 'rgba(210,235,230,0.10)';
      ctx.fillRect(cx + R * Math.sin(a), y, R * (Math.sin(b) - Math.sin(a)), CH);
    }
  }
  ctx.strokeStyle = 'rgba(5,10,12,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let c = c0; c <= c1; c++) {
    const y = Math.round(towY(c * CH)) + 0.5;
    ctx.moveTo(cx - R, y); ctx.lineTo(cx + R, y);
    for (let j = 0; j < N; j++) { const a = (j + (c & 1) * 0.5) * Math.PI * 2 / N + T.rot; if (Math.cos(a) > 0) { const x = cx + R * Math.sin(a); ctx.moveTo(x, y - CH); ctx.lineTo(x, y); } }
  }
  ctx.stroke();
  // windows lit with witchfire
  T.rings.forEach((r, i) => {
    const y = towY(towRingAlt(i) - TOW_GAP * 0.5); if (y < -60 || y > H + 60) return;
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * 2 / 5 + i * 0.8 + T.rot, c = Math.cos(a); if (c < 0.08) continue;
      const x = cx + R * Math.sin(a), w = 12 * c, f = 0.55 + 0.2 * Math.sin(t * 0.08 + j * 2 + i);
      ctx.fillStyle = '#0a1012'; ctx.beginPath(); ctx.moveTo(x - w - 3 * c, y + 26); ctx.lineTo(x - w - 3 * c, y - 10); ctx.quadraticCurveTo(x, y - 34, x + w + 3 * c, y - 10); ctx.lineTo(x + w + 3 * c, y + 26); ctx.fill();
      ctx.fillStyle = 'rgba(70,190,120,' + f * 0.7 + ')'; ctx.beginPath(); ctx.moveTo(x - w, y + 23); ctx.lineTo(x - w, y - 9); ctx.quadraticCurveTo(x, y - 29, x + w, y - 9); ctx.lineTo(x + w, y + 23); ctx.fill();
      ctx.fillStyle = '#0a1012'; ctx.fillRect(x - 1, y - 24, 2, 47); ctx.fillRect(x - w, y + 2, w * 2, 2);
    }
  });
  ctx.restore();

  T.rings.forEach(r => { if (r.rune && r.rune.dead < 30) { towDrawRune(T, r, 0); towDrawRune(T, r, 1); } });
  T.rings.forEach(r => towDrawRing(T, r, cx, RR, W, H));

  T.hearts.forEach(h => { const y = towY(h.alt); if (y > -40 && y < H + 40) retDrawHeart(h.x * W + Math.sin(h.t * 0.02) * W * 0.16, y, h.t); });
  T.orbs.forEach(o => towDrawOrb(T, o, H));

  if (S) towDrawTop(T, S, s, yTop, cx, R, W);

  drawDragon(dragon.x, dragon.y);
  towDrawTide(T, W, H);
  drawParticles();
}

function towDrawRune(T, r, i) {
  const q = towRunePos(r, i); if (q.c < 0.06 || q.y < -60 || q.y > height + 60) return;
  const dead = r.rune.dead, a = dead ? Math.max(0, 1 - dead / 30) : 1, p = 1 + Math.sin(T.t * 0.12) * 0.07 + (r.rune.t > 0 ? 0.2 : 0) + dead * 0.04;
  retGlow(q.x, q.y, 58, '90,255,170', (0.5 + 0.15 * Math.sin(T.t * 0.1)) * a * q.c);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(q.x, q.y); ctx.scale(q.c * p, p);
  ctx.fillStyle = '#0a1a14'; ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = r.rune.t > 0 ? '#ffffff' : '#7dffb0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.stroke();
  ctx.rotate(T.t * 0.015);
  ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 8; k++) { const b = k * Math.PI / 4; ctx.moveTo(Math.cos(b) * 19, Math.sin(b) * 19); ctx.lineTo(Math.cos(b) * 23, Math.sin(b) * 23); } ctx.stroke();
  ctx.rotate(-T.t * 0.015);
  // a keyhole: this is what opens the ring
  ctx.fillStyle = r.rune.t > 0 ? '#ffffff' : '#7dffb0'; ctx.beginPath(); ctx.arc(0, -5, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(-7, 13); ctx.lineTo(7, 13); ctx.lineTo(3, -3); ctx.fill();
  ctx.restore();
}

// a ring of wall: solid stretches between its gaps, seen from the front half of the turn
function towDrawRing(T, r, cx, RR, W, H) {
  const y = towY(towRingAlt(r.i) + TOW_TH); if (y > H + 40 || y < -70) return;
  const step = Math.PI * 2 / r.d.n, gw = r.d.gw;
  const X = a => cx + RR * Math.sin(a);
  for (let j = -1; j <= r.d.n + 1; j++) {
    const base = r.a % (Math.PI * 2);
    for (let turn = -1; turn <= 1; turn++) {
      const c = base + j * step + turn * Math.PI * 2;
      if (j < 0 || j >= r.d.n) continue;
      const a0 = Math.max(-Math.PI / 2, c + gw / 2), a1 = Math.min(Math.PI / 2, c + step - gw / 2);
      if (a1 > a0) {
        const x0 = X(a0), x1 = X(a1);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0, y + TOW_TH, x1 - x0, 12);      // its shadow on the wall
        if (r.d.spike) {
          for (let a = Math.ceil(a0 / 0.07) * 0.07; a < a1 - 0.02; a += 0.07) {
            const sx = X(a), sw = 8 * Math.cos(a) + 1;
            ctx.fillStyle = '#11181b'; ctx.beginPath(); ctx.moveTo(sx - sw, y + TOW_TH - 1); ctx.lineTo(sx, y + TOW_TH + 18); ctx.lineTo(sx + sw, y + TOW_TH - 1); ctx.fill();
            ctx.fillStyle = '#c7d3d6'; ctx.beginPath(); ctx.moveTo(sx - sw * 0.5, y + TOW_TH); ctx.lineTo(sx, y + TOW_TH + 15); ctx.lineTo(sx, y + TOW_TH); ctx.fill();
          }
        }
        const g = ctx.createLinearGradient(0, y, 0, y + TOW_TH);
        g.addColorStop(0, '#b9c6c8'); g.addColorStop(0.18, '#7f9094'); g.addColorStop(1, '#2b383d');
        ctx.fillStyle = '#0a0f12'; ctx.fillRect(x0 - 1, y - 2, x1 - x0 + 2, TOW_TH + 4);
        ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, TOW_TH);
        ctx.fillStyle = 'rgba(8,14,16,0.6)';
        for (let a = Math.ceil((a0 - r.a) / 0.16) * 0.16 + r.a; a < a1; a += 0.16) ctx.fillRect(X(a), y + 5, 1.6, TOW_TH - 5);
        ctx.fillRect(x0, y + 5, x1 - x0, 1.5);
        // the gap's edges: a lantern on each end, so the way through is easy to see coming
        [[a0, c + gw / 2], [a1, c + step - gw / 2]].forEach(([a, e]) => {
          if (Math.abs(a - e) > 0.001) return;
          const ex = X(a), w = 7 * Math.cos(a) + 1;
          ctx.fillStyle = '#0a0f12'; ctx.fillRect(ex - w - 1, y - 6, w * 2 + 2, TOW_TH + 12);
          ctx.fillStyle = '#8ea1a5'; ctx.fillRect(ex - w, y - 5, w * 2, TOW_TH + 10);
          ctx.fillStyle = '#ffcf6a'; ctx.fillRect(ex - w * 0.5, y + 6, w, TOW_TH - 12);
          retGlow(ex, y + TOW_TH / 2, 26, '255,190,90', 0.5);
        });
      }
      // a sealed gap: a sheet of witchfire across it until the rune breaks
      if (r.d.seal && r.open < 1) {
        const g0 = Math.max(-Math.PI / 2, c - gw / 2), g1 = Math.min(Math.PI / 2, c + gw / 2);
        if (g1 > g0) {
          const x0 = X(g0), w = X(g1) - x0, a = 1 - r.open;
          ctx.fillStyle = 'rgba(60,220,130,' + (0.45 + 0.12 * Math.sin(T.t * 0.15)) * a + ')'; ctx.fillRect(x0, y + 2, w, TOW_TH - 4);
          ctx.strokeStyle = 'rgba(200,255,225,' + 0.9 * a + ')'; ctx.lineWidth = 2; ctx.beginPath();
          for (let k = 0; k <= 14; k++) { const px = x0 + w * k / 14, py = y + TOW_TH / 2 + Math.sin(k * 1.7 + T.t * 0.3) * 7; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
          ctx.stroke();
        }
      }
    }
  }
}

function towDrawOrb(T, o, H) {
  if (o.warn > 0) {
    const f = 0.10 + 0.14 * (1 - o.warn / 62);
    ctx.fillStyle = 'rgba(125,255,176,' + f + ')'; ctx.fillRect(o.x - o.r, 0, o.r * 2, H);
    if (Math.floor(o.warn / 6) % 2) {
      const y = 70, d = 18;
      ctx.fillStyle = '#d8ffe8'; ctx.strokeStyle = '#0a2018'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(o.x - 13, y); ctx.lineTo(o.x + 13, y); ctx.lineTo(o.x, y + d); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    return;
  }
  retGlow(o.x, o.y, 46, '90,255,170', 0.7);
  ctx.save(); ctx.translate(o.x, o.y);
  drawFlame(0, 12, 26, 62, o.x, 0.9, FLAME_PAL_GREEN); ctx.restore();
  ctx.fillStyle = '#eafff2'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 0.6, 0, Math.PI * 2); ctx.fill();
}

// the witchfire climbing after him
function towDrawTide(T, W, H) {
  const y = towY(T.tide);
  if (y > H + 70) return;
  const g = ctx.createLinearGradient(0, y - 40, 0, y + 160);
  g.addColorStop(0, 'rgba(90,255,170,0)'); g.addColorStop(0.2, 'rgba(70,230,140,0.55)'); g.addColorStop(1, 'rgba(8,60,40,0.96)');
  ctx.fillStyle = g; ctx.fillRect(0, y - 40, W, H - y + 40);
  for (let i = 0; i < 9; i++) drawFlame(W * (i + 0.5) / 9 + Math.sin(T.t * 0.05 + i) * 8, y + 16, 62, 52 + 22 * Math.sin(T.t * 0.11 + i * 1.9), i * 2.3, 0.75, FLAME_PAL_GREEN);
}

// the crown of the tower, where Phaeton stands
function towDrawTop(T, S, s, yTop, cx, R, W) {
  const i = S.steps.findIndex(q => q.act === 'strike');
  const k = S.i < i ? 0 : S.i === i ? Math.max(0, (S.t - 50) / 100) : 1, lift = k * k * 46;
  const px = W * 0.70, y = yTop;
  for (let m = -5; m <= 5; m++) {                        // the battlement: at the strike its stones come loose and float
    const f = (hash2(m + 9, 3) * 60 + 14) * k, x = cx + m * R / 5.2, ro = k * (hash2(m + 9, 5) - 0.5) * 0.9;
    ctx.save(); ctx.translate(x, y - 10 - f); ctx.rotate(ro);
    ctx.fillStyle = '#0a0f12'; ctx.fillRect(-13, -16, 26, 28); ctx.fillStyle = '#7f9094'; ctx.fillRect(-11, -14, 22, 24); ctx.fillStyle = '#b9c6c8'; ctx.fillRect(-11, -14, 22, 4);
    ctx.restore();
  }
  ctx.save(); ctx.translate(0, -lift);
  ctx.fillStyle = '#0a0f12'; ctx.fillRect(px - 62, y - 34, 124, 30); ctx.fillStyle = '#56686c'; ctx.fillRect(px - 60, y - 32, 120, 26); ctx.fillStyle = '#b9c6c8'; ctx.fillRect(px - 60, y - 32, 120, 4);
  retGlow(px, y - 80, 120, '90,255,170', 0.25 + 0.4 * k);
  drawPhaeton(px, y - 34, 2.1, s.act === 'strike' ? Math.min(1, S.t / 50) : k, T.t, -1);
  if (k > 0 && k < 1) { ctx.strokeStyle = 'rgba(190,255,220,' + (1 - k) + ')'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(px, y - 60, k * W, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
