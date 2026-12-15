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
const WED_TURN_FRAMES = 480;                // pleading with the guests at the drawbridge, before the net
const WED_STORY_FRAMES = 540;               // the storybook picture, 9 s (a tap moves on)
const WED_STORY_CAPTION = 'They let the ribbon fly into the sunset, and the whole village danced for Gren and Gemma.';
const weddingImg = new Image(); weddingImg.src = 'assets/images/wedding.jpg';
const WED_ROAD_H = 34;                      // the road at the castle is raised above the button strip, so the drawbridge shows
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
    { act: 'story', dur: WED_STORY_FRAMES },         // the storybook picture, as the ribbon flies off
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

// dressed as in the storybook picture: he is bearded in an olive tunic, she is fair-haired in a blue gown
function wedPerson(groom) {
  return proPerson(groom
    ? { costume: { tunic: '#6a6430', pants: '#4a3020', hair: '#6a4522' }, dress: false, scale: 1.12, dir: -1,
        look: { hat: 0, beard: true, skin: '#e2b48c', apron: false }, groom: true }
    : { costume: { tunic: '#4a6f8c', pants: '#3a5a74', hair: '#e2b95a' }, dress: true, scale: 1.12, dir: -1,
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
    fw: { t: 0, vy: 0 },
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
    W.fw = { t: 0, a: -Math.PI / 2, from: { x: dragon.x, y: dragon.y } };   // he flies the loops on his own, like the level-clear celebration
    fwReset();   // the shared fireworks (fireworks.js)
    dragon.wingState = 1; sound.flap();
    W.e.crowd.people.forEach(p => { if (p.act !== 'lute') p.act = 'wave'; });
    showKhaleesiBanner('Light up the sky, Cyndraxx! Press FIREWORK!', 260);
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
  if (s.act === 'fireworks') return;         // he flies on his own; only the FIREWORK button does anything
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
  else fwUpdate();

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
  W.sky = 1 + 0.75 * Math.min(1, F.t / WED_FW_FRAMES);
  // flight: he loops over the square on his own (as in the level-clear celebration), rising off the roof into it
  F.a += 0.035;
  const rx = Math.min(140, width * 0.3), ry = 80;
  const lx = width * 0.45 + Math.cos(F.a) * rx, ly = height * 0.3 + Math.sin(F.a) * ry;
  const k = Math.min(1, F.t / 90), q = k * k * (3 - 2 * k);
  const oy = dragon.y;
  dragon.x = F.from.x + (lx - F.from.x) * q;
  dragon.y = F.from.y + (ly - F.from.y) * q;
  dragon.velocity = (dragon.y - oy) * 2;
  dragon.wingState = 0.9;
  if (F.t % 24 === 0) sound.flap();
  if (F.t === 600) showKhaleesiBanner('Look at Gemma, Cyndraxx! She is laughing like a little girl!', 220);
  if (F.t === 1080) showKhaleesiBanner('One more, my love! Make it the brightest of all!', 200);
  fwUpdate();
  if (F.t >= WED_FW_FRAMES && !fireworks.rockets.length && (fireworks.sparks.length === 0 || F.t >= WED_FW_FRAMES + 120)) wedNext();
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
  pro.line = 3;
  levelTimerSeconds = 33;
  pro.ents = [];
  proSpawnFestival(8);
  const F = pro.fest, e = F.ent;
  F.halted = true; F.announced = true;
  const px = e.x + FEST_HALL_W * 0.42, py = festHallTop(e) - 16;
  dragon.x = px; dragon.y = py;
  startWedding(px, py, 'evening');
}
