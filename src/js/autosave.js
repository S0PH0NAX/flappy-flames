// autosave.js — The run saves itself on this device, so CONTINUE on the start menu can take it up again after the page or app was closed.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

// It keeps an ordinary save code (ui.js), so CONTINUE starts the part he was in from its beginning, just as typing the code would,
// and beside it what a code has no room for: the medals of this run and a few choices.
const AUTOSAVE_KEY = 'flappyFlameAutosave';
const AUTOSAVE_EVERY = 5;        // seconds between saves within one part; a new part is saved within a second
// level-complete screens that lead into one of Sarai's missions: currentLevel is already the level after it, so the code must name the mission
const AUTOSAVE_NEXT = { LEVEL2_CLEAR: 'dungeon', LEVEL4_CLEAR: 'banquet', BOSS_CLEAR: 'vigil', CAVE_CLEAR: 'vigil' };
let autosaveWait = 0, autosaveLast = '';

function autosaveRead() {
  try {
    const s = JSON.parse(localStorage.getItem(AUTOSAVE_KEY) || 'null');
    return s && typeof s.code === 'string' && s.run ? s : null;
  } catch (e) { return null; }
}
let autosaved = autosaveRead();  // the run CONTINUE would take up, or null

// can the game be saved right now? Never in the middle of a cutscene: the save from before it stands until play goes on.
function autosaveReady() {
  if (Megid.on || lives <= 0) return false;
  const s = state === 'PAUSED' ? statePrePause : state;
  if (s === 'LEVEL_DIALOGUE') return levelDialogueType !== 'VICTORY';
  if (s !== 'PLAYING' && s !== 'BOSS' && s !== 'BOSS_INTRO') return false;
  return !(storyNow() === 'meadow' && autosaved && autosaved.part !== 'meadow');   // a new game does not replace an older run until the meadow is behind it
}

function autosave() {
  if (state === 'LEVEL_DIALOGUE' && levelDialogueType === 'VICTORY') { autosaveClear(); return; }   // the tale is told
  if (!autosaveReady()) return;
  const mission = state === 'LEVEL_DIALOGUE' ? AUTOSAVE_NEXT[levelDialogueType] : null;
  const s = { code: generateSaveCode(mission), part: storyNow(), run: awRunData(), met: metClement, nave: naveDone, fate: kingsFate };
  const text = JSON.stringify(s);
  autosaveWait = 0; autosaved = s;
  if (text === autosaveLast) return;
  autosaveLast = text;
  try { localStorage.setItem(AUTOSAVE_KEY, text); } catch (e) { /* no storage: CONTINUE only works until the page closes */ }
}
function autosaveClear() {
  if (!autosaved) return;
  autosaved = null; autosaveLast = '';
  try { localStorage.removeItem(AUTOSAVE_KEY); } catch (e) { /* no storage */ }
}

// CONTINUE on the start menu
function continueAutosave() {
  const s = autosaved;
  if (!s || !loadSaveCode(s.code)) { autosaveClear(); return false; }
  awTakeRun(s.run);
  metClement = !!s.met; naveDone = !!s.nave; kingsFate = s.fate || null;
  startLoadedGame();
  return true;
}

setInterval(() => {
  autosaveWait++;
  const over = state === 'LEVEL_DIALOGUE' && levelDialogueType === 'VICTORY';
  if (over || autosaveWait >= AUTOSAVE_EVERY || (autosaveReady() && (!autosaved || autosaved.part !== storyNow()))) autosave();
}, 1000);
// leaving the page or the app: this is the moment that matters
document.addEventListener('visibilitychange', () => { if (document.hidden) autosave(); });
window.addEventListener('pagehide', autosave);
