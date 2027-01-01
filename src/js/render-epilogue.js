// render-epilogue.js — the epilogue's drawing (epilogue.js): the fall through the clouds, the broodmates and their
// riders, the ruins of the castle, the wood growing over them, the cottages, and the renewed festival.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

SPEAKERS.RIDQ = { name: 'A DRAGON QUEEN', border: '#3fae5a', frame: '#e8c55a', label: '#1f6a34', portrait: () => epiPortrait('RIDQ') };
SPEAKERS.RIDK = { name: 'A DRAGON KING', border: '#3f6ad8', frame: '#e8c55a', label: '#1f3a8a', portrait: () => epiPortrait('RIDK') };
SPEAKERS.VILL = { name: 'THE VILLAGERS', border: '#a8743a', frame: '#f0d8a0', label: '#6e4410', portrait: () => epiPortrait('VILL') };

// mixes two #rrggbb colors and gives #rrggbb back, so mixes can be mixed again
function epiMix(a, b, k) {
  k = Math.max(0, Math.min(1, k));
  const h = (s, i) => parseInt(s.substr(1 + i * 2, 2), 16), m = i => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k).toString(16).padStart(2, '0');
  return '#' + m(0) + m(1) + m(2);
}
function drawEpilogue(R, S, s) {
  const E = R.epi, A = R.asc, W = width, H = height, gY = retFloorY(), t = E.t;
  if (E.view === 'fly' && E.fly) epiDrawFlight(E, E.fly, W, H, gY, t);
  else if (E.view === 'sky') epiDrawSkyView(E, A, S, s, W, H, gY, t);
  else epiDrawRuinsView(E, A, S, s, W, H, gY, t);
  if (E.white > 0) { ctx.fillStyle = 'rgba(255,248,236,' + Math.min(1, E.white) + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---- the fall ----
function epiDrawSkyView(E, A, S, s, W, H, gY, t) {
  // night giving way to dawn as they come down
  const k = E.dawn, mix = (a, b) => epiMix(a, b, k);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mix('#070a20', '#4a5a9a')); g.addColorStop(0.55, mix('#141a40', '#e09aa0')); g.addColorStop(1, mix('#202850', '#ffd29a'));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (k < 1) for (let i = 0; i < 50; i++) { ctx.fillStyle = 'rgba(230,236,255,' + (1 - k) * (0.4 + 0.4 * Math.sin(t * 0.04 + i)) + ')'; ctx.fillRect(hash2(i, 701) * W, ((hash2(i, 702) * H - t * E.v * 0.05) % H + H) % H, 2, 2); }
  if (k > 0) { retGlow(W * 0.72, H * 0.9, H * 0.6, '255,214,140', 0.5 * k); ctx.fillStyle = 'rgba(255,238,200,' + k + ')'; ctx.beginPath(); ctx.arc(W * 0.72, H * 0.9 + (1 - k) * 90, 30, 0, Math.PI * 2); ctx.fill(); }
  // streaks of wind rushing up past them
  if (E.v > 3) { ctx.strokeStyle = 'rgba(235,240,255,' + Math.min(0.35, E.v / 40) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 14; i++) { const x = hash2(i, 703) * W, y = ((hash2(i, 704) * H - t * E.v * 1.4) % H + H) % H; ctx.moveTo(x, y); ctx.lineTo(x, y + E.v * 3); } ctx.stroke(); }
  E.clouds.forEach(c => { if (c.d < 0.95) epiDrawCloud(c, k); });
  // shadows breaking through the clouds above
  if (E.shadow > 0) {
    ctx.save(); ctx.globalAlpha = 0.55 * E.shadow;
    for (let i = 0; i < 5; i++) { const x = W * (0.15 + i * 0.18) + Math.sin(t * 0.02 + i) * 20, y = 30 + (i % 2) * 40 + E.shadow * 30; drawBroodDragon(x, y, 0.95, ['#05060c', '#05060c', '#05060c', '#05060c', '#05060c', '#0a0c18', '#05060c', '#0a0c18'], (t + i * 9) % 30 === 0, 1, 0.3, null); }
    ctx.globalAlpha = 0.6 * E.shadow; for (let i = 0; i < 6; i++) ctx.drawImage(epiCloudSprite('120,132,180'), hash2(i, 705) * W - 90, hash2(i, 706) * 90 - 10, 180, 80);   // cloud they break through
    ctx.restore();
  }
  const deck = ascDeckY() + E.dOff;
  ascDrawDeck(A, { kind: 'top' }, deck, W, H, t);
  // the broodmates: some gripping its rim, some under its torn underside, bearing it up
  E.brood.forEach((b, i) => { if (b.k > 0) epiDrawBroodmate(b, i, t, EPI_BROOD[i].below ? -0.25 : 0.1); });
  const grip = E.hold > 0.5 && s.act !== 'release';
  if (E.L) E.L.gusts.forEach(q => {       // the air his wings throw down (epiFlap(), epilogue.js)
    ctx.strokeStyle = 'rgba(225,238,255,' + 0.7 * q.a * (1 - q.t / 20) + ')'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - 3, q.y + 16 + q.t); ctx.stroke();
  });
  drawDragon(dragon.x, dragon.y, grip ? (E.L && E.L.spent ? 0.3 : -0.12 - (E.L ? 0.16 * E.L.lp : 0)) : null);
  if (grip) {                             // claws on the floor's edge, and the strain
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.3 + 0.2 * Math.sin(t * 0.5)) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = -0.6 - i * 0.5; ctx.moveTo(dragon.x + Math.cos(a) * 46, dragon.y + Math.sin(a) * 46); ctx.lineTo(dragon.x + Math.cos(a) * 58, dragon.y + Math.sin(a) * 58); } ctx.stroke();
  }
  drawParticles();
  E.clouds.forEach(c => { if (c.d >= 0.95) epiDrawCloud(c, k); });
  if (s.act === 'lift' && E.L) {          // what strength he has left
    const bw = Math.min(240, W * 0.6), bx = (W - bw) / 2, by = H - 42, q = E.L.str;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 3, by - 3, bw + 6, 15);
    ctx.fillStyle = q > 0.5 ? '#6ad08a' : q > 0.25 ? '#f1c40f' : t % 20 < 10 ? '#ff7675' : '#c0392b'; ctx.fillRect(bx, by, bw * q, 9);
    ctx.font = 'bold 13px "Proxima Nova", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.strokeText('STRENGTH', W / 2, by - 9); ctx.fillStyle = '#ffffff'; ctx.fillText('STRENGTH', W / 2, by - 9); ctx.textAlign = 'left';
  }
}
// a soft cloud, from two cached sprites (night blue and dawn peach) crossfaded as the dawn comes
const epiCloudSprites = {};
function epiCloudSprite(col) {
  if (epiCloudSprites[col]) return epiCloudSprites[col];
  const c = document.createElement('canvas'); c.width = 240; c.height = 110;
  const g = c.getContext('2d');
  [[120, 64, 58], [70, 70, 40], [170, 68, 44], [100, 46, 36], [146, 44, 34], [40, 80, 24], [204, 80, 26]].forEach(q => {
    const gr = g.createRadialGradient(q[0], q[1], 2, q[0], q[1], q[2]);
    gr.addColorStop(0, 'rgba(' + col + ',0.55)'); gr.addColorStop(0.6, 'rgba(' + col + ',0.35)'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    g.fillStyle = gr; g.fillRect(q[0] - q[2], q[1] - q[2], q[2] * 2, q[2] * 2);
  });
  epiCloudSprites[col] = c;
  return c;
}
function epiDrawCloud(c, k) {
  const w = c.r * 3.4, h = w * 0.46, a = c.a * (c.d >= 0.95 ? 0.8 : 1);
  ctx.save();
  if (k < 1) { ctx.globalAlpha = a * (1 - k); ctx.drawImage(epiCloudSprite('120,132,180'), c.x - w / 2, c.y - h / 2, w, h); }
  if (k > 0) { ctx.globalAlpha = a * k; ctx.drawImage(epiCloudSprite('255,232,222'), c.x - w / 2, c.y - h / 2, w, h); }
  ctx.restore();
}
function epiDrawBroodmate(b, i, t, pitch) {
  const B = EPI_BROOD[i];
  drawBroodDragon(b.x, b.y, 1, B.pal, (t + i * 5) % 8 === 0, 1, b.k < 1 ? 0.25 : pitch, B.rider, i);
}

// a dragon of Cyndraxx's brood: his own sprite (render-dragon.js) in its colors, with a dragon king or queen riding
// (pal: body, shade, belly, spikes, wing, sheen, bones, highlight; face -1 faces left)
const epiFlaps = [];
function drawBroodDragon(x, y, sc, pal, flap, face, pitch, rider, id) {
  id = id || 0;
  if (flap) epiFlaps[id] = 1;
  epiFlaps[id] = (epiFlaps[id] || 0) * 0.86;
  const p = 2.6, R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(a * p, b * p, w * p, h * p); };
  const [main, dark, belly, spike, wing, sheen, bone, hi] = pal;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * face, sc); ctx.rotate(pitch || 0);
  R(-12, 1, 4, 3, dark); R(-15, -1, 4, 3, dark); R(-18, -2, 3, 2, spike); R(-17, 0, 2, 2, spike); R(-19, -3, 2, 1, spike);
  R(-10, -3, 2, 3, spike); R(-7, -5, 2, 2, spike); R(-5, -6, 2, 3, spike);
  R(-7, 5, 4, 4, dark); R(-7, 9, 1, 1, '#f5e6d3'); R(-5, 9, 1, 1, '#f5e6d3'); R(-3.5, 9, 1, 1, '#f5e6d3');
  R(-9, -3, 13, 10, main); R(-9, 6, 6, 1, dark); R(-3, 1, 7, 6, belly);
  R(0, -7, 12, 8, main); R(7, -4, 7, 6, main); R(0, -7, 4, 1, hi); R(9, -4, 4, 1, hi); R(12, -3, 1, 1, dark); R(7, 1, 7, 1, dark);
  R(11, 2, 1, 1, '#f5e6d3'); R(-1, -10, 3, 4, '#f5e6d3'); R(3, -9, 2, 3, '#f5e6d3');
  R(4, -6, 5, 5, '#ffffff'); R(6, -5, 3, 4, '#2d3436'); R(6, -5, 1, 1, '#ffffff'); R(4, -7, 6, 1, dark);
  if (rider) epiDrawRider(-2.5 * p, -6.4 * p, rider);
  ctx.translate(0, Math.round(epiFlaps[id] * 10) * p);
  R(-12, -13, 10, 10, wing); R(-8, -8, 8, 7, wing); R(-4, -4, 6, 5, wing);
  R(-12, -11, 2, 4, sheen); R(-8, -11, 2, 5, sheen); R(-4, -9, 2, 4, sheen); R(0, -7, 2, 3, sheen);
  R(-14, -15, 4, 4, bone); R(-10, -13, 4, 2, bone); R(-6, -11, 4, 2, bone); R(-2, -9, 4, 2, bone);
  R(-14, -11, 2, 6, bone); R(-10, -5, 2, 4, bone); R(-5, -1, 2, 3, bone);
  R(-15, -16, 1, 1, '#f5e6d3'); R(-14, -5, 1, 1, '#f5e6d3');
  ctx.restore();
}
// a dragon king or queen, seated, in a cloak, with a gold crown
function epiDrawRider(x, y, r) {
  const q = 2.2, R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a * q, y + b * q, w * q, h * q); };
  R(-3, -1, 6, 5, r.cloak); R(-4, 2, 2, 3, r.cloak); R(-2, -1, 4, 4, '#3a2a1a');
  R(-1.5, -5, 3.5, 4, r.skin); R(1.2, -4, 1, 1, '#1a1a1a');
  R(-2.5, -6, 4.5, 1.6, r.hair); R(-2.5, -5, 1.4, r.queen ? 5 : 2.5, r.hair);
  R(-2.2, -7.6, 4, 1.4, '#f1c40f'); R(-2.2, -8.6, 0.9, 1, '#f1c40f'); R(-0.6, -9, 0.9, 1.4, '#f1c40f'); R(1, -8.6, 0.9, 1, '#f1c40f'); R(-0.4, -7.3, 0.6, 0.6, '#e74c3c');
}

// ---- the ruins ----
function epiDrawRuinsView(E, A, S, s, W, H, gY, t) {
  const day = E.grow, eve = E.fest, night = E.night || 0;
  // the sky: dawn, then day as the wood grows, then the festival's golden evening
  const c0 = epiMix(epiMix('#6a78b8', '#6aa8e8', day), '#3a3a7a', eve), c1 = epiMix(epiMix('#f0a8a0', '#bfe2ff', day), '#f08a5a', eve), c2 = epiMix(epiMix('#ffd8a0', '#f0f8ff', day), '#ffc070', eve);
  const nc0 = epiMix(c0, '#070a24', night), nc1 = epiMix(c1, '#1a1a4a', night), nc2 = epiMix(c2, '#4a3050', night);
  const g = ctx.createLinearGradient(0, 0, 0, gY); g.addColorStop(0, nc0); g.addColorStop(0.6, nc1); g.addColorStop(1, nc2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (night > 0) for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(240,244,255,' + night * (0.4 + 0.4 * Math.sin(t * 0.05 + i * 1.7)) + ')'; ctx.fillRect(hash2(i, 712) * W, hash2(i, 713) * gY * 0.7, 2, 2); }
  const sunY = eve > 0 ? gY * (0.3 + 0.35 * eve) : gY * (0.62 - 0.4 * day);
  if (night < 1) { ctx.save(); ctx.globalAlpha = 1 - night;
  retGlow(W * 0.78, sunY, 140, eve > 0 ? '255,170,90' : '255,226,160', 0.55);
  ctx.fillStyle = eve > 0 ? 'rgba(255,190,110,0.95)' : 'rgba(255,240,205,0.95)'; ctx.beginPath(); ctx.arc(W * 0.78, sunY + night * 60, 22, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); }
  if (eve > 0) for (let i = 0; i < 20; i++) { ctx.fillStyle = 'rgba(255,250,230,' + eve * 0.6 * (0.5 + 0.5 * Math.sin(t * 0.05 + i)) + ')'; ctx.fillRect(hash2(i, 710) * W, hash2(i, 711) * gY * 0.35, 2, 2); }
  ctx.drawImage(epiRuinsLayer(W, gY), 0, 0);
  // smoke from the ruins, thinning as the wood comes back
  if (day < 1) {
    ctx.save(); ctx.globalAlpha = 1 - day;
    [[0.24, 0.5], [0.55, 0.62], [0.82, 0.48]].forEach((q, j) => { for (let i = 0; i < 7; i++) { const k = ((t * 0.004 + i / 7 + j * 0.3) % 1), x = W * q[0] + Math.sin(k * 6 + j) * 16 + k * 30, y = gY * q[1] - k * gY * 0.5, r = 16 + k * 40; ctx.globalAlpha = (1 - day) * 0.8 * (1 - k); ctx.drawImage(epiCloudSprite('62,58,66'), x - r, y - r * 0.5, r * 2, r); } });
    ctx.restore();
  }
  if (day > 0) epiDrawGrowth(day, W, gY, t, false);
  if (E.build > 0) EPI_COTTAGES.forEach((c, i) => { const k = Math.max(0, Math.min(1, (E.build - i * 0.12) / 0.4)); if (k > 0) epiDrawCottage(W * c[0], gY - 4, c[1] * 1.05, c[2], k, t, i); });
  // the broodmates on the ruins with their riders, once they have landed
  epiBroodSpots().forEach((q, i) => { const B = EPI_BROOD[i], hop = eve > 0 && E.cheer > 0 ? Math.abs(Math.sin(E.t * 0.3 + i)) * 6 * E.cheer : 0; drawBroodDragon(q.x, q.y - hop, 0.62, B.pal, (t + i * 23) % 90 === 0 || (E.broodFlap && E.broodFlap[i] === 11), q.f, E.broodFlap && E.broodFlap[i] > 0 ? -0.25 : 0, B.rider, 10 + i); });
  if (eve > 0) epiDrawBunting(eve, W, gY, t);
  // the cathedral's floor, set down among the ruins, with everyone who rode it
  ctx.save(); ctx.translate(W * 0.47, gY - 14); ctx.scale(0.6, 0.6);
  ascDrawDeck(A, { kind: 'top' }, 0, W, H, t);
  ctx.restore();
  // the ground: ash and rubble, greening
  const gg = ctx.createLinearGradient(0, gY - 30, 0, H);
  gg.addColorStop(0, epiMix('#5a5248', '#5a9a40', day)); gg.addColorStop(0.3, epiMix('#4a4238', '#4a8a34', day)); gg.addColorStop(1, epiMix('#2a2420', '#2a5a20', day));
  ctx.fillStyle = gg; ctx.fillRect(0, gY - 6, W, H - gY + 6);
  for (let i = 0; i < 16; i++) { const x = hash2(i, 720) * W, w = 8 + hash2(i, 721) * 18; ctx.fillStyle = epiMix('#6a6258', '#7a8a6a', day); ctx.fillRect(x, gY - 8 - hash2(i, 722) * 6, w, 8); }
  if (day > 0) epiDrawGrowth(day, W, gY, t, true);
  // the crown, set down on a stone
  if (E.crownSet > 0.5) epiDrawCrown(W * 0.27, gY - 22, 1, t, day);
  // Goldleaf and the owlbear
  if (E.gold > 0) {
    const gx = W * (1.2 - 0.32 * forEase(E.gold));
    drawDryad(gx, gY + 2, gY * 0.29, 'aspen', { t: t, ph: 1, walk: E.gold < 1 ? t * 0.12 : 0, raise: S && s && s.act === 'grow' ? Math.min(1, S.t / 40) : eve > 0 ? 0.4 * E.cheer : 0 });
  }
  epiDrawVillagers(E, S, s, W, gY, t);
  if (E.build > 0) epiDrawFields(E.build, W, gY, t);
  if (eve > 0) epiDrawMaypole(E, W, gY, t);
  // the owlbear, in front of the crowd, her owlets on her back
  if (E.owl > 0) {
    const ox = W * (1.15 - 0.38 * forEase(E.owl)), dance = eve > 0 ? Math.abs(Math.sin(t * 0.08)) * 14 : 0;
    drawOwlbear(ox, gY + 22 - dance, 0.6, { pose: E.owl < 1 ? 'run' : dance > 7 ? 'leap' : 'run', run: E.owl < 1 ? t * 0.25 : 0, t: t, face: -1, roar: 0, cubs: true });
  }
  // Cyndraxx, and Sarai beside him
  drawDragon(dragon.x, dragon.y, 0);
  const k = forEase(E.down), sx = dragon.x - 6 + (58 + 6) * k, sy = dragon.y - 17 + (13 + 17) * k - Math.sin(k * Math.PI) * 18;
  const dance = eve > 0 ? Math.abs(Math.sin(t * 0.12)) * 5 : 0;
  if (E.down > 0) drawKhaleesiSprite(sx, sy - dance, 0.85 + 0.45 * k, k < 1 || dance > 1.5 ? 'jump' : 'stand');
  // night falls for the fireworks: the world darkens and the shells light it
  if (night > 0) {
    ctx.fillStyle = 'rgba(8,10,36,' + night * 0.42 + ')'; ctx.fillRect(0, 0, W, H);
    if (eve > 0) epiDrawLanternGlow(night, W, gY, t);
    fwDraw(); if (typeof fwDrawCharge === 'function') fwDrawCharge();
  }
  E.notes.forEach(n => { if (n.t < 0) return; ctx.globalAlpha = Math.max(0, 1 - n.t / 80); ctx.fillStyle = n.c; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(n.s, n.x, n.y); ctx.globalAlpha = 1; });
  drawParticles();
  if (s && s.act === 'build' && S.t < 200) {      // time passes
    const a = Math.min(1, S.t / 30, (200 - S.t) / 30);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.fillStyle = '#fff8e8'; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 4;
    fitFont('SEASONS LATER', 26, W - 40); ctx.strokeText('SEASONS LATER', W / 2, gY * 0.3); ctx.fillText('SEASONS LATER', W / 2, gY * 0.3); ctx.restore();
  }
}
// the ruins of the castle, painted once per size: hills, the broken keep, burned towers and walls, rubble
let epiRuinsCache = null;
function epiRuinsLayer(W, gY) {
  if (epiRuinsCache && epiRuinsCache.w === W && epiRuinsCache.h === gY) return epiRuinsCache.c;
  const c = document.createElement('canvas'); c.width = W; c.height = gY;
  const g = c.getContext('2d');
  // far hills
  [['#8a8aa8', 0.62, 40], ['#6a7088', 0.72, 30]].forEach((q, j) => {
    g.fillStyle = q[0]; g.beginPath(); g.moveTo(0, gY);
    for (let x = 0; x <= W; x += 8) g.lineTo(x, gY * q[1] - Math.sin(x * 0.012 + j * 2) * q[2] - Math.sin(x * 0.031 + j) * q[2] * 0.4);
    g.lineTo(W, gY); g.fill();
  });
  // the broken keep, far off
  g.fillStyle = '#5a5a70';
  g.fillRect(W * 0.52, gY * 0.42, W * 0.16, gY * 0.4); g.fillRect(W * 0.48, gY * 0.5, W * 0.06, gY * 0.3); g.fillRect(W * 0.66, gY * 0.46, W * 0.05, gY * 0.3);
  g.beginPath(); g.moveTo(W * 0.52, gY * 0.42); for (let i = 0; i <= 8; i++) g.lineTo(W * (0.52 + i * 0.02), gY * (0.42 - (i % 2 ? 0.04 : 0) - hash2(i, 730) * 0.05)); g.lineTo(W * 0.68, gY * 0.42); g.fill();
  g.fillStyle = '#3a3a4a'; for (let i = 0; i < 5; i++) g.fillRect(W * (0.545 + i * 0.024), gY * 0.5, 4, 10);
  // a great breach torn through it, where the colossus broke out
  g.fillStyle = '#8a8aa8'; g.beginPath(); g.moveTo(W * 0.57, gY * 0.82); g.lineTo(W * 0.56, gY * 0.66); g.lineTo(W * 0.59, gY * 0.6); g.lineTo(W * 0.62, gY * 0.63); g.lineTo(W * 0.64, gY * 0.7); g.lineTo(W * 0.63, gY * 0.82); g.fill();
  g.fillStyle = '#6a7088'; g.fillRect(W * 0.555, gY * 0.78, W * 0.09, gY * 0.04);
  // the towers the broodmates perch on, burned and broken, and the walls between them
  const tower = (x, top, w) => {
    const base = gY - 4;
    g.fillStyle = '#6e6a70'; g.fillRect(x - w / 2, top, w, base - top);
    g.fillStyle = '#58545c'; g.fillRect(x + w * 0.18, top, w * 0.32, base - top);
    g.strokeStyle = 'rgba(40,36,44,0.5)'; g.lineWidth = 1;
    for (let y = top + 8; y < base; y += 9) { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.stroke(); for (let k = 0; k < 4; k++) { const bx = x - w / 2 + ((k + (y / 9 % 2) * 0.5) * w / 3.5); g.beginPath(); g.moveTo(bx, y); g.lineTo(bx, y + 9); g.stroke(); } }
    g.fillStyle = '#1a161c'; [0.3, 0.55].forEach(f => { const wy = top + (base - top) * f; g.fillRect(x - 5, wy, 10, 14); g.beginPath(); g.arc(x, wy, 5, Math.PI, 0); g.fill(); });
    // scorch and a jagged broken top
    const sg = g.createLinearGradient(0, top, 0, top + 60); sg.addColorStop(0, 'rgba(20,16,20,0.75)'); sg.addColorStop(1, 'rgba(20,16,20,0)'); g.fillStyle = sg; g.fillRect(x - w / 2, top, w, 60);
    g.fillStyle = '#6e6a70'; g.beginPath(); g.moveTo(x - w / 2, top + 2);
    for (let i = 0; i <= 6; i++) g.lineTo(x - w / 2 + i * w / 6, top - (i % 2 ? 8 : 2) - hash2(i, x | 0) * 8);
    g.lineTo(x + w / 2, top + 2); g.fill();
  };
  epiBroodSpots().forEach((q, i) => tower(q.x, q.y + 22, [46, 54, 44, 56, 40][i]));
  g.fillStyle = '#625e66';
  [[0.12, 0.26, 60], [0.46, 0.6, 70], [0.66, 0.88, 56]].forEach(q => {
    g.beginPath(); g.moveTo(W * q[0], gY - 4);
    for (let i = 0; i <= 10; i++) g.lineTo(W * (q[0] + (q[1] - q[0]) * i / 10), gY - 4 - q[2] * (0.4 + 0.6 * hash2(i, q[2])));
    g.lineTo(W * q[1], gY - 4); g.fill();
  });
  // fallen blocks and rubble
  for (let i = 0; i < 18; i++) { const x = hash2(i, 740) * W, s = 6 + hash2(i, 741) * 12; g.fillStyle = i % 2 ? '#77737a' : '#5e5a62'; g.save(); g.translate(x, gY - 6 - s / 2); g.rotate((hash2(i, 742) - 0.5) * 0.8); g.fillRect(-s, -s / 2, s * 2, s); g.restore(); }
  epiRuinsCache = { c: c, w: W, h: gY };
  return c;
}
// the wood coming back over the ruins: ivy up the towers, trees out of the rubble, flowers everywhere
// (front false: what grows on the ruins, behind the people; true: the flowers on the ground in front)
function epiDrawGrowth(k, W, gY, t, front) {
  ctx.save();
  if (!front) {
    epiBroodSpots().forEach((q, i) => {
      const top = q.y + 22, base = gY - 4, h = (base - top) * Math.min(1, k * 1.3);
      ctx.strokeStyle = '#2f7a34'; ctx.lineWidth = 3;
      for (let v = 0; v < 3; v++) {
        const x0 = q.x - 16 + v * 14; ctx.beginPath(); ctx.moveTo(x0, base);
        for (let y = 0; y <= h; y += 8) ctx.lineTo(x0 + Math.sin(y * 0.08 + v + i) * 6, base - y); ctx.stroke();
        for (let y = 6; y < h; y += 10) { ctx.fillStyle = (y + v) % 3 ? '#3f9a44' : '#5ab85a'; ctx.beginPath(); ctx.ellipse(x0 + Math.sin(y * 0.08 + v + i) * 6 + (y % 20 ? 4 : -4), base - y, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill(); }
      }
    });
    // trees standing up out of the rubble, in blossom
    [[0.2, 1], [0.37, 0.8], [0.74, 1.1], [0.97, 0.9]].forEach((q, i) => {
      const g2 = Math.max(0, Math.min(1, (k - i * 0.12) / 0.6)); if (g2 <= 0) return;
      const x = W * q[0], h = 120 * q[1] * g2, r = 46 * q[1] * g2;
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(x - 5 * q[1], gY - 6 - h, 10 * q[1], h);
      ctx.fillStyle = '#4a2e1a'; ctx.fillRect(x - 5 * q[1], gY - 6 - h, 3, h);
      [[0, 0, 1], [-0.6, 0.25, 0.7], [0.6, 0.2, 0.75]].forEach(c => { ctx.fillStyle = '#3f8a3a'; ctx.beginPath(); ctx.arc(x + c[0] * r, gY - 6 - h + c[1] * r, r * c[2], 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#5aa84a'; ctx.beginPath(); ctx.arc(x - r * 0.25, gY - 6 - h - r * 0.25, r * 0.5, 0, Math.PI * 2); ctx.fill();
      const bl = ['#ffb8d0', '#ffffff', '#ffe070', '#e8c0ff'][i];
      for (let j = 0; j < 24 * g2; j++) { ctx.fillStyle = bl; ctx.fillRect(x + (hash2(j, i + 750) - 0.5) * r * 1.9, gY - 6 - h + (hash2(j, i + 751) - 0.6) * r * 1.4, 3, 3); }
    });
  }
  // flowers over the ground and the rubble
  const cols = ['#ff7fbf', '#f1c40f', '#ffffff', '#b88aff', '#ff8a5a', '#7fd0ff'];
  const n = Math.floor((front ? 70 : 40) * k);
  for (let i = 0; i < n; i++) {
    const x = hash2(i, front ? 760 : 762) * W, y = front ? gY - 2 - hash2(i, 761) * 10 : gY - 10 - hash2(i, 763) * 40, sw = Math.sin(t * 0.04 + i) * 1.2;
    ctx.fillStyle = '#3f8a3a'; ctx.fillRect(x, y, 1.5, 6);
    ctx.fillStyle = cols[i % cols.length]; ctx.beginPath(); ctx.arc(x + sw, y, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe070'; ctx.fillRect(x + sw - 0.8, y - 0.8, 1.6, 1.6);
  }
  ctx.restore();
}
// garden rows and fences on the ground between the cottages, once they have settled
function epiDrawFields(k, W, gY, t) {
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5);
  [[0.15, 0.24, '#6ab848'], [0.58, 0.64, '#d8c060'], [0.74, 0.82, '#8ac850']].forEach((q, i) => {
    const x0 = W * q[0], x1 = W * q[1];
    ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x0, gY - 5, x1 - x0, 3);
    for (let x = x0 + 3; x < x1 - 2; x += 5) { const h = 4 + Math.sin(x * 0.7) * 1.5 + k * 3; ctx.fillStyle = q[2]; ctx.fillRect(x, gY - 5 - h, 2, h); }
    ctx.fillStyle = '#8a6a40'; for (let x = x0; x <= x1; x += 9) ctx.fillRect(x, gY - 13, 1.6, 10); ctx.fillRect(x0, gY - 11, x1 - x0, 1.4);
  });
  ctx.restore();
}
// a cottage among the ruins: whitewash and timber, a thatched roof, smoke from the chimney (k: how far it is built)
function epiDrawCottage(x, base, sc, roof, k, t, i) {
  ctx.save(); ctx.translate(x, base); ctx.scale(sc, sc);
  const w = 44, h = 26 * Math.min(1, k * 1.6);
  ctx.fillStyle = '#efe6d2'; ctx.fillRect(-w / 2, -h, w, h);
  ctx.fillStyle = '#6a4424'; ctx.fillRect(-w / 2, -h, 3, h); ctx.fillRect(w / 2 - 3, -h, 3, h); ctx.fillRect(-w / 2, -h, w, 3); ctx.fillRect(-2, -h, 3, h);
  if (k > 0.5) {
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(-12, -16, 8, 16);
    ctx.fillStyle = '#ffd88a'; ctx.fillRect(6, -18, 8, 7); ctx.fillStyle = '#6a4424'; ctx.fillRect(9.5, -18, 1, 7);
    const rk = Math.min(1, (k - 0.5) * 2);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(-w / 2 - 6, -h); ctx.lineTo(0, -h - 24 * rk); ctx.lineTo(w / 2 + 6, -h); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,30,0.5)'; ctx.lineWidth = 1; for (let j = 1; j < 5; j++) { ctx.beginPath(); ctx.moveTo(-w / 2 - 6 + j * 3, -h - j * 4.4 * rk); ctx.lineTo(w / 2 + 6 - j * 3, -h - j * 4.4 * rk); ctx.stroke(); }
    if (rk >= 1) {
      ctx.fillStyle = '#77737a'; ctx.fillRect(10, -h - 22, 6, 12);
      for (let j = 0; j < 4; j++) { const q = ((t * 0.01 + j / 4 + i * 0.2) % 1); ctx.fillStyle = 'rgba(235,235,240,' + 0.5 * (1 - q) + ')'; ctx.beginPath(); ctx.arc(13 + q * 10 + Math.sin(q * 6) * 3, -h - 24 - q * 34, 3 + q * 6, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  ctx.restore();
}
// bunting and lanterns strung between the ruined towers for the festival
function epiDrawBunting(k, W, gY, t) {
  const sp = epiBroodSpots().slice().sort((a, b) => a.x - b.x), cols = ['#e74c3c', '#f1c40f', '#3498db', '#9b59b6', '#2ecc71', '#ff7fbf'];
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5);
  for (let i = 0; i < sp.length - 1; i++) {
    const a = sp[i], b = sp[i + 1], y0 = a.y + 30, y1 = b.y + 30, my = Math.max(y0, y1) + 40;
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, y0); ctx.quadraticCurveTo((a.x + b.x) / 2, my, b.x, y1); ctx.stroke();
    for (let j = 1; j < 9; j++) {
      const q = j / 9, x = (1 - q) * (1 - q) * a.x + 2 * q * (1 - q) * (a.x + b.x) / 2 + q * q * b.x, y = (1 - q) * (1 - q) * y0 + 2 * q * (1 - q) * my + q * q * y1;
      if (j % 3 === 0) { retGlow(x, y + 6, 16, '255,200,110', 0.5 + 0.2 * Math.sin(t * 0.1 + j)); ctx.fillStyle = '#ffcc66'; ctx.fillRect(x - 3, y + 2, 6, 8); }
      else { ctx.fillStyle = cols[(i + j) % cols.length]; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 9); ctx.fill(); }
    }
  }
  ctx.restore();
}
// the bunting's lanterns, glowing again over the dark of the fireworks night
function epiDrawLanternGlow(k, W, gY, t) {
  const sp = epiBroodSpots().slice().sort((a, b) => a.x - b.x);
  for (let i = 0; i < sp.length - 1; i++) {
    const a = sp[i], b = sp[i + 1], y0 = a.y + 30, y1 = b.y + 30, my = Math.max(y0, y1) + 40;
    for (let j = 3; j < 9; j += 3) {
      const q = j / 9, x = (1 - q) * (1 - q) * a.x + 2 * q * (1 - q) * (a.x + b.x) / 2 + q * q * b.x, y = (1 - q) * (1 - q) * y0 + 2 * q * (1 - q) * my + q * q * y1;
      retGlow(x, y + 6, 22, '255,190,100', k * (0.55 + 0.2 * Math.sin(t * 0.1 + j))); ctx.fillStyle = '#ffd27a'; ctx.fillRect(x - 3, y + 2, 6, 8);
    }
  }
}
// the new maypole, with dancers going round it
function epiDrawMaypole(E, W, gY, t) {
  const x = W * 0.55, top = gY - 150, R = 44, rib = ['#e74c3c', '#f1c40f', '#3498db', '#9b59b6', '#2ecc71', '#ff7fbf'];
  if (!E.dancers) E.dancers = [0, 1, 2, 3, 4, 5].map(i => proPerson({ phase: i * Math.PI / 3, scale: 1.25 }));
  const ds = E.dancers.map((d, i) => { const a = t * 0.03 + d.phase; return { d: d, a: a, x: x + Math.cos(a) * R, depth: Math.sin(a), i: i }; });
  const dancer = q => {
    const hop = Math.abs(Math.sin(t * 0.18 + q.i)) * 4, fy = gY - 2 + q.depth * 5 - hop;
    q.d.dir = -Math.sin(q.a) >= 0 ? 1 : -1; q.d.wave = true; q.d.scale = 1.2 + q.depth * 0.1;
    drawProPerson(q.d, q.x, fy, Math.sin(t * 0.4 + q.i) * 2, 0); q.d.wave = false;
    ctx.strokeStyle = rib[q.i % rib.length]; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, top + 4); ctx.quadraticCurveTo((x + q.x) / 2, (top + fy - 36) / 2 + 12, q.x, fy - 36 * q.d.scale); ctx.stroke();
  };
  ctx.save(); ctx.globalAlpha = Math.min(1, E.fest * 1.5);
  ds.filter(q => q.depth < 0).forEach(dancer);
  ctx.fillStyle = '#7a5230'; ctx.fillRect(x - 3, top, 6, gY - top); ctx.fillStyle = '#9a6a40'; ctx.fillRect(x - 3, top, 2, gY - top);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ctx.fillStyle = rib[i % rib.length]; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 8, top + 4 + Math.sin(a) * 3, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(x, top - 2, 3.5, 0, Math.PI * 2); ctx.fill();
  ds.filter(q => q.depth >= 0).forEach(dancer);
  ctx.restore();
}
// the old crown: gold with red stones (once it is set down, flowers grow up round it)
function epiDrawCrown(x, y, sc, t, grow) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (grow !== undefined) { ctx.fillStyle = '#77737a'; ctx.fillRect(-14, 6, 28, 16); ctx.fillStyle = '#5e5a62'; ctx.fillRect(-14, 18, 28, 4); }
  ctx.fillStyle = '#c9961a'; ctx.fillRect(-10, 0, 20, 6);
  ctx.fillStyle = '#f1c40f'; ctx.fillRect(-10, -1, 20, 5);
  [-10, -4, 2, 8].forEach((q, i) => { ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(q + 1, -8 - (i % 2) * 3); ctx.lineTo(q + 2, 0); ctx.fill(); });
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-6, 0.5, 3, 3); ctx.fillRect(3, 0.5, 3, 3); ctx.fillStyle = '#3498db'; ctx.fillRect(-1, 0.5, 2.5, 3);
  if (Math.sin(t * 0.06) > 0.8) { ctx.fillStyle = '#ffffff'; ctx.fillRect(5, -6, 2, 2); }
  if (grow > 0) { const cols = ['#ff7fbf', '#ffffff', '#f1c40f']; for (let i = 0; i < 9 * grow; i++) { ctx.fillStyle = '#3f8a3a'; ctx.fillRect(-14 + i * 3.4, 4 - (i % 3) * 3, 1.4, 8); ctx.fillStyle = cols[i % 3]; ctx.beginPath(); ctx.arc(-14 + i * 3.4, 3 - (i % 3) * 3, 2.2, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
}
// Gren, Gemma and the villagers: walking in, standing, kneeling, Gemma bringing the crown, and dancing at the festival
function epiDrawVillagers(E, S, s, W, gY, t) {
  const fest = E.fest > 0;
  E.vill.slice().sort((a, b) => a.row - b.row).forEach((v, i) => {
    let x = v.x, kneel = v.who === 'gemma' && E.crown > 0 ? 0 : E.kneel;
    if (v.who === 'gemma' && E.crown > 0) {   // she brings the crown to Sarai, and goes back when it is set down
      const back = E.crownSet;
      x = v.tx + (W * 0.37 - v.tx) * forEase(E.crown) * (1 - forEase(back));
    }
    const fy = gY - (v.row ? 0 : 10) - (fest ? Math.abs(Math.sin(t * 0.15 + v.ph)) * 5 : 0) - (E.cheer > 0 ? Math.abs(Math.sin(t * 0.3 + v.ph)) * 6 * E.cheer : 0);
    v.p.dir = -1; v.p.wave = fest || (S && s && s.act === 'kneel' && v.row === 0) || (s && s.say === 'VILL');
    ctx.save();
    if (kneel > 0) { ctx.translate(x, fy); ctx.scale(1, 1 - 0.3 * kneel); ctx.translate(-x, -fy); }
    drawProPerson(v.p, x, fy, v.walk ? Math.sin(t * 0.3 + v.ph) * 3 : 0, v.p.wave ? Math.sin(t * 0.25 + v.ph) : 0);
    ctx.restore();
    v.p.wave = false;
    if (v.who === 'gemma' && E.crown > 0 && E.crownSet < 0.5) epiDrawCrown(x - 14, fy - 46 * v.p.scale, 0.8, t);
  });
}

// the painted portraits for the dragon queen, the dragon king and the villagers
const epiPortraits = {};
function epiPortrait(who) {
  if (epiPortraits[who]) return epiPortraits[who];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  if (who === 'RIDQ' || who === 'RIDK') {
    const q = who === 'RIDQ', bg = g.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, q ? '#f0a8a0' : '#8ab8ff'); bg.addColorStop(1, q ? '#ffd8a0' : '#e8eeff'); g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
    // the dragon's neck behind, and the rider's cloak
    R(0, 70, 40, 58, q ? '#3fae5a' : '#3f6ad8'); R(0, 70, 40, 6, q ? '#1f6a34' : '#1f3a8a');
    R(24, 92, 84, 36, q ? '#c0392b' : '#e8c55a'); R(24, 92, 84, 6, q ? '#8a2a1e' : '#b8952a');
    const skin = q ? '#c58c64' : '#e8c0a0', hair = q ? '#2a1a10' : '#d8d0c0';
    R(42, 38, 46, 54, skin); R(42, 38, 8, 54, q ? '#a8704a' : '#d0a888');
    R(38, 30, 54, 14, hair); R(36, 34, 10, q ? 64 : 26, hair); R(84, 34, 10, q ? 64 : 26, hair);
    if (!q) { R(46, 76, 38, 22, hair); R(52, 96, 26, 10, hair); }
    R(50, 56, 10, 6, '#ffffff'); R(70, 56, 10, 6, '#ffffff'); R(53, 57, 5, 5, '#2a2a2a'); R(73, 57, 5, 5, '#2a2a2a');
    R(48, 50, 14, 3, hair); R(68, 50, 14, 3, hair); R(62, 62, 5, 10, q ? '#a8704a' : '#d0a888');
    R(56, 78, 18, 3, q ? '#a83a3a' : '#a87060');
    // the crown
    R(38, 18, 54, 12, '#f1c40f'); R(38, 26, 54, 4, '#c9961a');
    [38, 50, 62, 74, 86].forEach((x, i) => R(x, 8 + (i % 2) * 4, 6, 12, '#f1c40f'));
    R(48, 21, 6, 6, '#c0392b'); R(62, 21, 6, 6, '#3498db'); R(76, 21, 6, 6, '#2ecc71');
  } else {
    const bg = g.createLinearGradient(0, 0, 0, 128); bg.addColorStop(0, '#bfe2ff'); bg.addColorStop(1, '#8ab848'); g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
    // three faces: a woman, an old man, a child
    const face = (x, y, s, skin, hair, beard, tunic) => {
      R(x - 14 * s, y + 18 * s, 28 * s, 30 * s, tunic);
      R(x - 10 * s, y - 10 * s, 20 * s, 26 * s, skin);
      R(x - 11 * s, y - 14 * s, 22 * s, 7 * s, hair);
      R(x - 6 * s, y, 4 * s, 4 * s, '#2a2a2a'); R(x + 2 * s, y, 4 * s, 4 * s, '#2a2a2a');
      if (beard) R(x - 10 * s, y + 8 * s, 20 * s, 10 * s, beard); else R(x - 4 * s, y + 9 * s, 8 * s, 2 * s, '#a85a50');
    };
    face(30, 58, 1.1, '#e2b48c', '#6a4522', null, '#4a6f8c');
    face(96, 54, 1.15, '#d9a07a', '#e0e0e0', '#e8e8e8', '#7a5a30');
    face(64, 76, 0.85, '#f0c8a8', '#b8431f', null, '#c0392b');
  }
  epiPortraits[who] = c;
  return c;
}

// ---- the flight over the renewed kingdom (epilogue.js, epiStartFlight()) ----
function epiDrawFlight(E, F, W, H, gY, t) {
  drawSunnyBackdrop();
  ctx.drawImage(epiFlyFar(W, gY), -((F.sx * 0.3) % 900), 0); ctx.drawImage(epiFlyFar(W, gY), 900 - ((F.sx * 0.3) % 900), 0);
  // his broodmates, flying with them high up, and their riders waving
  const bk = Math.min(1, Math.max(0, (F.time - 7) / 3));
  if (bk > 0) EPI_BROOD.forEach((B, i) => {
    const x = W * (0.3 + i * 0.14) + Math.sin(F.t * 0.011 + i * 1.7) * 26 - (1 - forEase(bk)) * W * 0.9, y = 46 + (i % 3) * 30 + Math.sin(F.t * 0.03 + i) * 8;
    drawBroodDragon(x, y, 0.5, B.pal, (F.t + i * 11) % 34 === 0, 1, 0, B.rider, 20 + i);
  });
  // the things in the world, far ones first
  F.ents.forEach(e => {
    const x = e.wx - F.sx; if (x > W + 60 || x + e.w < -60) return;
    const base = epiFlyGround(x + e.w / 2);
    if (e.k === 'ruin') epiFlyDrawRuin(x, base, e.w, e.h, e.seed, t);
    else if (e.k === 'arch') epiFlyDrawArch(x, base, e.w, e.h, e.seed, t);
    else if (e.k === 'cottage') { epiDrawCottage(x, base + 2, e.sc, e.roof, 1, t, e.seed); }
    else if (e.k === 'garden') epiFlyDrawGarden(x, base, e.w);
    else if (e.k === 'gold') drawDryad(x + 30, base + 4, gY * 0.3, 'aspen', { t: t, ph: 1, raise: 0.5 + 0.3 * Math.sin(t * 0.08) });
    else if (e.k === 'fest') epiFlyDrawFest(E, F, x, base, e, t);
  });
  // the ground
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, epiFlyGround(x));
  ctx.lineTo(W, H); ctx.closePath();
  const gg = ctx.createLinearGradient(0, gY - 60, 0, H); gg.addColorStop(0, '#5fb446'); gg.addColorStop(0.35, '#4a9a38'); gg.addColorStop(1, '#2e6a24');
  ctx.fillStyle = gg; ctx.fill();
  ctx.fillStyle = '#7fd05a'; for (let x = 0; x <= W; x += 8) ctx.fillRect(x, epiFlyGround(x) - 1, 8, 2);
  const cols = ['#ff7fbf', '#ffe14d', '#ffffff', '#c77dff', '#ff9a5a'];
  for (let i = -2; i < W / 14 + 2; i++) {
    const wx = Math.floor(F.sx / 14) + i, x = wx * 14 - F.sx + hash2(wx, 31) * 10, y = epiFlyGround(x) + 4 + hash2(wx, 32) * 18;
    ctx.fillStyle = cols[Math.floor(hash2(wx, 33) * 5)]; ctx.fillRect(x, y, 2.5, 2.5);
  }
  // people and sheep on the ground
  F.ents.forEach(e => {
    const x = e.wx - F.sx; if (x > W + 60 || x + e.w < -60) return;
    if (e.k === 'crowd') e.people.forEach((p, i) => {
      const px = x + i * 17, fy = epiFlyGround(px) + 4, wave = Math.abs(dragon.x - px) < 120 || e.jump > 0;
      const hop = e.jump > 0 ? Math.abs(Math.sin(e.jump * 0.25 + i)) * 7 : 0;
      p.dir = dragon.x < px ? -1 : 1;
      drawProPerson(p, px, fy - hop, 0, wave ? Math.sin(t * 0.3 + i) * 1 + 1 : 0);
    });
    if (e.k === 'sheep') e.flock.forEach(s => { s.x = x + s.dx; drawSheep(s, epiFlyGround(s.x) + 3); });
  });
  if (F.owl) drawOwlbear(F.owl.x, epiFlyGround(F.owl.x) + 14, 0.55, { pose: 'run', run: F.t * 0.3, t: t, face: 1, roar: 0, cubs: true });
  // petal rings round him: the far half behind, the near half in front
  const keep = pro; pro = { rings: F.rings, petalBits: F.petals };
  drawProRings(false); drawDragon(dragon.x, dragon.y); drawProRings(true);
  pro = keep;
  drawParticles();
}
// distant ruins on the hills, grown over: painted once
let epiFlyFarCache = null;
function epiFlyFar(W, gY) {
  if (epiFlyFarCache && epiFlyFarCache.h === gY) return epiFlyFarCache.c;
  const c = document.createElement('canvas'); c.width = 900; c.height = gY;
  const g = c.getContext('2d');
  for (let i = 0; i < 9; i++) {
    const x = i * 100 + hash2(i, 51) * 40, h = 50 + hash2(i, 52) * 90, w = 22 + hash2(i, 53) * 20, b = gY - 60 - hash2(i, 54) * 20;
    g.fillStyle = '#9cb8b4'; g.fillRect(x, b - h, w, h);
    g.fillStyle = '#9cb8b4'; for (let j = 0; j < 3; j++) g.fillRect(x + j * w / 3, b - h - 6 - hash2(i * 3 + j, 55) * 10, w / 3 - 2, 10);
    g.fillStyle = '#82ae90'; for (let j = 0; j < 5; j++) { const vy = b - h + 8 + hash2(i, 60 + j) * h * 0.8; g.beginPath(); g.ellipse(x + hash2(i, 70 + j) * w, vy, 5, 3, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#86b48e'; g.beginPath(); g.arc(x + w * 0.6, b - h - 12, 8, 0, Math.PI * 2); g.arc(x + w * 0.6 - 7, b - h - 7, 6, 0, Math.PI * 2); g.fill();
  }
  epiFlyFarCache = { c: c, h: gY };
  return c;
}
// a ruined tower of the castle, broken off at the top, with ivy, flowers and a young tree on it
function epiFlyDrawRuin(x, base, w, h, seed, t) {
  const top = base - h;
  ctx.fillStyle = '#9a96a0'; ctx.fillRect(x, top, w, h + 8);
  ctx.fillStyle = '#86828c';
  for (let y = top + 6, r = 0; y < base; y += 12, r++) for (let bx = x + (r % 2 ? -8 : 0); bx < x + w; bx += 18) ctx.fillRect(Math.max(x, bx), y, Math.min(16, x + w - Math.max(x, bx)), 1.5);
  ctx.fillStyle = '#b4b0ba'; ctx.fillRect(x, top, 4, h + 8);
  // the broken top
  ctx.fillStyle = '#9a96a0'; ctx.beginPath(); ctx.moveTo(x, top);
  for (let i = 0; i <= 5; i++) ctx.lineTo(x + w * i / 5, top - 6 - hash2(seed, i) * 18);
  ctx.lineTo(x + w, top); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a2630'; ctx.fillRect(x + w * 0.42, top + h * 0.28, 6, 16); ctx.beginPath(); ctx.arc(x + w * 0.42 + 3, top + h * 0.28, 3, Math.PI, 0); ctx.fill();
  // ivy down its face
  ctx.strokeStyle = '#3a7a30'; ctx.lineWidth = 2;
  for (let v = 0; v < 3; v++) {
    const vx = x + 6 + hash2(seed, 10 + v) * (w - 12), len = h * (0.4 + hash2(seed, 20 + v) * 0.55);
    ctx.beginPath(); ctx.moveTo(vx, top - 4); for (let y = 0; y < len; y += 10) ctx.lineTo(vx + Math.sin((y + v * 30) * 0.08) * 4, top + y); ctx.stroke();
    ctx.fillStyle = '#4e9a3a'; for (let y = 6; y < len; y += 9) { ctx.beginPath(); ctx.ellipse(vx + Math.sin((y + v * 30) * 0.08) * 4 + (y % 18 ? 4 : -4), top + y, 4, 2.6, 0.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = v % 2 ? '#ff8fc8' : '#ffe14d'; for (let y = 14; y < len; y += 27) ctx.fillRect(vx + 3, top + y, 3, 3);
  }
  // a young tree in blossom on the broken top
  const tx = x + w * (0.3 + hash2(seed, 40) * 0.4), ty = top - 10;
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(tx - 2, ty - 18, 4, 18);
  ctx.fillStyle = '#5aa844'; ctx.beginPath(); ctx.arc(tx, ty - 24, 14, 0, Math.PI * 2); ctx.arc(tx - 10, ty - 16, 10, 0, Math.PI * 2); ctx.arc(tx + 10, ty - 17, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffc0dc'; for (let i = 0; i < 8; i++) ctx.fillRect(tx - 14 + hash2(seed, 50 + i) * 28, ty - 34 + hash2(seed, 60 + i) * 22, 3, 3);
}
// an archway of the old walls: two piers and a round arch, grown over
function epiFlyDrawArch(x, base, w, h, seed, t) {
  const top = base - h, ix = x + 30, iw = w - 60, spring = top + 34 + iw / 2;
  ctx.fillStyle = '#a29ea8';
  ctx.beginPath(); ctx.moveTo(x, base + 8); ctx.lineTo(x, top); ctx.lineTo(x + w, top); ctx.lineTo(x + w, base + 8); ctx.lineTo(ix + iw, base + 8);
  ctx.lineTo(ix + iw, spring); ctx.arc(ix + iw / 2, spring, iw / 2, 0, Math.PI, true); ctx.lineTo(ix, base + 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7e7a86'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ix + iw / 2, spring, iw / 2 + 6, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#88848e'; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; ctx.fillRect(ix + iw / 2 + Math.cos(a) * (iw / 2 + 3) - 1, spring + Math.sin(a) * (iw / 2 + 3) - 3, 2, 6); }
  ctx.fillStyle = '#a29ea8'; for (let i = 0; i < 6; i++) ctx.fillRect(x + i * w / 6, top - 8, w / 6 - 5, 9);   // its battlements
  // ivy and flowers hanging from the arch
  for (let i = 0; i < 7; i++) {
    const vx = ix + 6 + i * (iw - 12) / 6, a = Math.acos(Math.max(-1, Math.min(1, (vx - ix - iw / 2) / (iw / 2)))), vy = spring - Math.sin(a) * iw / 2, len = 18 + hash2(seed, i) * 30;
    ctx.strokeStyle = '#3a7a30'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(vx, vy); ctx.quadraticCurveTo(vx + Math.sin(t * 0.03 + i) * 4, vy + len / 2, vx, vy + len); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#ff8fc8' : '#fff2a0'; ctx.beginPath(); ctx.arc(vx, vy + len, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#4e9a3a'; [x + 8, x + w - 10].forEach(px => { for (let y = top + 20; y < base; y += 14) { ctx.beginPath(); ctx.ellipse(px + Math.sin(y * 0.1) * 4, y, 6, 3.2, 0.4, 0, Math.PI * 2); ctx.fill(); } });
}
function epiFlyDrawGarden(x, base, w) {
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x, base - 3, w, 3);
  for (let i = 3; i < w - 2; i += 6) { ctx.fillStyle = i % 12 ? '#6ab848' : '#d8c060'; ctx.fillRect(x + i, base - 9 - (i % 4), 2, 7 + (i % 4)); }
  ctx.fillStyle = '#8a6a40'; for (let i = 0; i <= w; i += 10) ctx.fillRect(x + i, base - 13, 1.6, 11); ctx.fillRect(x, base - 11, w, 1.4);
}
// the festival courtyard: an old paved court among the ruins, a maypole, bunting, the dancers; LAND HERE
function epiFlyDrawFest(E, F, x, base, e, t) {
  const top = base - e.h, cx = x + e.w / 2;
  ctx.fillStyle = '#b8b2a6'; ctx.fillRect(x, top, e.w, e.h + 8);
  ctx.fillStyle = '#d4cec2'; ctx.fillRect(x - 4, top - 6, e.w + 8, 8);
  ctx.fillStyle = '#9e988c'; for (let i = 0; i < e.w; i += 22) ctx.fillRect(x + i, top + 6, 1.5, e.h);
  ctx.fillStyle = '#4e9a3a'; for (let i = 0; i < e.w; i += 9) { ctx.beginPath(); ctx.ellipse(x + i, top - 5, 5, 2.4, 0, 0, Math.PI * 2); ctx.fill(); }
  // broken pillars at its corners, with bunting between them and the pole
  [x + 6, x + e.w - 20].forEach(px => { ctx.fillStyle = '#a29ea8'; ctx.fillRect(px, top - 70, 14, 70); ctx.fillStyle = '#4e9a3a'; ctx.fillRect(px - 2, top - 74, 18, 6); });
  const bc = ['#ff6fae', '#ffd23f', '#7fd0ff', '#b8ff9a', '#d8b8ff'];
  [[x + 13, top - 70, cx, top - 110], [cx, top - 110, x + e.w - 13, top - 70]].forEach(q => {
    ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo((q[0] + q[2]) / 2, (q[1] + q[3]) / 2 + 16, q[2], q[3]); ctx.stroke();
    for (let i = 1; i < 8; i++) { const k = i / 8, bx = q[0] + (q[2] - q[0]) * k, by = q[1] + (q[3] - q[1]) * k + Math.sin(k * Math.PI) * 8; ctx.fillStyle = bc[i % 5]; ctx.beginPath(); ctx.moveTo(bx - 4, by); ctx.lineTo(bx + 4, by); ctx.lineTo(bx, by + 8); ctx.fill(); }
  });
  ctx.fillStyle = '#e8d8b8'; ctx.fillRect(cx - 3, top - 112, 6, 112);
  ctx.fillStyle = '#ff8fc8'; ctx.beginPath(); ctx.arc(cx, top - 114, 7, 0, Math.PI * 2); ctx.fill();
  // ribbons and dancers going round it
  for (let i = 0; i < 6; i++) {
    const a = t * 0.04 + i / 6 * Math.PI * 2, dx = cx + Math.cos(a) * e.w * 0.3, depth = Math.sin(a);
    ctx.strokeStyle = bc[i % 5]; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, top - 108); ctx.lineTo(dx, top - 26); ctx.stroke();
    if (!e.dancers) e.dancers = Array.from({ length: 6 }, () => { const p = proPerson({ dir: 1 }); p.scale = 1.15; return p; });
    const p = e.dancers[i]; p.dir = Math.cos(a + Math.PI / 2) > 0 ? 1 : -1;
    drawProPerson(p, dx, top - 2 + depth * 2, Math.sin(t * 0.3 + i), 1);
  }
  // LAND HERE
  const ax = cx, ay = top - 160 - Math.abs(Math.sin(t / 13)) * 10;
  ctx.save(); ctx.fillStyle = '#ffe14d'; ctx.strokeStyle = '#5a3a00'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(ax - 12, ay); ctx.lineTo(ax + 12, ay); ctx.lineTo(ax + 12, ay + 10); ctx.lineTo(ax + 20, ay + 10); ctx.lineTo(ax, ay + 28); ctx.lineTo(ax - 20, ay + 10); ctx.lineTo(ax - 12, ay + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 13px "Proxima Nova", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeText('LAND HERE', ax, ay - 6); ctx.fillText('LAND HERE', ax, ay - 6);
  ctx.restore();
}
