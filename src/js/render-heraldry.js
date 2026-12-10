// render-heraldry.js — Castle embellishments: banners, pennants, heraldic shields, gargoyles,
// machicolations, corbel tables, arrow slits, buttresses, string courses and battlement turrets.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// Static details are painted once per tower / battlement into a cached overlay canvas
// (`towerDecor()`, `battlementDecor()`), kept on the object itself, so a frame costs one drawImage per
// part. Banners are cached sprites drawn in thin horizontal strips that ripple (`drawWavingBanner()`);
// pennants on poles are a few-point polygon (`drawPennant()`). Charred towers get burnt rags,
// broken poles, soot-black gargoyles and scorched shields. Colors follow the level (`heraldryTheme()`).

const DECOR_PAD = 20;          // overlay canvas margin around a tower (gargoyles stick out)
const BANNER_STRIP = 3;        // px per strip of a waving banner

function heraldryTheme() {
  if (currentLevel === 1) return { field: '#1d4e89', alt: '#e3e7ee', charge: '#e8c35a', trim: '#e8c35a', rod: '#c9a24a' };
  if (currentLevel === 2) return { field: '#4b2377', alt: '#1b1030', charge: '#dfe3ea', trim: '#c9a6ff', rod: '#b9b2c9' };
  if (currentLevel === 4) return { field: '#6a0f1d', alt: '#2a0d3a', charge: '#b484f2', trim: '#3ddc8a', rod: '#8f6ad0' };
  if (currentLevel >= 5) return { field: '#c8961e', alt: '#5a0f1a', charge: '#5a0f1a', trim: '#fff0b0', rod: '#ffd97a' };
  return { field: '#8a1620', alt: '#1a1a1a', charge: '#f1c40f', trim: '#f1c40f', rod: '#d4a52a' };
}

// seeded 0..1 for a tower/battlement: owner seed + a slot number
function decorRand(o, i) { return hash2((o.brickSeed || 7) * 7 + 13, i * 31 + 5); }

// ---------- shapes ----------
function heaterShieldPath(c, x, y, w, h) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + w, y);
  c.lineTo(x + w, y + h * 0.5);
  c.quadraticCurveTo(x + w, y + h * 0.86, x + w / 2, y + h);
  c.quadraticCurveTo(x, y + h * 0.86, x, y + h * 0.5);
  c.closePath();
}

// a heraldic charge filling the box (x, y, w, h); `kind` 0..7
function paintCharge(c, kind, x, y, w, h, col) {
  const cx = x + w / 2, cy = y + h / 2, s = Math.min(w, h);
  c.fillStyle = col;
  c.strokeStyle = col;
  if (kind === 0) {            // chevron
    c.lineWidth = s * 0.18;
    c.beginPath(); c.moveTo(x, y + h * 0.78); c.lineTo(cx, y + h * 0.32); c.lineTo(x + w, y + h * 0.78); c.stroke();
  } else if (kind === 1) {     // cross
    c.fillRect(cx - s * 0.1, y, s * 0.2, h);
    c.fillRect(x, y + h * 0.38 - s * 0.1, w, s * 0.2);
  } else if (kind === 2) {     // saltire
    c.lineWidth = s * 0.17;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke();
  } else if (kind === 3) {     // crown
    const by = cy + s * 0.18, bw = s * 0.66;
    c.beginPath();
    c.moveTo(cx - bw / 2, by);
    c.lineTo(cx - bw / 2, by - s * 0.34);
    c.lineTo(cx - bw / 4, by - s * 0.16);
    c.lineTo(cx, by - s * 0.42);
    c.lineTo(cx + bw / 4, by - s * 0.16);
    c.lineTo(cx + bw / 2, by - s * 0.34);
    c.lineTo(cx + bw / 2, by);
    c.closePath(); c.fill();
    c.fillRect(cx - bw / 2, by + s * 0.03, bw, s * 0.09);
  } else if (kind === 4) {     // fleur-de-lis
    c.beginPath();
    c.moveTo(cx, cy - s * 0.4);
    c.quadraticCurveTo(cx + s * 0.13, cy - s * 0.12, cx, cy + s * 0.1);
    c.quadraticCurveTo(cx - s * 0.13, cy - s * 0.12, cx, cy - s * 0.4);
    c.fill();
    c.lineWidth = Math.max(1, s * 0.09);
    c.beginPath();
    c.moveTo(cx, cy + s * 0.04); c.quadraticCurveTo(cx - s * 0.36, cy - s * 0.1, cx - s * 0.26, cy - s * 0.3);
    c.moveTo(cx, cy + s * 0.04); c.quadraticCurveTo(cx + s * 0.36, cy - s * 0.1, cx + s * 0.26, cy - s * 0.3);
    c.stroke();
    c.fillRect(cx - s * 0.24, cy + s * 0.08, s * 0.48, s * 0.08);
    c.beginPath(); c.moveTo(cx - s * 0.06, cy + s * 0.16); c.lineTo(cx, cy + s * 0.38); c.lineTo(cx + s * 0.06, cy + s * 0.16); c.fill();
  } else if (kind === 5) {     // bend sinister band
    c.lineWidth = s * 0.22;
    c.beginPath(); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke();
  } else if (kind === 6) {     // quarterly
    c.fillRect(x, y, w / 2, h / 2);
    c.fillRect(cx, cy, w / 2, h / 2);
  } else {                     // a dragon's head in profile
    c.beginPath();
    c.moveTo(cx - s * 0.3, cy + s * 0.32);
    c.lineTo(cx - s * 0.22, cy - s * 0.12);
    c.lineTo(cx - s * 0.32, cy - s * 0.38);
    c.lineTo(cx - s * 0.06, cy - s * 0.2);
    c.lineTo(cx + s * 0.34, cy - s * 0.1);
    c.lineTo(cx + s * 0.12, cy + s * 0.02);
    c.lineTo(cx + s * 0.3, cy + s * 0.12);
    c.lineTo(cx - s * 0.02, cy + s * 0.12);
    c.closePath(); c.fill();
  }
}

// a heraldic shield on the wall (cached art; static)
function paintShield(c, x, y, w, h, kind, colors, charred) {
  c.save();
  c.fillStyle = 'rgba(0,0,0,0.4)';
  heaterShieldPath(c, x + 2, y + 2, w, h); c.fill();
  heaterShieldPath(c, x, y, w, h);
  c.fillStyle = charred ? '#1a1310' : colors.field;
  c.fill();
  c.save();
  c.clip();
  paintCharge(c, kind, x + w * 0.12, y + h * 0.1, w * 0.76, h * 0.72, charred ? '#3a2a1a' : colors.charge);
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, charred ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.22)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.35)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  if (charred) {
    for (let i = 0; i < 5; i++) {
      c.fillStyle = 'rgba(0,0,0,0.55)';
      c.beginPath(); c.arc(x + hash2(i, w | 0) * w, y + hash2(h | 0, i) * h, 2 + hash2(i, 3) * w * 0.2, 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();
  heaterShieldPath(c, x, y, w, h);
  c.lineWidth = 1.6;
  c.strokeStyle = charred ? '#0a0806' : colors.trim;
  c.stroke();
  c.restore();
}

// ---------- banners ----------
// cached banner sprite: a rod with finials, the cloth with a border, a charge, a swallowtail.
// Charred: a short, torn, holed rag with glowing edges.
function bannerSprite(owner, idx, bw, bh, charred) {
  const th = heraldryTheme();
  const key = 'b' + idx + '|' + bw + 'x' + bh + '|' + (charred ? 'c' : 's') + '|' + currentLevel;
  owner._banners = owner._banners || {};
  if (owner._banners[key]) return owner._banners[key];
  const c = document.createElement('canvas');
  c.width = bw + 8; c.height = bh + 6;
  const g = c.getContext('2d');
  const r = (k) => decorRand(owner, idx * 17 + k);
  const swap = r(1) < 0.3;
  const field = swap ? th.alt : th.field;
  const charge = swap ? th.field : th.charge;
  const ox = 4, oy = 4;    // cloth origin
  // rod
  g.fillStyle = charred ? '#120c08' : th.rod;
  g.fillRect(1, 1, bw + 6, 3);
  if (!charred) { g.beginPath(); g.arc(1.5, 2.5, 2.2, 0, 7); g.arc(bw + 6.5, 2.5, 2.2, 0, 7); g.fill(); }
  // cloth outline
  const tail = bh * 0.16;
  g.beginPath();
  g.moveTo(ox, oy);
  g.lineTo(ox + bw, oy);
  if (r(2) < 0.5) {   // swallowtail
    g.lineTo(ox + bw, oy + bh); g.lineTo(ox + bw / 2, oy + bh - tail); g.lineTo(ox, oy + bh);
  } else {            // pointed end
    g.lineTo(ox + bw, oy + bh - tail); g.lineTo(ox + bw / 2, oy + bh); g.lineTo(ox, oy + bh - tail);
  }
  g.closePath();
  g.save();
  g.clip();
  g.fillStyle = charred ? '#2a1610' : field;
  g.fillRect(0, 0, c.width, c.height);
  if (!charred) {
    // border and charge
    g.strokeStyle = th.trim; g.lineWidth = 1.5;
    g.strokeRect(ox + 2.5, oy + 2, bw - 5, bh + 4);
    paintCharge(g, Math.floor(r(3) * 8), ox + bw * 0.18, oy + bh * 0.18, bw * 0.64, bw * 0.64, charge);
    if (bh > bw * 2.2) {   // a second, smaller device lower down
      g.fillStyle = th.trim;
      g.fillRect(ox + 3, oy + bh * 0.62, bw - 6, 2);
    }
  } else {
    // scorch gradient from the burnt bottom up
    const sg = g.createLinearGradient(0, oy, 0, oy + bh);
    sg.addColorStop(0, 'rgba(60,30,15,0.2)');
    sg.addColorStop(1, 'rgba(0,0,0,0.85)');
    g.fillStyle = sg; g.fillRect(0, 0, c.width, c.height);
  }
  // fold shading (vertical bands)
  for (let i = 0; i < 3; i++) {
    g.fillStyle = 'rgba(0,0,0,' + (0.1 + 0.08 * (i % 2)) + ')';
    g.fillRect(ox + bw * (0.2 + i * 0.3), 0, bw * 0.12, c.height);
    g.fillStyle = 'rgba(255,255,255,0.06)';
    g.fillRect(ox + bw * (0.08 + i * 0.3), 0, bw * 0.08, c.height);
  }
  g.restore();
  if (charred) {
    // tear the bottom away and punch holes
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.moveTo(0, c.height);
    const steps = 6;
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * c.width;
      g.lineTo(x, oy + bh * (0.35 + r(10 + i) * 0.45));
    }
    g.lineTo(c.width, c.height);
    g.closePath(); g.fill();
    for (let i = 0; i < 3; i++) {
      g.beginPath(); g.arc(ox + r(20 + i) * bw, oy + bh * (0.15 + r(30 + i) * 0.3), 1.5 + r(40 + i) * 2.5, 0, 7); g.fill();
    }
    g.globalCompositeOperation = 'source-atop';
    // glowing ember edge along the tear
    g.strokeStyle = 'rgba(255,120,40,0.7)'; g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * c.width, y = oy + bh * (0.35 + r(10 + i) * 0.45) - 0.5;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
    g.globalCompositeOperation = 'source-over';
  }
  owner._banners[key] = c;
  return c;
}

// draws a cached banner sprite in horizontal strips that ripple more toward the free end
function drawWavingBanner(spr, x, y, phase, amp) {
  const t = Date.now() / 420 + phase;
  ctx.drawImage(spr, 0, 0, spr.width, 5, Math.round(x), Math.round(y), spr.width, 5);   // rod stays put
  for (let sy = 5; sy < spr.height; sy += BANNER_STRIP) {
    const k = (sy - 5) / spr.height;
    const off = Math.sin(t - sy * 0.09) * amp * k;
    const hh = Math.min(BANNER_STRIP, spr.height - sy);
    ctx.drawImage(spr, 0, sy, spr.width, hh, Math.round(x + off), Math.round(y + sy), spr.width, hh);
  }
}

// a pennant on a pole standing at (x, baseY): live polygon, waving. Charred: broken pole, scrap of rag.
function drawPennant(x, baseY, poleH, len, color, phase, charred, tint) {
  const t = Date.now() / 260 + phase;
  if (charred) {
    const ph = poleH * 0.55;
    ctx.fillStyle = '#0d0907';
    ctx.beginPath(); ctx.moveTo(x - 1, baseY); ctx.lineTo(x + 1, baseY); ctx.lineTo(x + 1.5, baseY - ph); ctx.lineTo(x - 1, baseY - ph + 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#24140e';
    const fy = baseY - ph + 4, sw = Math.sin(t * 0.7) * 2;
    ctx.beginPath(); ctx.moveTo(x + 1, fy); ctx.lineTo(x + len * 0.35 + sw, fy + 2); ctx.lineTo(x + len * 0.22 + sw, fy + 4); ctx.lineTo(x + len * 0.3 + sw, fy + 6); ctx.lineTo(x + 1, fy + 7); ctx.closePath(); ctx.fill();
    return;
  }
  const top = baseY - poleH;
  ctx.fillStyle = tint || '#2a2018';
  ctx.fillRect(x - 1, top, 2, poleH);
  ctx.fillStyle = tint || '#d4a52a';
  ctx.beginPath(); ctx.arc(x, top - 1, 2, 0, 7); ctx.fill();
  // flag: top and bottom edges ripple, tapering to a fork
  const fh = len * 0.42, n = 5;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + 1, top + 1);
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    ctx.lineTo(x + 1 + u * len, top + 1 + Math.sin(t - u * 3) * 2.5 * u + u * fh * 0.35);
  }
  const tipY = top + 1 + fh * 0.5 + Math.sin(t - 3) * 2.5;
  ctx.lineTo(x + 1 + len * 0.78, tipY);
  for (let i = n; i >= 0; i--) {
    const u = i / n;
    ctx.lineTo(x + 1 + u * len, top + 1 + fh - u * fh * 0.35 + Math.sin(t - u * 3) * 2.5 * u);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(x + 1, top + 1 + fh * 0.55, len * 0.5, 1);
}

// ---------- stone details (painted into the overlay canvases) ----------
// a stone gargoyle on a wall corner, facing outward (dir -1 left, +1 right). Charred: soot-black.
function paintGargoyle(c, x, y, dir, pal, charred, s) {
  s = s || 1;
  c.save();
  c.translate(x, y);
  c.scale(dir * s, s);
  const body = charred ? '#0e1013' : shadeHex(pal.main, 14);
  const hi = charred ? '#1d2228' : shadeHex(pal.light, 18);
  const dk = charred ? '#050607' : pal.dark;
  // corbel block it squats on
  c.fillStyle = dk;
  c.fillRect(-3, 6, 9, 9);
  c.fillStyle = body;
  // haunches and folded wing
  c.beginPath();
  c.moveTo(0, -2); c.lineTo(8, -10); c.lineTo(11, -2); c.lineTo(10, 7); c.lineTo(0, 9);
  c.closePath(); c.fill();
  c.fillStyle = dk;
  c.beginPath(); c.moveTo(3, -3); c.lineTo(8, -9); c.lineTo(9, -1); c.closePath(); c.fill();
  // neck and head jutting out, open jaw
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(8, -3); c.lineTo(16, -6); c.lineTo(22, -4); c.lineTo(23, -1); c.lineTo(17, 0);
  c.lineTo(22, 3); c.lineTo(16, 4); c.lineTo(9, 5);
  c.closePath(); c.fill();
  // horn, brow highlight, eye socket, teeth
  c.fillStyle = hi;
  c.beginPath(); c.moveTo(14, -6); c.lineTo(11, -11); c.lineTo(16, -6.5); c.fill();
  c.fillRect(15, -6, 6, 1.2);
  c.fillStyle = dk;
  c.fillRect(17, -4, 2, 1.6);
  c.fillRect(17, 0, 5, 1.6);
  c.fillStyle = charred ? '#2a2d30' : '#d8d2c0';
  c.fillRect(19, -0.6, 1, 1.2); c.fillRect(21, -0.6, 1, 1.2);
  // claws over the edge
  c.fillStyle = hi;
  c.fillRect(9, 7, 4, 2);
  if (charred) {
    const g = c.createRadialGradient(10, 0, 1, 10, 0, 14);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)');
    c.fillStyle = g; c.fillRect(-4, -12, 30, 24);
    c.fillStyle = 'rgba(255,120,40,0.6)'; c.fillRect(12, 3, 1.5, 1.5);
  }
  c.restore();
}

// row of machicolation corbels: stepped brackets with dark drop-holes between
function paintMachicolations(c, x0, x1, y, h, pal, charred) {
  const step = 14;
  c.fillStyle = 'rgba(0,0,0,0.55)';
  c.fillRect(x0, y, x1 - x0, h);
  for (let x = x0; x <= x1 - 6; x += step) {
    c.fillStyle = charred ? '#151a20' : pal.light;
    c.fillRect(x, y, 6, 3);
    c.fillStyle = charred ? '#10141a' : shadeHex(pal.main, 8);
    c.fillRect(x + 1, y + 3, 4, h * 0.45);
    c.fillRect(x + 2, y + 3 + h * 0.45, 2, h * 0.55 - 1);
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.fillRect(x + 5, y + 3, 1, h - 3);
  }
  c.fillStyle = charred ? '#1a2027' : pal.light;
  c.fillRect(x0, y, x1 - x0, 2);
}

// Lombard band: a row of small round arches on corbels (for the hanging towers' undersides)
function paintCorbelTable(c, x0, x1, y, h, pal, charred) {
  const step = 16;
  c.strokeStyle = charred ? '#1d242c' : pal.light;
  c.lineWidth = 2;
  c.fillStyle = 'rgba(0,0,0,0.3)';
  for (let x = x0; x <= x1 - step; x += step) {
    c.beginPath();
    c.moveTo(x, y + h);
    c.arc(x + step / 2, y + h * 0.55, step / 2 - 1, Math.PI, 0);
    c.lineTo(x + step, y + h);
    c.fill();
    c.beginPath(); c.arc(x + step / 2, y + h * 0.55, step / 2 - 1, Math.PI, 0); c.stroke();
    c.fillStyle = charred ? '#151a20' : shadeHex(pal.main, 12);
    c.fillRect(x - 1, y + h * 0.55, 3, h * 0.45);
    c.fillStyle = 'rgba(0,0,0,0.3)';
  }
  c.fillStyle = charred ? '#1a2027' : pal.light;
  c.fillRect(x0, y + h - 2, x1 - x0, 2);
}

function paintArrowSlit(c, x, y, h, pal, charred) {
  c.fillStyle = charred ? '#1a2027' : pal.light;
  c.fillRect(x - 3, y - 2, 7, h + 4);           // dressed surround
  c.fillStyle = '#05070a';
  c.fillRect(x - 0.5, y, 2, h);
  c.fillRect(x - 2.5, y + h * 0.32, 6, 2);       // cross for crossbows
  c.fillRect(x - 1.5, y + h - 2, 4, 2);          // fish-tail foot
  if (!charred) { c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x - 3, y - 2, 7, 1); }
}

function paintStringCourse(c, x0, x1, y, pal, charred) {
  c.fillStyle = charred ? '#1a2027' : pal.light;
  c.fillRect(x0, y, x1 - x0, 4);
  c.fillStyle = 'rgba(255,255,255,0.07)';
  c.fillRect(x0, y, x1 - x0, 1);
  c.fillStyle = 'rgba(0,0,0,0.4)';
  c.fillRect(x0, y + 4, x1 - x0, 2);
}

// a pilaster buttress with sloped set-offs, standing from yTop to yBot
function paintButtress(c, x, yTop, yBot, pal, charred) {
  const face = charred ? '#141920' : shadeHex(pal.main, 10);
  const side = charred ? '#0a0d10' : pal.dark;
  const lit = charred ? '#1e252d' : pal.light;
  let w = 10;
  const tiers = Math.max(1, Math.floor((yBot - yTop) / 70));
  const tierH = (yBot - yTop) / tiers;
  for (let i = 0; i < tiers; i++) {
    const y0 = yTop + i * tierH, ww = w + i * 3;
    c.fillStyle = side;
    c.fillRect(x - ww / 2 + ww, y0 + 4, 3, tierH - 4);
    c.fillStyle = face;
    c.fillRect(x - ww / 2, y0 + 4, ww, tierH - 4);
    c.fillStyle = lit;
    c.beginPath(); c.moveTo(x - ww / 2, y0 + 4); c.lineTo(x - (ww - 3) / 2, y0); c.lineTo(x + (ww - 3) / 2, y0); c.lineTo(x + ww / 2 + 3, y0 + 4); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.25)';
    for (let yy = y0 + 14; yy < y0 + tierH; yy += 12) c.fillRect(x - ww / 2, yy, ww, 1);
  }
}

// ---------- tower overlays ----------
// Layout shared by the overlay painter and the live banners: reserved spots (window, torches, door).
function towerLayout(obs, part, h) {
  const w = obs.width;
  const L = { banners: [], slits: [], shields: [], buttresses: [], course: -1, gargoyleY: -1, poles: [] };
  const busy = [];
  const free = (x, y, ww, hh) => !busy.some(r => x < r[0] + r[2] && x + ww > r[0] && y < r[1] + r[3] && y + hh > r[1]);
  const take = (x, y, ww, hh) => busy.push([x, y, ww, hh]);
  const R = (i) => decorRand(obs, i + (part === 'top' ? 500 : 0));

  if (part === 'bottom') {
    take(-6, 0, w + 12, 28);                         // cornice + machicolations
    let archTopY = 9999;
    if (obs.hasLargeArch && h > 60) {
      const aw = Math.min(w * 0.5, 110), ar = aw / 2;
      const ah = Math.min(120, h * 0.75 - ar, h - 20);
      if (ah > 10) { archTopY = h - ah - ar; take(w / 2 - ar - 9, archTopY - 8, aw + 18, h); }
    }
    if (h > 90 && 28 + 54 < archTopY - 10) {
      take(w / 2 - 20, 24, 40, 64);
      if (w > 80) { take(0, h / 2 - 28, 20, 56); take(w - 20, h / 2 - 28, 20, 56); }
    }
    // shield above the door arch
    if (archTopY < 9999 && archTopY - 34 > 30 && free(w / 2 - 11, archTopY - 34, 22, 26)) {
      L.shields.push([w / 2 - 11, archTopY - 34, 22, 26]); take(w / 2 - 13, archTopY - 36, 26, 30);
    }
    if (h > 60) L.gargoyleY = 30;
    // banners
    const bw = w >= 400 ? 26 : 20;
    const blen = Math.min(w >= 400 ? 120 : 92, h * 0.5);
    if (blen >= 36) {
      const cands = w >= 400 ? [w / 2 - 125, w / 2 + 99, 44, w - 70] : (w > 80 ? [24, w - 24 - bw] : [w / 2 - bw / 2]);
      cands.forEach((bx, i) => {
        if (R(i + 1) < (w >= 400 ? 0.8 : 0.75) && free(bx - 3, 30, bw + 6, blen + 6)) {
          L.banners.push([bx, 30, bw, Math.round(blen)]); take(bx - 3, 30, bw + 6, blen + 6);
        }
      });
    }
    // buttresses on the long towers
    if (w >= 400) {
      [w * 0.12, w * 0.3, w * 0.7, w * 0.88].forEach((bx, i) => {
        if (R(10 + i) < 0.7 && free(bx - 9, 40, 18, h - 40)) { L.buttresses.push([bx, 40, h]); take(bx - 9, 40, 18, h - 40); }
      });
    }
    // shields high on the wall
    for (let i = 0; i < Math.floor(w / 110) + 1; i++) {
      const sx = 14 + R(20 + i) * (w - 46), sy = 36 + R(30 + i) * 30;
      if (R(40 + i) < 0.55 && free(sx - 2, sy - 2, 22, 28)) { L.shields.push([sx, sy, 18, 22]); take(sx - 4, sy - 4, 26, 32); }
    }
    // string course
    if (h > 130 && obs.brickStyle !== 2) L.course = Math.round(h * (0.42 + R(50) * 0.2));
    // arrow slits in columns
    const cols = Math.max(2, Math.floor(w / 46));
    for (let i = 0; i < cols; i++) {
      const sx = Math.round((i + 0.5) * w / cols);
      for (let sy = 48 + Math.floor(R(60 + i) * 20); sy < h - 34; sy += 62) {
        if (R(70 + i * 7 + sy) < 0.6 && free(sx - 5, sy - 4, 11, 26) && Math.abs(sy + 8 - L.course) > 12) { L.slits.push([sx, sy]); take(sx - 6, sy - 6, 13, 30); }
      }
    }
    // pennant poles on the cornice corners
    if (R(80) < 0.8) L.poles.push(-3);
    if (w > 80 && R(81) < 0.8) L.poles.push(w + 3);
    if (w >= 400 && R(82) < 0.6) L.poles.push(Math.round(w * (0.35 + R(83) * 0.3)));
  } else {
    // hanging tower from the top of the screen; its ledge is at h-12
    const lt = h - 12;
    take(-6, lt - 20, w + 12, 32);                   // corbel table + ledge
    if (h > 90) {
      take(w / 2 - 20, h / 2 - 32, 40, 64);
      if (w > 80) { take(0, h / 2 - 28, 20, 56); take(w - 20, h / 2 - 28, 20, 56); }
    }
    if (h > 50) L.gargoyleY = lt - 10;
    const bw = w >= 400 ? 26 : 20;
    const by = Math.max(6, Math.round(lt - 26 - Math.min(110, lt * 0.62)));
    const blen = lt - 26 - by;
    if (blen >= 36) {
      const cands = w >= 400 ? [w / 2 - 125, w / 2 + 99, 44, w - 70] : (w > 80 ? [24, w - 24 - bw] : [w / 2 - bw / 2]);
      cands.forEach((bx, i) => {
        if (R(i + 1) < 0.6 && free(bx - 3, by, bw + 6, blen + 4)) { L.banners.push([bx, by, bw, Math.round(blen)]); take(bx - 3, by, bw + 6, blen + 4); }
      });
    }
    for (let i = 0; i < Math.floor(w / 120) + 1; i++) {
      const sx = 14 + R(20 + i) * (w - 46), sy = lt - 60 - R(30 + i) * 40;
      if (sy > 8 && R(40 + i) < 0.5 && free(sx - 2, sy - 2, 22, 28)) { L.shields.push([sx, sy, 18, 22]); take(sx - 4, sy - 4, 26, 32); }
    }
    if (lt > 140 && obs.brickStyle !== 2) L.course = Math.round(lt * (0.3 + R(50) * 0.2));
    const cols = Math.max(2, Math.floor(w / 46));
    for (let i = 0; i < cols; i++) {
      const sx = Math.round((i + 0.5) * w / cols);
      for (let sy = lt - 52 - Math.floor(R(60 + i) * 20); sy > 10; sy -= 62) {
        if (R(70 + i * 7 + sy) < 0.6 && free(sx - 5, sy - 4, 11, 26) && Math.abs(sy + 8 - L.course) > 12) { L.slits.push([sx, sy]); take(sx - 6, sy - 6, 13, 30); }
      }
    }
  }
  return L;
}

// cached overlay of the static details for one part of a tower; origin is (obs.x - DECOR_PAD, partTop)
function towerDecor(obs, part, h, charred) {
  h = Math.round(h);
  const key = part + '|' + h + '|' + (charred ? 'c' : 's') + '|' + currentLevel;
  obs._decor = obs._decor || {};
  let d = obs._decor[key];
  if (d) return d;
  masonryStyleOf(obs);
  const w = obs.width, pal = charred ? charPalette : stonePalette, th = heraldryTheme();
  const L = towerLayout(obs, part, h);
  const c = document.createElement('canvas');
  c.width = w + DECOR_PAD * 2; c.height = Math.max(1, h);
  const g = c.getContext('2d');
  g.translate(DECOR_PAD, 0);
  if (L.course >= 0) paintStringCourse(g, 0, w, L.course, pal, charred);
  L.buttresses.forEach(b => paintButtress(g, b[0], b[1], b[2], pal, charred));
  L.slits.forEach(s => paintArrowSlit(g, s[0], s[1], 16, pal, charred));
  L.shields.forEach((s, i) => paintShield(g, s[0], s[1], s[2], s[3], Math.floor(decorRand(obs, 90 + i) * 8), decorRand(obs, 95 + i) < 0.3 ? { field: th.alt, charge: th.charge, trim: th.trim } : th, charred));
  // banner brackets (the cloth itself is drawn live)
  L.banners.forEach(b => {
    g.fillStyle = charred ? '#0b0b0b' : '#1d2126';
    g.fillRect(b[0] - 2, b[1] - 2, 3, 6); g.fillRect(b[0] + b[2] + 3, b[1] - 2, 3, 6);
  });
  if (part === 'bottom') {
    paintMachicolations(g, -3, w + 3, 12, 14, pal, charred);
  } else {
    paintCorbelTable(g, 0, w, h - 12 - 16, 16, pal, charred);
  }
  if (L.gargoyleY >= 0) {
    paintGargoyle(g, 1, L.gargoyleY, -1, pal, charred);
    paintGargoyle(g, w - 1, L.gargoyleY, 1, pal, charred);
    if (w >= 400) L.buttresses.forEach(b => paintGargoyle(g, b[0] + (b[0] < w / 2 ? -4 : 4), b[1] + 8, b[0] < w / 2 ? -1 : 1, pal, charred, 0.8));
  }
  d = { canvas: c, L: L };
  obs._decor[key] = d;
  return d;
}

// called from drawCastleWalls() after the stonework, before torches and windows
function drawTowerDecor(obs, part, topY, h, charred) {
  if (h < 24) return;
  const d = towerDecor(obs, part, h, charred);
  if (part === 'bottom') obs._decorBottom = d;
  ctx.drawImage(d.canvas, Math.round(obs.x - DECOR_PAD), Math.round(topY));
  d.L.banners.forEach((b, i) => {
    const spr = bannerSprite(obs, i + (part === 'top' ? 10 : 0), b[2], b[3], charred);
    drawWavingBanner(spr, obs.x + b[0] - 4, topY + b[1] - 4, (obs.brickSeed || 0) + i * 1.7, charred ? 1.2 : 2.2);
  });
}

// pennants on the cornice corners of a standing tower (drawn after the walls)
function drawTowerPennants(obs, charred) {
  const d = obs._decorBottom;
  if (!d || !d.L.poles.length) return;
  const th = heraldryTheme();
  d.L.poles.forEach((px, i) => {
    const x = obs.x + px;
    if (x < -30 || x > width + 30) return;
    drawPennant(x, obs.bottomY, 26, 20, i % 2 && decorRand(obs, 84) < 0.5 ? th.alt : th.field, (obs.brickSeed || 0) + i * 2.3, charred);
  });
}

// ---------- battlements ----------
const BATT_DECOR_TOP = 92;     // overlay extends this far above the wall top (turret + roof)

function battlementDecor(b, charred) {
  const key = (charred ? 'c' : 's') + '|' + currentLevel + '|' + Math.round(b.width) + 'x' + Math.round(b.height);
  if (b._decor && b._decor.key === key) return b._decor;
  masonryStyleOf(b);
  const pal = charred ? charPalette : stonePalette, th = heraldryTheme();
  const bW = Math.round(b.width), bH = Math.round(b.height);
  const c = document.createElement('canvas');
  c.width = bW + 8; c.height = bH + BATT_DECOR_TOP;
  const g = c.getContext('2d');
  const oy = BATT_DECOR_TOP;     // wall top inside the canvas
  g.translate(4, 0);
  const R = (i) => decorRand(b, i);
  // corbelled walkway under the parapet
  paintMachicolations(g, 0, bW, oy + 3, 10, pal, charred);
  // arrow slits in the merlons (same layout as drawBattlements)
  for (let relX = 4; relX <= bW - 28 - 4; relX += 44) paintArrowSlit(g, relX + 14, oy - 16, 11, pal, charred);
  // shields and banners on the face
  const banners = [];
  const faceTop = oy + 16, faceH = bH - 16;
  if (faceH > 18) {
    const n = Math.max(1, Math.floor(bW / 110));
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * bW / n + (R(i) - 0.5) * 30;
      if (R(10 + i) < 0.45 && faceH > 30) banners.push([Math.round(cx - 8), faceTop + 2, 16, Math.min(faceH - 6, 46)]);
      else {
        const sh = Math.min(22, faceH - 6), sw = sh * 0.8;
        paintShield(g, cx - sw / 2, faceTop + (faceH - sh) / 2, sw, sh, Math.floor(R(20 + i) * 8), R(30 + i) < 0.3 ? { field: th.alt, charge: th.charge, trim: th.trim } : th, charred);
      }
    }
  }
  banners.forEach(bn => { g.fillStyle = charred ? '#0b0b0b' : '#1d2126'; g.fillRect(bn[0] - 2, bn[1] - 2, 3, 5); g.fillRect(bn[0] + bn[2] + 3, bn[1] - 2, 3, 5); });
  // a corner turret with a conical roof at the far end (half the battlements)
  let turret = null;
  if (R(40) < 0.55 && bW > 200) {
    const tw = 26, tx = bW - tw - 2, tTop = oy - 30;
    const face = charred ? '#12171d' : shadeHex(pal.main, 6);
    g.fillStyle = face;
    g.fillRect(tx, tTop, tw, 36);
    const cg = g.createLinearGradient(tx, 0, tx + tw, 0);    // rounded shading
    cg.addColorStop(0, 'rgba(255,255,255,0.12)'); cg.addColorStop(0.4, 'rgba(255,255,255,0)'); cg.addColorStop(1, 'rgba(0,0,0,0.45)');
    g.fillStyle = cg; g.fillRect(tx, tTop, tw, 36);
    g.fillStyle = 'rgba(0,0,0,0.3)';
    for (let yy = tTop + 8; yy < oy + 6; yy += 8) g.fillRect(tx, yy, tw, 1);
    paintArrowSlit(g, tx + tw / 2, tTop + 14, 12, pal, charred);
    // roof
    const ry = tTop, rh = 28;
    if (!charred) {
      const roofCol = currentLevel === 4 ? '#5a1424' : (currentLevel >= 5 ? '#6b3a1c' : (currentLevel === 1 ? '#22324f' : (currentLevel === 2 ? '#3a2350' : '#5a1a1a')));
      g.fillStyle = roofCol;
      g.beginPath(); g.moveTo(tx - 4, ry); g.lineTo(tx + tw / 2, ry - rh); g.lineTo(tx + tw + 4, ry); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.3)';
      for (let k = 1; k < 4; k++) { const yy = ry - rh * k / 4; const hw = (tw / 2 + 4) * (1 - k / 4); g.fillRect(tx + tw / 2 - hw, yy, hw * 2, 1); }
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.beginPath(); g.moveTo(tx - 4, ry); g.lineTo(tx + tw / 2, ry - rh); g.lineTo(tx + tw / 2 - 3, ry); g.closePath(); g.fill();
      g.fillStyle = th.rod;   // finial
      g.beginPath(); g.arc(tx + tw / 2, ry - rh - 2, 2.2, 0, 7); g.fill();
      turret = { x: tx + tw / 2, y: ry - rh - 3 };
    } else {
      // burnt roof: charred rafters
      g.strokeStyle = '#090807'; g.lineWidth = 2;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(tx - 2 + k * 9, ry); g.lineTo(tx + tw / 2 + (R(50 + k) - 0.5) * 6, ry - rh * (0.4 + R(60 + k) * 0.4)); g.stroke(); }
      g.fillStyle = 'rgba(255,110,40,0.6)'; g.fillRect(tx + 6, ry - 3, 2, 2); g.fillRect(tx + 17, ry - 6, 2, 2);
      turret = { x: tx + tw / 2, y: ry - rh * 0.5, broken: true };
    }
  }
  b._decor = { key: key, canvas: c, banners: banners, turret: turret };
  return b._decor;
}

// called from drawBattlements() after the stonework
function drawBattlementDecor(b, bY, charred) {
  const d = battlementDecor(b, charred);
  ctx.drawImage(d.canvas, Math.round(b.x - 4), Math.round(bY - BATT_DECOR_TOP));
  d.banners.forEach((bn, i) => {
    const spr = bannerSprite(b, 30 + i, bn[2], bn[3], charred);
    drawWavingBanner(spr, b.x + bn[0] - 4, bY - BATT_DECOR_TOP + bn[1] - 4, (b.brickSeed || 0) + i, charred ? 1 : 1.8);
  });
  if (d.turret && !d.turret.broken) {
    const th = heraldryTheme();
    drawPennant(b.x + d.turret.x, bY - BATT_DECOR_TOP + d.turret.y, 18, 18, th.field, (b.brickSeed || 0) * 0.3, false);
  }
}
