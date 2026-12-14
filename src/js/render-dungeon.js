// render-dungeon.js — drawing for the dungeon escape (dungeon.js): the cached stone wall, pillars and barred
// windows at their own parallax, torches, the cell with its bars and door, the guards' table, the floor columns
// and wooden ledges, the guards and their cones of sight, Sarai (side view), the cover she hides
// behind (drawn in front of her), the exit stair, her thoughts, the CAUGHT screen and the title card.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const DUN_P = 3;                 // pixel size of the sprites
const DUN_SKIN = '#e2a77e', DUN_HAIR = '#b8431f', DUN_HAIR_D = '#8a2e16', DUN_GREEN = '#2f7a4f', DUN_GREEN_D = '#1f5536', DUN_GOLD = '#e8b33a';

// ---- the back wall, cached once per size: dark stone blocks, moss, cracks ----
let dunWallCache = null;
function dunWall() {
  const H = height;
  if (dunWallCache && dunWallCache.H === H) return dunWallCache;
  const BW = 480, c = document.createElement('canvas'); c.width = BW; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#1b1a24'; g.fillRect(0, 0, BW, H);
  const bh = 26;
  for (let r = 0; r * bh < H; r++) {
    const off = (r % 2) * 30;
    for (let x = -off; x < BW; x += 60) {
      const v = hash2(Math.floor(x / 60) + 40, r);
      g.fillStyle = 'rgb(' + Math.round(38 + v * 16) + ',' + Math.round(36 + v * 14) + ',' + Math.round(48 + v * 14) + ')';
      g.fillRect(x + 1, r * bh + 1, 58, bh - 2);
      g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x + 1, r * bh + 1, 58, 2);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 1, r * bh + bh - 4, 58, 3);
      if (hash2(r, Math.floor(x / 60) + 7) < 0.12) { g.fillStyle = 'rgba(60,90,50,0.35)'; g.fillRect(x + 4, r * bh + bh - 6, 20 + v * 20, 4); }
    }
  }
  g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 1.2;
  for (let i = 0; i < 8; i++) {
    let x = hash2(i, 81) * BW, y = hash2(i, 82) * H; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (hash2(i * 9 + k, 83) - 0.5) * 18; y += 6 + hash2(i * 9 + k, 84) * 8; g.lineTo(x, y); }
    g.stroke();
  }
  dunWallCache = { H: H, img: c, BW: BW };
  return dunWallCache;
}

// ---- the scene ----
function drawDungeonScene() {
  if (dungeon.bq) { drawBanquetScene(); return; }     // the banquet hall (render-banquet.js)
  if (dungeon.rc) { drawRescueScene(); return; }      // Clement's cathedral (render-rescue.js)     // the banquet hall (render-banquet.js)
  const D = dungeon, H = height, fY = dunFloorY(), cam = Math.round(D.cam), t = D.clock, Z = dunZoom();
  const W = width / Z;            // the visible width of the world
  const s = D.s;
  const step = dunStep() || {};
  ctx.save();
  if (D.caught && D.caught.t < 14) ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  // back wall at 0.6, pillars and windows at 0.8
  const Wl = dunWall();
  const wo = (cam * 0.6) % Wl.BW;
  for (let x = -wo; x < width; x += Wl.BW) ctx.drawImage(Wl.img, Math.floor(x), 0);
  dunDrawPillars(cam, fY, t);
  ctx.fillStyle = 'rgba(4,3,10,0.38)'; ctx.fillRect(0, 0, width, H);
  ctx.save(); ctx.translate(0, fY); ctx.scale(Z, Z); ctx.translate(-cam, -fY);
  dunDrawTorches(cam, fY, t);
  dunDrawExit(fY, t);
  dunDrawCellBack(D, fY);
  dunDrawTerrain(cam, fY);
  dunDrawLedges(fY);
  dunDrawTable(D, fY, t);
  // the guards and their light
  dunDrawBeams(D, cam, fY, t);
  D.guards.forEach(g => { if (g.x - cam > -120 && g.x - cam < W + 120) dunDrawGuard(g, t); });
  dunDrawDrunk(D, fY, t);
  // Sarai, then what she hides behind, then a faint outline of her when hidden
  const pose = dunSaraiPose(s);
  if (!(D.out > 0.9)) {
    ctx.save();
    if (D.grace > 0 && Math.floor(t / 5) % 2) ctx.globalAlpha = 0.45;   // flickering while no one can see her yet
    drawDunSarai(s.x, s.y, s.face, pose, s.anim, s.dagger, s.killT, D.reach);
    ctx.restore();
  }
  dunDrawCellBars(D, fY);
  D.cover.forEach(c => { if (c.x - cam > -90 && c.x - cam < W + 90) dunDrawCover(c); });
  if (s.hidden && !D.caught) {
    ctx.save(); ctx.globalAlpha = 0.28 + Math.sin(t * 0.1) * 0.06;
    drawDunSarai(s.x, s.y, s.face, 'hide', 0, true, 0, 0, true);
    ctx.restore();
  }
  // blood and sparks
  particles.forEach(p => { ctx.globalAlpha = Math.min(1, p.life / 20); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); });
  ctx.globalAlpha = 1;
  // score pops
  ctx.textAlign = 'center'; ctx.font = 'bold 14px "Proxima Nova", sans-serif';
  D.pops.forEach(p => { ctx.globalAlpha = Math.min(1, p.life / 30); ctx.fillStyle = '#f1c40f'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(p.text, p.x, p.y); ctx.fillText(p.text, p.x, p.y); });
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
  // a guard who has seen her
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
  // vignette
  const vg = ctx.createRadialGradient(W2 / 2, H * 0.55, Math.min(W2, H) * 0.3, W2 / 2, H * 0.55, Math.max(W2, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W2, H);
  if (D.slash > 0 && D.slash < 1) { ctx.fillStyle = 'rgba(120,0,10,' + 0.35 * Math.sin(D.slash * Math.PI) + ')'; ctx.fillRect(0, 0, W2, H); }

  if (D.title > 0) {
    const a = Math.min(1, D.title / 40, (230 - D.title) / 30);
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center';
    ctx.fillStyle = '#efe2c8';
    fitFont(DUN_TITLE[0], 28, W2 - 30);
    ctx.shadowColor = 'rgba(255,170,80,0.7)'; ctx.shadowBlur = 14;
    ctx.fillText(DUN_TITLE[0], W2 / 2, H * 0.32);
    ctx.shadowBlur = 0;
    fitFont(DUN_TITLE[1], 15, W2 - 30); ctx.fillStyle = '#cdbfa6';
    ctx.fillText(DUN_TITLE[1], W2 / 2, H * 0.32 + 28);
    ctx.restore();
  }
  if (D.thought && state === 'PLAYING') dunDrawThought(D.thought.text, Math.min(1, D.thought.t / 20, (D.thought.dur - D.thought.t) / 20));
  if (state === 'DUNGEON' && step.say) drawCathDialogue(step, D);
  if (D.caught && D.caught.t > 20) dunDrawCaught(D);
  if (D.out > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.out + ')'; ctx.fillRect(0, 0, W2, H); }
  if (D.fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + D.fade / 50 + ')'; ctx.fillRect(0, 0, W2, H); }
}

function dunSaraiPose(s) {
  if (s.inCell) return dungeon.reach > 0.05 ? 'reach' : (dungeon.slash > 0 && dungeon.slash < 1 ? 'kill' : 'stand');
  if (s.mode === 'kill') return 'kill';
  if (!s.ground) return 'jump';
  if (s.mode === 'hide' || s.mode === 'exposed') return 'hide';
  if (s.mode === 'seek') return 'run';
  if (s.mode === 'walk') return 'walk';
  return 'stand';
}

// pillars with arches and barred windows letting in a little moonlight
function dunDrawPillars(cam, fY, t) {
  const k = 0.8, gap = 430, W = width;   // (drawn before the zoom)
  const first = Math.floor((cam * k - 200) / gap);
  for (let i = first; i < first + W / gap + 3; i++) {
    const x = i * gap - cam * k;
    // a barred window high in the wall with a shaft of moonlight
    if (hash2(i, 91) < 0.55) {
      const wx = x + gap / 2, wy = fY * 0.22;
      ctx.fillStyle = '#0c0f1c'; ctx.fillRect(wx - 16, wy - 22, 32, 36);
      ctx.fillStyle = 'rgba(150,170,220,0.6)'; ctx.fillRect(wx - 14, wy - 20, 28, 32);
      ctx.fillStyle = '#16151d'; for (let b = 0; b < 4; b++) ctx.fillRect(wx - 12 + b * 8, wy - 20, 3, 32);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gr = ctx.createLinearGradient(0, wy, 0, fY);
      gr.addColorStop(0, 'rgba(120,140,200,0.16)'); gr.addColorStop(1, 'rgba(120,140,200,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(wx - 14, wy); ctx.lineTo(wx + 14, wy); ctx.lineTo(wx + 90, fY); ctx.lineTo(wx + 30, fY); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // the pillar and the arch springing from it
    ctx.fillStyle = '#15141c'; ctx.fillRect(x - 22, 0, 44, fY);
    ctx.fillStyle = '#24222e'; ctx.fillRect(x - 22, 0, 8, fY);
    ctx.strokeStyle = '#15141c'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(x + gap / 2, fY * 0.3, gap / 2 - 10, Math.PI, 0); ctx.stroke();
    // a chain hanging from the arch
    if (hash2(i, 92) < 0.5) {
      ctx.strokeStyle = '#3a3846'; ctx.lineWidth = 2;
      const cx = x + gap * (0.3 + hash2(i, 93) * 0.4), sw = Math.sin(t * 0.02 + i) * 3;
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.quadraticCurveTo(cx + sw, fY * 0.2, cx + sw * 1.5, fY * 0.32 + hash2(i, 94) * 60); ctx.stroke();
    }
  }
}

// torches on the back wall (world positions) with flickering glows
function dunDrawTorches(cam, fY, t) {
  for (let i = 0; i * 520 < DUN_LEN + 520; i++) {
    const x = 380 + i * 520, y = fY - 150;
    if (x - cam < -200 || x - cam > dunViewW() + 200) continue;
    ctx.fillStyle = '#2a2018'; ctx.fillRect(x - 3, y, 6, 16); ctx.fillRect(x - 8, y + 12, 16, 3);
    const f = 1 + Math.sin(t * 0.3 + i * 2) * 0.12 + Math.sin(t * 0.71 + i) * 0.08;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(x, y - 6, 2, x, y - 6, 170 * f);
    gl.addColorStop(0, 'rgba(255,170,80,0.42)'); gl.addColorStop(0.4, 'rgba(255,120,40,0.12)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - 180, y - 186, 360, 360);
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.quadraticCurveTo(x - 6, y - 10 * f, x, y - 18 * f); ctx.quadraticCurveTo(x + 6, y - 10 * f, x + 5, y); ctx.fill();
    ctx.fillStyle = '#fff1b8'; ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.quadraticCurveTo(x - 2, y - 6, x, y - 10 * f); ctx.quadraticCurveTo(x + 2, y - 6, x + 2, y); ctx.fill();
    ctx.restore();
  }
}

// the floor columns: stone blocks down to the bottom of the screen
function dunDrawTerrain(cam, fY) {
  const H = height;
  DUN_COLS.forEach(c => {
    const x0 = Math.max(c[0], cam - 20), x1 = Math.min(c[0] + c[1], cam + dunViewW() + 20);
    if (x1 <= x0) return;
    const top = fY - c[2];
    ctx.fillStyle = '#2c2a35'; ctx.fillRect(x0, top, x1 - x0, H - top);
    for (let r = 0; top + r * 18 < H; r++) {
      const y = top + r * 18, off = (r % 2) * 22;
      for (let x = c[0] - off; x < c[0] + c[1]; x += 44) {
        if (x + 44 < x0 || x > x1) continue;
        const v = hash2(Math.floor(x / 44) + 300, r + Math.floor(c[0] / 10));
        ctx.fillStyle = 'rgb(' + Math.round(52 + v * 18) + ',' + Math.round(49 + v * 16) + ',' + Math.round(62 + v * 14) + ')';
        ctx.fillRect(Math.max(x0, x + 1), y + 1, Math.min(x + 43, x1) - Math.max(x0, x + 1), 16);
      }
    }
    ctx.fillStyle = '#6a6578'; ctx.fillRect(x0, top, x1 - x0, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0, top + 3, x1 - x0, 3);
    // the faces of a step, lit from the side
    if (c[2] > 0) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(c[0], top, 4, H - top); }
  });
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(cam - 20, fY + 18, dunViewW() + 40, height);   // below the floor line, darker
}

// wooden walkways on iron brackets and chains
function dunDrawLedges(fY) {
  DUN_LEDGES.forEach((l, i) => {
    const L = dunLedge(i);
    ctx.strokeStyle = '#3a3846'; ctx.lineWidth = 2;
    [L.x + 12, L.x + L.w - 12].forEach(cx => { ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, L.y); ctx.stroke(); });
    ctx.fillStyle = '#4a3420'; ctx.fillRect(L.x, L.y, L.w, 9);
    ctx.fillStyle = '#6b4c2e'; ctx.fillRect(L.x, L.y, L.w, 2);
    ctx.fillStyle = '#2e2014'; for (let x = L.x; x < L.x + L.w; x += 22) ctx.fillRect(x, L.y + 2, 1, 7);
    ctx.fillStyle = '#2a2018'; ctx.fillRect(L.x + 6, L.y + 9, 6, 14); ctx.fillRect(L.x + L.w - 12, L.y + 9, 6, 14);
  });
}

// the stair out at the far end: an arch, steps going up, moonlight pouring down
function dunDrawExit(fY, t) {
  const x = DUN_EXIT + 10;
  ctx.fillStyle = '#07060c';
  ctx.beginPath(); ctx.moveTo(x - 30, fY); ctx.lineTo(x - 30, fY - 130); ctx.arc(x + 30, fY - 130, 60, Math.PI, 0); ctx.lineTo(x + 90, fY); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createLinearGradient(0, fY - 190, 0, fY);
  gr.addColorStop(0, 'rgba(170,190,255,0.35)'); gr.addColorStop(1, 'rgba(170,190,255,0.05)');
  ctx.fillStyle = gr; ctx.fillRect(x - 28, fY - 190, 116, 190);
  ctx.restore();
  ctx.fillStyle = '#3a3846';
  for (let k = 0; k < 6; k++) ctx.fillRect(x - 10 + k * 16, fY - (k + 1) * 15, 60, 15);
  ctx.strokeStyle = '#4a4656'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 30, fY); ctx.lineTo(x - 30, fY - 130); ctx.arc(x + 30, fY - 130, 60, Math.PI, 0); ctx.lineTo(x + 90, fY); ctx.stroke();
}

// ---- the cell: straw and a bucket behind, bars in front of her, the door swinging open ----
const DUN_CELL = { x0: 40, x1: 212, door0: 160 };
function dunDrawCellBack(D, fY) {
  const C = DUN_CELL;
  ctx.fillStyle = '#121119'; ctx.fillRect(C.x0 - 40, fY - 150, C.x1 - C.x0 + 40, 150);
  ctx.fillStyle = '#6b5a2a'; for (let i = 0; i < 18; i++) ctx.fillRect(C.x0 + hash2(i, 61) * 110, fY - 3 - hash2(i, 62) * 3, 8 + hash2(i, 63) * 10, 2);
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(C.x0 + 12, fY - 16, 14, 16); ctx.fillStyle = '#5a4428'; ctx.fillRect(C.x0 + 12, fY - 16, 14, 3);
  ctx.strokeStyle = '#3a3846'; ctx.lineWidth = 2;                // shackles on the wall
  ctx.beginPath(); ctx.moveTo(C.x0 + 60, fY - 120); ctx.quadraticCurveTo(C.x0 + 66, fY - 96, C.x0 + 74, fY - 118); ctx.stroke();
}
function dunDrawCellBars(D, fY) {
  const C = DUN_CELL, top = fY - 150;
  ctx.fillStyle = '#3d3a48'; ctx.fillRect(C.x0 - 40, top - 10, C.x1 - C.x0 + 52, 12);
  ctx.fillStyle = '#26242e';
  for (let x = C.x0 - 30; x < C.door0; x += 14) ctx.fillRect(x, top, 4, 150);
  ctx.fillRect(C.x0 - 30, fY - 104, C.door0 - C.x0 + 30, 3); ctx.fillRect(C.x0 - 30, fY - 34, C.door0 - C.x0 + 30, 3);
  // the door: hinged at door0, swinging toward us (drawn narrower as it opens)
  const k = Math.cos(D.door * Math.PI * 0.45), dw = (C.x1 - C.door0) * k;
  ctx.fillStyle = '#2e2b37';
  for (let i = 0; i <= 3; i++) ctx.fillRect(C.door0 + (dw - 4) * i / 3, top + 4, 4, 144);
  ctx.fillRect(C.door0, fY - 104, dw, 3); ctx.fillRect(C.door0, fY - 34, dw, 3);
  ctx.fillStyle = '#5a4a2a'; ctx.fillRect(C.door0 + dw - 8, fY - 74, 6, 8);     // the lock
  ctx.fillStyle = '#26242e'; ctx.fillRect(C.x1, top, 5, 150);
}

// the guards' table with the jug and mugs; the second guard drinking there until he leaves
function dunDrawTable(D, fY, t) {
  const x = 300;
  ctx.fillStyle = '#4a3420'; ctx.fillRect(x - 30, fY - 30, 60, 6); ctx.fillRect(x - 26, fY - 24, 5, 24); ctx.fillRect(x + 21, fY - 24, 5, 24);
  ctx.fillStyle = '#7a6a5a'; ctx.fillRect(x - 18, fY - 38, 7, 8); ctx.fillRect(x + 6, fY - 37, 7, 7);
  ctx.fillStyle = '#d8d0b0'; ctx.fillRect(x - 2, fY - 40, 3, 10);                // a candle stub
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const f = 1 + Math.sin(t * 0.4) * 0.15;
  const gl = ctx.createRadialGradient(x, fY - 44, 1, x, fY - 44, 60 * f);
  gl.addColorStop(0, 'rgba(255,190,100,0.45)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl; ctx.fillRect(x - 60, fY - 104, 120, 120);
  ctx.fillStyle = '#ffd27a'; ctx.fillRect(x - 1, fY - 45 * 1, 2, 4 * f);
  ctx.restore();
  // the stool the second guard sat on
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(x + 40, fY - 18, 18, 4); ctx.fillRect(x + 42, fY - 14, 3, 14); ctx.fillRect(x + 53, fY - 14, 3, 14);
  // the second guard: drinking, then off down the corridor for more, staggering, the jug in his hand
  const lv = D.drunk.leave;
  if (lv < 1) {
    const gx = x + 50 + Math.max(0, lv - 0.15) / 0.85 * (dunViewW() + 40), sway = lv > 0.15 ? Math.sin(t * 0.25) * 0.12 : 0;
    ctx.save(); ctx.translate(gx, fY); ctx.rotate(sway); ctx.translate(-gx, -fY);
    dunDrawGuard({ x: gx, y: fY, face: lv > 0.15 ? 1 : -1, alive: true, dying: 0, st: 'away', jug: true, walk: lv > 0.15 ? t * 0.2 : null, seated: lv <= 0.15 }, t);
    ctx.restore();
  }
}

// the first guard asleep in his chair against the bars, then dead
function dunDrawDrunk(D, fY, t) {
  const x = DUN_CELL.x1 + 22;
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(x - 10, fY - 22, 22, 4); ctx.fillRect(x - 9, fY - 18, 3, 18); ctx.fillRect(x + 8, fY - 18, 3, 18); ctx.fillRect(x - 12, fY - 46, 4, 28);
  const sl = D.drunk.slump, dd = D.drunk.dead;
  ctx.save();
  ctx.translate(x, fY - 20);
  ctx.rotate(-0.15 * sl - dd * 0.35);
  ctx.translate(-x, -(fY - 20));
  dunDrawGuard({ x: x, y: fY, face: 1, alive: dd < 1, dying: 0, st: 'away', seated: true, nod: sl, dead: dd, noKeys: D.keys > 0, noLantern: true }, t);
  ctx.restore();
  if (sl > 0.5 && dd <= 0) {
    ctx.font = 'bold 13px "Proxima Nova", sans-serif'; ctx.fillStyle = 'rgba(220,220,255,0.8)';
    const z = (t % 90) / 90;
    ctx.globalAlpha = 1 - z; ctx.fillText('z', x + 10 + z * 10, fY - 64 - z * 20); ctx.globalAlpha = 1;
  }
  if (dd > 0) { ctx.fillStyle = 'rgba(110,10,18,' + Math.min(0.8, dd) + ')'; ctx.beginPath(); ctx.ellipse(x + 6, fY - 1, 6 + dd * 16, 3, 0, 0, Math.PI * 2); ctx.fill(); }
}

// ---- the guards' sight: dim cones while they look away, a sweeping searchlight gaze when they search ----
// Each guard's light is drawn on its own offscreen canvas (in world px, covering the visible world), then the
// stone and the shadows of every blocker are cut out of it before it is added to the scene, so his sight
// stops at crates, racks and walls instead of shining through them.
let dunLightCanvas = null;
function dunDrawBeams(D, cam, fY, t) {
  const Z = dunZoom(), vw = dunViewW();
  const x0 = cam - 60, y0 = Math.floor(fY - fY / Z) - 10, y1 = Math.ceil(fY + (height - fY) / Z) + 10;
  const lw = Math.ceil(vw + 120), lh = y1 - y0;
  if (!dunLightCanvas) dunLightCanvas = document.createElement('canvas');
  const lc = dunLightCanvas;
  if (lc.width !== lw || lc.height !== lh) { lc.width = lw; lc.height = lh; }
  const g = lc.getContext('2d');
  const blockers = dunBlockers();
  const lights = D.guards.filter(gd => gd.alive).map(gd => ({ cn: dunGuardCone(gd), alarm: gd.alarm > 0 }));
  if (D.rc && D.angel) lights.push({ cn: rcAngelCone(D.angel), alarm: !!(D.caught && D.caught.kind === 'angel'), angel: true });   // the woken angel's beam (rescue.js)
  lights.forEach(li => {
    const cn = li.cn;
    if (!cn || cn.x - cam < -cn.len || cn.x - cam > vw + cn.len) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, lw, lh);
    g.setTransform(1, 0, 0, 1, -x0, -y0);
    const alarm = li.alarm;
    const col = alarm ? [255, 60, 50] : (li.angel ? [190, 225, 255] : (cn.search ? [255, 214, 120] : [150, 200, 255]));
    const a0 = alarm ? 0.55 : (cn.search ? 0.42 : 0.17);
    const gr = g.createRadialGradient(cn.x, cn.y, 4, cn.x, cn.y, cn.len);
    gr.addColorStop(0, 'rgba(' + col + ',' + a0 + ')'); gr.addColorStop(0.7, 'rgba(' + col + ',' + a0 * 0.45 + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(cn.x, cn.y); g.arc(cn.x, cn.y, cn.len, cn.a - cn.hw, cn.a + cn.hw); g.closePath(); g.fill();
    if (cn.search) {                                  // the bright core of his searching gaze
      g.fillStyle = 'rgba(' + col + ',' + (alarm ? 0.3 : 0.16) + ')';
      g.beginPath(); g.moveTo(cn.x, cn.y); g.arc(cn.x, cn.y, cn.len * 0.9, cn.a - cn.hw * 0.35, cn.a + cn.hw * 0.35); g.closePath(); g.fill();
    } else {                                          // the edges of the cone of sight
      g.strokeStyle = 'rgba(' + col + ',0.35)'; g.lineWidth = 1; g.setLineDash([5, 6]);
      g.beginPath(); g.moveTo(cn.x, cn.y); g.lineTo(cn.x + Math.cos(cn.a - cn.hw) * cn.len, cn.y + Math.sin(cn.a - cn.hw) * cn.len);
      g.moveTo(cn.x, cn.y); g.lineTo(cn.x + Math.cos(cn.a + cn.hw) * cn.len, cn.y + Math.sin(cn.a + cn.hw) * cn.len); g.stroke();
      g.setLineDash([]);
    }
    // cut out the stone, and the shadow behind every blocker
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.beginPath(); g.moveTo(x0, y1 + 10);
    for (let x = x0; x <= x0 + lw; x += 4) g.lineTo(x, dunColTop(x));
    g.lineTo(x0 + lw, y1 + 10); g.closePath(); g.fill();
    blockers.forEach(r => { if (r.x + r.w > cn.x - cn.len && r.x < cn.x + cn.len) dunShadow(g, cn.x, cn.y, r, cn.len * 2); });
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(lc, x0, y0);
    ctx.restore();
  });
}
// the rectangle and the shadow it throws away from a light at (ox, oy)
function dunShadow(g, ox, oy, r, far) {
  if (ox > r.x && ox < r.x + r.w && oy > r.y && oy < r.y + r.h) return;
  const pts = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
  const proj = pts.map(p => { const dx = p[0] - ox, dy = p[1] - oy, d = Math.hypot(dx, dy) || 1; return [ox + dx / d * far, oy + dy / d * far]; });
  g.fillRect(r.x, r.y, r.w, r.h);
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4], pa = proj[i], pb = proj[(i + 1) % 4];
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(pb[0], pb[1]); g.lineTo(pa[0], pa[1]); g.closePath(); g.fill();
  }
}

// ---- a slaver guard: kettle helm, mail, a red tabard with a black chain, a sword at his hip ----
// g: { x, y, face, alive, dying, killFace, st, jug, walk, seated, nod, dead, noKeys, noLantern, alarm }
function dunDrawGuard(g, t) {
  const p = DUN_P;
  ctx.save();
  ctx.translate(g.x, g.y);
  if (!g.alive && g.dying > 0) {                       // falling forward, then lying still
    const k = Math.min(1, g.dying / 22);
    ctx.rotate((g.killFace || g.face) * k * Math.PI / 2);
    ctx.globalAlpha = 1;
  }
  ctx.scale(g.face * p, p);
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const skin = '#d9a07a', mail = '#7c8590', mailD = '#5f6772', tab = '#8e2a2a';
  if (g.seated) {
    R(-1, -7, 5, 2, '#5a4632'); R(3, -7, 1.8, 7, '#5a4632'); R(3, -1, 2.6, 1, '#2a1d14');          // thighs forward, shins down
    ctx.translate(0, 0);
  } else {
    const w = g.walk !== null && g.walk !== undefined ? Math.sin(g.walk) * 1.4 : 0;
    R(-2 + w, -2, 2, 2, '#2a1d14'); R(0.5 - w, -2, 2, 2, '#2a1d14');
    R(-1.8 + w * 0.6, -7, 1.8, 5, '#5a4632'); R(0.4 - w * 0.6, -7, 1.8, 5, '#4d3c2a');
  }
  const ty = g.seated ? 0 : 0;
  // spear slung on the back
  if (!g.seated) { ctx.fillStyle = '#5a4428'; ctx.fillRect(-3.6, -23, 0.6, 18); ctx.fillStyle = '#b8c0c8'; ctx.fillRect(-3.9, -25, 1.2, 2.4); }
  R(-3, -14 + ty, 6, 7, mail);
  for (let k = 0; k < 3; k++) R(-3, -13 + k * 2 + ty, 6, 0.4, mailD);
  R(-2, -14 + ty, 4, 9, tab);
  R(-0.4, -12.5 + ty, 0.8, 1.2, '#1a1012'); R(-0.4, -10.8 + ty, 0.8, 1.2, '#1a1012');
  R(-3, -8 + ty, 6, 1, '#3a2a18');
  if (!g.noKeys && g.seated) { R(1.6, -8 + ty, 1.2, 2, '#c9a64a'); R(-2.2, -8 + ty, 0.8, 3, '#6b4a1a'); }   // keys and dagger on his belt
  // head: nodding forward asleep
  ctx.save();
  if (g.nod) { ctx.translate(0, -14); ctx.rotate(g.nod * 0.5); ctx.translate(0, 14); }
  R(-1.5, -18 + ty, 3.5, 4, skin);
  R(-0.5, -15 + ty, 2.6, 1.6, '#6b4a2a');
  R(1.3, -16.8 + ty, 0.7, 0.7, g.dead > 0.5 ? '#555' : (g.nod > 0.5 ? skin : '#111'));
  if (g.alarm) R(1.1, -17.4 + ty, 1.2, 0.5, '#111');
  R(-2.5, -19.6 + ty, 5, 1.9, '#9aa3ad'); R(-3.4, -18 + ty, 6.8, 0.8, '#7b8590'); R(-1.5, -20 + ty, 3, 0.5, '#c5ccd4');
  ctx.restore();
  // the arm: a jug, hanging loose, or a hand on his sword
  if (g.jug) {
    R(0.6, -13 + ty, 1.4, 5, mail); R(1, -8.4 + ty, 1.3, 1.3, skin);
    R(1.2, -7.6 + ty, 2.4, 3.2, '#8a6a4a'); R(1.6, -8.4 + ty, 1.4, 1, '#6a4a2a');
  } else if (g.noLantern) {
    R(0.6, -13 + ty, 1.4, 6, mail); R(0.8, -7 + ty, 1.3, 1.3, skin);
  } else {                                             // a hand on his sword hilt
    R(0.6, -13 + ty, 1.4, 5, mail); R(0.9, -8.2 + ty, 1.3, 1.3, skin);
    R(-0.6, -8.6 + ty, 0.6, 1.8, '#c9a64a'); R(-1.4, -7 + ty, 0.6, 5, '#9aa3ad');
  }
  ctx.restore();
}

// ---- Dragon Queen Sarai, side view, facing right at face 1 ----
// pose: stand, walk, run, jump, hide, kill, reach; in the banquet hall also crawl (under a table), hang (from the
// chandelier), push (toppling an elk) and pour (the poison). ghost: just an outline (when hidden behind cover).
// dunSaraiDress: null for her green dress, or { c, d, belt, cap } for a servant's livery (banquet.js)
let dunSaraiDress = null;
function drawDunSarai(x, y, face, pose, anim, dagger, killT, reach, ghost) {
  const p = DUN_P;
  const DR = dunSaraiDress, G1 = DR ? DR.c : DUN_GREEN, G2 = DR ? DR.d : DUN_GREEN_D, BELT = DR ? DR.belt : DUN_GOLD;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * p, p);
  if (pose === 'run') ctx.rotate(0.12);
  if (pose === 'push') ctx.rotate(0.22);
  const R = (a, b, w, h, c) => { ctx.fillStyle = ghost ? '#f6e6c8' : c; ctx.fillRect(a, b, w, h); };
  const blade = '#d6dde6', hilt = '#6b4a1a';
  if (pose === 'crawl') {                              // on hands and knees, low under the cloth
    const sw = Math.sin(anim || 0) * 0.9;
    R(-8, -3, 2, 1.4, '#3a2a20'); R(-7 + sw, -1.2, 2, 1.2, '#2e2018');      // feet and knees
    R(-7, -5, 6, 3, G2); R(-2, -5.6, 4, 3, G1); R(-2, -3, 1, 0.6, BELT);
    R(1.6 + sw, -2.6, 1.1, 2.6, G1); R(1.6 + sw, -0.6, 1.4, 0.8, DUN_SKIN);   // the reaching arm
    R(-0.5 - sw, -2.6, 1.1, 2.4, G2);
    R(2, -8, 3.6, 3.6, DUN_SKIN);                      // the head, low and forward
    R(1, -8.8, 4.2, 1.6, DR && DR.cap ? DR.cap : DUN_HAIR); R(-1.5, -7.6, 3.4, 1.6, DUN_HAIR); R(-3, -6.6, 2.4, 1.2, DUN_HAIR_D);
    R(4.6, -6.8, 0.7, 0.7, '#1d5c33');
    if (dagger) { R(3.1 + sw, -0.4, 2.6, 0.5, blade); }
    ctx.restore();
    return;
  }
  const crouch = pose === 'hide';
  const dy = crouch ? 7 : 0;                           // how far she sinks when crouching
  // legs and feet
  if (crouch) { R(-2.5, -1, 2, 1, '#3a2a20'); R(1, -1, 2, 1, '#3a2a20'); }
  else if (pose === 'jump' || pose === 'hang') { R(-2, -3, 1.8, 1, '#3a2a20'); R(0.6, -2, 1.8, 1, '#3a2a20'); }
  else {
    const sw = pose === 'walk' ? Math.sin(anim) * 1.4 : (pose === 'run' ? Math.sin(anim) * 2.2 : (pose === 'push' ? -1.2 : 0));
    R(-1.6 + sw, -1, 1.8, 1, '#3a2a20'); R(0 - sw, -1, 1.8, 1, '#2e2018');
  }
  // the skirt of her dress (or the livery's coat skirts), flaring when she jumps or crouches
  const fl = pose === 'jump' || pose === 'hang' ? 1.2 : (crouch ? 1.5 : 0);
  R(-2, -8 + dy, 4, 2, G1);
  R(-2.5 - fl * 0.5, -6 + dy, 5 + fl, 2, G1);
  R(-3 - fl, -4 + (crouch ? dy - 3 : 0), 6 + fl * 2, crouch ? 3 : 3, G2);
  if (DR) { R(-0.4, -13 + dy, 0.8, 9, DR.trim); R(-2, -4.2 + (crouch ? dy - 3 : 0), 4, 0.5, DR.trim); }   // livery: a gold-braided front
  // hair down her back, torso, belt
  R(-3, -18 + dy, 2.6, DR ? 5 : 9, DUN_HAIR); R(-3, -11 + dy, 1.6, DR ? 0 : 3, DUN_HAIR_D);
  R(-2, -13 + dy, 4, 5, G1);
  if (DR) R(-0.4, -13 + dy, 0.8, 5, DR.trim);
  R(-2, -9 + dy, 4, 1, BELT);
  // head
  R(-1, -18 + dy, 4, 4, DUN_SKIN);
  if (DR && DR.cap) { R(-2, -19.6 + dy, 5.2, 2.2, DR.cap); R(-2.2, -18 + dy, 1.6, 1.4, DUN_HAIR); }   // a servant's cap over her hair
  else { R(-2, -19.2 + dy, 5, 1.8, DUN_HAIR); R(2.4, -18 + dy, 0.8, 1.2, DUN_HAIR); R(-1, -17.6 + dy, 4, 0.6, DUN_GOLD); R(0.9, -18 + dy, 0.8, 0.8, '#d41f3a'); }
  R(2, -16.3 + dy, 0.8, 0.8, '#1d5c33');
  R(0, -14 + dy, 1, 1, DUN_SKIN);
  // the arm and the dagger
  if (pose === 'kill') {
    const k = Math.min(1, (killT || 0) / 8), ext = Math.sin(Math.min(1, k) * Math.PI / 2) * 2.5;
    R(0.5, -12.6 + dy, 2 + ext, 1.2, G1); R(2.5 + ext, -12.8 + dy, 1.2, 1.4, DUN_SKIN);
    R(3.6 + ext, -12.4 + dy, 3.4, 0.6, blade); R(3.4 + ext, -13 + dy, 0.5, 1.8, hilt);
  } else if (pose === 'reach') {
    const ext = (reach || 0) * 9;
    R(0.5, -11.6, 2 + ext, 1.1, G1); R(2.5 + ext, -11.8, 1.2, 1.3, DUN_SKIN);
  } else if (pose === 'hang') {                        // both arms up, gripping the chandelier's ring
    R(-1.4, -24, 1.2, 7, G1); R(1.2, -24, 1.2, 7, G1);
    R(-1.6, -25.4, 1.6, 1.6, DUN_SKIN); R(1, -25.4, 1.6, 1.6, DUN_SKIN);
  } else if (pose === 'push') {                        // both arms straight out against the beast
    R(0.5, -13 + dy, 4.4, 1.2, G1); R(0.5, -11.2 + dy, 4.2, 1.2, G2);
    R(4.8, -13.2 + dy, 1.3, 1.5, DUN_SKIN); R(4.6, -11.4 + dy, 1.3, 1.5, DUN_SKIN);
  } else if (pose === 'pour') {                        // her arm raised, a vial tipped over a goblet (render-banquet.js draws the goblet)
    R(0.5, -13.6 + dy, 1.4, 1.2, G1); R(1.6, -15.4 + dy, 1.4, 1.2, G1); R(2.6, -17.2 + dy, 1.4, 1.2, G1);
    R(3.6, -19 + dy, 1.4, 1.5, DUN_SKIN);
    R(4.6, -20.4 + dy, 2.6, 1.2, '#bfe8c8'); R(5.8, -20.2 + dy, 1.2, 0.8, '#3ed46a');
    if (killT > 14 && killT < 70) R(6.7, -19.2 + dy, 0.5, 2.4 + Math.sin(killT * 0.5) * 0.4, '#3ed46a');
  } else if (crouch) {
    R(0.4, -12 + dy, 1.2, 3, G1); R(0.8, -9.2 + dy, 1.4, 1.2, DUN_SKIN);
    if (dagger) { R(2, -9 + dy, 2.6, 0.5, blade); R(1.8, -9.5 + dy, 0.4, 1.4, hilt); }
  } else {
    const sw = pose === 'walk' ? Math.sin(anim) * 0.8 : (pose === 'run' ? Math.sin(anim) * 1.4 : 0);
    R(0.4 + sw * 0.3, -13 + dy, 1.2, 4, G1); R(0.6 + sw, -9.2 + dy, 1.2, 1.2, DUN_SKIN);
    if (dagger) { R(1.6 + sw, -9.6 + dy, 0.4, 1.6, hilt); R(1.9 + sw, -9 + dy, 2.6, 0.5, blade); }
  }
  ctx.restore();
}

// ---- cover: crates, barrels, racks of weapons, armor on a stand (in front of her) ----
function dunDrawCover(c) {
  const x = c.x, y = c.y, R = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(a, b, w, h); };
  if (c.kind === 'crate') {
    R(x - 23, y - 42, 46, 42, '#6b4c2e'); R(x - 23, y - 42, 46, 4, '#8a6a42'); R(x - 23, y - 4, 46, 4, '#4a3420');
    R(x - 23, y - 42, 4, 42, '#4a3420'); R(x + 19, y - 42, 4, 42, '#4a3420');
    ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 19, y - 38); ctx.lineTo(x + 19, y - 4); ctx.stroke();
    R(x - 30, y - 20, 14, 20, '#5e4228'); R(x - 30, y - 20, 14, 3, '#7a5a38');              // a smaller box beside it
  } else if (c.kind === 'barrels') {
    [[-14, 0], [14, 0], [0, -26]].forEach(b => {
      const bx = x + b[0], by = y + b[1];
      R(bx - 12, by - 26, 24, 26, '#5a3e24'); R(bx - 14, by - 22, 28, 18, '#6b4c2e');
      R(bx - 14, by - 21, 28, 2, '#3a3846'); R(bx - 14, by - 7, 28, 2, '#3a3846');
      R(bx - 4, by - 26, 8, 3, '#4a3420');
    });
  } else if (c.kind === 'rack') {
    R(x - 31, y - 60, 4, 60, '#4a3420'); R(x + 27, y - 60, 4, 60, '#4a3420'); R(x - 31, y - 60, 62, 4, '#5e4228'); R(x - 31, y - 22, 62, 4, '#5e4228');
    for (let k = 0; k < 5; k++) {                     // spears and swords leaning in it
      const sx = x - 22 + k * 11;
      R(sx, y - 74 + (k % 2) * 10, 2, 72 - (k % 2) * 10, k % 2 ? '#7a6a5a' : '#5a4428');
      R(sx - 1.5, y - 80 + (k % 2) * 10, 5, 7, '#b8c0c8');
    }
    R(x - 28, y - 46, 16, 22, '#7b8590'); R(x - 28, y - 46, 16, 3, '#9aa3ad');               // a shield hung on it
    R(x - 22, y - 40, 4, 10, '#8e2a2a');
  } else if (c.kind === 'armor') {
    R(x - 2, y - 66, 4, 66, '#3a2a18'); R(x - 12, y - 4, 24, 4, '#3a2a18');
    R(x - 13, y - 56, 26, 30, '#7b8590'); R(x - 13, y - 56, 26, 3, '#9aa3ad');
    R(x - 18, y - 56, 7, 9, '#9aa3ad'); R(x + 11, y - 56, 7, 9, '#9aa3ad');
    R(x - 9, y - 72, 18, 16, '#8a939d'); R(x - 9, y - 66, 18, 2, '#3a3846'); R(x - 1, y - 66, 2, 8, '#3a3846');
    R(x - 11, y - 26, 22, 14, '#5f6772');
    R(x - 9, y - 50, 18, 18, '#8e2a2a');
  }
}

// her thought, with her portrait, at the upper left
function dunDrawThought(text, a) {
  const pSize = 58, pX = 12, pY = 96;              // below the score
  ctx.save();
  ctx.globalAlpha = Math.max(0, a);
  ctx.fillStyle = '#11161d'; ctx.fillRect(pX, pY, pSize, pSize);
  if (khaleesiFrame2.complete && khaleesiFrame2.naturalWidth) ctx.drawImage(khaleesiFrame2, pX, pY, pSize, pSize);
  ctx.lineWidth = 3; ctx.strokeStyle = '#2f9a5f'; ctx.strokeRect(pX, pY, pSize, pSize);
  ctx.font = 'bold 14px "Proxima Nova", sans-serif';
  const maxW = width - pX - pSize - 30;
  const lines = cathWrap(text, maxW);
  let longest = 0; lines.forEach(l => { longest = Math.max(longest, ctx.measureText(l).width); });
  const bW = longest + 24, bH = lines.length * 18 + 14, bX = pX + pSize + 10, bY = pY + 4;
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bX, bY, bW, bH, 9); else ctx.rect(bX, bY, bW, bH); ctx.fill();
  ctx.fillStyle = '#111'; ctx.textAlign = 'left';
  lines.forEach((l, i) => ctx.fillText(l, bX + 12, bY + 19 + i * 18));
  ctx.restore();
}

// caught: red wash, the guard's shout, TRY AGAIN
function dunDrawCaught(D) {
  const W = width, H = height, a = Math.min(1, (D.caught.t - 20) / 40);
  ctx.fillStyle = 'rgba(70,0,6,' + 0.6 * a + ')'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
  ctx.fillStyle = '#ffdddd';
  fitFont('SARAI WAS CAUGHT', 30, W - 30);
  ctx.shadowColor = 'rgba(255,0,0,0.7)'; ctx.shadowBlur = 16;
  ctx.fillText('SARAI WAS CAUGHT', W / 2, H * 0.38);
  ctx.shadowBlur = 0;
  const cl = D.caught.line || (D.rc ? RC_LINES : (D.bq ? BQ_LINES : DUN_LINES)).caught;
  fitFont(cl, 15, W - 30); ctx.fillStyle = '#f0b0b0';
  ctx.fillText(cl, W / 2, H * 0.38 + 32);
  if (D.caught.t > 70) {
    const bw = 200, bh = 46, bx = (W - bw) / 2, by = H * 0.38 + 64;
    ctx.fillStyle = '#8e2a2a'; ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 3; ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px "Proxima Nova", sans-serif';
    ctx.fillText('TRY AGAIN', W / 2, by + 30);
    ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.fillStyle = '#e8c8c8';
    ctx.fillText('Tap anywhere', W / 2, by + bh + 22);
  }
  ctx.restore();
}

// her portrait for the dialogue (render-cathedral.js asks for it): sarai1, or a painted helm for the guards
let dunGuardPortraitCanvas = null;
function dunGuardPortrait() {
  if (dunGuardPortraitCanvas) return dunGuardPortraitCanvas;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#1d1a22'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#d9a07a'; g.fillRect(20, 22, 26, 26);
  g.fillStyle = '#6b4a2a'; g.fillRect(22, 40, 22, 12);
  g.fillStyle = '#111'; g.fillRect(36, 30, 4, 3);
  g.fillStyle = '#b05a4a'; g.fillRect(40, 36, 4, 3);                  // a drinker's nose
  g.fillStyle = '#9aa3ad'; g.fillRect(16, 12, 34, 10); g.fillStyle = '#7b8590'; g.fillRect(8, 20, 50, 5);
  g.fillStyle = '#8e2a2a'; g.fillRect(12, 52, 42, 12); g.fillStyle = '#7c8590'; g.fillRect(12, 52, 6, 12); g.fillRect(48, 52, 6, 12);
  dunGuardPortraitCanvas = c;
  return c;
}
