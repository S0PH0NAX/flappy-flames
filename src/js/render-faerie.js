// render-faerie.js — drawing for faerie.js: the hidden glade by moonlight (faeTrees(): a cached treeline), the gate to
// the Fey Realm (drawFaeGate(): two living trees grown into a ring, the portal turning inside it), the fey
// (drawFey(): pixies, moths, fauns, gnomes, mushroom folk, a unicorn, a centaur, a stag lord, foxes, frogs, a snail
// rider, nymphs, hedgehogs, faerie dragons, wisps; o.back: seen from behind in the audience), the players
// (drawFaePlayer(): Oberon, Titania, Puck, Bottom, the lovers, Wall, Moon, Lion), the stage and its acts
// (drawFaeStage(), drawFaeAct()), the Feywild by day and night with the burning eye among the stars
// (drawFeywild()), the dawn flight back to the castle (drawFaeDawn()), the end cards and the painted portraits.
// Classic script: shares global scope with the other src/js/*.js files.

SPEAKERS.TITA = { name: 'TITANIA, QUEEN OF THE FEY', border: '#c77dd8', frame: '#ffe0fb', label: '#8a3a9a', portrait: () => faePortrait('TITA') };
SPEAKERS.OBER = { name: 'OBERON, KING OF THE FEY', border: '#3f9a8a', frame: '#c8fff0', label: '#1f6a5a', portrait: () => faePortrait('OBER') };
SPEAKERS.PUCK = { name: 'PUCK', border: '#6aa83a', frame: '#e0ff9a', label: '#3f6a1a', portrait: () => faePortrait('PUCK') };
SPEAKERS.BOTT = { name: 'BOTTOM THE WEAVER', border: '#a8743a', frame: '#f0d8a0', label: '#6e4410', portrait: () => faePortrait('BOTT') };
SPEAKERS.LYS = { name: 'LYSANDER', border: '#4a7ac8', frame: '#d0e4ff', label: '#2a4a8a', portrait: () => faePortrait('LYS') };

FOR_PAL.FAE = { sky: ['#101638', '#263a68', '#3a5a6a'], far: '#2a4058', mid: ['#2a2834', '#24303a', '#302a34'], canopy: ['#16302e', '#1e3e38', '#2c5448', '#0c1c1e'],
  floor: '#141f1c', moss: '#2f5a44', shaft: '190,215,255', mist: '150,190,230', blight: 0 };

// ---- little drawing helpers (local units) ----
function faeE(x, y, rx, ry, col, rot) { if (col) ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fill(); }
function faeP(pts, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); }
function faeL(pts, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); }
function faeGlow(x, y, r, rgb, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function faeWings(x, y, s, t, cols, n) {   // insect or butterfly wings behind a body
  const f = 0.55 + 0.45 * Math.abs(Math.sin(t));
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= 0.8;
  [-1, 1].forEach(sd => {
    ctx.save(); ctx.scale(sd * f, 1);
    faeE(s * 0.62, -s * 0.45, s * 0.7, s * 0.36, cols[0], -0.7);
    if (n !== 1) faeE(s * 0.5, s * 0.25, s * 0.48, s * 0.27, cols[1], 0.6);
    faeE(s * 0.74, -s * 0.55, s * 0.28, s * 0.14, cols[2], -0.7);
    ctx.restore();
  });
  ctx.restore();
}

// ---- the fey: feet at (x, y), facing right (face -1 flips), about 45 units tall ----
function drawFey(kind, x, y, sc, o) {
  const t = (o.t || 0) + (o.ph || 0) * 40, v = Math.floor(o.ph || 0), back = !!o.back, hop = (o.cheer || 0) * Math.abs(Math.sin(t * 0.16)) * 7;
  const w = o.walk ? Math.sin(t * 0.17) : 0, up = o.cheer > 0.15 ? 1 : 0;
  const eye = (ex, ey, r, col) => { if (!back) faeE(ex, ey, r || 1.1, r || 1.1, col || '#14101c'); };
  const legs = (col, x0, x1, top, wd) => { faeL([x0, top, x0 + w * 4, 0], col, wd); faeL([x1, top, x1 - w * 4, 0], col, wd); };
  const arms = (col, sy, wd) => { const s2 = Math.sin(t * 0.3) * 2; if (up) { faeL([-5, sy, -11, sy - 11 + s2], col, wd); faeL([5, sy, 11, sy - 11 - s2], col, wd); } else { faeL([-5, sy, -7 - w * 3, sy + 10], col, wd); faeL([5, sy, 7 + w * 3, sy + 10], col, wd); } };
  ctx.save();
  ctx.translate(x, y - hop); ctx.scale(sc * (o.face < 0 ? -1 : 1), sc);
  if (kind === 'wisp') {
    for (let i = 0; i < 3; i++) { const a = t * 0.03 + i * 2.1, wx = Math.cos(a) * 14, wy = -44 + Math.sin(a * 1.4) * 12; faeGlow(wx, wy, 16, ['150,230,255', '255,220,150', '220,170,255'][i], 0.8); faeE(wx, wy, 2.4, 2.4, '#ffffff'); }
  } else if (kind === 'pixie') {
    const P = [['#ff9ed0', '#ffd6ec', '#c2407a'], ['#9ad8ff', '#d8f2ff', '#2f6ab0'], ['#c8ff9a', '#f0ffd8', '#4a8a2a']][v % 3];
    const by = -38 + Math.sin(t * 0.07) * 5;
    ctx.translate(0, by);
    faeGlow(0, 0, 24, '255,240,200', 0.35);
    faeWings(0, -4, 17, t * 0.5, [P[0], P[0], P[1]]);
    faeL([-1.5, 8, -3, 17], '#f0c8a8', 2); faeL([1.5, 8, 2, 18], '#f0c8a8', 2);
    faeP([-3, -3, 3, -3, 6, 10, 0, 8, -6, 10], P[2]);
    arms('#f0c8a8', -2, 1.7);
    faeE(0, -8, 4.6, 4.8, '#f4d2b4'); faeE(0, -11, 5.2, 3.4, ['#e8b33a', '#f2f2ff', '#b8431f'][v % 3]); if (back) faeE(0, -8.5, 4.9, 4.9, ['#e8b33a', '#f2f2ff', '#b8431f'][v % 3]);
    eye(1, -7.5); eye(3.4, -7.5);
  } else if (kind === 'moth') {
    faeWings(0, -24, 23, t * 0.05, ['#b89a6a', '#8a6a48', '#f0e0b0']);
    [-1, 1].forEach(sd => { faeE(sd * 14, -34, 3.2, 3.2, '#5a3a5a'); faeE(sd * 14, -34, 1.4, 1.4, '#ffd27a'); });
    legs('#6a5238', -3, 3, -10, 2.6); faeE(0, -17, 7, 10, '#d8c8a4'); faeE(0, -26, 8, 4, '#f6ecd0'); arms('#b8a078', -21, 2);
    faeE(0, -33, 6.5, 6, '#e8dcc0'); eye(0.5, -33, 1.9, '#2a1a3a'); eye(5, -33, 1.9, '#2a1a3a');
    [-1, 1].forEach(sd => { faeL([sd * 2, -38, sd * 6, -46, sd * 11, -48], '#8a6a48', 1.6); faeL([sd * 5, -44, sd * 9, -43], '#8a6a48', 1); });
  } else if (kind === 'faun') {
    legs('#7a4a2a', -4, 4, -18, 4.5); faeE(-4 + w * 4, -1, 3, 1.8, '#2a1a12'); faeE(4 - w * 4, -1, 3, 1.8, '#2a1a12'); faeE(0, -19, 7.5, 5.5, '#8a5632');
    faeP([-6, -34, 6, -34, 5, -18, -5, -18], '#d8a074'); faeP([-7, -34, -2, -34, 6, -20, 1, -18], '#4a8a3a');
    if (up || back) arms('#d8a074', -32, 2.8);
    else { faeL([-4, -32, 5, -28, 8, -36], '#d8a074', 2.8); for (let i = 0; i < 4; i++) faeL([7 + i * 1.8, -39, 7 + i * 1.8, -32 + i], '#e8d09a', 1.5); }
    faeE(0, -40, 5.6, 6, '#e0ac80'); faeE(0, -43, 6.6, 4, '#5a3018'); if (back) faeE(0, -40, 6, 6, '#5a3018');
    faeL([-3, -45, -6, -51, -10, -50], '#e8dcc0', 2.2); faeL([3, -45, 6, -51, 10, -50], '#e8dcc0', 2.2);
    faeP([2, -35, 6, -35, 4, -30], back ? 'rgba(0,0,0,0)' : '#5a3018'); eye(1.5, -40); eye(4.6, -40);
  } else if (kind === 'gnome') {
    legs('#4a3a2a', -3, 3, -7, 4); faeE(0, -13, 8, 9, ['#3a6ab0', '#8a3a6a', '#3f7a3a'][v % 3]); faeL([-8, -12, 8, -12], '#3a2414', 2); if (!back) faeE(1, -12, 1.6, 1.6, '#f1c40f');
    arms('#d8a880', -17, 2.6); faeE(0, -23, 6, 5.6, '#eabf98');
    if (!back) { faeP([-5, -22, 7, -22, 3, -9], '#f2f0ea'); faeE(5, -23, 2, 1.7, '#e08a7a'); eye(1, -25); eye(4.6, -25.6); }
    faeP([-8, -26, 8, -26, 2 + Math.sin(t * 0.06) * 2, -46], ['#d03a3a', '#e0a020', '#7a4ac0'][v % 3]);
  } else if (kind === 'shroom') {
    legs('#e0d4bc', -3, 3, -6, 4); faeP([-6, -24, 6, -24, 8, -5, -8, -5], '#f0e6d2'); arms('#f0e6d2', -17, 3);
    ctx.fillStyle = '#c03a4a'; ctx.beginPath(); ctx.ellipse(0, -24, 17, 15, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); faeE(0, -24, 17, 3, '#e8d4c0');
    [[-9, -30, 2.6], [1, -35, 3], [9, -29, 2.2]].forEach(q => faeE(q[0], q[1], q[2], q[2] * 0.8, '#fff4e4')); faeGlow(0, -22, 20, '255,170,150', 0.18);
    eye(0, -18, 1.4); eye(4.6, -18, 1.4); if (!back) faeL([1, -14, 2.5, -13, 4, -14], '#7a4a3a', 1);
  } else if (kind === 'unicorn' || kind === 'centaur') {
    const uni = kind === 'unicorn', col = uni ? '#f2f0ff' : '#8a5632', dk = uni ? '#c8c2e8' : '#5e3820', mane = uni ? '#c9a2ff' : '#3a2010';
    if (uni) faeGlow(4, -30, 40, '220,210,255', 0.35);
    faeL([-15, -24, -20 - w * 5, 0], dk, 4); faeL([9, -24, 12 + w * 6, 0], dk, 4); faeL([-12, -24, -11 + w * 5, 0], col, 4.4); faeL([12, -24, 10 - w * 6, 0], col, 4.4);
    faeE(-1, -27, 17, 8.5, col); ctx.strokeStyle = mane; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-17, -30); ctx.quadraticCurveTo(-26, -26, -24 + Math.sin(t * 0.06) * 3, -9); ctx.stroke();
    if (uni) {
      faeP([6, -31, 15, -25, 24, -45, 17, -49], col); faeE(22, -47, 7.5, 4.4, col, 0.45); faeP([15, -50, 18, -51, 16, -57], col);
      faeP([19, -51, 22, -50, 27, -66], '#ffd766'); faeGlow(25, -60, 12, '255,230,150', 0.6);
      ctx.strokeStyle = mane; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(17, -51); ctx.quadraticCurveTo(7, -44, 5, -32); ctx.stroke(); eye(22, -48, 1.2);
    } else {
      faeP([7, -48, 18, -48, 17, -26, 8, -26], '#c88a5a'); ctx.save(); ctx.translate(12, -14); arms('#c88a5a', -31, 3); ctx.restore();
      faeE(13, -54, 5.4, 6, '#d89a6a'); faeE(12, -56, 6.4, 5, mane); if (!back) faeE(15, -53, 4, 4.4, '#d89a6a'); eye(15.5, -54); eye(18, -54);
      for (let i = 0; i < 4; i++) faeE(8 + i * 3.4, -60 + (i % 2), 1.8, 1.8, ['#ff8ab0', '#ffffff', '#ffd23f', '#a8d8ff'][i]);
    }
  } else if (kind === 'drake') {        // a faerie dragon with butterfly wings
    ctx.translate(0, -44 + Math.sin(t * 0.06) * 6);
    faeWings(-2, -2, 18, t * 0.22, ['#7ae0d0', '#b07af0', '#f8ffd0']);
    ctx.strokeStyle = '#3fa88a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-5, 3); ctx.quadraticCurveTo(-17, 10, -22, Math.sin(t * 0.1) * 5); ctx.stroke();
    faeE(0, 1, 8, 5.2, '#4fc09a', -0.2); faeE(9, -5, 5.6, 4.4, '#6ad8ae'); faeE(14, -3.6, 3.2, 2.4, '#6ad8ae'); faeL([7, -9, 4, -14], '#f0e0a0', 1.6); faeL([10, -9, 9, -14], '#f0e0a0', 1.6); eye(10.5, -6, 1.5);
  } else if (kind === 'fox') {
    ctx.strokeStyle = '#d8702a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6, -10); ctx.quadraticCurveTo(-18, -8, -17, -22); ctx.stroke(); faeE(-17, -24, 3.4, 4, '#fff4e4');
    legs('#3a2420', -3, 3, -11, 3.6); faeP([-7, -28, 7, -28, 8, -9, -8, -9], '#2f5a7a'); faeL([0, -27, 0, -10], '#e8c55a', 1.2); arms('#c86424', -24, 3);
    faeE(0, -34, 7, 6.4, '#e07a30'); faeP([-6, -37, -1, -39, -5, -47], '#e07a30'); faeP([1, -39, 6, -37, 5, -47], '#e07a30');
    if (!back) { faeP([2, -37, 13, -31, 2, -29], '#fff4e4'); faeE(13, -31.5, 1.5, 1.3, '#1a1014'); } eye(3.4, -35.4, 1.2);
  } else if (kind === 'frog') {
    faeL([-6, -8, -12, -4, -9, 0], '#4a8a3a', 4); faeL([6, -8, 12, -4, 9, 0], '#4a8a3a', 4); faeE(0, -13, 9, 10, '#5aa044'); if (!back) faeE(1, -11, 6, 7.5, '#d8ecaa');
    faeP([-9, -19, -3, -20, -4, -5, -9, -7], '#a83a5a'); faeP([9, -19, 4, -20, 5, -5, 9, -7], '#a83a5a'); arms('#5aa044', -17, 2.6);
    faeE(0, -25, 9.5, 6.4, '#64b04c'); faeE(-5, -31, 3.6, 3.6, '#64b04c'); faeE(5, -31, 3.6, 3.6, '#64b04c');
    if (!back) { faeE(-5, -31, 2.3, 2.3, '#fff0a0'); faeE(5, -31, 2.3, 2.3, '#fff0a0'); faeL([-6, -23, 0, -21.4, 6, -23], '#2a5a22', 1.1); } eye(-5, -31, 1.1); eye(5, -31, 1.1);
    faeE(0, -35, 8, 1.8, '#26202c'); faeP([-5, -35, 5, -35, 6, -46, -6, -46], '#26202c'); faeP([-5.2, -37, 5.2, -37, 5.4, -39, -5.4, -39], '#d03a5a');
  } else if (kind === 'snail') {
    faeP([-20, 0, 22, 0, 24, -6, 12, -8, -14, -5], '#c8b08a'); faeL([19, -5, 23, -17], '#c8b08a', 6); faeL([22, -19, 20, -27], '#c8b08a', 1.6); faeL([25, -18, 28, -26], '#c8b08a', 1.6); faeE(20, -28, 1.7, 1.7, '#14101c'); faeE(28, -27, 1.7, 1.7, '#14101c');
    faeE(-2, -17, 15, 14, '#8a5aa8'); ctx.strokeStyle = '#e0b8f0'; ctx.lineWidth = 2; ctx.beginPath(); for (let a = 0; a < 13; a += 0.4) ctx.lineTo(-2 + Math.cos(a) * a, -17 + Math.sin(a) * a * 0.95); ctx.stroke();
    ctx.save(); ctx.translate(-2, -30); ctx.scale(0.62, 0.62); faeP([-6, 0, 6, 0, 4, -14, -4, -14], '#3f8a5a'); arms('#e8c0a0', -12, 2.6); faeE(0, -19, 5.4, 5.4, '#f0cca8'); faeP([-6, -21, 6, -21, 0, -33], '#7ac04a'); eye(1.5, -19); eye(4.4, -19); ctx.restore();
    faeL([22, -17, 34, -23, 34, -17], '#4a3a2a', 1.4); faeGlow(34, -13, 16, '255,220,130', 0.8); faeE(34, -14, 2.6, 3.2, '#fff0b0');
  } else if (kind === 'nymph') {
    ctx.translate(0, Math.sin(t * 0.04) * 2); faeGlow(0, -24, 34, '120,220,255', 0.3); ctx.globalAlpha *= 0.9;
    ctx.fillStyle = '#4aa8d8'; ctx.beginPath(); ctx.moveTo(-5, -32); ctx.quadraticCurveTo(-4, -14, -13 + Math.sin(t * 0.05) * 2, 0); ctx.quadraticCurveTo(0, -4, 13 + Math.sin(t * 0.05 + 1) * 2, 0); ctx.quadraticCurveTo(4, -14, 5, -32); ctx.closePath(); ctx.fill();
    arms('#a8e4f4', -30, 2.4); ctx.strokeStyle = '#2a6ab0'; ctx.lineWidth = 4; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 3, -42); ctx.quadraticCurveTo(sd * 10, -32, sd * 7 + Math.sin(t * 0.05 + sd) * 3, -18); ctx.stroke(); });
    faeE(0, -39, 5, 5.6, '#b8ecf8'); faeE(0, -42.5, 5.8, 3.6, '#2a6ab0'); if (back) faeE(0, -39.5, 5.6, 5.8, '#2a6ab0'); faeE(-4, -44, 2.2, 2.2, '#ffd0e8'); eye(1, -39); eye(4, -39);
  } else if (kind === 'hedgehog') {
    legs('#6a4a34', -4, 4, -5, 3.4); ctx.fillStyle = '#5a4030'; ctx.beginPath();
    for (let i = 0; i <= 14; i++) { const a = Math.PI * (0.35 + i / 14 * 1.15), r = i % 2 ? 17 : 12; ctx.lineTo(-1 + Math.cos(a) * r * 0.85, -14 - Math.sin(a - Math.PI) * -r + (a > Math.PI ? 0 : 0)); } ctx.closePath(); ctx.fill();
    faeE(0, -13, 9, 10, back ? '#5a4030' : '#d8b48a'); if (!back) { faeP([5, -19, 15, -14, 5, -11], '#d8b48a'); faeE(15, -14, 1.6, 1.5, '#1a1014'); }
    if (back) for (let i = 0; i < 9; i++) faeL([-6 + (i % 3) * 6, -20 + Math.floor(i / 3) * 6, -6 + (i % 3) * 6, -24 + Math.floor(i / 3) * 6], '#a88a68', 1.4);
    arms('#b8906a', -13, 2.4); eye(5, -18, 1.2); faeE(-1, -26, 4, 2, '#c03a3a'); faeL([-1, -27, 1, -31], '#3f7a3a', 1.2);
  } else if (kind === 'stag') {
    legs('#4a3424', -3.5, 3.5, -14, 4); faeP([-8, -42, 8, -42, 11, -8, -11, -8], '#2f5a48'); faeP([-8, -42, 8, -42, 9, -34, -9, -34], '#8a6a44'); arms('#8a6242', -38, 3.2); if (!back) faeE(0, -32, 2, 2, '#f1c40f');
    faeP([-4, -44, 4, -44, 4, -38, -4, -38], '#9a7048'); faeE(1, -49, 5.6, 6, '#a87a50'); if (!back) { faeP([2, -51, 11, -46, 3, -43], '#c8a078'); faeE(11, -46, 1.5, 1.3, '#1a1014'); }
    faeE(-6, -52, 3.4, 1.7, '#9a7048', 0.5); [-1, 1].forEach(sd => { faeL([sd * 2, -54, sd * 6, -61, sd * 5, -69], '#e8dcc0', 2); faeL([sd * 5, -60, sd * 12, -64, sd * 13, -70], '#e8dcc0', 1.7); faeL([sd * 5.6, -64, sd * 1, -68], '#e8dcc0', 1.4); }); eye(3.4, -50, 1.2);
  }
  ctx.restore();
}

// ---- the players: people about 60 units tall, feet at (x, y) ----
// o: col, trim, skin, hair, gown, long (hair), wings (colors), crown, head, arm (0..1 raised), walk, lie, bow, prop, t, ph, face
const FAE_CAST = {
  ober: { col: '#1f5a52', trim: '#b8f0d8', skin: '#c8a88a', hair: '#1c2a2a', crown: 'antler', cape: '#143a44', wings: ['#3f9a9a', '#2a6a8a', '#c8fff0'], long: true },
  tita: { col: '#b060c8', trim: '#ffe0fb', skin: '#f2d4cc', hair: '#cdb2ee', crown: 'flower', gown: true, wings: ['#f0a8e8', '#a8b8ff', '#fff6ff'], long: true },
  puck: { col: '#5a8a2a', trim: '#e0ff9a', skin: '#c88a5a', hair: '#8a3a1a', crown: 'horns', wings: null, small: true },
  bott: { col: '#8a5a32', trim: '#e8c88a', skin: '#e0ac84', hair: '#4a3020' },
  lys: { col: '#3a62b0', trim: '#f0d890', skin: '#eabf98', hair: '#6a4420' },
  herm: { col: '#c84a5a', trim: '#ffe0c8', skin: '#e0ac84', hair: '#2a1a1a', gown: true, long: true },
  dem: { col: '#7a3a8a', trim: '#f0d890', skin: '#d8a074', hair: '#d8a040' },
  hel: { col: '#3f9a7a', trim: '#f4ffd8', skin: '#f4d2b4', hair: '#f0c850', gown: true, long: true },
  thisbe: { col: '#e8e0d0', trim: '#d86a8a', skin: '#d8a074', hair: '#d8b040', gown: true, long: true, beard: true },
  lion: { col: '#b8863a', trim: '#8a5a1a', skin: '#d8a050', hair: '#8a4a1a', head: 'lion' },
  moon: { col: '#d8d8e8', trim: '#8a8aa8', skin: '#e0ac84', hair: '#8a8a8a', prop: 'lantern' },
  wall: { col: '#8a8078', trim: '#6a6058', skin: '#e0ac84', hair: '#5a4030', head: 'wall' }
};
function drawFaePlayer(who, x, y, sc, o) {
  const C = FAE_CAST[who], t = (o.t || 0) + (o.ph || 0) * 30, w = o.walk ? Math.sin(t * 0.2) : 0, arm = o.arm || 0;
  const head = o.head || C.head;
  if (C.small) sc *= 0.8;
  ctx.save();
  ctx.translate(x, y); ctx.scale(sc * (o.face < 0 ? -1 : 1), sc);
  if (o.lie) { ctx.translate(-26, -6); ctx.rotate(Math.PI / 2 * o.lie); ctx.translate(0, 0); }
  if (C.wings) faeWings(0, -38, who === 'ober' ? 25 : 28, t * 0.04, C.wings);
  if (C.cape) faeP([-8, -44, 6, -44, 10, -2, -17 + Math.sin(t * 0.05) * 2, -1], C.cape);
  if (C.long) { ctx.fillStyle = C.hair; ctx.beginPath(); ctx.moveTo(-6, -54); ctx.quadraticCurveTo(-12, -40, -9 + Math.sin(t * 0.05) * 1.5, -28); ctx.lineTo(3, -34); ctx.lineTo(5, -54); ctx.closePath(); ctx.fill(); }
  if (head === 'wall') { faeP([-13, -46, 13, -46, 13, -6, -13, -6], '#9a8a7a'); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = (r + c) % 2 ? '#86766a' : '#a89888'; ctx.fillRect(-13 + c * 8.8, -46 + r * 8, 8, 7); } }
  if (!C.gown) { faeL([-3.5, -20, -4 + w * 5, -1], lerpHex(C.col, 0.45), 5); faeL([3.5, -20, 4 - w * 5, -1], lerpHex(C.col, 0.45), 5); }
  if (head !== 'wall') {
    if (C.gown) { ctx.fillStyle = C.col; ctx.beginPath(); ctx.moveTo(-6, -44); ctx.lineTo(6, -44); ctx.lineTo(5, -28); ctx.quadraticCurveTo(13, -12, 13 + w * 2, 0); ctx.lineTo(-13 + w * 2, 0); ctx.quadraticCurveTo(-12, -14, -5, -28); ctx.closePath(); ctx.fill(); faeL([-12 + w * 2, -1.5, 12 + w * 2, -1.5], C.trim, 2); }
    else faeP([-7.5, -44, 7.5, -44, 8.5, -17, -8.5, -17], C.col);
    faeL([-6, -28, 6, -28], C.trim, 2); faeL([-4, -43, 0, -39, 4, -43], C.trim, 1.6);
  }
  // arms: hanging, or raised as arm grows
  const s2 = Math.sin(t * 0.12) * 2 * arm;
  [-1, 1].forEach(sd => { const ex = sd * (10 + arm * 3), ey = -33 - arm * 9, hx = sd * (9 + arm * 8), hy = -24 - arm * 32 + s2 * sd; faeL([sd * 7, -42, ex, ey], C.col, 4.4); faeL([ex, ey, hx, hy], C.skin, 3); });
  // the head
  const hy = -51;
  if (head === 'donkey') {
    faeE(0, hy, 7, 7.6, '#8a8088'); faeE(7.5, hy + 3.5, 7.6, 4.8, '#a89ea4', 0.35); faeE(12.5, hy + 5.5, 3.6, 3.6, '#cfc6c8'); faeE(13.6, hy + 4.6, 0.8, 0.8, '#2a2028');
    const e = Math.sin(t * 0.1) * 0.15; ctx.save(); ctx.translate(-2, hy - 6); ctx.rotate(-0.25 + e); faeE(0, -8, 3, 9.5, '#8a8088'); faeE(0.6, -7.4, 1.5, 7, '#e0b0b8'); ctx.restore(); ctx.save(); ctx.translate(3.5, hy - 6); ctx.rotate(0.35 - e); faeE(0, -8, 3, 9.5, '#8a8088'); faeE(0.6, -7.4, 1.5, 7, '#e0b0b8'); ctx.restore();
    faeE(4.4, hy - 1.6, 2, 2.2, '#ffffff'); faeE(5, hy - 1.4, 1.1, 1.3, '#14101c'); faeP([-6, hy - 6, 1, hy - 9, -5, hy + 6], '#3a3038');
  } else {
    if (head === 'lion') for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; faeE(Math.cos(a) * 8, hy + Math.sin(a) * 8, 4.2, 4.2, i % 2 ? '#8a4a1a' : '#a85a22'); }
    faeE(0, hy, 6, 7, C.skin); if (who === 'ober' || who === 'tita' || who === 'puck') faeP([-4, hy - 1, -12, hy - 6, -5, hy + 3], C.skin);
    if (head !== 'lion') { ctx.fillStyle = C.hair; ctx.beginPath(); ctx.ellipse(-0.6, hy - 2.4, 6.8, 5.8, 0, Math.PI * 0.95, Math.PI * 1.98); ctx.closePath(); ctx.fill(); }
    if (o.sleep) { faeL([1, hy, 2.6, hy + 0.6], '#3a2a2a', 1); faeL([4, hy, 5.4, hy + 0.6], '#3a2a2a', 1); } else { faeE(1.8, hy, 1, 1.3, '#1a1424'); faeE(4.8, hy, 1, 1.3, '#1a1424'); }
    faeL([2, hy + 3.6, 3.4, hy + 4.3, 5, hy + 3.6], '#9a4a4a', 0.9);
    if (who === 'ober' || C.beard) faeP([-1, hy + 4.6, 6, hy + 4.6, 3.4, hy + 12], C.hair);
  }
  if (C.crown === 'antler') { [-1, 1].forEach(sd => { faeL([sd * 3, hy - 7, sd * 8, hy - 15, sd * 7, hy - 24], '#f0e6c8', 2); faeL([sd * 7.6, hy - 14, sd * 14, hy - 19], '#f0e6c8', 1.7); faeL([sd * 7.4, hy - 18, sd * 2.5, hy - 22], '#f0e6c8', 1.5); }); faeL([-6.5, hy - 5.4, 6.5, hy - 5.4], '#7dffd0', 2); faeGlow(0, hy - 18, 14, '125,255,208', 0.3); }
  if (C.crown === 'flower') { for (let i = 0; i < 6; i++) faeE(-7 + i * 2.9, hy - 6 - Math.sin(i / 5 * Math.PI) * 2.6, 2.3, 2.3, ['#ff8ac0', '#ffffff', '#ffe27a'][i % 3]); faeGlow(0, hy - 16, 14, '255,200,255', 0.3); }
  if (C.crown === 'horns') { faeL([-3, hy - 6, -5, hy - 11], '#f0e0b0', 2); faeL([3, hy - 6, 5, hy - 11], '#f0e0b0', 2); faeE(-5, hy - 5, 3, 1.5, '#7ac04a', 0.5); faeE(5, hy - 6, 3, 1.5, '#7ac04a', -0.5); }
  if (C.prop === 'lantern') { faeL([17, -56, 17, -50], '#3a2a1a', 1.4); faeE(17, -46, 5, 5, '#fff4c0'); faeGlow(17, -46, 26, '255,240,190', 0.7); }
  if (o.prop === 'sword') { faeL([17, -56, 34, -66], '#c8d0d8', 2.4); faeL([15, -60, 19, -52], '#8a6a2a', 2.4); }
  if (o.prop === 'flower') { faeE(17, -59, 4, 4, '#9a4af0'); faeE(17, -59, 1.6, 1.6, '#ffe27a'); faeGlow(17, -59, 15, '190,110,255', 0.7); }
  ctx.restore();
}
function lerpHex(c, k) { return lerpColor(c, '#000000', k); }

// ---- the glade ----
let faeTreeCache = null;
function faeTrees() {              // two rows of round treetops against the sky, painted once
  const gY = forFloorY(), id = width + 'x' + height;
  if (faeTreeCache && faeTreeCache.id === id) return faeTreeCache;
  const TW = Math.ceil(width * 2.2), rows = [0, 1].map(r => {
    const c = document.createElement('canvas'); c.width = TW; c.height = gY; const g = c.getContext('2d');
    const base = r ? '#132a30' : '#1c3a48', lit = r ? '#1d3e3e' : '#2a5060', n = Math.ceil(TW / (r ? 46 : 34));
    for (let i = 0; i < n; i++) {
      const x = i * TW / n, h = gY * (r ? 0.2 + forRand(i, 71) * 0.16 : 0.34 + forRand(i, 72) * 0.17), rad = (r ? 34 : 26) + forRand(i, 73) * 18;
      [0, TW, -TW].forEach(o => {
        const X = x + o; if (X < -90 || X > TW + 90) return;
        g.fillStyle = base; g.fillRect(X - 5, gY - h, 10, h);
        for (let k = 0; k < 7; k++) { g.fillStyle = k > 4 ? lit : base; g.beginPath(); g.arc(X + (forRand(i, k + 80) - 0.5) * rad * 1.6 - (k > 4 ? 6 : 0), gY - h + (forRand(i, k + 90) - 0.3) * rad * 1.2, rad * (k > 4 ? 0.34 : 0.62), 0, Math.PI * 2); g.fill(); }
        g.fillStyle = base; g.fillRect(X - rad, gY - h * 0.62, rad * 2, h);
      });
    }
    return c;
  });
  faeTreeCache = { id: id, rows: rows };
  return faeTreeCache;
}
function faeMix(a, b, k) { return k <= 0 ? a : lerpColor(a, b, Math.min(1, k)); }
function drawFaeSky(S, t) {
  const gY = forFloorY(), W = width, d = S.dawn, cam = faeCam();
  const sky = ctx.createLinearGradient(0, 0, 0, gY);
  sky.addColorStop(0, faeMix('#0d1230', '#3a4a80', d)); sky.addColorStop(0.55, faeMix('#24386a', '#c88a9a', d)); sky.addColorStop(1, faeMix('#4a6a88', '#ffd09a', d));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, gY + 4);
  for (let i = 0; i < 70; i++) { const tw = 0.45 + 0.4 * Math.sin(t * 0.04 + i * 1.7); ctx.fillStyle = 'rgba(255,255,255,' + tw * (1 - d) + ')'; const r = forRand(i, 3) < 0.15 ? 2 : 1; ctx.fillRect(forRand(i, 1) * W, forRand(i, 2) * gY * 0.6, r, r); }
  const mx = W * 0.74 - cam * 0.08, my = gY * 0.2;
  faeGlow(mx, my, 130, '190,210,255', 0.45 * (1 - d * 0.7));
  ctx.globalAlpha = 1 - d * 0.6; faeE(mx, my, 27, 27, '#f4f2e2'); faeE(mx - 8, my - 5, 6, 5, '#dcdac8'); faeE(mx + 7, my + 8, 4, 3.4, '#dcdac8'); faeE(mx + 9, my - 9, 3, 3, '#dcdac8'); ctx.globalAlpha = 1;
  const T = faeTrees();
  forTile(T.rows[0], cam * 0.3, 0); forTile(T.rows[1], cam * 0.55, 0);
  const haze = ctx.createLinearGradient(0, gY * 0.6, 0, gY);
  haze.addColorStop(0, 'rgba(150,190,230,0)'); haze.addColorStop(1, 'rgba(150,190,230,0.22)');
  ctx.fillStyle = haze; ctx.fillRect(0, gY * 0.6, W, gY * 0.4);
}
function drawFaeFireflies(t, n, night) {
  const gY = forFloorY();
  for (let i = 0; i < n; i++) {
    const x = ((forRand(i, 21) * (width + 60) + Math.sin(t * 0.008 + i) * 40 - faeCam() * (0.7 + forRand(i, 24) * 0.4)) % (width + 60) + width + 60) % (width + 60) - 30, y = gY * (0.35 + forRand(i, 22) * 0.65) + Math.sin(t * 0.013 + i * 2) * 18;
    const a = Math.max(0, Math.sin(t * 0.035 + i * 2.3)) * (night === undefined ? 1 : night);
    if (a > 0.05) { faeGlow(x, y, 9, i % 3 ? '220,255,140' : '160,230,255', a * 0.6); ctx.fillStyle = 'rgba(255,255,230,' + a + ')'; ctx.fillRect(x - 1, y - 1, 2, 2); }
  }
}
// the gate: two living trees bent into a ring, with the Fey Realm turning inside it when it is open (k 0..1)
function drawFaeGate(k, t) {
  const G = faeGateGeom(), x = G.x, y = G.y, rx = G.rx, ry = G.ry, gY = G.gY;
  if (x + rx * 1.8 < 0 || x - rx * 1.8 > width) return;
  if (k > 0) {
    faeGlow(x, y, ry * 2.1, '190,140,255', 0.5 * k);
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx * 0.93, ry * 0.95, 0, 0, Math.PI * 2); ctx.clip(); ctx.globalAlpha = k;
    const g = ctx.createLinearGradient(0, y - ry, 0, y + ry);
    g.addColorStop(0, '#6a4ac0'); g.addColorStop(0.45, '#e8a0e0'); g.addColorStop(0.7, '#ffe6c0'); g.addColorStop(1, '#7ad8c0');
    ctx.fillStyle = g; ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    faeE(x - rx * 0.5, y + ry * 0.85, rx * 0.9, ry * 0.4, '#5ab8a8'); faeE(x + rx * 0.6, y + ry * 0.95, rx * 0.9, ry * 0.42, '#3f9a90');   // the hills beyond
    faeE(x + rx * 0.35, y - ry * 0.42, rx * 0.16, rx * 0.16, '#fff6e0');
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {        // light winding in toward the middle
      ctx.strokeStyle = ['rgba(255,210,255,', 'rgba(170,240,255,', 'rgba(255,245,190,'][i % 3] + 0.3 + ')'; ctx.lineWidth = 2 + i % 3; ctx.beginPath();
      for (let a = 0; a < 2.4; a += 0.2) { const q = 1 - a * 0.36, an = a * 1.6 + i * 0.9 + t * 0.018; ctx.lineTo(x + Math.cos(an) * rx * q, y + Math.sin(an) * ry * q); } ctx.stroke();
    }
    ctx.restore();
  } else if (k <= 0) { ctx.fillStyle = 'rgba(10,16,30,0.35)'; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.93, ry * 0.95, 0, 0, Math.PI * 2); ctx.fill(); }
  // the living wood: three stems twisted round each other
  for (let m = 0; m < 3; m++) {
    ctx.strokeStyle = ['#2c2026', '#5a4238', '#7a5e48'][m]; ctx.lineWidth = [17, 11, 5][m] * (rx / 100) + 2; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const a = Math.PI * 0.5 + 0.42 + (Math.PI * 2 - 0.84) * i / 60, q = 1.04 + Math.sin(i * 0.7 + m * 2.1) * 0.045; ctx.lineTo(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); } ctx.stroke();
  }
  [-1, 1].forEach(sd => { for (let r = 0; r < 3; r++) { ctx.strokeStyle = r ? '#5a4238' : '#2c2026'; ctx.lineWidth = 9 - r * 2; ctx.beginPath(); ctx.moveTo(x + sd * rx * 0.46, y + ry * 0.88); ctx.quadraticCurveTo(x + sd * rx * (0.75 + r * 0.12), gY - 4, x + sd * rx * (0.95 + r * 0.22), gY + 8 - r * 2); ctx.stroke(); } });
  for (let i = 0; i < 22; i++) {          // leaves and flowers that bloom as it opens
    const a = Math.PI * (0.85 + i / 21 * 1.3), q = 1.08 + forRand(i, 61) * 0.16, lx = x + Math.cos(a) * rx * q, ly = y + Math.sin(a) * ry * q, r = 7 + forRand(i, 62) * 7;
    faeE(lx, ly, r, r * 0.7, i % 2 ? '#2c5a44' : '#3f7a54', a);
    if (k > 0.2 && i % 2 === 0) { const b = Math.min(1, (k - 0.2) * 2) * 4; for (let p = 0; p < 5; p++) faeE(lx + Math.cos(p * 1.257) * b, ly + Math.sin(p * 1.257) * b, b * 0.7, b * 0.7, ['#ffc8ec', '#c8d8ff', '#fff0c0'][i % 3]); faeE(lx, ly, b * 0.5, b * 0.5, '#ffe27a'); }
  }
  // standing stones with runes that wake
  [-1, 1].forEach(sd => {
    const sx = x + sd * rx * 1.5, h = ry * 0.8;
    faeP([sx - 12, gY + 6, sx - 9, gY - h, sx + 3, gY - h - 8, sx + 11, gY - h + 6, sx + 13, gY + 6], '#4a5560'); faeP([sx - 12, gY + 6, sx - 9, gY - h, sx - 4, gY - h - 4, sx - 5, gY + 6], '#66737e');
    for (let r = 0; r < 4; r++) { const ry2 = gY - h * 0.84 + r * h * 0.2, a = 0.2 + 0.8 * k * (0.75 + 0.25 * Math.sin(t * 0.06 + r)); ctx.globalAlpha = a; faeL([sx - 2, ry2, sx + 4, ry2 + 5, sx - 1, ry2 + 10], k > 0.1 ? '#d8b0ff' : '#2e363e', 1.8); if (r % 2) faeL([sx + 4, ry2 + 5, sx + 6, ry2 + 1], k > 0.1 ? '#d8b0ff' : '#2e363e', 1.6); ctx.globalAlpha = 1; }
  });
}
function drawFaeLog() {
  const L = faeLogGeom(), y = L.y, h = 32;
  if (L.x1 < -20) return;
  ctx.fillStyle = '#33261f'; ctx.fillRect(L.x0, y, L.x1 - L.x0, h); ctx.fillStyle = '#4a382c'; ctx.fillRect(L.x0, y + 5, L.x1 - L.x0, 8);
  for (let i = 0; i < 6; i++) faeL([L.x0 + i * 34, y + 18 + (i % 3) * 4, L.x0 + i * 34 + 24, y + 18 + (i % 3) * 4], '#221813', 1.4);
  faeE(L.x1, y + h / 2, 8, h / 2, '#6a5240'); faeE(L.x1, y + h / 2, 4.6, h / 3.2, '#8a6e54'); faeE(L.x1, y + h / 2, 2, 5, '#5a4434');
  for (let i = 0; i < 12; i++) faeE(L.x0 + 8 + i * (L.x1 - L.x0 - 12) / 11, y + 2, 12, 4.5, i % 2 ? '#3a6a4a' : '#2f5a44');
}

// ---- the stage ----
function drawFaeStage(S, t) {
  const G = faeStageGeom(), cx = G.cx, hw = G.hw, fl = G.floor, top = G.top;
  if (cx - hw * 1.4 > width || cx + hw * 1.4 < 0) return;
  const u = Math.min(1.25, (fl - top) / 125, hw / 130);
  // the painted backdrop: a wood under a paper moon
  ctx.save(); ctx.beginPath(); ctx.rect(cx - hw, top, hw * 2, fl - top); ctx.clip();
  const bg = ctx.createLinearGradient(0, top, 0, fl); bg.addColorStop(0, '#1e2a5e'); bg.addColorStop(1, '#5a6ab0'); ctx.fillStyle = bg; ctx.fillRect(cx - hw, top, hw * 2, fl - top);
  faeE(cx + hw * 0.5, top + (fl - top) * 0.3, 20 * u, 20 * u, '#f8f0c8'); faeL([cx + hw * 0.5, top, cx + hw * 0.5, top + 14 * u], '#c8c0a0', 1);
  for (let i = 0; i < 9; i++) faeL([cx - hw * 0.9 + i * hw * 0.22, top, cx - hw * 0.9 + i * hw * 0.22, top + 12 + (i * 37 % 40)], 'rgba(220,220,255,0.35)', 0.7), faeP([cx - hw * 0.9 + i * hw * 0.22 - 3, top + 14 + (i * 37 % 40), cx - hw * 0.9 + i * hw * 0.22 + 3, top + 14 + (i * 37 % 40), cx - hw * 0.9 + i * hw * 0.22, top + 20 + (i * 37 % 40)], '#ffe9a0');
  for (let i = 0; i < 7; i++) { const tx = cx - hw + i * hw * 0.34, h = (fl - top) * (0.4 + (i * 13 % 5) * 0.07); faeP([tx - 4, fl, tx + 4, fl, tx + 2, fl - h, tx - 2, fl - h], '#2a3a5a'); faeE(tx, fl - h, 24 * u, 19 * u, i % 2 ? '#2f5a6a' : '#37687a'); faeE(tx - 6, fl - h - 5, 11 * u, 8 * u, '#4a8090'); }
  ctx.restore();
  // boards
  faeP([cx - hw, fl - 10, cx + hw, fl - 10, cx + hw * 1.08, G.front - 20, cx - hw * 1.08, G.front - 20], '#8a6440');
  for (let i = 1; i < 12; i++) faeL([cx - hw + i * hw / 6, fl - 10, cx - hw * 1.08 + i * hw * 1.08 / 6, G.front - 20], 'rgba(50,30,15,0.5)', 1);
  if (S.curtain > 0.02) { ctx.save(); ctx.beginPath(); ctx.rect(cx - hw, 0, hw * 2, G.front); ctx.clip(); drawFaeAct(S, t, G, u); ctx.restore(); }
  // the curtains: woven petals, drawn aside
  const cw = hw * (1 - 0.86 * forEase(S.curtain));
  [-1, 1].forEach(sd => {
    const n = 9; for (let i = 0; i < n; i++) { const x0 = cx + sd * (hw - cw * i / n), x1 = cx + sd * (hw - cw * (i + 1) / n), wob = Math.sin(t * 0.04 + i) * 1.5; faeP([x0, top, x1, top, x1 + wob, fl - 4, x0 + wob, fl - 4], i % 2 ? '#7a2a6a' : '#93387f'); }
    faeL([cx + sd * hw, fl - 8, cx + sd * (hw - cw), fl - 8], '#f0c850', 3);
  });
  // the front of the stage, with glowing mushrooms for footlights
  faeP([cx - hw * 1.08, G.front - 20, cx + hw * 1.08, G.front - 20, cx + hw * 1.08, G.gY + 4, cx - hw * 1.08, G.gY + 4], '#4a3426');
  for (let i = 0; i < 16; i++) faeL([cx - hw * 1.08 + i * hw * 0.144, G.front - 18, cx - hw * 1.08 + i * hw * 0.144, G.gY], '#33231a', 1.4);
  for (let i = 0; i < 9; i++) { const x = cx - hw + i * hw / 4, y = G.front - 21; faeGlow(x, y - 4, 24, '255,220,150', 0.28 + 0.06 * Math.sin(t * 0.1 + i)); faeL([x, y + 2, x, y - 4], '#e8dcc0', 2.4); ctx.fillStyle = '#ffc870'; ctx.beginPath(); ctx.ellipse(x, y - 4, 5, 4, 0, Math.PI, 0); ctx.fill(); }
  // two living trees grown into an arch, hung with leaves, flowers and lanterns
  [-1, 1].forEach(sd => {
    const x = cx + sd * hw * 1.04; ctx.fillStyle = '#4a382e'; ctx.beginPath(); ctx.moveTo(x - 9, G.gY + 6); ctx.quadraticCurveTo(x - 4 + sd * 3, (fl + top) / 2, x - 7, top - 12); ctx.lineTo(x + 7, top - 12); ctx.quadraticCurveTo(x + 8 + sd * 3, (fl + top) / 2, x + 11, G.gY + 6); ctx.closePath(); ctx.fill(); faeL([x - 2, G.gY, x + sd * 3, (fl + top) / 2, x - 1, top], '#6a5444', 2.4);
  });
  for (let i = 0; i <= 18; i++) {
    const k = i / 18, x = cx + (k - 0.5) * hw * 2.2, y = top - 4 - Math.sin(k * Math.PI) * 24, r = 15 + (i * 7 % 5) * 2;
    faeE(x, y, r, r * 0.8, i % 2 ? '#24503c' : '#2f6448'); faeE(x - 3, y - 5, r * 0.5, r * 0.36, '#47845c');
    if (i % 3 === 1) { for (let p = 0; p < 5; p++) faeE(x + Math.cos(p * 1.257) * 4, y + 3 + Math.sin(p * 1.257) * 4, 3, 3, ['#ffc8ec', '#fff0c0', '#c8d8ff'][i % 9 / 3 | 0]); faeE(x, y + 3, 2, 2, '#ffd23f'); }
  }
  for (let i = 0; i < 5; i++) { const x = cx + (i - 2) * hw * 0.42 + Math.sin(t * 0.02 + i) * 2, y = top + 16 + (i % 2) * 8; faeL([x, top - 10, x, y], '#2a2018', 1); faeGlow(x, y + 4, 22, ['255,190,120', '190,255,170', '190,180,255'][i % 3], 0.6); faeE(x, y + 4, 4, 5, ['#ffd9a0', '#dcffc0', '#d8d0ff'][i % 3]); }
}
// what is on the stage now
function drawFaeAct(S, t, G, u) {
  const cx = G.cx, hw = G.hw, y = G.floor + 4, s = forStep() || {}, c = S.playClock, sc = u * 1.45;
  const P = (who, x, yy, o) => drawFaePlayer(who, cx + x * hw, yy, sc, Object.assign({ t: t }, o));
  const bush = (x, yy, r) => { faeE(cx + x * hw, yy - r * 0.5, r, r * 0.8, '#3f7a54'); faeE(cx + x * hw - r * 0.6, yy - r * 0.2, r * 0.7, r * 0.6, '#2f6448'); faeE(cx + x * hw + r * 0.6, yy - r * 0.2, r * 0.7, r * 0.6, '#2f6448'); };
  if (S.play === 'lovers') {
    // everyone chases the wrong person across the wood, round and round; then Lysander stops for his line
    const line = s.say === 'LYS';
    if (line) { P('lys', -0.12, y + 4, { arm: 0.8, face: 1 }); P('herm', 0.16, y + 4, { face: -1, arm: 0.2 }); P('dem', 0.62, y - 2, { face: -1, arm: 0.5 }); P('hel', -0.62, y - 2, { face: 1, arm: 0.5 }); }
    else ['herm', 'lys', 'dem', 'hel'].map((w, i) => { const a = c * 0.022 - i * 0.75; return { w: w, x: Math.sin(a) * 0.74, z: Math.cos(a), i: i }; }).sort((a, b) => a.z - b.z).forEach(q => P(q.w, q.x, y + q.z * 7, { face: q.z > 0 ? 1 : -1, walk: 1, arm: q.i ? 0.7 : 0.2, ph: q.i }));
    bush(-0.82, y + 10, 17 * u); bush(0.84, y + 10, 15 * u);
  } else if (S.play === 'puck') {
    ['lys', 'hel', 'dem', 'herm'].forEach((w, i) => P(w, -0.42 + i * 0.36, y + (i % 2) * 8, { lie: 1, sleep: true }));
    const a = c * 0.026, x = Math.sin(a) * 0.62, hy = y - 74 * u - Math.abs(Math.cos(a * 2)) * 22 * u;
    for (let i = 0; i < 7; i++) { const q = (c * 1.1 + i * 9) % 60; faeGlow(cx + x * hw + Math.sin(i * 3 + c * 0.05) * 9, hy - 10 + q, 6, '200,120,255', 0.8 * (1 - q / 60)); }
    if (s.say === 'PUCK') P('puck', 0, y - 4, { arm: 0.9, prop: 'flower' });
    else { faeL([cx + x * hw, G.top, cx + x * hw, hy - 46 * sc], 'rgba(230,230,255,0.4)', 0.8); P('puck', x, hy + 30 * u, { face: Math.cos(a) > 0 ? 1 : -1, arm: 0.6, prop: 'flower' }); }
  } else if (S.play === 'bottom') {
    // Titania's bower of flowers; she wakes, and there is Bottom
    const wake = s.say ? (s.say === 'NARR' ? 0 : 1) : 0;
    for (let i = 0; i < 9; i++) faeE(cx - hw * 0.72 + i * hw * 0.11, y + 2 - Math.sin(i / 8 * Math.PI) * 6, 9 * u, 6 * u, ['#e88ac0', '#f4f0ff', '#8ab0f0'][i % 3]);
    if (wake) P('tita', -0.3, y, { arm: 0.75 }); else P('tita', -0.2, y - 6, { lie: 1, sleep: true });
    P('bott', 0.3 + Math.sin(c * 0.02) * (wake ? 0.03 : 0.12), y + 4 - Math.abs(Math.sin(c * 0.12)) * (wake ? 0 : 7), { head: 'donkey', face: -1, walk: !wake, arm: wake ? 0.3 : 0.7 });
    bush(0.82, y + 12, 18 * u); if (c % 200 > 60) { ctx.save(); ctx.beginPath(); ctx.rect(cx, 0, hw, y - 4 * u); ctx.clip(); P('puck', 0.8, y + 4, { face: -1 }); ctx.restore(); bush(0.82, y + 12, 14 * u); }
  } else if (S.play === 'pyramus') {
    P('wall', -0.72, y - 2, { arm: 0.5 }); P('moon', 0.76, y - 2, { face: -1, arm: 0.2 });
    // Pyramus dies, gets up again, and dies some more
    let lie = 0, x = -0.1, arm = 0.8, rot = 0;
    if (s.act === 'dying') { const q = S.t % 88; lie = q < 24 ? forEase(q / 24) : q > 66 && S.t < 210 ? 1 - forEase((q - 66) / 20) : 1; x = -0.1 + Math.sin(S.t * 0.1) * 0.09 * (1 - lie); arm = 1 - lie * 0.4; }
    else if (S.i > S.steps.findIndex(q => q.act === 'dying')) lie = 1;
    P('lion', 0.5, y - 4, { face: -1, arm: s.act === 'dying' ? 0.2 : 0.6 + 0.3 * Math.sin(t * 0.1) });
    P('thisbe', 0.22, y, { face: -1, arm: lie > 0.5 ? 1 : 0.2 });
    P('bott', x, y + 8, { lie: lie, arm: arm, prop: 'sword', sleep: lie > 0.9 });
  } else if (S.play === 'epilogue') {
    ctx.fillStyle = 'rgba(8,10,30,0.55)'; ctx.fillRect(cx - hw, G.top, hw * 2, G.front - G.top);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(230,235,200,0.2)'; ctx.beginPath(); ctx.moveTo(cx - 8, G.top); ctx.lineTo(cx + 8, G.top); ctx.lineTo(cx + 46 * u, y + 4); ctx.lineTo(cx - 46 * u, y + 4); ctx.fill(); ctx.restore(); faeE(cx, y + 5, 46 * u, 7, 'rgba(255,250,210,0.25)');
    P('puck', 0, y + 3, { arm: s.text === FAE_LINES.ep2 ? 1 : 0.35 + 0.2 * Math.sin(t * 0.04) });
  } else {
    // the whole company takes its bow
    const bob = i => s.act === 'play' ? Math.max(0, Math.sin(S.t * 0.05 + i * 0.12)) : 0;
    ['wall', 'moon', 'lion', 'thisbe'].forEach((w, i) => P(w, -0.66 + i * 0.44, y - 8, { arm: 0.7 }));
    ['hel', 'dem', 'bott', 'puck', 'lys', 'herm'].forEach((w, i) => P(w, -0.8 + i * 0.32 + (i > 2 ? 0 : 0), y + 4 + bob(i) * 3, { arm: 0.9 - bob(i) * 0.9, ph: i }));
    P('tita', 0.2, y + 12, { arm: 0.6, face: -1 }); P('ober', -0.2, y + 12, { arm: s.say === 'OBER' ? 0.9 : 0.6 });
  }
}
function drawFaeAudience(S, t, front) {
  const gY = forFloorY(), off = FAE_STAGE_AT * width - faeCam(), u = faeU();
  FAE_SEATS.forEach((q, i) => {
    if (!!q[1] !== front) return;
    const x = q[0] * width + off;
    if (x < -50 || x > width + 50) return;
    drawFey(q[2], x, gY + (front ? 62 : 28), u * (front ? 1.12 : 0.92), { t: t, ph: i * 1.3, back: true, cheer: S.cheer, face: i % 2 ? 1 : -1 });
  });
}
// the fey streaming out of the gate, or home into it; the king and queen last
function drawFaeProcession(S, s, t) {
  const g = faeGateGeom(), u = faeU(), gY = forFloorY(), out = s.act === 'procession';
  if (!out && s.act !== 'depart') return;
  const walkers = FAE_FOLK.map((k, i) => ({ k: k, d: 14 + i * 27, i: i }));
  walkers.forEach(q => {
    const e = S.t - q.d; if (e < 0) return;
    const lane = (q.i % 3) * 9 - 2;
    // out: they leave the gate and walk left past the log and off; in: from the left edge to the gate
    const dist = e * FAE_WALK * (1 + (q.i % 4) * 0.06);
    const x = out ? g.x - dist : -50 + dist, gone = out ? x < -60 : x > g.x;
    if (gone) return;
    const near = Math.min(1, Math.abs(x - g.x) / 46), a = near;
    ctx.save(); ctx.globalAlpha = a; drawFey(q.k, x, gY + 6 + lane + (near < 1 ? -10 * (1 - near) : 0), u * (0.6 + 0.4 * near), { t: t, ph: q.i * 1.3, walk: 1, face: out ? -1 : 1 }); ctx.restore();
    if (near < 1) faeGlow(x, gY - 24, 40, '220,180,255', 0.5 * (1 - near));
  });
}
function drawFaeRoyals(S, s, t) {
  const g = faeGateGeom(), gY = forFloorY(), u = faeU() * 1.35;
  let k = 0;                       // 0 in the gate, 1 standing before it
  if (s.act === 'procession') k = (S.t - 540) / 110;
  else if (s.act === 'depart') k = 1 - (S.t - 480) / 100;
  else if (S.royals) k = 1;
  if (k <= 0) return;
  k = forEase(k);
  const walk = k > 0.01 && k < 0.99, off = g.rx * 0.62 * k, y = gY - 8 + k * 20;
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 3);
  drawFaePlayer('ober', g.x + off, y, u * (0.75 + 0.25 * k), { t: t, walk: walk, face: -1, arm: s.say === 'OBER' ? 0.8 : 0 });
  drawFaePlayer('tita', g.x - off, y + 4, u * (0.75 + 0.25 * k), { t: t, ph: 2, walk: walk, face: -1, arm: s.say === 'TITA' ? 0.6 : 0.1 });
  ctx.restore();
}
// Cyndraxx, with Sarai on his back, or standing beside him (S.down)
function drawFaePair(S, s, t) {
  ctx.save();
  if (S.dscale !== 1) { ctx.translate(dragon.x, dragon.y); ctx.scale(S.dscale, S.dscale); ctx.translate(-dragon.x, -dragon.y); }
  if (S.dscale > 0.4) drawDragon(dragon.x, dragon.y, 0);
  ctx.restore();
  if (!faeSaraiDown()) return;
  const k = forEase((S.down - 0.5) * 2), close = s.act === 'embrace' ? forEase(S.t / 50) : (S.i > S.steps.findIndex(q => q.act === 'embrace') && S.mode === 'glade' ? 1 : 0);
  const sx = dragon.x + 60 - close * 17, sy = dragon.y + 26 - 13 - Math.sin(k * Math.PI) * 14;
  drawKhaleesiSprite(dragon.x - 6 + (sx - dragon.x + 6) * k, dragon.y - 17 + (sy - dragon.y + 17) * k, 0.85 + 0.45 * k, k < 1 ? 'jump' : 'stand', k < 1 ? 1 : -1);
}

function drawFaerieScene() {
  const F = forest, S = F.scene, s = forStep() || {}, t = S.clock, W = width, H = height, gY = forFloorY();
  if (S.mode === 'fey') drawFeywild(S, s, t);
  else if (S.mode === 'dawn') drawFaeDawn(S, s, t);
  else {
    ctx.save();
    if (S.shake > 0.5) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
    drawFaeSky(S, t);
    const cam = faeCam();
    if (S.goldHere) {               // Goldleaf: between the log and the gate, then behind the audience at the edge of the stage
      const walkIn = s.act === 'arrive' ? Math.min(1, S.t / 180) : 1;
      if (S.camK < 1) drawDryad(W * (-0.2 + 0.56 * walkIn) - cam, gY + 2, gY * 0.29, 'aspen', { t: t, ph: 1, walk: walkIn < 1 ? t * 0.12 : 0 });
      if (S.camK > 0) drawDryad((FAE_STAGE_AT + 0.955) * W - cam, gY + 2, gY * 0.36, 'aspen', { t: t, ph: 1, raise: S.cheer * 0.6 });
    }
    drawFaeGate(S.gate, t);
    if (S.camK > 0) drawFaeStage(S, t);
    forDrawFloor(F, 'FAE');
    if (forOwlAlly) {               // the owlbear they freed has come to see the play
      const ox = (FAE_STAGE_AT + 0.16) * W - cam;
      if (S.camK > 0 && ox > -90) drawOwlbear(ox, gY + 16, 0.62, { pose: S.cheer > 0.6 ? 'rise' : 'run', run: 0, t: t, face: 1, rise: S.cheer > 0.6 ? 0.5 : 0, roar: 0 });
    }
    if (S.page === 1) fwDraw();      // his fireworks, bursting over the stage (fireworks.js)
    drawFaeRoyals(S, s, t);
    drawFaeLog();
    if (S.camK > 0) {
      const b = faeBranch();        // their bough
      ctx.fillStyle = '#33261f'; ctx.beginPath(); ctx.moveTo(b.x1 - W * 0.5, b.y - 4); ctx.quadraticCurveTo(b.x1 - 40, b.y - 8, b.x1 + 14, b.y + 4); ctx.quadraticCurveTo(b.x1 - 40, b.y + 12, b.x1 - W * 0.5, b.y + 22); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 6; i++) forLeafPad(ctx, b.x1 + 8 - i * 22, b.y + 10 + (i % 2) * 5, 13, ['#24503c', '#2f6448', '#173a2c'], i * 7, false, false);
    }
    drawFaePair(S, s, t);
    drawFaeProcession(S, s, t);      // the fey pass in front of the log and the pair on it
    S.petals.forEach(p => { ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 30); faeE(p.x, p.y, 4, 2.4, ['#ffc8ec', '#fff0c0', '#c8d8ff', '#ff9ab8'][p.c], p.life * 0.09); ctx.restore(); });
    if (S.camK > 0) { drawFaeAudience(S, t, false); drawFaeAudience(S, t, true); }
    drawFaeFireflies(t, 24, 1 - S.dawn);
    if (s.act === 'fireworks') fwDrawCharge();
    drawParticles();
    ctx.restore();
  }
  floatingTexts.forEach(f => { f.y += f.vy; f.alpha -= 0.014; ctx.save(); ctx.globalAlpha = Math.max(0, f.alpha); ctx.font = 'bold 17px "Proxima Nova", sans-serif'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); ctx.restore(); });
  floatingTexts = floatingTexts.filter(f => f.alpha > 0);
  S.notes.forEach(n => { ctx.globalAlpha = Math.min(1, n.life / 30); ctx.fillStyle = n.color; ctx.font = 'bold 18px "Proxima Nova", sans-serif'; ctx.fillText(n.glyph, n.x, n.y); ctx.globalAlpha = 1; });
  if (S.white > 0) { ctx.fillStyle = 'rgba(255,244,255,' + Math.min(1, S.white) + ')'; ctx.fillRect(0, 0, W, H); }
  const black = s.act === 'arrive' ? 1 - S.t / 45 : s.act === 'leave' ? (S.t - 60) / 45 : s.act === 'dawnIn' ? 1 - S.t / 45 : 0;
  if (black > 0) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, black) + ')'; ctx.fillRect(0, 0, W, H); }
  if (s.act === 'arrive' && S.t > 40) forDrawTitle(FAE_TITLE, Math.max(0, Math.min(1, (S.t - 40) / 30, (230 - S.t) / 30)));
  if (faeCanFire() && S.t < 500) forDrawHint(FAE_LINES.hint, t, gY - 70);
  if (s.act === 'card' || s.act === 'finish') {
    const k = s.act === 'finish' ? 1 : S.card, C = FAE_CARDS[faeEnding];
    ctx.save(); ctx.fillStyle = 'rgba(5,4,14,' + k * 0.9 + ')'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = Math.max(0, k * 2 - 1); ctx.textAlign = 'center';
    ctx.fillStyle = faeEnding === 'fey' ? '#e8c8ff' : '#ffd9a0'; fitFont(C[0], 32, W - 40); ctx.fillText(C[0], W / 2, H * 0.44);
    ctx.fillStyle = '#f3e6d0'; fitFont(C[1], 16, W - 40); ctx.fillText(C[1], W / 2, H * 0.44 + 34); ctx.restore();
  }
  if (s.say) drawCathDialogue(s, S);
}

// ---- the Feywild: lilac day, then a night with one star too many ----
function drawFeywild(S, s, t) {
  const W = width, H = height, gY = forFloorY(), n = S.night;
  const sky = ctx.createLinearGradient(0, 0, 0, gY);
  sky.addColorStop(0, faeMix('#b49af0', '#0c0824', n)); sky.addColorStop(0.5, faeMix('#f4bfe6', '#2a1a54', n)); sky.addColorStop(1, faeMix('#fff0d0', '#2a5a70', n));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, gY + 4);
  for (let i = 0; i < 110; i++) { ctx.fillStyle = 'rgba(255,255,255,' + n * (0.4 + 0.45 * Math.sin(t * 0.04 + i * 1.7)) + ')'; const r = forRand(i, 8) < 0.2 ? 2 : 1; ctx.fillRect(forRand(i, 6) * W, forRand(i, 7) * gY * 0.65, r, r); }
  faeGlow(W * 0.8, gY * 0.2, 90, '255,230,255', 0.4); faeE(W * 0.8, gY * 0.2, 24, 24, faeMix('#fff6ee', '#e8e0ff', n)); faeE(W * 0.62, gY * 0.31, 10, 10, faeMix('#ffe0ea', '#b8d0ff', n));
  if (S.eye > 0) drawFaeEye(W * 0.42, gY * 0.3, Math.min(54, W * 0.13), S.eye, t);
  // hills
  for (let r = 0; r < 3; r++) {
    ctx.fillStyle = [faeMix('#c8a8e8', '#1c1844', n), faeMix('#9ac8d8', '#163048', n), faeMix('#7ac8a8', '#143a40', n)][r];
    ctx.beginPath(); ctx.moveTo(0, gY + 4); for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, gY * (0.62 + r * 0.1) + Math.sin(x * (0.011 + r * 0.004) + r * 2.2) * gY * 0.06); ctx.lineTo(W, gY + 4); ctx.closePath(); ctx.fill();
  }
  // islands adrift in the air, pouring water into nothing
  [[0.2, 0.42, 1], [0.86, 0.5, 0.8], [0.54, 0.47, 0.5]].forEach((q, i) => {
    const x = W * q[0], y = gY * q[1] + Math.sin(t * 0.012 + i * 2) * 5, k = q[2] * Math.min(1.2, W / 380);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); faeP([-44, 0, 44, 0, 18, 24, 4, 44, -14, 26], faeMix('#9a7ab0', '#2a2450', n)); faeE(0, 0, 46, 8, faeMix('#7ad0a0', '#1f5a58', n));
    faeL([-18, 0, -18, -16], faeMix('#8a5a7a', '#3a2a4a', n), 4); faeE(-18, -24, 17, 13, faeMix('#ff9ac8', '#6a3a7a', n)); faeE(8, -10, 11, 8, faeMix('#ffc87a', '#7a5a5a', n));
    ctx.fillStyle = 'rgba(230,250,255,0.6)'; ctx.fillRect(28, 2, 6, 60); for (let d = 0; d < 4; d++) ctx.fillRect(27 + d * 2, 60 + (t * 0.8 + d * 13) % 26, 2, 5); ctx.restore();
  });
  // giant flowers and mushrooms that light the night
  [[0.06, 0.28, 0], [0.97, 0.33, 1], [0.72, 0.2, 2], [0.86, 0.15, 0]].forEach((q, i) => {
    const x = W * q[0], h = gY * q[1], y = gY - h, sw = Math.sin(t * 0.015 + i) * 4, col = ['#ff7ab8', '#8a7aff', '#ffb84a'][q[2]];
    faeL([x, gY + 6, x + sw * 0.5, gY - h * 0.5, x + sw, y], faeMix('#4a9a6a', '#1f5a50', n), 5); faeGlow(x + sw, y, 50, ['255,130,190', '150,130,255', '255,200,110'][q[2]], 0.2 + n * 0.35);
    if (i % 2) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + sw, y + 6, 32, 24, 0, Math.PI, 0); ctx.fill(); faeE(x + sw, y + 6, 32, 5, '#ffeedd'); [[-14, -5], [2, -12], [15, -3]].forEach(d => faeE(x + sw + d[0], y + d[1], 4, 3, '#fff6e0')); }
    else { for (let p = 0; p < 7; p++) faeE(x + sw + Math.cos(p * 0.9 + 0.2) * 15, y + Math.sin(p * 0.9 + 0.2) * 15, 11, 7, col, p * 0.9 + 0.2); faeE(x + sw, y, 8, 8, '#ffe27a'); }
  });
  ctx.fillStyle = faeMix('#5ab878', '#12332e', n); ctx.fillRect(0, gY, W, H - gY);
  for (let i = 0; i < W / 7; i++) { const x = i * 7, h = 6 + forRand(i, 15) * 10; faeL([x, gY + 4, x + Math.sin(t * 0.02 + i) * 2, gY - h], faeMix('#6ac888', '#1a4a40', n), 2); if (i % 6 === 0) faeE(x, gY - h, 2.6, 2.6, ['#ffb0dc', '#fff0a0', '#b0c8ff'][i % 3]); }
  // the fey dance by day; by night the two of them are alone
  if (n < 1) {
    ctx.save(); ctx.globalAlpha = 1 - n;
    ['faun', 'nymph', 'shroom', 'moth', 'gnome'].forEach((k, i) => { const a = t * 0.012 + i * Math.PI * 0.4; drawFey(k, W * 0.72 + Math.cos(a) * W * 0.17, gY + 18 + Math.sin(a) * 13, faeU() * 0.8, { t: t, ph: i, walk: 1, cheer: 0.5, face: Math.sin(a) > 0 ? -1 : 1 }); });
    drawFey('drake', W * 0.5 + Math.sin(t * 0.013) * W * 0.3, gY * 0.75, faeU() * 0.8, { t: t, ph: 1, face: Math.cos(t * 0.013) > 0 ? 1 : -1 });
    ctx.restore();
  }
  if (forOwlAlly) drawOwlbear(W * 0.1, gY + 44, 0.6, { pose: 'run', run: 0, t: t, face: 1, roar: 0 });
  // Cyndraxx in the grass, awake; by night Sarai sleeps against his side
  drawDragon(dragon.x, dragon.y, 0);
  const sl = forEase((n - 0.5) * 2);
  ctx.save(); ctx.translate(dragon.x + 52 - sl * 6, dragon.y + 13 + sl * 8); ctx.rotate(-1.25 * sl); drawKhaleesiSprite(0, 0, 1.3); ctx.restore();
  if (sl > 0.9 && S.eye <= 0) for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i * 30) % 90; ctx.fillStyle = 'rgba(220,220,255,' + (1 - q / 90) * 0.7 + ')'; ctx.font = 'bold ' + (9 + i * 2) + 'px "Proxima Nova", sans-serif'; ctx.fillText('z', dragon.x + 62 + q * 0.3, dragon.y - 8 - q * 0.5); }
  drawFaeFireflies(t, 22, 0.35 + n * 0.65);
  if (S.eye > 0) {                  // the meadow darkens under it
    const dk = ctx.createLinearGradient(0, gY * 0.4, 0, gY * 0.8); dk.addColorStop(0, 'rgba(6,0,10,0)'); dk.addColorStop(1, 'rgba(6,0,10,' + 0.45 * S.eye + ')');
    ctx.fillStyle = dk; ctx.fillRect(0, gY * 0.4, W, H);
  }
}
// Nyarlathotep's three-lobed burning eye, opening where three of the stars were
function drawFaeEye(x, y, R, k, t) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, R * 3.4); g.addColorStop(0, 'rgba(3,0,8,' + 0.95 * k + ')'); g.addColorStop(0.6, 'rgba(3,0,8,' + 0.6 * k + ')'); g.addColorStop(1, 'rgba(3,0,8,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 3.4, 0, Math.PI * 2); ctx.fill();
  faeGlow(x, y, R * 2.4, '255,60,30', 0.45 * k * (0.9 + 0.1 * Math.sin(t * 0.15)));
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 3, lx = x + Math.cos(a) * R * 0.62, ly = y + Math.sin(a) * R * 0.62;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(a); const lid = Math.max(0.04, k);
    faeE(0, 0, R * 0.72, R * 0.46 * lid, '#7a0a14'); faeE(0, 0, R * 0.6, R * 0.35 * lid, '#ff4a1e'); faeE(0, 0, R * 0.4, R * 0.22 * lid, '#ffb03a'); faeE(R * 0.05, 0, R * 0.3, R * 0.07 * lid, '#120006'); ctx.restore();
  }
  faeE(x, y, R * 0.16, R * 0.16 * k, '#120006');
}

// ---- dawn, and the castle ahead ----
function drawFaeDawn(S, s, t) {
  const W = width, H = height, gY = forFloorY(), sk = ctx.createLinearGradient(0, 0, 0, gY);
  sk.addColorStop(0, '#2a3468'); sk.addColorStop(0.45, '#a85a78'); sk.addColorStop(0.75, '#ff9a5a'); sk.addColorStop(1, '#ffd89a');
  ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
  faeGlow(W * 0.3, gY * 0.78, 190, '255,220,150', 0.7); faeE(W * 0.3, gY * 0.78, 30, 30, '#fff2c8');
  for (let i = 0; i < 7; i++) { const x = ((i * 137 - t * (0.2 + i % 3 * 0.1)) % (W + 240) + W + 240) % (W + 240) - 120, y = gY * (0.14 + (i * 29 % 40) / 100); faeE(x, y, 70, 7, 'rgba(255,200,170,0.28)'); faeE(x + 24, y - 5, 40, 6, 'rgba(255,220,200,0.25)'); }
  // the castle on its rock: Clement's spire weeping pale light, Phaeton's tower burning green
  const cx = W * 0.8, by = gY * 0.82, k = Math.min(1.15, W / 390) * (1 + Math.min(0.12, S.clock * 0.00002));
  ctx.save(); ctx.translate(cx, by); ctx.scale(k, k);
  faeP([-120, 60, -84, 8, -50, -6, 60, -6, 92, 14, 130, 60], '#33203c');
  const tower = (x, w, h, roof) => { faeP([x - w / 2, 0, x + w / 2, 0, x + w / 2, -h, x - w / 2, -h], '#2a1a36'); faeP([x - w / 2 - 3, -h, x + w / 2 + 3, -h, x, -h - roof], '#1e1228'); ctx.fillStyle = '#ffb860'; ctx.fillRect(x - 1.5, -h * 0.7, 3, 5); };
  ctx.fillStyle = '#2a1a36'; ctx.fillRect(-62, -34, 124, 34); for (let i = 0; i < 12; i++) ctx.fillRect(-62 + i * 10.6, -39, 6, 6);
  tower(-60, 17, 62, 24); tower(58, 18, 70, 26); tower(18, 22, 84, 30); tower(-26, 18, 112, 62);
  ctx.restore();
  const p1 = { x: cx - 26 * k, y: by - 172 * k }, p2 = { x: cx + 58 * k, y: by - 98 * k }, pu = 0.75 + 0.25 * Math.sin(t * 0.05);
  faeGlow(p1.x, p1.y + 18, 78, '190,215,255', 0.75 * pu); faeE(p1.x, p1.y, 3, 4, '#f2f8ff');
  for (let i = 0; i < 4; i++) { const q = (t * 0.6 + i * 22) % 88; ctx.fillStyle = 'rgba(200,225,255,' + (1 - q / 88) * 0.8 + ')'; ctx.fillRect(p1.x - 7 + i * 4.6, p1.y + 14 + q, 1.6, 8); }
  faeGlow(p2.x, p2.y, 52, '90,255,150', 0.7 * pu); faeE(p2.x, p2.y, 3, 3, '#e0ffe8');
  // the forest rolling away beneath them
  for (let r = 0; r < 3; r++) {
    const sp = 0.5 + r * 0.9, yy = gY * (0.84 + r * 0.07), st = 34 + r * 12; ctx.fillStyle = ['#4a3a4c', '#2f3440', '#1a262c'][r];
    ctx.fillRect(0, yy + 6, W, H); const o = t * sp % st, n0 = Math.floor(t * sp / st);
    ctx.beginPath(); for (let i = -1; i < W / st + 2; i++) { const R = st * (0.55 + forRand(n0 + i, 40 + r) * 0.28); ctx.moveTo(i * st - o + R, yy + 8); ctx.arc(i * st - o, yy + 8, R, 0, Math.PI * 2); } ctx.fill();
  }
  if (forOwlAlly) { const u = Math.abs(Math.sin(t * 0.045)); drawOwlbear(W * 0.17, gY + 46 - u * 46, 0.55, { pose: u > 0.35 ? 'leap' : 'run', run: t * 0.25, t: t, face: 1, roar: 0 }); }
  drawFaePair(S, s, t);
}

// ---- painted portraits (128 px), made once ----
const faePortraits = {};
function faePortrait(key) {
  if (faePortraits[key]) return faePortraits[key];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const P = {
    TITA: { bg: ['#8a5ac0', '#2a1648'], skin: '#f4d8d0', sh: '#d8a8b0', hair: '#f4ecff', hs: '#c8b4e8', eye: '#b05ae0', cloth: '#a85ac0', ears: true },
    OBER: { bg: ['#2f8a80', '#0c2430'], skin: '#c8a488', sh: '#96745e', hair: '#1a2628', hs: '#34484a', eye: '#4af0c0', cloth: '#1f5a52', ears: true, beard: true },
    PUCK: { bg: ['#7ab03a', '#1f3a14'], skin: '#cc8e5e', sh: '#9a6238', hair: '#9a3e1a', hs: '#c8602a', eye: '#d8f04a', cloth: '#5a8a2a', ears: true, grin: true },
    LYS: { bg: ['#5a7ac0', '#1a2448'], skin: '#ecc29c', sh: '#c89670', hair: '#6a4420', hs: '#8e6034', eye: '#4a7ac8', cloth: '#3a62b0' },
    BOTT: { bg: ['#b8864a', '#3a2210'], skin: '#8e848c', sh: '#6a6068', cloth: '#8a5a32' }
  }[key];
  const E = (x, y, rx, ry, col, rot) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); g.fill(); };
  const L = (pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
  const T = (pts, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
  const bg = g.createRadialGradient(64, 50, 8, 64, 64, 92); bg.addColorStop(0, P.bg[0]); bg.addColorStop(1, P.bg[1]); g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 16; i++) E(forRand(i, 5) * 128, forRand(i, 6) * 128, 1.4, 1.4, 'rgba(255,255,220,0.5)');
  if (key === 'TITA' || key === 'OBER') {      // wings behind the shoulders
    const w = key === 'TITA' ? ['rgba(240,168,232,0.6)', 'rgba(255,246,255,0.5)'] : ['rgba(63,154,154,0.6)', 'rgba(200,255,240,0.4)'];
    [-1, 1].forEach(sd => { E(64 + sd * 46, 62, 34, 20, w[0], sd * -0.9); E(64 + sd * 50, 56, 16, 8, w[1], sd * -0.9); });
  }
  E(64, 136, 50, 34, P.cloth); E(64, 108, 14, 16, P.sh);
  if (key === 'BOTT') {                        // the weaver, wearing the donkey's head
    [-1, 1].forEach(sd => { g.save(); g.translate(64 + sd * 20, 36); g.rotate(sd * 0.32); E(0, -14, 9, 26, P.skin); E(0, -11, 5, 19, '#dca8b2'); g.restore(); });
    E(64, 54, 29, 30, P.skin); E(64, 86, 22, 24, '#a89ea6'); E(64, 98, 20, 14, '#d4cacc'); E(56, 94, 3, 4, '#3a2c34'); E(72, 94, 3, 4, '#3a2c34'); L([52, 104, 64, 108, 76, 104], '#5a464e', 2.4);
    T([50, 24, 64, 12, 78, 24, 70, 46, 58, 46], '#3a3038'); [-1, 1].forEach(sd => { E(64 + sd * 15, 56, 8, 9, '#ffffff'); E(64 + sd * 14, 58, 4.4, 5.4, '#4a2e1a'); E(64 + sd * 13, 56, 1.6, 1.8, '#ffffff'); L([64 + sd * 7, 45, 64 + sd * 22, 42], '#4a4048', 3); });
    for (let i = 0; i < 5; i++) E(42 + i * 11, 29 - Math.sin(i / 4 * Math.PI) * 9, 5, 5, ['#ff8ac0', '#ffffff', '#ffe27a'][i % 3]);
  } else {
    if (key !== 'PUCK' && key !== 'LYS') { E(64, 70, 41, 50, P.hs); E(40, 100, 14, 32, P.hair, 0.15); E(88, 100, 14, 32, P.hair, -0.15); }
    if (P.ears) [-1, 1].forEach(sd => { T([64 + sd * 24, 58, 64 + sd * 50, 42, 64 + sd * 26, 76], P.skin); T([64 + sd * 27, 61, 64 + sd * 42, 50, 64 + sd * 27, 71], P.sh); });
    g.fillStyle = P.skin; g.beginPath(); g.moveTo(37, 56); g.quadraticCurveTo(37, 88, 64, 104); g.quadraticCurveTo(91, 88, 91, 56); g.quadraticCurveTo(90, 28, 64, 28); g.quadraticCurveTo(38, 28, 37, 56); g.fill();
    g.save(); g.clip(); E(94, 72, 20, 44, P.sh); g.restore();
    g.fillStyle = P.hair; g.beginPath(); g.moveTo(34, 66); g.quadraticCurveTo(30, 18, 64, 18); g.quadraticCurveTo(98, 18, 94, 66); g.quadraticCurveTo(88, 42, 70, 38); g.quadraticCurveTo(48, 40, 40, 48); g.closePath(); g.fill();
    for (let i = 0; i < 5; i++) L([42 + i * 10, 26 + Math.abs(i - 2) * 3, 40 + i * 11, 38 + Math.abs(i - 2) * 3], P.hs, 2);
    [-1, 1].forEach(sd => { const ex = 64 + sd * 12; E(ex, 64, 7, 4.8, '#ffffff'); E(ex, 64, 4, 4.6, P.eye); E(ex, 64, 1.8, 2.6, '#120a18'); E(ex - 1.4, 62.4, 1.3, 1.3, '#ffffff'); L([ex - 8, 62, ex, 58.4, ex + 8, 61], '#2a1a24', 2); L([ex - sd * 8, 54 + (P.grin ? 2 : 0), ex + sd * 8, 51 - (P.grin ? 4 : 0)], P.hair === '#f4ecff' ? P.hs : P.hair, 3); });
    L([64, 66, 61, 78, 66, 79], P.sh, 2.2);
    if (P.grin) { g.fillStyle = '#fff6e4'; g.beginPath(); g.moveTo(48, 84); g.quadraticCurveTo(64, 100, 82, 80); g.quadraticCurveTo(64, 90, 48, 84); g.fill(); L([48, 84, 64, 90, 82, 80], '#5a2a1a', 1.8); }
    else { L([55, 88, 64, 91, 73, 88], key === 'TITA' ? '#c84a8a' : '#8a4a44', 3); }
    if (P.beard) { g.fillStyle = P.hair; g.beginPath(); g.moveTo(40, 78); g.quadraticCurveTo(50, 96, 64, 95); g.quadraticCurveTo(78, 96, 88, 78); g.quadraticCurveTo(86, 108, 64, 124); g.quadraticCurveTo(42, 108, 40, 78); g.fill(); L([53, 84, 64, 82, 75, 84], P.hair, 4); L([58, 89.5, 64, 90.5, 70, 89.5], '#9a5a50', 2.4); }
    if (key === 'TITA') { for (let i = 0; i < 8; i++) { const a = Math.PI * (1.08 + i / 7 * 0.84), x = 64 + Math.cos(a) * 34, y = 50 + Math.sin(a) * 30; for (let p = 0; p < 5; p++) E(x + Math.cos(p * 1.257) * 4.6, y + Math.sin(p * 1.257) * 4.6, 3.8, 3.8, ['#ff8ac0', '#ffffff', '#b8c8ff'][i % 3]); E(x, y, 2.6, 2.6, '#ffe27a'); } E(64, 46, 3, 4, '#7af0ff'); }
    if (key === 'OBER') { [-1, 1].forEach(sd => { L([64 + sd * 14, 24, 64 + sd * 30, 12, 64 + sd * 28, -4], '#f0e6c8', 4); L([64 + sd * 27, 14, 64 + sd * 46, 8, 64 + sd * 52, -2], '#f0e6c8', 3.4); L([64 + sd * 20, 19, 64 + sd * 14, 6], '#f0e6c8', 3); }); L([38, 36, 64, 28, 90, 36], '#7dffd0', 4); E(64, 29, 4.4, 5.4, '#eafff6'); }
    if (key === 'PUCK') { [-1, 1].forEach(sd => { L([64 + sd * 15, 24, 64 + sd * 22, 8], '#f0e0b0', 6); }); for (let i = 0; i < 7; i++) E(36 + i * 9.4, 27 - Math.sin(i / 6 * Math.PI) * 9, 8, 4, i % 2 ? '#5a9a3a' : '#86c850', i); [[46, 74], [51, 77], [80, 74], [76, 78]].forEach(q => E(q[0], q[1], 1.3, 1.3, P.sh)); }
    if (key === 'LYS') { E(64, 24, 34, 9, '#24407a'); E(60, 17, 24, 11, '#2f5296'); L([84, 20, 102, 6, 112, 10], '#f0f0f0', 5); L([40, 118, 64, 126, 88, 118], '#f0d890', 4); }
  }
  faePortraits[key] = c;
  return c;
}
