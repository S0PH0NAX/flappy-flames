// story.js — the story scroll: the tale so far on a parchment, shown on the level-end screens (in place of the
// old kill counts, screens.js). The share post (generateSharePostGraphic(), ui.js) shows only the latest episode,
// in words that spoil nothing (STORY_SHARE).
// STORY_TALE is the whole tale in order. storyNow() is the chapter being played (or about to start);
// storySoFar() gives the chapters before it, left out or reworded by what this player did (when() and functions).
// On the level-end screens the parchment unrolls, then scrolls by itself (STORY_SPEED); a drag, the mouse wheel or
// the up and down arrows move it by hand (storyScroll). Text rules: no quotation marks, parentheses or italics.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

const STORY_SPEED = 0.42;            // px a frame the parchment scrolls by itself
const STORY_OPEN = 45;               // frames it takes to unroll
const STORY_HOLD = 120;              // frames it rests at the top before it starts to scroll
const STORY_FONT = 'Georgia, "Times New Roman", serif';
let kingsFate = null;                // 'killed' or 'spared': Sarai's judgment on Phaeton and King Creon (wizChoose(), wizard.js)
let storyScroll = null;              // { t, y, max, dragY, held }: the parchment on the level-end screen

// id, title, long (the text, or a function that returns it), when (left out if it returns false)
const STORY_TALE = [
  { id: 'meadow', title: 'The Meadow',
    long: 'Dragon Queen Sarai and her dragon Cyndraxx flew free over the spring meadows, and all the world was theirs.' },
  { id: 'village', title: 'The Wedding',
    long: 'They sang on the festival roof and danced at the wedding of Gren and Gemma. That night they followed the entranced guests to the slavers’ castle, and a net dragged them out of the sky. Sarai was taken in chains. Cyndraxx broke loose.' },
  { id: 'l1', title: 'The Siege',
    long: 'Cyndraxx came back with fire. He burned the slavers’ towers one by one, searching for her.' },
  { id: 'l2', title: 'The Nobles',
    long: () => 'Knights in armor rode out against him.' +
      (gameStats.kingsBeheaded + gameStats.queensBeheaded > 0 ? ' He took the heads of the nobles who had grown rich on chains.' : '') +
      (metClement ? ' In a golden cathedral a priest named Clement the Simple stopped his fire with a sphere of light and sent him away full of dread.' : '') },
  { id: 'dungeon', title: 'The Dungeon',
    long: 'Sarai stole the keys and a dagger from her drunken guard, and went out through the dark, hiding from every eye.' },
  { id: 'l3', title: 'The Battlements',
    long: 'She called to him from the battlements, and he burned a road toward the heart of the castle.' },
  { id: 'boss', title: 'The Siege Tower',
    long: 'A siege tower as big as a hill came for him. He brought it down in flames, but a last arrow on a chain pierced his heart and dragged him into the pit.' },
  { id: 'jenkins', title: 'The Bargain',
    long: () => jenkRefused
      ? 'As he lay dying, Brown Jenkins came out of the dark and offered him life at the price of Nyarlathotep. Cyndraxx refused, and climbed back to the living alone.'
      : 'He died in the dark dreaming of Sarai. Brown Jenkins brought him back, and now he owes a debt to Nyarlathotep.' },
  { id: 'cave', title: 'The Caves', when: () => !jenkRefused,
    long: 'He felt his way through the black caves by the light of his own fire, past webs and leaping spiders.' },
  { id: 'drow', title: 'Sherazzendar', when: () => !jenkRefused || seluMirror,
    long: () => seluMirror
      ? 'In the drow city he fought beside Queen Seluna at the lake of tears. Her spider Ilythra died there, and the Angel that Weeps took hold of the queen until Nyarlathotep tore it out of her. She gave him a dark mirror.'
      : 'In the drow city Queen Seluna begged his help against the Angel that Weeps. He said it was not his concern, and she banished him to the surface.' },
  { id: 'rescue', title: 'The Vigil',
    long: () => 'Sarai crept into Clement’s cathedral by night, where families knelt as if asleep' + (vigilSaved >= 3
      ? ', and led them home. Clement found his chapels empty, and the Angel that Weeps answered his prayer.'
      : (vigilSaved ? '. She led some of them home, and had to leave the rest behind.' : '. She came out into the night alone.') + ' Clement knew that a thief had been in his house, and the Angel that Weeps answered his prayer.') },
  { id: 'l4', title: 'The Emerald Night',
    long: 'Under an emerald sky Cyndraxx melted the armored knights and flew on through the arrows.' },
  { id: 'banquet', title: 'The Feast',
    long: 'Sarai walked through the nobles’ feast with a dagger in her hand, dived out of the great window, and called Cyndraxx to her across the moonlight.' },
  { id: 'l5', title: 'The Golden Knights',
    long: 'The king sent his golden knights. Cyndraxx tore the shields out of their hands and wore the gold himself.' },
  { id: 'nave', title: 'The Cathedral', when: now => naveDone || storyIndex(now) > storyIndex('reunion'),
    long: 'Clement gave himself to the Angel, and tentacles burst from his head. His marble statues woke and flew, and Cyndraxx fought them through the burning banners of the nave.' },
  { id: 'reunion', title: 'Together Again',
    long: 'High on the castle Sarai leaped from her balcony onto his back. Dragon and queen were together again.' },
  { id: 'colossus', title: 'Threnody',
    long: 'The wizard Phaeton swelled the gold knight Threnody into a colossus. They broke his armor open, and he died free, with his thanks on his lips.' },
  { id: 'carry', title: 'The Grove',
    long: 'They carried his cursed sword into the forest and sang the dryads out of their trees. Goldleaf grew a great tree around the blade.' },
  { id: 'forest1', title: 'The Blight',
    long: () => 'They burned the blight out of the elder wood, and the healthy boughs burst into blossom.' + (forOwlAlly ? ' An owlbear, bitten free of her vines, ran beside them.' : '') },
  { id: 'forest2', title: 'The Thorn Hulk',
    long: 'Deeper in, a hulk of thorns came out of the dark, and they left it in ashes.' },
  { id: 'tree', title: 'The Mother Tree',
    long: 'They cleansed the Mother Tree from root to crown, where three owlets waited in the nest.' },
  { id: 'dryad', title: 'The Lost Dryad',
    long: 'The blight had taken a dryad of the grove. They burned the sores from her bark, and she woke healed.' },
  { id: 'faerie', title: 'The Faerie Gate',
    long: () => faeEnding === 'fey'
      ? 'The fey danced and played for them by moonlight. Then Sarai and Cyndraxx flew through the gate into the Feywild, where one great eye watches among the stars.'
      : 'The fey danced and played for them by moonlight. The gate to the Feywild stood open, but they turned back to finish what they had begun.' },
  { id: 'strings', title: 'The Puppet Castle',
    long: 'The castle hung on the threads of the Angel that Weeps, its people jerking like puppets. They burned the threads and set them free.' },
  { id: 'tower', title: 'The Wizard’s Tower',
    long: 'They climbed the turning walls of Phaeton’s tower, with witchfire rising at their heels.' },
  { id: 'wizard', title: 'Phaeton',
    long: () => faeEnding === 'helpless'
      ? 'At the crown stood Phaeton. Cyndraxx had nothing that could turn his magic, and there he fell.'
      : 'Queen Seluna’s mirror turned Phaeton’s own spells back on him. ' + (kingsFate === 'killed'
        ? 'He and King Creon begged for their lives. Sarai gave her word, and Cyndraxx left only ash.'
        : kingsFate === 'spared' ? 'He and King Creon begged for their lives, and Sarai let them ride away.'
          : 'He and King Creon begged Sarai for their lives.') },
  { id: 'clem', title: 'The Stone Host',
    long: 'Clement fled before them and called a host of stone angels out of the dust. They broke on the mirror and on the towers.' },
  { id: 'ascent', title: 'The Climb',
    long: 'On a broken piece of the cathedral they rode up through the clouds, cutting the lost out of their cocoons on the way.' },
  { id: 'glass', title: 'The Window World', when: () => glassHeart,
    long: 'A broken window swallowed them on the way up, and they flew through a world of glass where the martyrs watched. The mirror broke them out.' },
  { id: 'angel', title: 'The Angel that Weeps',
    long: 'They cut Clement down and found him long dead. With the signs of Nyarlathotep in his fire, Cyndraxx chained the Angel that Weeps, and Nyarlathotep devoured her.' },
  { id: 'epi', title: 'The Renewed Kingdom',
    long: () => faeEnding === 'fell'
      ? 'The floor of the sky gave way with everyone on it. It was too heavy, and Cyndraxx let it go.'
      : 'The floor of the sky gave way, and Cyndraxx would not let go. His broodmates came out of the dawn and set it down among the ruins. Sarai refused the crown, and a free village grew where the castle had been.' }
];
// The share post tells only the latest episode, and friends who have not played may read it: no deaths, betrayals,
// choices, outcomes or endings here, only the scene that is set. [title, text]
const STORY_SHARE = {
  meadow: ['The Meadow', 'Dragon Queen Sarai climbed onto the back of her dragon Cyndraxx, and they flew out over the spring meadows, looking for a sheep.'],
  village: ['The Festival', 'Cyndraxx landed on the roof of the festival hall and sang with the whole village. He is not a gifted singer.'],
  l1: ['The Siege', 'Cyndraxx flew at the slavers’ castle with fire in his throat, and tower after tower rose to meet him.'],
  l2: ['The Nobles', 'The nobles of the castle came out on their towers, with armored knights to guard them. Cyndraxx was not impressed.'],
  dungeon: ['The Dungeon', 'One dagger, a long dark dungeon, and a great many guards. Dragon Queen Sarai took a deep breath and stepped into the shadows.'],
  l3: ['The Battlements', 'Archers on the walls, boulders in the air, and Cyndraxx in the middle of it all, burning his way through.'],
  boss: ['The Siege Tower', 'The ground shook. A siege tower as big as a hill came rolling out of the night, bristling with cannons and archers, and Cyndraxx flew straight at it.'],
  jenkins: ['The Pit', 'Far below the castle, in the dark, something small and strange was waiting to speak with Cyndraxx.'],
  cave: ['The Caves', 'Black tunnels, glowing eyes, and only his own fire to see by. Cyndraxx does not like spiders.'],
  drow: ['The City Below', 'Deep under the earth Cyndraxx found a city of neon towers, and its queen had been expecting him.'],
  rescue: ['The Vigil', 'By night Dragon Queen Sarai stole into the great cathedral, where whole families had walked in and none had come out.'],
  l4: ['The Emerald Night', 'Under an emerald sky the armored knights stood on every tower, and the arrows came down like rain.'],
  banquet: ['The Feast', 'Dragon Queen Sarai was not invited to the nobles’ feast. She came anyway.'],
  l5: ['The Golden Knights', 'The king sent out his golden knights, whose shields no fire can burn. Cyndraxx decided he would like one of those shields.'],
  nave: ['The Cathedral', 'Cyndraxx flew through a stained-glass window into a cathedral full of marble angels. Then one of them moved.'],
  reunion: ['The Castle Heights', 'Above the smoke the castle was quiet at last. Cyndraxx flew from tower to tower, listening for one voice.'],
  colossus: ['The Colossus', 'A knight as tall as a cathedral stepped out of the castle, and Cyndraxx looked very small in front of him.'],
  carry: ['The Forest', 'With a giant’s sword in his claws, Cyndraxx flapped hard and headed for the old forest.'],
  forest1: ['The Elder Wood', 'Something was rotting the elder wood from the inside, and it had thorns. Cyndraxx brought the cure, which was fire.'],
  forest2: ['The Deep Forest', 'The deeper they flew, the darker the wood became, and the thing in the clearing was bigger than the trees.'],
  tree: ['The Mother Tree', 'The oldest tree in the world turned slowly above them, branch over branch, and they began to climb.'],
  dryad: ['The Heart of the Wood', 'At the heart of the wood something tore itself out of the ground, crowned with thorns, and turned to look at them.'],
  faerie: ['The Faerie Theater', 'On a moonlit night the fey put on a play in the forest, and a dragon had the best seat in the house.'],
  strings: ['The Puppet Castle', 'Pale threads hung down out of the clouds over the castle, and everyone on its walls moved like a puppet.'],
  tower: ['The Wizard’s Tower', 'The walls of the wizard’s tower turned round and round, and Cyndraxx climbed through them with green fire rising at his tail.'],
  wizard: ['The Wizard', 'At the crown of the tower the wizard was waiting, and he had been studying dragons.'],
  clem: ['The Stone Host', 'Through the castle at full speed, by night, with a host of stone angels on the wing. Cyndraxx did not slow down.'],
  ascent: ['The Climb', 'They rode a broken piece of a cathedral up through the storm, toward whatever was holding the threads.'],
  glass: ['The Window World', 'Somewhere between the clouds and the stars, everything turned to stained glass, and the glass did not hold still.'],
  angel: ['The Top of the Sky', 'Above the last cloud, at the top of the sky, something with a great many eyes looked down at Cyndraxx.'],
  epi: ['The Last Chapter', 'Dragon Queen Sarai and Cyndraxx flew all the way to the end of their story. You will have to fly there yourself to find out what happened.']
};

function storyIndex(id) { return id === 'end' ? STORY_TALE.length : STORY_TALE.findIndex(c => c.id === id); }
// the chapter being played, or the one a level-end screen leads to
function storyNow() {
  if (state === 'LEVEL_DIALOGUE') {
    if (levelDialogueType === 'VICTORY') return faeEnding === 'fey' ? 'strings' : faeEnding === 'helpless' ? 'clem' : 'end';
    const next = { INTRO: 'l1', LEVEL1_CLEAR: 'l2', LEVEL2_CLEAR: 'dungeon', DUNGEON_CLEAR: 'l3', BOSS_CLEAR: 'rescue',
      CAVE_CLEAR: 'rescue', RESCUE_CLEAR: 'l4', LEVEL4_CLEAR: 'banquet', BANQUET_CLEAR: 'l5' }[levelDialogueType];
    if (next) return next;
  }
  if (bossFall || jenkinsRejected) return 'jenkins';     // the pit, his death, Brown Jenkins
  if (ret) return ret.phase;
  if (forest) return forest.phase === 'boss' ? 'dryad' : forest.phase === 'play' ? 'forest' + forest.lvl : forest.phase;
  if (colossus) return 'colossus';
  if (reunion) return 'reunion';
  if (nave) return naveReturnTrip ? 'reunion' : 'nave';
  if (pool || drow) return 'drow';
  if (caveLevel > 0) return 'cave';
  if (dungeon) return dungeon.rc ? 'rescue' : dungeon.bq ? 'banquet' : 'dungeon';
  if (atBossFight()) return 'boss';
  if (inPrologue()) return currentLevel === PRO_MEADOW ? 'meadow' : 'village';
  return 'l' + Math.max(1, Math.min(FINAL_LEVEL, currentLevel));
}
// the chapters already told: [{ id, title, long }]
function storySoFar() {
  const now = storyNow(), n = Math.max(0, storyIndex(now)), val = v => typeof v === 'function' ? v() : v;
  return STORY_TALE.slice(0, n).filter(c => !c.when || c.when(now)).map(c => ({ id: c.id, title: c.title, long: val(c.long) }));
}

// break text into lines no wider than w, in g's current font
function storyWrap(g, text, w) {
  const out = [];
  let line = '';
  text.split(' ').forEach(word => {
    const t = line ? line + ' ' + word : word;
    if (line && g.measureText(t).width > w) { out.push(line); line = word; } else line = t;
  });
  if (line) out.push(line);
  return out;
}

// the parchment: a sheet between two wooden rollers, its lower one at h * open. Returns the box the text goes in.
function drawParchment(g, x, y, w, h, open, r) {
  const top = y + r, bot = y + r + (h - 2 * r) * open, px = x + r * 0.9, pw = w - r * 1.8;
  g.save();
  const gr = g.createLinearGradient(px, 0, px + pw, 0);
  gr.addColorStop(0, '#c9a877'); gr.addColorStop(0.08, '#ead3a4'); gr.addColorStop(0.5, '#f4e4bf'); gr.addColorStop(0.92, '#ead3a4'); gr.addColorStop(1, '#c09d6b');
  g.fillStyle = gr;
  // ragged edges down both sides (hash2() keeps them still)
  const step = r * 1.1;
  g.beginPath(); g.moveTo(px, top);
  for (let yy = top, i = 0; yy < bot; yy += step, i++) g.lineTo(px + hash2(i, 3) * r * 0.32, yy);
  g.lineTo(px, bot); g.lineTo(px + pw, bot);
  for (let yy = bot, i = 0; yy > top; yy -= step, i++) g.lineTo(px + pw - hash2(i, 7) * r * 0.32, yy);
  g.lineTo(px + pw, top); g.closePath(); g.fill();
  // the shade under the upper roller and over the lower one
  [[top, 1], [bot, -1]].forEach(([yy, d]) => {
    const s = g.createLinearGradient(0, yy, 0, yy + d * r * 1.8);
    s.addColorStop(0, 'rgba(80,45,15,0.45)'); s.addColorStop(1, 'rgba(80,45,15,0)');
    g.fillStyle = s; g.fillRect(px, d > 0 ? yy : yy - r * 1.8, pw, Math.min(r * 1.8, Math.max(0, bot - top)));
  });
  // the rollers, with gold knobs
  [y + r, bot].forEach(yy => {
    const s = g.createLinearGradient(0, yy - r, 0, yy + r);
    s.addColorStop(0, '#5a3218'); s.addColorStop(0.35, '#a8683a'); s.addColorStop(1, '#341a0a');
    g.fillStyle = s; g.fillRect(x + r * 0.5, yy - r * 0.8, w - r, r * 1.6);
    [x + r * 0.45, x + w - r * 0.45].forEach(kx => {
      g.fillStyle = '#8a5f12'; g.beginPath(); g.arc(kx, yy, r * 0.95, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f1c40f'; g.beginPath(); g.arc(kx - r * 0.12, yy - r * 0.15, r * 0.62, 0, Math.PI * 2); g.fill();
    });
  });
  g.restore();
  return { x: px + r * 0.9, y: top + r, w: pw - r * 1.8, h: Math.max(0, bot - top - 2 * r) };
}

// ---- the level-end screens ----
// Does this screen show the scroll (it has no speech of Sarai's)?
function storyScreen() { return state === 'LEVEL_DIALOGUE' && !LEVEL_SPEECH[levelDialogueType]; }
// where everything goes; checkLevelDialogueClick() in input.js reads the button from it (the control buttons are hidden here)
function storyLayout() {
  const btnW = 220, btnH = 46, btnY = height - btnH - 22;
  const pSize = 84, pY = 132, boxY = pY + pSize + 34;
  const boxW = Math.min(width - 20, 420);
  return { btnW, btnH, btnX: (width - btnW) / 2, btnY, pSize, pY, boxX: (width - boxW) / 2, boxY, boxW, boxH: btnY - 22 - AW_STRIP_H - boxY };
}
function drawStoryScroll(L) {
  if (!storyScroll) storyScroll = { t: 0, y: 0, max: 0, dragY: null, held: 0, lines: null, w: 0 };
  const S = storyScroll;
  S.t++;
  const k = Math.min(1, S.t / STORY_OPEN), open = k * k * (3 - 2 * k);
  const box = drawParchment(ctx, L.boxX, L.boxY, L.boxW, L.boxH, open, 11);
  const px = 16, lineH = 22;
  if (!S.lines || S.w !== box.w) {                      // laid out once, and again if the screen turns
    S.w = box.w; S.lines = [];
    let y = 18;
    storySoFar().forEach((c, i) => {
      if (i) y += 16;
      S.lines.push({ y: y, text: c.title, head: true }); y += 24;
      ctx.font = px + 'px ' + STORY_FONT;
      storyWrap(ctx, c.long, box.w).forEach(t => { S.lines.push({ y: y, text: t }); y += lineH; });
    });
    S.len = y;
  }
  const full = L.boxH - 4 * 11;                         // the text window once it is open
  S.max = Math.max(0, S.len - full);
  if (S.held > 0) S.held--;
  else if (S.dragY === null && S.t > STORY_OPEN + STORY_HOLD) S.y += STORY_SPEED;
  S.y = Math.max(0, Math.min(S.max, S.y));
  ctx.save();
  ctx.beginPath(); ctx.rect(L.boxX, box.y - 2, L.boxW, box.h + 4); ctx.clip();
  ctx.textAlign = 'center';
  S.lines.forEach(l => {
    const yy = box.y + l.y - S.y;
    if (yy < box.y - 30 || yy > box.y + box.h + 30) return;
    ctx.font = l.head ? 'bold 17px ' + STORY_FONT : px + 'px ' + STORY_FONT;
    ctx.fillStyle = l.head ? '#8a1f1a' : '#3a2412';
    ctx.fillText(l.text, box.x + box.w / 2, yy);
  });
  ctx.restore();
  // a thin mark at the side shows how far down the tale he is
  if (open >= 1 && S.max > 0) {
    const mh = Math.max(24, box.h * full / S.len);
    ctx.fillStyle = 'rgba(90,50,20,0.45)';
    ctx.fillRect(box.x + box.w + 4, box.y + (box.h - mh) * (S.y / S.max), 3, mh);
  }
}
function storyMove(dy) {                                // by hand: it waits a while before it goes on by itself
  if (!storyScroll) return;
  storyScroll.y = Math.max(0, Math.min(storyScroll.max, storyScroll.y + dy));
  storyScroll.held = 240;
}
function storyGrab(clientY) { if (storyScroll && clientY !== undefined) storyScroll.dragY = clientY; }
function storyDrag(clientY) {
  if (!storyScreen() || !storyScroll || storyScroll.dragY === null) return;
  const sc = height / canvas.getBoundingClientRect().height;
  storyMove((storyScroll.dragY - clientY) * sc);
  storyScroll.dragY = clientY;
}
function storyDrop() { if (storyScroll) storyScroll.dragY = null; }
window.addEventListener('touchmove', e => { if (e.touches.length) storyDrag(e.touches[0].clientY); }, { passive: true });
window.addEventListener('mousemove', e => { if (e.buttons & 1) storyDrag(e.clientY); else storyDrop(); });
window.addEventListener('wheel', e => { if (storyScreen()) storyMove(e.deltaY * 0.6); }, { passive: true });
window.addEventListener('keydown', e => {
  if (storyScreen() && (e.code === 'ArrowUp' || e.code === 'ArrowDown')) { e.preventDefault(); storyMove(e.code === 'ArrowUp' ? -44 : 44); }
});

// ---- the share post: the latest episode alone, as big as fits ----
// the one being played, or on a level-end screen the one just finished
function storyEpisode() {
  if (state !== 'LEVEL_DIALOGUE') return storyNow();
  const told = storySoFar();
  return told.length ? told[told.length - 1].id : 'meadow';
}
function drawStoryShare(g, x, y, w, h) {
  const [title, text] = STORY_SHARE[storyEpisode()] || STORY_SHARE.meadow, box = drawParchment(g, x, y, w, h, 1, 26);
  let px = 58, lines;
  for (; px > 20; px--) {
    g.font = px + 'px ' + STORY_FONT;
    lines = storyWrap(g, text, box.w - 40);
    if ((lines.length + 2) * px * 1.4 <= box.h) break;
  }
  const lh = px * 1.4, cx = box.x + box.w / 2, y0 = box.y + (box.h - (lines.length + 1.6) * lh) / 2 + px;
  g.textAlign = 'center';
  g.fillStyle = '#8a1f1a'; g.font = 'bold ' + Math.round(px * 1.2) + 'px ' + STORY_FONT;
  g.fillText(title, cx, y0, box.w);
  g.fillStyle = '#3a2412'; g.font = px + 'px ' + STORY_FONT;
  lines.forEach((l, i) => g.fillText(l, cx, y0 + (i + 1.6) * lh));
}
