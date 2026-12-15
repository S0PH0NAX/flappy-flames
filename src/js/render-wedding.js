// render-wedding.js — art for wedding.js: Gren and Gemma (and their painted dialogue portraits, with the
// entranced guest's), the flower arch, the cord binding their hands and the ribbon flying away, the sunset and
// night falling over the village (a tint over the whole prologue scene, stars and a moon, warm lantern light),
// the fireworks, the guests walking in a trance, and the slavers' drawbridge and weeping gate.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

SPEAKERS.GREN = { name: 'GREN THE GROOM', border: '#3f8a4a', frame: '#e8c55a', label: '#2a6a34', portrait: () => wedPortrait('GREN') };
SPEAKERS.GEMMA = { name: 'GEMMA THE BRIDE', border: '#d98aa8', frame: '#fff0f6', label: '#a8456a', portrait: () => wedPortrait('GEMMA') };
SPEAKERS.GUEST = { name: 'A WEDDING GUEST', border: '#7f9ab8', frame: '#cfe4ff', label: '#3d5a7a', portrait: () => wedPortrait('GUEST') };

// Gren and Gemma's portraits, cropped from the storybook picture (fallback while they load: the painted ones)
const grenPortraitImg = new Image(); grenPortraitImg.src = 'assets/images/gren.jpg';
const gemmaPortraitImg = new Image(); gemmaPortraitImg.src = 'assets/images/gemma.jpg';

// ---- painted 64 px portraits, made once ----
const wedPortraits = {};
function wedPortrait(who) {
  const img = who === 'GREN' ? grenPortraitImg : (who === 'GEMMA' ? gemmaPortraitImg : null);
  if (img && img.complete && img.naturalWidth) return img;
  if (wedPortraits[who]) return wedPortraits[who];
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const flowers = (y, x0, x1) => {
    const cols = ['#ff7fae', '#ffffff', '#ffd23f', '#c77dff', '#ff9ecf'];
    for (let x = x0, i = 0; x <= x1; x += 4, i++) { R(x, y + (i % 2), 4, 4, cols[i % cols.length]); R(x + 1, y + 1 + (i % 2), 2, 2, '#fff6a8'); if (i % 2) R(x + 2, y + 4, 3, 2, '#3f8a3a'); }
  };
  if (who === 'GEMMA') {
    R(0, 0, 64, 64, '#4a2232'); R(0, 40, 64, 24, '#5a2a3c');
    R(8, 12, 48, 52, 'rgba(255,255,255,0.45)');               // the veil
    R(14, 12, 36, 40, '#a8542a');                             // her hair
    R(20, 18, 24, 28, '#f0c8a8');                             // face
    R(20, 16, 24, 6, '#a8542a'); R(15, 20, 6, 24, '#a8542a'); R(43, 20, 6, 24, '#a8542a'); R(17, 40, 5, 10, '#8a4220');
    R(25, 27, 6, 2, '#6a3418'); R(35, 27, 6, 2, '#6a3418');   // brows
    R(26, 30, 4, 3, '#2e5a34'); R(36, 30, 4, 3, '#2e5a34'); R(26, 30, 1, 1, '#ffffff'); R(36, 30, 1, 1, '#ffffff');
    R(32, 33, 2, 5, '#e0ac8c');
    R(23, 36, 4, 3, '#f09a9a'); R(39, 36, 4, 3, '#f09a9a');   // blushing
    R(29, 41, 8, 2, '#c04a62'); R(30, 43, 6, 1, '#e88a9a');   // a smile
    flowers(11, 16, 44);                                      // her flower crown
    R(14, 50, 36, 14, '#f6f1e4'); R(26, 46, 12, 5, '#f0c8a8'); // the bridal gown
    for (let x = 16; x < 48; x += 4) R(x, 52, 2, 2, '#e0d6c4');
    R(30, 50, 4, 4, '#ff7fae');
  } else if (who === 'GREN') {
    R(0, 0, 64, 64, '#22361e'); R(0, 40, 64, 24, '#2c4426');
    R(20, 18, 24, 28, '#e2b48c');
    R(18, 11, 28, 9, '#5a3417'); R(18, 18, 4, 12, '#5a3417'); R(42, 18, 4, 9, '#5a3417'); R(24, 9, 18, 4, '#6a4020');
    R(25, 26, 6, 2, '#4a2a10'); R(35, 26, 6, 2, '#4a2a10');
    R(26, 29, 4, 3, '#3a2a1a'); R(36, 29, 4, 3, '#3a2a1a'); R(26, 29, 1, 1, '#ffffff'); R(36, 29, 1, 1, '#ffffff');
    R(31, 32, 3, 6, '#c8946c');
    R(27, 40, 11, 2, '#8a4a3a'); R(26, 39, 2, 1, '#8a4a3a'); R(37, 39, 2, 1, '#8a4a3a');   // a wide grin
    R(22, 36, 3, 2, '#d89a7a'); R(40, 36, 3, 2, '#d89a7a');
    R(19, 12, 4, 4, '#ffd23f'); R(20, 13, 2, 2, '#fff6a8'); R(23, 13, 3, 2, '#3f8a3a');      // a sprig in his hair
    R(12, 48, 40, 16, '#2f6b3a'); R(26, 46, 12, 5, '#e8dcc0'); R(12, 48, 6, 16, '#245430');
    R(40, 52, 5, 5, '#ff7fae'); R(41, 53, 3, 3, '#ffd1e8'); R(44, 56, 3, 2, '#3f8a3a');   // a flower at his breast
  } else {
    // a guest in a trance: pale, blank glowing eyes, tears running
    R(0, 0, 64, 64, '#121a26'); R(0, 40, 64, 24, '#18202e');
    R(14, 10, 36, 16, '#3a3a4a'); R(14, 18, 6, 28, '#3a3a4a'); R(44, 18, 6, 28, '#3a3a4a');   // a hood
    R(20, 18, 24, 28, '#c8c0b8');
    R(24, 27, 7, 2, '#8a8078'); R(34, 27, 7, 2, '#8a8078');
    R(25, 29, 6, 4, '#eaf6ff'); R(34, 29, 6, 4, '#eaf6ff');
    R(27, 33, 2, 12, '#9fd0ff'); R(36, 33, 2, 14, '#9fd0ff');  // tears
    R(31, 33, 2, 5, '#aaa098');
    R(29, 41, 6, 3, '#4a3a3a');                                // mouth slack
    R(12, 48, 40, 16, '#4a4a5a'); R(26, 46, 12, 4, '#c8c0b8');
  }
  wedPortraits[who] = c;
  return c;
}

// a villager drawn like drawProPerson(), with the bride's veil and flower crown or the groom's flower
function wedDrawPerson(p, x, footY, legMove, arm) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(p.scale || 1, p.scale || 1);
  ctx.translate(-11, -26);
  if (p.dir < 0) { ctx.translate(22, 0); ctx.scale(-1, 1); }
  if (p.bride) {                                         // the veil, behind her
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.moveTo(8, -5); ctx.lineTo(4, -3); ctx.lineTo(1, 22); ctx.lineTo(9, 22); ctx.closePath(); ctx.fill();
  }
  drawVillagerSprite(p, legMove, arm);
  const cols = ['#ff7fae', '#ffffff', '#ffd23f', '#c77dff'];
  if (p.bride) {
    for (let i = 0; i < 5; i++) { ctx.fillStyle = cols[i % 4]; ctx.fillRect(6 + i * 2.4, -6 + (i % 2), 2, 2); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(9, 9, 4, 1);      // a lace collar
  }
  if (p.groom) {
    ctx.fillStyle = '#ff7fae'; ctx.fillRect(13, 8, 3, 3);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(7, -6, 2, 2);
  }
  ctx.restore();
}

// ---------- the world: arch, couple, cord, ribbon, guests, then dusk or night, then the fireworks ----------
function drawWedWorld() {
  const W = pro && pro.wed;
  if (!W) return;
  const e = W.e, t = W.clock;
  const s = wedStep() || {};
  const onSquare = !W.follow;
  if (onSquare) {
    const poleX = e.x + WED_POLE_DX, gy = proGroundY(poleX);
    if (W.evening) drawWedArch(poleX, gy);
    // the couple
    const dancing = s.act === 'dance';
    [W.gren, W.gemma].forEach((c, i) => {
      const x = e.x + c.dx;
      let bob = 0, leg = 0;
      if (W.walking) leg = Math.sin(t * 0.3 + i) * 2;
      if (dancing) { bob = Math.abs(Math.sin(t * 0.18 + i * 0.6)) * 4; leg = Math.sin(t * 0.36 + i) * 2; }
      c.p.wave = dancing && W.released;                 // arms up as the ribbon flies
      if (dancing && !W.released && W.t > 150) c.p.wave = true;
      wedDrawPerson(c.p, x, proGroundY(x) - bob, leg, 0);
      c.p.wave = false;
    });
    if (W.evening && !W.released && W.cordK > 0) drawWedCord(W, t);
  }
  if (W.ribbon) drawWedRibbon(W.ribbon);
  // the guests walking away in a trance
  W.walkers.forEach(w => {
    const wall = pro.wall;
    const onBridge = wall && w.x > wall.x - 82 && w.x < wall.x + 48;
    const fy = onBridge ? height - groundHeight - WED_ROAD_H - 3 : proGroundY(w.x);
    ctx.save();
    ctx.globalAlpha = w.alpha;
    const leg = w.stopT > 0 ? 0 : Math.sin(t * 0.14 + w.phase) * 1.6;
    drawProPerson(w.p, w.x, fy, leg, 0);
    ctx.restore();
  });
  drawWedSky(W);
}

// a hoop of flowers over the couple at the maypole
function drawWedArch(cx, gy) {
  const R = 36, H = 66;
  ctx.save();
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx - R, gy); ctx.lineTo(cx - R, gy - H + R); ctx.arc(cx, gy - H + R, R, Math.PI, 0); ctx.lineTo(cx + R, gy); ctx.stroke();
  const cols = ['#ff7fae', '#ffffff', '#ffd23f', '#c77dff', '#ff9ecf', '#ff6b3d'];
  for (let i = 0; i <= 30; i++) {
    const u = i / 30;
    let x, y;
    if (u < 0.3) { x = cx - R; y = gy - (u / 0.3) * (H - R); }
    else if (u > 0.7) { x = cx + R; y = gy - ((1 - u) / 0.3) * (H - R); }
    else { const a = Math.PI + ((u - 0.3) / 0.4) * Math.PI; x = cx + Math.cos(a) * R; y = gy - H + R + Math.sin(a) * R; }
    ctx.fillStyle = i % 2 ? '#3f8a3a' : cols[i % cols.length];
    ctx.beginPath(); ctx.arc(x, y, i % 2 ? 2.4 : 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// the ribbon wound round their joined hands, its long ends trailing
function drawWedCord(W, t) {
  const h = wedHands();
  const k = W.cordK;
  const cols = ['#e74c3c', '#f1c40f', '#3498db', '#9b59b6', '#2ecc71', '#ff7fbf'];
  ctx.save();
  const loops = Math.floor(k * 6);
  for (let i = 0; i < loops; i++) {
    ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(h.x, h.y - 1 + (i - 2.5) * 1.3, 5, 2, 0.2, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.lineWidth = 1.8;
  [-1, 1].forEach((side, j) => {
    ctx.strokeStyle = cols[(j * 3) % cols.length];
    ctx.beginPath();
    ctx.moveTo(h.x + side * 3, h.y);
    const len = 8 + 22 * k;
    for (let s = 1; s <= 8; s++) {
      const u = s / 8;
      ctx.lineTo(h.x + side * (3 + u * 6) + Math.sin(t * 0.12 + u * 5 + j) * 3 * u, h.y + u * len);
    }
    ctx.stroke();
  });
  ctx.restore();
}

// the released ribbon, a long bright streamer flying up into the sky
function drawWedRibbon(r) {
  const a = Math.min(1, (420 - r.t) / 80);
  const cols = ['#ff7fbf', '#f1c40f', '#ffffff'];
  ctx.save();
  ctx.globalAlpha = a;
  ctx.lineCap = 'round';
  cols.forEach((col, j) => {
    ctx.strokeStyle = col; ctx.lineWidth = 2.2 - j * 0.5;
    ctx.beginPath();
    for (let s = 0; s <= 16; s++) {
      const u = s / 16;
      const x = r.x - u * 26 + Math.sin(r.t * 0.08 + u * 7 + j) * (6 + u * 10);
      const y = r.y + u * 86 + Math.cos(r.t * 0.06 + u * 4) * 4 + j * 2;
      if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
  ctx.restore();
}

// sunset and night over the whole scene, then stars, a moon, lantern light, the castle's weeping gate and the fireworks
function drawWedSky(W) {
  const k = W.sky;
  if (k <= 0) { fwDraw(); return; }
  const a = Math.min(1, k), n = Math.max(0, k - 1);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, '#5a4a9a'); g.addColorStop(0.45, '#e08a78'); g.addColorStop(1, '#ffb47a');
  const lift = W.follow ? 0.6 : 1;   // following the guests: a lighter, moonlit night so they and the castle show
  ctx.globalAlpha = a * 0.9 * (W.follow ? 0.7 : 1);
  ctx.fillStyle = g; ctx.fillRect(-20, -20, width + 40, height + 40);
  if (n > 0) {
    ctx.globalAlpha = n * 0.88 * lift;
    ctx.fillStyle = '#1e2858'; ctx.fillRect(-20, -20, width + 40, height + 40);
  }
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (n > 0.1) {
    // stars and the moon
    for (let i = 0; i < 70; i++) {
      const x = hash2(i, 61) * width, y = hash2(i, 62) * height * 0.42;
      const tw = 0.5 + 0.5 * Math.sin(W.clock * 0.05 + i);
      ctx.fillStyle = 'rgba(255,255,240,' + (n * (0.35 + tw * 0.45)) + ')';
      ctx.fillRect(x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2);
    }
    const mx = width * 0.16, my = height * 0.13;
    const mg = ctx.createRadialGradient(mx, my, 6, mx, my, 70);
    mg.addColorStop(0, 'rgba(220,230,255,' + 0.35 * n + ')'); mg.addColorStop(1, 'rgba(220,230,255,0)');
    ctx.fillStyle = mg; ctx.fillRect(mx - 70, my - 70, 140, 140);
    ctx.fillStyle = 'rgba(235,240,255,' + 0.9 * n + ')';
    ctx.beginPath(); ctx.arc(mx, my, 14, 0, Math.PI * 2); ctx.fill();
  }
  // warm light from the festival hall and lanterns on the square
  const e = W.e;
  if (!W.follow && e.x < width + 40) {
    const hb = proGroundY(e.x + FEST_HALL_W / 2), wy = hb - FEST_WALL_H;
    const glow = (x, y, r, al) => {
      const gg = ctx.createRadialGradient(x, y, 1, x, y, r);
      gg.addColorStop(0, 'rgba(255,190,100,' + al + ')'); gg.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    glow(e.x + FEST_HALL_W * 0.62 + 20, hb - 18, 46, 0.45 * a);
    glow(e.x + FEST_HALL_W * 0.12 + 8, wy + 15, 26, 0.4 * a);
    glow(e.x + FEST_HALL_W * 0.34 + 8, wy + 15, 26, 0.4 * a);
    const sq = e.x + FEST_HALL_W + FEST_GAP;
    for (let i = 0; i < 6; i++) {
      const lx = sq + 10 + i * 44, ly = proGroundY(lx) - 70 + Math.sin(i * 1.3) * 6;
      glow(lx, ly, 22, 0.5 * a);
      ctx.fillStyle = 'rgba(255,220,150,' + 0.9 * a + ')'; ctx.fillRect(lx - 2, ly - 2, 4, 5);
    }
  }
  // the castle's gate, glowing pale, and a faint weeping light drifting out of it
  if (pro.wall && W.follow) {
    const gx = pro.wall.x + 26, gy = height - groundHeight - WED_ROAD_H - 26;
    const p = 0.6 + Math.sin(W.clock * 0.05) * 0.25;
    const gg = ctx.createRadialGradient(gx, gy, 2, gx, gy, 150);
    gg.addColorStop(0, 'rgba(170,210,255,' + 0.5 * p + ')'); gg.addColorStop(1, 'rgba(120,170,255,0)');
    ctx.fillStyle = gg; ctx.fillRect(gx - 150, gy - 150, 300, 300);
    // moonlight on the wall's face
    const wl = ctx.createLinearGradient(pro.wall.x, 0, pro.wall.x + 160, 0);
    wl.addColorStop(0, 'rgba(150,175,220,0.16)'); wl.addColorStop(1, 'rgba(150,175,220,0)');
    { const wt = height - groundHeight - proWallHeight(); ctx.fillStyle = wl; ctx.fillRect(pro.wall.x, wt, 160, height - wt); }
    // a pale glow round each entranced guest
    W.walkers.forEach(w => {
      const fy = proGroundY(w.x) - 12;
      const hg = ctx.createRadialGradient(w.x, fy, 1, w.x, fy, 22);
      hg.addColorStop(0, 'rgba(180,210,255,' + 0.28 * w.alpha + ')'); hg.addColorStop(1, 'rgba(180,210,255,0)');
      ctx.fillStyle = hg; ctx.fillRect(w.x - 22, fy - 22, 44, 44);
    });
  }
  ctx.restore();
  fwDraw();
}


// the moat, the lowered drawbridge and the open gate at the slavers' castle (from drawProCastle)
function drawWedCastleFront(x, gY, wallTop) {
  gY -= WED_ROAD_H;   // the raised road
  ctx.save();
  // the moat
  const mg = ctx.createLinearGradient(0, gY - 2, 0, gY + 20);
  mg.addColorStop(0, '#2a3e4a'); mg.addColorStop(1, '#0e171e');
  ctx.fillStyle = mg; ctx.fillRect(x - 84, gY - 2, 84, 22);
  ctx.fillStyle = 'rgba(160,200,230,0.25)';
  for (let i = 0; i < 5; i++) ctx.fillRect(x - 80 + i * 16 + Math.sin(Date.now() / 600 + i) * 3, gY + 6 + (i % 2) * 5, 8, 1);
  ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x - 88, gY - 2, 6, 22);
  // the drawbridge
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 84, gY - 4, 86, 5);
  ctx.fillStyle = '#4a2f18';
  for (let px = x - 84; px < x; px += 7) ctx.fillRect(px, gY - 4, 1, 5);
  ctx.fillStyle = '#8a6438'; ctx.fillRect(x - 84, gY - 4, 86, 1);
  // its chains up to the wall
  ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 1.6;
  ctx.setLineDash([3, 2]);
  ctx.beginPath(); ctx.moveTo(x - 82, gY - 4); ctx.lineTo(x + 2, gY - 70); ctx.stroke();
  ctx.setLineDash([]);
  // the open gate in the wall's end
  ctx.fillStyle = '#05070c';
  ctx.beginPath(); ctx.moveTo(x + 4, gY); ctx.lineTo(x + 4, gY - 40); ctx.arc(x + 26, gY - 40, 22, Math.PI, 0); ctx.lineTo(x + 48, gY); ctx.fill();
  const p = 0.5 + Math.sin(Date.now() / 700) * 0.2;
  ctx.fillStyle = 'rgba(150,190,240,' + 0.3 * p + ')';
  ctx.beginPath(); ctx.moveTo(x + 8, gY); ctx.lineTo(x + 8, gY - 40); ctx.arc(x + 26, gY - 40, 18, Math.PI, 0); ctx.lineTo(x + 44, gY); ctx.fill();
  ctx.restore();
}

// over everything: the dialogue box, the black cut to the evening, and the fireworks clock
function drawWedOverlay() {
  const W = pro && pro.wed;
  if (!W) return;
  const s = wedStep();
  if (W.black > 0) {
    ctx.fillStyle = 'rgba(0,0,0,' + W.black + ')';
    ctx.fillRect(-20, -20, width + 40, height + 40);
    if (W.black > 0.6) {
      ctx.save();
      ctx.globalAlpha = (W.black - 0.6) / 0.4;
      ctx.textAlign = 'center';
      ctx.font = 'bold 26px "Proxima Nova", sans-serif';
      ctx.fillStyle = '#ffd9a8';
      ctx.fillText('THAT EVENING', width / 2, height * 0.42);
      ctx.font = 'bold 13px "Proxima Nova", sans-serif';
      ctx.fillStyle = '#f3e6d0';
      ctx.fillText('THE WEDDING OF GREN AND GEMMA', width / 2, height * 0.42 + 26);
      ctx.restore();
    }
  }
  if (s && s.act === 'story') { drawStoryPicture(weddingImg, WED_STORY_CAPTION, W.t, s.dur); return; }
  if (s && s.say) drawCathDialogue(s, W);
  fwDrawCharge();          // the ember while FIREWORK is held (fireworks.js)
  if (s && s.act === 'fireworks' && W.fw.t < WED_FW_FRAMES) {
    const left = Math.ceil((WED_FW_FRAMES - W.fw.t) / 60);
    const ty = Math.max(138, hudBubbleBottom ? hudBubbleBottom + 22 : 0);   // below the score, and below Sarai's speech bubble
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px "Proxima Nova", sans-serif';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.strokeText('FIREWORKS  ' + left, width / 2, ty);
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('FIREWORKS  ' + left, width / 2, ty);
    ctx.restore();
  }
}
