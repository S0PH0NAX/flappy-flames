// render-reunion.js — drawing for reunion.js: the empty castle heights at dusk (bare towers, the landing tower,
// Sarai's tall tower with its balcony, the keep behind them), her leap onto his back, the embrace picture, the
// throne room (King Creon on his huge throne, Phaeton, the gold knights, Threnody's change), the colossus
// bursting out of the keep, and the painted dialogue portraits of Phaeton, Creon and Threnody (SPEAKERS).
// Classic script: shares global scope with the other src/js/*.js files.

SPEAKERS.PHAE = { name: 'PHAETON THE WIZARD', border: '#3fbf86', frame: '#7dffb0', label: '#1f6a4a', portrait: () => reuPortrait('PHAE') };
SPEAKERS.CREON = { name: 'KING CREON', border: '#b5651d', frame: '#f1c40f', label: '#8a3a12', portrait: () => reuPortrait('CREON') };
SPEAKERS.THREN = { name: 'THRENODY, GOLD KNIGHT', border: '#d4a017', frame: '#f4c430', label: '#8a6a08', portrait: () => reuPortrait('THREN') };

// ---- painted portraits (128 px), made once ----
// Phaeton, King Creon and Threnody are crops of the storybook picture (willing_sacrifice.jpg); KNIGHT is the gold helm any other
// gold knight speaks from.
const phaePortraitImg = new Image(); phaePortraitImg.src = 'assets/images/phaeton1.jpg';
const creonPortraitImg = new Image(); creonPortraitImg.src = 'assets/images/creon1.jpg';
const threnPortraitImg = new Image(); threnPortraitImg.src = 'assets/images/threnody1.jpg';
const reuPortraits = {};
function reuPortrait(who) {
  const img = who === 'PHAE' ? phaePortraitImg : who === 'THREN' ? threnPortraitImg : who === 'CREON' ? creonPortraitImg : null;
  if (img && img.complete && img.naturalWidth) return img;
  if (reuPortraits[who]) return reuPortraits[who];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (who === 'PHAE') {
    // only while phaeton1.jpg loads: a pale elven face, white hair, a pointed ear
    R(0, 0, 128, 128, '#1a2030'); R(20, 96, 88, 32, '#252c5e'); R(34, 24, 60, 84, '#c3c6d6'); R(46, 36, 38, 50, '#eddcd6');
    R(28, 44, 18, 8, '#eddcd6'); R(40, 20, 48, 18, '#f1f2f8'); R(54, 56, 8, 5, '#2a1622'); R(72, 56, 8, 5, '#2a1622'); R(60, 74, 18, 3, '#7a2c3c');
  } else if (who === 'CREON') {
    // a heavy king: tall crown, ermine collar, grey beard, frightened eyes
    R(0, 0, 128, 128, '#3a1010'); R(0, 0, 128, 40, '#4a1414');
    R(20, 92, 88, 36, '#a01e2a'); R(14, 90, 100, 14, '#f2f0ea');
    for (let i = 0; i < 8; i++) R(20 + i * 12, 94, 3, 5, '#151515');
    R(34, 40, 60, 54, '#e3b18a'); R(30, 54, 6, 16, '#d49c74'); R(92, 54, 6, 16, '#d49c74');
    R(34, 40, 10, 54, '#cf9a72');
    R(44, 56, 12, 9, '#ffffff'); R(72, 56, 12, 9, '#ffffff');
    R(48, 58, 5, 5, '#222'); R(76, 58, 5, 5, '#222');
    R(42, 50, 16, 3, '#8a8a8a'); R(70, 50, 16, 3, '#8a8a8a');   // brows raised in fear
    R(60, 64, 9, 12, '#d08a68'); R(58, 74, 13, 3, '#b8705a');
    R(38, 78, 52, 22, '#b9b9b9'); R(46, 96, 36, 10, '#a8a8a8'); R(56, 84, 16, 5, '#5a2020');
    R(30, 22, 68, 20, '#e8b33a'); R(30, 38, 68, 4, '#b5651d');
    [32, 50, 66, 84].forEach(x => R(x, 10, 10, 14, '#e8b33a'));
    R(60, 26, 8, 8, '#d41f3a'); R(40, 28, 6, 6, '#2e86de'); R(82, 28, 6, 6, '#27ae60');
  } else {
    // a gold helm with a visor slit and a white plume
    const bg = g.createLinearGradient(0, 0, 0, 128); bg.addColorStop(0, '#2a2110'); bg.addColorStop(1, '#120d04');
    g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
    R(46, 4, 30, 22, '#f2f2f2'); R(34, 12, 18, 12, '#e0e0e0');
    R(28, 22, 72, 74, '#2a1c05'); R(32, 26, 64, 66, '#f4c430'); R(32, 26, 16, 66, '#a87a10'); R(76, 30, 8, 30, '#fff1a8');
    R(42, 54, 50, 7, '#120c02'); R(62, 61, 8, 16, '#120c02');
    for (let i = 0; i < 5; i++) R(48 + i * 9, 70, 3, 3, '#120c02');
    R(20, 96, 88, 32, '#2a1c05'); R(24, 98, 80, 30, '#f4c430'); R(24, 98, 20, 30, '#a87a10');
    R(52, 104, 24, 4, '#a87a10'); R(62, 100, 4, 20, '#a87a10');
  }
  reuPortraits[who] = c;
  return c;
}

// ---- the castle heights ----
function reuDrawBareTower(T) {
  const r = reuTowerRect(T);
  if (r.x > width + 80 || r.x + r.w < -80) return;
  drawMasonry(r.x, r.y, r.w, r.h, stonePalette, T);
  ctx.fillStyle = stonePalette.light; ctx.fillRect(r.x, r.y, 3, r.h);
  ctx.fillStyle = stonePalette.dark; ctx.fillRect(r.x + r.w - 3, r.y, 3, r.h);
  // a corbelled walkway and merlons: nobody on them
  drawMasonry(r.x - 6, r.y - 4, r.w + 12, 12, stonePalette, T);
  const mw = 12, n = Math.max(3, Math.floor((r.w + 12) / (mw * 2)));
  const step = (r.w + 12) / n;
  for (let i = 0; i < n; i++) { ctx.fillStyle = stonePalette.main; ctx.fillRect(r.x - 6 + i * step + 2, r.y - 16, mw, 12); ctx.fillStyle = stonePalette.light; ctx.fillRect(r.x - 6 + i * step + 2, r.y - 16, mw, 2); }
  // dark windows, one faintly lit
  for (let wy = r.y + 40; wy < r.y + r.h - 40; wy += 90) {
    const lit = hash2(T.seed, wy) < 0.25;
    ctx.fillStyle = lit ? '#e8a64a' : '#0b0f15';
    ctx.fillRect(r.x + r.w / 2 - 7, wy, 14, 22);
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, wy, 7, Math.PI, 0); ctx.fill();
  }
  if (T.banner) {
    const bx = r.x + r.w / 2 - 12, by = r.y + 14;
    ctx.fillStyle = '#8e1b1b'; ctx.fillRect(bx, by, 24, 52);
    ctx.beginPath(); ctx.moveTo(bx, by + 52); ctx.lineTo(bx + 12, by + 62); ctx.lineTo(bx + 24, by + 52); ctx.fill();
    ctx.fillStyle = '#e8b33a'; ctx.fillRect(bx + 6, by + 18, 12, 4); [7, 11, 15].forEach(x => ctx.fillRect(bx + x, by + 12, 2, 6));
  }
}

const reuLandOwner = { brickSeed: 311, brickStyle: 2 };
const reuSaraiOwner = { brickSeed: 523, brickStyle: 3 };
const reuKeepOwner = { brickSeed: 77, brickStyle: 0 };

// the keep behind the two towers, dim with distance; S.keepCrack / burst break it open
function reuDrawKeep(g, S) {
  const gY = reuFloorY();
  const kx = g.x + 40, kw = g.sx + g.sw + 70 - kx, ky = Math.max(40, gY * 0.2);
  ctx.save();
  drawMasonry(kx, ky, kw, gY - ky, stonePalette, reuKeepOwner);
  ctx.fillStyle = 'rgba(20,14,30,0.55)'; ctx.fillRect(kx, ky, kw, gY - ky);    // haze of distance
  // battlements and two corner turrets
  for (let x = kx; x < kx + kw - 8; x += 22) { ctx.fillStyle = '#24303c'; ctx.fillRect(x, ky - 12, 12, 12); }
  [kx - 14, kx + kw - 22].forEach(tx => { ctx.fillStyle = '#26323e'; ctx.fillRect(tx, ky - 50, 36, gY - ky + 50); ctx.fillStyle = '#3a2a4a';
    ctx.beginPath(); ctx.moveTo(tx - 4, ky - 50); ctx.lineTo(tx + 18, ky - 96); ctx.lineTo(tx + 40, ky - 50); ctx.fill(); });
  // tall lit windows of the throne room
  const burst = S && S.burst > 0.3 ? 1 : 0;
  for (let i = 0; i < 4; i++) {
    const wx = kx + kw * (0.18 + i * 0.2), wy = ky + (gY - ky) * 0.35;
    ctx.fillStyle = burst ? '#b8ffd8' : '#f3b75a';
    ctx.fillRect(wx - 6, wy, 12, 40); ctx.beginPath(); ctx.arc(wx, wy, 6, Math.PI, 0); ctx.fill();
  }
  // a green glow building inside while the spell is cast
  if (S && S.throneGlow) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(125,255,176,' + 0.2 * S.throneGlow + ')'; ctx.fillRect(kx, ky, kw, gY - ky);
  }
  ctx.restore();
  return { kx: kx, kw: kw, ky: ky };
}

function reuDrawLandTower(g) {
  const gY = reuFloorY();
  drawMasonry(g.x, g.y, g.w, gY - g.y, stonePalette, reuLandOwner);
  ctx.fillStyle = stonePalette.light; ctx.fillRect(g.x, g.y, 3, gY - g.y);
  ctx.fillStyle = stonePalette.dark; ctx.fillRect(g.x + g.w - 3, g.y, 3, gY - g.y);
  // a flat roof with a low parapet at each end, and a worn gold rose let into the stone
  drawMasonry(g.x - 6, g.y - 4, g.w + 12, 12, stonePalette, reuLandOwner);
  ctx.fillStyle = stonePalette.main; ctx.fillRect(g.x - 6, g.y - 14, 14, 10); ctx.fillRect(g.x + g.w - 8, g.y - 14, 14, 10);
  ctx.fillStyle = 'rgba(232,179,58,0.55)'; ctx.fillRect(g.x + g.w * 0.25, g.y - 4, g.w * 0.5, 3);
  for (let wy = g.y + 46; wy < gY - 40; wy += 96) { ctx.fillStyle = '#0b0f15'; ctx.fillRect(g.x + g.w / 2 - 8, wy, 16, 24); ctx.beginPath(); ctx.arc(g.x + g.w / 2, wy, 8, Math.PI, 0); ctx.fill(); }
}

function reuDrawSaraiTower(g, S) {
  const gY = reuFloorY();
  drawMasonry(g.sx, g.sy, g.sw, gY - g.sy, stonePalette, reuSaraiOwner);
  ctx.fillStyle = stonePalette.light; ctx.fillRect(g.sx, g.sy, 3, gY - g.sy);
  ctx.fillStyle = stonePalette.dark; ctx.fillRect(g.sx + g.sw - 3, g.sy, 3, gY - g.sy);
  // conical slate roof with a green and gold pennant: her colors
  ctx.fillStyle = '#2b2f4a';
  ctx.beginPath(); ctx.moveTo(g.sx - 10, g.sy + 2); ctx.lineTo(g.sx + g.sw / 2, g.sy - g.sw * 1.05); ctx.lineTo(g.sx + g.sw + 10, g.sy + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3c4266';
  ctx.beginPath(); ctx.moveTo(g.sx + g.sw / 2, g.sy - g.sw * 1.05); ctx.lineTo(g.sx + g.sw + 10, g.sy + 2); ctx.lineTo(g.sx + g.sw / 2 + 6, g.sy + 2); ctx.closePath(); ctx.fill();
  const tipX = g.sx + g.sw / 2, tipY = g.sy - g.sw * 1.05;
  ctx.fillStyle = '#5a3a1e'; ctx.fillRect(tipX - 1, tipY - 26, 2, 26);
  const wave = Math.sin(Date.now() / 260) * 3;
  ctx.fillStyle = '#2f7a4f'; ctx.beginPath(); ctx.moveTo(tipX + 1, tipY - 26); ctx.lineTo(tipX + 24, tipY - 21 + wave); ctx.lineTo(tipX + 1, tipY - 15); ctx.fill();
  ctx.fillStyle = '#e8b33a'; ctx.fillRect(tipX + 1, tipY - 22, 14, 2);
  // a high window, lit
  ctx.fillStyle = '#f3c26a'; ctx.fillRect(g.sx + g.sw / 2 - 6, g.sy + 22, 12, 18); ctx.beginPath(); ctx.arc(g.sx + g.sw / 2, g.sy + 22, 6, Math.PI, 0); ctx.fill();
  // the door onto her balcony on the left face, and the balcony ledge
  const d = S ? S.door : 0;
  const dx = g.sx - 2, dy = g.balY - 34;
  ctx.fillStyle = '#0b0f15'; ctx.fillRect(dx, dy, 6, 34);
  if (d > 0) {
    const gl = ctx.createRadialGradient(dx, dy + 18, 2, dx, dy + 18, 50);
    gl.addColorStop(0, 'rgba(255,214,140,' + 0.7 * d + ')'); gl.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = gl; ctx.fillRect(dx - 50, dy - 32, 100, 100);
    ctx.fillStyle = 'rgba(255,214,140,' + d + ')'; ctx.fillRect(dx, dy, 6, 34);
  }
  ctx.fillStyle = '#3e5871'; ctx.fillRect(g.balX, g.balY, g.sx - g.balX + 2, 6);
  ctx.fillStyle = '#1a252f'; ctx.fillRect(g.balX, g.balY + 6, g.sx - g.balX + 2, 4);
  ctx.beginPath(); ctx.moveTo(g.balX + 4, g.balY + 10); ctx.lineTo(g.sx, g.balY + 10); ctx.lineTo(g.sx, g.balY + 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(g.balX, g.balY - 12, 3, 12);                                    // the parapet she leaps from
  ctx.fillRect(g.balX, g.balY - 12, g.sx - g.balX, 3);
}

const REU_SARAI_SC = 1.6;
// where Sarai stands, runs and flies: returns { x, y, sc, rot } or null when she is on his back
function reuSaraiPose(S, g) {
  if (!S || S.onBack) return null;
  const stand = { x: g.balX + 14, y: g.balY - 10 * REU_SARAI_SC };
  if (S.door < 1) return { x: g.sx + 4 - S.door * (g.sx + 4 - stand.x), y: stand.y, sc: REU_SARAI_SC, rot: 0, a: S.door };
  if (S.leap <= 0) return { x: stand.x, y: stand.y, sc: REU_SARAI_SC, rot: 0, a: 1 };
  // she steps onto the parapet, then leaps in an arc down onto his back
  const seat = { x: dragon.x - 6.5, y: dragon.y - 16.6 };
  const u = S.leap;
  if (u < 0.2) { const k = u / 0.2; return { x: stand.x - 8 * k, y: stand.y - 10 * k, sc: REU_SARAI_SC, rot: 0, a: 1 }; }
  const k = (u - 0.2) / 0.8, e = k;
  const x0 = stand.x - 8, y0 = stand.y - 10;
  const x = x0 + (seat.x - x0) * e;
  const y = y0 + (seat.y - y0) * e - Math.sin(Math.PI * e) * 46;
  return { x: x, y: y, sc: REU_SARAI_SC + (0.85 - REU_SARAI_SC) * e, rot: -0.5 * Math.sin(Math.PI * e), a: 1, air: true };
}
function reuDrawSarai(P, t) {
  ctx.save();
  ctx.globalAlpha = P.a;
  ctx.translate(P.x, P.y);
  ctx.rotate(P.rot);
  drawKhaleesiSprite(0, 0, P.sc, P.air ? 'jump' : 'stand', -1);   // facing Cyndraxx, below her on the left
  ctx.restore();
}

function reuDrawLandHere(g) {
  const ax = g.x + g.w * 0.42;
  const ay = g.y - 64 - Math.abs(Math.sin(Date.now() / 220)) * 10;
  ctx.save();
  ctx.fillStyle = '#ffe14d'; ctx.strokeStyle = '#5a3a00'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(ax - 12, ay); ctx.lineTo(ax + 12, ay); ctx.lineTo(ax + 12, ay + 10); ctx.lineTo(ax + 20, ay + 10);
  ctx.lineTo(ax, ay + 28); ctx.lineTo(ax - 20, ay + 10); ctx.lineTo(ax - 12, ay + 10); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.font = 'bold 13px "Proxima Nova", sans-serif'; ctx.textAlign = 'center';
  ctx.lineWidth = 3; ctx.strokeText('LAND HERE', ax, ay - 6); ctx.fillText('LAND HERE', ax, ay - 6);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawReunionScene() {
  const R = reunion, S = R.scene, s = reuStep() || {};
  const W = width, H = height;
  if (S && s.act === 'story') { drawStoryPicture(s.pic === 'ride' ? reuRideImg : s.pic === 'kneel' ? reuKneelImg : reuEmbraceImg, s.cap || REU_STORY.cap, S.t, REU_STORY_FRAMES); return; }
  if (S && S.throne) { drawThroneRoom(S, s); return; }
  if (S && S.cath) { reuDrawCathTrip(S); return; }

  ctx.save();
  if (S && S.shake > 0.5) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  drawNightSky();
  drawMoon();
  drawGiantClouds();
  drawParallaxCastleBackground();
  const g = R.land ? reuLandGeom() : null;
  let keep = null;
  if (g) keep = reuDrawKeep(g, S);
  // the colossus breaking out of the keep (render-colossus.js)
  if (S && s.act === 'burst' && keep) reuDrawBurst(S, keep);
  else if (S && (s.act === 'fight' || (s.say === 'SARAI' && S.burst > 0)) && keep) reuDrawBurst(S, keep, true);
  R.towers.forEach(reuDrawBareTower);
  if (g) { reuDrawLandTower(g); reuDrawSaraiTower(g, S); }
  drawGround();
  if (g && !S && state === 'PLAYING' && R.land.announced) reuDrawLandHere(g);

  drawDragon(dragon.x, dragon.y);
  const P = g ? reuSaraiPose(S, g) : null;
  if (P && (P.a > 0)) reuDrawSarai(P, R.t);
  drawParticles();
  if (S) {
    S.sparks.forEach(p => {
      ctx.globalAlpha = Math.min(1, p.life / 30);
      ctx.fillStyle = p.col;
      if (p.heart) { heartPath(p.x, p.y, 9); ctx.fill(); } else ctx.fillRect(p.x, p.y, 3, 3);
    });
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (R.title > 0 && !S) {
    const a = Math.min(1, R.title / 40, (240 - R.title) / 30);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    fitFont(REU_TITLE[0], 28, W - 30);
    ctx.shadowColor = 'rgba(255,190,90,0.8)'; ctx.shadowBlur = 14;
    ctx.fillText(REU_TITLE[0], W / 2, H * 0.3);
    ctx.shadowBlur = 0;
    ctx.font = 'bold 15px "Proxima Nova", sans-serif'; ctx.fillStyle = '#e8d2a8';
    ctx.fillText(REU_TITLE[1], W / 2, H * 0.3 + 28);
    ctx.restore();
  }
  if (R.thought && state !== 'REUNION') drowDrawThought(R.thought.text, Math.min(1, R.thought.t / 20, (R.thought.dur - R.thought.t) / 20));
  if (state === 'PLAYING' || state === 'GAMEOVER') renderMountedKhaleesiHUD();
  if (S && s.say) drawCathDialogue(s, S);
  if (S && S.flash > 0) { ctx.fillStyle = 'rgba(220,255,235,' + S.flash + ')'; ctx.fillRect(0, 0, W, H); }
  if (S && S.cut > 0) { ctx.fillStyle = 'rgba(0,0,0,' + S.cut + ')'; ctx.fillRect(0, 0, W, H); }
  if (S && s.act === 'cut') { ctx.fillStyle = 'rgba(0,0,0,' + S.fade + ')'; ctx.fillRect(0, 0, W, H); }
  if (R.fadeIn > 0) { ctx.fillStyle = 'rgba(0,0,0,' + R.fadeIn / 50 + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---- the throne room ----
let reuThroneCache = null;
function reuThroneLayer() {
  const W = width, H = height;
  if (reuThroneCache && reuThroneCache.w === W && reuThroneCache.h === H) return reuThroneCache.c;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const floorY = Math.round(H * 0.74);
  // back wall
  const wall = g.createLinearGradient(0, 0, 0, floorY); wall.addColorStop(0, '#120e18'); wall.addColorStop(1, '#2a2230');
  g.fillStyle = wall; g.fillRect(0, 0, W, floorY);
  for (let y = 0; y < floorY; y += 18) for (let x = (y / 18) % 2 ? -20 : 0; x < W; x += 40) {
    g.fillStyle = hash2(x, y) < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.12)'; g.fillRect(x + 1, y + 1, 38, 16);
  }
  // tall arched windows with moonlight, and columns between them
  const nCol = Math.max(3, Math.round(W / 120));
  for (let i = 0; i <= nCol; i++) {
    const cx = (i + 0.5) * W / nCol - W / nCol / 2;
    if (i < nCol) {
      const wx = cx + W / nCol / 2, wy = H * 0.12, ww = 30, wh = H * 0.34;
      g.fillStyle = '#1b2a44'; g.fillRect(wx - ww / 2, wy, ww, wh); g.beginPath(); g.arc(wx, wy, ww / 2, Math.PI, 0); g.fill();
      g.fillStyle = '#3a5a88'; g.fillRect(wx - ww / 2 + 3, wy + 2, ww - 6, wh - 4);
      g.strokeStyle = '#141018'; g.lineWidth = 2; g.beginPath(); g.moveTo(wx, wy - 12); g.lineTo(wx, wy + wh); g.moveTo(wx - ww / 2, wy + wh * 0.45); g.lineTo(wx + ww / 2, wy + wh * 0.45); g.stroke();
      const shaft = g.createLinearGradient(wx, wy, wx + 40, floorY);
      shaft.addColorStop(0, 'rgba(140,170,230,0.16)'); shaft.addColorStop(1, 'rgba(140,170,230,0)');
      g.fillStyle = shaft; g.beginPath(); g.moveTo(wx - ww / 2, wy + wh); g.lineTo(wx + ww / 2, wy + wh); g.lineTo(wx + ww / 2 + 50, floorY); g.lineTo(wx - ww / 2 + 30, floorY); g.fill();
      // a crimson banner with the king's crown
      const bx = wx - 13, by = wy + wh + 10;
      if (by + 70 < floorY) { g.fillStyle = '#7d1420'; g.fillRect(bx, by, 26, 60); g.beginPath(); g.moveTo(bx, by + 60); g.lineTo(bx + 13, by + 70); g.lineTo(bx + 26, by + 60); g.fill();
        g.fillStyle = '#e8b33a'; g.fillRect(bx + 6, by + 24, 14, 5); [7, 12, 17].forEach(x => g.fillRect(bx + x, by + 17, 2, 7)); }
    }
    g.fillStyle = '#3a3040'; g.fillRect(cx - 12, 0, 24, floorY);
    g.fillStyle = '#4a4052'; g.fillRect(cx - 12, 0, 6, floorY);
    g.fillStyle = '#251e2a'; g.fillRect(cx + 8, 0, 4, floorY);
    g.fillStyle = '#4e4458'; g.fillRect(cx - 16, floorY - 16, 32, 16);
  }
  // floor: polished checkered marble and the long carpet
  for (let y = floorY; y < H; y += 20) for (let x = ((y - floorY) / 20) % 2 ? 0 : 20; x < W; x += 40) {
    g.fillStyle = '#2c2433'; g.fillRect(x, y, 20, 20);
  }
  g.fillStyle = '#3d3445'; for (let y = floorY; y < H; y += 20) for (let x = ((y - floorY) / 20) % 2 ? 20 : 0; x < W; x += 40) g.fillRect(x, y, 20, 20);
  g.fillStyle = '#7d1420'; g.fillRect(0, floorY + 14, W, 26);
  g.fillStyle = '#e8b33a'; g.fillRect(0, floorY + 14, W, 2); g.fillRect(0, floorY + 38, W, 2);
  reuThroneCache = { w: W, h: H, c: c, floorY: floorY };
  return c;
}
function throneGeom() {
  const W = width, H = height, floorY = Math.round(H * 0.74);
  const tw = Math.min(150, W * 0.32), tx = W - tw - 14;
  return { floorY: floorY, tx: tx, tw: tw, ty: floorY - Math.min(H * 0.5, 330), dais: 30,
    phX: W * 0.6, knX: W * 0.08, thStart: W * 0.24, thEnd: W * 0.31 };
}

// King Creon on the throne, after the storybook picture willing_sacrifice.jpg: a stern, heavy-browed man with grey
// running through his dark hair and beard, a spiked gold crown with rubies, an ermine mantle over a crimson robe and a
// gold chain of office. Afraid, he trembles, his brows go up and he grips the arms of his seat. The seat is at about y = 8.
function drawCreon(x, y, sc, afraid, t) {
  ctx.save();
  ctx.translate(x + (afraid ? Math.sin(t * 0.9) * 1.2 : 0), y);
  ctx.scale(sc, sc);
  const R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, b, w, h); };
  const P = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); };
  const L = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); };
  const both = f => { f(1); ctx.save(); ctx.scale(-1, 1); f(-1); ctx.restore(); };
  // the mantle falling behind him
  P([-9, -8, 9, -8, 14.5, 4, 13, 18, -13, 18, -14.5, 4], '#5f0f1a');
  // boots, and the robe over his knees with its gold hem
  both(() => { P([3, 13, 9.4, 13, 9, 20, 11, 21, 11, 22.4, 4, 22.4], '#4a3020'); R(3.6, 15.4, 5.8, 1, '#7a5636'); });
  P([-7, 4, 7, 4, 10.6, 9, 10.2, 16, 2.6, 17, 0, 12, -2.6, 17, -10.2, 16, -10.6, 9], '#a3202c');
  P([-7, 4, -2, 4, -3.4, 16.6, -10.2, 16, -10.6, 9], '#7f1622');
  L([-10.2, 15.6, -2.8, 16.6, 0, 12, 2.8, 16.6, 10.2, 15.6], '#d9a83a', 1);
  P([-3, 5, 3, 5, 3.4, 13, 0, 16, -3.4, 13], '#8c1a26'); L([-3, 5, -3.4, 13, 0, 16, 3.4, 13, 3, 5], '#d9a83a', 0.6); R(-0.7, 8.6, 1.4, 3, '#e8b33a');
  // his chest, the gold front of the robe, and the belt
  P([-7.4, -7, 7.4, -7, 7, 5, -7, 5], '#b32633'); P([-7.4, -7, -3, -7, -3, 5, -7, 5], '#8c1a26');
  R(-2, -7, 4, 11, '#5c1420'); L([-2, -7, -2, 4], '#d9a83a', 0.5); L([2, -7, 2, 4], '#d9a83a', 0.5);
  R(-7.2, 3, 14.4, 2.2, '#4a2c1a'); R(-1.7, 2.6, 3.4, 3, '#e8b33a'); R(-0.8, 3.4, 1.6, 1.4, '#8a5a10');
  // arms along the arms of the throne: blue sleeves, leather bracers, his hands gripping
  both(() => {
    P([7, -5, 11, -3, 13.4, 4, 9.6, 5.4], '#2c3358'); P([9.4, 2.6, 13, 1.4, 14.4, 6, 10.4, 7], '#6b4429'); L([9.5, 3.4, 13.2, 2.2], '#d9a83a', 0.6);
    P([10.4, 6, 14.4, 5.2, 15, 8.6, 11.4, 9.4], '#d9a27c'); [12, 13.2, 14.2].forEach(a => R(a, 7.4, 0.35, 1.8, '#a8714f'));
  });
  // the ermine mantle over his shoulders
  both(() => {
    P([1.6, -10, 7, -9.4, 12.6, -5, 13, -0.6, 10, -2.4, 6.4, -4.6, 2.4, -6], '#efe9dc'); P([12.6, -5, 13, -0.6, 10, -2.4, 6.4, -4.6, 7, -5.6], '#cfc6b4');
    [[4, -8.2], [7, -7.2], [9.6, -5.4], [11.4, -3.4]].forEach(q => R(q[0], q[1], 0.6, 1.4, '#2a2020'));
  });
  // the chain of office
  for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; R(-Math.cos(a) * 5.6 - 0.7, -6 + Math.sin(a) * 4.6 - 0.7, 1.4, 1.4, i % 2 ? '#e8b33a' : '#f6d878'); }
  P([0, -2.4, 1.8, -0.4, 0, 1.8, -1.8, -0.4], '#e8b33a'); R(-0.6, -0.9, 1.2, 1.2, '#d41f3a');
  // hair to his collar, then the face
  P([-6.4, -21, 6.4, -21, 7.4, -13, 6.6, -8.4, -6.6, -8.4, -7.4, -13], '#39343a');
  L([-6.6, -18, -6.8, -10], '#77737c', 0.7); L([6.6, -18, 6.8, -10], '#77737c', 0.7); L([5.6, -17, 5.9, -9.4], '#5a5660', 0.5);
  P([-5, -21, 5, -21, 5.2, -14, 3.6, -9, -3.6, -9, -5.2, -14], '#dba580'); P([-5, -21, -2.8, -21, -3.2, -13, -2.6, -9, -3.6, -9, -5.2, -14], '#bd8460');
  // beard and moustache, streaked grey
  P([-5.2, -14.6, -3.8, -13.2, -1.6, -13.4, 0, -12.9, 1.6, -13.4, 3.8, -13.2, 5.2, -14.6, 4.8, -9.6, 2.6, -6.2, 0, -5, -2.6, -6.2, -4.8, -9.6], '#4a444a');
  L([-1.6, -10, -1.2, -6.6], '#8d8992', 0.7); L([1.4, -10, 1.1, -6.4], '#a5a1aa', 0.7); L([0, -9.6, 0, -5.8], '#77737c', 0.6); L([-3.6, -12, -3, -8], '#6a656d', 0.6); L([3.7, -12, 3, -8], '#8d8992', 0.6);
  if (afraid) R(-1.3, -11.8, 2.6, 1.3, '#4a1518'); else L([-1.5, -11.3, 1.5, -11.3], '#6e3a34', 0.6);
  P([-0.8, -17, 0.8, -17, 1.3, -13.6, -1.3, -13.6], '#c98f6c');
  // eyes under heavy brows
  both(() => {
    if (afraid) { R(1.6, -17.6, 2.6, 1.9, '#f4efe6'); R(2.6, -17.1, 0.9, 1, '#1c1418'); L([1.4, -19.4, 4.4, -18.6], '#39343a', 0.8); }
    else { R(1.6, -16.9, 2.5, 1.1, '#f0e6da'); R(2.1, -16.9, 1.1, 1.1, '#1c1418'); L([1.1, -17, 4.5, -18.3], '#2c272c', 1); }
  });
  if (!afraid) { L([-0.5, -18.6, -0.4, -17.4], '#a8714f', 0.35); L([0.5, -18.6, 0.4, -17.4], '#a8714f', 0.35); }
  // the crown
  P([-6.3, -19.8, -7, -26.4, -4.3, -23.6, -2.7, -27.4, -1.3, -24, 0, -28.6, 1.3, -24, 2.7, -27.4, 4.3, -23.6, 7, -26.4, 6.3, -19.8], '#e8b33a');
  P([-6.3, -19.8, -7, -26.4, -4.3, -23.6, -3.6, -19.8], '#b67f1c');
  R(-6.4, -21.6, 12.8, 2, '#f6d878'); R(-6.4, -20.1, 12.8, 0.6, '#a87a1c');
  [[-7, -26.6], [-2.7, -27.6], [2.7, -27.6], [7, -26.6]].forEach(q => R(q[0] - 0.6, q[1] - 0.6, 1.2, 1.2, '#fff1c0'));
  P([0, -24.6, 1.2, -23, 0, -21.4, -1.2, -23], '#d41f3a'); R(-4.4, -21.3, 1.3, 1.3, '#d41f3a'); R(3.1, -21.3, 1.3, 1.3, '#d41f3a');
  ctx.restore();
}
// Phaeton: an elven sorcerer, after the storybook picture willing_sacrifice.jpg. Long white hair, a pointed ear and a
// thin smile; a midnight blue cloak lined with violet over a green robe; a gnarled staff with a crystal in his rear
// hand. He casts with the front one (PHAE_HAND, local units), a ribbon of runes winding round him.
const PHAE_HAND = { x: 13, y: -28 };
function drawPhaeton(x, y, sc, cast, t, face) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc * (face || 1), sc);
  const R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, b, w, h); };
  const P = (pts, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); };
  const L = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); };
  const raise = cast ? Math.min(1, cast * 4) : 0, sway = Math.sin(t * 0.05) * 0.8 - raise * 1.2;
  const hx = 6.5 + (PHAE_HAND.x - 6.5) * raise, hy = -17 + (PHAE_HAND.y + 17) * raise;   // the casting hand
  const ribbon = front => {                              // the runes winding round him, half of the ring at a time
    if (raise <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= raise;
    const a0 = front ? 0 : Math.PI;
    [[2.4, 'rgba(90,90,255,0.22)'], [0.7, 'rgba(90,230,220,0.6)']].forEach(q => { ctx.strokeStyle = q[1]; ctx.lineWidth = q[0]; ctx.beginPath(); ctx.ellipse(0, -13, 15, 4.5, -0.22, a0, a0 + Math.PI); ctx.stroke(); });
    ctx.fillStyle = '#d8fff4';
    for (let k = 0; k < 10; k++) { const a = (t * 0.03 + k * Math.PI / 5) % (Math.PI * 2); if ((a < Math.PI) !== front) continue; const cx = Math.cos(a) * 15, cy = Math.sin(a) * 4.5; ctx.fillRect(cx * 0.976 + cy * 0.218 - 0.5, -13 - cx * 0.218 + cy * 0.976 - 1.6, 1, 1.8); }
    ctx.restore();
  };
  ribbon(false);

  // the cloak behind him, its hem stirring
  P([-5, -29, -11 + sway, -8, -13 + sway, 0, -7 + sway, -1.2, -3, 0, 9, 0, 6, -29], '#171d42');
  P([-5, -29, -11 + sway, -8, -13 + sway, 0, -10.5 + sway, -0.6, -7, -14], '#252c5e');
  L([-13 + sway, -0.4, -7 + sway, -1.6, -3, -0.4], '#b79a52', 0.6);
  // his hair down his back
  P([-3, -39, -6.5, -34, -7.6 + sway * 0.4, -24, -6 + sway * 0.4, -19.5, -3.5, -22, -1, -30], '#c3c6d6');
  // the green robe and the violet tabard
  P([-4, -28, 4.5, -28, 5, -17, 8.5, 0, -6, 0, -4, -17], '#17544a');
  P([-4, -28, -1, -28, -1.5, -17, -3, 0, -6, 0, -4, -17], '#0f3b36');
  L([6.2, -14, 8, -0.6], '#2f8a72', 0.7);
  P([-0.6, -16, 3.6, -16, 4.8, -4, 2.2, -1.2, -0.8, -4], '#3b3a7c');
  L([-0.6, -16, -0.8, -4, 2.2, -1.2, 4.8, -4, 3.6, -16], '#c0a45a', 0.45);
  L([1.7, -14, 0.8, -10, 2, -7, 1.4, -4], '#6fe0c0', 0.4);
  R(-5.6, -1, 13.6, 1, '#c0a45a');
  L([0, -27, 1.6, -21, 3.4, -27], '#c0a45a', 0.5); L([1.6, -21, 1.6, -18.5], '#6fe0c0', 0.5);
  R(-4.3, -18.2, 9.4, 2.4, '#5b3a22'); R(-4.3, -18.2, 9.4, 0.6, '#8a5c36');                       // belt, pouch and gem
  R(-3.6, -16, 2.6, 3, '#6b4629'); R(-3.6, -16, 2.6, 0.9, '#8a5c36');
  R(0.6, -18.6, 2.4, 3.2, '#c0a45a'); R(1.1, -18.1, 1.4, 2.2, '#4af0c0');
  // the cloak over his shoulders, with its standing collar and clasp
  P([-6.2, -25, -4.4, -30, 0, -31, 4.6, -30, 6.6, -25, 3.6, -26.5, 1.4, -27.6, -3, -25.8], '#2b3270');
  L([-6.2, -25, -3, -25.8, 1.4, -27.6, 3.6, -26.5, 6.6, -25], '#c0a45a', 0.5);
  R(0.6, -29, 1.8, 2, '#4af0c0');

  // the staff in his rear hand: a twisted branch forking round the crystal
  const sx = -9.5;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  L([sx + 1.4, 0, sx + 0.6, -10, sx - 0.4, -20, sx + 0.5, -30, sx - 0.2, -39], '#3a2414', 1.9);
  L([sx + 1.1, -1, sx + 0.3, -10, sx - 0.7, -20, sx + 0.2, -30, sx - 0.5, -39], '#7a5432', 0.7);
  L([sx - 0.2, -39, sx - 3, -42.5, sx - 2.6, -47, sx - 0.8, -50], '#4a2f1b', 1.3);
  L([sx, -39, sx + 2.8, -42, sx + 2.4, -46, sx + 3.4, -48.5], '#4a2f1b', 1.2);
  const gy = -44.5;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gr = 9 + raise * 8 + Math.sin(t * 0.08), gl = ctx.createRadialGradient(sx, gy, 0, sx, gy, gr);
  gl.addColorStop(0, 'rgba(150,235,255,0.75)'); gl.addColorStop(1, 'rgba(70,150,255,0)');
  ctx.fillStyle = gl; ctx.fillRect(sx - gr, gy - gr, gr * 2, gr * 2); ctx.restore();
  P([sx, gy - 3.6, sx + 1.7, gy, sx, gy + 3.4, sx - 1.7, gy], '#6fd0ff'); P([sx, gy - 3.6, sx, gy + 3.4, sx - 1.7, gy], '#d8f6ff');
  P([-5.2, -27.5, -2.4, -25, -5.6, -17, -10.4, -17.4, -8.6, -21], '#1e2552');                       // rear sleeve
  L([-5.6, -17, -10.4, -17.4], '#c0a45a', 0.6);
  R(sx - 1.6, -21, 3, 2.6, '#e6d3cc');

  // head: a long pale face, dark eyes, a smile; the ear over his hair
  R(-0.6, -31.5, 3, 2.6, '#c9b0aa'); R(-1.2, -30, 4.4, 1.4, '#14122a');
  P([-2.4, -39, 3.6, -39, 4.4, -35.6, 5.3, -34.4, 4.2, -33.6, 3.8, -31.8, 2.2, -30.2, 0, -31.2, -2, -34], '#eddcd6');
  P([-2.4, -39, 0, -39, -0.2, -34, 1, -30.8, 0, -31.2, -2, -34], '#cfb6b2');
  L([1.6, -37.2, 4, -36.4], '#4a4658', 0.55);                                                      // a slanting brow
  R(2.1, -36, 1.8, 1, '#2a1622'); R(3, -35.9, 0.7, 0.7, cast ? '#9ffff0' : '#d8607a');
  L([1.6, -33, 3, -32.4, 4, -33.3], '#8a4650', 0.45);
  P([-3.4, -34, -4.6, -39.6, 1.2, -41.6, 4.2, -39.4, 3.6, -38.2, 0.6, -39, -0.6, -36, -1.2, -32], '#f1f2f8');   // swept back from his brow
  L([1, -40.6, -2, -39.4, -3.2, -36], '#c3c6d6', 0.5);
  P([-0.4, -34, -1, -36, -7.6, -39.6, -4, -34.8, -1.2, -33.2], '#eddcd6'); L([-1.4, -34.8, -5.8, -38.2], '#c08f8c', 0.5);
  P([-1.8, -33.4, 0, -33, 0.4, -26, -0.6, -21.5, -2.2, -26], '#f1f2f8'); L([-0.9, -31, -0.7, -24], '#c3c6d6', 0.4);   // a lock over his shoulder

  // the front arm, its wide sleeve hanging as the hand comes up
  P([3, -28.5, 6, -26.5, hx + 0.6, hy - 1.6, hx - 0.4, hy + 5.2, hx - 3.4, hy + 3.4, 2.6, -22], '#1f6a5a');
  P([2.6, -22, hx - 3.4, hy + 3.4, hx - 0.4, hy + 5.2, hx - 0.1, hy + 2.4, 3.4, -24.5], '#123f3a');
  L([hx + 0.6, hy - 1.6, hx - 0.4, hy + 5.2], '#c0a45a', 0.8);
  R(hx, hy - 1.3, 2.2, 2.4, '#eddcd6');
  if (raise > 0.3) { L([hx + 1.8, hy - 1, hx + 3.6, hy - 2.8], '#eddcd6', 0.7); L([hx + 2, hy - 0.2, hx + 4.2, hy - 0.8], '#eddcd6', 0.7); L([hx + 1.8, hy + 0.8, hx + 3.8, hy + 1.2], '#eddcd6', 0.7); }
  else R(hx + 1.8, hy - 0.4, 1.2, 1.8, '#eddcd6');
  if (raise > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const r = 6 + 5 * raise + Math.sin(t * 0.3), g = ctx.createRadialGradient(hx + 2.4, hy, 0, hx + 2.4, hy, r);
    g.addColorStop(0, 'rgba(210,255,245,' + 0.9 * raise + ')'); g.addColorStop(1, 'rgba(90,255,190,0)');
    ctx.fillStyle = g; ctx.fillRect(hx + 2.4 - r, hy - r, r * 2, r * 2); ctx.restore();
  }
  ribbon(true);
  ctx.restore();
}
// a gold knight standing (drawGoldKnightFigure: 22 x 44 box, feet at y = 26)
function drawThroneKnight(x, y, sc, opts) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.translate(-11, -26);
  drawGoldKnightFigure({ mode: opts.kneel ? 'PROTECT' : 'WALK', state: 'X', relX: 0, heat: opts.heat || 0 }, opts.shield !== false);
  ctx.restore();
}

// the vast throne on its three-step dais (also the court scene, render-return.js); returns where the king sits
function drawThroneSeat(G) {
  const fy = G.floorY;
  for (let k = 0; k < 3; k++) { ctx.fillStyle = k % 2 ? '#4a3a52' : '#56465e'; ctx.fillRect(G.tx - 30 + k * 10, fy - (k + 1) * 10, G.tw + 44 - k * 10, 10); }
  const seatY = fy - G.dais - G.tw * 0.32;
  ctx.fillStyle = '#7a5410'; ctx.fillRect(G.tx + G.tw * 0.18, G.ty, G.tw * 0.64, seatY - G.ty + 10);   // tall back
  ctx.fillStyle = '#a01e2a'; ctx.fillRect(G.tx + G.tw * 0.24, G.ty + 26, G.tw * 0.52, seatY - G.ty - 20);
  ctx.fillStyle = '#e8b33a';
  ctx.beginPath(); ctx.moveTo(G.tx + G.tw * 0.14, G.ty + 4); ctx.lineTo(G.tx + G.tw * 0.5, G.ty - 46); ctx.lineTo(G.tx + G.tw * 0.86, G.ty + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d41f3a'; ctx.beginPath(); ctx.arc(G.tx + G.tw * 0.5, G.ty - 14, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b33a'; ctx.fillRect(G.tx + G.tw * 0.08, seatY - 10, G.tw * 0.84, 14);   // arms and seat
  ctx.fillRect(G.tx + G.tw * 0.04, seatY - 40, 14, 50); ctx.fillRect(G.tx + G.tw * 0.96 - 14, seatY - 40, 14, 50);
  ctx.fillStyle = '#7a5410'; ctx.fillRect(G.tx + G.tw * 0.1, seatY + 4, G.tw * 0.8, fy - G.dais - seatY - 4);
  return seatY;
}

function drawThroneRoom(S, s) {
  const W = width, H = height, G = throneGeom(), t = S.clock;
  ctx.save();
  if (S.shake > 0.5) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  ctx.drawImage(reuThroneLayer(), 0, 0);
  const fy = G.floorY, seatY = drawThroneSeat(G);
  const afraid = !!s.afraid || S.grow > 0;
  drawCreon(G.tx + G.tw * 0.5, seatY - 6, 2.4, afraid, t);

  // gold knights at attention along the hall; Threnody steps out of the line
  const kSc = 2.6;
  [G.knX - 14, G.knX + 24].forEach(x => drawThroneKnight(x, fy + 4, kSc, {}));
  const thX = G.thStart + (G.thEnd - G.thStart) * S.knight;
  const kneel = S.knight >= 1 && S.grow <= 0;
  // Phaeton faces the throne, then turns to the knight to cast
  const cast = s.act === 'spell' || s.act === 'grow' ? Math.max(0.2, S.spell) : 0;
  drawPhaeton(G.phX, fy + 4, 3.0, cast, t, cast ? -1 : 1);

  // the spell: a green sigil under the knight, runes circling, light from his hand
  if (S.spell > 0 && S.grow < 1) {
    const u = Math.min(1, S.spell), cx = thX, cy = fy + 2;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(125,255,176,' + (0.4 + 0.4 * u) + ')'; ctx.lineWidth = 2;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.28); ctx.rotate(t * 0.03);
    [60, 44, 30].forEach((r, i) => { ctx.beginPath(); ctx.arc(0, 0, r * (0.6 + u * 0.4), 0, Math.PI * 2); ctx.stroke(); });
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.lineTo(Math.cos(a + 2.7) * 44, Math.sin(a + 2.7) * 44); ctx.stroke(); }
    ctx.restore();
    ctx.font = 'bold 14px serif'; ctx.fillStyle = 'rgba(180,255,210,' + u + ')';
    for (let k = 0; k < 8; k++) { const a = t * 0.04 + k / 8 * Math.PI * 2; ctx.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹ'[k], cx + Math.cos(a) * 50 - 4, cy - 50 + Math.sin(a) * 18); }
    // the beam from his hand
    const sx = G.phX - (PHAE_HAND.x + 3) * 3.0, sy = fy + 4 + PHAE_HAND.y * 3.0;
    const tx = cx, ty = fy - 40;
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = 'rgba(160,255,200,' + (0.25 + 0.2 * Math.sin(t * 0.5 + k)) * u + ')'; ctx.lineWidth = 6 - k * 2;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      for (let j = 1; j <= 8; j++) { const q = j / 8; ctx.lineTo(sx + (tx - sx) * q + (j < 8 ? (Math.random() - 0.5) * 10 : 0), sy + (ty - sy) * q + (j < 8 ? (Math.random() - 0.5) * 10 : 0)); }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Threnody: kneels, convulses, then grows until he fills the hall
  if (S.grow <= 0) {
    const mad = s.mad || s.act === 'spell';
    const jit = mad ? (Math.random() - 0.5) * 3 * Math.min(1, S.spell * 2) : 0;
    drawThroneKnight(thX + jit, fy + 4, kSc, { kneel: kneel && !mad, heat: mad ? 0.25 + 0.2 * Math.sin(t * 0.4) : 0 });
    if (mad) reuKnightGlow(thX + jit + 2.5 * kSc, fy + 4 - 38 * kSc, 0.6 + 0.4 * Math.sin(t * 0.3));
  } else {
    // he becomes the colossus: drawn with the colossus art (render-colossus.js), growing from a knight's
    // height until his plume is just under the dialogue, turned toward the throne, arms flung about as he grows
    const u = Math.min(1, S.grow), e = 1 - (1 - u) * (1 - u);
    const u0 = 50 * kSc / 94, u1 = Math.max(u0, (fy + 4 - Math.max(118, H * 0.16)) / 94);
    const pulse = 1 + Math.sin(t * 0.7) * 0.05 * (1 - u);
    const cu = (u0 + (u1 - u0) * e) * pulse;
    const gx = thX + (W * 0.36 - thX) * e + (Math.random() - 0.5) * 4 * (1 - u);
    const thrash = (1 - u) * 0.9 + 0.1, w1 = Math.sin(t * 0.21), w2 = Math.sin(t * 0.17 + 1.3);
    const P = { hand: { x: -18 - 4 * w1 * thrash, y: -60 - 18 * w1 * thrash }, swordA: -Math.PI * 0.62 - 0.6 * w1 * thrash,
      sword: true, shield: { x: -6 + 3 * w2 * thrash, y: -60 - 12 * w2 * thrash }, shieldR: 13, lean: 0, glint: u >= 1 ? 1 : 0 };
    if (u >= 1) { P.hand = { x: -18, y: -62 + Math.sin(t * 0.05) }; P.swordA = -Math.PI * 0.5 - 0.2; P.shield = { x: -4, y: -58 }; }
    const fadeIn = Math.min(1, u / 0.15);
    if (fadeIn < 1) {                                   // the knight he was, fading as the giant swells out of him
      ctx.save(); ctx.globalAlpha = 1 - fadeIn;
      drawThroneKnight(thX, fy + 4, kSc, { heat: 0.4, shield: false });
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = fadeIn;
    ctx.translate(gx, 0); ctx.scale(-1, 1);             // facing the throne
    drawColossusFigure(0, fy + 4, cu, P, { heat: 0.15 + 0.15 * Math.sin(t * 0.3) * (1 - u), t: t, step: 0 });
    ctx.restore();
    reuKnightGlow(gx + 1 * cu, fy + 4 - 84 * cu, 0.6 + u * 1.5);
    // cracks spreading through the vault and the walls
    ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineWidth = 2;
    const n = Math.floor(u * 9);
    for (let k = 0; k < n; k++) {
      let x = hash2(k, 3) * W, y = 0;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let j = 0; j < 6; j++) { x += (hash2(k, j) - 0.5) * 40; y += 20 + hash2(j, k) * 20; ctx.lineTo(x, y); }
      ctx.stroke();
    }
  }
  S.rubble.forEach(b => { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = '#3a3040'; ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s); ctx.restore(); });
  ctx.restore();

  if (s.say) drawCathDialogue(s, S);
  if (S.white > 0) { ctx.fillStyle = 'rgba(200,255,225,' + S.white + ')'; ctx.fillRect(0, 0, W, H); }   // the flash as he reaches full size (reunion.js)
  if (S.cut > 0) { ctx.fillStyle = 'rgba(0,0,0,' + S.cut + ')'; ctx.fillRect(0, 0, W, H); }
}
// Phaeton's green witchfire pouring out of the knight's visor
function reuKnightGlow(x, y, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const r = 30 + a * 30;
  const gl = ctx.createRadialGradient(x, y, 0, x, y, r);
  gl.addColorStop(0, 'rgba(160,255,200,' + Math.min(0.8, 0.5 * a) + ')'); gl.addColorStop(1, 'rgba(125,255,176,0)');
  ctx.fillStyle = gl; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// the return trip (reunion.js, act 'toCath'): the slavers' cathedral at night, and they fly in through its great window
function reuDrawCathTrip(S) {
  const W = width, H = height, t = S.t, Lo = naveOutsideLayout();
  drawNightSky();
  drawMoon();
  drawGiantClouds();
  drawParallaxCastleBackground();
  drawCathExterior(Lo.x0, Lo.gY, Lo.s, { west: true, broken: S.cathBroken ? 2 : undefined, t: t });
  drawGround();
  if (!S.cathBroken) {
    // smaller as they near the far wall
    const sc = 1 - 0.45 * Math.min(1, t / 200);
    ctx.save();
    ctx.translate(dragon.x, dragon.y); ctx.scale(sc, sc); ctx.translate(-dragon.x, -dragon.y);
    drawDragon(dragon.x, dragon.y);
    ctx.restore();
  }
  drawParticles();
  const fin = Math.max(0, 1 - t / 30);
  if (fin > 0) { ctx.fillStyle = 'rgba(0,0,0,' + fin + ')'; ctx.fillRect(0, 0, W, H); }
  const fout = Math.max(0, (t - 205) / 45);
  if (fout > 0) { ctx.fillStyle = 'rgba(255,250,235,' + Math.min(1, fout) + ')'; ctx.fillRect(0, 0, W, H); }
}
