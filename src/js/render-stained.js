// render-stained.js — the world of stained glass (stained.js): the great windows with their saints and martyrs, painted once
// each (gwPicture()) out of leaded panes, the glass vault and floor rushing by, the shards, the pillars, the Angel's lead
// creeping in, the way out, and the fall into it (gwDrawSuck()).
// The people in the windows are invented, with invented names: nobody real.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const GW_LEAD = '#120e1a';
const GW_GROUNDS = [['#16348c', '#1f4aa8', '#122a70', '#2c5cc0', '#3a2a86'], ['#6e1426', '#8a1c30', '#54101e', '#a02c3a', '#4a1440'], ['#0f5a48', '#17705a', '#0b4638', '#25886c', '#164a6a']];
const gwPics = {};

// ---- painting in glass: every pane is a flat color inside a lead line ----
function gwPane(g, p, c, lw) {
  g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath();
  g.fillStyle = c; g.fill();
  if (lw !== 0) { g.strokeStyle = GW_LEAD; g.lineWidth = lw || 2.6; g.lineJoin = 'round'; g.stroke(); }
}
function gwOval(g, x, y, rx, ry, c, lw, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); if (lw !== 0) { g.strokeStyle = GW_LEAD; g.lineWidth = lw || 2.4; g.stroke(); } }
function gwLine(g, p, c, w) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
function gwArch(g, x, y, w, h) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w * 0.62); g.quadraticCurveTo(x + w * 0.04, y + w * 0.2, x + w / 2, y); g.quadraticCurveTo(x + w * 0.96, y + w * 0.2, x + w, y + w * 0.62); g.lineTo(x + w, y + h); g.closePath(); }
// a halo of gold panes
function gwHalo(g, x, y, r, a, b) {
  for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2, u = q + Math.PI / 6; gwPane(g, [x, y, x + Math.cos(q) * r, y + Math.sin(q) * r, x + Math.cos((q + u) / 2) * r * 1.04, y + Math.sin((q + u) / 2) * r * 1.04, x + Math.cos(u) * r, y + Math.sin(u) * r], i % 2 ? a : b, 2); }
}
// a face: long and still, as they are in old windows. o: skin, hair, beard, eyes ('open', 'shut', 'gone'), tilt, woman
function gwFace(g, x, y, r, o) {
  g.save(); g.translate(x, y); g.rotate(o.tilt || 0);
  const sk = o.skin || '#ecd2b4';
  if (o.woman) gwPane(g, [-r * 0.95, -r * 0.5, 0, -r * 1.35, r * 0.95, -r * 0.5, r * 1.05, r * 1.3, r * 0.5, r * 1.7, -r * 0.5, r * 1.7, -r * 1.05, r * 1.3], o.hair);
  gwOval(g, 0, 0, r * 0.74, r * 1.05, sk);
  gwPane(g, [-r * 0.78, -r * 0.3, -r * 0.62, -r * 0.95, 0, -r * 1.25, r * 0.62, -r * 0.95, r * 0.78, -r * 0.3, r * 0.3, -r * 0.66, -r * 0.3, -r * 0.66], o.hair, 2);
  if (o.beard) gwPane(g, [-r * 0.68, r * 0.25, -r * 0.3, r * 0.5, r * 0.3, r * 0.5, r * 0.68, r * 0.25, r * 0.42, r * 1.1, 0, r * 1.55, -r * 0.42, r * 1.1], o.beard, 2);
  gwLine(g, [0, -r * 0.2, -r * 0.1, r * 0.25, r * 0.08, r * 0.27], '#8a5a44', 1.6);
  gwLine(g, [-r * 0.2, r * 0.56, 0, r * 0.52, r * 0.2, r * 0.56], '#8a2a2a', 2);
  [-1, 1].forEach(s => {
    const ex = s * r * 0.33, ey = -r * 0.14;
    if (o.eyes === 'gone') {             // torn out: dark hollows, and panes of red running down
      gwOval(g, ex, ey, r * 0.2, r * 0.16, '#2a060a', 1.6);
      gwPane(g, [ex - r * 0.12, ey + r * 0.12, ex + r * 0.12, ey + r * 0.12, ex + r * 0.08 * s + r * 0.08, r * 0.9, ex + r * 0.08 * s - r * 0.05, r * 0.95], '#c01426', 1.2);
    } else if (o.eyes === 'shut') gwLine(g, [ex - r * 0.18, ey, ex, ey + r * 0.09, ex + r * 0.18, ey], '#3a2018', 2);
    else { gwOval(g, ex, ey, r * 0.17, r * 0.1, '#fbf6ea', 1.3); g.fillStyle = '#20303c'; g.beginPath(); g.arc(ex, ey - r * 0.03, r * 0.075, 0, Math.PI * 2); g.fill(); }
    gwLine(g, [ex - r * 0.2, ey - r * 0.2 - (s > 0 ? 0 : r * 0.05), ex + r * 0.2, ey - r * 0.2 - (s > 0 ? r * 0.05 : 0)], '#5a3422', 1.6);
  });
  g.restore();
}
// an arm in a sleeve, shoulder to elbow to hand
function gwArm(g, a, c, skin, w) {
  const d = (x0, y0, x1, y1, w0, w1, col) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; gwPane(g, [x0 + nx * w0, y0 + ny * w0, x1 + nx * w1, y1 + ny * w1, x1 - nx * w1, y1 - ny * w1, x0 - nx * w0, y0 - ny * w0], col); };
  w = w || 12;
  d(a[0], a[1], a[2], a[3], w, w * 0.85, c); d(a[2], a[3], a[4], a[5], w * 0.85, w * 0.62, c);
  gwOval(g, a[4], a[5], w * 0.55, w * 0.6, skin, 2);
}
// a long robe in panes: cx, the shoulders at y0, the hem at y1. c: [light, main, dark, trim]
function gwRobe(g, cx, y0, y1, c) {
  const m = y0 + (y1 - y0) * 0.36;
  gwPane(g, [cx - 38, y0 + 6, cx, y0, cx, m, cx - 26, m], c[1]); gwPane(g, [cx + 38, y0 + 6, cx, y0, cx, m, cx + 26, m], c[2]);
  gwPane(g, [cx - 26, m, cx - 8, m, cx - 16, y1, cx - 56, y1 - 4], c[2]); gwPane(g, [cx - 8, m, cx + 9, m, cx + 14, y1 + 3, cx - 16, y1], c[0]); gwPane(g, [cx + 9, m, cx + 26, m, cx + 56, y1 - 4, cx + 14, y1 + 3], c[1]);
  gwPane(g, [cx - 27, m - 7, cx + 27, m - 7, cx + 28, m + 5, cx - 28, m + 5], c[3]);
  gwPane(g, [cx - 57, y1 - 14, cx - 14, y1 - 9, cx + 14, y1 - 7, cx + 57, y1 - 14, cx + 59, y1 - 2, cx + 14, y1 + 5, cx - 16, y1 + 3, cx - 59, y1 - 2], c[3], 2.2);
}
function gwBlood(g, x, y, l) { gwPane(g, [x - 2.4, y, x + 2.4, y, x + 3.4, y + l * 0.7, x, y + l, x - 3.4, y + l * 0.7], '#c81a2c', 1.3); }

// ---- the martyrs ---- (in a space 300 wide and 600 tall, the figure's middle at 150)
const GW_SCENES = {
  arrows(g) {                            // bound to a dead tree and shot full of arrows
    gwPane(g, [128, 110, 172, 104, 178, 540, 120, 540], '#5a3a20'); gwPane(g, [170, 170, 236, 108, 242, 118, 174, 200], '#6e4a2a'); gwPane(g, [130, 190, 66, 128, 60, 138, 126, 222], '#4a2e18');
    gwHalo(g, 150, 196, 46, '#e8b83a', '#f6da78');
    gwArm(g, [122, 256, 92, 214, 112, 168], '#e6c4a0', '#e6c4a0', 11); gwArm(g, [178, 256, 208, 214, 188, 168], '#d8b08a', '#d8b08a', 11);
    gwPane(g, [104, 162, 196, 162, 196, 172, 104, 172], '#d8cfae');
    gwPane(g, [118, 244, 150, 238, 150, 330, 126, 380], '#ecd0ae'); gwPane(g, [182, 244, 150, 238, 150, 330, 174, 380], '#d8b08a'); gwPane(g, [126, 372, 150, 326, 174, 372, 174, 380, 126, 380], '#e6c4a0');
    gwPane(g, [122, 376, 178, 376, 184, 430, 150, 446, 116, 430], '#f0ead8'); gwPane(g, [150, 380, 178, 376, 184, 430, 150, 446], '#d6ccb4');
    gwPane(g, [122, 432, 148, 440, 144, 532, 126, 532], '#ecd0ae'); gwPane(g, [178, 432, 152, 440, 156, 532, 174, 532], '#d8b08a');
    gwPane(g, [116, 300, 184, 300, 184, 309, 116, 309], '#d8cfae'); gwPane(g, [118, 476, 182, 476, 182, 485, 118, 485], '#d8cfae');
    gwFace(g, 150, 198, 27, { hair: '#6a3a1a', eyes: 'open', tilt: -0.18 });
    [[134, 268, -1], [166, 284, 1], [140, 326, -1], [162, 350, 1], [134, 410, -1], [168, 418, 1], [136, 470, -1], [164, 500, 1], [160, 256, 1]].forEach((q, i) => {
      const x1 = q[0] + q[2] * 82, y1 = q[1] - 20 + (i % 3) * 9; gwLine(g, [q[0], q[1], x1, y1], GW_LEAD, 6); gwLine(g, [q[0], q[1], x1, y1], '#e8dcb8', 2.8);
      gwPane(g, [x1 - q[2] * 14, y1 - 5, x1 + q[2] * 8, y1 - 9, x1 + q[2] * 3, y1, x1 + q[2] * 8, y1 + 8, x1 - q[2] * 14, y1 + 6], i % 2 ? '#d8303c' : '#f2ecdc', 1.6); gwBlood(g, q[0], q[1], 26 + i % 3 * 8);
    });
  },
  eyes(g) {                              // her eyes taken out; she carries them on a gold dish
    gwHalo(g, 150, 186, 52, '#e8b83a', '#f8e08a');
    gwPane(g, [96, 232, 150, 222, 204, 232, 226, 520, 190, 536, 110, 536, 74, 520], '#2a3f8e');
    gwRobe(g, 150, 232, 532, ['#f0e2c4', '#c23a52', '#8e2038', '#e0a830']);
    gwFace(g, 150, 188, 32, { woman: true, hair: '#c8862c', eyes: 'gone' });
    gwArm(g, [186, 250, 218, 316, 176, 344], '#a82c46', '#ecd2b4'); gwArm(g, [114, 250, 82, 316, 124, 344], '#c23a52', '#ecd2b4');
    gwOval(g, 150, 344, 50, 14, '#b8861e'); gwOval(g, 150, 340, 43, 10, '#f2cf62');
    [[134, 333], [166, 333]].forEach(q => { gwOval(g, q[0], q[1], 11, 10.5, '#fdf8ee'); gwOval(g, q[0], q[1] - 1, 5.6, 5.6, '#3a86b8', 1.4); g.fillStyle = '#0c1418'; g.beginPath(); g.arc(q[0], q[1] - 1, 2.6, 0, 7); g.fill(); gwLine(g, [q[0] - 8, q[1] + 6, q[0] - 11, q[1] + 9], '#c81a2c', 2); });
    gwBlood(g, 116, 356, 40); gwBlood(g, 182, 356, 54); gwBlood(g, 150, 358, 30);
  },
  wheel(g) {                             // broken on a wheel of blades
    const cx = 150, cy = 316, R = 116;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; gwPane(g, [cx + Math.cos(a - 0.1) * R, cy + Math.sin(a - 0.1) * R, cx + Math.cos(a) * (R + 24), cy + Math.sin(a) * (R + 24), cx + Math.cos(a + 0.1) * R, cy + Math.sin(a + 0.1) * R], '#c4ccd6', 1.8); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = a + Math.PI / 8; gwPane(g, [cx + Math.cos(a) * R, cy + Math.sin(a) * R, cx + Math.cos(b) * R, cy + Math.sin(b) * R, cx + Math.cos(b) * (R - 20), cy + Math.sin(b) * (R - 20), cx + Math.cos(a) * (R - 20), cy + Math.sin(a) * (R - 20)], i % 2 ? '#8a5a2c' : '#6a4220'); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; gwLine(g, [cx, cy, cx + Math.cos(a) * (R - 20), cy + Math.sin(a) * (R - 20)], GW_LEAD, 13); gwLine(g, [cx, cy, cx + Math.cos(a) * (R - 20), cy + Math.sin(a) * (R - 20)], '#9a6a36', 7.5); }
    gwPane(g, [136, 430, 164, 430, 172, 540, 128, 540], '#5a3a20');
    gwHalo(g, 150, 214, 42, '#e8b83a', '#f6da78');
    gwArm(g, [122, 268, 78, 246, 58, 292], '#4a9a72', '#ecd2b4', 11); gwArm(g, [178, 268, 224, 292, 236, 242], '#357a58', '#ecd2b4', 11);
    gwPane(g, [120, 258, 150, 250, 150, 344, 128, 340], '#4a9a72'); gwPane(g, [180, 258, 150, 250, 150, 344, 172, 340], '#357a58'); gwPane(g, [126, 334, 174, 334, 176, 346, 124, 346], '#e0a830');
    gwPane(g, [126, 346, 150, 346, 118, 420, 82, 398], '#5aae86'); gwPane(g, [174, 346, 150, 346, 176, 430, 218, 392], '#357a58'); gwPane(g, [118, 420, 82, 398, 66, 436, 82, 446], '#ecd2b4'); gwPane(g, [176, 430, 218, 392, 240, 420, 226, 434], '#d8b08a');
    gwFace(g, 150, 214, 26, { woman: true, hair: '#3a2418', eyes: 'shut', tilt: 0.3 });
    [[78, 250], [224, 290], [100, 408], [200, 408], [140, 300]].forEach((q, i) => gwBlood(g, q[0], q[1], 34 + i % 2 * 14));
  },
  flames(g) {                            // burned at the stake
    gwPane(g, [138, 96, 162, 96, 166, 540, 134, 540], '#4a2e18');
    gwHalo(g, 150, 190, 48, '#e8b83a', '#f8e08a');
    gwRobe(g, 150, 236, 520, ['#f6f0e0', '#e2d8c0', '#bcae92', '#c8902c']);
    gwArm(g, [116, 254, 100, 316, 144, 300], '#e2d8c0', '#ecd2b4'); gwArm(g, [184, 254, 200, 316, 156, 300], '#bcae92', '#ecd2b4');
    gwPane(g, [106, 340, 194, 340, 194, 350, 106, 350], '#8a6a3a'); gwPane(g, [104, 400, 196, 400, 197, 410, 103, 410], '#8a6a3a');
    gwFace(g, 150, 192, 28, { hair: '#7a7a80', beard: '#a8a8ae', eyes: 'open', tilt: 0.05 });
    const fl = (x, y, w, h, c, l) => gwPane(g, [x - w, y, x - w * 0.9, y - h * 0.4, x - w * 0.3, y - h * 0.55, x - w * 0.35 + l, y - h, x + w * 0.4, y - h * 0.62, x + w * 0.62, y - h * 0.72, x + w, y - h * 0.24, x + w * 0.9, y], c);
    [[52, 210], [92, 250], [212, 260], [250, 200]].forEach((q, i) => fl(q[0], 540, 34, q[1], i % 2 ? '#c8261c' : '#a81a18', i % 2 ? 8 : -6));
    [[70, 150], [116, 118], [176, 124], [226, 160]].forEach((q, i) => fl(q[0], 540, 28, q[1], i % 2 ? '#e8701c' : '#f08a24', i % 2 ? -6 : 7));
    [[88, 84], [140, 66], [194, 90], [240, 70], [52, 78]].forEach((q, i) => fl(q[0], 540, 19, q[1], i % 2 ? '#f8c83a' : '#fbe078', 3));
    [[66, 532, 150, 540], [130, 528, 240, 542]].forEach(q => { gwLine(g, q, GW_LEAD, 15); gwLine(g, q, '#5a3418', 10); });
  },
  head(g) {                              // beheaded, and still walking, the head in both hands
    gwHalo(g, 150, 190, 48, '#e8b83a', '#f8e08a');
    gwRobe(g, 150, 226, 532, ['#e8c85a', '#3a56b0', '#26397e', '#d8482e']);
    gwPane(g, [134, 206, 166, 206, 170, 232, 130, 232], '#ecd2b4'); gwOval(g, 150, 206, 16, 6, '#b8142a'); gwOval(g, 150, 206, 6, 2.6, '#f4e6d4', 1.2);
    [[132, 210, 60], [142, 210, 84], [158, 210, 70], [168, 210, 48]].forEach(q => gwBlood(g, q[0], q[1], q[2]));
    gwArm(g, [114, 248, 84, 312, 124, 340], '#3a56b0', '#ecd2b4'); gwArm(g, [186, 248, 216, 312, 176, 340], '#26397e', '#ecd2b4');
    gwFace(g, 150, 318, 28, { hair: '#8a5a2a', beard: '#6e441e', eyes: 'shut', skin: '#d8cbb4' });
    gwOval(g, 126, 336, 7, 9, '#ecd2b4', 2); gwOval(g, 174, 336, 7, 9, '#ecd2b4', 2); gwBlood(g, 142, 360, 34); gwBlood(g, 156, 360, 48);
  },
  stones(g) {                            // buried alive under stones
    gwHalo(g, 150, 252, 48, '#e8b83a', '#f6da78');
    gwArm(g, [116, 322, 76, 280, 88, 222], '#8a4aa0', '#ecd2b4'); gwArm(g, [184, 322, 224, 280, 212, 222], '#6a3480', '#ecd2b4');
    gwPane(g, [110, 312, 150, 302, 150, 420, 104, 420], '#8a4aa0'); gwPane(g, [190, 312, 150, 302, 150, 420, 196, 420], '#6a3480'); gwPane(g, [142, 304, 158, 304, 162, 420, 138, 420], '#e8c85a');
    gwFace(g, 150, 254, 29, { hair: '#d8d4cc', beard: '#ece8e0', eyes: 'open', tilt: 0.12 });
    gwBlood(g, 136, 236, 40); gwBlood(g, 164, 232, 26);
    const st = (x, y, r, k) => { const p = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + k; p.push(x + Math.cos(a) * r * (0.82 + hash2(i, k * 9 + 1) * 0.3), y + Math.sin(a) * r * (0.68 + hash2(i, k * 9 + 2) * 0.26)); } gwPane(g, p, ['#8c94a2', '#6e7684', '#a8aeb8', '#7c7468', '#5c6470'][Math.floor(k * 3) % 5]); };
    [[56, 420], [106, 408], [196, 412], [246, 424], [150, 418], [40, 478], [90, 466], [140, 470], [190, 466], [238, 480], [70, 524], [118, 522], [166, 524], [214, 526], [262, 520]].forEach((q, i) => st(q[0], q[1], 32, i * 0.73));
    [[70, 150], [116, 116], [196, 128], [238, 176], [160, 158]].forEach((q, i) => { st(q[0], q[1], 19, i * 0.9 + 4); gwLine(g, [q[0], q[1] - 26, q[0] + 2, q[1] - 46], '#cfd8ea', 2); });
  },
  skin(g) {                              // flayed, wearing his own skin over his arm like a cloak
    gwHalo(g, 150, 180, 46, '#e8b83a', '#f8e08a');
    const R = '#c2303a', D = '#8e1a26', L = '#e06a62';
    gwPane(g, [116, 230, 150, 220, 150, 330, 128, 352], R); gwPane(g, [184, 230, 150, 220, 150, 330, 172, 352], D);
    [0, 1, 2, 3].forEach(i => { gwLine(g, [124, 250 + i * 20, 144, 246 + i * 20], '#f4dccc', 3); gwLine(g, [176, 250 + i * 20, 156, 246 + i * 20], '#e8c4b4', 3); });
    gwPane(g, [128, 346, 150, 326, 172, 346, 180, 402, 150, 416, 120, 402], '#f0ead8');
    gwPane(g, [122, 400, 148, 412, 144, 532, 122, 532], R); gwPane(g, [178, 400, 152, 412, 156, 532, 178, 532], D); gwLine(g, [134, 420, 132, 522], L, 4); gwLine(g, [166, 420, 167, 522], L, 4);
    gwArm(g, [118, 242, 78, 290, 62, 236], R, L, 11); gwLine(g, [62, 232, 50, 176], GW_LEAD, 9); gwLine(g, [62, 232, 50, 176], '#d8e0ea', 5.5); gwLine(g, [56, 226, 70, 222], '#d8a830', 6);
    gwPane(g, [176, 262, 252, 266, 262, 330, 244, 420, 256, 486, 232, 470, 222, 508, 206, 440, 196, 474, 184, 380], '#efd4b6'); gwPane(g, [206, 270, 252, 266, 262, 330, 244, 420, 222, 400], '#d8b392');
    gwOval(g, 226, 322, 17, 23, '#efd4b6', 2, 0.2); gwOval(g, 219, 316, 4, 3, '#3a1418', 1.2); gwOval(g, 233, 319, 4, 3, '#3a1418', 1.2); gwOval(g, 225, 334, 5, 4.5, '#3a1418', 1.2);   // its empty face
    gwArm(g, [182, 242, 214, 282, 186, 296], D, L, 11);
    gwFace(g, 150, 182, 27, { hair: '#7e1622', skin: '#cc4246', eyes: 'open' });
    [[130, 352], [166, 356], [80, 292], [140, 532]].forEach((q, i) => gwBlood(g, q[0], q[1] - 6, 30 + i * 4));
  },
  clement(g) {                           // Clement the Simple: a beggar friar's robe, a bowl, and what lives in his head
    const T = (x, y, a, l, w, ph) => {   // a tentacle, thick at the root, curling, with pale suckers
      const pts = []; let px = x, py = y, q = a;
      for (let i = 0; i <= 12; i++) { pts.push([px, py, w * (1 - i / 13)]); q += Math.sin(i * 0.55 + ph) * 0.3; px += Math.cos(q) * l / 12; py += Math.sin(q) * l / 12; }
      const A = [], B = []; pts.forEach((p, i) => { const n = pts[Math.min(12, i + 1)], m = pts[Math.max(0, i - 1)], dx = n[0] - m[0], dy = n[1] - m[1], d = Math.hypot(dx, dy) || 1; A.push(p[0] - dy / d * p[2], p[1] + dx / d * p[2]); B.unshift(p[0] + dy / d * p[2], p[1] - dx / d * p[2]); });
      const F = A.slice(); for (let i = 0; i < B.length; i += 2) F.push(B[i], B[i + 1]);
      gwPane(g, F, ['#7a35b0', '#9a4fd0', '#5e2590'][Math.floor(ph * 2) % 3]);
      pts.forEach((p, i) => { if (i > 1 && i < 11 && i % 2 === 0) gwOval(g, p[0], p[1], p[2] * 0.42, p[2] * 0.42, '#e2b8f6', 1); });
    };
    gwHalo(g, 150, 214, 56, '#8a7ab8', '#b8a8dc');
    [[-2.95, 128, 11, 0.4], [-2.5, 142, 12, 1.1], [-2.1, 150, 12, 2.0], [-1.75, 146, 11, 2.9], [-1.35, 148, 11, 0.2], [-1.0, 150, 12, 1.4], [-0.62, 142, 12, 2.3], [-0.2, 126, 11, 3.3]].forEach(q => T(150 + Math.cos(q[0]) * 16, 200 + Math.sin(q[0]) * 14, q[0], q[1], q[2], q[3]));
    gwRobe(g, 150, 252, 526, ['#a8845a', '#8a6540', '#664626', '#e6dcc0']);
    gwPane(g, [104, 262, 126, 240, 150, 268, 174, 240, 196, 262, 172, 292, 150, 300, 128, 292], '#7a5634');
    gwLine(g, [160, 350, 166, 440], GW_LEAD, 7); gwLine(g, [160, 350, 166, 440], '#efe6cc', 4); [380, 406, 432].forEach(y => gwOval(g, 162 + (y - 380) * 0.07, y, 5, 4, '#efe6cc', 1.6));   // the knotted cord
    gwFace(g, 150, 214, 28, { hair: '#6a4a30', skin: '#dcd0c0', eyes: 'shut' });
    gwArm(g, [114, 280, 92, 336, 138, 344], '#8a6540', '#dcd0c0'); gwArm(g, [186, 280, 208, 336, 162, 344], '#664626', '#dcd0c0');
    gwPane(g, [122, 336, 178, 336, 170, 358, 150, 364, 130, 358], '#6a4022'); gwOval(g, 150, 336, 28, 6.5, '#2a1810');
    T(146, 336, -1.9, 44, 5, 0.8); T(158, 336, -1.2, 40, 5, 2.2);
    [128, 172].forEach(x => { gwPane(g, [x - 13, 524, x + 13, 524, x + 15, 538, x - 15, 538], '#dcd0c0', 2); gwLine(g, [x - 13, 530, x + 13, 530], '#5a3a20', 3); });
  },
  pair(g) {                              // the two of them: only half of it glazed so far
    const dr = [60, 250, 96, 214, 150, 206, 196, 226, 250, 250, 262, 276, 238, 292, 190, 292, 158, 310, 146, 380, 164, 470, 230, 500, 214, 530, 120, 536, 66, 500, 52, 400, 70, 330];
    gwPane(g, dr, 'rgba(20,16,40,0.9)', 4);
    gwPane(g, [96, 214, 150, 206, 146, 256, 90, 268], '#e8743a'); gwPane(g, [150, 206, 196, 226, 188, 262, 146, 256], '#d85a28'); gwPane(g, [196, 226, 250, 250, 238, 270, 188, 262], '#f08a4a');
    gwPane(g, [60, 250, 96, 214, 90, 268, 70, 330], '#b83a22'); gwPane(g, [104, 216, 88, 162, 124, 208], '#ead9b4'); gwPane(g, [130, 208, 124, 158, 150, 206], '#ead9b4');
    gwOval(g, 176, 240, 14, 13, '#fdf8ee'); gwOval(g, 180, 241, 6.5, 7.5, '#22282c', 1.4);
    gwLine(g, [146, 256, 158, 310], GW_LEAD, 3.4); gwLine(g, [90, 268, 158, 310], GW_LEAD, 3); gwLine(g, [70, 330, 146, 380], GW_LEAD, 3); gwLine(g, [52, 400, 164, 470], GW_LEAD, 3); gwLine(g, [66, 500, 146, 380], GW_LEAD, 3);
    gwPane(g, [70, 330, 90, 268, 158, 310, 146, 380], '#c84a26');
    const X = 204; gwPane(g, [X - 34, 352, X - 14, 320, X + 18, 318, X + 36, 356, X + 40, 420, X + 20, 440, X - 26, 440], '#d8521e'); gwPane(g, [X - 34, 352, X - 40, 420, X - 26, 440, X - 14, 380], '#f08038');
    gwOval(g, X, 356, 19, 26, 'rgba(24,20,44,0.95)', 3); gwLine(g, [X - 10, 350, X - 3, 352], '#8a86b0', 2); gwLine(g, [X + 4, 352, X + 11, 350], '#8a86b0', 2);   // her face is still empty
    gwPane(g, [X - 30, 440, X + 30, 440, X + 44, 536, X - 44, 536], 'rgba(20,16,40,0.9)', 3.4); gwPane(g, [X - 30, 440, X, 440, X - 4, 536, X - 44, 536], '#2f7a48'); gwLine(g, [X, 470, X + 36, 480], GW_LEAD, 3);
  }
};
// a whole window, painted once: border, ground, scene, name, and the wear of the glass
function gwPicture(kind, name, n) {
  const key = kind + name; if (gwPics[key]) return gwPics[key];
  const c = document.createElement('canvas'); c.width = 312; c.height = 612;
  const g = c.getContext('2d'), P = GW_GROUNDS[n % 3]; g.translate(6, 6);
  g.save(); gwArch(g, 0, 0, 300, 600); g.clip();
  g.fillStyle = GW_LEAD; g.fillRect(0, 0, 300, 600);
  // the ground: uneven panes
  const cols = 7, rows = 13, pt = (i, j) => [i / cols * 300 + (i % cols ? (hash2(i + n * 9, j) - 0.5) * 24 : 0), j / rows * 600 + (j % rows ? (hash2(j, i + 40 + n) - 0.5) * 26 : 0)];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) gwPane(g, [...pt(i, j), ...pt(i + 1, j), ...pt(i + 1, j + 1), ...pt(i, j + 1)], kind === 'pair' && hash2(i, j + 7) < 0.45 ? '#0c0a18' : P[Math.floor(hash2(i * 7 + n, j * 3) * 5)], 2);
  // the border: ruby, gold and white
  for (let i = 0; i < 26; i++) [[0, 16], [284, 300]].forEach((q, s) => gwPane(g, [q[0], i * 23.2, q[1], i * 23.2, q[1], (i + 1) * 23.2, q[0], (i + 1) * 23.2], ['#c22a3a', '#e8b83a', '#f0ead6', '#2a6a9a'][(i + s) % 4], 2));
  g.save(); GW_SCENES[kind](g); g.restore();
  // the name
  gwPane(g, [22, 546, 278, 546, 284, 566, 278, 590, 22, 590, 16, 566], '#efe4c2', 3); gwPane(g, [30, 552, 270, 552, 270, 584, 30, 584], '#f8f0d8', 1.4);
  g.fillStyle = '#2a1a22'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let px = 25; g.font = 'bold ' + px + 'px Georgia, serif'; while (g.measureText(name).width > 226 && px > 12) g.font = 'bold ' + (--px) + 'px Georgia, serif';
  g.fillText(name.split('').join('\u200a'), 150, 569);
  // light and wear: brighter toward the top, streaks, a pale scratch or two
  g.globalCompositeOperation = 'lighter';
  const L = g.createLinearGradient(0, 0, 220, 600); L.addColorStop(0, 'rgba(255,240,210,0.26)'); L.addColorStop(0.5, 'rgba(255,240,210,0.05)'); L.addColorStop(1, 'rgba(120,140,255,0.10)'); g.fillStyle = L; g.fillRect(0, 0, 300, 600);
  for (let i = 0; i < 34; i++) { const x = hash2(i, 51) * 300, y = hash2(i, 52) * 600; g.strokeStyle = 'rgba(255,255,255,' + (0.05 + hash2(i, 53) * 0.12) + ')'; g.lineWidth = 1 + hash2(i, 54) * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + hash2(i, 55) * 22, y - 20 - hash2(i, 56) * 40); g.stroke(); }
  g.restore();
  gwArch(g, 0, 0, 300, 600); g.strokeStyle = '#090711'; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#4a4560'; g.lineWidth = 3; g.stroke();
  return gwPics[key] = c;
}
// the way out: a whole window, and behind its lead the real sky
function gwExitPicture() {
  if (gwPics.exit) return gwPics.exit;
  const c = document.createElement('canvas'); c.width = 312; c.height = 552; const g = c.getContext('2d'); g.translate(6, 6);
  g.save(); gwArch(g, 0, 0, 300, 540); g.clip();
  const s = g.createLinearGradient(0, 0, 0, 540); s.addColorStop(0, '#060818'); s.addColorStop(0.6, '#1c1c4e'); s.addColorStop(1, '#5a4c8e'); g.fillStyle = s; g.fillRect(0, 0, 300, 540);
  for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(240,244,255,' + (0.35 + hash2(i, 3) * 0.65) + ')'; const q = i % 9 ? 1.8 : 3.2; g.fillRect(hash2(i, 1) * 300, hash2(i, 2) * 430, q, q); }
  g.fillStyle = '#f4f0dc'; g.beginPath(); g.arc(206, 130, 34, 0, 7); g.fill(); g.fillStyle = '#d8d2ba'; g.beginPath(); g.arc(196, 122, 8, 0, 7); g.arc(216, 142, 6, 0, 7); g.fill();
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(200,196,230,0.5)'; g.beginPath(); g.ellipse(30 + i * 50, 500 - i % 2 * 16, 56, 22, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#0a0812'; g.lineWidth = 4; g.beginPath();
  for (let i = 1; i < 4; i++) { g.moveTo(i * 75, 0); g.lineTo(i * 75, 540); } for (let j = 1; j < 7; j++) { g.moveTo(0, j * 78); g.lineTo(300, j * 78); } g.stroke();
  for (let i = 0; i < 24; i++) [[0, 14], [286, 300]].forEach((q, k) => gwPane(g, [q[0], i * 22.5, q[1], i * 22.5, q[1], (i + 1) * 22.5, q[0], (i + 1) * 22.5], (i + k) % 2 ? '#f6da78' : '#fff6da', 1.8));
  g.restore(); gwArch(g, 0, 0, 300, 540); g.strokeStyle = '#090711'; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#e8c85a'; g.lineWidth = 3.4; g.stroke();
  return gwPics.exit = c;
}
// the far glass: one tile of dark panes for the vault behind everything, one of the floor
function gwTile(kind) {
  const h = Math.round(kind === 'floor' ? height - retFloorY() : retFloorY()), key = kind + h; if (gwPics[key]) return gwPics[key];
  const w = 520, c = document.createElement('canvas'); c.width = w; c.height = Math.max(8, h); const g = c.getContext('2d');
  const fl = kind === 'floor', cols = fl ? 8 : 9, rows = fl ? 3 : Math.max(5, Math.round(h / 74));
  const C = fl ? ['#3a2060', '#1c3a7a', '#5a1c3c', '#14505a', '#6a5a24', '#2a2a5a'] : ['#0e1230', '#141a44', '#1a1240', '#0c1c3a', '#231444', '#101030'];
  const pt = (i, j) => { const e = i % cols === 0 ? 0 : i; return [i * w / cols + (hash2(e, j + 3) - 0.5) * 30, j / rows * h + (j % rows ? (hash2(j, e + 60) - 0.5) * h / rows * 0.6 : 0)]; };
  g.fillStyle = C[0]; g.fillRect(0, 0, w, h);
  for (let i = -1; i <= cols; i++) for (let j = 0; j < rows; j++) { const m = (i + cols) % cols; gwPane(g, [i, i + 1, i + 1, i].flatMap((a, k) => { const b = j + (k > 1 ? 1 : 0), q = pt((a + cols) % cols, b); return [q[0] + (Math.floor((a + cols) / cols) - 1) * w, q[1]]; }), C[Math.floor(hash2(m, j * 5 + (fl ? 9 : 0)) * 6)], fl ? 3 : 2.4); }
  if (fl) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 0, w, 2.5); const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(4,3,12,0.1)'); d.addColorStop(1, 'rgba(4,3,12,0.75)'); g.fillStyle = d; g.fillRect(0, 0, w, h); }
  return gwPics[key] = c;
}

// ---- the level ----
function drawGlassWorld(R, S, s) {
  const G = R.gw, W = width, H = height, gY = retFloorY(), t = G.clock, h = gwWinH(), w = h * 0.5, top = gwWinTop();
  // the vault, and light moving behind it
  const bg = gwTile('vault'), bo = (R.scroll * 0.16) % bg.width;
  for (let x = -bo; x < W; x += bg.width) ctx.drawImage(bg, Math.floor(x), 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const x = ((i * 0.41 + t * 0.0006 * (i + 1)) % 1.3 - 0.15) * W, g = ctx.createLinearGradient(x - 110, 0, x + 110, 0), c = ['120,90,255', '60,150,255', '255,90,140'][i]; g.addColorStop(0, 'rgba(' + c + ',0)'); g.addColorStop(0.5, 'rgba(' + c + ',0.13)'); g.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = g; ctx.fillRect(x - 110, 0, 220, gY); }
  ctx.restore();
  // slim windows of plain glass between the great ones
  const first = Math.floor(R.scroll * GW_WALL_K / GW_WALL_GAP) - 1;
  for (let i = first; i < first + 4 + W / GW_WALL_GAP; i++) [0.4, 0.6].forEach((q, k) => {
    const x = W * 0.75 + (i + q) * GW_WALL_GAP - R.scroll * GW_WALL_K, sw = w * 0.2, sh = h * 0.72; if (x < -60 || x > W + 60 || G.wins.some(q => Math.abs(gwWinX(q) - x) < w * 0.62)) return;
    ctx.save(); gwArch(ctx, x - sw / 2, gY * 0.5 - sh / 2, sw, sh); ctx.clip();
    for (let j = 0; j < 9; j++) { ctx.fillStyle = ['#7a1c34', '#1c4a9a', '#b8862a', '#1c6a54', '#5a2a86'][(j + i * 2 + k + 50) % 5]; ctx.fillRect(x - sw / 2, gY * 0.5 - sh / 2 + j * sh / 9, sw, sh / 9 - 2); }
    ctx.restore(); gwArch(ctx, x - sw / 2, gY * 0.5 - sh / 2, sw, sh); ctx.strokeStyle = GW_LEAD; ctx.lineWidth = 4; ctx.stroke();
  });
  // the great windows, light pouring through them onto the floor
  G.wins.forEach(q => {
    const x = gwWinX(q); if (x < -w || x > W + w) return;
    const col = ['90,140,255', '255,90,110', '90,230,180'][q.i % 3], beat = 0.8 + 0.2 * Math.sin(t * 0.03 + q.i);
    retGlow(x, gY * 0.5, h * 0.62, col, 0.3 * beat);
    ctx.drawImage(gwPicture(q.kind, q.name, q.i), x - w / 2 - w * 0.02, top - h * 0.01, w * 1.04, h * 1.02);
    gsDrawHole(q, x, top, h, w);            // it climbed out (glass-saints.js)
    q.holes.forEach(o => {               // where its glass has flown out: the dark behind
      ctx.save(); ctx.translate(x + o.dx, top + o.y * h); ctx.rotate(o.rot);
      ctx.beginPath(); o.pts.forEach((p, j) => j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = '#05040c'; ctx.fill(); ctx.strokeStyle = 'rgba(200,190,255,0.35)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    });
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, top + h * 0.6, 0, H); g.addColorStop(0, 'rgba(' + col + ',0)'); g.addColorStop(0.6, 'rgba(' + col + ',' + 0.16 * beat + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w * 0.45, top + h * 0.6); ctx.lineTo(x + w * 0.45, top + h * 0.6); ctx.lineTo(x + w * 0.2, H); ctx.lineTo(x - w * 1.1, H); ctx.fill(); ctx.restore();
  });
  // speed
  if (G.v > 3) { ctx.strokeStyle = 'rgba(220,225,255,0.17)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 14; i++) { const y = hash2(i, 41) * gY, x = W - ((R.scroll * (1.4 + hash2(i, 42)) + hash2(i, 43) * W) % (W + 200)); ctx.moveTo(x, y); ctx.lineTo(x + 40 + hash2(i, 44) * 70, y); } ctx.stroke(); }
  const fl = gwTile('floor'), fo = R.scroll % fl.width; for (let x = -fo; x < W; x += fl.width) ctx.drawImage(fl, Math.floor(x), gY);
  if (G.exit) gwDrawExit(G.exit, t);
  G.pillars.forEach(p => gwDrawPillar(p, t));
  G.hearts.forEach(q => retDrawHeart(q.x, q.y, q.t));
  if (G.saint) drawGlassSaint(G.saint, t);
  G.shards.forEach(q => gwDrawShard(q, t));
  // Cyndraxx, tumbling in at first
  if (G.tumble > 0) { ctx.save(); ctx.translate(dragon.x, dragon.y); ctx.rotate(G.tumble * G.tumble * 14); const k = 1 - 0.85 * G.tumble; ctx.scale(k, k); drawDragon(0, 0, 0); ctx.restore(); }
  else { drawDragon(dragon.x, dragon.y); if (!S) drawDragonMirror(G.mk, t); }
  drawParticles();
  gwDrawLead(G, W, H, gY, t);
  if (!S && (state === 'PLAYING' || state === 'GAMEOVER')) { if (G.saint && G.saint.st !== 'free') gsDrawBar(G.saint, W, gY); else gwDrawBar(G, W, gY); }
  if (G.say && !S && khaleesiBannerTimer <= 0) { ctx.save(); ctx.translate(0, 62); drawPoolSay({ say: G.say, clock: t }); ctx.restore(); }
  if (G.white > 0) { ctx.fillStyle = 'rgba(236,232,255,' + G.white + ')'; ctx.fillRect(0, 0, W, H); }
}
function gwDrawShard(s, t) {
  if (s.t < 0) return;
  if (s.st === 'crack') { const k = s.t / GW_CRACK; s = Object.assign({}, s, { x: s.x + Math.sin(t * 1.7) * 2.4 * k, y: s.y + Math.cos(t * 2.1) * 2 * k }); retGlow(s.x, s.y, 30, s.col, 0.7 * k); ascGlassShard(s, k, 1); return; }
  if (s.st === 'lift' || (s.st === 'row' && s.t < 62)) {
    const row = s.st === 'row', lock = row ? s.t > 34 : s.t >= GW_LOCK, dx = row ? -1 : s.ax - s.x, dy = row ? 0 : s.ay - s.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, s.t / 14);
    ctx.save(); ctx.setLineDash([9, 8]); ctx.lineDashOffset = -t * 0.9; ctx.strokeStyle = lock ? 'rgba(255,150,140,' + 0.8 * k + ')' : 'rgba(225,235,255,' + 0.5 * k + ')'; ctx.lineWidth = lock ? 2.6 : 1.7;
    ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + dx / d * width * 1.2, s.y + dy / d * width * 1.2); ctx.stroke(); ctx.restore();
    retGlow(s.x, s.y, 34, lock ? '255,110,100' : s.col, 0.6);
  } else if (s.st === 'fly') for (let i = 1; i <= 3; i++) ascGlassShard(Object.assign({}, s, { x: s.x - s.vx * i * 1.3, y: s.y - s.vy * i * 1.3 }), 0, 0.2 / i);
  ascGlassShard(s, 0.4, 1);
}
function gwDrawPillar(p, t) {
  const q = gwPillarRect(p);
  if (!p.img) {                          // a pointed spire of panes, drawn standing; hung ones are turned over
    const c = p.img = document.createElement('canvas'); c.width = Math.ceil(q.w) + 8; c.height = Math.ceil(q.h) + 6; const g = c.getContext('2d'); g.translate(4, 4);
    const w = q.w, h = q.h, n = Math.max(3, Math.round(h / 34)), tip = p.wall ? 2 : Math.min(h * 0.4, 54), C = ['#c22a3a', '#2a54b8', '#2a9a68', '#e0aa30', '#7a34b0', '#e0702a'];
    gwPane(g, [0, tip, w / 2, 0, w / 2, tip], C[p.seed % 6]); gwPane(g, [w, tip, w / 2, 0, w / 2, tip], C[(p.seed + 2) % 6]);
    for (let i = 0; i < n; i++) { const y0 = tip + (h - tip) * i / n, y1 = tip + (h - tip) * (i + 1) / n, m = w * (0.35 + hash2(i, p.seed) * 0.3), m2 = w * (0.35 + hash2(i + 1, p.seed) * 0.3); gwPane(g, [0, y0, m, y0, m2, y1, 0, y1], C[(p.seed + i * 3 + 1) % 6]); gwPane(g, [m, y0, w, y0, w, y1, m2, y1], C[(p.seed + i * 2 + 4) % 6]); }
    g.globalCompositeOperation = 'lighter'; const L = g.createLinearGradient(0, 0, w, 0); L.addColorStop(0, 'rgba(255,255,255,0.05)'); L.addColorStop(0.3, 'rgba(255,255,255,0.35)'); L.addColorStop(0.6, 'rgba(255,255,255,0)'); g.fillStyle = L; g.fillRect(2, tip, w - 4, h - tip);
  }
  retGlow(q.x + q.w / 2, q.y + q.h / 2, Math.max(q.w, q.h) * 0.8, '190,170,255', 0.22);
  ctx.save(); ctx.translate(q.x - 4, p.hang ? q.h + 4 : q.y - 4); if (p.hang) ctx.scale(1, -1); ctx.drawImage(p.img, 0, 0); ctx.restore();
}
function gwDrawExit(E, t) {
  const p = 1 + Math.sin(t * 0.08) * 0.015, w = E.w * p, h = E.h * p;
  retGlow(E.x, E.y, h * 1.1, '225,232,255', 0.55 + 0.12 * Math.sin(t * 0.1));
  ctx.drawImage(gwExitPicture(), E.x - w / 2, E.y - h / 2, w, h);
  ctx.save(); ctx.strokeStyle = 'rgba(255,232,150,' + (0.6 + 0.35 * Math.sin(t * 0.15)) + ')'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) { const x = E.x - w / 2 - 22 - i * 17 + (t * 0.7) % 17; ctx.beginPath(); ctx.moveTo(x - 7, E.y - 11); ctx.lineTo(x + 3, E.y); ctx.lineTo(x - 7, E.y + 11); ctx.stroke(); }
  ctx.restore();
}
// her magic: strips of lead creeping in from the edges, a violet light in them; the raised mirror drives them back
function gwDrawLead(G, W, H, gY, t) {
  const k = G.trap * (1 - 0.35 * G.mk); if (k < 0.03) return;
  const v = ctx.createRadialGradient(W / 2, gY / 2, Math.min(W, gY) * 0.4, W / 2, gY / 2, Math.max(W, gY) * 0.75); v.addColorStop(0, 'rgba(20,6,40,0)'); v.addColorStop(1, 'rgba(20,6,40,' + 0.6 * k + ')'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 16; i++) {
    const side = i % 4, u = (Math.floor(i / 4) + 0.5 + (hash2(i, 5) - 0.5) * 0.6) / 4, L = (46 + hash2(i, 6) * 90) * k * (0.9 + 0.1 * Math.sin(t * 0.05 + i));
    let x = side === 0 ? u * W : side === 1 ? W : side === 2 ? u * W : 0, y = side === 0 ? 0 : side === 1 ? u * gY : side === 2 ? gY : u * gY, a = [Math.PI / 2, Math.PI, -Math.PI / 2, 0][side];
    const p = [[x, y]]; for (let j = 0; j < 5; j++) { a += Math.sin(j * 1.4 + i * 2 + t * 0.012) * 0.55; x += Math.cos(a) * L / 5; y += Math.sin(a) * L / 5; p.push([x, y]); }
    const path = () => { ctx.beginPath(); p.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); };
    path(); ctx.strokeStyle = 'rgba(150,90,240,0.35)'; ctx.lineWidth = 9; ctx.stroke(); path(); ctx.strokeStyle = '#1a1626'; ctx.lineWidth = 5; ctx.stroke(); path(); ctx.strokeStyle = 'rgba(170,165,200,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
}
function gwDrawBar(G, W, gY) {
  const bw = Math.min(260, W - 60), bx = (W - bw) / 2, by = gY - 17;   // above the buttons
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 3, by - 3, bw + 6, 13); ctx.fillStyle = '#241a3c'; ctx.fillRect(bx, by, bw, 7);
  const k = gwProgress(), g = ctx.createLinearGradient(bx, 0, bx + bw, 0); ['#c22a3a', '#e0aa30', '#2a9a68', '#2a6ad0', '#8a44d0'].forEach((c, i) => g.addColorStop(i / 4, c)); ctx.fillStyle = g; ctx.fillRect(bx, by, bw * k, 7);
  ctx.fillStyle = '#ffe08a'; ctx.fillRect(bx + bw * GW_CHECKPOINT / GW_LEN - 1, by - 3, 2, 13); ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw * k - 1, by - 2, 2, 11);
}
// the fall into it: her picture swells until it is everything, and they spin away into its heart
function gwDrawSuck(A, k, t) {
  const G = A.glass; if (!G) return;
  const w = ascGlassWin(G), e = k * k, sc = 1 + e * (Math.max(width / w.w, height / w.h) * 2.4), x = G.wx + (width / 2 - G.wx) * e, y = G.wy + (height / 2 - G.wy) * e;
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(k * 9) * 0.05); ctx.scale(sc, sc); ascDrawGlassPicture(0, 0, w.w, w.h, 1, t); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';          // light and glass spiraling in
  for (let i = 0; i < 26; i++) { const q = 1 - ((k * 2.4 + i / 26) % 1), a = i * 2.4 + q * 5 + k * 6, r = q * Math.max(width, height) * 0.7; ctx.strokeStyle = 'rgba(' + ASC_GLASS_COLS[i % 6] + ',' + 0.8 * (1 - q) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r, a, a + 0.35); ctx.stroke(); }
  ctx.restore();
  const d = Math.max(0.02, 1 - k * 1.05);
  ctx.save(); ctx.translate(dragon.x + (x - dragon.x) * e, dragon.y + (y - dragon.y) * e); ctx.rotate(k * k * 16); ctx.scale(d, d); drawDragon(0, 0, 0); ctx.restore();
  if (k > 0.75) { ctx.fillStyle = 'rgba(236,232,255,' + (k - 0.75) * 4 + ')'; ctx.fillRect(0, 0, width, height); }
}
