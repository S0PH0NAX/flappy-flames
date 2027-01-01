// level-select.js — TEST BUILDS ONLY: a LEVEL SELECT button on the pause and start menus that jumps to any part of the game.
// It lives in the debug source set, so neither the release app nor the website has it. MainActivity.kt adds it to the page
// once the game has loaded, as an ordinary script: it shares the game's global scope.
//
// A jump starts a fresh run with what he would have by then (Sarai riding, the mirror, the owlbear). From the first jump until
// the app is closed nothing is saved: the run behind CONTINUE and the medals on the device stay as they were.
(function () {
  const CARRIES = { mirror: () => { seluMirror = true; }, rides: () => { saraiWithHim = true; }, nave: () => { naveDone = true; },
    owl: () => { forOwlAlly = true; }, alone: () => { forOwlAlly = false; } };
  const late = ['mirror', 'nave', 'rides'], wood = late.concat('owl');

  function burntTower() {          // the siege tower beaten: what comes after it
    triggerBossBattle();
    bossState.x = bossState.baseX = width - bossGeom().bw;
    ['top', 'mid', 'bot'].forEach(k => { bossState.burn[k].charred = true; bossState.burn[k].charProgress = 1; });
    bossState.topHp = bossState.midHp = bossState.botHp = 0;
    startBossFall();
  }
  function castle(level, secs) { debugWarpToLevel(level); if (secs) levelTimerSeconds = secs; }
  const keys = (f, code) => () => f(code);

  // [name, level number it counts as, start, what he has by then]
  const PARTS = [
    ['Spring'],
    ['Meadow', 1, () => startPrologueLevel(PRO_MEADOW)],
    ['Village', 1, () => startPrologueLevel(PRO_VILLAGE)],
    ['Festival', 1, () => debugStartFestival()],
    ['Wedding', 1, () => debugStartWedding()],
    ['Capture', 1, () => debugStartCapture()],
    ['The siege'],
    ['Level 1', 1, () => castle(1)],
    ['Level 2', 2, () => castle(2)],
    ['Level 2: cathedral window', 2, () => castle(2, CATH_AT - 4)],
    ['Dungeon: opening scene', 3, () => startDungeon(true)],
    ['Dungeon', 3, () => startDungeon(false)],
    ['Level 3', 3, () => castle(3)],
    ['Siege tower arrives', 3, () => startBossIntro()],
    ['Siege tower battle', 3, () => triggerBossBattle()],
    ['Siege tower falls', 3, burntTower],
    ['Brown Jenkins', 3, () => { burntTower(); startBfFloor(bossFall); }],
    ['The depths'],
    ['Cave 1', 4, () => startCaveLevel(1)],
    ['Cave 2', 4, () => startCaveLevel(2)],
    ['Sherazzendar', 4, () => startDrowCity(true)],
    ['Queen Seluna', 4, () => { startDrowCity(false); drow.time = DROW_LAND_AT - 3; }],
    ['Breeding pool: opening scene', 4, () => startPool(true)],
    ['Breeding pool battle', 4, () => startPool(false)],
    ['Possessed queen', 4, () => { poolCheckpoint = { duel: true, hp: SD_HP }; startPool(false, true); }],
    ['After the pool', 4, () => { startPool(false); pool.spawn.hp = 0; }],
    ['Climb to the surface', 4, () => startSurfaceScene(), ['mirror']],
    ['The castle'],
    ['Vigil: opening scene', 4, () => startRescue(true), ['mirror']],
    ['Vigil', 4, () => startRescue(false), ['mirror']],
    ['Vigil: past Clement', 4, () => { startRescue(false); dungeon.s.x = 3250; dungeon.cam = 3150; dungeon.families[1].passed = true; dunCheckpoint(); }, ['mirror']],
    ['Level 4', 4, () => castle(4), ['mirror']],
    ['Banquet: opening scene', 5, () => startBanquet(true), ['mirror']],
    ['Banquet', 5, () => startBanquet(false), ['mirror']],
    ['Level 5', 5, () => castle(5), ['mirror']],
    ['Level 5: cathedral window', 5, () => castle(5, CATH5_AT - 4), ['mirror']],
    ['Clement changes, with the mirror', 5, () => startNaveLevel(false, true), ['mirror']],
    ['Clement changes, no mirror', 5, () => startNaveLevel(false, true)],
    ['Angels in the cathedral', 5, () => startNaveLevel(false, false), ['mirror']],
    ['Castle heights', 5, () => startReunion(false), ['mirror', 'nave']],
    ['Reunion with Sarai', 5, () => { startReunion(true); reunion.time = REU_LAND_AT - 4; }, ['mirror', 'nave']],
    ['Reunion, cathedral skipped', 5, () => { startReunion(true); reunion.time = REU_LAND_AT - 4; }, ['mirror']],
    ['Throne room', 5, () => reuDebugThrone(), ['mirror', 'nave']],
    ['Threnody the colossus', 5, () => startColossus(true), late],
    ['The forest'],
    ['Threnody falls', 5, keys(forDebugKey, 'Digit0'), late],
    ['Carry the sword', 5, () => startForestCarry(), late],
    ['The grove', 5, keys(forDebugKey, 'Digit2'), late],
    ['Forest 1', 5, () => startForestLevel(1, false), late],
    ['Owlbear', 5, keys(forDebugKey, 'Digit5'), late],
    ['Forest 2', 5, () => startForestLevel(2, false), wood],
    ['Thorn hulk', 5, keys(forDebugKey, 'Digit8'), wood],
    ['Forest 3: the Mother Tree', 5, () => startTree(false, false), wood],
    ['Mother Tree, half clean', 5, keys(treeDebugKey, 'KeyH'), wood],
    ['Owlbear nest', 5, keys(treeDebugKey, 'KeyM'), wood],
    ['Owlbear nest, she was left behind', 5, keys(treeDebugKey, 'KeyX'), late.concat('alone')],
    ['Blighted dryad', 5, () => startDryadBoss(true, false), wood],
    ['Faerie theater', 5, () => startFaerie(), wood],
    ['Faerie gate choice', 5, () => startFaerie('choice'), wood],
    ['Return to the castle'],
    ['King Creon and Phaeton', 5, () => startStrings(true), wood],
    ['Puppet castle', 5, () => startStrings(false), wood],
    ['Phaeton tower', 5, () => startTower(false), wood],
    ['Phaeton at the crown', 5, () => startWizard(1), wood],
    ['Phaeton: his escape', 5, () => { startWizard(1); ret.wiz.hp = 0; wizPartDone(); }, wood],
    ['Phaeton chase', 5, () => startWizard(2), wood],
    ['Phaeton chase, no mirror', 5, () => startWizard(2), ['nave', 'rides', 'owl']],
    ['Phaeton falls', 5, () => { startWizard(2); ret.wiz.hp = 0; wizPartDone(); }, wood],
    ['Phaeton and Creon: the choice', 5, () => ccDebugKey(true), wood],
    ['Clement chase', 5, () => startClemChase(false), wood],
    ['The sky'],
    ['Climb, first lift', 5, () => startAscent(false), wood],
    ['Climb, second lift', 5, keys(ascDebugKey, 'KeyV'), wood],
    ['Climb, third lift', 5, keys(ascDebugKey, 'KeyZ'), wood],
    ['Broken window', 5, keys(ascDebugKey, 'KeyU'), wood],
    ['Glass world: falling in', 5, () => startGlassWorld(true), wood],
    ['Glass world', 5, () => startGlassWorld(false), wood],
    ['Glass saint: Dennovar', 5, () => gsDebug(4), wood],
    ['Glass saint: Quillor', 5, () => gsDebug(10), wood],
    ['Glass saint: Pelloth', 5, () => gsDebug(13), wood],
    ['Glass saint: Asherin', 5, () => gsDebug(16), wood],
    ['Glass world: way out', 5, keys(gwDebugKey, 'Digit8'), wood],
    ['Top of the sky', 5, keys(ascDebugKey, 'KeyI'), wood],
    ['Last battle: Clement', 5, () => startAngel(1), wood],
    ['Last battle: the Angel', 5, () => startAngel(2), wood],
    ['The end'],
    ['The Angel ends', 5, keys(epiDebugKey, 'Digit1'), wood],
    ['The floor falls', 5, keys(epiDebugKey, 'Digit2'), wood],
    ['Lifting the floor', 5, () => { epiDebugKey('Digit2'); epiSkipTo('lift'); epiEnter(retStep()); }, wood],
    ['The ruins', 5, keys(epiDebugKey, 'Digit3'), wood],
    ['Flight over the kingdom', 5, () => epiRestart(), wood],
    ['Last festival', 5, keys(epiDebugKey, 'Digit4'), wood],
    ['Last fireworks', 5, keys(epiDebugKey, 'Digit6'), wood]
  ];

  let jumped = false;
  function jump(i) {
    const [, level, start, has] = PARTS[i];
    sound.init();
    jumped = true;
    const give = () => { currentLevel = level; (has || []).forEach(k => CARRIES[k]()); };
    awShow = null; khaleesiSplash = null;
    resetGame();
    levelTimerSeconds = 0;
    forOwlAlly = false;
    state = 'PLAYING'; statePrePause = 'PLAYING';
    give();
    start();
    // many of the starters above begin with resetGame() themselves, so hand him his things again
    const now = currentLevel;
    give();
    currentLevel = now <= 0 ? now : level;
    updateLevelBadgeUI();
    updateHeartsDisplay();
  }

  // nothing after a jump is kept on the device
  const ready = autosaveReady, clear = autosaveClear, reach = awReach;
  autosaveReady = () => !jumped && ready();
  autosaveClear = () => { if (!jumped) clear(); };
  awReach = (id, level) => {
    const was = awEver[id];
    reach(id, level);
    if (!jumped || awEver[id] === was) return;
    if (was === undefined) delete awEver[id]; else awEver[id] = was;
    try { localStorage.setItem('flappyFlameAwards', JSON.stringify(awEver)); } catch (e) { /* no storage */ }
  };

  // ---- the button and the list ----
  const css = document.createElement('style');
  css.textContent = `
    #levelSelectBtn { position: absolute; top: 12px; left: 12px; z-index: 60; display: none; padding: 11px 12px; font: 800 13px 'Proxima Nova', sans-serif;
      color: #fff; background: #1f6f78; border: 2px solid #fff; border-radius: 8px; }
    .level-list { display: flex; flex-direction: column; gap: 6px; padding-bottom: 4px; }
    .level-list button { flex: none; min-height: 44px; padding: 8px 12px; text-align: left; font: 700 15px 'Proxima Nova', sans-serif;
      color: #fff; background: #26303c; border: 1px solid #46566a; border-radius: 8px; touch-action: pan-y; }
    .level-list button.last { border-color: #f1c40f; color: #f1c40f; }
    .level-note { font-size: 12px; color: #aab; margin-bottom: 10px; }`;
  document.head.appendChild(css);
  const box = document.getElementById('game-container');
  const open = document.createElement('button');
  open.id = 'levelSelectBtn'; open.textContent = 'LEVEL SELECT';
  const modal = document.createElement('div');
  modal.id = 'levelModal'; modal.className = 'modal-overlay'; modal.style.display = 'none';
  modal.innerHTML = '<div class="modal-box credits-box"><div class="modal-title">LEVEL SELECT</div>' +
    '<div class="level-note">Test version. Nothing is saved after a jump until you close the app.</div>' +
    '<div class="credits-list level-list"></div><button class="action-btn modal-btn" style="background: #2ecc71; border-color: #fff; box-shadow: 0 4px 0 #27ae60;">◀️ RETURN</button></div>';
  const list = modal.querySelector('.level-list');
  PARTS.forEach((p, i) => {
    const el = document.createElement(p.length > 1 ? 'button' : 'h4');
    el.textContent = p[0];
    if (p.length > 1) el.addEventListener('click', () => {      // a click, not a touch, so the list can be scrolled from a button
      list.querySelectorAll('.last').forEach(b => b.classList.remove('last'));
      el.classList.add('last');
      modal.style.display = 'none';
      jump(i);
    });
    list.appendChild(el);
  });
  box.appendChild(open); box.appendChild(modal);
  isolateBtnTouch(open, () => { modal.style.display = 'flex'; });
  isolateBtnTouch(modal.querySelector('.modal-btn'), () => { modal.style.display = 'none'; });
  ['touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(ev => modal.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  setInterval(() => { open.style.display = !Megid.on && (state === 'PAUSED' || state === 'START') ? 'block' : 'none'; }, 100);

  const back = window.appBack;     // Android's back button closes the list first (app-shell.js)
  window.appBack = () => {
    if (modal.style.display !== 'none') { modal.style.display = 'none'; return 'stay'; }
    return back();
  };
  window.levelSelect = { parts: PARTS, jump: jump };
})();
