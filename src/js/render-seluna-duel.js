// render-seluna-duel.js — drawing for the possessed queen's fight (seluna-duel.js): her glyph mines,
// lightning sigils, weeping orbs, the beam and the clash of his fire against it, the binding ring and its
// chains, the mirror ward and the sparks it throws back, the gigantic spells (the darkness, the great sigil,
// the glyph storm's columns, the weeping eye and its torrent), her life bar, his fall to the shore and her
// looming over him. Called from drawPoolScene() in render-pool.js. Classic script, shared global scope.

// the Angel's colors in her magic: pale bone-white cores, sick green light, violet edges
const SD_GREEN = '125,255,192', SD_VIOLET = '170,110,255', SD_PALE = '234,255,244';

// a sigil: two rings, a turning star and rune marks round the rim
function sdSigil(x, y, R, rot, a, col, squash) {
  if (a <= 0 || R <= 0) return;
  const sq = squash || 1;
  col = col || SD_GREEN;
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, sq);
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = Math.max(1.2, Math.min(3.5, R * 0.05));
  ctx.strokeStyle = 'rgba(' + col + ',' + 0.8 * a + ')';
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(' + SD_VIOLET + ',' + 0.6 * a + ')';
  ctx.beginPath(); ctx.arc(0, 0, R * 0.78, 0, Math.PI * 2); ctx.stroke();
  // the star
  ctx.strokeStyle = 'rgba(' + SD_PALE + ',' + 0.55 * a + ')';
  ctx.beginPath();
  for (let i = 0; i <= 5; i++) { const an = rot + i * Math.PI * 4 / 5 - Math.PI / 2; const px = Math.cos(an) * R * 0.74, py = Math.sin(an) * R * 0.74; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke();
  // runes on the rim
  ctx.fillStyle = 'rgba(' + col + ',' + 0.9 * a + ')';
  const n = Math.max(6, Math.round(R / 5));
  const m = Math.max(1.5, Math.min(4, R * 0.06));
  for (let i = 0; i < n; i++) {
    const an = -rot * 0.7 + i / n * Math.PI * 2, rx = Math.cos(an) * R * 0.89, ry = Math.sin(an) * R * 0.89;
    if (i % 2) ctx.fillRect(rx - m, ry - m * 0.4, m * 2, m * 0.8); else ctx.fillRect(rx - m * 0.4, ry - m, m * 0.8, m * 2);
  }
  ctx.restore();
}
// forked lightning between two points
function sdBolt(x0, y0, x1, y1, a, seed, wide, col) {
  if (a <= 0) return;
  col = col || SD_GREEN;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const n = 10, len = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / (len || 1), ny = (x1 - x0) / (len || 1);
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass ? 'rgba(' + SD_PALE + ',' + a + ')' : 'rgba(' + col + ',' + 0.55 * a + ')';
    ctx.lineWidth = (pass ? 2 : 7) * (wide || 1);
    ctx.beginPath(); ctx.moveTo(x0, y0);
    for (let i = 1; i <= n; i++) {
      const u = i / n, j = i === n ? 0 : (hash2(Math.floor(seed) + i, Math.floor(pool.clock / 3)) - 0.5) * 34 * (wide || 1);
      ctx.lineTo(x0 + (x1 - x0) * u + nx * j, y0 + (y1 - y0) * u + ny * j);
    }
    ctx.stroke();
  }
  ctx.restore();
}
function sdGlow(x, y, r, col, a) {
  if (!(a > 0) || !(r > 1) || !isFinite(x) || !isFinite(y)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// behind her and the dragon: the darkness of the gigantic spells, the great sigil, the eye, the storm's marks
function drawSeluDuelBack(P) {
  const D = P.duel, W = width, H = height, t = P.clock;
  if (D.dark > 0) { ctx.fillStyle = 'rgba(4,2,10,' + D.dark + ')'; ctx.fillRect(0, 0, W, H); }
  const c = poolSeluChest(P.selu);
  if (D.sig > 0) {
    const R = Math.min(W, H) * 0.32 * D.sig;
    sdGlow(c.x, c.y, R * 1.4, SD_GREEN, 0.18 * D.sig);
    sdSigil(c.x, c.y, R, t * 0.01, D.sig * 0.8);
    sdSigil(c.x, c.y, R * 0.6, -t * 0.02, D.sig * 0.7, SD_VIOLET);
  }
  if (D.eye > 0) {
    // the weeping eye: a vast almond of pale light opening in the sigil, an iris of shifting color, tears
    const R = Math.min(W, H) * 0.5 * (0.6 + 0.4 * D.eye);
    sdSigil(c.x, c.y, R, -t * 0.006, D.eye, SD_PALE);
    const ew = R * 0.75, eh = R * 0.3 * D.eye;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(' + SD_PALE + ',' + 0.35 * D.eye + ')';
    ctx.beginPath(); ctx.moveTo(c.x - ew, c.y); ctx.quadraticCurveTo(c.x, c.y - eh * 2, c.x + ew, c.y); ctx.quadraticCurveTo(c.x, c.y + eh * 2, c.x - ew, c.y); ctx.fill();
    const ir = eh * 0.9;
    if (ir > 2) {
      const g = ctx.createRadialGradient(c.x, c.y, 1, c.x, c.y, ir);
      g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.3, 'hsla(' + (t * 3 % 360) + ',80%,70%,0.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, ir, 0, Math.PI * 2); ctx.fill();
    }
    // tears running down from it
    ctx.fillStyle = 'rgba(200,235,255,' + 0.7 * D.eye + ')';
    for (let k = 0; k < 6; k++) { const tx = c.x + (k - 2.5) * ew * 0.25, d = (t * 2.5 + k * 53) % (H - c.y); ctx.fillRect(tx - 1.5, c.y + eh + d, 3, 10); }
    ctx.restore();
  }
  // the storm's columns: a sigil at the top of the sky and a faint shaft before the lightning falls
  const lakeY = poolLakeY();
  D.cols.forEach(col => {
    if (col.t < col.warn) {
      const k = col.t / col.warn;
      sdSigil(col.x, 26, 16 + 10 * k, t * 0.08, 0.4 + 0.6 * k);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(' + SD_GREEN + ',' + 0.12 * k + ')';
      ctx.fillRect(col.x - col.w / 2, 0, col.w, lakeY);
      ctx.strokeStyle = 'rgba(' + SD_PALE + ',' + 0.35 * k + ')'; ctx.lineWidth = 1; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(col.x - col.w / 2, 0); ctx.lineTo(col.x - col.w / 2, lakeY); ctx.moveTo(col.x + col.w / 2, 0); ctx.lineTo(col.x + col.w / 2, lakeY); ctx.stroke();
      ctx.restore();
      sdSigil(col.x, lakeY - 2, col.w * 0.6, -t * 0.05, 0.6 * k, SD_GREEN, 0.3);
    }
  });
}

// in front: every spell that can touch him
function drawSeluDuelFront(P) {
  const D = P.duel, U = P.selu, t = P.clock, lakeY = poolLakeY();
  // glyph mines: dim while they arm, brightening and spinning faster, then a burst
  D.glyphs.forEach(g => {
    if (g.t < SD_GLYPH_ARM) {
      const k = g.t / SD_GLYPH_ARM, blink = k > 0.7 ? (Math.sin(g.t * 0.9) > 0 ? 1 : 0.5) : 1;
      sdSigil(g.x, g.y, 14 + 6 * k, g.rot * (1 + 3 * k), (0.35 + 0.6 * k) * blink);
      sdGlow(g.x, g.y, 22, SD_GREEN, 0.15 + 0.25 * k);
    } else {
      const k = (g.t - SD_GLYPH_ARM) / SD_GLYPH_BURST, r = SD_GLYPH_R * (0.4 + 0.6 * Math.min(1, k * 1.8));
      sdGlow(g.x, g.y, r * 1.3, SD_PALE, 0.7 * (1 - k));
      sdSigil(g.x, g.y, r, g.rot, 1 - k, SD_PALE);
    }
  });
  // lightning sigils closing on their marks, then the strikes from her hand
  D.marks.forEach(m => {
    const k = m.t / SD_MARK_LOCK;
    sdSigil(m.x, m.y, 40 - 22 * k, t * 0.1, 0.4 + 0.6 * k);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(' + SD_PALE + ',' + 0.7 * k + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(m.x - 8, m.y); ctx.lineTo(m.x + 8, m.y); ctx.moveTo(m.x, m.y - 8); ctx.lineTo(m.x, m.y + 8); ctx.stroke();
    ctx.restore();
  });
  D.strikes.forEach(s => {
    const a = 1 - s.t / 14;
    sdBolt(s.x0, s.y0, s.x1, s.y1, a, s.seed, 1);
    sdGlow(s.x1, s.y1, 36, SD_GREEN, 0.7 * a);
  });
  // weeping orbs: pale bubbles with an eye of color in them, trailing tears
  D.orbs.forEach(o => {
    const a = Math.min(1, o.life / 30);
    sdGlow(o.x, o.y, o.r * 2.6, SD_GREEN, 0.35 * a);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(225,245,255,0.85)';
    ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'hsl(' + ((t * 4 + o.seed * 60) % 360) + ',70%,55%)';
    ctx.beginPath(); ctx.arc(o.x - o.vx, o.y - o.vy, o.r * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0b0b14';
    ctx.beginPath(); ctx.arc(o.x - o.vx * 1.3, o.y - o.vy * 1.3, o.r * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(200,235,255,0.7)';
    ctx.fillRect(o.x - 1, o.y + o.r, 2, 4 + (t + o.seed * 10) % 6);
    ctx.restore();
  });
  // the beam: the aim line as she draws it in, then the beam and the clash where his fire meets it
  const B = D.beam;
  if (B) {
    const h = poolSeluHand(U, POOL_SELU_SC);
    if (B.phase === 'wind') {
      const k = B.t / SD_BEAM_WIND, locked = B.t >= SD_BEAM_WIND - 18;
      sdGlow(h.x, h.y, 14 + 30 * k, SD_GREEN, 0.4 + 0.4 * k);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = locked ? 'rgba(255,255,255,' + (0.5 + Math.sin(t * 0.8) * 0.3) + ')' : 'rgba(' + SD_GREEN + ',' + 0.4 * k + ')';
      ctx.lineWidth = locked ? 2 : 1.2; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 2;
      const L = Math.hypot(width, height);
      ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x + Math.cos(B.ang) * L, h.y + Math.sin(B.ang) * L); ctx.stroke();
      ctx.restore();
    } else {
      const fa = B.phase === 'fade' ? 1 - B.t / 20 : 1;
      const ex = B.ox + Math.cos(B.ang) * B.front, ey = B.oy + Math.sin(B.ang) * B.front;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      const wob = Math.sin(t * 0.6) * 2;
      [[30 + wob, 'rgba(' + SD_GREEN + ',' + 0.18 * fa + ')'], [16, 'rgba(' + SD_VIOLET + ',' + 0.35 * fa + ')'], [8, 'rgba(' + SD_GREEN + ',' + 0.7 * fa + ')'], [3, 'rgba(255,255,255,' + 0.95 * fa + ')']].forEach(([w, c]) => {
        ctx.strokeStyle = c; ctx.lineWidth = w;
        ctx.beginPath(); ctx.moveTo(B.ox, B.oy); ctx.lineTo(ex, ey); ctx.stroke();
      });
      // threads of light spiralling along it
      ctx.strokeStyle = 'rgba(' + SD_PALE + ',' + 0.5 * fa + ')'; ctx.lineWidth = 1.5;
      const nx = -Math.sin(B.ang), ny = Math.cos(B.ang);
      for (let s = 0; s < 2; s++) {
        ctx.beginPath();
        for (let d = 0; d <= B.front; d += 8) {
          const o = Math.sin(d * 0.06 - t * 0.4 + s * Math.PI) * 12;
          const x = B.ox + Math.cos(B.ang) * d + nx * o, y = B.oy + Math.sin(B.ang) * d + ny * o;
          d ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      // the front: where it clashes with his fire it flares orange and gold
      const clash = B.clash > 0 ? B.clash / 14 : 0;
      sdGlow(ex, ey, 30 + 26 * clash, SD_PALE, 0.8 * fa);
      if (clash > 0) { sdGlow(ex, ey, 46 + Math.random() * 10, '255,170,60', 0.7 * clash); sdGlow(ex - 8, ey, 24, '255,240,190', 0.8 * clash); }
      sdGlow(h.x, h.y, 34, SD_GREEN, 0.7 * fa);
    }
  }
  // the binding ring closing on him, then chains of light if it catches him
  const Bd = D.bind;
  if (Bd) {
    const R = sdBindR(Bd), k = Math.min(1, Bd.t / SD_BIND_CLOSE);
    if (Bd.t <= SD_BIND_CLOSE) {
      sdSigil(Bd.x, Bd.y, R, t * 0.06 * (1 + 2 * k), 0.5 + 0.5 * k, Bd.free ? SD_VIOLET : SD_GREEN);
      sdSigil(Bd.x, Bd.y, R * 1.15, -t * 0.03, 0.3 * (1 - k * 0.5), SD_VIOLET);
    } else if (Bd.caught) {
      const a = Math.max(0, 1 - (Bd.t - SD_BIND_CLOSE) / SD_CHAIN);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const an = i / 6 * Math.PI * 2 + 0.3, sx = dragon.x + Math.cos(an) * 90, sy = dragon.y + Math.sin(an) * 90;
        ctx.strokeStyle = 'rgba(' + SD_GREEN + ',' + 0.8 * a + ')'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(dragon.x, dragon.y); ctx.stroke();
        sdSigil(sx, sy, 8, t * 0.1, a);
      }
      ctx.restore();
      sdSigil(dragon.x, dragon.y, 30, t * 0.12, a, SD_PALE);
    } else {
      const a = 1 - (Bd.t - SD_BIND_CLOSE) / 24;
      sdSigil(Bd.x, Bd.y, 18 + (1 - a) * 30, t * 0.1, a * 0.6, SD_VIOLET);
    }
  }
  // the doom's chains holding him for the eye
  if (D.phase === 'doom' && D.chain > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const c = poolSeluChest(U);
    [[0, 0], [width, 0], [0, lakeY], [width, lakeY], [c.x, c.y]].forEach(([sx, sy], i) => {
      ctx.strokeStyle = 'rgba(' + (i === 4 ? SD_PALE : SD_GREEN) + ',0.7)'; ctx.lineWidth = i === 4 ? 4 : 2.5; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -t;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(dragon.x, dragon.y); ctx.stroke();
    });
    ctx.restore();
    sdSigil(dragon.x, dragon.y, 34, t * 0.1, 0.9, SD_PALE);
  }
  // the eye's torrent of tears pouring onto him
  if (D.pulse > 0) {
    const c = poolSeluChest(U), a = D.pulse / 32;
    sdBolt(c.x, c.y, dragon.x, dragon.y, a, D.dt, 2.4, SD_PALE);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(' + SD_GREEN + ',' + 0.3 * a + ')'; ctx.lineWidth = 50 * a;
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(dragon.x, dragon.y); ctx.stroke();
    ctx.restore();
    sdGlow(dragon.x, dragon.y, 80, SD_PALE, 0.8 * a);
  }
  // the mirror ward: a faceted shell of glyph-glass around her
  if (D.wardUp > 0) {
    const c = poolSeluChest(U), R = sdWardR() * (0.6 + 0.4 * D.wardUp), a = D.wardUp * (D.ward > 0 && D.ward < 40 ? (Math.sin(t * 0.7) > 0 ? 1 : 0.4) : 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(c.x, c.y, R * 0.5, c.x, c.y, R);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(' + SD_VIOLET + ',' + 0.35 * a + ')');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(' + SD_PALE + ',' + 0.6 * a + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) { const an = i / 8 * Math.PI * 2 + t * 0.02; const x = c.x + Math.cos(an) * R, y = c.y + Math.sin(an) * R; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    for (let i = 0; i < 8; i += 2) { const an = i / 8 * Math.PI * 2 + t * 0.02; ctx.beginPath(); ctx.moveTo(c.x + Math.cos(an) * R, c.y + Math.sin(an) * R); ctx.lineTo(c.x + Math.cos(an + Math.PI) * R, c.y + Math.sin(an + Math.PI) * R); ctx.stroke(); }
    ctx.restore();
  }
  // sparks of his own fire, turned violet, coming back at him
  D.sparks.forEach(s => {
    sdGlow(s.x, s.y, 12, SD_VIOLET, 0.8);
    ctx.fillStyle = '#ffe9ff'; ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
    ctx.fillStyle = 'rgba(255,160,80,0.8)'; ctx.fillRect(s.x - s.vx * 1.5 - 1.5, s.y - s.vy * 1.5 - 1.5, 3, 3);
  });
  // the storm's lightning falling down the whole sky
  D.cols.forEach(col => {
    if (col.t < col.warn) return;
    const a = 1 - (col.t - col.warn) / 20;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(col.x - col.w / 2, 0, col.x + col.w / 2, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(' + SD_GREEN + ',' + 0.6 * a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(col.x - col.w / 2, 0, col.w, lakeY);
    ctx.restore();
    sdBolt(col.x, 0, col.x + (hash2(col.seed | 0, 3) - 0.5) * 20, lakeY, a, col.seed, 1.6, SD_GREEN);
    sdGlow(col.x, lakeY, 60, SD_PALE, 0.7 * a);
  });
  // reeling after a backlash: broken glyph shards circling her head
  if (D.stun > 0) {
    const c = poolSeluChest(U);
    for (let i = 0; i < 5; i++) { const an = t * 0.12 + i / 5 * Math.PI * 2; sdSigil(c.x + Math.cos(an) * 26, c.y - 10 * sdP() + Math.sin(an) * 8, 5, t * 0.2, 0.8, '255,190,90'); }
  }
  // her body flashes where his fire lands
  if (D.flash > 0) sdGlow(poolSeluChest(U).x, poolSeluChest(U).y, 50, '255,200,120', D.flash / 12);
  if (D.flashW > 0) { ctx.fillStyle = 'rgba(235,255,245,' + D.flashW / 28 + ')'; ctx.fillRect(0, 0, width, height); }
}

// her looming over him on the shore, radiating power
function drawSdLoom(P) {
  const k = P.loomK, U = P.selu, t = P.clock, c = poolSeluChest(U);
  sdGlow(c.x, c.y, 120 * k, SD_GREEN, 0.3 * k);
  for (let i = 0; i < 3; i++) {
    const u = ((t + i * 30) % 90) / 90;
    sdSigil(c.x, c.y, 30 + u * 140, t * 0.02 + i, k * (1 - u) * 0.7, i % 2 ? SD_VIOLET : SD_GREEN);
  }
  // shafts of light out of her
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i++) {
    const an = i / 10 * Math.PI * 2 + t * 0.006, L = 160 + Math.sin(t * 0.05 + i) * 30;
    ctx.strokeStyle = 'rgba(' + (i % 2 ? SD_PALE : SD_GREEN) + ',' + 0.12 * k + ')'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.cos(an) * L * k, c.y + Math.sin(an) * L * k); ctx.stroke();
  }
  ctx.restore();
  // glyphs orbiting her
  for (let i = 0; i < 6; i++) { const an = t * 0.03 + i / 6 * Math.PI * 2; sdSigil(c.x + Math.cos(an) * 60 * k, c.y + Math.sin(an) * 22 * k, 7, -t * 0.1, k); }
}

// Cyndraxx thrown down on the shore
function drawSdLyingDragon(P) {
  const W = P.downed;
  ctx.save();
  ctx.translate(dragon.x, dragon.y);
  drawDragon(0, 0, W.rot);
  if (W.landed) {
    // his eye shut
    ctx.rotate(W.rot);
    const p = 2.6;
    ctx.fillStyle = "#ff793f"; ctx.fillRect(4 * p, -6 * p, 5 * p, 5 * p);
    ctx.fillStyle = "#7a1d12"; ctx.fillRect(4 * p, -3 * p, 5 * p, 1 * p);
  }
  ctx.restore();
}

function drawSdTitle(P) {
  const D = P.duel;
  if (D.title <= 0) return;
  const a = Math.min(1, D.title / 40, (230 - D.title) / 30), W = width, H = height;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
  ctx.fillStyle = '#e8fff4';
  fitFont(SD_TITLE[0], 28, W - 30);
  ctx.shadowColor = 'rgba(' + SD_GREEN + ',0.8)'; ctx.shadowBlur = 14;
  ctx.fillText(SD_TITLE[0], W / 2, H * 0.4);
  ctx.shadowBlur = 0;
  fitFont(SD_TITLE[1], 15, W - 30); ctx.fillStyle = '#cfe8dc';
  ctx.fillText(SD_TITLE[1], W / 2, H * 0.4 + 28);
  ctx.restore();
}

// her life bar, where the spawn's was; untouchable once the gigantic spells begin
function drawSdHpBar(P) {
  const D = P.duel;
  const bw = Math.min(width - 24, 320), bx = 12, by = poolBarY(), bh = 10;
  ctx.save();
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#e4fff0';
  ctx.shadowColor = 'rgba(' + SD_GREEN + ',0.8)'; ctx.shadowBlur = 6;
  ctx.fillText('QUEEN SELUNA, POSSESSED', bx, by - 4);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(10,6,18,0.8)'; ctx.fillRect(bx - 2, by + 2, bw + 4, bh + 4);
  const k = D.hp / SD_HP;
  const gr = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  gr.addColorStop(0, '#7a4cff'); gr.addColorStop(0.5, '#b07cff'); gr.addColorStop(1, 'hsl(' + ((P.clock * 3) % 360) + ',70%,72%)');
  ctx.fillStyle = gr; ctx.fillRect(bx, by + 4, bw * k, bh);
  if (D.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(bx, by + 4, bw * k, bh); }
  SD_CHECKPOINTS.forEach(c => { const got = poolCheckpoint && poolCheckpoint.duel && poolCheckpoint.hp <= c; ctx.fillStyle = got ? '#f1c40f' : 'rgba(241,196,15,0.45)'; ctx.beginPath(); ctx.moveTo(bx + bw * c / SD_HP, by + 2); ctx.lineTo(bx + bw * c / SD_HP - 4, by - 4); ctx.lineTo(bx + bw * c / SD_HP + 4, by - 4); ctx.closePath(); ctx.fill(); });
  if (D.phase === 'doom') {
    // a shimmering seal over what is left: nothing gets through
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(' + SD_PALE + ',' + (0.35 + Math.sin(P.clock * 0.2) * 0.2) + ')';
    ctx.fillRect(bx, by + 4, bw * k, bh);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#e4fff0'; ctx.textAlign = 'right';
    ctx.fillText('UNTOUCHABLE', bx + bw, by + bh + 26);
    ctx.textAlign = 'left';
  } else if (P.cpFlash > 0) {
    ctx.globalAlpha = Math.min(1, P.cpFlash / 30) * (0.7 + Math.sin(P.clock * 0.25) * 0.3);
    ctx.fillStyle = '#f1c40f'; ctx.textAlign = 'right';
    ctx.fillText('CHECKPOINT', bx + bw, by + bh + 26);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  ctx.strokeStyle = '#b8e8d0'; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by + 4, bw, bh);
  ctx.restore();
}
