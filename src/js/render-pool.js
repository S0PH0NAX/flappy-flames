// render-pool.js — Drawing for the breeding pool fight (pool.js): the lake chamber (cached), the shifting
// iridescent water, the spawn of the Angel that Weeps (a wobbling mass of pale flesh with weeping eyes, a
// cracked porcelain mask sunk in it, a maw, tentacles, scorch marks), the tentacles lashing up out of the water,
// the slime and spawnlings, Queen Seluna on her rock (her lightning, her ward on him, the infection), her
// spider Ilythra (leaping, biting, seized, dead on the shore), Brown Jenkins, Nyarlathotep rising out of the
// dark, the cracked roof and the daylight, the spawn's health bar and the lines spoken in the fight.
// Classic script: shares global scope with the other src/js files.

let poolChamberCache = null;
function poolChamber() {
  const W = width, H = height;
  if (poolChamberCache && poolChamberCache.W === W && poolChamberCache.H === H) return poolChamberCache;
  const lakeY = poolLakeY();
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, lakeY);
  bg.addColorStop(0, '#030207'); bg.addColorStop(0.6, '#0f0819'); bg.addColorStop(1, '#1a0e2a');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // faint glows of fungus far off in the dark
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = hash2(i, 301) * W, y = lakeY - 40 - hash2(i, 302) * H * 0.25, r = 60 + hash2(i, 303) * 90;
    const gl = g.createRadialGradient(x, y, 2, x, y, r);
    gl.addColorStop(0, drowNeon(DROW_NEON[i % 4], 45, 0.16)); gl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gl; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = 'source-over';
  // the far walls of the chamber
  g.fillStyle = '#0b0714';
  g.beginPath(); g.moveTo(0, lakeY);
  for (let k = 0; k <= 24; k++) g.lineTo(k / 24 * W, lakeY - 36 - hash2(k, 304) * 70);
  g.lineTo(W, lakeY); g.fill();
  g.fillStyle = '#07040d';
  g.beginPath(); g.moveTo(0, lakeY);
  for (let k = 0; k <= 16; k++) g.lineTo(k / 16 * W, lakeY - 14 - hash2(k, 305) * 30);
  g.lineTo(W, lakeY); g.fill();
  // the roof and its stalactites, then the thin place: cracks and pale roots pushing down through the stone
  g.fillStyle = '#05030a';
  g.fillRect(0, 0, W, 12);
  const cx = poolCrackX();
  for (let i = 0; i < 26; i++) {
    const x = hash2(i, 306) * W;
    if (Math.abs(x - cx) < 46) continue;
    const w = 12 + hash2(i, 307) * 30, h = 26 + hash2(i, 308) * H * 0.2;
    g.beginPath(); g.moveTo(x - w / 2, 0); g.lineTo(x + w / 2, 0); g.lineTo(x + Math.sin(i) * 5, h); g.closePath(); g.fill();
  }
  g.strokeStyle = '#1c1426'; g.lineWidth = 2;
  for (let k = 0; k < 7; k++) {
    g.beginPath(); let x = cx + (k - 3) * 8, y = 0; g.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += (hash2(k * 7 + j, 309) - 0.5) * 18; y += 6 + hash2(k * 7 + j, 310) * 8; g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = '#6e5a48'; g.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    g.lineWidth = 2.5 - k * 0.25;
    const x0 = cx - 30 + k * 12, L = 30 + hash2(k, 311) * 50;
    g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(x0 + (hash2(k, 312) - 0.5) * 30, L * 0.5, x0 + (hash2(k, 313) - 0.5) * 20, L); g.stroke();
  }
  // the shore, on its own layer so it sits over the water: dark rock running out into it, and the queen's rock
  const sc = document.createElement('canvas');
  sc.width = W; sc.height = H;
  const sg = sc.getContext('2d');
  poolPaintShore(sg, W, lakeY);
  poolChamberCache = { W: W, H: H, c: c, shore: sc };
  return poolChamberCache;
}
function poolPaintShore(g, W, lakeY) {
  const sx = W * 0.38;
  g.fillStyle = '#120c1b';
  g.beginPath(); g.moveTo(0, lakeY - 10);
  for (let k = 0; k <= 10; k++) { const u = k / 10; g.lineTo(u * sx, lakeY - 10 + Math.pow(u, 3) * 16 + (hash2(k, 314) - 0.5) * 4); }
  g.lineTo(sx + 10, lakeY + 8); g.lineTo(sx * 0.6, lakeY + 26); g.lineTo(0, lakeY + 34); g.closePath(); g.fill();
  g.fillStyle = '#1d1528'; g.fillRect(0, lakeY - 11, sx * 0.9, 2);
  const r = poolSeluSpot();
  g.fillStyle = '#18101f';
  g.beginPath(); g.moveTo(r.x - 26, lakeY - 6); g.lineTo(r.x - 20, r.y + 2); g.lineTo(r.x - 6, r.y - 2); g.lineTo(r.x + 14, r.y); g.lineTo(r.x + 24, r.y + 6); g.lineTo(r.x + 28, lakeY - 6); g.fill();
  g.fillStyle = '#2a1f38'; g.fillRect(r.x - 18, r.y - 1, 34, 2);
}

function drawPoolWater(P) {
  const W = width, H = height, lakeY = poolLakeY(), t = P.clock;
  const dead = P.spawn.dead || 0;
  const bands = 28, bh = (H - lakeY) / bands;
  for (let b = 0; b < bands; b++) {
    const y = lakeY + b * bh, depth = b / bands;
    const gr = ctx.createLinearGradient(0, 0, W, 0);
    for (let k = 0; k <= 4; k++) {
      const hue = (t * 1.6 + b * 9 + k * 70 + Math.sin(t * 0.02 + b * 0.3) * 40) % 360;
      const l = 20 + 16 * (1 - depth) + Math.sin(t * 0.08 + b + k) * 5;
      gr.addColorStop(k / 4, dead > 0.3 ? 'hsla(' + (10 + k * 6) + ',80%,' + (l * 0.75) + '%,1)' : 'hsla(' + hue + ',55%,' + l + '%,1)');
    }
    ctx.fillStyle = gr; ctx.fillRect(0, y, W, bh + 1);
  }
  ctx.fillStyle = 'rgba(5,2,10,0.5)'; ctx.fillRect(0, lakeY, W, H - lakeY);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1;
  for (let k = 0; k < 7; k++) { const y = lakeY + 8 + k * (H - lakeY) / 8; ctx.beginPath(); for (let x = 0; x <= W; x += 16) { const yy = y + Math.sin(x * 0.04 + t * 0.06 + k) * 2; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
  // the pool burning once the spawn is dead: low fires across the water where it sank
  const S = P.spawn;
  if (dead > 0.3) {
    const k = Math.min(1, (dead - 0.3) / 0.4);
    for (let i = 0; i < 8; i++) {
      const fx = S.x0 + (i - 3.5) * W * 0.07, fl = 0.6 + 0.4 * Math.sin(t * 0.05 + i * 1.3);
      drawFlame(fx, lakeY + 4, 26 * k, (30 + 20 * fl) * k, 50 + i * 2.7, 0.85 * k);
    }
  }
  // the spawn's reflection and glow on the water
  if (S.rise > 0 && S.sink < 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(S.x, lakeY + 10, 4, S.x, lakeY + 10, S.R * 1.6);
    gl.addColorStop(0, 'rgba(200,220,255,' + 0.14 * S.rise * (1 - S.sink) + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(S.x - S.R * 1.6, lakeY, S.R * 3.2, S.R * 1.6);
    ctx.restore();
  }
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

function drawPoolSpawn(P) {
  const S = P.spawn;
  if (S.rise <= 0 || S.sink >= 1) return;
  const W = width, lakeY = poolLakeY(), t = P.t;
  const R = S.R, x = S.x, cy = poolSpawnCY() + S.sink * R * 1.7;
  const dead = S.dead || 0;
  const swell = 1 + S.swell * 0.07 + (S.wail > 0 ? Math.sin(t * 0.5) * 0.025 : 0);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, lakeY + 3); ctx.clip();
  // the tentacles that never leave it, curling up out of the water around it
  const col = poolFleshCol(dead);
  const thrash = S.wail > 0 ? 2.2 : 1;
  [[-1.05, -2.1, -1.4, 1.25], [-0.72, -1.85, -0.9, 1.0], [0.74, -1.3, 0.9, 1.0], [1.05, -1.05, 1.3, 1.2]].forEach((d, i) => {
    drawPoolTentacle(x + d[0] * R, lakeY + 6, R * d[3] * (1 - S.sink * 0.6), d[1] + Math.sin(t * 0.03 * thrash + i) * 0.15, d[2], t * thrash, i * 3 + S.seed, R * 0.13, col);
  });
  // the body: a wobbling mass
  const path = () => {
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = i / 48 * Math.PI * 2;
      const r = R * swell * (1 + 0.07 * Math.sin(3 * a + t * 0.05 + S.seed) + 0.05 * Math.sin(5 * a - t * 0.07) + 0.03 * Math.sin(9 * a + t * 0.11));
      const px = x + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.95;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
  };
  path();
  const bg = ctx.createRadialGradient(x - R * 0.3, cy - R * 0.45, R * 0.1, x, cy, R * 1.1);
  if (dead > 0.3) { bg.addColorStop(0, '#6a4a40'); bg.addColorStop(0.6, '#3a2420'); bg.addColorStop(1, '#170c0a'); }
  else { bg.addColorStop(0, '#f1e6ee'); bg.addColorStop(0.45, '#bca6bd'); bg.addColorStop(1, '#5d4562'); }
  ctx.fillStyle = bg; ctx.fill();
  ctx.save();
  path(); ctx.clip();
  // an oily, shifting sheen
  ctx.globalCompositeOperation = 'lighter';
  const sh = ctx.createLinearGradient(x - R, cy - R, x + R, cy + R);
  for (let k = 0; k <= 4; k++) sh.addColorStop(k / 4, 'hsla(' + ((t * 2 + k * 80) % 360) + ',80%,60%,' + 0.14 * (1 - dead) + ')');
  ctx.fillStyle = sh; ctx.fillRect(x - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
  ctx.globalCompositeOperation = 'source-over';
  // pale blue veins
  ctx.strokeStyle = 'rgba(120,160,220,' + 0.35 * (1 - dead) + ')'; ctx.lineWidth = 1.2;
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9 + S.seed;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R * 0.2, cy + Math.sin(a) * R * 0.2);
    ctx.quadraticCurveTo(x + Math.cos(a + 0.4) * R * 0.6, cy + Math.sin(a + 0.4) * R * 0.6, x + Math.cos(a + 0.2) * R * 0.95, cy + Math.sin(a + 0.2) * R * 0.9);
    ctx.stroke();
  }
  // scorch marks where his fire struck
  S.burns.forEach(b => {
    const bx = x + b.x * R, by = cy + b.y * R;
    ctx.fillStyle = 'rgba(30,12,8,0.75)';
    ctx.beginPath(); ctx.ellipse(bx, by, b.s * R, b.s * R * 0.7, b.x, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,40,' + 0.5 * b.heat + ')';
    ctx.beginPath(); ctx.ellipse(bx, by, b.s * R * 0.5, b.s * R * 0.35, b.x, 0, Math.PI * 2); ctx.fill();
  });
  // the maw, gaping as it wails or swells to spit
  const open = Math.max(S.swell, S.wail > 0 ? 0.6 + Math.sin(t * 0.4) * 0.3 : 0.08);
  const mx = x + R * 0.12, my = cy + R * 0.32;
  ctx.fillStyle = '#1a0614';
  ctx.beginPath(); ctx.ellipse(mx, my, R * 0.22, R * 0.04 + R * 0.16 * open, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe6d8';
  for (let k = -3; k <= 3; k++) {
    const tx = mx + k * R * 0.055, ht = R * 0.05 * open + 1;
    ctx.beginPath(); ctx.moveTo(tx - 2, my - R * 0.04 - R * 0.16 * open * 0.9); ctx.lineTo(tx + 2, my - R * 0.04 - R * 0.16 * open * 0.9); ctx.lineTo(tx, my - R * 0.04 - R * 0.16 * open * 0.9 + ht); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 2, my + R * 0.04 + R * 0.16 * open * 0.9); ctx.lineTo(tx + 2, my + R * 0.04 + R * 0.16 * open * 0.9); ctx.lineTo(tx, my + R * 0.04 + R * 0.16 * open * 0.9 - ht); ctx.fill();
  }
  ctx.restore();
  // the Angel's cracked porcelain mask, sunk in the flesh
  drawPoolMask(x - R * 0.12, cy - R * 0.38, R * 0.36, t, dead, S.wail > 0);
  // its eyes, weeping
  poolSpawnEyes().forEach((e, i) => {
    const ex = x + e[0] * R, ey = cy + e[1] * R, er = e[2] * R;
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
      const run = R * 0.5;
      for (let k = 0; k < 2; k++) {
        const d = (t * 0.8 + i * 13 + k * run * 0.5) % run;
        ctx.beginPath(); ctx.ellipse(ex + Math.sin(i) * 2, ey + er * 0.6 + d, 1.6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(200,230,255,0.25)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(ex, ey + er * 0.6); ctx.lineTo(ex + Math.sin(i) * 2, ey + er * 0.6 + run); ctx.stroke();
    }
  });
  // a white flash where it is struck
  if (S.flash > 0) { ctx.save(); path(); ctx.fillStyle = 'rgba(255,255,255,' + S.flash * 0.04 + ')'; ctx.fill(); ctx.restore(); }
  // burning as it dies
  if (dead > 0) {
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * (0.1 + i / 7 * 0.8);
      drawFlame(x + Math.cos(a) * R * 0.75, cy + Math.sin(a) * R * 0.6 + R * 0.2, R * 0.5 * Math.min(1, dead * 2), R * (0.6 + 0.3 * Math.sin(t * 0.1 + i)), i * 3.1, Math.min(1, dead * 2) * (1 - S.sink * 0.5));
    }
  } else {
    S.burns.forEach((b, i) => { if (b.heat > 0.45) drawFlame(x + b.x * R, cy + b.y * R + 4, b.s * R * 1.6, b.s * R * 3 * b.heat, i * 2.3, b.heat); });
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

function drawPoolLash(L, t) {
  const lakeY = poolLakeY();
  if (L.phase === 'warn') {
    // bubbles and rings on the water, a glow brightening below: the warning
    const u = L.t / POOL_LASH_WARN;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(L.x, lakeY + 4, 2, L.x, lakeY + 4, 36);
    gl.addColorStop(0, 'rgba(200,170,255,' + (0.2 + u * 0.5) + ')'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(L.x - 36, lakeY - 30, 72, 66);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.25 + u * 0.4) + ')'; ctx.lineWidth = 1.5;
    for (let r = 0; r < 3; r++) { const rr = ((L.t * 0.7 + r * 10) % 30) + 4; ctx.beginPath(); ctx.ellipse(L.x, lakeY + 2, rr, rr * 0.25, 0, 0, Math.PI * 2); ctx.stroke(); }
    return;
  }
  const pts = poolLashPts(L);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, width, lakeY + 4); ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'hsla(' + (t * 3 % 360) + ',90%,70%,0.14)'; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  const burnt = 1 - L.hp / POOL_LASH_HP;
  pts.forEach((p, k) => {
    const u = k / (pts.length - 1);
    ctx.fillStyle = L.flash > 0 ? '#fff4e0' : 'hsl(' + (300 - u * 40) + ',' + (18 - burnt * 10) + '%,' + (60 - u * 14 - burnt * 25) + '%)';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    if (k % 2 === 0 && u < 0.9) { ctx.fillStyle = 'rgba(245,220,235,0.7)'; ctx.beginPath(); ctx.arc(p.x - p.r * 0.55 * L.lean, p.y, p.r * 0.3, 0, Math.PI * 2); ctx.fill(); }
  });
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1;
  for (let r = 0; r < 2; r++) { const rr = ((t * 0.8 + r * 14) % 28) + 10; ctx.beginPath(); ctx.ellipse(L.x, lakeY + 4, rr, rr * 0.25, 0, 0, Math.PI * 2); ctx.stroke(); }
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
  const sp = P.spider, S = P.spawn, U = P.selu, sc = 1.5;
  if (sp.state === 'dead') {
    // on her back at the water's edge, legs drawn up
    ctx.fillStyle = 'rgba(190,220,255,0.35)';
    ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 2, 34, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(sp.x, sp.y - 40); ctx.scale(1, -1);
    drawSpiderSteed(0, 0, sc, 1.2, -1, null, { markHue: 265, eyes: '#4a3a5a' });
    ctx.restore();
    return;
  }
  if (sp.state === 'mount') { drawSpiderSteed(sp.x, sp.y + 2, sc, 0, 1, U.mounted ? 'queen' : null, { markHue: 265 }); return; }
  ctx.save();
  ctx.translate(sp.x, sp.y + 2);
  if (sp.state === 'leap' || sp.state === 'thrown') ctx.rotate(sp.rot);
  if (sp.state === 'bite' || sp.state === 'seized') ctx.rotate(Math.atan2(poolSpawnCY() - sp.y, S.x - sp.x) - Math.PI / 2);   // feet gripping its flesh
  drawSpiderSteed(0, 0, sc, sp.ph, sp.dir, null, { markHue: 265 });
  ctx.restore();
  if (sp.state === 'seized') {
    // tentacles coiled around her, squeezing
    const col = poolFleshCol(0), cy = poolSpawnCY();
    for (let k = 0; k < 3; k++) {
      const bx = S.x - S.R * (0.5 + k * 0.15), by = cy + S.R * (0.2 - k * 0.25);
      ctx.strokeStyle = col(0.3); ctx.lineWidth = 7 - k; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.bezierCurveTo(sp.x + 30, sp.y - 40 + k * 10, sp.x - 30, sp.y - 30 + k * 12, sp.x + Math.sin(P.t * 0.3 + k) * 8, sp.y - 20 + k * 8);
      ctx.stroke();
    }
  }
}

// Seluna: on her rock, casting; kneeling by her spider; taken by the slime; collapsed
function poolSeluHand(U, sc) {
  const p = sc * 1.25, lift = U.lift * 40;
  return { x: U.x + U.dir * 2.2 * p, y: U.y - lift - 20 * p };
}
function drawPoolSelu(P) {
  const U = P.selu, sc = 1.5, t = P.clock;
  if (U.mounted) return;   // drawn on the spider
  const lift = U.lift * 40 + (U.lift > 0 ? Math.sin(t * 0.06) * 3 : 0);
  const casting = U.wind > 0 || (U.bolt && !U.bolt.sick) || (P.steps && (poolStep() || {}).act === 'strike');
  const kneel = U.kneel > 0.5 || U.collapse > 0;
  const y = U.y - lift + (U.walk ? Math.abs(Math.sin(U.walk)) * -2 : 0);
  // a violet glow around her as she casts; a sickly one when the slime has her
  if (casting || U.infect > 0 || U.fury) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const r = 40 + (U.infect > 0 ? 20 * U.infect : 0);
    const gl = ctx.createRadialGradient(U.x, y - 20, 2, U.x, y - 20, r);
    gl.addColorStop(0, U.infect > 0.3 ? 'hsla(' + (t * 4 % 360) + ',80%,65%,' + 0.35 * U.infect + ')' : 'rgba(170,110,255,' + (casting ? 0.35 : 0.15) + ')');
    gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(U.x - r, y - 20 - r, r * 2, r * 2);
    ctx.restore();
  }
  drawDrowFigure(U.x, kneel ? y - 2 : y, sc, U.dir, { queen: true, seated: kneel, raise: casting && !kneel, angry: U.infect > 0.5 });
  const p = sc * 1.25, base = kneel ? 0 : -6;
  const ex = U.x + U.dir * 1.3 * p, ey = (kneel ? y - 2 : y) + (base - 11) * p;
  // grief: tears on her cheek as she kneels
  const s = poolStep() || {};
  if (s.sad || (U.kneel > 0.5 && U.infect <= 0)) { ctx.fillStyle = 'rgba(220,230,255,0.85)'; ctx.fillRect(ex - 0.5, ey + 1 + (t % 30) / 6, 1.5, 2.5); }
  if (U.infect > 0) {
    // glistening slime threads crawling up her arm and veins of shifting color under her dark skin
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    const top = (kneel ? y - 2 : y) - 16 * p * U.infect;
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = 'hsla(' + ((t * 5 + k * 70) % 360) + ',90%,70%,' + 0.7 * U.infect + ')';
      ctx.beginPath(); ctx.moveTo(U.x + (k - 2) * 3, (kneel ? y - 2 : y));
      for (let j = 1; j <= 6; j++) { const yy = (kneel ? y - 2 : y) + (top - (kneel ? y - 2 : y)) * j / 6; ctx.lineTo(U.x + (k - 2) * 3 + Math.sin(j * 1.7 + t * 0.1 + k) * 3, yy); }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(160,210,255,' + U.infect + ')';
    ctx.beginPath(); ctx.arc(ex, ey, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // weeping like the thing in the pool
    ctx.fillStyle = 'rgba(200,230,255,' + 0.9 * U.infect + ')';
    for (let k = 0; k < 2; k++) ctx.fillRect(ex - 0.5, ey + 2 + ((t * 0.6 + k * 8) % 16), 1.5, 3);
  }
  // her raised hand: a charging orb of violet light
  if (casting && !kneel) {
    const h = poolSeluHand(U, sc), w = U.wind > 0 ? 1 - U.wind / 30 : 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const r = 6 + w * 14;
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
  const h = poolSeluHand(U, 1.5);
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
function drawNyarlathotep(P) {
  const u = P.nyar, W = width, H = height, t = P.clock, lakeY = poolLakeY();
  if (u <= 0) return;
  ctx.fillStyle = 'rgba(0,0,0,' + 0.72 * u + ')';
  ctx.fillRect(0, 0, W, H);
  const cx = W * 0.64, off = (1 - u) * H * 0.5;
  const top = Math.max(H * 0.3, 210) + off, bw = Math.min(W * 0.32, 170);   // below the dialogue box
  ctx.save();
  ctx.globalAlpha = Math.min(1, u * 1.4);
  // the crown: tendrils of shadow, edged faintly violet
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(150,100,255,0.9)'; ctx.shadowBlur = 10;
  for (let k = 0; k < 13; k++) {
    const a = -Math.PI / 2 + (k - 6) * 0.2;
    const L = 45 + hash2(k, 401) * 45;
    ctx.strokeStyle = k % 2 ? '#000' : '#05020a';
    ctx.lineWidth = 6 - Math.abs(k - 6) * 0.3;
    ctx.beginPath(); ctx.moveTo(cx, top - 20);
    ctx.quadraticCurveTo(cx + Math.cos(a) * L * 0.6 + Math.sin(t * 0.04 + k) * 16, top - 20 + Math.sin(a) * L * 0.6, cx + Math.cos(a) * L + Math.sin(t * 0.03 + k * 2) * 24, top - 20 + Math.sin(a) * L);
    ctx.stroke();
  }
  // the long faceless head and the robe of dark falling to the water
  ctx.shadowColor = 'rgba(140,90,255,0.6)'; ctx.shadowBlur = 18;
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(cx, top - 10, bw * 0.2, bw * 0.34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - bw * 0.18, top + bw * 0.16);
  ctx.quadraticCurveTo(cx - bw * 0.7, top + bw * 0.3, cx - bw * 0.62, top + bw * 0.6);
  ctx.quadraticCurveTo(cx - bw * 0.9, lakeY - 80, cx - bw * 1.2 + Math.sin(t * 0.02) * 10, lakeY + 4);
  ctx.lineTo(cx + bw * 1.2 + Math.sin(t * 0.025) * 10, lakeY + 4);
  ctx.quadraticCurveTo(cx + bw * 0.9, lakeY - 80, cx + bw * 0.62, top + bw * 0.6);
  ctx.quadraticCurveTo(cx + bw * 0.7, top + bw * 0.3, cx + bw * 0.18, top + bw * 0.16);
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  // the arms reaching down for her as he purges her
  if (P.purge > 0) {
    const U = P.selu, k = Math.min(1, P.purge * 2);
    [-1, 1].forEach(sd => {
      const sx = cx + sd * bw * 0.6, sy = top + bw * 0.5;
      const ex = U.x + sd * 18, ey = U.y - 30 - U.lift * 40;
      const mx = sx + (ex - sx) * k, my = sy + (ey - sy) * k;
      ctx.strokeStyle = '#000'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + mx) / 2 + sd * 40, Math.min(sy, my) - 30, mx, my); ctx.stroke();
      ctx.lineWidth = 3;
      for (let f = -1; f <= 1; f++) { ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + f * 8, my + 12); ctx.stroke(); }
    });
  }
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
  ctx.restore();
  // threads of strange light pulling the slime out of her
  if (P.purge > 0 && P.purge < 1) {
    const U = P.selu, k = Math.min(1, P.purge * 3) * Math.min(1, (1 - P.purge) * 5);
    const qx = U.x, qy = U.y - 26 - U.lift * 40;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      for (let v = 0; v <= 1.001; v += 0.05) {
        const x = qx + (cx - qx) * v, y = qy + (top + bw * 0.2 - qy) * v + Math.sin(v * 10 + t * 0.2 + i) * 16 * Math.sin(v * Math.PI);
        v === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 2 ? 'rgba(160,90,255,' + 0.6 * k + ')' : 'rgba(80,255,160,' + 0.55 * k + ')';
      ctx.lineWidth = 3; ctx.stroke();
    }
    const R = 46;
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
}

// Brown Jenkins on the shore, and the ring of strange marks that stops her spell
function drawPoolJenkins(P) {
  if (P.jenk <= 0) return;
  const lakeY = poolLakeY(), U = P.selu, t = P.clock;
  const jx = Math.max(30, Math.min(U.x - 56, width * 0.2)), jy = lakeY - 9;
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
    const R = 48, hx = dragon.x - 20, hy = dragon.y;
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
  const cx = poolCrackX(), lakeY = poolLakeY();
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

function drawPoolSay(P) {
  const S = P.say;
  if (!S) return;
  const a = Math.min(1, S.t / 15, (S.dur - S.t) / 20);
  const pSize = 56, pX = 12, pY = 138;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = '#11161d'; ctx.fillRect(pX, pY, pSize, pSize);
  const spk = SPEAKERS[S.who] || SPEAKERS.CYN;
  if (S.who === 'SELU') { const ok = seluPortraitImg.complete && seluPortraitImg.naturalWidth; ctx.drawImage(ok ? seluPortraitImg : seluPortrait(), pX, pY, pSize, pSize); }
  else if (cynPortrait.complete && cynPortrait.naturalWidth) ctx.drawImage(cynPortrait, pX, pY, pSize, pSize);
  ctx.lineWidth = 3; ctx.strokeStyle = spk.frame; ctx.strokeRect(pX, pY, pSize, pSize);
  ctx.font = 'bold 14px "Proxima Nova", sans-serif';
  const lines = cathWrap(S.text, width - pSize - 60);
  let longest = 0;
  lines.forEach(l => { longest = Math.max(longest, ctx.measureText(l).width); });
  const bW = longest + 24, bH = lines.length * 18 + 16, bX = pX + pSize + 8, bY = pY;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bX, bY, bW, bH, 9); else ctx.rect(bX, bY, bW, bH); ctx.fill();
  ctx.strokeStyle = spk.border; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#111111'; ctx.textAlign = 'left';
  lines.forEach((l, i) => ctx.fillText(l, bX + 12, bY + 21 + i * 18));
  ctx.restore();
}

function drawPoolHpBar(P) {
  const S = P.spawn, W = width;
  const bw = Math.min(W - 40, 320), bx = (W - bw) / 2, by = 118, bh = 10;
  ctx.save();
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#dfe9ff';
  ctx.shadowColor = 'rgba(120,170,255,0.8)'; ctx.shadowBlur = 6;
  ctx.fillText('SPAWN OF THE ANGEL THAT WEEPS', W / 2, by - 4);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(10,6,18,0.8)'; ctx.fillRect(bx - 2, by - 2 + 4, bw + 4, bh + 4);
  const k = S.hp / POOL_HP;
  const gr = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  for (let i = 0; i <= 4; i++) gr.addColorStop(i / 4, 'hsl(' + ((P.clock * 2 + i * 60) % 360) + ',60%,70%)');
  ctx.fillStyle = gr; ctx.fillRect(bx, by + 4, bw * k, bh);
  if (S.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(bx, by + 4, bw * k, bh); }
  // the mark where the spider is seized
  if (!P.spider.dead) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(bx + bw * POOL_SPIDER_DIES_AT / POOL_HP - 1, by + 3, 2, bh + 2); }
  ctx.strokeStyle = '#b8a8e8'; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by + 4, bw, bh);
  ctx.restore();
}

function drawPoolScene() {
  const P = pool, W = width, H = height, lakeY = poolLakeY(), t = P.t;
  const s = poolStep() || {};
  ctx.save();
  if (P.shake > 0.5) ctx.translate((Math.random() - 0.5) * P.shake, (Math.random() - 0.5) * P.shake);
  ctx.drawImage(poolChamber().c, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) { ctx.fillStyle = drowNeon(DROW_NEON[i % 4], 65, 0.35 + Math.sin(P.clock * 0.05 + i) * 0.2); ctx.fillRect(hash2(i, 205) * W, lakeY - 24 - hash2(i, 206) * 50, 2, 2); }
  ctx.restore();
  drawPoolCrack(P);
  drawNyarlathotep(P);
  drawPoolSpawn(P);
  P.lashes.forEach(L => { if (L.phase === 'warn') drawPoolLash(L, t); });
  drawPoolWater(P);
  P.lashes.forEach(L => { if (L.phase !== 'warn') drawPoolLash(L, t); });
  ctx.drawImage(poolChamber().shore, 0, 0);   // the shore over the water
  drawPoolSpider(P);
  drawPoolSelu(P);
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
    drawDragon(dragon.x, dragon.y);
  }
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
  if (state === 'POOL' && s.say) drawCathDialogue(s, P);
  if (P.white > 0) { ctx.fillStyle = 'rgba(255,252,238,' + P.white + ')'; ctx.fillRect(0, 0, W, H); }
  if (P.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + P.fade / 45 + ')'; ctx.fillRect(0, 0, W, H); }
}
