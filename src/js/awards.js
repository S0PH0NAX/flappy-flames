// awards.js — the medals, and the unbroken bonus.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// Most medals have three levels, bronze, silver and gold (AWARDS[].tiers): the first comes early in the game, and the next one
// upgrades it. awStep() runs once per game step (loop() in main.js) and watches the game: which chapter of the story is being
// played (storyNow(), story.js), hearts lost, Sarai caught, and what the medals count; a few places report to it with awCount().
// A medal is paid at once (awReach()), but nothing is shown in flight: it waits in awRun.pend for the end of the level, when the
// ceremony (awShow, awShowStep(), awShowDraw(), awShowTap()) freezes the game before the level-complete screen, or before the
// next part starts where there is no such screen: fireworks, the medal spinning close up in its metal (melting into the better
// one when it is an upgrade), and Sarai's praise (each medal's `say`, one line a level). Then the strip of all medals on the
// level-end screens (awDrawStrip()) and the full list with every level's goal (#awardsModal, awOpen()).
// When the chapter moves forward, awChapterDone() pays the unbroken bonus: AW_BONUS points for every chapter in a row finished
// without a checkpoint restart, growing up to AW_BONUS_MAX. A checkpoint (resetToCheckpoint(), ui.js) ends the streak; a noble
// head spent to continue does not. Medals pay once in a run and stay lit on this device for good (localStorage).

const AW_BONUS = 250, AW_BONUS_MAX = 1500;
const AW_STRIP_H = 106;
const AW_PAY = [0, 200, 500, 1500];                  // points for bronze, silver, gold
const AW_METALS = [null,
  { name: 'BRONZE', l: '#ffd9ae', a: '#d98b4e', b: '#a75c2b', d: '#5c2d12', glow: '255,170,110' },
  { name: 'SILVER', l: '#ffffff', a: '#ccd5e2', b: '#8d9ab0', d: '#454f63', glow: '205,225,255' },
  { name: 'GOLD', l: '#fff6c4', a: '#f3c33c', b: '#c08a16', d: '#6b4606', glow: '255,215,90' }];
// in the order they can first be won. tiers: [needed, what to do]; one tier alone is gold. count: what awRun.n key it follows
// (its own id if left out). hide: named only once it is won. say: Sarai's words for each level
const AWARDS = [
  { id: 'petals', icon: '🌸', name: 'PETAL DANCER', tiers: [[3, 'Fly through 3 petal rings'], [8, 'Fly through 8 petal rings'], [15, 'Fly through 15 petal rings']],
    say: ['There are petals in your horns, and you have never looked prettier.', 'You turn through the air like you were born dancing.', 'Every flower in the meadow opened just to watch you fly.'] },
  { id: 'untouched', icon: '💎', name: 'UNTOUCHED', tiers: [[1, 'Finish a level without losing a heart'], [3, 'Finish 3 levels without losing a heart'], [6, 'Finish 6 levels without losing a heart']],
    say: ['Not one scratch on you. Hold still, let me check again.', 'They throw everything they have, and you are simply not there.', 'I have stopped worrying when you fly into arrows. Almost.'] },
  { id: 'song', icon: '🎶', name: 'CROWD PLEASER', tiers: [[8, 'Sing 8 notes'], [25, 'Sing 25 notes'], [50, 'Sing 50 notes']],
    say: ['You were a little flat, and I loved every note.', 'They were humming your song all the way home.', 'Bards will steal that one. We should be flattered.'] },
  { id: 'fireworks', icon: '🎆', name: 'SKY PAINTER', tiers: [[10, 'Send up 10 fireworks'], [30, 'Send up 30 fireworks'], [70, 'Send up 70 fireworks']],
    say: ['You painted the whole sky for me.', 'Children will remember that sky when they are old.', 'The stars are going to have to try harder after tonight.'] },
  { id: 'embers', icon: '🔥', name: 'SIEGE BREAKER', tiers: [[10, 'Burn 10 towers'], [35, 'Burn 35 towers'], [80, 'Burn 80 towers']],
    say: ['Ten towers down. They built them so tall, too.', 'They are running out of towers, Cyndraxx.', 'There is hardly a wall left standing for you to land on.'] },
  { id: 'archers', icon: '🏹', name: 'ARROWPROOF', tiers: [[1, 'Catch an archer out of hiding'], [3, 'Catch 3 archers out of hiding'], [5, 'Catch 5 archers out of hiding']],
    say: ['He ducked behind the wall, and you got him anyway.', 'I heard an archer drop his bow at the sight of you.', 'Five of them! I have never seen anyone catch five. They hide so well.'] },
  { id: 'treasure', icon: '💰', name: 'TREASURE HOARD', tiers: [[1, 'Claim a treasure from a chest'], [3, 'Claim 3 treasures from chests'], [6, 'Claim 6 treasures from chests']],
    say: ['Your first treasure! Every dragon remembers their first.', 'That is a very respectable little hoard.', 'You are going to need a bigger cave, my love.'] },
  { id: 'crowns', icon: '👑', name: 'CROWN COLLECTOR', tiers: [[1, 'Take a noble head'], [4, 'Hold 4 noble heads at once'], [8, 'Hold 8 noble heads at once']],
    say: ['That one sold people for silver. Nobody will be sad.', 'Four crowns, and not one of them ever earned it.', 'The nobles have started wearing hats instead.'] },
  { id: 'shadow', icon: '🌙', name: 'SHADOW', tiers: [[1, 'Finish a stealth mission without being caught'], [2, 'Finish 2 stealth missions without being caught'], [3, 'Finish all 3 stealth missions without being caught']],
    say: ['Not one of them saw me. You taught me to be patient.', 'I walked right past them, thinking of you the whole way.', 'Even the shadows lost sight of me. I am rather proud of that one.'] },
  { id: 'blade', icon: '🗡️', name: 'SILENT BLADE', tiers: [[5, 'Take 5 enemies by stealth'], [20, 'Take 20 enemies by stealth'], [40, 'Take 40 enemies by stealth']],
    say: ['My hands were shaking. Then I thought of you, and they stopped.', 'They should have posted more guards. They really should have.', 'A dagger is not dragon fire, but it is quieter.'] },
  { id: 'lastheart', icon: '❤️', name: 'LAST HEART', tiers: [[1, 'Finish a level or a boss with one heart left'], [2, 'Do it twice'], [4, 'Do it 4 times']],
    say: ['One heart left, and you still would not turn back.', 'You frighten me when you do that. Do not stop.', 'It was never the number of hearts. It was always yours.'] },
  { id: 'unbroken', icon: '⛓️', name: 'UNBROKEN', tiers: [[3, 'Finish 3 chapters in a row without a checkpoint'], [6, 'Finish 6 chapters in a row without a checkpoint'], [12, 'Finish 12 chapters in a row without a checkpoint']],
    say: ['Three in a row! Nothing slows you down.', 'You have not stumbled once. I have been counting.', 'I have run out of words for you, and I am a queen. We have a lot of words.'] },
  { id: 'rider', icon: '🐉', name: 'DRAGON QUEEN RIDES', tiers: [[1, 'Reach Sarai on her tower'], [2, 'Reach Sarai on her tower twice'], [3, 'Reach Sarai on her tower 3 times']],
    say: ['You came for me. You always come for me.', 'There is no throne I like better than your back.', 'Next time I am going to stand on the tallest one. Just to watch you climb.'] },
  { id: 'bosses', icon: '⚔️', name: 'GIANT KILLER', tiers: [[1, 'Defeat a boss'], [3, 'Defeat 3 bosses'], [5, 'Defeat all 5 great bosses']],
    say: ['It was as big as a hill, and it is not there anymore.', 'They keep getting bigger. You keep winning.', 'There is nothing left in this world large enough to scare you.'] },
  { id: 'torches', icon: '🕯️', name: 'TORCHBEARER', tiers: [[6, 'Light 6 torches in the caves'], [15, 'Light 15 torches in the caves'], [28, 'Light 28 torches in the caves']],
    say: ['You lit a way through the dark, all on your own.', 'I would follow that light anywhere.', 'There was no light down there at all until you brought it.'] },
  { id: 'families', icon: '🕊️', name: 'KEEPER OF THE FLOCK', tiers: [[1, 'Lead a family out of the vigil'], [2, 'Lead 2 families out of the vigil'], [3, 'Lead every family out of the vigil']],
    say: ['A family is walking home tonight because of us.', 'Did you see the little one wave at the sky? That was for you.', 'All of them. We brought out every single one.'] },
  { id: 'shield', icon: '🛡️', name: 'GOLDEN SCALES', tiers: [[1, 'Tear the shield from a gold knight'], [2, 'Take 2 golden shields'], [4, 'Take 4 golden shields']],
    say: ['Gold suits you. I always said so.', 'He looked so surprised when you took it.', 'We could roof a palace with these.'] },
  { id: 'inferno', icon: '⛪', name: 'PURITY OF FIRE', tiers: [[3, 'Burn 3 banners in the cathedral'], [7, 'Burn 7 banners in the cathedral'], [12, 'Set the whole cathedral ablaze']],
    say: ['Those words hung over people for years. Now they are smoke.', 'You can read a cathedral better by firelight.', 'I could see that fire from my tower, and I knew it was you.'] },
  { id: 'angels', icon: '🗿', name: 'STONE BREAKER', tiers: [[2, 'Shatter 2 stone angels'], [6, 'Shatter 6 stone angels'], [12, 'Shatter 12 stone angels']],
    say: ['They were made of marble. You are made of something better.', 'Somebody will have a great deal of sweeping to do.', 'Stone lasts forever, they told me. They had not met you.'] },
  { id: 'owlbear', icon: '🦉', name: 'FRIEND OF THE WOOD', count: 'wood', tiers: [[1, 'Free the owlbear'], [2, 'Bring her home to her nest'], [3, 'Heal the lost dryad with her at your side']],
    say: ['You could have flown past her, and you did not. That is why I love you.', 'Three owlets have their mother back tonight.', 'The whole wood knows your name now. I heard the leaves say it.'] },
  { id: 'threads', icon: '✂️', name: 'LIBERATOR', count: 'free', tiers: [[8, 'Free 8 people from the threads'], [25, 'Free 25 people from the threads'], [0, 'Free the puppet castle and burn nobody']],
    say: ['They are standing on their own feet again.', 'Every thread you burn is somebody going home.', 'So much fire, and not one of them was hurt. That is the hardest thing you have ever done.'] },
  { id: 'glass', icon: '🪟', name: 'GLASS BREAKER', tiers: [[10, 'Break 10 pieces of living glass'], [40, 'Break 40 pieces of living glass'], [0, 'Break out of the window world']],
    say: ['Seven years of bad luck, and none of it is ours.', 'I will never look at a window the same way again.', 'She built a prison out of light, and you flew straight through the wall.'] },
  { id: 'legend', icon: '⭐', name: 'LEGEND', tiers: [[10000, 'Reach 10,000 points'], [40000, 'Reach 40,000 points'], [100000, 'Reach 100,000 points']],
    say: ['They are starting to tell stories about you.', 'I heard your name in a song today, and I did not even pay for it.', 'A thousand years from now they will still look up when they hear wings.'] },
  { id: 'dream', icon: '🧚', name: 'THE LONG DREAM', tiers: [[1, 'Find the way out of the war']], pay: 2000, hide: true,
    say: ['No more wars. Only you and me, and all this sky.'] },
  { id: 'kingdom', icon: '🌳', name: 'THE RENEWED KINGDOM', tiers: [[1, 'Bring everyone home']], pay: 3000, hide: true,
    say: ['Look at it, Cyndraxx. Look what grew where you refused to let go.'] },
  { id: 'flawless', icon: '🏆', name: 'FLAWLESS REIGN', tiers: [[1, 'Finish the whole story without a checkpoint']], pay: 5000,
    say: ['From the first meadow to the last star, you never once fell. I have no medal good enough. This one will have to do.'] }
];
const AW_OPENERS = ['I knew you could do it!', 'Look at you!', 'That is my dragon!', 'I never doubted you!', 'Oh, Cyndraxx!'];
const AW_STEALTH = ['dungeon', 'rescue', 'banquet'];
const AW_BOSSES = ['boss', 'colossus', 'dryad', 'wizard', 'angel'];
const AW_FLIGHTS = ['meadow', 'village', 'l1', 'l2', 'l3', 'l4', 'l5', 'cave', 'nave', 'forest1', 'forest2', 'tree', 'strings', 'tower', 'clem', 'ascent', 'glass'].concat(AW_BOSSES);

function awDef(id) { return AWARDS.find(a => a.id === id); }
function awMetal(a, lv) { return a.tiers.length === 1 ? 3 : lv; }   // 1 bronze, 2 silver, 3 gold
let awEver = {};                 // the best level of every medal won on this device: { id: level }
try {
  const s = JSON.parse(localStorage.getItem('flappyFlameAwards') || '{}');
  if (Array.isArray(s)) s.forEach(id => { const a = awDef(id); if (a) awEver[id] = Math.min(2, a.tiers.length); });   // from before the medals had levels
  else AWARDS.forEach(a => { if (s[a.id]) awEver[a.id] = Math.min(a.tiers.length, s[a.id]); });
} catch (e) { awEver = {}; }
let awRun = awNewRun();
let awToasts = [];               // { icon, text, t }: only the unbroken bonus
let awShow = null;               // the ceremony: { list, i, t, clock, typed }

function awNewRun() {
  return { got: {}, n: {}, streak: 0, clean: true, chapter: null, hit: false, caught: false, lives: 0, max: 0, keep: null, seen: null, riding: false, shield: false,
    fresh: [], pend: [], ready: false, bonus: 0, dialogue: false };        // fresh, bonus: since the last level-end screen; pend: medals waiting for the ceremony
}
function awReset() { awRun = awNewRun(); awToasts = []; awShow = null; container.classList.remove('award-show'); }
function awCheckpointUsed() { awRun.streak = 0; awRun.clean = false; awRun.hit = true; }

function awPay(pts) { score += pts; scoreDisplay.innerText = score; }
// a medal has reached a level: paid now, shown at the end of the level
function awReach(id, level) {
  const R = awRun, a = awDef(id), was = R.got[id] || 0;
  if (level <= was) return;
  for (let l = was + 1; l <= level; l++) awPay(a.pay || AW_PAY[l]);
  R.got[id] = level;
  const p = R.pend.find(q => q.id === id);
  if (p) p.level = level; else R.pend.push({ id: id, from: was, level: level });
  const f = R.fresh.find(q => q.id === id); if (f) f.level = level; else R.fresh.push({ id: id, level: level });
  if (level > (awEver[id] || 0)) { awEver[id] = level; try { localStorage.setItem('flappyFlameAwards', JSON.stringify(awEver)); } catch (e) { /* private browsing: this run only */ } }
}
// a medal's count has grown: which level does it reach? (a need of 0 is a deed of its own, given by awReach())
function awCheck(id) { const a = awDef(id), n = awRun.n[a.count || id] || 0; let lv = 0; a.tiers.forEach((q, i) => { if (q[0] && n >= q[0]) lv = i + 1; }); if (lv) awReach(id, Math.max(lv, awRun.got[id] || 0)); }
function awCount(key, k) {
  awRun.n[key] = (awRun.n[key] || 0) + (k || 1);
  AWARDS.forEach(a => { if ((a.count || a.id) === key) awCheck(a.id); });
}
function awAtLeast(key, v) { if (v > (awRun.n[key] || 0)) awCount(key, v - (awRun.n[key] || 0)); }

// a chapter is finished
function awChapterDone(id) {
  const R = awRun;
  if (faeEnding === 'helpless') return;            // Phaeton killed him: nothing was won
  R.streak++;
  const b = Math.min(AW_BONUS_MAX, AW_BONUS * R.streak);
  awPay(b); R.bonus += b;
  awToasts.push({ icon: '⛓️', text: 'UNBROKEN x' + R.streak + '  +' + b, t: 0 });
  awAtLeast('unbroken', R.streak);
  if (!R.hit && AW_FLIGHTS.includes(id)) awCount('untouched');
  if (R.lives === 1 && AW_FLIGHTS.includes(id)) awCount('lastheart');
  if (AW_BOSSES.includes(id)) awCount('bosses');
  if (AW_STEALTH.includes(id) && !R.caught) awCount('shadow');
  if (id === 'rescue') awAtLeast('families', vigilSaved);
  if (forOwlAlly && id === 'forest1') awAtLeast('wood', 1);
  if (forOwlAlly && id === 'tree') awAtLeast('wood', 2);
  if (forOwlAlly && id === 'dryad') awAtLeast('wood', 3);
  if (id === 'strings' && !R.n.burned) awReach('threads', 3);
  if (id === 'glass') awReach('glass', 3);
  R.ready = true;
}
function awBegin(id) {
  const R = awRun;
  R.chapter = id; R.hit = false; R.caught = false; R.lives = lives; R.max = maxLives;
  if (id === 'strings') R.n.burned = 0;
}

function awStep() {
  if (state === 'SPLASH' || state === 'START' || state === 'PAUSED') return;
  const R = awRun, now = storyNow();
  if (R.chapter === null) awBegin(now);
  else if (now !== R.chapter) {
    const was = R.chapter;
    if (now === 'nave' && was === 'l5') { R.keep = R.hit; awBegin(now); }          // into the cathedral: level 5 goes on afterward
    else if (now === 'glass' && was === 'ascent') { R.keep = R.hit; awBegin(now); }  // into the glass world, and back out to the climb
    else {
      if (was === 'nave' || was === 'glass' || storyIndex(now) > storyIndex(was)) awChapterDone(was);
      awBegin(now);
      if ((was === 'nave' && now === 'l5') || (was === 'glass' && now === 'ascent')) R.hit = !!R.keep;
    }
  }
  // what the game counts itself (gameStats): only what is new since the last step
  const G = [gameStats.burnedTowers, gameStats.archersKilled];
  if (R.seen) ['embers', 'archers'].forEach((k, i) => { if (G[i] > R.seen[i] && G[i] - R.seen[i] < 50) awCount(k, G[i] - R.seen[i]); });
  R.seen = G;
  if (state === 'PLAYING' || state === 'BOSS') {
    if (lives < R.lives && maxLives === R.max) R.hit = true;
    R.lives = lives; R.max = maxLives;
    if (dungeon && dungeon.caught) R.caught = true;
    if (khaleesiMounted && !R.riding) awCount('rider');
    R.riding = khaleesiMounted;
    if (goldShield.held && !R.shield) awCount('shield');
    R.shield = goldShield.held;
    if (nave) awAtLeast('inferno', nave.burned || 0);
  } else if (state === 'GAMEOVER') R.hit = true;
  awAtLeast('crowns', royalHeads);
  awAtLeast('legend', score);
  if (state === 'LEVEL_DIALOGUE') {
    if (levelDialogueType === 'VICTORY') {
      if (faeEnding === 'fey') awReach('dream', 1);
      if (faeEnding === 'angel') awReach('kingdom', 1);
      if (faeEnding === 'angel' && R.clean) awReach('flawless', 1);
    }
    if (!R.dialogue) R.ready = true;
    R.dialogue = true; awToasts = [];                // the screen itself shows them
  } else if (R.dialogue) { R.dialogue = false; R.fresh = []; R.bonus = 0; }
  if (awToasts.length && ++awToasts[0].t > 170) awToasts.shift();
  // the ceremony: at the end of a level, once the play or the level-complete screen is about to begin (never over a cutscene)
  if (R.ready && !R.pend.length) R.ready = false;
  if (R.ready && faeEnding === 'helpless' && state === 'LEVEL_DIALOGUE') { R.ready = false; R.pend = []; }   // not over his body
  const calm = state === 'LEVEL_DIALOGUE' || state === 'PLAYING' || state === 'BOSS' || (state === 'BOSS_INTRO' && bossIntro && bossIntro.t < 4);
  if (R.ready && calm && !khaleesiSplash) awStartShow();
}

// a save code only holds the game itself, so what belongs to the medals is kept beside it on this device
function awRunData() { return { got: awRun.got, n: awRun.n, pend: awRun.pend, streak: awRun.streak, clean: awRun.clean }; }
function awSaveRun(code) {
  try {
    const M = JSON.parse(localStorage.getItem('flappyFlameAwardRuns') || '[]').filter(m => m.code !== code);
    M.unshift(Object.assign({ code: code }, awRunData()));
    localStorage.setItem('flappyFlameAwardRuns', JSON.stringify(M.slice(0, 20)));
  } catch (e) { /* no storage */ }
}
function awLoadRun(clean) {
  awRun.clean = false; awRun.seen = null;
  // what the code itself remembers counts as already won, so loading never pays for it again
  awRun.n.legend = score; awRun.n.crowns = royalHeads;
  ['legend', 'crowns'].forEach(id => { const a = awDef(id); a.tiers.forEach((q, i) => { if (awRun.n[id] >= q[0]) awRun.got[id] = i + 1; }); });
  try {
    const m = JSON.parse(localStorage.getItem('flappyFlameAwardRuns') || '[]').find(q => q.code.replace(/-/g, '') === clean);
    if (m) awTakeRun(m);
  } catch (e) { /* no storage */ }
}
function awTakeRun(m) {   // m: what awRunData() gave
  Object.keys(m.got).forEach(id => { const a = awDef(id); if (a) awRun.got[id] = m.got[id] === true ? a.tiers.length : m.got[id]; });
  Object.assign(awRun.n, m.n);
  Object.assign(awRun, { pend: m.pend || [], streak: m.streak, clean: m.clean });
}

// ---- the ceremony ----
const AW_LAND = 46, AW_MELT = 78, AW_READY = 105;   // frames: the medal lands, an upgrade melts into the better metal, a tap moves on
function awStartShow() {
  const R = awRun;
  awShow = { list: R.pend.slice(), i: 0, t: 0, clock: 0, typed: 0, opener: Math.floor(Math.random() * AW_OPENERS.length), next: 6 };
  R.pend = []; R.ready = false;
  container.classList.add('award-show');
  isHoldingAction = false; holdTimer = 0;
  fwReset();
  sound.magicShimmer(1.6, 0.35); sound.whoosh();
}
function awShowEnd() {
  awShow = null;
  container.classList.remove('award-show');
  fwReset();
  isHoldingAction = false; holdTimer = 0;
  if (state === 'PLAYING' || state === 'BOSS') { if (!dungeon) dragon.velocity = dragon.jump; invulnerableTimer = Math.max(invulnerableTimer, 70); }   // back in the air with a flap
}
function awShowTap() {
  const S = awShow;
  if (!S || S.t < 20) return;
  if (S.t < AW_READY || S.typed < awSay(S).length) { S.t = Math.max(S.t, AW_READY); S.typed = 999; return; }
  if (++S.i >= S.list.length) { awShowEnd(); return; }
  S.t = 0; S.typed = 0; sound.whoosh();
}
// her words: the first medal of a ceremony always begins with I knew you could do it!
function awSay(S) {
  const q = S.list[S.i], a = awDef(q.id);
  return (S.i === 0 ? AW_OPENERS[0] : AW_OPENERS[1 + (S.opener + S.i) % (AW_OPENERS.length - 1)]) + ' ' + a.say[q.level - 1];
}
function awShowStep() {
  const S = awShow, q = S.list[S.i];
  S.t++; S.clock++;
  if (S.t === AW_LAND) { sound.swordRing(); sound.score(); }
  if (S.t === AW_MELT && q.from > 0) { sound.powerup(); sound.magicShimmer(1.4, 0.4); }
  if (S.t > AW_LAND) S.typed += 0.8;
  // fireworks, all by themselves
  if (--S.next <= 0) { S.next = 20 + Math.random() * 26; fwLaunchFrom(width * (0.1 + Math.random() * 0.8), height + 10, Math.random() * 0.8, true); }
  fwUpdate();
}

// one face of a medal in its metal, painted once: a beaded rim, a laurel, and the emblem struck in relief (the icon's light and
// dark laid over the metal's own color). back: a crown and the metal's name
const awFaces = {};
function awFace(id, metal, back) {
  const key = (back ? 'back' : id) + metal; if (awFaces[key]) return awFaces[key];
  const R = 150, c = document.createElement('canvas'), M = AW_METALS[metal]; c.width = c.height = R * 2 + 8;
  const g = c.getContext('2d'); g.translate(R + 4, R + 4);
  const disc = (r, k0, k1, k2) => { const q = g.createLinearGradient(-r * 0.7, -r, r * 0.7, r); q.addColorStop(0, k0); q.addColorStop(0.5, k1); q.addColorStop(1, k2); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); };
  disc(R, M.d, M.d, M.d); disc(R - 3, M.l, M.a, M.b); disc(R - 13, M.d, M.b, M.l); disc(R - 17, M.a, M.b, M.b);
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, x = Math.cos(a) * (R - 8), y = Math.sin(a) * (R - 8); g.fillStyle = M.d; g.beginPath(); g.arc(x + 0.8, y + 0.9, 3.4, 0, 7); g.fill(); g.fillStyle = M.l; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); }
  g.strokeStyle = M.d; g.globalAlpha = 0.16; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (R - 18), Math.sin(a) * (R - 18)); g.stroke(); } g.globalAlpha = 1;   // a sunburst cut into the field
  // the laurel, a branch up each side
  [-1, 1].forEach(s => { for (let i = 0; i < 11; i++) for (let k = 0; k < 2; k++) {
    const a = Math.PI / 2 - s * (0.2 + i * 0.235), r = R - 38 + (k ? -9 : 9), x = Math.cos(a) * r, y = Math.sin(a) * r, rot = a - s * (Math.PI / 2 + (k ? -0.55 : 0.5));
    [[1.4, 1.8, M.d], [0, 0, i % 2 ? M.l : M.a]].forEach(q => { g.save(); g.translate(x + q[0], y + q[1]); g.rotate(rot); g.fillStyle = q[2]; g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(0, -7.5, 12, 0); g.quadraticCurveTo(0, 7.5, -12, 0); g.fill(); g.restore(); });
  } });
  if (back) {
    const P = (o, col) => { g.fillStyle = col; g.beginPath(); [[-58, 26], [-66, -34], [-32, -4], [0, -54], [32, -4], [66, -34], [58, 26]].forEach((q, i) => i ? g.lineTo(q[0] + o, q[1] + o - 14) : g.moveTo(q[0] + o, q[1] + o - 14)); g.closePath(); g.fill(); };
    P(3, M.d); P(-1.5, M.l); P(0, M.a);
    g.font = 'bold 30px "Proxima Nova", sans-serif'; g.textAlign = 'center'; g.fillStyle = M.d; g.fillText(M.name, 1.5, 55.5); g.fillStyle = M.l; g.fillText(M.name, 0, 54);
  } else {
    // the emblem: its shape dark and light a little to each side, then the icon itself taking on the metal
    const e = document.createElement('canvas'); e.width = e.height = 200; const h = e.getContext('2d'); h.font = '122px "Proxima Nova", sans-serif'; h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillText(awDef(id).icon, 100, 106);
    const tint = col => { const q = document.createElement('canvas'); q.width = q.height = 200; const t = q.getContext('2d'); t.drawImage(e, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = col; t.fillRect(0, 0, 200, 200); return q; };
    g.drawImage(tint(M.d), -96, -95); g.drawImage(tint(M.l), -102.5, -102.5); g.drawImage(tint(M.a), -100, -100);
    g.save(); g.globalCompositeOperation = 'luminosity'; g.globalAlpha = 0.85; g.drawImage(e, -100, -100); g.restore();
    g.save(); g.globalAlpha = 0.28; g.drawImage(e, -100, -100); g.restore();                          // a breath of its own color
  }
  const s = g.createLinearGradient(-R, -R, R, R); s.addColorStop(0, 'rgba(255,255,255,0.35)'); s.addColorStop(0.4, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(0,0,0,0.22)'); g.fillStyle = s; g.beginPath(); g.arc(0, 0, R - 2, 0, 7); g.fill();
  return awFaces[key] = c;
}
// the medal turned to angle a: its edge, the face toward us, and the light sliding over it
function awDrawSpin(x, y, r, id, metal, a) {
  const M = AW_METALS[metal], c = Math.cos(a), s = Math.sin(a), w = Math.max(0.02, Math.abs(c)), th = r * 0.15, n = 12;
  for (let i = 0; i <= n; i++) {         // the edge, reeded like a coin's
    ctx.fillStyle = i % 3 === 0 ? M.d : M.b; ctx.beginPath(); ctx.ellipse(x - s * Math.sign(c || 1) * th * (0.5 - i / n), y, Math.max(1, r * w), r, 0, 0, Math.PI * 2); ctx.fill();
  }
  const fx = x + s * Math.sign(c || 1) * th * 0.5;
  ctx.save(); ctx.translate(fx, y); ctx.scale(w * (c < 0 ? 1 : 1), 1); ctx.drawImage(awFace(id, metal, c < 0), -r * 1.02, -r * 1.02, r * 2.04, r * 2.04);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
  const p = (((a / Math.PI) % 1) + 1) % 1, lx = (p * 2 - 1) * r * 2.2, g = ctx.createLinearGradient(lx - r * 0.6, -r * 0.3, lx + r * 0.6, r * 0.3); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
}
function awStar(x, y, r, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * 0.16 : r; ctx.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } ctx.fill(); ctx.restore(); }

function awShowDraw() {
  const S = awShow, W = width, H = height, t = S.t, q = S.list[S.i], a = awDef(q.id), up = q.from > 0 && a.tiers.length > 1, metal = awMetal(a, up && t < AW_MELT ? q.from : q.level), M = AW_METALS[metal];
  const F = '"Proxima Nova", sans-serif', cx = W / 2, r = Math.min(W * 0.25, H * 0.135), cy = H * 0.325, ease = u => 1 - Math.pow(1 - u, 3);
  ctx.save();
  // the night, and the fireworks over it
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#070820'); sky.addColorStop(0.65, '#1b1240'); sky.addColorStop(1, '#341a4a'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { ctx.fillStyle = 'rgba(240,240,255,' + (0.25 + 0.5 * hash2(i, 3) * (0.6 + 0.4 * Math.sin(S.clock * 0.05 + i))) + ')'; const z = i % 9 ? 1.4 : 2.4; ctx.fillRect(hash2(i, 1) * W, hash2(i, 2) * H * 0.85, z, z); }
  fwDraw();
  // rays turning behind it
  const k = Math.min(1, Math.max(0, (t - AW_LAND + 10) / 26));
  if (k > 0) {
    ctx.save(); ctx.translate(cx, cy); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(S.clock * 0.006);
    for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); const g = ctx.createLinearGradient(0, 0, 0, -r * 2.7); g.addColorStop(0, 'rgba(' + M.glow + ',' + 0.3 * k + ')'); g.addColorStop(1, 'rgba(' + M.glow + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-r * 0.24, -r * 2.7); ctx.lineTo(r * 0.24, -r * 2.7); ctx.fill(); }
    ctx.restore(); retGlow(cx, cy, r * 2.1, M.glow, 0.5 * k);
  }
  // down out of the sky on its ribbon, spinning fast, then slowly
  const u = Math.min(1, t / AW_LAND), y = cy - (1 - ease(u)) * (H * 0.55) + (t > AW_LAND ? Math.sin((t - AW_LAND) * 0.35) * 9 * Math.exp(-(t - AW_LAND) / 14) : 0);
  let ang = (1 - ease(u)) * 22; if (t > AW_LAND) ang = (t - AW_LAND) * 0.036;
  const melt = up ? Math.max(0, 1 - Math.abs(t - AW_MELT) / 26) : 0; if (up && t > AW_LAND) ang += ease(Math.min(1, Math.max(0, (t - AW_MELT + 26) / 60))) * Math.PI * 6;
  const rw = r * 0.34, top = y - r * 1.06;
  [[-1, '#a01e2e', '#6e1020'], [1, '#c0283a', '#8a1626']].forEach(b => {   // the ribbon
    ctx.fillStyle = b[1]; ctx.beginPath(); ctx.moveTo(cx + b[0] * rw * 0.15, top); ctx.lineTo(cx + b[0] * rw * 0.15 - rw * 0.5, top); ctx.lineTo(cx + b[0] * rw * 2.3 - rw * 0.5, -10); ctx.lineTo(cx + b[0] * rw * 2.3 + rw * 0.5, -10); ctx.lineTo(cx + b[0] * rw * 0.15 + rw * 0.5, top); ctx.fill();
    ctx.strokeStyle = '#e8c85a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + b[0] * rw * 0.15, top); ctx.lineTo(cx + b[0] * rw * 2.3, -10); ctx.stroke();
  });
  ctx.strokeStyle = M.d; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(cx, y - r * 1.06, r * 0.13, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = M.a; ctx.lineWidth = r * 0.07; ctx.stroke();
  awDrawSpin(cx, y, r, q.id, metal, ang);
  if (melt > 0) retGlow(cx, y, r * (1.2 + melt), '255,255,255', melt);                                   // the old metal melts into the better one
  if (t > AW_LAND && t < AW_LAND + 16) { ctx.strokeStyle = 'rgba(255,255,255,' + (1 - (t - AW_LAND) / 16) + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, y, r + (t - AW_LAND) * 9, 0, Math.PI * 2); ctx.stroke(); }
  if (t > AW_LAND) for (let i = 0; i < 5; i++) { const w = (S.clock * 0.021 + i * 0.37) % 1, b = hash2(i + Math.floor(S.clock * 0.021 + i * 0.37) * 7, 4) * 6.28, d = r * (0.5 + hash2(i, 9) * 0.6); awStar(cx + Math.cos(b) * d, y + Math.sin(b) * d, 13 * Math.sin(w * Math.PI), 0.9 * Math.sin(w * Math.PI)); }
  // the title, on a plate over the ribbon
  const tt = up ? 'MEDAL UPGRADED!' : 'MEDAL WON!', ty = Math.max(36, (cy - r) * 0.42);
  ctx.textAlign = 'center'; fitFont(tt, 25, W - 80); const tw = ctx.measureText(tt).width + 40;
  ctx.fillStyle = '#2a0e24'; ctx.strokeStyle = '#e8c85a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - tw / 2, ty - 19); ctx.lineTo(cx + tw / 2, ty - 19); ctx.lineTo(cx + tw / 2 + 12, ty); ctx.lineTo(cx + tw / 2, ty + 19); ctx.lineTo(cx - tw / 2, ty + 19); ctx.lineTo(cx - tw / 2 - 12, ty); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3c8'; ctx.fillText(tt, cx, ty + 9);
  // what it is, and what comes next
  const T = Math.min(1, Math.max(0, (t - AW_LAND - (up ? 34 : 4)) / 18)), y0 = cy + r + 40;
  ctx.globalAlpha = T;
  const bd = ctx.createLinearGradient(0, y0 - 44, 0, y0 + 90); bd.addColorStop(0, 'rgba(8,6,26,0)'); bd.addColorStop(0.25, 'rgba(8,6,26,0.72)'); bd.addColorStop(0.8, 'rgba(8,6,26,0.72)'); bd.addColorStop(1, 'rgba(8,6,26,0)'); ctx.fillStyle = bd; ctx.fillRect(0, y0 - 44, W, 134);
  fitFont(a.name, 30, W - 32); ctx.fillStyle = M.a; ctx.fillText(a.name, cx, y0);
  ctx.fillStyle = M.l; ctx.font = 'bold 15px ' + F;
  const pts = (() => { let n = 0; for (let l = q.from + 1; l <= q.level; l++) n += a.pay || AW_PAY[l]; return n; })();
  ctx.fillText(M.name + ' MEDAL   +' + pts, cx, y0 + 25);
  const goal = a.tiers[q.level - 1], nx = a.tiers[q.level]; ctx.fillStyle = '#e9e6f6'; fitFont(goal[1], 14, W - 40); ctx.fillText(goal[1], cx, y0 + 48);
  if (nx) { const s = 'NEXT, ' + AW_METALS[q.level + 1].name + ': ' + nx[1]; ctx.fillStyle = AW_METALS[q.level + 1].a; fitFont(s, 13, W - 32); ctx.fillText(s, cx, y0 + 70); }
  // Dragon Queen Sarai
  const p = Math.min(92, H * 0.115), py = Math.max(y0 + 90, H * 0.655), px = 14, text = awSay(S), im = khaleesiFrame1;
  ctx.fillStyle = '#11161d'; ctx.fillRect(px, py, p, p); if (im.complete && im.naturalWidth) ctx.drawImage(im, px, py, p, p); ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 3; ctx.strokeRect(px, py, p, p);
  const bx = px + p + 14, bw = W - bx - 12; let fs = 16, L; do { ctx.font = 'bold ' + fs + 'px ' + F; L = cathWrap(text, bw - 26); } while (L.length > 6 && --fs > 11);
  const lh = fs + 5, bh = Math.max(p * 0.8, L.length * lh + 22);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, py, bw, bh, 12); else ctx.rect(bx, py, bw, bh); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx + 2, py + 24); ctx.lineTo(bx - 10, py + 33); ctx.lineTo(bx + 2, py + 42); ctx.fill();
  ctx.fillStyle = '#1a1420'; ctx.textAlign = 'left'; let left = Math.floor(S.typed);
  L.forEach((l, i) => { ctx.fillText(l.slice(0, Math.max(0, left)), bx + 14, py + 11 + fs + i * lh); left -= l.length + 1; });
  ctx.globalAlpha = 1; ctx.textAlign = 'center';
  if (t >= AW_READY && Math.floor(S.clock / 24) % 3) { ctx.fillStyle = '#fff3c8'; ctx.font = 'bold 14px ' + F; ctx.fillText((S.list.length > 1 ? (S.i + 1) + ' OF ' + S.list.length + '   ' : '') + 'TAP TO CONTINUE', cx, H - 22); }
  if (S.clock < 14) { ctx.fillStyle = 'rgba(5,5,18,' + (1 - S.clock / 14) + ')'; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

// ---- the strip and the list ----
function awMedal(x, y, r, a, t) {                    // t: a glow, for one just won
  const lv = awEver[a.id] || 0, on = lv > 0, M = on ? AW_METALS[awMetal(a, lv)] : null;
  ctx.save();
  if (t !== undefined) { ctx.fillStyle = 'rgba(255,225,120,' + (0.35 + 0.25 * Math.sin(t * 0.12)) + ')'; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (on) { const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r); g.addColorStop(0, M.l); g.addColorStop(0.6, M.a); g.addColorStop(1, M.b); ctx.fillStyle = g; } else ctx.fillStyle = '#20222e';
  ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = on ? M.l : '#474a5c'; ctx.stroke();
  ctx.globalAlpha = on ? 1 : 0.28;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
  ctx.font = (on || !a.hide ? '' : 'bold ') + Math.round(r * 1.15) + 'px "Proxima Nova", sans-serif';
  ctx.fillText(on || !a.hide ? a.icon : '?', x, y + 1);
  ctx.restore();
}
function awTotals() { return { won: AWARDS.reduce((n, a) => n + (awEver[a.id] || 0), 0), all: AWARDS.reduce((n, a) => n + a.tiers.length, 0) }; }
// where the strip goes on a level-end screen: above the button on the story scroll's, below it on Sarai's
function awStripBox() {
  const B = levelDialogueButton(), w = Math.min(width - 20, 440), x = (width - w) / 2;
  const y = storyScreen() ? B.btnY - 12 - AW_STRIP_H : Math.min(B.btnY + B.btnH + 24, height - 12 - AW_STRIP_H);
  return { x: x, y: y, w: w, h: AW_STRIP_H };
}
let awStripT = 0;
function awDrawStrip() {
  const R = awRun, B = awStripBox(), N = awTotals();
  awStripT++;
  ctx.save();
  ctx.fillStyle = 'rgba(24,22,36,0.94)'; ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 13px "Proxima Nova", sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#f1c40f';
  ctx.fillText('MEDALS  ' + N.won + ' / ' + N.all, B.x + 12, B.y + 18);
  ctx.textAlign = 'right'; ctx.fillStyle = R.bonus ? '#8dffb0' : '#a9adc0';
  ctx.fillText(R.bonus ? 'UNBROKEN x' + R.streak + '  +' + R.bonus : 'TAP TO SEE ALL', B.x + B.w - 12, B.y + 18);
  const cols = Math.ceil(AWARDS.length / 2), gap = (B.w - 14) / cols, r = Math.min(13, gap / 2 - 2);
  AWARDS.forEach((a, i) => awMedal(B.x + 7 + gap * (i % cols + 0.5), B.y + 41 + Math.floor(i / cols) * 30, r, a, R.fresh.some(f => f.id === a.id) ? awStripT : undefined));
  // the ones just won, one after another
  const f = R.fresh.length ? R.fresh[Math.floor(awStripT / 150) % R.fresh.length] : null, A = f && awDef(f.id);
  const txt = f ? 'NEW: ' + A.name + ', ' + AW_METALS[awMetal(A, f.level)].name : R.bonus ? 'TAP TO SEE ALL' : '';
  ctx.textAlign = 'center'; ctx.fillStyle = f ? AW_METALS[awMetal(A, f.level)].a : '#a9adc0';
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.fillText(txt, B.x + B.w / 2, B.y + B.h - 6);
  ctx.restore();
}
function awStripTap(x, y) {
  const B = awStripBox();
  if (x < B.x || x > B.x + B.w || y < B.y || y > B.y + B.h) return false;
  awOpen();
  return true;
}
// in flight: a small gold ribbon just above the buttons (the unbroken bonus; medals wait for the end of the level)
function awDrawToast() {
  const T = awToasts[0];
  if (!T || state === 'PAUSED' || state === 'CUTSCENE' || state === 'LEVEL_DIALOGUE') return;
  const k = Math.min(1, T.t / 14, (170 - T.t) / 20), y = height - groundHeight - 84 + (1 - k) * 14;
  ctx.save();
  ctx.globalAlpha = Math.max(0, k);
  ctx.font = 'bold 13px "Proxima Nova", sans-serif';
  const txt = T.icon + '  ' + T.text, w = Math.min(width - 16, ctx.measureText(txt).width + 28), x = (width - w) / 2;
  ctx.fillStyle = 'rgba(24,20,10,0.9)'; ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.rect(x, y, w, 28); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe9a0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, width / 2, y + 15);
  ctx.restore();
}

// the full list (#awardsModal in index.html): every medal, its levels, and how far this run has come
function awOpen() {
  const L = document.getElementById('awardsList'), N = awTotals(), num = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  L.innerHTML = AWARDS.map(a => {
    const lv = awEver[a.id] || 0, secret = a.hide && !lv, n = awRun.n[a.count || a.id] || 0, nx = a.tiers[awRun.got[a.id] || 0];
    const rows = secret ? 'Finish the story to find it' : a.tiers.map((q, i) => '<span class="aw-tier aw-' + (awMetal(a, i + 1)) + (lv > i ? ' won' : '') + '">' + (lv > i ? '✓' : '○') + ' ' + AW_METALS[awMetal(a, i + 1)].name + ': ' + q[1] + '</span>').join('');
    return '<div class="award' + (lv ? ' on m' + awMetal(a, lv) : '') + '"><span class="award-icon">' + (secret ? '?' : a.icon) + '</span><span><b>' + (secret ? 'A SECRET ENDING' : a.name) + '</b>' +
      (!secret && nx && nx[0] > 1 && n ? '<i>' + num(Math.min(n, nx[0])) + ' / ' + num(nx[0]) + ' this run</i>' : '') + '<br>' + rows + '</span></div>';
  }).join('');
  document.getElementById('awardsNote').textContent = N.won + ' of ' + N.all + ' won. Bronze +' + AW_PAY[1] + ', silver +' + AW_PAY[2] + ', gold +' + AW_PAY[3] + '. Unbroken bonus: each chapter in a row without a checkpoint pays more, up to ' + AW_BONUS_MAX + '. Noble heads do not break it. Now: ' + awRun.streak + ' in a row.';
  document.getElementById('awardsModal').style.display = 'flex';
  L.scrollTop = 0;
}
// debug: Alt+M a ceremony with a few medals
function awDebugShow(list) { awRun.pend = list || [{ id: 'petals', from: 0, level: 1 }, { id: 'shadow', from: 1, level: 2 }, { id: 'bosses', from: 2, level: 3 }]; awStartShow(); }
