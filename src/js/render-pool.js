// render-pool.js — Drawing for the breeding pool fight (pool.js): the scrolling cavern and shore, the shifting
// iridescent water streaming past with its wake, foam and spray, the spawn of the Angel that Weeps (a wobbling mass of pale flesh with weeping eyes, a
// cracked porcelain mask sunk in it, a maw, tentacles, scorch marks), the tentacles lashing up out of the water,
// the slime and spawnlings, Queen Seluna on her rock (her lightning, her ward on him, the infection), her
// spider Ilythra (leaping, biting, seized, dead on the shore), Brown Jenkins, Nyarlathotep rising out of the
// dark, the cracked roof and the daylight, the spawn's health bar and the lines spoken in the fight.
// Classic script: shares global scope with the other src/js files.

// the still part of the chamber: the dark above the lake and faint glows of fungus far off (cached per size)
let poolChamberCache = null;
function poolChamber() {
  const W = width, H = height;
  if (poolChamberCache && poolChamberCache.W === W && poolChamberCache.H === H) return poolChamberCache;
  const farY = poolFarY();
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, farY);
  bg.addColorStop(0, '#030207'); bg.addColorStop(0.6, '#0f0819'); bg.addColorStop(1, '#1a0e2a');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  poolChamberCache = { W: W, H: H, c: c };
  return poolChamberCache;
}

// a ridge of rock along the far side, scrolled at its own parallax
function poolRidge(off, step, baseY, minH, varH, col, salt) {
  const i0 = Math.floor(off / step);
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, baseY + 2);
  for (let i = i0; i <= i0 + Math.ceil(width / step) + 1; i++) ctx.lineTo(i * step - off, baseY - minH - hash2(i, salt) * varH);
  ctx.lineTo(width, baseY + 2); ctx.closePath(); ctx.fill();
}
function poolCell(i, salt) { return hash2(i | 0, salt); }

// the moving cavern: far glows, the far walls, the roof and its stalactites, all passing at their own depths
function drawPoolBackdrop(P) {
  const W = width, H = height, farY = poolFarY(), sc = P.scroll;
  ctx.drawImage(poolChamber().c, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  { const step = 220, off = sc * 0.1, i0 = Math.floor(off / step);
    for (let i = i0 - 1; i <= i0 + Math.ceil(W / step) + 1; i++) {
      const x = i * step + poolCell(i, 301) * 160 - off, y = farY - 40 - poolCell(i, 302) * H * 0.25, r = 60 + poolCell(i, 303) * 90;
      const gl = ctx.createRadialGradient(x, y, 2, x, y, r);
      gl.addColorStop(0, drowNeon(DROW_NEON[((i % 4) + 4) % 4], 45, 0.16)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    } }
  ctx.restore();
  poolRidge(sc * 0.18, 44, farY, 40, 80, '#0b0714', 304);
  poolRidge(sc * 0.32, 30, farY, 14, 36, '#07040d', 305);
  // neon specks of fungus on the far shore
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  { const step = 34, off = sc * 0.32, i0 = Math.floor(off / step);
    for (let i = i0; i <= i0 + Math.ceil(W / step) + 1; i++) {
      if (poolCell(i, 205) < 0.4) continue;
      ctx.fillStyle = drowNeon(DROW_NEON[((i % 4) + 4) % 4], 65, 0.35 + Math.sin(P.clock * 0.05 + i) * 0.2);
      ctx.fillRect(i * step + poolCell(i, 207) * 20 - off, farY - 10 - poolCell(i, 206) * 40, 2, 2);
    } }
  ctx.restore();
  // the roof and its stalactites (clear of the thin place once she shows it to him)
  ctx.fillStyle = '#05030a';
  ctx.fillRect(0, 0, W, 12);
  const cx = poolCrackX(), clear = P.after;
  { const step = 40, off = sc * 0.55, i0 = Math.floor(off / step);
    for (let i = i0 - 1; i <= i0 + Math.ceil(W / step) + 1; i++) {
      if (poolCell(i, 309) < 0.25) continue;
      const x = i * step + poolCell(i, 306) * 26 - off;
      if (clear && Math.abs(x - cx) < 50) continue;
      const w = 12 + poolCell(i, 307) * 30, h = 26 + poolCell(i, 308) * H * 0.18;
      ctx.beginPath(); ctx.moveTo(x - w / 2, 0); ctx.lineTo(x + w / 2, 0); ctx.lineTo(x + Math.sin(i) * 5, h); ctx.closePath(); ctx.fill();
    } }
  if (clear) {
    // the thin place: cracks and pale roots pushing down through the stone
    ctx.strokeStyle = '#1c1426'; ctx.lineWidth = 2;
    for (let k = 0; k < 7; k++) {
      ctx.beginPath(); let x = cx + (k - 3) * 8, y = 0; ctx.moveTo(x, y);
      for (let j = 0; j < 5; j++) { x += (hash2(k * 7 + j, 309) - 0.5) * 18; y += 6 + hash2(k * 7 + j, 310) * 8; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.strokeStyle = '#6e5a48'; ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      ctx.lineWidth = 2.5 - k * 0.25;
      const x0 = cx - 30 + k * 12, L = 30 + hash2(k, 311) * 50;
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.quadraticCurveTo(x0 + (hash2(k, 312) - 0.5) * 30, L * 0.5, x0 + (hash2(k, 313) - 0.5) * 20, L); ctx.stroke();
    }
  }
}

// the lake, from its far edge to the shore: shifting iridescent bands and waves streaming past, nearer
// water moving faster; it burns once the spawn is dead
function drawPoolWater(P) {
  const W = width, farY = poolFarY(), lakeY = poolLakeY(), shY = poolShoreY(), t = P.clock, sc = P.scroll;
  const dead = P.spawn.dead || 0;
  const bot = shY + 14, bands = 24, bh = (bot - farY) / bands;
  for (let b = 0; b < bands; b++) {
    const y = farY + b * bh, depth = b / bands;
    const gr = ctx.createLinearGradient(0, 0, W, 0);
    for (let k = 0; k <= 4; k++) {
      const hue = (t * 1.6 + b * 9 + k * 70 + sc * 0.4 + Math.sin(t * 0.02 + b * 0.3) * 40) % 360;
      const l = 16 + 18 * depth + Math.sin(t * 0.08 + b + k) * 5;
      gr.addColorStop(k / 4, dead > 0.3 ? 'hsla(' + (10 + k * 6) + ',80%,' + (l * 0.75) + '%,1)' : 'hsla(' + hue + ',55%,' + l + '%,1)');
    }
    ctx.fillStyle = gr; ctx.fillRect(0, y, W, bh + 1);
  }
  ctx.fillStyle = 'rgba(5,2,10,0.45)'; ctx.fillRect(0, farY, W, bot - farY);
  // the far edge catching the light
  ctx.fillStyle = 'rgba(220,210,255,0.18)'; ctx.fillRect(0, farY, W, 1.5);
  // wave crests streaming past: far ones slow and small, near ones fast and tall
  const rows = 11;
  for (let k = 0; k < rows; k++) {
    const u = k / (rows - 1), y = farY + 4 + u * (shY - farY - 2);
    const par = 0.45 + 0.6 * u, amp = 1 + u * 3.2, fq = 0.05 - u * 0.025, off = sc * par;
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.07 + u * 0.12) + ')'; ctx.lineWidth = 1 + u;
    ctx.beginPath();
    for (let x = -8; x <= W + 8; x += 10) {
      const yy = y + Math.sin((x + off) * fq + t * 0.05 + k * 1.7) * amp + Math.sin((x + off) * fq * 2.3 - t * 0.03 + k) * amp * 0.4;
      x > -8 ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
    }
    ctx.stroke();
    // flecks of foam riding the crests
    const step = 60 - u * 20, i0 = Math.floor(off / step);
    ctx.fillStyle = 'rgba(240,245,255,' + (0.15 + u * 0.3) + ')';
    for (let i = i0; i <= i0 + Math.ceil(W / step) + 1; i++) {
      if (hash2(i, 330 + k) < 0.55) continue;
      const fx = i * step + hash2(i, 350 + k) * step - off;
      const fy = y + Math.sin((fx + off) * fq + t * 0.05 + k * 1.7) * amp - 1;
      ctx.fillRect(fx, fy, 4 + u * 10 * hash2(i, 370 + k), 1 + u);
    }
  }
  // the pool burning once the spawn is dead: low fires all across the water
  const S = P.spawn;
  if (dead > 0.3) {
    const k = Math.min(1, (dead - 0.3) / 0.4);
    const step = Math.max(70, W * 0.14), i0 = Math.floor(sc / step);
    for (let i = i0 - 1; i <= i0 + Math.ceil(W / step) + 1; i++) {
      const fx = i * step + hash2(i, 391) * step * 0.6 - sc, fy = lakeY + 2 + hash2(i, 392) * (shY - lakeY - 14);
      const near = (fy - farY) / (shY - farY), fl = 0.6 + 0.4 * Math.sin(t * 0.05 + i * 1.3);
      drawFlame(fx, fy, (16 + 16 * near) * k, (22 + 26 * fl * near + 10) * k, 50 + (i % 9) * 2.7, 0.85 * k);
    }
  }
  // the spawn's glow on the water
  if (S.rise > 0 && S.sink < 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(S.x, lakeY + 10, 4, S.x, lakeY + 10, S.R * 2);
    gl.addColorStop(0, 'rgba(200,220,255,' + 0.16 * S.rise * (1 - S.sink) + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(S.x - S.R * 2, farY, S.R * 4, shY - farY);
    ctx.restore();
  }
}

// the waves it leaves: rings spreading from where it passed, carried off with the water (a V of wake behind it)
function drawPoolRipples(P) {
  const farY = poolFarY(), lakeY = poolLakeY(), shY = poolShoreY();
  ctx.save();
  ctx.beginPath(); ctx.rect(0, farY + 1, width, shY - farY + 4); ctx.clip();
  ctx.lineCap = 'round';
  P.ripples.forEach(r => {
    const x = r.wx - P.scroll, rx = r.r0 * 0.6 + r.t * 1.1, ry = rx * 0.26, a = 0.38 * (1 - r.t / 110);
    if (x + rx < 0 || x - rx > width) return;
    ctx.strokeStyle = 'rgba(235,240,255,' + a + ')'; ctx.lineWidth = Math.max(0.6, 2 - r.t / 60);
    ctx.beginPath(); ctx.ellipse(x, lakeY + 6, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,190,255,' + a * 0.5 + ')'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, lakeY + 6, rx * 0.8, ry * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
  });
  ctx.restore();
}

// white water churned up round its base, and the bow wave it shoves ahead as it backs away
function drawPoolFoam(P) {
  const S = P.spawn, lakeY = poolLakeY(), t = P.t;
  if (S.rise <= 0.2 || S.sink >= 0.9) return;
  const k = Math.min(1, P.vs / POOL_SCROLL), w = S.R * 1.15, a = Math.min(1, S.rise) * (1 - S.sink);
  ctx.save();
  ctx.globalAlpha = a;
  // the bow wave: a hump of water on its right
  const bx = S.x + S.R * 0.95;
  const gr = ctx.createLinearGradient(0, lakeY - 14 * k - 4, 0, lakeY + 8);
  gr.addColorStop(0, 'rgba(240,245,255,0.85)'); gr.addColorStop(1, 'rgba(120,140,200,0.2)');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(bx - S.R * 0.5, lakeY + 6);
  ctx.quadraticCurveTo(bx, lakeY - 16 * k - 4 + Math.sin(t * 0.2) * 2, bx + S.R * 0.55, lakeY + 6);
  ctx.closePath(); ctx.fill();
  // foam round the base
  for (let i = 0; i < 18; i++) {
    const u = i / 17 - 0.5, fx = S.x + u * w * 2.1, wob = Math.sin(t * 0.25 + i * 1.9);
    const fr = 4 + Math.abs(Math.sin(i * 7.3)) * 6 + wob * 2;
    ctx.fillStyle = i % 3 ? 'rgba(240,244,255,0.75)' : 'rgba(200,215,255,0.6)';
    ctx.beginPath(); ctx.ellipse(fx, lakeY + 4 + Math.sin(i * 3.1) * 3, fr * 1.6, fr * 0.7, 0, 0, Math.PI * 2); ctx.fill();
  }
  // a trail of froth streaming off behind it
  for (let i = 0; i < 10; i++) {
    const d = ((t * P.vs * 0.5 + i * 23) % 230), fx = S.x - S.R * 0.9 - d, al = (1 - d / 230) * 0.5 * k;
    ctx.fillStyle = 'rgba(235,240,255,' + al + ')';
    ctx.fillRect(fx, lakeY + 6 + Math.sin(i * 2.7) * (4 + d * 0.06), 8 + (i % 3) * 5, 2);
  }
  ctx.restore();
}

// the spray: drops thrown up from the water, falling back
function drawPoolSpray(P) {
  P.spray.forEach(d => {
    const a = Math.min(1, d.life / 20);
    ctx.fillStyle = d.hue < 0 ? 'rgba(238,244,255,' + 0.85 * a + ')' : 'hsla(' + d.hue + ',60%,75%,' + 0.85 * a + ')';
    ctx.fillRect(d.x, d.y, d.s, d.s * 1.3);
  });
}

// the shore along the bottom of the screen, streaming past: wet black rock, pebbles, lumps of stone and
// clumps of glowing fungus, with the water lapping at its edge
function poolShoreEdge(wx) {
  const c = Math.floor(wx / 60), f = wx / 60 - c, e = f * f * (3 - 2 * f);
  return (hash2(c, 314) * (1 - e) + hash2(c + 1, 314) * e) * 10 - 5 + Math.sin(wx * 0.05) * 1.5;
}
function drawPoolShore(P) {
  const W = width, H = height, shY = poolShoreY(), off = P.scroll, t = P.clock;
  // the water lapping at the edge
  ctx.fillStyle = 'rgba(230,236,255,0.35)';
  ctx.beginPath(); ctx.moveTo(0, shY + 6);
  for (let x = 0; x <= W + 10; x += 10) ctx.lineTo(x, shY - 3 + poolShoreEdge(x + off) + Math.sin((x + off) * 0.07 + t * 0.12) * 2.5);
  ctx.lineTo(W, shY + 6); ctx.closePath(); ctx.fill();
  // lumps of rock along the edge, behind the shore
  { const step = 150, i0 = Math.floor(off / step);
    for (let i = i0 - 1; i <= i0 + Math.ceil(W / step) + 1; i++) {
      if (hash2(i, 316) < 0.45) continue;
      const x = i * step + hash2(i, 317) * 90 - off, w = 18 + hash2(i, 318) * 30, h = 10 + hash2(i, 319) * 22;
      ctx.fillStyle = '#0e0916';
      ctx.beginPath(); ctx.moveTo(x - w, shY + 6); ctx.lineTo(x - w * 0.5, shY - h * 0.6); ctx.lineTo(x - w * 0.1, shY - h); ctx.lineTo(x + w * 0.4, shY - h * 0.7); ctx.lineTo(x + w, shY + 6); ctx.fill();
      ctx.fillStyle = 'rgba(150,120,220,0.25)'; ctx.fillRect(x - w * 0.5, shY - h * 0.6, w * 0.4, 1.5);
    } }
  // the shore itself
  ctx.fillStyle = '#120c1b';
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W + 10; x += 10) ctx.lineTo(x, shY + poolShoreEdge(x + off));
  ctx.lineTo(W + 10, H); ctx.closePath(); ctx.fill();
  const sg = ctx.createLinearGradient(0, shY, 0, H);
  sg.addColorStop(0, 'rgba(60,40,90,0.35)'); sg.addColorStop(0.3, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = sg; ctx.fillRect(0, shY - 6, W, H - shY + 6);
  // the wet edge catching the colors of the water
  ctx.strokeStyle = 'hsla(' + (t * 1.6 % 360) + ',60%,70%,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W + 10; x += 10) { const y = shY + poolShoreEdge(x + off) + 1; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  // pebbles
  { const step = 26, i0 = Math.floor(off / step);
    for (let i = i0; i <= i0 + Math.ceil(W / step) + 1; i++) {
      if (hash2(i, 320) < 0.4) continue;
      const x = i * step + hash2(i, 321) * 18 - off, y = shY + 8 + hash2(i, 322) * (H - shY - 12), r = 1.5 + hash2(i, 323) * 4;
      ctx.fillStyle = '#231a30'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(170,150,220,0.25)'; ctx.fillRect(x - r * 0.6, y - r * 0.8, r, 1);
    } }
  // clumps of glowing fungus
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  { const step = 110, i0 = Math.floor(off / step);
    for (let i = i0 - 1; i <= i0 + Math.ceil(W / step) + 1; i++) {
      if (hash2(i, 324) < 0.55) continue;
      const x = i * step + hash2(i, 325) * 70 - off, y = shY + 10 + hash2(i, 326) * (H - shY - 20);
      const hue = DROW_NEON[((i % 4) + 4) % 4];
      const gl = ctx.createRadialGradient(x, y, 1, x, y, 26);
      gl.addColorStop(0, drowNeon(hue, 55, 0.3)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl; ctx.fillRect(x - 26, y - 26, 52, 52);
      for (let k = 0; k < 3; k++) { ctx.fillStyle = drowNeon(hue, 65, 0.8); ctx.beginPath(); ctx.ellipse(x - 6 + k * 6, y - k % 2 * 3, 3.5, 2.2, 0, Math.PI, 0); ctx.fill(); }
    } }
  ctx.restore();
}

// one tentacle from (x0, y0), rising with a curl; u along it from base to tip
function drawPoolTentacle(x0, y0, len, ang, curl, t, seed, thick, col) {
  const n = 16, pts = [];
  let x = x0, y = y0, a = ang;
  for (let i = 0; i <= n; i++) {
    pts.push([x, y]);
    a += curl / n + Math.sin(t * 0.05 + seed + i * 0.5) * 0.06;
    x += Math.cos(a) * len / n; y += Math.sin(a) * len / n;
  }
  pts.forEach((p, i) => {
    const u = i / n, r = thick * (1 - u * 0.85) + 1;
    ctx.fillStyle = col(u);
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
    if (i % 2 === 0 && u < 0.9) { ctx.fillStyle = 'rgba(245,225,235,0.6)'; ctx.beginPath(); ctx.arc(p[0] + Math.cos(ang + 1.6) * r * 0.5, p[1] + Math.sin(ang + 1.6) * r * 0.5, r * 0.28, 0, Math.PI * 2); ctx.fill(); }
  });
}

function poolFleshCol(dead) {
  return u => dead > 0.3 ? 'hsl(15,20%,' + (32 - dead * 14 + u * 6) + '%)' : 'hsl(' + (300 - u * 40) + ',18%,' + (62 - u * 14) + '%)';
}

// the spawn: a tall wobbling column of pale flesh rising out of the water, wider at the base, leaning back
// as it is dragged through the lake; folds of skin, weeping eyes up its whole height, the mask, the maw
function drawPoolSpawn(P) {
  const S = P.spawn;
  if (S.rise <= 0 || S.sink >= 1) return;
  const W = width, lakeY = poolLakeY(), t = P.t;
  const R = S.R, Ry = S.Ry, x = S.x, cy = poolSpawnCY() + S.sink * Ry * 1.7;
  const dead = S.dead || 0, lean = poolSpawnLean();
  const pt = (u, v) => ({ x: x + u * R - v * R * lean + poolSpawnBend(v), y: cy + v * Ry });
  const swell = 1 + S.swell * 0.07 + (S.wail > 0 ? Math.sin(t * 0.5) * 0.025 : 0);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, lakeY + 3); ctx.clip();
  // the tentacles that never leave it, curling up out of the water around it, and a crown of them on top
  const col = poolFleshCol(dead);
  const thrash = P.bind > 0 ? 3 : Math.max(S.wail > 0 ? 2.2 : 1, 1 + S.writhe * 2);
  if (P.bind > 0) ctx.translate((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2);   // straining against her chains
  // rising out of the water round it
  [[-1.45, -1.9, -1.1, 0.6], [-1.2, -1.75, -1.0, 0.75], [-0.85, -1.6, -0.6, 0.55], [0.9, -1.4, 0.7, 0.55], [1.2, -1.25, 0.9, 0.7], [1.5, -1.1, 1.1, 0.5]].forEach((d, i) => {
    drawPoolTentacle(x + d[0] * R, lakeY + 6, Ry * d[3] * (1 - S.sink * 0.6), d[1] + Math.sin(t * 0.03 * thrash + i) * 0.15, d[2], t * thrash, i * 3 + S.seed, R * 0.15, col);
  });
  // trailing out of its back and flanks, streaming behind it as it is dragged
  [[0.85, -0.55, -0.35, 1.1], [0.9, -0.15, 0.1, 1.0], [0.8, 0.25, 0.35, 0.9], [-0.85, -0.4, -2.6, 0.7], [-0.9, 0.1, 2.5, 0.6]].forEach((d, i) => {
    const b = pt(d[0], d[1]);
    drawPoolTentacle(b.x, b.y, R * d[3], d[2] + Math.sin(t * 0.05 * thrash + i * 1.7) * 0.3, (i % 2 ? 1 : -1) * 0.9, t * thrash, i * 7 + S.seed + 4, R * 0.11, col);
  });
  // a crown of them on top
  [[-0.25, -2.0, -1.4], [0.2, -1.2, 1.3], [0.0, -1.6, 0.6], [-0.4, -2.3, -0.9], [0.35, -0.95, 1.6]].forEach((d, i) => {
    const b = pt(d[0], -0.88);
    drawPoolTentacle(b.x, b.y, R * (0.9 + (i % 3) * 0.15), d[1] + Math.sin(t * 0.04 * thrash + i * 2) * 0.25, d[2], t * thrash, i * 5 + S.seed + 9, R * 0.1, col);
  });
  // the body
  const path = () => {
    ctx.beginPath();
    for (let i = 0; i <= 56; i++) {
      const a = i / 56 * Math.PI * 2, sn = Math.sin(a);
      const r = swell * (1 + 0.06 * Math.sin(3 * a + t * 0.05 + S.seed) + 0.04 * Math.sin(5 * a - t * 0.07) + 0.025 * Math.sin(9 * a + t * 0.11));
      const p = pt(Math.cos(a) * r * (1 + 0.22 * sn), sn * swell * (1 + 0.03 * Math.sin(4 * a + t * 0.06)));
      i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
    }
    ctx.closePath();
  };
  path();
  const top = pt(-0.3, -0.5);
  const bg = ctx.createRadialGradient(top.x, top.y, R * 0.1, x, cy, Ry * 1.1);
  if (dead > 0.3) { bg.addColorStop(0, '#6a4a40'); bg.addColorStop(0.6, '#3a2420'); bg.addColorStop(1, '#170c0a'); }
  else { bg.addColorStop(0, '#f1e6ee'); bg.addColorStop(0.45, '#bca6bd'); bg.addColorStop(1, '#5d4562'); }
  ctx.fillStyle = bg; ctx.fill();
  ctx.save();
  path(); ctx.clip();
  // an oily, shifting sheen
  ctx.globalCompositeOperation = 'lighter';
  const sh = ctx.createLinearGradient(x - R, cy - Ry, x + R, cy + Ry);
  for (let k = 0; k <= 4; k++) sh.addColorStop(k / 4, 'hsla(' + ((t * 2 + k * 80) % 360) + ',80%,60%,' + 0.14 * (1 - dead) + ')');
  ctx.fillStyle = sh; ctx.fillRect(x - R * 1.6, cy - Ry * 1.2, R * 3.2, Ry * 2.4);
  ctx.globalCompositeOperation = 'source-over';
  // folds of skin ringing the column, and a shadowed side
  ctx.strokeStyle = 'rgba(70,40,70,' + 0.3 * (1 - dead * 0.5) + ')'; ctx.lineWidth = 2;
  for (let k = 0; k < 6; k++) {
    const v = -0.78 + k * 0.27 + Math.sin(t * 0.04 + k) * 0.015;
    const a = pt(-1.2, v), b = pt(1.2, v), m = pt(0, v + 0.05);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(m.x, m.y + R * 0.15, b.x, b.y); ctx.stroke();
  }
  const sd = ctx.createLinearGradient(x - R, 0, x + R * 1.2, 0);
  sd.addColorStop(0, 'rgba(0,0,0,0)'); sd.addColorStop(0.6, 'rgba(0,0,0,0)'); sd.addColorStop(1, 'rgba(40,10,40,0.45)');
  ctx.fillStyle = sd; ctx.fillRect(x - R * 1.6, cy - Ry * 1.2, R * 3.2, Ry * 2.4);
  // pale blue veins
  ctx.strokeStyle = 'rgba(120,160,220,' + 0.35 * (1 - dead) + ')'; ctx.lineWidth = 1.2;
  for (let k = 0; k < 9; k++) {
    const a = k * 0.8 + S.seed, c0 = pt(Math.cos(a) * 0.2, Math.sin(a) * 0.15), c1 = pt(Math.cos(a + 0.4) * 0.6, Math.sin(a + 0.4) * 0.5), c2 = pt(Math.cos(a + 0.2) * 0.95, Math.sin(a + 0.2) * 0.85);
    ctx.beginPath(); ctx.moveTo(c0.x, c0.y); ctx.quadraticCurveTo(c1.x, c1.y, c2.x, c2.y); ctx.stroke();
  }
  // scorch marks where his fire struck
  S.burns.forEach(b => {
    const bp = pt(b.x, b.y);
    ctx.fillStyle = 'rgba(30,12,8,0.75)';
    ctx.beginPath(); ctx.ellipse(bp.x, bp.y, b.s * R, b.s * R * 0.7, b.x, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,40,' + 0.5 * b.heat + ')';
    ctx.beginPath(); ctx.ellipse(bp.x, bp.y, b.s * R * 0.5, b.s * R * 0.35, b.x, 0, Math.PI * 2); ctx.fill();
  });
  // the maw, gaping as it wails or swells to spit
  const open = Math.max(S.swell, S.wail > 0 ? 0.6 + Math.sin(t * 0.4) * 0.3 : 0.08);
  const mp = pt(0.02, 0.24), mx = mp.x, my = mp.y;
  ctx.fillStyle = '#1a0614';
  ctx.beginPath(); ctx.ellipse(mx, my, R * 0.26, R * 0.05 + R * 0.2 * open, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe6d8';
  for (let k = -3; k <= 3; k++) {
    const tx = mx + k * R * 0.065, ht = R * 0.06 * open + 1, oy = R * 0.05 + R * 0.2 * open * 0.9;
    ctx.beginPath(); ctx.moveTo(tx - 2, my - oy); ctx.lineTo(tx + 2, my - oy); ctx.lineTo(tx, my - oy + ht); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 2, my + oy); ctx.lineTo(tx + 2, my + oy); ctx.lineTo(tx, my + oy - ht); ctx.fill();
  }
  ctx.restore();
  // the Angel's cracked porcelain mask, sunk in the flesh
  const mk = pt(-0.08, -0.45);
  drawPoolMask(mk.x, mk.y, R * 0.42, t, dead, S.wail > 0);
  // its eyes, weeping
  poolSpawnEyes().forEach((e, i) => {
    const ep = pt(e[0], e[1]), ex = ep.x, ey = ep.y, er = e[2] * R;
    const blink = Math.max(0.12, Math.min(1, Math.abs(Math.sin(t * 0.013 + i * 1.7)) * 4)) * (1 - dead * 0.85);
    ctx.fillStyle = '#7a5a72';
    ctx.beginPath(); ctx.ellipse(ex, ey, er * 1.15, er * 0.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f6f2ee';
    ctx.beginPath(); ctx.ellipse(ex, ey, er, er * 0.65 * blink, 0, 0, Math.PI * 2); ctx.fill();
    if (blink > 0.3) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const glow = 0.5 + S.swell * 0.5 + (S.flash > 0 ? 0.3 : 0);
      ctx.fillStyle = 'rgba(150,200,255,' + glow + ')';
      ctx.beginPath(); ctx.arc(ex + Math.sin(t * 0.02 + i) * er * 0.2, ey, er * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#10182a';
      ctx.beginPath(); ctx.arc(ex + Math.sin(t * 0.02 + i) * er * 0.2, ey, er * 0.18, 0, Math.PI * 2); ctx.fill();
    }
    // the tears, running down the flesh
    if (dead < 0.6) {
      ctx.fillStyle = 'rgba(200,230,255,0.75)';
      const run = Math.min(R * 0.7, Ry * 0.22);
      for (let k = 0; k < 2; k++) {
        const d = (t * 0.8 + i * 13 + k * run * 0.5) % run;
        ctx.beginPath(); ctx.ellipse(ex + Math.sin(i) * 2, ey + er * 0.6 + d, 1.8, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(200,230,255,0.25)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(ex, ey + er * 0.6); ctx.lineTo(ex + Math.sin(i) * 2, ey + er * 0.6 + run); ctx.stroke();
    }
  });
  // a white flash where it is struck
  if (S.flash > 0) { ctx.save(); path(); ctx.fillStyle = 'rgba(255,255,255,' + S.flash * 0.04 + ')'; ctx.fill(); ctx.restore(); }
  // burning as it dies
  if (dead > 0) {
    for (let i = 0; i < 9; i++) {
      const fp = pt((i % 2 ? 0.5 : -0.5) * (0.6 + (i % 3) * 0.2), -0.85 + i * 0.18);
      drawFlame(fp.x, fp.y, R * 0.5 * Math.min(1, dead * 2), R * (0.6 + 0.3 * Math.sin(t * 0.1 + i)), i * 3.1, Math.min(1, dead * 2) * (1 - S.sink * 0.5));
    }
  } else {
    S.burns.forEach((b, i) => { if (b.heat > 0.45) { const bp = pt(b.x, b.y); drawFlame(bp.x, bp.y + 4, b.s * R * 1.6, b.s * R * 3 * b.heat, i * 2.3, b.heat); } });
  }
  ctx.restore();
}

// the mask the Angel wears, cracked, one eye-hole holding a weeping eye
function drawPoolMask(x, y, s, t, dead, wail) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.22 + (wail ? Math.sin(t * 0.3) * 0.05 : 0));
  const g = ctx.createLinearGradient(-s, -s, s, s);
  g.addColorStop(0, dead > 0.3 ? '#8a7a70' : '#fbf8f2'); g.addColorStop(1, dead > 0.3 ? '#3a302c' : '#c9c2ba');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.8, s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(80,70,70,0.6)'; ctx.lineWidth = 1; ctx.stroke();
  // serene painted brows, nose, closed lips
  ctx.strokeStyle = 'rgba(110,100,110,0.7)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.36); ctx.quadraticCurveTo(-s * 0.3, -s * 0.46, -s * 0.1, -s * 0.36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.36); ctx.quadraticCurveTo(s * 0.3, -s * 0.46, s * 0.5, -s * 0.36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s * 0.15); ctx.lineTo(-s * 0.06, s * 0.2); ctx.lineTo(s * 0.06, s * 0.22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.48); ctx.quadraticCurveTo(0, s * 0.54, s * 0.2, s * 0.48); ctx.stroke();
  // eye-holes: one dark, one with an eye in it
  ctx.fillStyle = '#0c0810';
  ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.18, s * 0.17, s * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(s * 0.3, -s * 0.18, s * 0.17, s * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  if (dead < 0.8) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(150,200,255,0.9)';
    ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.18, s * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // its painted tear, and real ones spilling from the holes
  ctx.strokeStyle = 'rgba(90,120,170,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.08); ctx.quadraticCurveTo(-s * 0.34, s * 0.15, -s * 0.28, s * 0.32); ctx.stroke();
  ctx.fillStyle = 'rgba(200,230,255,0.85)';
  [-0.3, 0.3].forEach((ex, i) => { const d = (t * 0.7 + i * 20) % (s * 0.9); ctx.beginPath(); ctx.ellipse(s * ex, -s * 0.08 + d, 1.6, 2.4, 0, 0, Math.PI * 2); ctx.fill(); });
  // the crack, with something pale showing through
  ctx.strokeStyle = '#2a1f24'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(s * 0.15, -s); ctx.lineTo(s * 0.05, -s * 0.6); ctx.lineTo(s * 0.22, -s * 0.38); ctx.lineTo(s * 0.12, -s * 0.05); ctx.lineTo(s * 0.32, s * 0.3); ctx.lineTo(s * 0.26, s * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.22, -s * 0.38); ctx.lineTo(s * 0.5, -s * 0.5); ctx.stroke();
  // a broken-off corner, tentacle tips worming out of the gap
  ctx.fillStyle = '#4a3448';
  ctx.beginPath(); ctx.moveTo(s * 0.55, s * 0.4); ctx.lineTo(s * 0.78, s * 0.1); ctx.lineTo(s * 0.62, s * 0.75); ctx.fill();
  ctx.strokeStyle = 'hsl(300,18%,62%)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(s * 0.64, s * 0.4); ctx.quadraticCurveTo(s * (0.8 + k * 0.1), s * (0.3 + Math.sin(t * 0.08 + k) * 0.15), s * (0.9 + k * 0.08), s * (0.2 + k * 0.2)); ctx.stroke(); }
  ctx.restore();
}

// a tentacle shooting out of its side. While it gathers, the flesh bulges and glows where it will burst out and
// a faint wavering line of light runs out from there across the screen at its height
function drawPoolLash(L, t) {
  const b = poolLashBase(L);
  if (L.phase === 'warn') {
    const u = L.t / POOL_LASH_WARN;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const r = 18 + u * 22;
    const gl = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, r);
    gl.addColorStop(0, 'rgba(220,190,255,' + (0.3 + u * 0.6) + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(b.x - r, b.y - r, r * 2, r * 2);
    // the path it will take
    ctx.strokeStyle = 'rgba(200,170,255,' + (0.08 + u * 0.3) * (0.7 + 0.3 * Math.sin(t * 0.5)) + ')';
    ctx.lineWidth = 2 + u * 4; ctx.setLineDash([10, 8]); ctx.lineDashOffset = t * 2;
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - L.len * Math.min(1, u * 1.5), L.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // the bulge in the flesh, swelling
    ctx.fillStyle = 'hsl(300,18%,' + (64 + u * 10) + '%)';
    ctx.beginPath(); ctx.ellipse(b.x - u * 6, b.y, 6 + u * 12, 8 + u * 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(80,40,80,0.5)';
    ctx.beginPath(); ctx.ellipse(b.x - u * 8, b.y, 2 + u * 4, 3 + u * 6, 0, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const pts = poolLashPts(L);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, width, poolLakeY() + 4); ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'hsla(' + (t * 3 % 360) + ',90%,70%,0.14)'; ctx.lineWidth = 28; ctx.lineCap = 'round';
  ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  const burnt = 1 - L.hp / POOL_LASH_HP;
  pts.forEach((p, k) => {
    const u = k / (pts.length - 1);
    ctx.fillStyle = L.flash > 0 ? '#fff4e0' : 'hsl(' + (300 - u * 40) + ',' + (18 - burnt * 10) + '%,' + (60 - u * 14 - burnt * 25) + '%)';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    // suckers along its underside
    if (k % 2 === 0 && u < 0.92) { ctx.fillStyle = 'rgba(245,220,235,0.75)'; ctx.beginPath(); ctx.arc(p.x, p.y + p.r * 0.55, p.r * 0.3, 0, Math.PI * 2); ctx.fill(); }
  });
  ctx.restore();
}

// Seluna's restraining spell: rings of violet glyphs locked round the spawn, chains of light anchoring it to
// the lake bed, and a beam from her hand as the spell takes hold
function drawPoolBind(P) {
  const S = P.spawn, U = P.selu, t = P.clock;
  if (P.bind <= 0 && U.bindWind <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  if (U.bindWind > 0) {
    // glyphs gathering on the spawn as she winds up
    const k = 1 - U.bindWind / POOL_BIND_WIND;
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 + t * 0.06, q = poolSpawnPt(Math.cos(a) * 1.3 * (1 - k * 0.3), Math.sin(a) * 0.9);
      ctx.fillStyle = 'rgba(210,170,255,' + 0.8 * k + ')';
      ctx.fillRect(q.x - 2, q.y - 4, 4, 2); ctx.fillRect(q.x - 1, q.y - 2, 2, 6);
    }
    ctx.restore();
    return;
  }
  const a = Math.min(1, (POOL_BIND_FRAMES - P.bind) / 10, P.bind / 20);
  // the beam from her hand as it takes hold
  const since = POOL_BIND_FRAMES - P.bind;
  if (since < 26) {
    const h = poolSeluHand(U, POOL_SELU_SC), q = poolSpawnPt(-0.3, -0.2), ba = 1 - since / 26;
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? 'rgba(250,240,255,' + ba + ')' : 'rgba(160,100,255,' + 0.6 * ba + ')';
      ctx.lineWidth = pass ? 3 : 12;
      ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    }
  }
  // chains of light from the rings down into the water
  const lakeY = poolLakeY();
  [-1.05, 1.05].forEach((u, i) => {
    const top = poolSpawnPt(u * 0.9, -0.15 + i * 0.2), bx = top.x + (i ? 30 : -30);
    ctx.strokeStyle = 'rgba(190,140,255,' + 0.7 * a + ')'; ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]); ctx.lineDashOffset = -t;
    ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(bx, lakeY + 4); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(220,190,255,' + 0.6 * a + ')';
    ctx.beginPath(); ctx.ellipse(bx, lakeY + 4, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  });
  // the rings of glyphs, tight round its body, turning
  [-0.62, -0.1, 0.38].forEach((v, i) => {
    const c = poolSpawnPt(0, v), rx = S.R * 1.12 * (1 + 0.22 * v) + Math.sin(t * 0.4 + i) * 1.5, ry = rx * 0.28;
    ctx.strokeStyle = 'rgba(180,120,255,' + 0.85 * a + ')'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(c.x, c.y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(250,235,255,' + 0.9 * a + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(c.x, c.y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(240,220,255,' + a + ')';
    for (let k = 0; k < 12; k++) {
      const an = k / 12 * Math.PI * 2 + t * 0.05 * (i % 2 ? -1 : 1);
      if (Math.sin(an) < -0.2) continue;               // the far side is behind it
      const x = c.x + Math.cos(an) * rx, y = c.y + Math.sin(an) * ry;
      ctx.fillRect(x - 2.5, y - 4, 5, 2); ctx.fillRect(x - 1, y - 3, 2, 7);
    }
  });
  ctx.restore();
}

function drawPoolGlob(g, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(g.x, g.y, 1, g.x, g.y, g.r * 2.4);
  gl.addColorStop(0, 'hsla(' + ((g.hue + t * 4) % 360) + ',90%,75%,0.9)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl; ctx.fillRect(g.x - g.r * 2.4, g.y - g.r * 2.4, g.r * 4.8, g.r * 4.8);
  ctx.restore();
  ctx.fillStyle = 'rgba(235,245,255,0.9)';
  ctx.beginPath(); ctx.ellipse(g.x, g.y, g.r * 0.7, g.r * 0.9, Math.atan2(g.vy, g.vx) + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
}

function drawPoolLing(g, t) {
  const col = poolFleshCol(0);
  for (let k = 0; k < 3; k++) drawPoolTentacle(g.x, g.y + 4, g.r * 1.6, Math.PI * (0.3 + k * 0.2), Math.sin(t * 0.2 + k + g.seed) * 1.2, t, g.seed + k, 3, col);
  ctx.fillStyle = '#c8b2c6';
  ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f6f2ee';
  ctx.beginPath(); ctx.ellipse(g.x - 2, g.y - 2, g.r * 0.5, g.r * 0.35, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(140,190,255,1)';
  ctx.beginPath(); ctx.arc(g.x - 3, g.y - 2, g.r * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,230,255,0.8)';
  ctx.beginPath(); ctx.ellipse(g.x - 2, g.y + g.r * 0.4 + (t % 12), 1.2, 2, 0, 0, Math.PI * 2); ctx.fill();
}

function drawPoolSpider(P) {
  const sp = P.spider, S = P.spawn, U = P.selu, sc = POOL_SPIDER_SC;
  if (sp.x < -120 || sp.x > width + 120) return;
  if (sp.state === 'dead') {
    // on her back on the shore, legs drawn up
    ctx.fillStyle = 'rgba(190,220,255,0.3)';
    ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 2, 23 * sc, 3.5 * sc, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(sp.x, sp.y - 27 * sc); ctx.scale(1, -1);
    drawSpiderSteed(0, 0, sc, 1.2, -1, null, { markHue: 265, eyes: '#4a3a5a' });
    ctx.restore();
    return;
  }
  if (sp.state === 'mount') { drawSpiderSteed(sp.x, sp.y + 2, sc, 0, 1, U.mounted ? 'queen' : null, { markHue: 265 }); return; }
  if (sp.state === 'shore') {
    // her shadow, and grit kicked up from the shore as she runs
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(sp.x - 4 * sc, sp.y + 3, 22 * sc, 3 * sc, 0, 0, Math.PI * 2); ctx.fill();
    if (P.vs > 1) {
      ctx.fillStyle = 'rgba(120,100,150,0.5)';
      for (let k = 0; k < 4; k++) { const d = (P.t * 2 + k * 9) % 36; ctx.fillRect(sp.x - 30 * sc - d, sp.y - d * 0.3 - (k % 2) * 3, 3, 2); }
    }
  }
  ctx.save();
  ctx.translate(sp.x, sp.y + 2);
  if (sp.state === 'leap' || sp.state === 'thrown') ctx.rotate(sp.rot);
  if (sp.state === 'bite' || sp.state === 'seized') ctx.rotate(Math.atan2(poolSpawnCY() - sp.y, S.x - sp.x) - Math.PI / 2);   // feet gripping its flesh
  drawSpiderSteed(0, 0, sc, sp.ph, sp.dir, null, { markHue: 265 });
  ctx.restore();
  if (sp.state === 'seized') {
    // tentacles coiled around her, squeezing
    const col = poolFleshCol(0);
    for (let k = 0; k < 3; k++) {
      const b = poolSpawnPt(-0.5 - k * 0.15, 0.1 - k * 0.2);
      ctx.strokeStyle = col(0.3); ctx.lineWidth = 9 - k * 1.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(b.x, b.y);
      ctx.bezierCurveTo(sp.x + 40, sp.y - 50 + k * 12, sp.x - 40, sp.y - 40 + k * 14, sp.x + Math.sin(P.t * 0.3 + k) * 10, sp.y - 26 + k * 10);
      ctx.stroke();
    }
  }
}

// the rings of light hanging in the air where her feet fell as she ran across it
function drawPoolRings(P) {
  if (!P.rings.length) return;
  const p = POOL_SELU_SC * 1.25;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  P.rings.forEach(r => {
    const x = r.wx - P.scroll, u = r.t / POOL_RING_LIFE, a = (1 - u) * (r.t < 4 ? r.t / 4 : 1);
    const rx = p * (2.2 + u * 5), ry = rx * 0.32;
    ctx.strokeStyle = 'rgba(190,140,255,' + 0.8 * a + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, r.y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(245,230,255,' + 0.9 * a + ')'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, r.y, rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
    // little marks round the rim
    ctx.fillStyle = 'rgba(210,170,255,' + 0.8 * a + ')';
    for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2 + r.t * 0.05; ctx.fillRect(x + Math.cos(an) * rx - 1, r.y + Math.sin(an) * ry - 1, 2, 2); }
  });
  ctx.restore();
}

// Seluna: running along the shore, casting, running across the air; kneeling by her spider; taken by the slime
function poolSeluHand(U, sc) {
  const p = sc * 1.25, lift = U.lift * 40;
  return { x: U.x + U.dir * 2.2 * p, y: U.y - (U.alt || 0) - lift - 20 * p };
}
function drawPoolSelu(P) {
  const U = P.selu, sc = POOL_SELU_SC, t = P.clock, p = sc * 1.25;
  if (U.mounted) return;   // drawn on the spider
  const lift = U.lift * 40 + (U.lift > 0 ? Math.sin(t * 0.06) * 3 : 0);
  const casting = U.wind > 0 || U.cast > 0 || (U.bolt && !U.bolt.sick) || (P.steps && (poolStep() || {}).act === 'strike');
  const kneel = U.kneel > 0.5 || U.collapse > 0;
  const running = U.run && !kneel;
  const alt = U.alt || 0;
  const y = U.y - alt - lift + (running ? -Math.abs(Math.sin(U.ph)) * 0.8 * p : 0);
  // her shadow on the shore, shrinking as she rises
  if (U.lift <= 0) {
    const sh = Math.max(0.2, 1 - alt / 200);
    ctx.fillStyle = 'rgba(0,0,0,' + 0.35 * sh + ')';
    ctx.beginPath(); ctx.ellipse(U.x, U.y + 2, 4 * p * sh, 1 * p * sh, 0, 0, Math.PI * 2); ctx.fill();
  }
  // the levitation: a sigil turning under her feet as the spell takes her, and a glow beneath her in the air
  if (U.fly === 'cast' || alt > 4) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const k = U.fly === 'cast' ? Math.min(1, U.ft / 20) : 0.5;
    const sx = U.x, sy = U.fly === 'cast' ? U.y : y + 2, R = 9 * p * (U.fly === 'cast' ? 0.6 + 0.4 * k : 0.5);
    ctx.strokeStyle = 'rgba(190,140,255,' + 0.8 * k + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(sx, sy, R, R * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx, sy, R * 0.65, R * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(230,200,255,' + 0.9 * k + ')';
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + t * 0.08; ctx.fillRect(sx + Math.cos(a) * R * 0.82 - 1.5, sy + Math.sin(a) * R * 0.26 - 3, 3, 2); ctx.fillRect(sx + Math.cos(a) * R * 0.82 - 0.5, sy + Math.sin(a) * R * 0.26 - 2, 1, 4); }
    if (U.fly === 'cast') {
      const gr = ctx.createLinearGradient(0, U.y, 0, y - 20 * p);
      gr.addColorStop(0, 'rgba(170,110,255,' + 0.35 * k + ')'); gr.addColorStop(1, 'rgba(170,110,255,0)');
      ctx.fillStyle = gr; ctx.fillRect(sx - R * 0.6, y - 20 * p, R * 1.2, U.y - y + 20 * p);
    }
    ctx.restore();
  }
  // a violet glow around her as she casts; a sickly one when the slime has her
  if (casting || U.infect > 0 || U.fury || alt > 4) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const r = 16 * p + (U.infect > 0 ? 20 * U.infect : 0), gy = y - 10 * p;
    const gl = ctx.createRadialGradient(U.x, gy, 2, U.x, gy, r);
    gl.addColorStop(0, U.infect > 0.3 ? 'hsla(' + (t * 4 % 360) + ',80%,65%,' + 0.35 * U.infect + ')' : 'rgba(170,110,255,' + (casting ? 0.35 : 0.15) + ')');
    gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(U.x - r, gy - r, r * 2, r * 2);
    ctx.restore();
  }
  drawDrowFigure(U.x, kneel ? y - 2 : y, sc, U.dir, { queen: true, seated: kneel, raise: casting && !kneel, angry: U.infect > 0.5, run: running ? U.ph : undefined });
  const base = kneel ? 0 : -6;
  const ex = U.x + U.dir * 1.3 * p, ey = (kneel ? y - 2 : y) + (base - 11) * p;
  const tw = Math.max(1.5, p * 0.45);
  // grief: tears on her cheek as she kneels
  const s = poolStep() || {};
  if (s.sad || (U.kneel > 0.5 && U.infect <= 0)) { ctx.fillStyle = 'rgba(220,230,255,0.85)'; ctx.fillRect(ex - tw / 2, ey + 1 + (t % 30) / 4, tw, tw * 1.6); }
  if (U.infect > 0) {
    // glistening slime threads crawling up her and veins of shifting color under her dark skin
    const fy = kneel ? y - 2 : y;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 2; ctx.lineCap = 'round';
    const top = fy - 16 * p * U.infect;
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = 'hsla(' + ((t * 5 + k * 70) % 360) + ',90%,70%,' + 0.7 * U.infect + ')';
      ctx.beginPath(); ctx.moveTo(U.x + (k - 2) * 0.9 * p, fy);
      for (let j = 1; j <= 6; j++) { const yy = fy + (top - fy) * j / 6; ctx.lineTo(U.x + (k - 2) * 0.9 * p + Math.sin(j * 1.7 + t * 0.1 + k) * p, yy); }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(160,210,255,' + U.infect + ')';
    ctx.beginPath(); ctx.arc(ex, ey, p * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // weeping like the thing in the pool
    ctx.fillStyle = 'rgba(200,230,255,' + 0.9 * U.infect + ')';
    for (let k = 0; k < 2; k++) ctx.fillRect(ex - tw / 2, ey + 2 + ((t * 0.6 + k * 8) % (5 * p)), tw, tw * 2);
  }
  // her raised hand: a charging orb of violet light
  if (casting && !kneel) {
    const h = poolSeluHand(U, sc), w = U.wind > 0 ? 1 - U.wind / 30 : 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const r = 8 + w * 18;
    const gl = ctx.createRadialGradient(h.x, h.y, 1, h.x, h.y, r);
    gl.addColorStop(0, U.infect > 0.5 ? 'rgba(220,255,230,0.95)' : 'rgba(240,220,255,0.95)'); gl.addColorStop(0.4, U.infect > 0.5 ? 'rgba(120,255,190,0.6)' : 'rgba(170,110,255,0.6)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(h.x - r, h.y - r, r * 2, r * 2);
    ctx.restore();
  }
}

// forked lightning from her hand to the target
function drawPoolBolt(P) {
  const U = P.selu, b = U.bolt;
  if (!b) return;
  const h = poolSeluHand(U, POOL_SELU_SC);
  const a = Math.max(0, 1 - b.t / 14);
  const tx = b.short ? h.x + (b.x - h.x) * Math.min(1, b.t / 10) : b.x, ty = b.short ? h.y + (b.y - h.y) * Math.min(1, b.t / 10) : b.y;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = b.sick ? (pass ? 'rgba(230,255,240,' + a + ')' : 'rgba(110,255,180,' + 0.5 * a + ')') : (pass ? 'rgba(245,235,255,' + a + ')' : 'rgba(160,100,255,' + 0.55 * a + ')');
    ctx.lineWidth = pass ? 2 : 7;
    ctx.beginPath(); ctx.moveTo(h.x, h.y);
    const n = 9;
    for (let i = 1; i <= n; i++) {
      const u = i / n, j = i === n ? 0 : (hash2(Math.floor(b.seed) + i, Math.floor(P.clock / 3)) - 0.5) * 30;
      ctx.lineTo(h.x + (tx - h.x) * u + j, h.y + (ty - h.y) * u + j * 0.6);
    }
    ctx.stroke();
  }
  const gl = ctx.createRadialGradient(tx, ty, 1, tx, ty, 30);
  gl.addColorStop(0, b.sick ? 'rgba(160,255,200,' + 0.7 * a + ')' : 'rgba(210,170,255,' + 0.7 * a + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl; ctx.fillRect(tx - 30, ty - 30, 60, 60);
  ctx.restore();
}

// Nyarlathotep: a towering shape of the dark itself, a crown of writhing shadow, eyes opening all over it,
// long arms reaching down for the queen
function poolNyarGeom(P) {
  const W = width, H = height, off = (1 - P.nyar) * H * 0.5;
  return { cx: W * 0.64, top: Math.max(H * 0.3, 210) + off, bw: Math.min(W * 0.32, 170) };   // below the dialogue box
}
// one tentacle of his head: it leaves (x, y) heading along a, sways, and curls in on itself toward the tip
// (curl: radians, its sign the way it turns), with a sheen down its back and ringed suckers inside the curl
function nyarHeadTentacle(x, y, a, len, w, curl, ph, t, lit) {
  const n = 26, pts = [], hd = [];
  for (let i = 0; i <= n; i++) {
    const v = i / n;
    const h = a + curl * v * v * v + Math.sin(v * 5 - t * 0.045 + ph) * 0.45 * v + Math.sin(t * 0.025 + ph * 2) * 0.18;
    pts.push({ x, y }); hd.push(h);
    x += Math.cos(h) * len / n; y += Math.sin(h) * len / n;
  }
  const wAt = v => 1.2 + (w - 1.2) * Math.pow(1 - v, 0.9), sd = curl < 0 ? -1 : 1;
  ctx.fillStyle = lit ? '#120a22' : '#07030f';
  nyarTentacle(pts, w, 1.2, false, 0.9);
  if (!lit) return;
  ctx.save(); ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(126,88,190,0.5)';                // the sheen, on the outside of the curl
  nyarTentacle(pts.map((p, i) => { const o = -sd * wAt(i / n) * 0.27; return { x: p.x - Math.sin(hd[i]) * o, y: p.y + Math.cos(hd[i]) * o }; }), w * 0.24, 0.4, false, 0.9);
  for (let i = 3; i < n - 3; i += 2) {
    const ww = wAt(i / n), r = ww * 0.17, o = sd * ww * 0.26;
    if (r < 0.6) break;
    const px = pts[i].x - Math.sin(hd[i]) * o, py = pts[i].y + Math.cos(hd[i]) * o;
    ctx.fillStyle = 'rgba(178,140,235,0.8)'; ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a0d30'; ctx.beginPath(); ctx.arc(px, py, r * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// the crown of his head: a dark rank behind the skull (front false), a nearer, lit rank rooted along the brow (front true)
function nyarCrown(cx, top, bw, t, front) {
  const N = front ? 8 : 9, hy = top - bw * 0.2;
  for (let j = 0; j < N; j++) {
    const k = j % 2 ? N - 1 - (j >> 1) : j >> 1;          // from the sides in, so the middle ones lie on top
    const f = k / (N - 1) * 2 - 1, r = hash2(k, front ? 411 : 412), sd = f < 0 ? -1 : 1;
    const a = -Math.PI / 2 + f * (front ? 1.45 : 1.2);
    nyarHeadTentacle(cx + f * bw * 0.2, hy - Math.sqrt(1 - f * f * 0.85) * bw * (front ? 0.16 : 0.1), a,
      bw * (front ? 0.5 + r * 0.25 : 0.75 + r * 0.35), bw * (front ? 0.085 : 0.1), sd * (2.6 + r * 2.2), k * 1.7 + (front ? 0 : 3), t, front);
  }
}
// his head: a long ridged skull with no face but the three-lobed burning eye, feelers trailing from the jaw
function drawNyarHead(cx, top, bw, t, u, purge) {
  const X = f => cx + f * bw, Y = f => top + f * bw;
  ctx.save();
  ctx.lineCap = 'round'; ctx.shadowBlur = 0;
  // cords of the neck, running down into the robe
  for (let i = -3; i <= 3; i++) {
    ctx.strokeStyle = 'rgba(104,72,165,' + (0.42 - Math.abs(i) * 0.06) + ')'; ctx.lineWidth = Math.max(1, bw * 0.012);
    ctx.beginPath(); ctx.moveTo(X(i * 0.03), Y(0.14)); ctx.quadraticCurveTo(X(i * 0.045), Y(0.28), X(i * 0.13), Y(0.4 - Math.abs(i) * 0.02)); ctx.stroke();
  }
  // the feelers behind the jaw
  for (let i = 0; i < 7; i++) {
    const f = i / 3 - 1, r = hash2(i, 413);
    nyarHeadTentacle(X(f * 0.09), Y(0.16 - Math.abs(f) * 0.05), Math.PI / 2 - f * 0.5, bw * (0.3 + r * 0.16), bw * 0.05, (f > 0 ? -1 : 1) * (1.6 + r * 1.6), i * 2.1, t, true);
  }
  // the skull: swollen above, hollow at the cheeks, narrowing to the jaw
  const skull = () => {
    ctx.beginPath(); ctx.moveTo(X(0), Y(-0.44));
    [1, -1].forEach(s => {
      const c = s > 0 ? [[0.17, -0.45, 0.27, -0.31, 0.235, -0.16], [0.215, -0.08, 0.15, -0.04, 0.155, 0.03], [0.16, 0.1, 0.09, 0.2, 0, 0.23]]
                      : [[-0.09, 0.2, -0.16, 0.1, -0.155, 0.03], [-0.15, -0.04, -0.215, -0.08, -0.235, -0.16], [-0.27, -0.31, -0.17, -0.45, 0, -0.44]];
      c.forEach(q => ctx.bezierCurveTo(X(q[0]), Y(q[1]), X(q[2]), Y(q[3]), X(q[4]), Y(q[5])));
    });
    ctx.closePath();
  };
  const g = ctx.createRadialGradient(X(-0.07), Y(-0.24), bw * 0.02, X(0), Y(-0.1), bw * 0.4);
  g.addColorStop(0, '#35235a'); g.addColorStop(0.45, '#1a0f30'); g.addColorStop(1, '#05020a');
  ctx.shadowColor = 'rgba(140,90,255,0.7)'; ctx.shadowBlur = 14;
  ctx.fillStyle = g; skull(); ctx.fill(); ctx.shadowBlur = 0;
  ctx.save(); skull(); ctx.clip();
  // hollow cheeks
  [-1, 1].forEach(s => {
    const c = ctx.createRadialGradient(X(s * 0.12), Y(0.03), 1, X(s * 0.12), Y(0.03), bw * 0.12);
    c.addColorStop(0, 'rgba(0,0,0,0.85)'); c.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = c; ctx.fillRect(X(s * 0.12) - bw * 0.12, Y(-0.09), bw * 0.24, bw * 0.24);
  });
  // ridges of bone sweeping back from the eye, each a dark groove with a lit lip
  const ridge = (dy, col, lw) => {
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.8, bw * lw);
    [-1, 1].forEach(s => {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(X(s * (0.035 + i * 0.012)), Y(-0.17 - i * 0.055 + dy));
        ctx.quadraticCurveTo(X(s * 0.13), Y(-0.25 - i * 0.055 + dy), X(s * 0.25), Y(-0.17 - i * 0.07 + dy)); ctx.stroke();
      }
      for (let i = 0; i < 3; i++) {                       // folds of skin drawn down to the jaw
        ctx.beginPath(); ctx.moveTo(X(s * (0.075 + i * 0.035)), Y(-0.03 + dy));
        ctx.quadraticCurveTo(X(s * (0.06 + i * 0.035)), Y(0.08 + dy), X(s * (0.02 + i * 0.028)), Y(0.2 - i * 0.03 + dy)); ctx.stroke();
      }
    });
  };
  ridge(0, 'rgba(0,0,0,0.8)', 0.016); ridge(-0.011, 'rgba(146,106,215,0.45)', 0.007);
  ctx.restore();
  ctx.strokeStyle = 'rgba(160,118,240,0.55)'; ctx.lineWidth = Math.max(1, bw * 0.009); skull(); ctx.stroke();
  // the three-lobed burning eye, in a pit of shadow: it opens as he rises and blazes green as the ray pours out of it
  const ex = X(0), ey = top - 10, open = Math.max(0, Math.min(1, (u - 0.55) * 3)) * (0.92 + Math.sin(t * 0.09) * 0.08);
  const hot = Math.min(1, purge * 4) * Math.min(1, (1 - purge) * 5), R = bw * 0.062;
  const lobes = (r, sq) => { for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 3;
    ctx.beginPath(); ctx.ellipse(ex + Math.cos(a) * r * 0.75, ey + Math.sin(a) * r * 0.75, r, r * sq, a, 0, Math.PI * 2); ctx.fill();
  } };
  ctx.fillStyle = 'rgba(0,0,0,0.9)'; lobes(R * 1.35, 0.78);
  if (open > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= open;
    const gr = bw * (0.2 + hot * 0.12), gl = ctx.createRadialGradient(ex, ey, 1, ex, ey, gr);
    gl.addColorStop(0, hot > 0.1 ? 'rgba(120,255,170,0.6)' : 'rgba(255,90,40,0.5)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(ex - gr, ey - gr, gr * 2, gr * 2);
    ctx.restore();
    ctx.fillStyle = hot > 0.1 ? '#4fe08a' : '#d8401c'; lobes(R * open, 0.6 * open);
    ctx.fillStyle = hot > 0.1 ? '#e6ffee' : '#ffc65a'; lobes(R * 0.62 * open, 0.45 * open);
    ctx.fillStyle = '#080210';                             // a slit pupil in each lobe
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / 3;
      ctx.beginPath(); ctx.ellipse(ex + Math.cos(a) * R * 0.8, ey + Math.sin(a) * R * 0.8, R * 0.5 * open, R * 0.12, a, 0, Math.PI * 2); ctx.fill();
    }
  }
  nyarCrown(cx, top, bw, t, true);
  ctx.restore();
}
function drawNyarlathotep(P) {
  const u = P.nyar, W = width, H = height, t = P.clock, lakeY = poolLakeY();
  if (u <= 0) return;
  ctx.fillStyle = 'rgba(0,0,0,' + 0.72 * u + ')';
  ctx.fillRect(0, 0, W, H);
  const NG = poolNyarGeom(P), cx = NG.cx, top = NG.top, bw = NG.bw;
  ctx.save();
  ctx.globalAlpha = Math.min(1, u * 1.4);
  // the crown's back rank, then the robe of dark falling to the water; the head goes on last, over both
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(150,100,255,0.9)'; ctx.shadowBlur = 10;
  nyarCrown(cx, top, bw, t, false);
  ctx.shadowColor = 'rgba(140,90,255,0.6)'; ctx.shadowBlur = 18;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.moveTo(cx - bw * 0.18, top + bw * 0.16);
  ctx.quadraticCurveTo(cx - bw * 0.7, top + bw * 0.3, cx - bw * 0.62, top + bw * 0.6);
  ctx.quadraticCurveTo(cx - bw * 0.9, lakeY - 80, cx - bw * 1.2 + Math.sin(t * 0.02) * 10, poolFarY() + 4);
  ctx.lineTo(cx + bw * 1.2 + Math.sin(t * 0.025) * 10, poolFarY() + 4);
  ctx.quadraticCurveTo(cx + bw * 0.9, lakeY - 80, cx + bw * 0.62, top + bw * 0.6);
  ctx.quadraticCurveTo(cx + bw * 0.7, top + bw * 0.3, cx + bw * 0.18, top + bw * 0.16);
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  // eyes opening, one after another
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 22; i++) {
    if (u < i / 26) continue;
    const ox = (hash2(i, 402) - 0.5) * bw * 1.6 * (0.4 + hash2(i, 403) * 0.6);
    const oy = top + bw * 0.2 + hash2(i, 404) * (lakeY - top - bw * 0.4);
    const spread = (oy - top) / (lakeY - top);
    const ex = cx + ox * (0.5 + spread), ey = oy;
    const open = Math.min(1, (u - i / 26) * 6) * Math.max(0.1, Math.min(1, Math.abs(Math.sin(t * 0.01 + i * 2.3)) * 5));
    const s = 3 + hash2(i, 405) * 5;
    ctx.fillStyle = 'rgba(220,255,120,' + 0.85 * open + ')';
    ctx.beginPath(); ctx.ellipse(ex, ey, s * 1.6, s * 0.7 * open, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000';
    ctx.fillRect(ex - 0.8, ey - s * 0.6 * open, 1.6, s * 1.2 * open);
    ctx.globalCompositeOperation = 'lighter';
  }
  ctx.globalCompositeOperation = 'source-over';
  drawNyarHead(cx, top, bw, t, u, P.purge || 0);
  ctx.restore();
}

// his reach, drawn over the shore and the queen: his arms come down to her, and a ray of strange light from his
// head falls on her chest, threads of light pulling the slime up out of her along it
function poolSeluChest(U) {
  const p = POOL_SELU_SC * 1.25;
  return { x: U.x + U.dir * 0.3 * p, y: U.y - (U.alt || 0) - U.lift * 40 - 12 * p };
}
// fills a tentacle along pts, w0 wide at the first point tapering to w1 at the last, in the current fillStyle;
// (ex: how fast it thins, 1.4 by default); suckers: a row of pale spots along its underside
function nyarTentacle(pts, w0, w1, suckers, ex) {
  const n = pts.length - 1, L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1;
    const v = i / n, w = (w1 + (w0 - w1) * Math.pow(1 - v, ex || 1.4)) / 2;
    L.push({ x: pts[i].x - dy / dl * w, y: pts[i].y + dx / dl * w });
    R.push({ x: pts[i].x + dy / dl * w, y: pts[i].y - dx / dl * w, nx: dy / dl, ny: -dx / dl, w });
  }
  ctx.beginPath(); ctx.moveTo(L[0].x, L[0].y);
  for (let i = 1; i <= n; i++) ctx.lineTo(L[i].x, L[i].y);
  for (let i = n; i >= 0; i--) ctx.lineTo(R[i].x, R[i].y);
  ctx.closePath(); ctx.fill();
  if (!suckers) return;
  ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, w0 / 2, 0, Math.PI * 2); ctx.fill();   // a rounded root
  const fs = ctx.fillStyle;
  ctx.fillStyle = 'rgba(170,120,255,0.55)';
  for (let i = 2; i < n - 2; i += 2) {
    const r = R[i], s = Math.max(1, r.w * 0.32);
    ctx.beginPath(); ctx.arc(r.x - r.nx * s, r.y - r.ny * s, s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = fs;
}
function drawNyarlathotepReach(P) {
  if (P.nyar <= 0 || P.purge <= 0) return;
  const U = P.selu, t = P.clock, NG = poolNyarGeom(P), cx = NG.cx, top = NG.top, bw = NG.bw;
  const q = poolSeluChest(U), qx = q.x, qy = q.y;
  // the arms
  const ka = Math.min(1, P.purge * 2);
  ctx.save();
  ctx.globalAlpha = Math.min(1, P.nyar * 1.4);
  ctx.shadowColor = 'rgba(140,90,255,0.7)'; ctx.shadowBlur = 10;
  ctx.lineCap = 'round';
  ctx.fillStyle = '#05020a';
  [-1, 1].forEach(sd => {
    const sx = cx + sd * bw * 0.5, sy = top + bw * 0.46;
    const ex = qx + sd * 6 * POOL_SELU_SC, ey = qy - 4;
    const mx = sx + (ex - sx) * ka, my = sy + (ey - sy) * ka;
    const kx = (sx + mx) / 2 + sd * 40, ky = Math.min(sy, my) - 30;
    // a great tentacle, thick where it leaves him, writhing, thinning to a whip
    const pts = [];
    for (let i = 0; i <= 28; i++) {
      const v = i / 28, w = 1 - v;
      let x = w * w * sx + 2 * w * v * kx + v * v * mx, y = w * w * sy + 2 * w * v * ky + v * v * my;
      const dx = 2 * w * (kx - sx) + 2 * v * (mx - kx), dy = 2 * w * (ky - sy) + 2 * v * (my - ky), dl = Math.hypot(dx, dy) || 1;
      const wob = Math.sin(v * 8 - t * 0.11 + sd * 2) * 12 * Math.sin(v * Math.PI) * ka;
      pts.push({ x: x - dy / dl * wob, y: y + dx / dl * wob });
    }
    nyarTentacle(pts, 34, 3, true, 0.85);
    // a lesser one curling beside it, and the tip's coils wrapped round her
    const p2 = [];
    for (let i = 0; i <= 16; i++) {
      const v = i / 16, a = sd > 0 ? Math.PI * 0.15 : Math.PI * 0.85;
      const r = 70 * v * (0.4 + ka * 0.6), c = a - sd * v * v * 2.4 + Math.sin(t * 0.07 + sd) * 0.3 * v;
      p2.push({ x: sx + Math.cos(c) * r * 1.2, y: sy + Math.sin(c) * r + 10 * v });
    }
    nyarTentacle(p2, 16, 1.5, true, 1);
    if (ka >= 1) {
      for (let f = 0; f < 3; f++) {
        const p3 = [], a0 = (sd > 0 ? Math.PI : 0) + (f - 1) * 0.7;
        for (let i = 0; i <= 10; i++) {
          const v = i / 10, c = a0 + sd * v * 3.2 + Math.sin(t * 0.15 + f) * 0.25, r = 6 + v * (14 + f * 3);
          p3.push({ x: mx + Math.cos(c) * r * 0.9, y: my + Math.sin(c) * r * 0.7 });
        }
        nyarTentacle(p3, 5, 1, false);
      }
    }
  });
  ctx.restore();
  // the ray and the threads, once the arms have her
  const k = Math.min(1, Math.max(0, P.purge - 0.15) * 4) * Math.min(1, (1 - P.purge) * 5);
  if (k <= 0) return;
  const hx = cx, hy = top - 10;                         // from the burning eye in his head
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  // the ray itself: a wide soft beam with a bright core, ending on her
  const ang = Math.atan2(qy - hy, qx - hx), len = Math.hypot(qx - hx, qy - hy);
  ctx.translate(hx, hy); ctx.rotate(ang);
  const gr = ctx.createLinearGradient(0, -22, 0, 22);
  gr.addColorStop(0, 'rgba(120,255,170,0)'); gr.addColorStop(0.5, 'rgba(140,255,190,' + 0.35 * k + ')'); gr.addColorStop(1, 'rgba(120,255,170,0)');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(len, -20 - Math.sin(t * 0.2) * 3); ctx.lineTo(len, 20 + Math.sin(t * 0.2) * 3); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(235,255,240,' + 0.85 * k + ')'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    // thick where they leave his head, thinning as they reach her
    const pts = [];
    for (let j = 0; j <= 24; j++) {
      const v = j / 24, x = hx + (qx - hx) * v, y = hy + (qy - hy) * v + Math.sin(v * 9 - t * 0.2 + i * 1.3) * 16 * Math.sin(v * Math.PI);
      pts.push({ x, y });
    }
    ctx.fillStyle = i % 2 ? 'rgba(160,90,255,' + 0.6 * k + ')' : 'rgba(80,255,160,' + 0.55 * k + ')';
    nyarTentacle(pts, 7, 0.8, false);
  }
  // where it strikes her: a burst of light and a ring of marks round her
  const gl = ctx.createRadialGradient(qx, qy, 2, qx, qy, 46);
  gl.addColorStop(0, 'rgba(220,255,230,' + 0.8 * k + ')'); gl.addColorStop(0.4, 'rgba(120,255,180,' + 0.35 * k + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl; ctx.fillRect(qx - 46, qy - 46, 92, 92);
  const R = 52;
  ctx.strokeStyle = 'rgba(150,100,255,' + 0.6 * k + ')'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(qx, qy, R, R * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 + t * 0.03;
    ctx.fillStyle = 'rgba(120,255,180,' + 0.8 * k + ')';
    const x = qx + Math.cos(a) * R, y = qy + Math.sin(a) * R * 0.4;
    ctx.fillRect(x - 2, y - 4, 4, 2); ctx.fillRect(x - 1, y - 2, 2, 6);
  }
  ctx.restore();
}

// Brown Jenkins on the shore, and the ring of strange marks that stops her spell
function drawPoolJenkins(P) {
  if (P.jenk <= 0) return;
  const lakeY = poolLakeY(), U = P.selu, t = P.clock;
  const jx = Math.min(width - 40, U.x + 34 * POOL_SELU_SC), jy = poolFeetY();
  const s = poolStep() || {};
  if (s.act === 'jenkins' && P.st < 40) {
    // he comes in a flash of sickly green
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const k = 1 - P.st / 40, r = 70 * (1 - k * 0.5);
    const gl = ctx.createRadialGradient(jx, jy - 30, 2, jx, jy - 30, r);
    gl.addColorStop(0, 'rgba(160,255,140,' + 0.8 * k + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(jx - r, jy - 30 - r, r * 2, r * 2);
    ctx.restore();
    // the ring of marks before Cyndraxx, her spell breaking on it
    const R = 48, hx = dragon.x + (U.x > dragon.x ? 22 : -22), hy = dragon.y;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(120,255,170,' + 0.8 * k + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(hx, hy, R * 0.35, R, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * 0.05; const x = hx + Math.cos(a) * R * 0.35, y = hy + Math.sin(a) * R; ctx.fillStyle = 'rgba(160,90,255,' + 0.9 * k + ')'; ctx.fillRect(x - 2, y - 4, 4, 2); ctx.fillRect(x - 1, y - 2, 2, 6); }
    ctx.restore();
  }
  drawJenkins(jx, jy, 'sit', t, P.jenk);
}

// the thin place in the roof: light seeping through as she points it out; then the hole and the daylight
function drawPoolCrack(P) {
  const cx = poolCrackX(), lakeY = P.palace ? poolFunGeom().y : poolLakeY();
  if (P.crack <= 0 && P.broken <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (P.broken > 0) {
    const gr = ctx.createLinearGradient(cx, 0, cx, lakeY);
    gr.addColorStop(0, 'rgba(255,245,210,0.85)'); gr.addColorStop(1, 'rgba(255,230,170,0.08)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(cx - 34, 0); ctx.lineTo(cx + 34, 0); ctx.lineTo(cx + 110, lakeY); ctx.lineTo(cx - 110, lakeY); ctx.closePath(); ctx.fill();
  } else {
    const a = P.crack * (0.5 + Math.sin(P.clock * 0.1) * 0.2);
    const gl = ctx.createRadialGradient(cx, 10, 2, cx, 10, 70);
    gl.addColorStop(0, 'rgba(255,235,180,' + 0.7 * a + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(cx - 70, 0, 140, 80);
    ctx.strokeStyle = 'rgba(255,230,170,' + 0.8 * a + ')'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 7; k++) {
      ctx.beginPath(); let x = cx + (k - 3) * 8, y = 0; ctx.moveTo(x, y);
      for (let j = 0; j < 5; j++) { x += (hash2(k * 7 + j, 309) - 0.5) * 18; y += 6 + hash2(k * 7 + j, 310) * 8; ctx.lineTo(x, y); }
      ctx.stroke();
    }
  }
  ctx.restore();
  if (P.broken > 0) { ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.ellipse(cx, 0, 34, 14, 0, 0, Math.PI * 2); ctx.fill(); }
}

// the fight's HUD at the upper left, in the strip the score would use (it is hidden in this fight): a line
// spoken in the fight (portrait and bubble), and the spawn's life bar right below it
const POOL_SAY_Y = 48;                       // the score's top (style.css .score-display)
const POOL_SAY_H = 74;                       // room for the portrait or a three-line bubble
function poolBarY() { return POOL_SAY_Y + POOL_SAY_H + 20; }
function drawPoolSay(P) {
  const S = P.say;
  if (!S) return;
  const a = Math.min(1, S.t / 15, (S.dur - S.t) / 20);
  const pSize = 56, pX = 12, pY = POOL_SAY_Y;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = '#11161d'; ctx.fillRect(pX, pY, pSize, pSize);
  const spk = SPEAKERS[S.who] || SPEAKERS.CYN;
  if (S.who === 'SELU' || S.who === 'ANGEL') {
    const ok = seluPortraitImg.complete && seluPortraitImg.naturalWidth; ctx.drawImage(ok ? seluPortraitImg : seluPortrait(), pX, pY, pSize, pSize);
    if (S.who === 'ANGEL') {                 // the Angel speaking through her (seluna-duel.js): shifting color, pale eyes
      ctx.save(); ctx.globalCompositeOperation = 'color';
      ctx.fillStyle = 'hsla(' + ((P.clock * 3) % 360) + ',70%,55%,0.45)'; ctx.fillRect(pX, pY, pSize, pSize);
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(150,200,255,0.8)';
      [0.44, 0.715].forEach(ex => { ctx.beginPath(); ctx.arc(pX + pSize * ex, pY + pSize * 0.535, pSize * 0.035, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
    }
  }
  else if (cynPortrait.complete && cynPortrait.naturalWidth) ctx.drawImage(cynPortrait, pX, pY, pSize, pSize);
  ctx.lineWidth = 3; ctx.strokeStyle = spk.frame; ctx.strokeRect(pX, pY, pSize, pSize);
  // the bubble stays clear of the hearts at the top right
  const bX = pX + pSize + 8, maxW = Math.max(120, width - bX - 86) - 24;
  let px = 14, lh = 18;
  ctx.font = 'bold ' + px + 'px "Proxima Nova", sans-serif';
  let lines = cathWrap(S.text, maxW);
  if (lines.length > 3) { px = 12; lh = 15; ctx.font = 'bold 12px "Proxima Nova", sans-serif'; lines = cathWrap(S.text, maxW); }
  let longest = 0;
  lines.forEach(l => { longest = Math.max(longest, ctx.measureText(l).width); });
  const bW = longest + 24, bH = lines.length * lh + 14, bY = pY;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bX, bY, bW, bH, 9); else ctx.rect(bX, bY, bW, bH); ctx.fill();
  ctx.strokeStyle = spk.border; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#111111'; ctx.textAlign = 'left';
  lines.forEach((l, i) => ctx.fillText(l, bX + 12, bY + 7 + px + i * lh));
  ctx.restore();
}

function drawPoolHpBar(P) {
  const S = P.spawn, W = width;
  const bw = Math.min(W - 24, 320), bx = 12, by = poolBarY(), bh = 10;
  ctx.save();
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#dfe9ff';
  ctx.shadowColor = 'rgba(120,170,255,0.8)'; ctx.shadowBlur = 6;
  ctx.fillText('SPAWN OF THE ANGEL THAT WEEPS', bx, by - 4);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(10,6,18,0.8)'; ctx.fillRect(bx - 2, by - 2 + 4, bw + 4, bh + 4);
  const k = S.hp / POOL_HP;
  const gr = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  for (let i = 0; i <= 4; i++) gr.addColorStop(i / 4, 'hsl(' + ((P.clock * 2 + i * 60) % 360) + ',60%,70%)');
  ctx.fillStyle = gr; ctx.fillRect(bx, by + 4, bw * k, bh);
  if (S.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(bx, by + 4, bw * k, bh); }
  // the checkpoints: gold once reached; CHECKPOINT shown beside the name for a moment
  POOL_CHECKPOINTS.forEach(c => { const got = poolCheckpoint && poolCheckpoint.hp <= c; ctx.fillStyle = got ? '#f1c40f' : 'rgba(241,196,15,0.45)'; ctx.beginPath(); ctx.moveTo(bx + bw * c / POOL_HP, by + 2); ctx.lineTo(bx + bw * c / POOL_HP - 4, by - 4); ctx.lineTo(bx + bw * c / POOL_HP + 4, by - 4); ctx.closePath(); ctx.fill(); });
  if (P.cpFlash > 0) {
    ctx.globalAlpha = Math.min(1, P.cpFlash / 30) * (0.7 + Math.sin(P.clock * 0.25) * 0.3);
    ctx.fillStyle = '#f1c40f'; ctx.textAlign = 'right';
    ctx.fillText('CHECKPOINT', bx + bw, by + bh + 26);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  // the mark where the spider is seized
  if (!P.spider.dead) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(bx + bw * POOL_SPIDER_DIES_AT / POOL_HP - 1, by + 3, 2, bh + 2); }
  ctx.strokeStyle = '#b8a8e8'; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by + 4, bw, bh);
  ctx.restore();
}

function drawPoolScene() {
  const P = pool, W = width, H = height, lakeY = poolLakeY(), t = P.t;
  const s = poolStep() || {};
  if (P.palace) { drawPoolFuneral(P, s); drawPoolOverlays(P, s); return; }
  ctx.save();
  if (P.shake > 0.5) ctx.translate((Math.random() - 0.5) * P.shake, (Math.random() - 0.5) * P.shake);
  drawPoolBackdrop(P);
  drawPoolCrack(P);
  drawNyarlathotep(P);
  drawPoolWater(P);
  drawPoolRipples(P);
  drawPoolSpawn(P);
  drawPoolFoam(P);
  P.lashes.forEach(L => drawPoolLash(L, t));
  drawPoolSpray(P);
  drawPoolShore(P);           // the shore along the bottom, in front of the water
  if (P.nyar > 0) { ctx.fillStyle = 'rgba(0,0,0,' + 0.5 * P.nyar + ')'; ctx.fillRect(0, poolFarY(), W, H - poolFarY()); }
  if (P.duel) drawSeluDuelBack(P);          // the possessed queen's fight (render-seluna-duel.js)
  drawPoolRings(P);
  drawPoolSpider(P);
  if (P.loomK > 0) drawSdLoom(P);
  drawPoolSelu(P);
  drawPoolBind(P);
  drawNyarlathotepReach(P);
  drawPoolJenkins(P);
  P.lings.forEach(g => drawPoolLing(g, t));
  P.globs.forEach(g => drawPoolGlob(g, t));
  // Cyndraxx, with her ward on him
  if (!(s.act === 'break' && P.white >= 1)) {
    if (P.ward > 0 || P.wardPop > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const r = dragon.size * 0.75 + (P.wardPop > 0 ? (24 - P.wardPop) * 2 : Math.sin(P.clock * 0.1) * 2);
      const a = P.wardPop > 0 ? P.wardPop / 24 : 0.5;
      ctx.strokeStyle = 'rgba(190,140,255,' + a + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(dragon.x, dragon.y, r, 0, Math.PI * 2); ctx.stroke();
      const gl = ctx.createRadialGradient(dragon.x, dragon.y, r * 0.6, dragon.x, dragon.y, r);
      gl.addColorStop(0, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(150,90,255,' + a * 0.4 + ')');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(dragon.x, dragon.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (P.downed) drawSdLyingDragon(P); else drawDragon(dragon.x, dragon.y);
  }
  if (P.duel) drawSeluDuelFront(P);
  drawPoolBolt(P);
  drawParticles();
  P.rocks.forEach(r => {
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.r);
    ctx.fillStyle = '#2a2230'; ctx.fillRect(-r.s / 2, -r.s / 2, r.s, r.s * 0.8);
    ctx.fillStyle = '#4a3e52'; ctx.fillRect(-r.s / 2, -r.s / 2, r.s, 2);
    ctx.restore();
  });
  ctx.restore();

  const vg = ctx.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

  if (P.title > 0) {
    const a = Math.min(1, P.title / 40, (230 - P.title) / 30);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
    ctx.fillStyle = '#e4eeff';
    fitFont(POOL_TITLE[0], 28, W - 30);
    ctx.shadowColor = 'rgba(120,170,255,0.8)'; ctx.shadowBlur = 14;
    ctx.fillText(POOL_TITLE[0], W / 2, H * 0.4);
    ctx.shadowBlur = 0;
    fitFont(POOL_TITLE[1], 15, W - 30); ctx.fillStyle = '#c8d4ee';
    ctx.fillText(POOL_TITLE[1], W / 2, H * 0.4 + 28);
    ctx.restore();
  }
  if (!P.after && state !== 'POOL') { drawPoolHpBar(P); drawPoolSay(P); }
  if (P.duel && P.duel.phase !== 'over' && state !== 'POOL') { drawSdTitle(P); drawSdHpBar(P); drawPoolSay(P); }
  drawPoolOverlays(P, s);
}
// over everything: the cutscene dialogue, the white of the break-out, the storybook, the fades
function drawPoolOverlays(P, s) {
  const W = width, H = height;
  if (state === 'POOL' && s.say) drawCathDialogue(s, P);
  if (P.white > 0) { ctx.fillStyle = 'rgba(255,252,238,' + P.white + ')'; ctx.fillRect(0, 0, W, H); }
  if (s.act === 'story') { const pic = POOL_STORY[s.pic]; drawStoryPicture(pic.img, pic.cap, P.st, s.frames); }
  if (P.dark > 0) { ctx.fillStyle = 'rgba(0,0,0,' + P.dark + ')'; ctx.fillRect(0, 0, W, H); }
  if (P.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + P.fade / 45 + ')'; ctx.fillRect(0, 0, W, H); }
}

// ---- Ilythra's funeral at the queen's palace (P.palace) ----
// the city's parallax layers held still, roots hanging over the palace from the thin place in the roof,
// mourners with candles in the street, Ilythra on her bier on the terrace, Seluna, the procession and the
// cradle with Ilythra's child, Cyndraxx on his perch
function drawPoolFuneral(P, s) {
  const W = width, H = height, t = P.t, g = poolFunGeom(), gY = g.gY;
  const L = drowLayers();
  ctx.save();
  if (P.shake > 0.5) ctx.translate((Math.random() - 0.5) * P.shake, (Math.random() - 0.5) * P.shake);
  const lay = (img, BW, off) => { for (let x = -(off % BW); x < W; x += BW) ctx.drawImage(img, Math.floor(x), 0); };
  lay(L.far, L.BW0, 140);
  lay(L.mid, L.BW1, 260);
  ctx.globalAlpha = 0.85; lay(L.near, L.BW2, 380); ctx.globalAlpha = 1;
  ctx.fillStyle = '#0b0812'; ctx.fillRect(0, gY, W, H - gY);
  for (let x = -(500 % L.FW); x < W; x += L.FW) ctx.drawImage(L.street, Math.floor(x), gY);
  ctx.fillStyle = 'rgba(8,4,16,0.35)'; ctx.fillRect(0, 0, W, H);          // a darker night for mourning
  drawPoolFunRoots(P);
  drawPoolCrack(P);
  // the mourners in the street, each with a candle
  ctx.save(); ctx.globalAlpha = 0.9;
  const lights = [];
  for (let i = 0; i < 16; i++) {
    const x = (i + hash2(i, 501) * 0.6) * W / 15 - 6;
    if (x > g.px - 40 && x < g.px + g.pw + 40) continue;
    const sc = 1.25 + hash2(i, 502) * 0.35, y = gY + 6 + hash2(i, 503) * 10, dir = x < g.px ? 1 : -1, p = sc * 1.25;
    drawDrowFigure(x, y, sc, dir, { raise: P.hum > 0 && hash2(i, 504) < 0.4 });
    lights.push({ x: x + dir * 2.3 * p, y: y - (P.hum > 0 && hash2(i, 504) < 0.4 ? 21 : 11) * p });
  }
  ctx.restore();
  drawDrowPalace(g, t);
  // the procession: knights on their spiders come up the street from the right
  const pe = P.proc * P.proc * (3 - 2 * P.proc);
  if (P.proc > 0) {
    for (let i = 4; i >= 0; i--) {
      const tx = poolFunKnight(i), sx = W + 60 + i * 50;
      drawSpiderSteed(sx + (tx - sx) * pe, gY + 3, 1.2, P.proc < 1 ? t * 0.2 + i : 0, -1, 'knight', { look: P.proc >= 1 });
    }
  }
  // candles on the terrace
  ctx.fillStyle = '#2a1f44';
  [0.3, 0.37, 0.63, 0.7].forEach(u => { const cx = g.x + g.w * u; ctx.fillRect(cx - 1.5, g.y - 24, 3, 24); ctx.fillRect(cx - 4, g.y - 3, 8, 3); ctx.fillStyle = '#e8e0f4'; ctx.fillRect(cx - 2, g.y - 32, 4, 8); ctx.fillStyle = '#2a1f44'; lights.push({ x: cx, y: g.y - 35, big: true }); });
  drawPoolBier(P, g);
  // Seluna beside the bier; she lifts her hand to bring the cradle up to her
  const q = poolFunQueen(), qsc = 2.6, qp = qsc * 1.25;
  const lifting = P.gift > 0.05 && P.gift < 0.6;
  drawDrowFigure(q.x, q.y, qsc, -1, { queen: true, raise: lifting });
  // the cradle of silk: carried by the first knight, then floating up to her hands
  const k0 = poolFunKnight(0), lead = W + 60 + (k0 - W - 60) * pe;
  const handX = q.x - 2.2 * qp, handY = q.y - 9 * qp;
  const shX = q.x + 0.4 * qp, shY = q.y - 14.2 * qp;
  let cx = lead - 22, cy = gY - 36, cradle = P.proc > 0 ? 1 : 0;
  if (P.gift > 0) {
    const k = Math.min(1, P.gift / 0.6), e = k * k * (3 - 2 * k);
    cx = (lead - 22) + (handX - lead + 22) * e;
    cy = (gY - 36) + (handY - gY + 36) * e - Math.sin(e * Math.PI) * 70;
    cradle = P.gift < 0.6 ? 1 : Math.max(0, 1 - (P.gift - 0.6) / 0.15);
  }
  if (cradle > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
    gl.addColorStop(0, 'rgba(200,160,255,' + 0.6 * cradle + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(cx - 26, cy - 26, 52, 52);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = cradle;
    ctx.fillStyle = '#e9e4f6'; ctx.beginPath(); ctx.ellipse(cx, cy, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(150,130,190,0.8)'; ctx.lineWidth = 1;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 4, cy - 6); ctx.quadraticCurveTo(cx + k * 5, cy, cx + k * 4, cy + 6); ctx.stroke(); }
    ctx.restore();
  }
  // Ilythra's child: out of the silk into her hand, then up onto her shoulder
  if (P.gift > 0.6) {
    const k = Math.max(0, Math.min(1, (P.gift - 0.78) / 0.22));
    const bx = handX + (shX - handX) * k, by = handY + 2 + (shY - handY) * k - Math.sin(k * Math.PI) * 6;
    ctx.save(); ctx.globalAlpha = Math.min(1, (P.gift - 0.6) / 0.1);
    ctx.globalCompositeOperation = 'lighter';
    const bg = ctx.createRadialGradient(bx, by - 10, 0, bx, by - 10, 22);
    bg.addColorStop(0, 'rgba(200,160,255,0.45)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(bx - 22, by - 32, 44, 44);
    ctx.globalCompositeOperation = 'source-over';
    drawSpiderSteed(bx, by, 0.6, k > 0 && k < 1 ? t * 0.4 : 0, -1, null, { markHue: 265, eyes: '#efd6ff' });
    ctx.restore();
  }
  // candle flames and pale lights rising, brighter while the city sings
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const hum = P.hum > 0 ? Math.min(1, P.hum / 30) : 0;
  lights.forEach((l, i) => {
    const f = 0.8 + Math.sin(t * 0.3 + i * 1.7) * 0.15 + hum * 0.4, r = (l.big ? 14 : 8) * f;
    const gl = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
    gl.addColorStop(0, 'rgba(255,220,170,0.9)'); gl.addColorStop(0.3, 'rgba(255,170,90,0.4)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(l.x - r, l.y - r, r * 2, r * 2);
    ctx.fillStyle = '#fff2c8'; ctx.fillRect(l.x - 1, l.y - 2 * f, 2, 3 * f);
  });
  P.lights.forEach(l => {
    const a = Math.min(1, l.life / 60) * 0.7, r = 6;
    const gl = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
    gl.addColorStop(0, drowNeon(l.hue, 80, a)); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(l.x - r, l.y - r, r * 2, r * 2);
  });
  ctx.restore();
  // Cyndraxx on his perch
  if (!(s.act === 'break' && P.white >= 1)) drawDragon(dragon.x, dragon.y);
  ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 20px serif';
  P.notes.forEach(n => { ctx.globalAlpha = Math.min(1, n.life / 40); ctx.fillStyle = n.color; ctx.fillText(n.glyph, n.x, n.y); });
  ctx.restore();
  drawParticles();
  P.rocks.forEach(r => {
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.r);
    ctx.fillStyle = '#2a2230'; ctx.fillRect(-r.s / 2, -r.s / 2, r.s, r.s * 0.8);
    ctx.fillStyle = '#4a3e52'; ctx.fillRect(-r.s / 2, -r.s / 2, r.s, 2);
    ctx.restore();
  });
  ctx.restore();
  const vg = ctx.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  drawPoolFunMirror(P);
  // the prompt while he can sing
  if (s.act === 'sing') {
    const a = Math.min(1, P.st / 30, (s.frames - P.st) / 40) * (0.75 + Math.sin(P.clock * 0.08) * 0.25);
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center';
    fitFont('SING FOR ILYTHRA', 22, W - 30);
    ctx.fillStyle = '#e7d6ff'; ctx.shadowColor = 'rgba(160,100,255,0.9)'; ctx.shadowBlur = 12;
    ctx.fillText('SING FOR ILYTHRA', W / 2, Math.max(70, g.y - 190));
    ctx.restore();
  }
}
// roots hanging through the cavern roof over the palace, around the thin place
function drawPoolFunRoots(P) {
  const cx = poolCrackX();
  ctx.save();
  ctx.fillStyle = '#0a0612'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(width, 0);
  for (let k = 20; k >= 0; k--) { const x = k / 20 * width; ctx.lineTo(x, 10 + hash2(k, 521) * 16 + (Math.abs(x - cx) < 60 ? -6 : 0)); }
  ctx.closePath(); ctx.fill();
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    let x = cx + (hash2(i, 522) - 0.5) * 150, y = 8;
    const len = 30 + hash2(i, 523) * 80, sway = Math.sin(P.clock * 0.02 + i) * 3;
    ctx.strokeStyle = i % 3 ? '#3b2a1e' : '#5a4230'; ctx.lineWidth = 3.2 - (i % 3);
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 1; j <= 5; j++) { x += (hash2(i * 9 + j, 524) - 0.5) * 12 + sway * j / 5; y += len / 5; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
}
// Ilythra lying in state on a stone bier draped in violet, a shroud of silver silk over her
function drawPoolBier(P, g) {
  const b = poolFunBier(), top = b.y - 20;
  ctx.fillStyle = '#1d1530'; ctx.fillRect(b.x - 50, top + 6, 8, 14); ctx.fillRect(b.x + 42, top + 6, 8, 14);
  ctx.fillStyle = '#4a3e66'; ctx.fillRect(b.x - 56, top, 112, 8);
  ctx.fillStyle = '#4a2382'; ctx.fillRect(b.x - 48, top + 2, 96, 14);
  ctx.fillStyle = 'rgba(220,210,255,0.8)'; ctx.fillRect(b.x - 48, top + 15, 96, 1);
  drawSpiderSteed(b.x, top, 1.25, 1.1, -1, null, { markHue: 265, eyes: '#4a3a5a' });
  ctx.save();
  ctx.globalAlpha = 0.32; ctx.fillStyle = '#dcd6f0';
  ctx.beginPath(); ctx.ellipse(b.x - 6, top - 26, 40, 15, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.6; ctx.strokeStyle = '#f2eeff'; ctx.lineWidth = 0.8;
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(b.x - 6 + k * 10, top - 40); ctx.quadraticCurveTo(b.x - 6 + k * 12, top - 26, b.x - 6 + k * 10, top - 12); ctx.stroke(); }
  ctx.restore();
  // glowing fungus blossoms laid around her
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 7; k++) { ctx.fillStyle = drowNeon(DROW_NEON[k % 4], 70, 0.7); ctx.fillRect(b.x - 46 + k * 15, top - 2 - (k % 2) * 2, 3, 3); }
  ctx.restore();
}

// Queen Seluna's dark mirror (pool.js seluMirror): an oval of black glass in an ornate frame of dark silver,
// spider-leg filigree and a violet gem. (x, y) is its center, h its height. o.alpha, o.glow (0..1),
// o.clock, o.reflect: 0 a slow violet mist in the glass; with o.clem, Clement's face (0) and the tentacles
// of the Angel that Weeps growing out of it (up to 1); o.crack: cracks across the glass.
function drawSeluMirror(x, y, h, o) {
  o = o || {};
  const t = o.clock || 0, rx = h * 0.34, ry = h * 0.44, a = o.alpha == null ? 1 : o.alpha;
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y);
  if (o.glow) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, h * 0.2, 0, 0, h * 0.85);
    g.addColorStop(0, 'rgba(170,110,255,' + 0.35 * o.glow + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(-h, -h, h * 2, h * 2);
    ctx.restore();
  }
  // filigree: curling legs of black silver round the frame, eight like a spider's
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const side = i < 4 ? -1 : 1, k = i % 4, an = -0.95 + k * 0.62;
    const sx = side * rx * 1.08 * Math.cos(an), sy = ry * 1.05 * Math.sin(an);
    const ex = sx + side * h * (0.13 + (k === 1 || k === 2 ? 0.05 : 0)), ey = sy + (k - 1.5) * h * 0.06;
    ctx.strokeStyle = '#2c2638'; ctx.lineWidth = Math.max(2, h * 0.055);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + side * h * 0.1, sy - h * 0.09, ex, ey); ctx.stroke();
    ctx.strokeStyle = '#8f86a8'; ctx.lineWidth = Math.max(0.8, h * 0.018);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + side * h * 0.1, sy - h * 0.09, ex, ey); ctx.stroke();
    ctx.fillStyle = '#b9b0d0'; ctx.beginPath(); ctx.arc(ex, ey, Math.max(1, h * 0.024), 0, Math.PI * 2); ctx.fill();
  }
  // the handle below
  ctx.fillStyle = '#2c2638'; ctx.fillRect(-h * 0.035, ry * 0.95, h * 0.07, h * 0.24);
  ctx.fillStyle = '#6f6788'; ctx.fillRect(-h * 0.012, ry * 0.95, h * 0.024, h * 0.24);
  ctx.fillStyle = '#3a3248'; ctx.beginPath(); ctx.arc(0, ry * 0.95 + h * 0.26, h * 0.05, 0, Math.PI * 2); ctx.fill();
  // the frame: a thick oval rim with beading
  ctx.fillStyle = '#1e1a28'; ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.18, ry * 1.13, 0, 0, Math.PI * 2); ctx.fill();
  const fr = ctx.createLinearGradient(-rx, -ry, rx, ry);
  fr.addColorStop(0, '#a49cbc'); fr.addColorStop(0.5, '#4a4260'); fr.addColorStop(1, '#8a82a2');
  ctx.strokeStyle = fr; ctx.lineWidth = Math.max(2, h * 0.07);
  ctx.beginPath(); ctx.ellipse(0, 0, rx * 1.09, ry * 1.06, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#c8c0dc';
  for (let i = 0; i < 22; i++) {
    const an = i / 22 * Math.PI * 2;
    ctx.beginPath(); ctx.arc(Math.cos(an) * rx * 1.09, Math.sin(an) * ry * 1.06, Math.max(0.7, h * 0.011), 0, Math.PI * 2); ctx.fill();
  }
  // the crest: a crescent and a violet gem
  ctx.fillStyle = '#3a3248';
  ctx.beginPath(); ctx.moveTo(-h * 0.1, -ry * 1.08); ctx.quadraticCurveTo(0, -ry * 1.08 - h * 0.2, h * 0.1, -ry * 1.08); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gem = ctx.createRadialGradient(0, -ry * 1.16, 0, 0, -ry * 1.16, h * 0.09);
  gem.addColorStop(0, 'rgba(230,190,255,0.95)'); gem.addColorStop(0.4, 'rgba(160,80,255,0.6)'); gem.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gem; ctx.fillRect(-h * 0.1, -ry * 1.16 - h * 0.1, h * 0.2, h * 0.2);
  ctx.restore();
  ctx.fillStyle = '#9b5cff'; ctx.beginPath(); ctx.arc(0, -ry * 1.16, Math.max(1.2, h * 0.03), 0, Math.PI * 2); ctx.fill();
  // the glass
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
  const gl = ctx.createRadialGradient(-rx * 0.3, -ry * 0.4, 1, 0, 0, ry * 1.1);
  gl.addColorStop(0, '#2a2140'); gl.addColorStop(1, '#07050c');
  ctx.fillStyle = gl; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
  if (o.clem) {
    // Clement's face looking back out of it, then what is really there
    const img = clemPortraitImg.complete && clemPortraitImg.naturalWidth ? clemPortraitImg : clementPortrait();
    const P = ry * 2.1, px = -P * 0.62, py = -P * 0.42, r = o.reflect || 0;
    ctx.save(); ctx.globalAlpha = a * (0.4 - r * 0.12);
    ctx.drawImage(img, px, py, P, P);
    ctx.globalCompositeOperation = 'color';
    ctx.fillStyle = 'rgba(120,80,190,0.6)'; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
    ctx.restore();
    const dv = ctx.createRadialGradient(0, 0, ry * 0.4, 0, 0, ry * 1.05);   // the dark gathering round the edge of the glass
    dv.addColorStop(0, 'rgba(5,3,10,0)'); dv.addColorStop(1, 'rgba(5,3,10,0.85)');
    ctx.fillStyle = dv; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
    if (r > 0) {
      const fx = px + P * 0.62, fy = py + P * 0.4;
      ctx.save(); ctx.globalAlpha = a * Math.min(1, r * 1.5);
      drawClemTentacles(fx, fy, ry * 1.4, r, t, h / 80, 9);
      ctx.restore();
      // pale weeping eyes opening in the dark around it
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const e = Math.max(0, Math.min(1, r * 2 - i * 0.22));
        if (e <= 0) continue;
        const ex = (hash2(i, 41) - 0.5) * rx * 1.5, ey = (hash2(i, 42) - 0.5) * ry * 1.6;
        ctx.fillStyle = 'rgba(190,225,255,' + 0.8 * e + ')';
        ctx.beginPath(); ctx.ellipse(ex, ey, h * 0.03, h * 0.012 * e, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(190,225,255,' + 0.5 * e + ')';
        ctx.fillRect(ex - 0.6, ey + h * 0.015, 1.2, ((t * 0.4 + i * 7) % (h * 0.12)));
      }
      ctx.restore();
    }
  } else {
    // a slow violet mist turning in the dark
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const an = t * 0.012 * (i % 2 ? 1 : -1) + i * 1.3, rr = ry * (0.25 + i * 0.12);
      const mx = Math.cos(an) * rr * 0.5, my = Math.sin(an) * rr * 0.6;
      const m = ctx.createRadialGradient(mx, my, 0, mx, my, ry * 0.5);
      m.addColorStop(0, 'rgba(140,70,220,0.22)'); m.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = m; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
    }
    ctx.restore();
  }
  // a sheen across the glass
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const sh = ctx.createLinearGradient(-rx, -ry, rx * 0.2, ry * 0.2);
  sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.45, 'rgba(220,200,255,0.16)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sh; ctx.fillRect(-rx, -ry, rx * 2, ry * 2);
  ctx.restore();
  if (o.crack) {
    ctx.strokeStyle = 'rgba(230,220,255,' + 0.8 * o.crack + ')'; ctx.lineWidth = Math.max(1, h * 0.008);
    for (let i = 0; i < 7; i++) {
      let cx = rx * 0.1, cy = -ry * 0.1, an = i / 7 * Math.PI * 2 + 0.3;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let k = 0; k < 4; k++) { an += (hash2(i, k + 60) - 0.5) * 0.9; cx += Math.cos(an) * ry * 0.3; cy += Math.sin(an) * ry * 0.3; ctx.lineTo(cx, cy); }
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.restore();
}

// the mirror at the funeral: from her hand up before him, held there while she speaks, then tucked away with him
function drawPoolFunMirror(P) {
  if (!P.mirror || P.stow >= 1) return;
  const q = poolFunQueen(), qp = 2.6 * 1.25;
  const hx = q.x - 2.2 * qp, hy = q.y - 9 * qp;
  const big = Math.min(height * 0.36, 220), cx = width / 2, cy = Math.max(height * 0.5, 150 + big * 0.6);
  const k = Math.min(1, P.mirror / 0.7), e = k * k * (3 - 2 * k);
  let x = hx + (cx - hx) * e, y = hy + (cy - hy) * e - Math.sin(e * Math.PI) * 50, h = 16 + (big - 16) * e;
  let a = Math.min(1, P.mirror * 6);
  if (P.stow > 0) {
    const u = P.stow * P.stow;
    x += (dragon.x - x) * u; y += (dragon.y - y) * u; h *= 1 - u * 0.9; a *= 1 - Math.max(0, (P.stow - 0.6) / 0.4);
  }
  if (P.mirror >= 0.7) { ctx.save(); ctx.globalAlpha = 0.4 * a; ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, width, height); ctx.restore(); }
  drawSeluMirror(x, y, h, { alpha: a, glow: 0.6 + Math.sin(P.clock * 0.07) * 0.25, clock: P.clock });
}
