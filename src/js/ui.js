// ui.js — HUD, pause, level progression, score/hearts, save codes, share graphic, reset
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

    function getLevelScrollSpeed() {
      return 2.5;
    }

    function toggleModeSwitch() {
      if (forCanDrop()) return;     // the DROP button (forest.js) must stay up while he carries the sword
      isFlapLockActive = !isFlapLockActive;
      toggleFireModeBtn.classList.toggle('active', isFlapLockActive);
      manualFireBtn.style.display = (isFlapLockActive || singBtnShown) ? 'inline-block' : 'none';   // SING, DROP, BITE, FIREWORK stay up
    }

    let statePrePause = 'PLAYING';
    function togglePauseGame() {
      if (state === 'PLAYING' || state === 'BOSS') {
        statePrePause = state;
        state = 'PAUSED';
      } else if (state === 'PAUSED') {
        resumeFromPause();
      }
    }

    // Leave the pause screen with a free flap so the dragon doesn't drop straight down.
    function resumeFromPause() {
      if (state !== 'PAUSED') return;
      state = statePrePause || 'PLAYING';
      dragon.velocity = dragon.jump;
      dragon.wingState = 1.0;
      sound.flap();
    }

    function startLevelCelebration(nextLvl, targetDialogueType) {
      currentLevel = nextLvl;
      levelTimerSeconds = 0;
      levelDialogueType = targetDialogueType;
      celebrationTimer = 0;
      celebrationAngle = 0;
      celebrationFadeAlpha = 0;
      state = 'LEVEL_CELEBRATE';
      storyScroll = null;        // the story scroll unrolls from the top (story.js)
      fwReset();                 // a clean sky for the player's fireworks (fireworks.js)
      lives = maxLives;          // clearing a level refills every heart
      updateHeartsDisplay();
      sound.powerup();
      updateLevelBadgeUI();
    }

    function checkLevelProgression() {
      if (state !== 'PLAYING' || inPrologue()) return;   // prologue.js ends its own levels

      const targetDuration = LEVEL_DURATIONS[currentLevel] || 90;

      if (levelTimerSeconds >= targetDuration) {
        if (currentLevel === 1) {
          startLevelCelebration(2, 'LEVEL1_CLEAR');
        } else if (currentLevel === 2) {
          startLevelCelebration(3, 'LEVEL2_CLEAR');
        } else if (currentLevel === 3) {
          // level 3 ends with fireworks, then the siege-tower cinematic and boss; beating it leads to level 4
          startLevelCelebration(3, 'BOSS_INTRO');
        } else if (currentLevel === 4) {
          startLevelCelebration(5, 'LEVEL4_CLEAR');
        } else if (currentLevel === 5) {
          startReunion(true);                       // the castle heights, the reunion with Sarai and the colossus (reunion.js, colossus.js)
        }
      }
    }

    // Banner shown when a level starts, introducing that level's new threat.
    function announceLevelStart() {
      if (currentLevel === 2) setTimeout(() => showKhaleesiBanner('Beware the armored knights, Cyndraxx! Keep your fire on them until their armor melts!', 260), 4500);
      else if (currentLevel === 4) showKhaleesiBanner('The armored knights are everywhere now, Cyndraxx! Burn them down!', 260);
      else if (currentLevel === 5) { showKhaleesiBanner('Golden knights! Snatch one while its guard is down and take its shield!', 280); gkTalkSeen.spot = true; }
    }

    function debugWarpToLevel(targetLvl) {
      currentLevel = targetLvl;
      levelTimerSeconds = 0;

      obstacles = [];
      battlements = [];
      archers = [];
      knights = [];
      trebuchets = [];
      arrows = [];
      trebuchetBoulders = [];
      clearLevelExtras();
      if (bossState) bossState.active = false;

      level2KhaleesiSpawned = false;
      level2Nobles = 0;

      state = 'PLAYING';
      updateLevelBadgeUI();
      sound.powerup();
      showKhaleesiBanner(`Warped to Level ${currentLevel}! Progress reset.`, 150);
      if (targetLvl >= 2) setTimeout(announceLevelStart, 2600);
    }

    function addScore(pts) {
      let activeMultiplier = 1;
      if (khaleesiMounted) {
        khaleesiCombo += 2;
        activeMultiplier = khaleesiCombo;
      } else {
        khaleesiCombo = 0;
      }
      
      activeMultiplier *= treasureMultiplier();
      const totalPts = pts * activeMultiplier;
      score += totalPts;
      scoreDisplay.innerText = score;
      return { totalPts, multiplier: activeMultiplier };
    }

    function resetScoreToZero() {
      score = 0;
      scoreDisplay.innerText = '0';
      showKhaleesiBanner('Cyndraxx, you mustn\'t burn the nobles. Take their heads. Score reset to zero.', 240);
      floatingTexts.push({
        x: width / 2 - 80,
        y: height / 2 - 40,
        text: 'NOBLE BURNED! SCORE RESET TO 0',
        color: '#e74c3c',
        alpha: 1.0,
        vy: -1.0
      });
    }

    function updateHeartsDisplay() {
      let str = '';
      for (let i = 0; i < maxLives; i++) {
        str += i < lives ? '❤️' : '🖤';
      }
      heartsText.innerText = str;
      headsText.innerText = '👑 ' + royalHeads;
    }

    const CODE_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const SAVE_CODE_BOSS = 11;   // level character "B": the code starts the siege-tower boss
    // the missions with no level number of their own: Sarai's stealth missions, the angels' nave, the castle heights, and
    // the second halves of the long fights. Loading one starts that mission (startMissionFromCode()).
    const MISSION_CODES = {
      dungeon: 6, vigil: 7, banquet: 8,          // "6" "7" "8": Sarai's stealth missions (dungeon.js, rescue.js, banquet.js)
      nave: 9, naveBack: 34,                     // "9" the angels' nave, "Y" the visit back to it with Sarai (nave.js)
      heights: 10, heightsDone: 35,              // "A" the castle heights, "Z" the same with the nave already behind him (reunion.js)
      duel: 29,                                  // "T" the possessed queen (seluna-duel.js)
      chase: 30, wings: 32,                      // "U" Phaeton's chase (wizard.js), "W" the Angel herself (angel.js)
      home: 33                                   // "X" the flight over the renewed kingdom (epilogue.js)
    };
    const MISSION_LEVEL = { dungeon: 3, vigil: 4, duel: 4 };   // the level number each counts as; the rest are 5
    let saveCodeMission = null;  // set by loadSaveCode(): a MISSION_CODES name

    // the mission he is in now, or null where the older codes below already say it
    function currentMission() {
      if (dungeon) return dungeon.rc ? 'vigil' : dungeon.bq ? 'banquet' : 'dungeon';
      if (nave) return naveReturnTrip ? 'naveBack' : 'nave';
      if (reunion) return naveDone ? 'heightsDone' : 'heights';
      if (pool && pool.duel) return 'duel';
      if (ret && ret.phase === 'wizard' && ret.wiz && ret.wiz.part === 2) return 'chase';
      if (ret && ret.phase === 'angel' && ret.ang && ret.ang.part === 2) return 'wings';
      if (ret && ret.phase === 'epi') return 'home';
      return null;
    }
    function startMissionFromCode(m) {
      if (m === 'dungeon') startDungeon(false);
      else if (m === 'vigil') startRescue(false);
      else if (m === 'banquet') startBanquet(false);
      else if (m === 'nave') startNaveLevel(false, false);
      else if (m === 'naveBack') { naveReturnTrip = true; saraiWithHim = true; startNaveLevel(false, false); }
      else if (m === 'heights' || m === 'heightsDone') { naveDone = m === 'heightsDone'; startReunion(false); }
      else if (m === 'duel') { poolCheckpoint = { duel: true, hp: SD_HP }; startPool(false, true); }
      else if (m === 'chase') startWizard(2);
      else if (m === 'wings') startAngel(2);
      else if (m === 'home') epiRestart();
    }
    let saveCodeBoss = false;    // set by loadSaveCode() when the code is a boss code
    let saveCodeCave = 0;        // ...or the cave level (1 or 2) for a cave code, 3 Sherazzendar, 4 the breeding pool

    function atBossFight() {
      if (state === 'BOSS_INTRO') return true;
      if (!bossState.active) return false;
      return state === 'BOSS' || (state === 'PAUSED' && statePrePause === 'BOSS');
    }
    
    // Save code: 12 characters, shown as XXXX-XXXX-XXXX.
    // The 3 villager characters also carry the extra heart containers (0-2): value = extra * SAVE_HEART_STEP + villagers,
    // so codes made before this (villagers far below 15,552) still load with no extra hearts.
    const SAVE_HEART_STEP = 15552;   // 36^3 / 3
    // ...and whether he carries Queen Seluna's mirror (seluMirror): value += SAVE_MIRROR_STEP, villagers capped below it
    const SAVE_MIRROR_STEP = 7776;
    // ...and whether he refused Brown Jenkins (jenkRefused, boss-fall.js): value += SAVE_REFUSED_STEP, villagers capped below it
    const SAVE_REFUSED_STEP = 3888;
    // ...and how the vigil ended (vigilSaved, rescue.js): + SAVE_VIGIL_STEP if some families were left behind, twice that if all were
    const SAVE_VIGIL_STEP = 1296;
    // ...and the heart container from the world of stained glass (glassHeart, stained.js): + SAVE_GLASS_STEP, villagers capped below it
    const SAVE_GLASS_STEP = 648;
    //   score (5) · kings (1) · queens (1) · villagers (3) · level (1, "B" = boss) · check (1)
    // Old 6- and 7-character codes still load.
    function codeEncode(n, len) {
      let s = '';
      for (let i = 0; i < len; i++) { s = CODE_CHARS[n % 36] + s; n = Math.floor(n / 36); }
      return s;
    }
    function codeDecode(str) {
      let n = 0;
      for (let i = 0; i < str.length; i++) {
        const v = CODE_CHARS.indexOf(str[i]);
        if (v < 0) return -1;
        n = n * 36 + v;
      }
      return n;
    }
    function codeCheckChar(body) {
      let sum = 0;
      for (let i = 0; i < body.length; i++) sum += CODE_CHARS.indexOf(body[i]) * (i + 3);
      return CODE_CHARS[sum % 36];
    }

    function generateSaveCode(asMission) {   // asMission: a MISSION_CODES name to save instead of where he is (autosave.js)
      const p = Math.min(Math.max(0, Math.floor(score)), 36 ** 5 - 1);
      const k = Math.min(royalHeadTypes.filter(t => t === 'KING').length, 35);    // the noble heads he holds now: these are the continues
      const q = Math.min(royalHeadTypes.filter(t => t === 'QUEEN').length, 35);
      const extraHearts = Math.max(0, Math.min(2, maxLives - 3 - (glassHeart ? 1 : 0)));
      const v = Math.min(gameStats.villagersKilled, SAVE_GLASS_STEP - 1) + (glassHeart ? SAVE_GLASS_STEP : 0) + (vigilSaved >= 3 ? 0 : vigilSaved ? 1 : 2) * SAVE_VIGIL_STEP + (jenkRefused ? SAVE_REFUSED_STEP : 0) + (seluMirror ? SAVE_MIRROR_STEP : 0) + extraHearts * SAVE_HEART_STEP;
      let lvl = atBossFight() ? SAVE_CODE_BOSS : Math.min(currentLevel, FINAL_LEVEL);
      if (inPrologue() || state === 'CAPTURE') lvl = currentLevel === PRO_MEADOW ? PRO_CODE_MEADOW : PRO_CODE_VILLAGE;
      if (caveLevel > 0 && cave) lvl = CAVE_CODES[caveLevel];
      if (typeof drow !== 'undefined' && drow) lvl = DROW_CODE;
      if (typeof pool !== 'undefined' && pool) lvl = POOL_CODE;
      if (typeof colossus !== 'undefined' && colossus) lvl = COL_CODE;
      if (typeof forest !== 'undefined' && forest) lvl = forSaveChar();   // the forest: H I J K (forest.js)
      if (typeof ret !== 'undefined' && ret) lvl = RET_CODES[ret.phase];   // the return to the castle: L N (return.js)
      const mission = asMission || currentMission();
      if (mission) lvl = MISSION_CODES[mission];
      const body = codeEncode(p, 5) + CODE_CHARS[k] + CODE_CHARS[q] + codeEncode(v, 3) + CODE_CHARS[lvl];
      const code = body + codeCheckChar(body);
      return code.slice(0, 4) + '-' + code.slice(4, 8) + '-' + code.slice(8);
    }

    function loadSaveCode(codeStr) {
      if (!codeStr) return false;
      const clean = codeStr.toUpperCase().replace(/[^0-9A-Z]/g, '');
      let savedScore, savedKings, savedQueens, savedVillagers, lvlVal, savedHearts = 0, savedMirror = false, savedRefused = false, savedVigil = 3, savedGlass = false;

      if (clean.length === 12) {
        const body = clean.slice(0, 11);
        if (codeCheckChar(body) !== clean[11]) return false;   // typo
        savedScore = codeDecode(body.slice(0, 5));
        savedKings = codeDecode(body[5]);
        savedQueens = codeDecode(body[6]);
        savedVillagers = codeDecode(body.slice(7, 10));
        if (savedVillagers >= 0) {
          savedHearts = Math.min(2, Math.floor(savedVillagers / SAVE_HEART_STEP));
          savedVillagers = savedVillagers % SAVE_HEART_STEP;
          savedMirror = savedVillagers >= SAVE_MIRROR_STEP;
          savedVillagers = savedVillagers % SAVE_MIRROR_STEP;
          savedRefused = savedVillagers >= SAVE_REFUSED_STEP;
          savedVillagers = savedVillagers % SAVE_REFUSED_STEP;
          savedVigil = [3, 2, 0][Math.floor(savedVillagers / SAVE_VIGIL_STEP)];
          savedVillagers = savedVillagers % SAVE_VIGIL_STEP;
          savedGlass = savedVillagers >= SAVE_GLASS_STEP;
          savedVillagers = savedVillagers % SAVE_GLASS_STEP;
        }
        lvlVal = codeDecode(body[10]);
      } else if (clean.length === 6 || clean.length === 7) {
        // old short format: score (2) kings queens villagers (2) [level]
        savedScore = codeDecode(clean.slice(0, 2));
        savedKings = codeDecode(clean[2]);
        savedQueens = codeDecode(clean[3]);
        savedVillagers = codeDecode(clean.slice(4, 6));
        lvlVal = clean.length === 7 ? codeDecode(clean[6]) : Math.min(3, Math.max(1, Math.floor(savedScore / 1000) + 1));
      } else return false;

      if ([savedScore, savedKings, savedQueens, savedVillagers, lvlVal].some(x => x < 0)) return false;

      const isBoss = lvlVal === SAVE_CODE_BOSS;
      let savedLvl = isBoss ? 3 : Math.max(1, Math.min(FINAL_LEVEL, lvlVal));
      if (clean.length === 12 && isPrologueCode(lvlVal)) savedLvl = lvlVal === PRO_CODE_MEADOW ? PRO_MEADOW : PRO_VILLAGE;
      const caveCode = clean.length === 12 ? (lvlVal === CAVE_CODES[1] ? 1 : (lvlVal === CAVE_CODES[2] ? 2 : 0)) : 0;
      const cityCode = clean.length === 12 && lvlVal === DROW_CODE;
      const poolCode = clean.length === 12 && lvlVal === POOL_CODE;
      const colCode = clean.length === 12 && lvlVal === COL_CODE;
      if (colCode) savedLvl = 5;
      const forCodes = { [FOR_CODES.carry]: 'carry', [FOR_CODES[1]]: 1, [FOR_CODES[2]]: 2, [FOR_CODES[3]]: 3, [FOR_CODES.boss]: 'boss' };
      const forCode = clean.length === 12 && forCodes[lvlVal] !== undefined ? forCodes[lvlVal] : null;
      if (forCode !== null) savedLvl = 5;
      const retCode = clean.length !== 12 ? null : lvlVal === RET_CODES.strings ? 'strings' : lvlVal === RET_CODES.tower ? 'tower' : lvlVal === RET_CODES.wizard ? 'wizard' : lvlVal === RET_CODES.glass ? 'glass' : lvlVal === RET_CODES.clem ? 'clem' : lvlVal === RET_CODES.ascent ? 'ascent' : lvlVal === RET_CODES.angel ? 'angel' : null;
      if (retCode) savedLvl = 5;
      if (caveCode) savedLvl = 4;
      const misCode = clean.length === 12 ? Object.keys(MISSION_CODES).find(m => MISSION_CODES[m] === lvlVal) || null : null;
      if (misCode) savedLvl = MISSION_LEVEL[misCode] || 5;
      if (cityCode || poolCode) savedLvl = 4;

      resetGame();
      score = savedScore;
      currentLevel = savedLvl;
      levelTimerSeconds = 0;
      gameStats.kingsBeheaded = savedKings;
      gameStats.queensBeheaded = savedQueens;
      gameStats.villagersKilled = savedVillagers;
      gameStats.burnedTowers = Math.floor(savedScore / 25);

      royalHeads = savedKings + savedQueens;
      royalHeadTypes = [
        ...Array(savedKings).fill('KING'),
        ...Array(savedQueens).fill('QUEEN')
      ];
      royalHeadNobles = royalHeadTypes.map(t => randomNoble(t));
      glassHeart = savedGlass;
      maxLives = 3 + savedHearts + (savedGlass ? 1 : 0);     // heart containers from the cathedral and Brown Jenkins
      lives = maxLives;
      jenkRefused = savedRefused;
      vigilSaved = savedVigil;
      awLoadRun(clean);
      seluMirror = savedMirror;       // the dark mirror from Ilythra's funeral, for Clement

      updateLevelBadgeUI();
      scoreDisplay.innerText = score;
      updateHeartsDisplay();
      saveCodeBoss = isBoss;
      saveCodeCave = colCode ? 5 : poolCode ? 4 : (cityCode ? 3 : caveCode);
      saveCodeForest = forCode;
      saveCodeRet = retCode;
      saveCodeMission = misCode;
      return true;
    }

    // after loadSaveCode(): start the part the code names (LOAD GAME in input.js, CONTINUE in autosave.js)
    function startLoadedGame() {
      state = 'PLAYING';
      if (saveCodeBoss) triggerBossBattle();   // a boss code drops you straight into the siege-tower fight
      else if (saveCodeMission) startMissionFromCode(saveCodeMission);   // Sarai's stealth missions, the nave, the heights... (ui.js)
      else if (saveCodeRet === 'angel') startAngel(1);        // the last fight (angel.js)
      else if (saveCodeRet === 'ascent') startAscent(false);   // the climb through the clouds (ascent.js)
      else if (saveCodeRet === 'glass') startGlassWorld(false);   // the world of stained glass (stained.js)
      else if (saveCodeRet === 'clem') startClemChase(false);   // Clement's chase (clem-chase.js)
      else if (saveCodeRet === 'wizard') startWizard(1);      // Phaeton (wizard.js)
      else if (saveCodeRet === 'tower') startTower(false);   // back at the castle (return.js)
      else if (saveCodeRet) startStrings(false);
      else if (saveCodeForest) startForestFromCode(saveCodeForest);   // a forest code: the sword, a forest level or the dryad (forest.js)
      else if (saveCodeCave === 5) startColossus(false);   // a colossus code starts the fight with Threnody
      else if (saveCodeCave === 4) startPool(false);        // a pool code starts the breeding pool fight
      else if (saveCodeCave === 3) startDrowCity(false);   // a city code starts Sherazzendar
      else if (saveCodeCave) startCaveLevel(saveCodeCave);   // a cave code starts that cave level
      else if (inPrologue()) startPrologueLevel(currentLevel);
    }

    function saveGame() {
      const code = generateSaveCode();
      localStorage.setItem('flappyFlameSaveShort', code);
      awSaveRun(code);
      if (typeof saveCodeDisplay !== 'undefined' && saveCodeDisplay) {
        saveCodeDisplay.innerText = code;
      }
    }

    function openLoadGameModal() {
      loadCodeInput.value = '';
      loadModal.style.display = 'flex';
    }

    function generateSharePostGraphic() {
      if (!shareCanvas) return;
      const sw = 1080, sh = 1350;            // a portrait post
      shareCanvas.width = sw;
      shareCanvas.height = sh;
      const g = shareCanvas.getContext('2d');
      const font = '"Proxima Nova", sans-serif';

      const sky = g.createLinearGradient(0, 0, 0, sh);
      sky.addColorStop(0, '#0d0d26'); sky.addColorStop(0.7, '#241738'); sky.addColorStop(1, '#3a1c40');
      g.fillStyle = sky;
      g.fillRect(0, 0, sw, sh);
      g.strokeStyle = '#f1c40f'; g.lineWidth = 12; g.strokeRect(22, 22, sw - 44, sh - 44);
      g.strokeStyle = '#e74c3c'; g.lineWidth = 4; g.strokeRect(36, 36, sw - 72, sh - 72);

      // Sarai, the title, and the story so far on its scroll (story.js)
      const pS = 170, pX = 70, pY = 70;
      const kImg = (Math.floor(Date.now() / 5000) % 2 === 0) ? khaleesiFrame1 : khaleesiFrame2;
      g.fillStyle = '#1e272e'; g.fillRect(pX, pY, pS, pS);
      if (kImg.complete && kImg.naturalWidth !== 0) g.drawImage(kImg, pX, pY, pS, pS);
      g.strokeStyle = '#f1c40f'; g.lineWidth = 5; g.strokeRect(pX, pY, pS, pS);
      g.textAlign = 'left';
      g.fillStyle = '#f1c40f'; g.font = 'bold 48px ' + font;
      g.fillText('FLAPPY DRAGON CONQUEROR', pX + pS + 34, pY + 72, sw - pX * 2 - pS - 34);
      g.fillStyle = '#ffffff'; g.font = 'bold 34px ' + font;
      g.fillText('The tale of Sarai and Cyndraxx', pX + pS + 34, pY + 126, sw - pX * 2 - pS - 34);

      drawStoryShare(g, 60, 270, sw - 120, 880);

      g.textAlign = 'center';
      g.fillStyle = '#f1c40f'; g.font = 'bold 44px ' + font;
      g.fillText(`SCORE ${score}`, sw / 2, 1220);
      g.fillStyle = '#ffffff'; g.font = 'bold 36px ' + font;
      g.fillText('🐉 CAN YOU FLY FARTHER?', sw / 2, 1278);

      shareModal.style.display = 'flex';
    }

    // RESTART CHECKPOINT (input.js): a clean start that keeps what this run has won: the noble heads (his continues),
    // the counts, the heart containers, Seluna's mirror and the choices behind him, and the score.
    function resetToCheckpoint() {
      const heads = royalHeadTypes.slice(), nobles = royalHeadNobles.slice(), n = royalHeads, stats = Object.assign({}, gameStats);
      const mir = seluMirror, ref = jenkRefused, met = metClement, done = naveDone, trip = naveReturnTrip && !!nave, fate = kingsFate, sc = score, aw = awRun, vig = vigilSaved, ml = maxLives, glh = glassHeart;
      resetGame();
      royalHeads = n; royalHeadTypes = heads; royalHeadNobles = nobles;
      Object.assign(gameStats, stats);
      seluMirror = mir; jenkRefused = ref; metClement = met; naveDone = done; kingsFate = fate; vigilSaved = vig; glassHeart = glh;
      score = sc; scoreDisplay.innerText = score;   // the score stays; the unbroken streak does not (awards.js)
      awRun = aw; awCheckpointUsed();
      if (trip) { naveReturnTrip = true; saraiWithHim = true; }   // the way back through the nave with Sarai (reunion.js)
      maxLives = ml; lives = ml;
      updateHeartsDisplay();
    }

    function resetGame() {
      awReset();
      kingsFate = null;
      storyScroll = null;
      bossIntro = null;
      resetForest();
      pro = null;
      gkTalkSeen = { spot: false, shield: false };
      dragon.x = 80;
      dragon.targetX = 80;
      dragon.vx = 0;
      dragon.y = height * 0.4;
      dragon.velocity = 0;
      dragon.wingState = 0;
      score = 0;
      maxLives = 3;
      glassHeart = false;
      lives = 3;
      royalHeads = 0;
      royalHeadTypes = [];
      royalHeadNobles = [];
      invulnerableTimer = 0;
      khaleesiMounted = false;
      khaleesiTimer = 0;
      khaleesiCombo = 0;
      khaleesiBannerTimer = 0;
      khaleesiBannerText = "";
      lastSpawnedBattlementHeight = 0;
      noHeadContinuePopupTimer = 0;
      headFadingIndex = -1;
      headFadeTimer = 0;

      currentLevel = 1;
      levelTimerSeconds = 0;
      level2KhaleesiSpawned = false;
      level2Nobles = 0;

      gameStats.burnedTowers = 0;
      gameStats.villagersKilled = 0;
      gameStats.archersKilled = 0;
      gameStats.trebuchetsDestroyed = 0;
      gameStats.kingsBeheaded = 0;
      gameStats.queensBeheaded = 0;
      gameStats.khaleesiRescues = 0;

      obstacles = [];
      battlements = [];
      archers = [];
      arrows = [];
      particles = [];
      flames = [];
      knights = [];
      khaleesis = [];
      trebuchets = [];
      trebuchetBoulders = [];
      collectableHearts = [];
      floatingTexts = [];
      groundFlames = [];
      blackDebris = [];
      isHoldingAction = false;
      holdTimer = 0;
      saraiWithHim = false;
      metClement = false;
      seluMirror = false;
      jenkRefused = false;
      vigilSaved = 3;
      faeEnding = null;
      naveDone = false;
      naveReturnTrip = false;
      clearLevelExtras();
      if (bossState) bossState.active = false;
      backgroundParallaxX = 0;
      scoreDisplay.innerText = '0';
      updateLevelBadgeUI();
      updateHeartsDisplay();
    }

