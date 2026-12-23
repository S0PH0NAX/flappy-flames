// awards.js — awards and the unbroken bonus.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).
//
// awStep() runs once per game step (loop() in main.js) and watches the game: which chapter of the story is being played
// (storyNow(), story.js), hearts lost, Sarai caught, and the things the awards are for. A few places report to it with
// awCount(). When the chapter moves forward, awChapterDone() pays the unbroken bonus: AW_BONUS points for every chapter
// in a row finished without a checkpoint restart, growing up to AW_BONUS_MAX. A checkpoint (resetToCheckpoint(), ui.js)
// ends the streak; a noble head spent to continue does not. An award pays its points once in a run, and stays lit on this
// device for good (localStorage). They are shown on the level-end screens (awDrawStrip(), called from screens.js), as a
// small message in flight (awDrawToast()), and in full on #awardsModal (a tap on the strip, or the pause menu's AWARDS).

const AW_BONUS = 250, AW_BONUS_MAX = 1500;
const AW_STRIP_H = 106;
const AWARDS = [   // in the order of the story; hide: named only once it is earned
  { id: 'petals', icon: '🌸', name: 'PETAL DANCER', text: 'Fly through 10 petal rings', pts: 300 },
  { id: 'fireworks', icon: '🎆', name: 'SKY PAINTER', text: 'Send up 25 fireworks', pts: 300 },
  { id: 'crowns', icon: '👑', name: 'CROWN COLLECTOR', text: 'Hold 5 noble heads at once', pts: 1000 },
  { id: 'treasure', icon: '💰', name: 'TREASURE HOARD', text: 'Claim 3 treasures from chests', pts: 500 },
  { id: 'rider', icon: '🐉', name: 'DRAGON QUEEN RIDES', text: 'Reach Sarai on her tower and ride together', pts: 500 },
  { id: 'untouched', icon: '💎', name: 'UNTOUCHED', text: 'Finish a level or a boss without losing a heart', pts: 1500 },
  { id: 'lastheart', icon: '❤️', name: 'LAST HEART', text: 'Win a boss fight with one heart left', pts: 1000 },
  { id: 'unbroken', icon: '⛓️', name: 'UNBROKEN', text: 'Finish 5 chapters in a row without a checkpoint', pts: 1500 },
  { id: 'shadow', icon: '🗡️', name: 'SHADOW', text: 'Finish one of Sarai’s stealth missions without being caught', pts: 1500 },
  { id: 'torches', icon: '🔥', name: 'TORCHBEARER', text: 'Light 20 torches in the caves', pts: 500 },
  { id: 'families', icon: '🕊️', name: 'KEEPER OF THE FLOCK', text: 'Lead every family out of the vigil', pts: 1000 },
  { id: 'shield', icon: '🛡️', name: 'GOLDEN SCALES', text: 'Tear the shield from a gold knight', pts: 500 },
  { id: 'inferno', icon: '⛪', name: 'PURITY OF FIRE', text: 'Set the whole cathedral ablaze', pts: 1000 },
  { id: 'owlbear', icon: '🦉', name: 'FRIEND OF THE WOOD', text: 'Free the owlbear', pts: 500 },
  { id: 'threads', icon: '✂️', name: 'LIBERATOR', text: 'Free the puppet castle and burn nobody', pts: 1500 },
  { id: 'angels', icon: '🗿', name: 'STONE BREAKER', text: 'Shatter 6 stone angels in one chase', pts: 1000 },
  { id: 'legend', icon: '⭐', name: 'LEGEND', text: 'Reach 100,000 points', pts: 0 },
  { id: 'dream', icon: '🧚', name: 'THE LONG DREAM', text: 'Find the way out of the war', pts: 2000, hide: true },
  { id: 'kingdom', icon: '🌳', name: 'THE RENEWED KINGDOM', text: 'Bring everyone home', pts: 3000, hide: true },
  { id: 'flawless', icon: '🏆', name: 'FLAWLESS REIGN', text: 'Finish the whole story without a checkpoint', pts: 5000 }
];
const AW_NEED = { petals: 10, fireworks: 25, treasure: 3, torches: 20 };          // awCount()
const AW_STEALTH = ['dungeon', 'rescue', 'banquet'];
const AW_BOSSES = ['boss', 'colossus', 'dryad', 'wizard', 'angel'];
const AW_FLIGHTS = ['l1', 'l2', 'l3', 'l4', 'l5', 'cave', 'nave', 'forest1', 'forest2', 'tree', 'strings', 'tower', 'clem', 'ascent'].concat(AW_BOSSES);

let awEver = {};                 // every award earned on this device
try { JSON.parse(localStorage.getItem('flappyFlameAwards') || '[]').forEach(id => { awEver[id] = true; }); } catch (e) { awEver = {}; }
let awRun = awNewRun();
let awToasts = [];               // { icon, text, t }

function awNewRun() {
  return { got: {}, n: {}, streak: 0, clean: true, chapter: null, hit: false, caught: false, lives: 0, max: 0, keep: null,
    fresh: [], bonus: 0, dialogue: false };        // fresh, bonus: since the last level-end screen
}
function awReset() { awRun = awNewRun(); awToasts = []; }
function awCheckpointUsed() { awRun.streak = 0; awRun.clean = false; awRun.hit = true; }

function awPay(pts) { score += pts; scoreDisplay.innerText = score; }
function awEarn(id) {
  const R = awRun, A = AWARDS.find(a => a.id === id);
  if (R.got[id]) return;
  R.got[id] = true;
  if (A.pts) awPay(A.pts);
  R.fresh.push(id);
  awToasts.push({ icon: A.icon, text: A.name + (A.pts ? '  +' + A.pts : ''), t: 0 });
  sound.magicShimmer(1.2, 0.25);
  if (!awEver[id]) { awEver[id] = true; try { localStorage.setItem('flappyFlameAwards', JSON.stringify(Object.keys(awEver))); } catch (e) { /* private browsing: this run only */ } }
}
function awCount(id) { const n = awRun.n[id] = (awRun.n[id] || 0) + 1; if (n >= AW_NEED[id]) awEarn(id); }

// a chapter is finished
function awChapterDone(id) {
  const R = awRun;
  if (faeEnding === 'helpless') return;            // Phaeton killed him: nothing was won
  R.streak++;
  const b = Math.min(AW_BONUS_MAX, AW_BONUS * R.streak);
  awPay(b); R.bonus += b;
  awToasts.push({ icon: '⛓️', text: 'UNBROKEN x' + R.streak + '  +' + b, t: 0 });
  if (R.streak >= 5) awEarn('unbroken');
  if (!R.hit && AW_FLIGHTS.includes(id)) awEarn('untouched');
  if (R.lives === 1 && AW_BOSSES.includes(id)) awEarn('lastheart');
  if (AW_STEALTH.includes(id) && !R.caught) awEarn('shadow');
  if (id === 'rescue' && vigilSaved >= 3) awEarn('families');
  if (id === 'forest1' && forOwlAlly) awEarn('owlbear');
  if (id === 'strings' && !R.n.burned) awEarn('threads');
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
    else {
      if (was === 'nave' || storyIndex(now) > storyIndex(was)) awChapterDone(was);
      awBegin(now);
      if (was === 'nave' && now === 'l5') R.hit = !!R.keep;
    }
  }
  if (state === 'PLAYING' || state === 'BOSS') {
    if (lives < R.lives && maxLives === R.max) R.hit = true;
    R.lives = lives; R.max = maxLives;
    if (dungeon && dungeon.caught) R.caught = true;
    if (khaleesiMounted) awEarn('rider');
    if (goldShield.held) awEarn('shield');
    if (royalHeads >= 5) awEarn('crowns');
    if (nave && nave.burned >= NAVE_BURN_DOWN) awEarn('inferno');
    if (ret && ret.cc && ret.cc.broken >= 6) awEarn('angels');
  } else if (state === 'GAMEOVER') R.hit = true;
  if (score >= 100000) awEarn('legend');
  if (state === 'LEVEL_DIALOGUE') {
    if (levelDialogueType === 'VICTORY') {
      if (faeEnding === 'fey') awEarn('dream');
      if (faeEnding === 'angel') awEarn('kingdom');
      if (faeEnding === 'angel' && R.clean) awEarn('flawless');
    }
    R.dialogue = true; awToasts = [];                // the screen itself shows them
  } else if (R.dialogue) { R.dialogue = false; R.fresh = []; R.bonus = 0; }
  if (awToasts.length && ++awToasts[0].t > 170) awToasts.shift();
}

// a save code only holds the game itself, so what belongs to the awards is kept beside it on this device
function awSaveRun(code) {
  try {
    const M = JSON.parse(localStorage.getItem('flappyFlameAwardRuns') || '[]').filter(m => m.code !== code);
    M.unshift({ code: code, got: awRun.got, n: awRun.n, streak: awRun.streak, clean: awRun.clean });
    localStorage.setItem('flappyFlameAwardRuns', JSON.stringify(M.slice(0, 20)));
  } catch (e) { /* no storage */ }
}
function awLoadRun(clean) {
  awRun.clean = false;
  try {
    const m = JSON.parse(localStorage.getItem('flappyFlameAwardRuns') || '[]').find(q => q.code.replace(/-/g, '') === clean);
    if (m) Object.assign(awRun, { got: m.got, n: m.n, streak: m.streak, clean: m.clean });
  } catch (e) { /* no storage */ }
}

// ---- drawing ----
function awMedal(x, y, r, a, t) {                    // t: a glow, for one just earned
  const on = !!awEver[a.id];
  ctx.save();
  if (t !== undefined) { ctx.fillStyle = 'rgba(255,225,120,' + (0.35 + 0.25 * Math.sin(t * 0.12)) + ')'; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (on) { const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r); g.addColorStop(0, '#fff0b0'); g.addColorStop(0.6, '#e8b83a'); g.addColorStop(1, '#a8761a'); ctx.fillStyle = g; } else ctx.fillStyle = '#20222e';
  ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = on ? '#fff3c8' : '#474a5c'; ctx.stroke();
  ctx.globalAlpha = on ? 1 : 0.28;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
  ctx.font = (on || !a.hide ? '' : 'bold ') + Math.round(r * 1.15) + 'px "Proxima Nova", sans-serif';
  ctx.fillText(on || !a.hide ? a.icon : '?', x, y + 1);
  ctx.restore();
}
// where the strip goes on a level-end screen: above the button on the story scroll's, below it on Sarai's
function awStripBox() {
  const B = levelDialogueButton(), w = Math.min(width - 20, 420), x = (width - w) / 2;
  const y = storyScreen() ? B.btnY - 12 - AW_STRIP_H : Math.min(B.btnY + B.btnH + 24, height - 12 - AW_STRIP_H);
  return { x: x, y: y, w: w, h: AW_STRIP_H };
}
let awStripT = 0;
function awDrawStrip() {
  const R = awRun, B = awStripBox(), n = AWARDS.filter(a => awEver[a.id]).length;
  awStripT++;
  ctx.save();
  ctx.fillStyle = 'rgba(24,22,36,0.94)'; ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 13px "Proxima Nova", sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#f1c40f';
  ctx.fillText('AWARDS  ' + n + ' / ' + AWARDS.length, B.x + 12, B.y + 18);
  ctx.textAlign = 'right'; ctx.fillStyle = R.bonus ? '#8dffb0' : '#a9adc0';
  ctx.fillText(R.bonus ? 'UNBROKEN x' + R.streak + '  +' + R.bonus : 'TAP TO SEE ALL', B.x + B.w - 12, B.y + 18);
  const cols = 10, gap = (B.w - 16) / cols, r = Math.min(13, gap / 2 - 2.5);
  AWARDS.forEach((a, i) => awMedal(B.x + 8 + gap * (i % cols + 0.5), B.y + 41 + Math.floor(i / cols) * 30, r, a, R.fresh.includes(a.id) ? awStripT : undefined));
  // the ones just earned, one after another
  const F = R.fresh.length ? AWARDS.find(a => a.id === R.fresh[Math.floor(awStripT / 150) % R.fresh.length]) : null;
  const txt = F ? 'NEW: ' + F.name + (F.pts ? '  +' + F.pts : '') : R.bonus ? 'TAP TO SEE ALL' : '';
  ctx.textAlign = 'center'; ctx.fillStyle = F ? '#ffe9a0' : '#a9adc0';
  ctx.font = 'bold 12px "Proxima Nova", sans-serif'; ctx.fillText(txt, B.x + B.w / 2, B.y + B.h - 6);
  ctx.restore();
}
function awStripTap(x, y) {
  const B = awStripBox();
  if (x < B.x || x > B.x + B.w || y < B.y || y > B.y + B.h) return false;
  awOpen();
  return true;
}
// in flight: a small gold ribbon just above the buttons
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

// the full list (#awardsModal in index.html)
function awOpen() {
  const L = document.getElementById('awardsList');
  L.innerHTML = AWARDS.map(a => {
    const on = !!awEver[a.id], need = AW_NEED[a.id], n = awRun.n[a.id] || 0;
    return '<div class="award' + (on ? ' on' : '') + '"><span class="award-icon">' + (on || !a.hide ? a.icon : '?') + '</span><span><b>' + (on || !a.hide ? a.name : 'A SECRET ENDING') + '</b><br>' +
      (on || !a.hide ? a.text : 'Finish the story to find it') + (!on && need && n ? ': ' + n + ' so far' : '') + (a.pts ? '<i>+' + a.pts + '</i>' : '') + '</span></div>';
  }).join('');
  document.getElementById('awardsNote').textContent = 'Unbroken bonus: each chapter in a row without a checkpoint pays more, up to ' + AW_BONUS_MAX + '. Noble heads do not break it. Now: ' + awRun.streak + ' in a row.';
  document.getElementById('awardsModal').style.display = 'flex';
  L.scrollTop = 0;
}
