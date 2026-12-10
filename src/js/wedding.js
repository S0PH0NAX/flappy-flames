// wedding.js — Gren and Gemma's wedding, the end of the village (prologue), after the festival storybook.
//   Two villagers come up to the festival hall where Cyndraxx and Sarai rest and invite them to their wedding.
//   That evening, at sunset, there is no priest: Gren and Gemma make their own vows, bind their joined hands with
//   a ribbon, everyone dances and the ribbon flies off into the sky. Then Sarai asks Cyndraxx for his firework
//   trick: a playable part (act 'fireworks') where the FIRE button is a FIREWORK button that launches different
//   fireworks for points. As night falls the guests start to leave, walking in a trance; Sarai and Cyndraxx follow
//   them (act 'follow', a slow night flight) to the slavers' castle, where they cross the drawbridge toward the
//   weeping. Sarai pleads with them (act 'turn', playable: he can fly in front of them but they will not stop),
//   and while she is distracted the ballista's net takes them: startCapture() in prologue.js.
// The run is a step list like the cathedral's: steps in wedSteps(), lines in WED_LINES, taps in wedTap().
// No hearts are lost during any of it: the ground only bounces him. Art: render-wedding.js.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const WED_FW_FRAMES = 1500;                 // the playable fireworks, 25 s
const WED_FW_COOL = 30;                     // frames between launches
const WED_TURN_FRAMES = 480;                // pleading with the guests at the drawbridge, before the net
const WED_ROAD_H = 34;                      // the road at the castle is raised above the button strip, so the drawbridge shows
const WED_FW_TYPES = [                      // name, points, weight
  { id: 'peony', name: 'PEONY', pts: 30, w: 3 },
  { id: 'ring', name: 'RING', pts: 40, w: 2 },
  { id: 'willow', name: 'GOLDEN WILLOW', pts: 50, w: 2 },
  { id: 'crossette', name: 'CROSSETTE', pts: 60, w: 1.5 },
  { id: 'heart', name: 'HEART', pts: 80, w: 1 }
];
const WED_FW_COLORS = ['#ff4d6d', '#ffd23f', '#5ec8ff', '#b07cff', '#7dff9b', '#ff9f43', '#ffffff', '#ff7fd0'];
const WED_POLE_DX = FEST_HALL_W + FEST_GAP + FEST_POLE_DX;   // the maypole, from the festival's left edge

const WED_LINES = {
  invite1: 'Queen Sarai, you would honor us if you attend our wedding festivities this evening.',
  invite2: 'Oh yes, Queen Sarai! We\'re only peasants but we would be so honored.',
  invite3: 'Gemma, don\'t let anyone determine your rank in life. You look like a queen today in your bridal gown. Cyndraxx and I wouldn\'t miss it.',
  evening: 'That evening, as the sun went down, the whole village gathered in the square. No priest came to marry them. Gren and Gemma needed none.',
  vow1: 'You are my twin soul, I would never be parted from you.',
  vow2: 'My fate is intertwined with yours for always, Gemma.',
  cord: 'They bound their joined hands together with the ceremonial cord, a long ribbon of every color.',
  trick: 'Do your firework trick to celebrate the bride and groom, Cyndraxx!',
  leaving: 'Gren, look. The Millers are leaving, and the Thatchers too. Where is everyone going so early?',
  follow: 'Let\'s follow them, Cyndraxx, and see what\'s happening.',
  where: 'Wait! Where are you all going?',
  weeping: 'Don\'t you hear the weeping? A compassionate sadness. She weeps for all of us. Lost to sin, damned since birth.',
  plead: 'Don\'t go in there! You aren\'t damned. Stop! Don\'t listen to the weeping!'
};

function wedSteps() {
  return [
    { act: 'approach', dur: 150 },
    { say: 'GREN', text: WED_LINES.invite1 },
    { say: 'GEMMA', text: WED_LINES.invite2 },
    { say: 'SARAI', text: WED_LINES.invite3 },
    { act: 'evening', dur: 200, noSkip: true, id: 'evening' },
    { say: 'NARR', text: WED_LINES.evening },
    { say: 'GEMMA', text: WED_LINES.vow1 },
    { say: 'GREN', text: WED_LINES.vow2 },
    { say: 'NARR', text: WED_LINES.cord, cord: true },
    { act: 'dance', dur: 330 },
    { say: 'SARAI', text: WED_LINES.trick },
    { act: 'fireworks', noSkip: true, id: 'fireworks' },
    { act: 'return', dur: 90, noSkip: true },
    { act: 'leave', dur: 170 },
    { say: 'GEMMA', text: WED_LINES.leaving },
    { say: 'SARAI', text: WED_LINES.follow },
    { act: 'follow', noSkip: true, id: 'follow' },
    { say: 'SARAI', text: WED_LINES.where },
    { say: 'GUEST', text: WED_LINES.weeping },
    { say: 'SARAI', text: WED_LINES.plead },
    { act: 'turn', noSkip: true }
  ];
}

function wedStep() { const W = pro && pro.wed; return W ? W.steps[W.i] : null; }
// the castle dialogue after the night flight: the world is stopped and taps go to the dialogue
function wedHalted() { const W = pro && pro.wed; const s = wedStep(); return !!(W && W.follow && s && s.say); }
// the HUD is hidden for the talking and the set pieces, shown for the fireworks and the flights
function wedCinematic() {
  if (state !== 'PLAYING' || !pro || !pro.wed) return false;
  const s = wedStep();
  return !!s && !(s.act === 'fireworks' || s.act === 'follow' || s.act === 'turn');
}
function wedCanFire() { const s = wedStep(); return state === 'PLAYING' && !!s && s.act === 'fireworks' && pro.wed.fw.t < WED_FW_FRAMES; }
// 0 day, 1 sunset, 2 night (render-wedding.js tints the whole prologue scene by it)
function wedSky() { return pro && pro.wed ? pro.wed.sky : 0; }

function wedPerson(groom) {
  return proPerson(groom
    ? { costume: { tunic: '#2f6b3a', pants: '#4a3424', hair: '#5a3417' }, dress: false, scale: 1.12, dir: -1,
        look: { hat: 0, beard: false, skin: '#e2b48c', apron: false }, groom: true }
    : { costume: { tunic: '#f6f1e4', pants: '#d8d0c0', hair: '#a8542a' }, dress: true, scale: 1.12, dir: -1,
        look: { hat: 0, beard: false, skin: '#f0c8a8', apron: false }, bride: true });
}

// called by updateFestival() when the festival storybook ends; `at` jumps to a step id (debug)
function startWedding(perchX, perchY, at) {
  const F = pro.fest, e = F.ent;
  F.phase = 'wed'; F.t = 0;
  khaleesiBannerTimer = 0;
  const gren = wedPerson(true), gemma = wedPerson(false);
  pro.wed = {
    steps: wedSteps(), i: 0, t: 0, typed: 0, clock: 0, buttons: null,
    e: e, perch: { x: perchX, y: perchY },
    gren: { p: gren, dx: WED_POLE_DX - 30 }, gemma: { p: gemma, dx: WED_POLE_DX - 6 },
    sky: 0, evening: false, cordK: 0, ribbon: null, released: false,
    fw: { t: 0, cool: 0, rockets: [], sparks: [], lastBurst: -999, combo: 0 },
    walkers: [], follow: false, eerie: false, black: 0
  };
  wedBegin();
  if (at) {
    const W = pro.wed;
    const k = W.steps.findIndex(s => s.id === at);
    if (k > 0) {
      if (k > 4) wedEveningSetup();
      W.i = k; W.t = 0; W.typed = 0;
      wedBegin();
    }
  }
}

function wedNext() {
  const W = pro.wed;
  if (wedStep() && wedStep().cord) W.cordK = 1;   // the ribbon is fully wound even if the line was tapped through
  W.i++; W.t = 0; W.typed = 0; W.buttons = null;
  wedBegin();
}

// side effects when a step starts
function wedBegin() {
  const W = pro.wed, s = wedStep();
  if (!s) return;
  if (s.say) khaleesiBannerTimer = 0;
  if (s.say === 'GEMMA' && s.text === WED_LINES.leaving) W.eerie = true;   // Sarai's theme gives way to the beheading music
  if (s.act === 'dance') {
    W.e.crowd.people.forEach(p => { if (p.act !== 'lute') p.act = 'dance'; });
    if (W.savedDancers) { W.e.pole.dancers = W.savedDancers; W.savedDancers = null; }
  }
  if (s.act === 'fireworks') {
    W.fw = { t: 0, cool: 0, rockets: [], sparks: [], lastBurst: -999, combo: 0, vy: 0 };
    dragon.velocity = dragon.jump * 1.2; W.fw.vy = dragon.velocity;
    dragon.wingState = 1; sound.flap();
    W.e.crowd.people.forEach(p => { if (p.act !== 'lute') p.act = 'wave'; });
    showKhaleesiBanner('Higher, Cyndraxx! Tap to fly and press FIREWORK to light up the sky!', 260);
  }
  if (s.act === 'return') W.from = { x: dragon.x, y: dragon.y };
  if (s.act === 'leave') W.e.crowd.people.forEach(p => { if (p.act === 'dance' || p.act === 'wave') p.act = 'talk'; });
  if (s.act === 'follow') wedStartFollow();
  if (s.act === 'turn') showKhaleesiBanner('Fly down in front of them, Cyndraxx! Make them turn back!', 240);
}

// the cut to the evening: the couple at the maypole under a flower arch, the guests watching
function wedEveningSetup() {
  const W = pro.wed, e = W.e;
  W.evening = true;
  W.sky = 1;
  W.gren.dx = WED_POLE_DX - 15; W.gren.p.dir = 1;
  W.gemma.dx = WED_POLE_DX + 15; W.gemma.p.dir = -1;
  if (!W.savedDancers) { W.savedDancers = e.pole.dancers; e.pole.dancers = []; }
  e.crowd.people.forEach(p => {
    if (p.act !== 'lute') p.act = 'talk';
    p.dir = FEST_HALL_W + FEST_GAP + p.dx < WED_POLE_DX ? 1 : -1;   // everyone turns toward the couple
  });
}

function wedTap() {
  const W = pro.wed, s = wedStep();
  if (!s) return;
  if (s.act === 'fireworks') {               // in the sky: a tap is a flap
    W.fw.vy = dragon.jump; dragon.wingState = 1; sound.flap();
    return;
  }
  if (s.say) {
    if (W.typed < s.text.length) { W.typed = s.text.length; return; }
    wedNext();
    return;
  }
  if (!s.noSkip && s.dur) W.t = s.dur;       // skip a set piece
}

// one step of the wedding while Cyndraxx rests on the hall (called from updateFestival)
function updateWedding(perchX, perchY) {
  const W = pro.wed, e = W.e;
  W.clock++; W.t++;
  W.perch = { x: perchX, y: perchY };
  const s = wedStep();
  if (!s) return;
  if (s.say) W.typed = Math.min(s.text.length, W.typed + 0.9);
  const perched = !(s.act === 'fireworks' || s.act === 'return');
  if (perched) {
    dragon.x = perchX;
    dragon.y = perchY - Math.abs(Math.sin(W.clock * 0.06)) * 2;
    dragon.velocity = 0;
    if (W.clock % 70 === 0) dragon.wingState = 1;
  }
  if (s.cord) W.cordK = Math.min(1, W.cordK + 1 / 150);

  if (s.act === 'approach') {
    // they come out of the crowd and stand by the hall's door, looking up at the dragon and the queen
    const k = Math.min(1, W.t / s.dur), q = k * k * (3 - 2 * k);
    W.gren.dx = (WED_POLE_DX - 30) + (FEST_HALL_W - 62 - (WED_POLE_DX - 30)) * q;
    W.gemma.dx = (WED_POLE_DX - 6) + (FEST_HALL_W - 38 - (WED_POLE_DX - 6)) * q;
    W.walking = k < 1;
  } else W.walking = false;

  if (s.act === 'evening') {
    W.black = W.t < 60 ? W.t / 60 : (W.t < 140 ? 1 : Math.max(0, 1 - (W.t - 140) / 60));
    if (W.t === 60) wedEveningSetup();
  } else W.black = 0;

  if (s.act === 'dance') {
    if (W.t === 200 && !W.released) {
      // they raise their joined hands and let the ribbon fly into the sky
      W.released = true;
      const h = wedHands();
      W.ribbon = { x: h.x, y: h.y, t: 0 };
      e.crowd.cheer = 50;
      playSingChime();
    }
    if (W.t % 60 === 0) e.crowd.cheer = 30;
  }

  if (s.act === 'fireworks') wedFireworks();
  else wedUpdateSparks();

  if (s.act === 'return') {
    const k = Math.min(1, W.t / s.dur), q = k * k * (3 - 2 * k);
    dragon.x = W.from.x + (perchX - W.from.x) * q;
    dragon.y = W.from.y + (perchY - W.from.y) * q - Math.sin(q * Math.PI) * 20;
    dragon.velocity = 0;
    if (W.t % 10 === 0) { dragon.wingState = 1; sound.flap(); }
  }

  if (s.act === 'leave') {
    W.sky = Math.min(2, W.sky + 0.004);
    // one by one the guests on the far side of the square walk off into the dark
    if (W.t % 26 === 10) {
      const cands = e.crowd.people.filter(p => p.act !== 'lute' && p.dx > 120);
      if (cands.length) {
        const p = cands[cands.length - 1];
        e.crowd.people.splice(e.crowd.people.indexOf(p), 1);
        W.walkers.push(wedWalker(p, e.crowd.x + p.dx));
      }
    }
  }
  if (W.eerie) W.sky = Math.min(2, W.sky + 0.004);
  if (W.ribbon) { W.ribbon.t++; W.ribbon.x += 0.45; W.ribbon.y -= 1.05; if (W.ribbon.t > 420) W.ribbon = null; }
  wedWalkers(0);

  if (s.dur && W.t >= s.dur) wedNext();
}

// joined hands, between the two of them
function wedHands() {
  const W = pro.wed, e = W.e;
  const x = e.x + (W.gren.dx + W.gemma.dx) / 2;
  return { x: x, y: proGroundY(x) - 15 };
}

// ---------- the fireworks (playable) ----------
function wedFireworks() {
  const W = pro.wed, F = W.fw;
  F.t++;
  if (F.cool > 0) F.cool--;
  W.sky = 1 + 0.75 * Math.min(1, F.t / WED_FW_FRAMES);
  // flight: up and down over the square; the ground only bounces him, the top of the screen stops him
  F.vy += dragon.gravity;
  dragon.y += F.vy;
  dragon.velocity = F.vy;
  dragon.x += (width * 0.4 + Math.sin(F.t * 0.012) * width * 0.12 - dragon.x) * 0.03;
  if (dragon.y - dragon.size / 2 < 50) { dragon.y = 50 + dragon.size / 2; F.vy = Math.max(0, F.vy); }
  const gy = proGroundY(dragon.x) - 30;
  if (dragon.y + dragon.size / 2 > gy) { dragon.y = gy - dragon.size / 2; F.vy = dragon.jump * 0.8; dragon.wingState = 1; sound.flap(); }
  if (F.t === 600) showKhaleesiBanner('Look at Gemma, Cyndraxx! She is laughing like a little girl!', 220);
  if (F.t === 1080) showKhaleesiBanner('One more, my love! Make it the brightest of all!', 200);
  wedUpdateSparks();
  if (F.t >= WED_FW_FRAMES && !F.rockets.length && (F.sparks.length === 0 || F.t >= WED_FW_FRAMES + 120)) wedNext();
}

function wedFire() {
  const W = pro.wed, F = W.fw;
  if (F.cool > 0 || F.t >= WED_FW_FRAMES) return;
  F.cool = WED_FW_COOL;
  let r = Math.random() * WED_FW_TYPES.reduce((a, b) => a + b.w, 0), type = WED_FW_TYPES[0];
  for (const ty of WED_FW_TYPES) { r -= ty.w; if (r <= 0) { type = ty; break; } }
  const col = WED_FW_COLORS[Math.floor(Math.random() * WED_FW_COLORS.length)];
  let col2 = WED_FW_COLORS[Math.floor(Math.random() * WED_FW_COLORS.length)];
  if (type.id === 'heart') col2 = '#ff4d8d';
  F.rockets.push({ x: dragon.x + 26, y: dragon.y - 14, vx: 0.6 + Math.random() * 1.4, vy: -6.4 - Math.random() * 1.8,
                   type: type, col: type.id === 'willow' ? '#ffd76a' : col, col2: col2 });
  dragon.wingState = 1;
  wedWhistle();
}

function wedUpdateSparks() {
  const W = pro.wed, F = W.fw;
  F.rockets.forEach(k => {
    k.x += k.vx; k.y += k.vy; k.vy += 0.1;
    F.sparks.push({ x: k.x, y: k.y, vx: (Math.random() - 0.5) * 0.4, vy: 0.6, life: 16, max: 16, col: '#ffe9b0', g: 0.02, size: 1.4 });
    if (k.vy > -1.3 || k.y < 46) { k.done = true; wedBurst(k); }
  });
  F.rockets = F.rockets.filter(k => !k.done);
  F.sparks.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= p.drag || 0.985; p.vy *= p.drag || 0.985;
    p.life--;
    if (p.split && p.life === p.split) {
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4;
        F.sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6, life: 36, max: 36, col: p.col2 || p.col, g: 0.03, size: 1.6 });
      }
      p.life = 0;
    }
  });
  F.sparks = F.sparks.filter(p => p.life > 0);
}

function wedBurst(k) {
  const W = pro.wed, F = W.fw, ty = k.type.id;
  const add = (vx, vy, o) => F.sparks.push(Object.assign({ x: k.x, y: k.y, vx: vx, vy: vy, life: 60, max: 60, col: k.col, g: 0.035, size: 2 }, o || {}));
  if (ty === 'peony') {
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, sp = 2.2 + Math.random() * 0.6; add(Math.cos(a) * sp, Math.sin(a) * sp, { col: i % 3 ? k.col : k.col2 }); }
  } else if (ty === 'ring') {
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; add(Math.cos(a) * 3, Math.sin(a) * 3 * 0.6, { col: i % 2 ? k.col : k.col2, life: 54, max: 54 }); }
  } else if (ty === 'willow') {
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, sp = 1.4 + Math.random() * 0.8; add(Math.cos(a) * sp, Math.sin(a) * sp, { col: '#ffd76a', life: 110, max: 110, g: 0.045, drag: 0.97, trail: true, size: 1.6 }); }
  } else if (ty === 'crossette') {
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(Math.cos(a) * 2.6, Math.sin(a) * 2.6, { life: 52, max: 52, split: 26, col2: k.col2, size: 2.6 }); }
  } else if (ty === 'heart') {
    for (let i = 0; i < 50; i++) {
      const t = i / 50 * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      add(hx * 0.16, hy * 0.16, { col: i % 4 ? '#ff4d8d' : '#ffd1e8', g: 0.012, drag: 0.975, life: 74, max: 74 });
    }
  }
  F.sparks.push({ x: k.x, y: k.y, vx: 0, vy: 0, life: 10, max: 10, col: '#ffffff', g: 0, size: 18, flash: true });
  wedBang(ty === 'crossette' || ty === 'heart');
  // points: the kind, a bonus for bursting high, more for bursts in quick succession
  let pts = k.type.pts, label = k.type.name;
  if (k.y < height * 0.28) { pts += 20; label = 'HIGH ' + label; }
  F.combo = F.t - F.lastBurst < 45 ? Math.min(3, F.combo + 1) : 0;
  F.lastBurst = F.t;
  if (F.combo >= 1) { pts += 25 * F.combo; label += F.combo === 1 ? ' DOUBLE!' : ' x' + (F.combo + 1) + '!'; }
  proScore(pts, label, k.x - 30, k.y + 36, k.type.id === 'heart' ? '#ffb3cf' : '#fff3a0');
  W.e.crowd.cheer = 40;
}

// a rising whistle, made in Web Audio
function wedWhistle() {
  if (sound.muted || sound.hidden) return;
  sound.init();
  const c = sound.ctx; if (!c) return;
  const now = c.currentTime;
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(700, now);
  o.frequency.exponentialRampToValueAtTime(2100, now + 0.55);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(0.035, now + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
  o.connect(g); g.connect(c.destination);
  o.start(now); o.stop(now + 0.62);
}

// a burst: a deep thump, a fizzing bang and a trail of crackles
function wedBang(big) {
  if (sound.muted || sound.hidden) return;
  sound.init();
  const c = sound.ctx; if (!c) return;
  const now = c.currentTime;
  const o = c.createOscillator(), og = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(110, now); o.frequency.exponentialRampToValueAtTime(38, now + 0.35);
  og.gain.setValueAtTime(big ? 0.32 : 0.24, now); og.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
  o.connect(og); og.connect(c.destination); o.start(now); o.stop(now + 0.42);
  const n = c.createBufferSource(); n.buffer = sound.noiseBuffer();
  const f = c.createBiquadFilter(); f.type = 'lowpass';
  f.frequency.setValueAtTime(2600, now); f.frequency.exponentialRampToValueAtTime(260, now + 0.7);
  const ng = c.createGain();
  ng.gain.setValueAtTime(0.22, now); ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
  n.connect(f); f.connect(ng); ng.connect(c.destination); n.start(now); n.stop(now + 0.82);
  for (let i = 0; i < (big ? 9 : 6); i++) {
    const t0 = now + 0.25 + Math.random() * 0.75;
    const cs = c.createBufferSource(); cs.buffer = sound.noiseBuffer();
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000;
    const cg = c.createGain();
    cg.gain.setValueAtTime(0.05, t0); cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04);
    cs.connect(hp); hp.connect(cg); cg.connect(c.destination);
    cs.start(t0, Math.random()); cs.stop(t0 + 0.05);
  }
}

// ---------- the guests walking away in a trance ----------
function wedWalker(p, x) {
  p.dir = 1; p.act = 'trance'; p.scale = 1;
  return { p: p, x: x, phase: Math.random() * 6, stopT: 0, alpha: 1 };
}

// the guests walk on: off the square, along the road at night, over the drawbridge and into the castle's gate
function wedWalkers(shift) {
  const W = pro.wed;
  const wall = pro.wall;
  const s = wedStep();
  let speed = 0.6;
  if (W.follow) speed = 0.85;
  if (wall && wall.stopped) speed = s && s.act === 'turn' ? 0.42 : (s && s.say ? 0.22 : 0.42);
  const order = W.walkers.filter(w => w.alpha > 0).sort((a, b) => b.x - a.x);
  order.forEach((w, rank) => {
    if (w.stopT > 0) w.stopT--;
    else w.x += speed;
    w.x -= shift;
    if (wall) {
      if (!wall.stopped) w.x = Math.min(w.x, wall.x - 86 - rank * 20);   // they wait at the moat while the castle comes into view
      else if (w.x > wall.x + 12) w.alpha = Math.max(0, w.alpha - 0.03);  // through the gate, into the dark
    }
  });
  W.walkers = W.walkers.filter(w => w.alpha > 0 && w.x > -60);
}

// the night flight after the guests (called from updatePrologue while the world scrolls)
function wedStartFollow() {
  const W = pro.wed, F = pro.fest, e = W.e;
  W.follow = true;
  W.sky = 2;
  F.phase = 'done'; F.halted = false; F.done = true;
  dragon.velocity = dragon.jump * 1.3; dragon.wingState = 1; sound.flap();
  // the rest of the guests join the line: nine of them, walking ahead of him along the road
  while (W.walkers.length < 9 && e.crowd.people.length) {
    const p = e.crowd.people.pop();
    W.walkers.push(wedWalker(p, 0));
  }
  while (W.walkers.length < 9) W.walkers.push(wedWalker(proPerson({}), 0));
  W.walkers.forEach((w, i) => { w.x = width * 0.5 + i * 24; w.alpha = 1; });
  // the village's remaining lines are skipped; the castle comes in a few seconds later on level ground
  pro.line = PRO_SCRIPT[PRO_VILLAGE].length;
  levelTimerSeconds = LEVEL_DURATIONS[PRO_VILLAGE] - 9;
  pro.spawnGap = 1e9;
  proFlats.push({ a: sunnyScroll + width + 160, b: sunnyScroll + 1e6, h: WED_ROAD_H });
  showKhaleesiBanner('Stay close to them, Cyndraxx... something is wrong.', 220);
}

// while flying after them and at the drawbridge (from updatePrologue)
function wedPlayTick(shift) {
  const W = pro.wed;
  const s = wedStep();
  if (!s || !W.follow) return;
  W.clock++; W.t++;
  wedWalkers(shift);
  if (s.act === 'turn') {
    // he can swoop down in front of them, and they stop for a moment, then walk on around him
    const gY = height - groundHeight - WED_ROAD_H;
    W.walkers.forEach(w => {
      if (w.stopT === 0 && dragon.x > w.x && dragon.x - w.x < 44 && dragon.y > gY - 120) { w.stopT = 40; w.p.wave = true; }
      if (w.stopT === 0) w.p.wave = false;
    });
    if (W.t === 250) showKhaleesiBanner('Why won\'t they stop? Please, wake up! You are not damned!', 220);
    if (W.t >= WED_TURN_FRAMES || !W.walkers.length) { W.walkers.forEach(w => { w.p.wave = false; }); startCapture(); }
  }
}

// the castle dialogue: he hovers in place while Sarai calls to them (from updatePrologue)
function updateWedHalt() {
  const W = pro.wed, s = wedStep();
  W.clock++; W.t++;
  if (s && s.say) W.typed = Math.min(s.text.length, W.typed + 0.9);
  dragon.velocity = Math.sin(W.clock / 12) * -1.2;
  dragon.y += (Math.min(Math.max(dragon.y, height * 0.3), height * 0.55) + Math.sin(W.clock / 12) * 5 - dragon.y) * 0.05;
  dragon.x += (width * 0.3 - dragon.x) * 0.04;
  if (W.clock % 22 === 0) { dragon.wingState = 1; sound.flap(); }
  wedWalkers(0);
}

// the castle has rolled in and stopped (from updatePrologue): talk to the guests, then the net
function wedAtCastle() {
  const W = pro.wed;
  if (wedStep() && wedStep().act === 'follow') wedNext();
  khaleesiBannerTimer = 0;
  W.sky = 2;
}

// debug key L: the village festival, straight to the wedding at sunset
function debugStartWedding() {
  resetGame();
  startPrologueLevel(PRO_VILLAGE);
  pro.title = 0; pro.fadeIn = 0;
  pro.line = 4;
  levelTimerSeconds = 33;
  pro.ents = [];
  proSpawnFestival(8);
  const F = pro.fest, e = F.ent;
  F.halted = true; F.announced = true;
  const px = e.x + FEST_HALL_W * 0.42, py = festHallTop(e) - 16;
  dragon.x = px; dragon.y = py;
  startWedding(px, py, 'evening');
}
