// render-nave.js — Drawing for level 5's cathedral nave (logic in nave.js): two scrolling layers painted once
// per screen size (the far wall with lancet windows, the blue starry vault and dark aisle arches at 0.55 speed;
// the near clustered pillars, sconces, candelabras and the marble floor with its crimson carpet at full speed),
// live candle flames, beams of colored light, the pedestals, the marble angels (statues, waking, flying with
// flapping wings, raising and swinging their swords, cracking and glowing under his fire), the marble chunks,
// and the title card and the light at the end. Classic script: shares global scope with the other src/js files.

const naveLayerCache = {};
function naveLayers() {
  const W = width, H = height;
  const key = W + 'x' + H;
  if (naveLayerCache.key === key) return naveLayerCache;
  const gY = H - groundHeight;

  // ---- the far wall: one bay of the nave, tiling sideways ----
  const BW = Math.round(Math.max(230, H * 0.38));
  const back = document.createElement('canvas');
  back.width = BW; back.height = H;
  let c = back.getContext('2d');
  const bg = c.createLinearGradient(0, 0, 0, gY);
  bg.addColorStop(0, '#120d22'); bg.addColorStop(0.45, '#2a1d30'); bg.addColorStop(1, '#4a3424');
  c.fillStyle = bg;
  c.fillRect(0, 0, BW, H);
  c.strokeStyle = 'rgba(255,230,190,0.05)';
  c.lineWidth = 1;
  for (let y = 0; y < gY; y += 24) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(BW, y); c.stroke();
    for (let x = ((y / 24) % 2) * 25; x < BW; x += 50) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 24); c.stroke(); }
  }
  // the vault: a blue web of gold stars inside a pointed arch spanning the bay, golden ribs crossing it
  const vTop = 0, vBot = H * 0.17;
  c.save();
  c.beginPath();
  c.moveTo(0, vBot); c.lineTo(0, vTop); c.lineTo(BW, vTop); c.lineTo(BW, vBot);
  c.bezierCurveTo(BW, vBot - H * 0.08, BW * 0.62, vTop + 6, BW * 0.5, vTop + 4);
  c.bezierCurveTo(BW * 0.38, vTop + 6, 0, vBot - H * 0.08, 0, vBot);
  c.closePath();
  const web = c.createLinearGradient(0, 0, 0, vBot);
  web.addColorStop(0, '#1d2c66'); web.addColorStop(1, '#141c44');
  c.fillStyle = web;
  c.fill();
  c.clip();
  c.fillStyle = 'rgba(245,205,95,0.8)';
  for (let i = 0; i < 26; i++) c.fillRect(hash2(i, 51) * BW, hash2(i, 53) * vBot, 2, 2);
  c.restore();
  c.lineCap = 'round';
  const rib = (pts, w) => {
    c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    c.strokeStyle = '#6b4a12'; c.lineWidth = w + 4; c.stroke();
    c.strokeStyle = '#e2b34a'; c.lineWidth = w; c.stroke();
  };
  rib([0, vBot, BW * 0.12, vTop + 8, BW * 0.5, vTop + 4], 3);
  rib([BW, vBot, BW * 0.88, vTop + 8, BW * 0.5, vTop + 4], 3);
  rib([0, vBot, BW * 0.3, vBot * 0.45, BW * 0.5, vBot * 0.3], 2);
  rib([BW, vBot, BW * 0.7, vBot * 0.45, BW * 0.5, vBot * 0.3], 2);
  c.fillStyle = '#e2b34a';
  c.beginPath(); c.arc(BW * 0.5, vBot * 0.3, 5, 0, Math.PI * 2); c.fill();
  // the arch below the vault, framing the bay
  c.beginPath();
  c.moveTo(0, vBot + 2);
  c.bezierCurveTo(0, vBot - H * 0.06, BW * 0.3, vTop + 10, BW * 0.5, vTop + 8);
  c.bezierCurveTo(BW * 0.7, vTop + 10, BW, vBot - H * 0.06, BW, vBot + 2);
  c.strokeStyle = '#6b4a12'; c.lineWidth = 9; c.stroke();
  c.strokeStyle = '#ecc35c'; c.lineWidth = 4; c.stroke();
  // a gold string course under the windows
  const scY = H * 0.62;
  c.fillStyle = '#b8862a'; c.fillRect(0, scY, BW, 5);
  c.fillStyle = '#ecc35c'; c.fillRect(0, scY, BW, 2);
  // the tall lancet window in the middle of the bay
  const lw = BW * 0.36, lh = H * 0.36, lx = (BW - lw) / 2, ly = H * 0.22;
  drawLancet(c, lx, ly, lw, lh, 61);
  // the aisle behind the arcade: dark pointed openings
  const arcTop = scY + 14;
  gothicArchPath(c, BW * 0.14, arcTop, BW * 0.72, gY - arcTop);
  c.fillStyle = '#150e14';
  c.fill();
  c.lineWidth = 5; c.strokeStyle = '#a07a2a'; c.stroke();
  c.lineWidth = 1.5; c.strokeStyle = '#5a3e10'; c.stroke();
  // slim wall shafts at the bay edges (half of each on either side, so the bays join up)
  [0, BW].forEach(x => {
    const sg = c.createLinearGradient(x - 9, 0, x + 9, 0);
    sg.addColorStop(0, '#3a2e28'); sg.addColorStop(0.5, '#7c6a58'); sg.addColorStop(1, '#3a2e28');
    c.fillStyle = sg;
    c.fillRect(x - 9, vBot, 18, gY - vBot);
    c.fillStyle = '#d9a93a';
    c.fillRect(x - 12, vBot - 2, 24, 6);
    c.fillRect(x - 11, scY - 2, 22, 5);
  });

  // ---- the near layer: great clustered pillars, sconces, candelabras and the floor ----
  const FW = Math.round(BW * 1.55);
  const front = document.createElement('canvas');
  front.width = FW; front.height = H;
  c = front.getContext('2d');
  const candles = [];
  const px = FW * 0.5, pw = Math.max(30, W * 0.075);
  const pg = c.createLinearGradient(px - pw / 2, 0, px + pw / 2, 0);
  pg.addColorStop(0, '#3e322a'); pg.addColorStop(0.3, '#8c7a66'); pg.addColorStop(0.55, '#a8957e'); pg.addColorStop(1, '#2e241e');
  c.fillStyle = pg;
  c.fillRect(px - pw / 2, 0, pw, gY);
  c.fillStyle = 'rgba(0,0,0,0.25)';                       // the shafts of the cluster
  for (let i = 1; i < 4; i++) c.fillRect(px - pw / 2 + pw * i / 4 - 1, 0, 2, gY);
  c.fillStyle = '#d9a93a';
  [H * 0.16, H * 0.6].forEach(y => { c.fillRect(px - pw / 2 - 5, y, pw + 10, 8); c.fillStyle = '#ecc35c'; c.fillRect(px - pw / 2 - 5, y, pw + 10, 2); c.fillStyle = '#d9a93a'; });
  c.fillStyle = '#5a4a3c';                                  // the plinth
  c.fillRect(px - pw / 2 - 8, gY - 22, pw + 16, 22);
  c.fillStyle = '#d9a93a';
  c.fillRect(px - pw / 2 - 8, gY - 22, pw + 16, 3);
  // a sconce on the pillar
  const scy = H * 0.7;           // below the banner
  c.fillStyle = '#c9972c';
  c.fillRect(px - 14, scy, 28, 5);
  c.beginPath(); c.moveTo(px - 6, scy + 5); c.lineTo(px + 6, scy + 5); c.lineTo(px, scy + 16); c.closePath(); c.fill();
  [-8, 8].forEach(dx => {
    c.fillStyle = '#f3ead2';
    c.fillRect(px + dx - 3, scy - 13, 6, 13);
    candles.push({ x: px + dx, y: scy - 13, s: 4 });
  });
  // a tall candelabra standing between the pillars
  paintCandelabra(c, FW * 0.18, gY, H * 0.2, 3, candles);
  // the marble floor, with the crimson carpet running along it
  const fg = c.createLinearGradient(0, gY, 0, H);
  fg.addColorStop(0, '#6a543e'); fg.addColorStop(1, '#2e2016');
  c.fillStyle = fg;
  c.fillRect(0, gY, FW, H - gY);
  const tile = FW / 6;
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? 'rgba(15,8,4,0.3)' : 'rgba(255,240,220,0.05)';
    c.fillRect(i * tile, gY + 30, tile, H - gY - 30);
  }
  c.fillStyle = '#7a1018';
  c.fillRect(0, gY + 4, FW, 22);
  c.fillStyle = '#a0202a';
  c.fillRect(0, gY + 7, FW, 16);
  c.fillStyle = '#e2b34a';
  c.fillRect(0, gY + 4, FW, 3); c.fillRect(0, gY + 23, FW, 3);
  c.fillStyle = 'rgba(226,179,74,0.7)';
  for (let x = tile / 2; x < FW; x += tile) {
    c.beginPath(); c.moveTo(x, gY + 9); c.lineTo(x + 6, gY + 15); c.lineTo(x, gY + 21); c.lineTo(x - 6, gY + 15); c.closePath(); c.fill();
  }
  c.fillStyle = '#d9a93a';
  c.fillRect(0, gY, FW, 4);

  naveLayerCache.key = key;
  naveLayerCache.back = back; naveLayerCache.BW = BW;
  naveLayerCache.front = front; naveLayerCache.FW = FW;
  naveLayerCache.candles = candles;
  naveLayerCache.pw = pw;
  naveLayerCache.lancet = { x: lx, y: ly, w: lw, h: lh };
  return naveLayerCache;
}

// a marble angel: a statue on its pedestal, waking, or flying with its sword. (a.x, a.y) is the middle of the figure.
function drawNaveAngel(a, t) {
  const h = NAVE_ANGEL_H;
  const x = a.x + (a.shake ? (Math.random() - 0.5) * a.shake * 2 : 0), y = a.y;
  const statue = a.state === 'statue';
  const life = statue ? 0 : (a.state === 'wake' ? a.wake : 1);
  const M = '#ddd6c6', S = '#a89f8d', HI = '#f6f2e8', D = '#7d7465';
  const baseY = y + h * 0.5;
  ctx.save();
  ctx.lineJoin = 'round';

  // wings, behind the body: still on a statue, beating once it flies
  const flap = statue || a.state === 'wake' ? (a.state === 'wake' ? Math.sin(a.t * 0.4) * 0.15 * a.wake : 0) : (a.state === 'rush' ? 0.75 : (a.state === 'rushWind' ? Math.sin(a.flap * 1.8) * 0.7 + 0.1 : Math.sin(a.flap) * 0.55 + 0.1));   // swept up in a rush, beating hard before it
  [-1, 1].forEach(side => {
    ctx.save();
    ctx.translate(x + side * h * 0.05, y - h * 0.2);
    ctx.rotate(-side * flap);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * h * 0.3, -h * 0.42, side * h * 0.61, -h * 0.32);
    const steps = 6;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps, um = u - 0.5 / steps;
      const qx = side * h * (0.61 - um * 0.5) + side * h * 0.05, qy = h * (0.62 * um - 0.32) + h * 0.06;
      ctx.quadraticCurveTo(qx, qy, side * h * (0.61 - u * 0.5), h * (0.62 * u - 0.32));
    }
    ctx.closePath();
    const wg = ctx.createLinearGradient(0, -h * 0.4, side * h * 0.6, h * 0.2);
    wg.addColorStop(0, HI); wg.addColorStop(0.6, M); wg.addColorStop(1, S);
    ctx.fillStyle = wg;
    ctx.fill();
    ctx.strokeStyle = D; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.clip();                               // feather rows stay inside the wing
    ctx.strokeStyle = 'rgba(110,100,85,0.6)';
    ctx.lineWidth = 1;
    for (let row = 1; row <= 3; row++) {
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const qx = side * h * (0.57 - row * 0.05) * u;
        const qy = -h * 0.12 * row * (1 - u) - h * (0.28 - row * 0.03) * Math.sin(u * Math.PI * 0.9) + h * 0.06 * row;
        if (i === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
      }
      ctx.stroke();
    }
    ctx.restore();
  });

  // the robe; it streams out behind once it flies
  const trail = statue ? 0 : life * Math.max(-1, Math.min(1, -a.vx / 4)) * h * 0.12;
  const wave = statue ? 0 : Math.sin(t * 0.2 + a.seed) * h * 0.03 * life;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.08, y - h * 0.16);
  ctx.lineTo(x + h * 0.08, y - h * 0.16);
  ctx.lineTo(x + h * 0.17 + trail, baseY + wave);
  ctx.lineTo(x + trail * 0.5, baseY - h * 0.03 - wave);
  ctx.lineTo(x - h * 0.17 + trail, baseY + wave);
  ctx.closePath();
  const rg = ctx.createLinearGradient(x - h * 0.17, 0, x + h * 0.17, 0);
  rg.addColorStop(0, S); rg.addColorStop(0.4, HI); rg.addColorStop(1, S);
  ctx.fillStyle = rg; ctx.fill();
  ctx.strokeStyle = 'rgba(110,100,85,0.7)'; ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * h * 0.02, y - h * 0.1); ctx.lineTo(x + i * h * 0.06 + trail * 0.7, baseY - 3); ctx.stroke();
  }
  ctx.fillStyle = M;
  ctx.fillRect(x - h * 0.09, y - h * 0.24, h * 0.18, h * 0.1);   // shoulders

  // cracks in the stone as his fire wears it down
  const dmg = 1 - a.hp / NAVE_ANGEL_HP;
  if (dmg > 0.25) {
    ctx.strokeStyle = a.burn > 0.2 ? 'rgba(255,150,40,' + (0.5 + a.burn * 0.5) + ')' : 'rgba(60,50,40,0.8)';
    ctx.lineWidth = 1.3;
    const n = dmg > 0.6 ? 5 : 2;
    for (let i = 0; i < n; i++) {
      let cx = x + (hash2(a.seed, i) - 0.5) * h * 0.2, cy = y - h * 0.15 + hash2(a.seed, i + 9) * h * 0.4;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let k = 0; k < 3; k++) { cx += (hash2(a.seed + k, i) - 0.5) * 10; cy += 4 + hash2(a.seed, k + i) * 6; ctx.lineTo(cx, cy); }
      ctx.stroke();
    }
  }

  // head and halo (drawn over the raised arms of a statue, under the sword arm of a flyer)
  const hy = y - h * 0.31;
  const ex = a.face * h * 0.012;
  const raised = statue || (a.state === 'wake' && a.t <= 28);
  const drawHead = () => {
    ctx.strokeStyle = life > 0 ? 'rgba(232,240,255,' + (0.6 + life * 0.4) + ')' : '#e8c35a';
    ctx.lineWidth = Math.max(2, h * 0.018);
    ctx.beginPath(); ctx.ellipse(x, hy - h * 0.085, h * 0.085, h * 0.028, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = HI;
    ctx.beginPath(); ctx.arc(x, hy, h * 0.072, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = S;
    ctx.beginPath(); ctx.arc(x - h * 0.03 * (a.face || 1), hy + h * 0.01, h * 0.05, 1.2, 2.9); ctx.fill();
    // eyes: blank stone on a statue; once awake they burn pale blue and weep dark streaks
    if (life > 0) {
      ctx.strokeStyle = 'rgba(40,36,44,' + (0.7 * life) + ')';
      ctx.lineWidth = 1.2;
      [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(x + ex + s * h * 0.026, hy + 1); ctx.lineTo(x + ex + s * h * 0.03, hy + h * 0.07); ctx.stroke(); });
      ctx.fillStyle = 'rgba(210,240,255,' + life + ')';
      [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(x + ex + s * h * 0.026, hy - 1, 2, 0, Math.PI * 2); ctx.fill(); });
    } else {
      ctx.fillStyle = D;
      [-1, 1].forEach(s => ctx.fillRect(x + ex + s * h * 0.026 - 1.5, hy - 1.5, 3, 1.5));
    }
  };
  if (!raised) drawHead();

  // arms and the sword
  ctx.strokeStyle = M; ctx.lineWidth = h * 0.045; ctx.lineCap = 'round';
  if (raised) {
    // both hands up, holding the sword straight above its head
    ctx.beginPath(); ctx.moveTo(x - h * 0.08, y - h * 0.22); ctx.lineTo(x - h * 0.06, y - h * 0.36); ctx.lineTo(x, y - h * 0.47); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + h * 0.08, y - h * 0.22); ctx.lineTo(x + h * 0.06, y - h * 0.36); ctx.lineTo(x, y - h * 0.47); ctx.stroke();
    drawNaveSword(x, y - h * 0.48, -Math.PI / 2, 1, h, a, false);
    drawHead();
  } else {
    const P = naveSwordPts(a);
    // the free arm, held out for balance
    ctx.beginPath(); ctx.moveTo(x - a.face * h * 0.08, y - h * 0.2); ctx.lineTo(x - a.face * h * 0.17, y - h * 0.08); ctx.stroke();
    // a fading arc of light behind a swinging blade
    if (a.state === 'swing') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const r0 = h * 0.27, r1 = h * (0.27 + NAVE_SWORD_LEN);
      const a0 = Math.min(a.prevSword, a.sword) - 0.35, a1 = Math.max(a.prevSword, a.sword);
      ctx.fillStyle = 'rgba(200,230,255,0.22)';
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) { const an = a0 + (a1 - a0) * k / 8; ctx.lineTo(P.sh.x + Math.cos(an) * a.face * r1, P.sh.y + Math.sin(an) * r1); }
      for (let k = 8; k >= 0; k--) { const an = a0 + (a1 - a0) * k / 8; ctx.lineTo(P.sh.x + Math.cos(an) * a.face * r0, P.sh.y + Math.sin(an) * r0); }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = M;
    ctx.beginPath(); ctx.moveTo(P.sh.x, P.sh.y); ctx.lineTo(P.hand.x, P.hand.y); ctx.stroke();
    drawNaveSword(P.hand.x, P.hand.y, a.sword, a.face, h, a, a.state === 'windup' && a.t > NAVE_WINDUP * 0.5);
  }

  // his fire's heat on the stone, and a flash as each flame lands
  if (a.burn > 0.05 || a.hitFlash > 0) {
    ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(x, y, 4, x, y, h * 0.55);
    gl.addColorStop(0, 'rgba(255,140,40,' + Math.min(0.55, a.burn * 0.6 + (a.hitFlash ? 0.15 : 0)) + ')');
    gl.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(x - h * 0.6, y - h * 0.6, h * 1.2, h * 1.2);
  }
  // the light in its eyes
  if (life > 0) {
    ctx.globalCompositeOperation = 'lighter';
    const ER = a.state === 'rushWind' || a.state === 'rush' ? 15 : 7;   // they flare before a rush
    const eg = ctx.createRadialGradient(x + ex, hy - 1, 0, x + ex, hy - 1, ER);
    eg.addColorStop(0, 'rgba(150,215,255,' + (ER > 7 ? 0.85 : 0.45 * life) + ')');
    eg.addColorStop(1, 'rgba(120,190,255,0)');
    ctx.fillStyle = eg;
    ctx.fillRect(x + ex - ER, hy - 1 - ER, ER * 2, ER * 2);
  }
  ctx.restore();
}

// a sword from its hilt at (hx, hy) pointing along angle ang (mirrored by face); glint: light at the tip
function drawNaveSword(hx, hy, ang, face, h, a, glint) {
  const dx = Math.cos(ang) * face, dy = Math.sin(ang);
  const nx = -dy, ny = dx;                       // across the blade
  const L = h * NAVE_SWORD_LEN, bw = h * 0.022;
  ctx.save();
  ctx.fillStyle = '#e8eef2';
  ctx.beginPath();
  ctx.moveTo(hx + nx * bw, hy + ny * bw);
  ctx.lineTo(hx + dx * L * 0.9 + nx * bw, hy + dy * L * 0.9 + ny * bw);
  ctx.lineTo(hx + dx * L, hy + dy * L);
  ctx.lineTo(hx + dx * L * 0.9 - nx * bw, hy + dy * L * 0.9 - ny * bw);
  ctx.lineTo(hx - nx * bw, hy - ny * bw);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa6ad'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + dx * L * 0.88, hy + dy * L * 0.88); ctx.stroke();
  ctx.strokeStyle = '#e0b040'; ctx.lineWidth = 3; ctx.lineCap = 'round';   // crossguard and grip
  ctx.beginPath(); ctx.moveTo(hx + nx * h * 0.07, hy + ny * h * 0.07); ctx.lineTo(hx - nx * h * 0.07, hy - ny * h * 0.07); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - dx * h * 0.06, hy - dy * h * 0.06); ctx.stroke();
  if (glint) {
    const tx = hx + dx * L, ty = hy + dy * L;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    const s = 7 + Math.sin(a.t * 0.8) * 3;
    ctx.beginPath(); ctx.moveTo(tx - s, ty); ctx.lineTo(tx, ty - 1.5); ctx.lineTo(tx + s, ty); ctx.lineTo(tx, ty + 1.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx, ty - s); ctx.lineTo(tx + 1.5, ty); ctx.lineTo(tx, ty + s); ctx.lineTo(tx - 1.5, ty); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawNavePedestal(sx, gY, seed) {
  const w = 38, ph = NAVE_PEDESTAL_H;
  ctx.fillStyle = '#6e6252';
  ctx.fillRect(sx - w / 2, gY - ph, w, ph);
  ctx.fillStyle = '#857866';
  ctx.fillRect(sx - w / 2 + 4, gY - ph + 6, w - 8, ph - 10);
  ctx.fillStyle = '#d9a93a';
  ctx.fillRect(sx - w / 2 - 3, gY - ph, w + 6, 4);
  ctx.fillRect(sx - w / 2 - 3, gY - 4, w + 6, 4);
}

// A hole an angel smashed through the far wall: the night outside, a broken stone rim, cracks around it.
function drawNaveHole(o, x) {
  const N = 14, pts = [];
  for (let i = 0; i < N; i++) {
    const an = i / N * Math.PI * 2, rr = o.r * (0.68 + hash2(o.seed, i) * 0.42);
    pts.push([x + Math.cos(an) * rr, o.y + Math.sin(an) * rr * 0.92]);
  }
  const path = k => { ctx.beginPath(); pts.forEach((p, i) => { const px = x + (p[0] - x) * k, py = o.y + (p[1] - o.y) * k; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.closePath(); };
  ctx.save();
  // cracks spreading out from it
  ctx.strokeStyle = 'rgba(10,6,12,0.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    let an = hash2(o.seed, i + 30) * Math.PI * 2, cx = x + Math.cos(an) * o.r * 0.9, cy = o.y + Math.sin(an) * o.r * 0.85;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    const len = o.r * (0.35 + hash2(o.seed, i + 50) * 0.5);
    for (let s = 1; s <= 3; s++) { an += (hash2(o.seed, i * 7 + s) - 0.5) * 0.9; cx += Math.cos(an) * len / 3; cy += Math.sin(an) * len / 3; ctx.lineTo(cx, cy); }
    ctx.stroke();
  }
  // a ring of shattered, darker stone
  path(1.16); ctx.fillStyle = '#1e1519'; ctx.fill();
  path(1.06); ctx.fillStyle = '#5a4638'; ctx.fill();
  // the night outside
  path(1); ctx.save(); ctx.clip();
  const sky = ctx.createLinearGradient(0, o.y - o.r, 0, o.y + o.r);
  sky.addColorStop(0, '#05060f'); sky.addColorStop(1, '#141a33');
  ctx.fillStyle = sky; ctx.fillRect(x - o.r * 1.2, o.y - o.r * 1.2, o.r * 2.4, o.r * 2.4);
  for (let i = 0; i < 16; i++) {
    const tw = 0.5 + 0.5 * Math.sin(nave.t * 0.05 + i * 2.1);
    ctx.fillStyle = 'rgba(220,230,255,' + (0.35 + tw * 0.5) + ')';
    ctx.fillRect(x + (hash2(o.seed, i + 70) - 0.5) * o.r * 1.8, o.y + (hash2(o.seed, i + 90) - 0.5) * o.r * 1.8, 1.5, 1.5);
  }
  ctx.restore();
  // the broken edge, lit from inside the nave
  path(1); ctx.strokeStyle = 'rgba(190,160,120,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  // a flash and dust as it breaks
  if (o.age < 30) {
    const u = 1 - o.age / 30;
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, o.y, 0, x, o.y, o.r * 1.6);
    g.addColorStop(0, 'rgba(220,235,255,' + 0.8 * u + ')'); g.addColorStop(1, 'rgba(220,235,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - o.r * 1.6, o.y - o.r * 1.6, o.r * 3.2, o.r * 3.2);
  }
  ctx.restore();
}

// ---- banners on the pillars ----
const NAVE_BANNER_PALS = [
  { cloth: '#7a0f1a', dark: '#4a0810', trim: '#e2b34a', ink: '#f3d27a' },   // crimson and gold
  { cloth: '#3e1450', dark: '#250a32', trim: '#d9a93a', ink: '#f0d690' },   // purple
  { cloth: '#e6dcc4', dark: '#b8ab8e', trim: '#b8862a', ink: '#8a1220' },   // white, crimson letters
  { cloth: '#1c1418', dark: '#0c080a', trim: '#c9972c', ink: '#e2b34a' }    // black
];
function drawBannerSymbol(sym, x, y, r, col) {
  ctx.save();
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(1.5, r * 0.12); ctx.lineCap = 'round';
  if (sym === 0) {            // the all-seeing eye in a triangle
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.95, y + r * 0.65); ctx.lineTo(x - r * 0.95, y + r * 0.65); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y + r * 0.15); ctx.quadraticCurveTo(x, y - r * 0.25, x + r * 0.5, y + r * 0.15); ctx.quadraticCurveTo(x, y + r * 0.5, x - r * 0.5, y + r * 0.15); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y + r * 0.15, r * 0.13, 0, Math.PI * 2); ctx.fill();
  } else if (sym === 1) {     // a sun wheel
    ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, k = i % 2 ? 0.75 : 1; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55); ctx.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y, r * 0.15, 0, Math.PI * 2); ctx.fill();
  } else if (sym === 2) {     // a chalice
    ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.7); ctx.quadraticCurveTo(x - r * 0.55, y + r * 0.1, x, y + r * 0.15); ctx.quadraticCurveTo(x + r * 0.55, y + r * 0.1, x + r * 0.6, y - r * 0.7); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - r * 0.07, y + r * 0.15, r * 0.14, r * 0.5);
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.72, r * 0.42, r * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  } else if (sym === 3) {     // crossed keys
    [-1, 1].forEach(s => {
      ctx.beginPath(); ctx.moveTo(x - s * r * 0.7, y - r * 0.7); ctx.lineTo(x + s * r * 0.6, y + r * 0.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(x - s * r * 0.78, y - r * 0.78, r * 0.2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + s * r * 0.45, y + r * 0.45); ctx.lineTo(x + s * r * 0.45 + r * 0.22, y + r * 0.45 - s * r * 0.22 * 0); ctx.lineTo(x + s * r * 0.3 + r * 0.22 * (s > 0 ? 0 : 1), y + r * 0.62); ctx.stroke();
    });
  } else if (sym === 4) {     // a winged sword
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r * 0.3, y + r * 0.45); ctx.lineTo(x + r * 0.3, y + r * 0.45); ctx.stroke();
    [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + s * r * 0.12, y + r * 0.2 - i * r * 0.22); ctx.quadraticCurveTo(x + s * r * 0.6, y - r * 0.2 - i * r * 0.25, x + s * r * (0.95 - i * 0.18), y - r * 0.55 - i * r * 0.12); ctx.stroke(); } });
  } else {                    // a crown under a halo
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.65, r * 0.5, r * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r * 0.65, y + r * 0.6); ctx.lineTo(x - r * 0.7, y - r * 0.15); ctx.lineTo(x - r * 0.35, y + r * 0.2); ctx.lineTo(x, y - r * 0.3); ctx.lineTo(x + r * 0.35, y + r * 0.2); ctx.lineTo(x + r * 0.7, y - r * 0.15); ctx.lineTo(x + r * 0.65, y + r * 0.6); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function drawNaveBanner(b, g, t) {
  const P = NAVE_BANNER_PALS[b.pal], x = g.cx, w = g.w, top = g.top, bot = g.bot;
  const notch = w * 0.32;
  const sway = Math.sin(t * 0.02 + b.k) * 2;
  // the fire climbing the pillar above it: scorch, then flames up toward the vault
  if (b.climb > 0) {
    const fireTop = top - b.climb * top;
    const sc = ctx.createLinearGradient(0, fireTop, 0, bot);
    sc.addColorStop(0, 'rgba(10,5,3,0)'); sc.addColorStop(0.3, 'rgba(10,5,3,0.55)'); sc.addColorStop(1, 'rgba(10,5,3,0.75)');
    ctx.fillStyle = sc;
    ctx.fillRect(x - g.pw / 2, fireTop, g.pw, bot - fireTop);
  }
  if (b.burn < 1) {
    const burnY = bot - b.burn * (bot - top);
    ctx.save();
    ctx.beginPath(); ctx.rect(x - w, top - 10, w * 2, burnY - top + 10); ctx.clip();
    ctx.beginPath();
    ctx.moveTo(x - w / 2, top); ctx.lineTo(x + w / 2, top);
    ctx.lineTo(x + w / 2 + sway, bot); ctx.lineTo(x + sway, bot - notch); ctx.lineTo(x - w / 2 + sway, bot); ctx.closePath();
    ctx.fillStyle = P.cloth; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = P.trim; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';                        // folds
    for (let i = -1; i <= 1; i += 2) ctx.fillRect(x + i * w * 0.28, top, w * 0.06, bot - top - notch * 0.5);
    ctx.fillStyle = P.trim; ctx.fillRect(x - w / 2, top + w * 0.08, w, 2);
    const sy = top + w * 0.6, sr = w * 0.32;
    drawBannerSymbol(b.sym, x, sy, sr, P.ink);
    const wtop = sy + sr + w * 0.25, wbot = bot - notch - 6;
    const n = b.word.length, step = (wbot - wtop) / n;
    const fs = Math.max(8, Math.min(w * 0.34, step * 0.9));
    ctx.font = 'bold ' + Math.floor(fs) + 'px "Proxima Nova", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = P.ink;
    for (let i = 0; i < n; i++) ctx.fillText(b.word[i], x + sway * (i / n), wtop + step * (i + 0.5));
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
    if (b.burn > 0) {                                          // the charred, glowing edge eating upward
      ctx.fillStyle = '#1a0c06'; ctx.fillRect(x - w / 2, burnY - 3, w, 4);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,140,40,0.8)'; ctx.fillRect(x - w / 2, burnY, w, 2);
      ctx.restore();
      for (let i = 0; i < 3; i++) drawFlame(x - w * 0.3 + i * w * 0.3, burnY + 2, w * 0.38, w * 0.7, b.k * 3 + i);
    }
  } else {                                                     // burned away: a few black tatters on the rod
    ctx.fillStyle = '#140a06';
    for (let i = 0; i < 5; i++) { const tx = x - w / 2 + (i + 0.5) * w / 5; ctx.beginPath(); ctx.moveTo(tx - 5, top); ctx.lineTo(tx + 5, top); ctx.lineTo(tx + sway * 0.5, top + 8 + hash2(b.k, i) * 22); ctx.closePath(); ctx.fill(); }
  }
  // the gold rod it hangs from
  ctx.fillStyle = '#c9972c'; ctx.fillRect(x - w / 2 - 9, top - 5, w + 18, 5);
  ctx.fillStyle = '#f1d27a'; ctx.fillRect(x - w / 2 - 9, top - 5, w + 18, 1.5);
  [-1, 1].forEach(s => { ctx.fillStyle = '#e2b34a'; ctx.beginPath(); ctx.arc(x + s * (w / 2 + 11), top - 2.5, 4, 0, Math.PI * 2); ctx.fill(); });
  if (b.climb > 0) {
    const fireTop = top - b.climb * top;
    for (let y = top - 4, i = 0; y > fireTop - 10; y -= g.pw * 1.1, i++) {
      const k = 0.7 + 0.3 * Math.sin(t * 0.13 + i + b.k);
      drawFlame(x + Math.sin(i * 1.7 + b.k) * g.pw * 0.25, y + g.pw * 0.5, g.pw * 1.05 * k, g.pw * 1.9 * k, b.k * 5 + i, 0.9);
    }
    if (b.burn >= 1) drawFlame(x, top + 10, w * 0.6, w * 0.9, b.k * 7, 0.6);
  }
}
function drawNaveBanners(t) {
  const L = naveLayers();
  const k0 = Math.floor((nave.scroll - L.FW) / L.FW), k1 = Math.floor((nave.scroll + width + L.FW) / L.FW);
  for (let k = k0; k <= k1; k++) {
    const g = naveBannerGeom(k);
    if (g.cx < -g.w || g.cx > width + g.w) continue;
    drawNaveBanner(naveBanner(k), g, t);
  }
}

// ---- the end wall of the nave, with its great window ----
function drawNaveExitWall(t) {
  const N = nave, E = naveExitGeom(), H = height, gY = H - groundHeight;
  if (E.x > width + 20) return;
  const x = E.x;
  const sg = ctx.createLinearGradient(x, 0, x + 60, 0);
  sg.addColorStop(0, '#2a2018'); sg.addColorStop(0.15, '#5e4e3e'); sg.addColorStop(1, '#4a3c30');
  ctx.fillStyle = sg; ctx.fillRect(x, 0, width - x + 40, gY);
  ctx.strokeStyle = 'rgba(255,230,190,0.07)'; ctx.lineWidth = 1;
  for (let y = 0; y < gY; y += 26) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(width + 40, y); ctx.stroke(); }
  const wx = x + 40;
  ctx.fillStyle = '#d9a93a';
  gothicArchPath(ctx, wx - 8, E.winY - 8, E.winW + 16, E.winH + 12); ctx.fill();
  drawLancet(ctx, wx, E.winY, E.winW, E.winH, 11);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(wx + E.winW / 2, E.winY + E.winH / 2, 4, wx + E.winW / 2, E.winY + E.winH / 2, E.winH * 0.8);
  const col = N.burnedDown ? '255,120,40' : '255,235,190';
  gl.addColorStop(0, 'rgba(' + col + ',' + (0.25 + Math.sin(t * 0.1) * 0.06) + ')'); gl.addColorStop(1, 'rgba(' + col + ',0)');
  ctx.fillStyle = gl; ctx.fillRect(wx - E.winW, E.winY - E.winH * 0.4, E.winW * 3, E.winH * 1.8);
  ctx.restore();
  if (N.burnedDown) for (let i = 0; i < 4; i++) drawFlame(x + 20 + i * 40, gY, 40, 90 + Math.sin(t * 0.1 + i) * 15, 40 + i);
}

// ---- outside: he bursts out through a window in the cathedral's side, back over level 5 ----
function drawNaveOutside() {
  const N = nave, O = N.outside, Lo = naveOutsideLayout(), t = O.t;
  ctx.save();
  if (N.shake > 0.5) ctx.translate((Math.random() - 0.5) * N.shake, (Math.random() - 0.5) * N.shake);
  drawNightSky();
  drawMoon();
  drawParallaxCastleBackground();
  drawCathExterior(Lo.x0, Lo.gY, Lo.s, { west: true, broken: 2, burn: O.burned ? 1 : 0, t: t, spireFall: O.burned ? Math.max(0, Math.min(1, (t - 150) / 50)) : 0 });
  drawGround();
  drawDragon(dragon.x, dragon.y);
  drawParticles();
  ctx.restore();
  const fin = Math.max(0, 1 - t / 18), fout = Math.max(0, (t - (NAVE_OUT_FRAMES - 30)) / 30);
  if (fin > 0) { ctx.fillStyle = 'rgba(255,250,235,' + fin + ')'; ctx.fillRect(0, 0, width, height); }
  if (fout > 0) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, fout) + ')'; ctx.fillRect(0, 0, width, height); }
}

function drawNaveScene() {
  const story = nave.intro && naveIntroStep();
  if (story && story.act === 'story') {          // Clement's storybook pictures (NAVE_STORY, nave.js)
    const pic = NAVE_STORY[story.pic];
    drawStoryPicture(pic.img, pic.cap, nave.intro.t, story.frames);
    return;
  }
  const N = nave;
  const W = width, H = height, t = N.t;
  const L = naveLayers();
  const gY = H - groundHeight;
  if (N.outside) { drawNaveOutside(); return; }
  ctx.save();
  if (N.shake > 0.5) ctx.translate((Math.random() - 0.5) * N.shake, (Math.random() - 0.5) * N.shake);

  // the far wall at a slower pace, then the near pillars and floor
  const bOff = (N.scroll * 0.55) % L.BW;
  for (let x = -bOff; x < W; x += L.BW) ctx.drawImage(L.back, Math.floor(x), 0);
  // colored light falling from the windows
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let x = -bOff; x < W + L.BW; x += L.BW) {
    const lc = L.lancet;
    const gr = ctx.createLinearGradient(0, lc.y + lc.h * 0.3, 0, gY);
    gr.addColorStop(0, 'rgba(255,215,160,0.13)');
    gr.addColorStop(1, 'rgba(255,215,160,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.moveTo(x + lc.x + lc.w * 0.2, lc.y + lc.h * 0.3);
    ctx.lineTo(x + lc.x + lc.w * 0.8, lc.y + lc.h * 0.3);
    ctx.lineTo(x + lc.x + lc.w * 0.8 - L.BW * 0.35, gY);
    ctx.lineTo(x + lc.x + lc.w * 0.2 - L.BW * 0.35, gY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  N.holes.forEach(o => drawNaveHole(o, o.bx - N.scroll * 0.55));
  const fOff = N.scroll % L.FW;
  for (let x = -fOff; x < W; x += L.FW) {
    ctx.drawImage(L.front, Math.floor(x), 0);
    L.candles.forEach((cd, i) => drawFlame(Math.floor(x) + cd.x, cd.y + 1, cd.s * 1.4, cd.s * 3, i * 1.7 + Math.floor((N.scroll + x) / L.FW)));
  }
  drawNaveBanners(t);

  // pedestals, then the angels (statues first so the flyers pass in front)
  N.pedestals.forEach(p => drawNavePedestal(p.wx - N.scroll, gY, p.seed));
  N.angels.forEach(a => { if (a.state === 'statue' || a.state === 'wake') drawNaveAngel(a, t); });
  N.angels.forEach(a => {                 // the path of a coming rush: a line of pale light that brightens until it charges
    if (a.state !== 'rushWind' || !a.aim) return;
    const u = Math.min(1, (a.t - (NAVE_RUSH_WIND - NAVE_RUSH_LOCK)) / NAVE_RUSH_LOCK);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const L = Math.max(W, H);
    const g = ctx.createLinearGradient(a.x, a.y, a.x + a.aim.x * L, a.y + a.aim.y * L);
    g.addColorStop(0, 'rgba(170,220,255,' + (0.15 + u * 0.45) + ')');
    g.addColorStop(0.6, 'rgba(170,220,255,' + (0.08 + u * 0.2) + ')');
    g.addColorStop(1, 'rgba(170,220,255,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 2 + u * 4;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -t * 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + a.aim.x * L, a.y + a.aim.y * L); ctx.stroke();
    ctx.restore();
  });
  N.angels.forEach(a => {                 // a rushing angel leaves fading ghosts and streaks of light behind it
    if (!a.trail || a.state !== 'rush') return;
    ctx.save();
    a.trail.forEach((p, i) => {
      ctx.globalAlpha = 0.06 + i * 0.035;
      drawNaveAngel(Object.assign({}, a, { x: p.x, y: p.y, trail: null, burn: 0, hitFlash: 0 }), t);
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(220,235,255,0.35)';
    ctx.lineWidth = 2;
    const sp = Math.hypot(a.vx, a.vy) || 1;
    for (let k = -2; k <= 2; k++) {
      const ox = -a.vy / sp * k * 12, oy = a.vx / sp * k * 12;
      ctx.beginPath(); ctx.moveTo(a.x + ox, a.y + oy); ctx.lineTo(a.x + ox - a.vx * (6 - Math.abs(k)), a.y + oy - a.vy * (6 - Math.abs(k))); ctx.stroke();
    }
    ctx.restore();
  });
  N.angels.forEach(a => {
    if (a.state === 'statue' || a.state === 'wake') return;
    if (a.state !== 'cinder') { drawNaveAngel(a, t); return; }
    const u = Math.min(1, a.t / NAVE_CINDER_FRAMES);   // burning to ash: blackening, fading, wrapped in fire
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - u * u);
    drawNaveAngel(a, t);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.restore();
    ctx.save(); ctx.globalAlpha = Math.max(0, 0.7 * u * (1 - u * 0.6));
    ctx.fillStyle = '#140a06'; ctx.beginPath(); ctx.ellipse(a.x, a.y, NAVE_ANGEL_H * 0.2, NAVE_ANGEL_H * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawFlame(a.x, a.y + NAVE_ANGEL_H * 0.4, NAVE_ANGEL_H * 0.5, NAVE_ANGEL_H * (1.1 - u * 0.6), a.seed, 1 - u * 0.7);
  });

  drawNaveClement();
  drawNaveIntroEyes();
  drawNaveMirror();
  if (N.exitWall) drawNaveExitWall(t);

  // marble chunks
  N.chunks.forEach(c => {
    ctx.save();
    ctx.globalAlpha = Math.min(1, c.life / 20);
    ctx.translate(c.x, c.y); ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    if (c.big) {                         // a jagged piece of the statue
      ctx.beginPath();
      for (let i = 0; i < 5; i++) { const an = i / 5 * Math.PI * 2, rr = c.s * (0.35 + hash2(c.seed, i) * 0.3); i ? ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr * 0.75) : ctx.moveTo(Math.cos(an) * rr, Math.sin(an) * rr * 0.75); }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(60,52,44,0.6)'; ctx.lineWidth = 1; ctx.stroke();
    } else ctx.fillRect(-c.s / 2, -c.s / 2, c.s, c.s * 0.7);
    ctx.restore();
    if (c.fire) drawFlame(c.x, c.y, c.s * 0.9, c.s * 1.8, c.seed);
  });

  drawDragon(dragon.x, dragon.y);
  drawParticles();
  if (typeof drawClangFX === 'function') drawClangFX();
  ctx.restore();

  if (N.inferno) {                        // the cathedral ablaze: smoke under the vault, a red glow rising
    const u = Math.min(1, N.inferno / 120);
    const sm = ctx.createLinearGradient(0, 0, 0, H * 0.5);
    sm.addColorStop(0, 'rgba(20,10,8,' + 0.5 * u + ')'); sm.addColorStop(1, 'rgba(20,10,8,0)');
    ctx.fillStyle = sm; ctx.fillRect(0, 0, W, H * 0.5);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createLinearGradient(0, H, 0, H * 0.3);
    fg.addColorStop(0, 'rgba(255,90,20,' + (0.35 + Math.sin(t * 0.15) * 0.05) * u + ')'); fg.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, H * 0.3, W, H * 0.7);
    ctx.restore();
    for (let i = 0; i < 6; i++) drawFlame(((i * 97 + t * 0) % 6) * W / 6 + W / 12, gY + 2, W / 7, 60 + 40 * u + Math.sin(t * 0.12 + i) * 12, 70 + i, u);
  }
  // a warm, dim edge
  const vg = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.45, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(8,4,14,0.55)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  // the title as it begins
  if (N.title > 0) {
    const a = Math.min(1, N.title / 40, (260 - N.title) / 30);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe3a0';
    fitFont(NAVE_TITLE[0], 26, W - 30);
    ctx.fillText(NAVE_TITLE[0], W / 2, H * 0.3);
    ctx.font = 'bold 15px "Proxima Nova", sans-serif';
    ctx.fillStyle = '#e8dcc0';
    ctx.fillText(NAVE_TITLE[1], W / 2, H * 0.3 + 28);
    ctx.restore();
  }
  if (N.intro) { const s = naveIntroStep(); if (s && s.say) drawCathDialogue(s, N.intro); }
  else if (naveReturnTrip && (state === 'PLAYING' || state === 'GAMEOVER')) renderMountedKhaleesiHUD();   // Sarai, on the return visit
  // white as he crashes in, and the light swelling at the end
  const fade = Math.max(0, 1 - t / 40);
  if (fade > 0) { ctx.fillStyle = 'rgba(255,250,235,' + Math.min(1, fade) + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---- Clement in the nave (nave.js naveIntro*): tentacles tearing out of his skull, his vanishing ----
// Tentacles fanning up from (hx, hy): u how far they have burst out, sc their thickness.
function drawClemTentacles(hx, hy, len, u, clock, sc, n) {
  if (u <= 0) return;
  n = n || 7;
  const ease = 1 - Math.pow(1 - u, 3);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const spread = n > 1 ? i / (n - 1) : 0.5;
    let ang = -Math.PI / 2 + (spread - 0.5) * 2.3;
    let x = hx + (spread - 0.5) * 6 * sc, y = hy;
    const L = len * (0.7 + hash2(i, 77) * 0.5) * ease, steps = 16, seg = L / steps;
    const pts = [];
    for (let k = 0; k <= steps; k++) {
      pts.push([x, y]);
      ang += Math.sin(clock * 0.07 + i * 1.9 + k * 0.45) * 0.16 * (k / steps + 0.3);
      x += Math.cos(ang) * seg; y += Math.sin(ang) * seg;
    }
    // a faint iridescent sheen around each
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'hsla(' + ((clock * 3 + i * 50) % 360) + ',90%,70%,0.12)';
    ctx.lineWidth = 9 * sc; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    pts.forEach((p, k) => {
      const f = k / steps, r = Math.max(0.6, (4.2 - f * 3.4) * sc);
      ctx.fillStyle = 'hsl(' + (300 - f * 40 + Math.sin(clock * 0.05 + k) * 10) + ',' + (30 + f * 25) + '%,' + (24 + f * 48) + '%)';
      ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
      if (k % 2 === 0 && k < steps - 2) {                // suckers along one side
        ctx.fillStyle = 'rgba(240,215,230,0.75)';
        ctx.beginPath(); ctx.arc(p[0] + r * 0.55, p[1] + r * 0.2, r * 0.3, 0, Math.PI * 2); ctx.fill();
      }
    });
  }
  ctx.restore();
}

function drawNaveClement() {
  const N = nave, I = N.intro;
  if (!I || I.gone || I.clem <= 0) return;
  const s = naveIntroStep() || {};
  const c = naveClemSpot(), K = NAVE_CLEM_SCALE, p = 3.3 * K;
  const casting = I.tent > 0;
  const jit = I.scream > 0 ? I.scream * 3 : 0;
  const fade = s.act === 'teleport' ? Math.max(0, 1 - Math.max(0, I.t - 55) / 35) : 1;
  const x = c.x + (Math.random() - 0.5) * jit, y = c.y;
  // the light he came in, and the spell he leaves by
  if (s.act === 'enter' && I.clem < 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y - 40 * K, 4, x, y - 40 * K, 90 * K);
    g.addColorStop(0, 'hsla(' + ((I.clock * 6) % 360) + ',90%,80%,' + 0.6 * (1 - I.clem) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 100 * K, y - 140 * K, 200 * K, 160 * K);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x, y); ctx.scale(K, K);
  if (s.act === 'teleport') ctx.scale(1 - I.vanish * 0.5, 1 + I.vanish * 0.4);   // stretched up into the light
  drawClement(0, 0, I.clem * fade, casting);
  ctx.restore();
  if (casting) {
    const hy = y - 21 * p * (s.act === 'teleport' ? 1 + I.vanish * 0.4 : 1);
    ctx.save(); ctx.globalAlpha = fade;
    drawClemTentacles(x, hy, 105 * K, I.tent, I.clock, K * 1.45, 8);
    // the blood where they tore out
    ctx.fillStyle = 'rgba(140,10,25,0.85)';
    ctx.fillRect(x - 2.5 * p, hy, 5 * p, 1.2 * p);
    ctx.fillRect(x - 1.8 * p, hy + 1 * p, 0.8 * p, 3 * p); ctx.fillRect(x + 1 * p, hy + 1 * p, 0.7 * p, 4 * p);
    ctx.restore();
  }
  if (s.act === 'teleport') drawClementSphere(x, y - 12 * p, 46 * K + I.vanish * 30, Math.min(1, I.vanish * 1.6), I.clock);
  if (s.act === 'teleport' && I.t > 70) {           // a column of light where he goes
    const u = Math.min(1, (I.t - 70) / 20);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'hsla(' + ((I.clock * 8) % 360) + ',90%,85%,' + 0.7 * u + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 40, 0, 80, y);
    ctx.restore();
  }
}

// the statues' eyes kindling as the thing in Clement wakes them
function drawNaveIntroEyes() {
  const I = nave.intro;
  if (!I || I.eyes <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  nave.angels.forEach(a => {
    if (a.state !== 'statue') return;
    const hx = a.x - 2, hy = a.y - NAVE_ANGEL_H * 0.36, r = 26 * I.eyes * (1 + Math.sin(I.clock * 0.2) * 0.1);
    const g = ctx.createRadialGradient(hx, hy, 1, hx, hy, r);
    g.addColorStop(0, 'rgba(200,230,255,' + 0.9 * I.eyes + ')'); g.addColorStop(1, 'rgba(120,170,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

// Clement's dialogue portrait as he is changed: a knot of tentacles swallows his face and bursts out past the frame
function drawPortraitTentacles(px, py, P, t, clock) {
  const u = Math.min(1, t / 24), ease = 1 - Math.pow(1 - u, 3);
  const fx = px + P * 0.62, fy = py + P * 0.4;
  ctx.save();
  // the tentacles, radiating up, left and down out of the frame (shorter toward the text on the right)
  const n = 13;
  for (let i = 0; i < n; i++) {
    let ang = -Math.PI * 0.8 + ((i + 0.5) / n - 0.5) * Math.PI * 1.55 + Math.sin(i * 2.3) * 0.12;
    const right = Math.max(0, Math.cos(ang));
    const L = P * (0.75 + hash2(i, 91) * 0.6) * (1 - right * 0.6) * ease, steps = 18, seg = L / steps;
    let x = fx + Math.cos(ang) * P * 0.12, y = fy + Math.sin(ang) * P * 0.12;
    const pts = [];
    for (let k = 0; k <= steps; k++) {
      pts.push([x, y]);
      ang += Math.sin(clock * 0.08 + i * 1.7 + k * 0.5) * 0.17 * (k / steps + 0.25);
      x += Math.cos(ang) * seg; y += Math.sin(ang) * seg;
    }
    const sc = P / 70;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'hsla(' + ((clock * 3 + i * 40) % 360) + ',90%,70%,0.14)';
    ctx.lineWidth = 8 * sc; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    pts.forEach((p, k) => {
      const f = k / steps, r = Math.max(0.7, (4.6 - f * 3.8) * sc);
      ctx.fillStyle = 'hsl(' + (300 - f * 40 + Math.sin(clock * 0.05 + k) * 10) + ',' + (30 + f * 25) + '%,' + (22 + f * 50) + '%)';
      ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
      if (k % 2 === 0 && k < steps - 2) {
        ctx.fillStyle = 'rgba(240,215,230,0.75)';
        ctx.beginPath(); ctx.arc(p[0] + r * 0.5, p[1] + r * 0.2, r * 0.3, 0, Math.PI * 2); ctx.fill();
      }
    });
  }
  // the knot itself, swallowing the whole face: writhing coils over a dark, wet mass
  const R = P * 0.3 * (0.4 + ease * 0.6);
  const g = ctx.createRadialGradient(fx - R * 0.2, fy - R * 0.3, R * 0.1, fx, fy, R * 1.15);
  g.addColorStop(0, '#7a4a78'); g.addColorStop(0.6, '#4a2246'); g.addColorStop(1, '#2a0f28');
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const an = i / 20 * Math.PI * 2, rr = R * (1 + Math.sin(an * 5 + clock * 0.12) * 0.12);
    i ? ctx.lineTo(fx + Math.cos(an) * rr, fy + Math.sin(an) * rr * 1.15) : ctx.moveTo(fx + Math.cos(an) * rr, fy + Math.sin(an) * rr * 1.15);
  }
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) {                       // coils curling over the mass
    const a0 = i * 0.7 + clock * 0.03 * (i % 2 ? 1 : -1), rr = R * (0.25 + hash2(i, 13) * 0.6);
    ctx.strokeStyle = 'hsl(' + (290 + i * 6) + ',35%,' + (38 + i * 3) + '%)';
    ctx.lineWidth = P * 0.045;
    ctx.beginPath(); ctx.arc(fx + Math.cos(a0) * R * 0.3, fy + Math.sin(a0) * R * 0.35, rr, a0, a0 + 2.4); ctx.stroke();
  }
  for (let i = 0; i < 10; i++) {                      // suckers glistening
    const an = i * 2.4 + 0.3, rr = R * (0.2 + hash2(i, 5) * 0.7);
    ctx.fillStyle = 'rgba(245,220,235,0.8)';
    ctx.beginPath(); ctx.arc(fx + Math.cos(an) * rr, fy + Math.sin(an) * rr, P * 0.018, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Queen Seluna's mirror (seluMirror): it floats from Cyndraxx to Clement's hands, fills the view while he looks into it,
// shows the Angel that Weeps in his face, and flies back to Cyndraxx as the change takes him (drawSeluMirror() in render-pool.js)
function drawNaveMirror() {
  const I = nave.intro;
  if (!I || I.mg <= 0) return;
  const s = naveIntroStep() || {};
  const c = naveClemSpot(), p = 3.3 * NAVE_CLEM_SCALE;
  const hand = { x: c.x - 3 * p, y: c.y - 13 * p };
  const v = naveMirrorView();
  let x, y, h, a = 1;
  if (I.mg < 0.55) {                                  // out of his claws, across to Clement
    const k = I.mg / 0.55, e = k * k * (3 - 2 * k);
    x = dragon.x + 20 + (hand.x - dragon.x - 20) * e; y = dragon.y + (hand.y - dragon.y) * e - Math.sin(e * Math.PI) * 60; h = 18;
    a = Math.min(1, I.mg * 10);
  } else {                                            // he lifts it up and we see what he sees
    const k = (I.mg - 0.55) / 0.45, e = k * k * (3 - 2 * k);
    x = hand.x + (v.x - hand.x) * e; y = hand.y + (v.y - hand.y) * e; h = 18 + (v.h - 18) * e;
  }
  if (I.mback > 0) {                                  // torn out of his hands, back into Cyndraxx's claws
    const e = I.mback * I.mback * (3 - 2 * I.mback);
    x = v.x + (dragon.x + 20 - v.x) * e; y = v.y + (dragon.y + 8 - v.y) * e - Math.sin(e * Math.PI) * 50; h = v.h + (18 - v.h) * e;
    a = 1 - Math.max(0, (I.mback - 0.85) / 0.15);
  }
  if (a <= 0) return;
  if (I.mg >= 1 && !(I.mback > 0)) {                                    // the nave dims behind it
    ctx.save(); ctx.globalAlpha = 0.45 * a; ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, width, height); ctx.restore();
  }
  const shake = s.act === 'gaze' ? I.reflect * 2.5 : 0;
  drawSeluMirror(x + (Math.random() - 0.5) * shake, y + (Math.random() - 0.5) * shake, h,
    { alpha: a, glow: 0.4 + I.reflect * 0.6, clock: I.clock, clem: I.mg > 0.55 && !(I.mback > 0), reflect: I.mback > 0 ? 0 : I.reflect, crack: I.mcrack });
}
