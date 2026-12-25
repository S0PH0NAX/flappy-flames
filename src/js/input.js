// input.js — Click/touch/mouse input, button listeners, modal touch isolation
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

    function checkLevelDialogueClick(clientX, clientY) {
      if (state !== 'LEVEL_DIALOGUE') return false;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      const canvasX = (clientX - rect.left) * scaleX;
      const canvasY = (clientY - rect.top) * scaleY;

      const { btnW, btnH, btnX, btnY } = levelDialogueButton();   // screens.js
      if (awStripTap(canvasX, canvasY)) return true;              // the awards (awards.js)

      if (canvasX >= btnX && canvasX <= btnX + btnW && canvasY >= btnY && canvasY <= btnY + btnH) {
        storyScroll = null;
        if (levelDialogueType === 'VICTORY') {
          resetGame();
          state = 'PLAYING';
        } else if (levelDialogueType === 'LEVEL2_CLEAR') {
          startDungeon(true);                          // Sarai's escape from the dungeon comes before level 3 (dungeon.js)
        } else if (levelDialogueType === 'LEVEL4_CLEAR') {
          startBanquet(true);                          // Sarai's flight through the banquet hall comes before level 5 (banquet.js)
        } else if (levelDialogueType === 'BOSS_CLEAR' || levelDialogueType === 'CAVE_CLEAR') {
          startRescue(true);                           // Sarai's vigil in Clement's cathedral comes before level 4 (rescue.js)
        } else {
          state = 'PLAYING';
          dragon.velocity = dragon.jump;
          dragon.wingState = 1.0;
          sound.flap();
          announceLevelStart();
        }
        return true;
      }
      return false;
    }

    function checkCutsceneReturnClick(clientX, clientY) {
      if (state !== 'CUTSCENE' || cutsceneTimer < CUTSCENE_BUTTON_FRAME) return false;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      const canvasX = (clientX - rect.left) * scaleX;
      const canvasY = (clientY - rect.top) * scaleY;

      const boxSize = 240;
      const bY = height / 2 - 80;
      const btnW = 200;
      const btnH = 44;
      const btnX = (width - btnW) / 2;
      const btnY = bY + boxSize + 45;

      if (canvasX >= btnX && canvasX <= btnX + btnW && canvasY >= btnY && canvasY <= btnY + btnH) {
        state = 'PLAYING';
        dragon.velocity = dragon.jump;
        dragon.wingState = 1.0;
        sound.flap();
        return true;
      }
      return false;
    }

  function checkPauseScreenClick(clickX, clickY) {
      if (state !== 'PAUSED') return false;

      const { btnW, btnH, btnX, resumeBtnY, saveBtnY, loadBtnY, flipBtnY, shareBtnY, creditsBtnY, halfW, soundBtnX } = pauseBtnLayout();

      if (clickX >= btnX && clickX <= btnX + btnW) {
        if (clickY >= resumeBtnY && clickY <= resumeBtnY + btnH) {
          resumeFromPause();
          return true;
        }

        if (clickY >= saveBtnY && clickY <= saveBtnY + btnH) {
          saveGame();
          pauseModal.style.display = 'flex';
          return true;
        }

        if (clickY >= loadBtnY && clickY <= loadBtnY + btnH) {
          openLoadGameModal();
          return true;
        }

        if (clickY >= flipBtnY && clickY <= flipBtnY + btnH && clickX >= soundBtnX) {   // SOUND ON / MUTED, beside CONTROL FLIP
          toggleMute();
          return true;
        }

        if (clickY >= flipBtnY && clickY <= flipBtnY + btnH && clickX <= btnX + halfW) {
          isControlFlipped = !isControlFlipped;
          bottomControlsBar.classList.toggle('flipped', isControlFlipped);
          return true;
        }

        if (clickY >= shareBtnY && clickY <= shareBtnY + btnH) {
          generateSharePostGraphic();
          return true;
        }

        if (clickY >= creditsBtnY && clickY <= creditsBtnY + btnH && clickX <= btnX + halfW) {   // AWARDS, beside CREDITS
          awOpen();
          return true;
        }

        if (clickY >= creditsBtnY && clickY <= creditsBtnY + btnH && clickX >= soundBtnX) {
          creditsModal.style.display = 'flex';
          creditsModal.querySelector('.credits-list').scrollTop = 0;
          return true;
        }
      }
      return false;
    }
    // sound on or off (the pause menu's SOUND button; there is no sound button on the HUD)
    function toggleMute() {
      sound.muted = !sound.muted;
      sound.updateMusicState(state);
    }
    function checkGameOverClick(clickX, clickY) {
      if (state !== 'GAMEOVER') return false;

      if (noHeadContinuePopupTimer > 0) {
        noHeadContinuePopupTimer = 0;
        return true;
      }

      if (jenkinsRejected) {          // refused Brown Jenkins: CONTINUE goes straight to level 4
        const by = height / 2 - 35;
        if (clickY >= by && clickY <= by + 44 && clickX >= (width - 200) / 2 && clickX <= (width + 200) / 2) finishBossFall();
        return true;
      }

      const btnW = 200;
      const btnH = 44;
      const btnX = (width - btnW) / 2;

      const continueBtnY = height / 2 - 40;
      const restartBtnY = continueBtnY + 54;
      const loadBtnY = restartBtnY + 54;

      if (clickX >= btnX && clickX <= btnX + btnW) {
        if (clickY >= continueBtnY && clickY <= continueBtnY + btnH) {
          if (royalHeads > 0 && headFadingIndex < 0) {
            headFadingIndex = royalHeads - 1;
            headFadeTimer = 35;
          } else if (royalHeads === 0) {
            noHeadContinuePopupTimer = 240;
          }
          return true;
        }

        if (clickY >= restartBtnY && clickY <= restartBtnY + btnH) {
          const proLvl = inPrologue() ? currentLevel : null;   // dying in the prologue restarts that prologue level
          const caveLvl = caveLevel;                            // ...and in the caves, that cave level
          const inNave = !!nave;                                // ...and in level 5's cathedral, the nave
          const inPool = !!pool;                                // ...and at the breeding pool, the fight
          const inDrow = !!drow;                                // ...and in Sherazzendar, the city
          const inCol = !!colossus;                             // ...and against the colossus, the fight
          const inReu = !!reunion;                              // ...and over the castle heights
          const forInfo = forest ? forRestartInfo() : null;     // ...and in the forest, that part of it (forest.js)
          const retPh = ret ? ret.phase : null;                 // ...and back at the castle, that part of it (return.js)
          if (restartIsCheckpoint()) resetToCheckpoint();       // keeps the noble heads, the mirror and the heart containers (ui.js)
          else resetGame();
          if (retPh) retRestart(retPh);
          else if (forInfo) forRestart(forInfo);
          else if (proLvl !== null) startPrologueLevel(proLvl);
          else if (caveLvl) startCaveLevel(caveLvl);
          else if (inCol) startColossus(false, true);           // from the last checkpoint (colossus.js)
          else if (inReu) startReunion(false);
          else if (inNave) startNaveLevel(false, false, true);   // from the last checkpoint (nave.js)
          else if (inPool) startPool(false, true);              // from the last checkpoint (pool.js)
          else if (inDrow) startDrowCity(false);
          else state = 'PLAYING';
          return true;
        }

        if (clickY >= loadBtnY && clickY <= loadBtnY + btnH) {
          openLoadGameModal();
          return true;
        }
      }
      return false;
    }

    // the game-over RESTART resumes this scene or battle (its checkpoint) rather than the whole game: the same
    // cases as the restart branch above, so its button reads RESTART CHECKPOINT (screens.js)
    function restartIsCheckpoint() {
      return inPrologue() || caveLevel > 0 || !!colossus || !!reunion || !!nave || !!pool || !!drow || !!forest || !!ret;
    }

    function handleActionPress(clientX, clientY) {
      if (khaleesiSplash) return;   // ignore taps while the Khaleesi splash is up
      sound.init();

      if (awShow && state !== 'PAUSED') { awShowTap(); return; }   // the medal ceremony (awards.js)
      if (state === 'BOSS_INTRO') { skipBossIntro(); return; }
      if (state === 'CAPTURE') { captureTap(); return; }   // no control during the capture; taps only move through the story images

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const clickX = (clientX !== undefined) ? (clientX - rect.left) * scaleX : undefined;
      const clickY = (clientY !== undefined) ? (clientY - rect.top) * scaleY : undefined;

      if (state === 'CATHEDRAL') { cathedralTap(clickX, clickY); return; }
      if (state === 'BOSS_FALL') { bossFallTap(clickX, clickY); return; }   // the boss ending, Brown Jenkins (boss-fall.js)
      if (state === 'SURFACE') { surfaceTap(); return; }   // cathedral cutscene: advance, REST / FIGHT ON
      if (state === 'DROW') { drowTap(clickX, clickY); return; }   // the parley with the drow queen (drow.js)
      if (state === 'POOL') { poolTap(); return; }                 // the breeding pool cutscenes (pool.js)
      if (state === 'REUNION') { reunionTap(); return; }           // the reunion and the throne room (reunion.js)
      if (state === 'RETURN') { returnTap(clickX, clickY); return; }              // the return to the castle (return.js)
      if (state === 'COLOSSUS') { colossusTap(); return; }          // the colossus falls (colossus.js)
      if (state === 'FOREST') { forestTap(clickX, clickY); return; }              // the forest's scenes (forest.js)
      if (state === 'DUNGEON') { dungeonTap(); return; }           // Sarai's cell (dungeon.js)
      if (state === 'PLAYING' && dungeon) { dunPress(clickX, clickY); return; }   // the dungeon: hold to move
      if (state === 'PLAYING' && drow && drow.phase === 'reveal') { drowRevealTap(); return; }

      if (state === 'LEVEL_DIALOGUE') {
        if (clientX !== undefined && clientY !== undefined) {
          if (!checkLevelDialogueClick(clientX, clientY)) storyGrab(clientY);   // a drag moves the story scroll (story.js)
        }
        return;
      }

      if (state === 'CUTSCENE') {
        if (clientX !== undefined && clientY !== undefined) {
          checkCutsceneReturnClick(clientX, clientY);
        }
        return;
      }

      if (state === 'PAUSED') {
        if (clickX !== undefined && clickY !== undefined) {
          checkPauseScreenClick(clickX, clickY);
        }
        return;
      }

      if (state === 'SPLASH') {
        if (!textTypingComplete) {
          typedCharIndex = totalCharCount;
          textTypingComplete = true;
        } else {
          state = 'START';
        }
        return;
      }

      if (state === 'CAPTURED_MSG') {
        if (!textTypingComplete) {
          typedCharIndex = totalCharCount;
          textTypingComplete = true;
        } else {
          levelDialogueType = 'INTRO';
          state = 'LEVEL_DIALOGUE';
        }
        return;
      }

      const btnW = 200;
      const btnX = (width - btnW) / 2;

      if (state === 'START') {
        const startBtnY = height / 2 - 10;
        const loadBtnY = startBtnY + 58;

        if (clickX !== undefined && clickY !== undefined && clickX >= btnX && clickX <= btnX + btnW) {
          if (clickY >= loadBtnY && clickY <= loadBtnY + 44) {
            openLoadGameModal();
            return;
          }
          if (clickY >= startBtnY && clickY <= startBtnY + 44) {
            resetGame();
            startPrologueLevel(PRO_MEADOW);
            return;
          }
        }
        resetGame();
        startPrologueLevel(PRO_MEADOW);
        return;
      }

      if (state === 'GAMEOVER') {
        if (clickX !== undefined && clickY !== undefined) {
          checkGameOverClick(clickX, clickY);
        }
        return;
      }

      if (state === 'PLAYING' && festBusy()) { festTap(); return; }   // resting on the festival roof
      if (naveIntroBusy()) { naveIntroTap(); return; }   // Clement in the nave (nave.js)

      if (state === 'PLAYING' || state === 'BOSS'){
        dragon.velocity = dragon.jump;
        dragon.wingState = 1.0;
        sound.flap();
        if (!isFlapLockActive) {
          shootFire();
        }
        isHoldingAction = true;
        holdTimer = 0;
      }
    }

    function handleActionRelease() {
      storyDrop();
      if (dungeon) dunRelease();                       // the dungeon: let go to hide
      isHoldingAction = false;
      holdTimer = 0;
    }

    container.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.changedTouches[0];
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
      }
      handleActionPress(touch.clientX, touch.clientY);
    }, { passive: false });

    container.addEventListener('touchend', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        activeTouches.delete(e.changedTouches[i].identifier);
      }
      if (activeTouches.size === 0) {
        handleActionRelease();
      }
    });

    container.addEventListener('touchcancel', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        activeTouches.delete(e.changedTouches[i].identifier);
      }
      if (activeTouches.size === 0) {
        handleActionRelease();
      }
    });

    container.addEventListener('mousedown', (e) => {
      if (e.target.closest && e.target.closest('button, input')) return;   // a button (or the icon inside one) is not a tap on the game
      handleActionPress(e.clientX, e.clientY);
    });

    container.addEventListener('mouseup', (e) => {
      handleActionRelease();
    });

window.addEventListener('keydown', (e) => {
  if (awShow) { if (!e.repeat && ['Space', 'Enter', 'ArrowUp', 'KeyF'].includes(e.code)) awShowTap(); e.preventDefault(); return; }   // the medal ceremony (awards.js)
  if (e.altKey && e.code === 'KeyM' && !e.repeat) { e.preventDefault(); awDebugShow(); return; }   // debug: the medal ceremony
  if (e.shiftKey && /^Digit[0-9]$/.test(e.code) && !e.repeat) { forDebugKey(e.code); return; }   // debug: the forest (forest.js)
  if (e.shiftKey && ['KeyF', 'KeyP', 'KeyJ', 'KeyK'].includes(e.code) && !e.repeat) { retDebugKey(e.code); return; }   // debug: the return to the castle (return.js)
  if (e.shiftKey && ['KeyC', 'KeyV', 'KeyZ', 'KeyI', 'KeyU'].includes(e.code) && !e.repeat) { ascDebugKey(e.code); return; }   // debug: the climb through the clouds (ascent.js)
  if (e.shiftKey && ['KeyO', 'KeyR'].includes(e.code) && !e.repeat) { angDebugKey(e.code); return; }
  if (e.altKey && ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'].includes(e.code) && !e.repeat) { e.preventDefault(); epiDebugKey(e.code); return; }   // debug: the epilogue (epilogue.js)
  if (e.altKey && ['Digit7', 'Digit8', 'Digit9'].includes(e.code) && !e.repeat) { e.preventDefault(); gwDebugKey(e.code); return; }   // debug: the world of stained glass (stained.js)
  if (state === 'RETURN' && !e.repeat && wizKey(e.code)) return;   // K / L: KILL THEM / LET THEM LIVE (wizard.js)
  if (state === 'RETURN' && !e.repeat && epiKey(e.code)) return;   // R / L: KEEP TRYING / LET IT GO (epilogue.js)   // debug: the last fight (angel.js)
  if (e.shiftKey && ['KeyQ', 'KeyS', 'KeyL', 'KeyY'].includes(e.code) && !e.repeat) { wizDebugKey(e.code); return; }   // debug: Phaeton (wizard.js)
  if (e.altKey && ['KeyG', 'KeyH'].includes(e.code) && !e.repeat) { e.preventDefault(); ccDebugKey(e.code === 'KeyH'); return; }   // debug: Clement's chase, Phaeton's choice (clem-chase.js)
  if (e.shiftKey && ['KeyB', 'KeyH', 'KeyM', 'KeyX'].includes(e.code) && !e.repeat) { treeDebugKey(e.code); return; }   // debug: the Mother Tree (tree.js)
  if (e.shiftKey && (e.code === 'KeyA' || e.code === 'KeyE') && !e.repeat) { startFaerie(e.code === 'KeyE' ? 'choice' : undefined); return; }   // debug: the faerie theater (Shift+A), the choice at the gate (Shift+E)
  if (state === 'FOREST' && !e.repeat && forestKey(e.code)) return;   // R / L = the first / second button: the owlbear, the faerie gate (forest.js)
  if (e.code === 'Digit1' || e.code === 'Numpad1') {
    debugWarpToLevel(1);
  }
  if (e.code === 'Digit2' || e.code === 'Numpad2') {
    debugWarpToLevel(2);
  }
  if (e.code === 'Digit3' || e.code === 'Numpad3') {
    debugWarpToLevel(3);
  }
  if (e.code === 'Digit4' || e.code === 'Numpad4') {
    debugWarpToLevel(4);
  }
  if (e.code === 'Digit5' || e.code === 'Numpad5') {
    debugWarpToLevel(5);
  }
  if ((e.code === 'Digit6' || e.code === 'Numpad6') && !e.repeat) debugStartFestival();                               // debug: spring festival
  if ((e.code === 'Digit7' || e.code === 'Numpad7') && !e.repeat) { resetGame(); startPrologueLevel(PRO_MEADOW); }   // debug: prologue meadow
  if ((e.code === 'Digit8' || e.code === 'Numpad8') && !e.repeat) { resetGame(); startPrologueLevel(PRO_VILLAGE); }  // debug: prologue village
  if ((e.code === 'Digit9' || e.code === 'Numpad9') && !e.repeat) debugStartCapture();                                // debug: ballista capture
  if (e.code === 'KeyL' && !e.repeat && state !== 'DROW') debugStartWedding();   // debug: Gren and Gemma's wedding at sunset (L is also LEAD ON at the drow queen's choice)
  if (e.code === 'KeyB') triggerBossBattle();
  if (e.code === 'KeyE' && !e.repeat && state !== 'BOSS_FALL') {   // debug: the boss ending
    if (state !== 'BOSS') triggerBossBattle();
    bossState.x = bossState.baseX = width - bossGeom().bw;
    ['top', 'mid', 'bot'].forEach(k => { bossState.burn[k].charred = true; bossState.burn[k].charProgress = 1; });
    bossState.topHp = bossState.midHp = bossState.botHp = 0;
    startBossFall();
  }
  if (e.code === 'KeyK' && !e.repeat) { debugWarpToLevel(2); levelTimerSeconds = CATH_AT - 4; }   // debug: level 2 just before the cathedral
  if (state === 'CATHEDRAL' && !e.repeat && cathedralKey(e.code)) return;   // R = rest, F = fight on
  if (state === 'BOSS_FALL' && !e.repeat && bossFallKey(e.code)) return;    // A = accept, R = reject
  if (state === 'DROW' && !e.repeat && drowKey(e.code)) return;             // L = lead on, X = not my concern
  if (e.code === 'KeyO' && !e.repeat) startDrowCity(true);                 // debug: Sherazzendar, from the end of cave 2
  if (e.code === 'KeyW' && !e.repeat) { if (e.shiftKey) { poolCheckpoint = { duel: true, hp: SD_HP }; startPool(false, true); } else startPool(true); }   // debug: the breeding pool, from the spawn rising (Shift+W: the possessed queen's duel)
  if (e.code === 'KeyZ' && !e.repeat) { startPool(false); pool.spawn.hp = 0; }   // debug: the breeding pool's ending
  if (e.code === 'KeyD' && !e.repeat && e.shiftKey) { currentLevel = 4; startRescue(true); return; }    // debug: the vigil in Clement's cathedral, from outside
  if (e.code === 'KeyT' && !e.repeat && e.shiftKey) { currentLevel = 4; startRescue(false); return; }   // debug: the vigil, straight to the stealth
  if (e.code === 'KeyD' && !e.repeat) { currentLevel = 3; startDungeon(true); }   // debug: the dungeon escape, from the cell
  if (e.code === 'KeyT' && !e.repeat) { currentLevel = 3; startDungeon(false); }  // debug: the dungeon escape, straight to the stealth
  if (e.code === 'KeyX' && !e.repeat && !dungeon && state !== 'DROW') { currentLevel = 5; startBanquet(true); }   // debug: the banquet hall before level 5 (X is also NOT MY CONCERN at the drow queen's choice)
  if (e.code === 'KeyQ' && !e.repeat) { startDrowCity(false); drow.time = DROW_LAND_AT - 3; }   // debug: just before the queen's terrace
  if (e.code === 'KeyR' && !e.repeat && castleWeatherOn()) { castleSky = castleSkyNew(true); Object.assign(castleSky.weather, { next: 200, end: 20, rainT: 1, fogT: 0.7 }); }   // debug: a storm with fog now in a castle level
  if (e.code === 'KeyN' && !e.repeat) { debugWarpToLevel(5); levelTimerSeconds = CATH5_AT - 4; seluMirror = e.shiftKey; }   // debug: level 5 just before the spire (Shift+N: carrying Seluna's mirror)
  if (e.code === 'KeyG' && !e.repeat) { seluMirror = e.shiftKey; startNaveLevel(false, true); }           // debug: the angels' nave (Shift+G: with Seluna's mirror)
  if (e.code === 'KeyV' && !e.repeat) { resetGame(); startReunion(true); reunion.time = REU_LAND_AT - 4; }   // debug: the castle heights after level 5, just before the landing tower
  if (e.code === 'KeyS' && !e.repeat) reuDebugThrone();                   // debug: the throne room, Phaeton and Threnody
  if ((e.code === 'Digit0' || e.code === 'Numpad0') && !e.repeat) startColossus(true);   // debug: Threnody the colossus
  if (e.code === 'KeyU' && !e.repeat) startCaveLevel(1);                   // debug: cave 1
  if (e.code === 'KeyY' && !e.repeat) startCaveLevel(2);                   // debug: cave 2
  if (e.code === 'KeyH' && !e.repeat) startSurfaceScene();                 // debug: the climb to the surface
  if (e.code === 'KeyJ' && !e.repeat) {                                     // debug: the cavern floor and Brown Jenkins
    if (state !== 'BOSS') triggerBossBattle();
    bossState.x = bossState.baseX = width - bossGeom().bw;
    ['top', 'mid', 'bot'].forEach(k => { bossState.burn[k].charred = true; bossState.burn[k].charProgress = 1; });
    startBossFall();
    startBfFloor(bossFall);
  }
  if (e.code === 'KeyI' && !e.repeat) { currentLevel = 3; updateLevelBadgeUI(); startBossIntro(); }   // debug: boss intro cinematic

  if (e.code === 'KeyC' && !e.repeat) {
    if (state === 'PLAYING' || state === 'BOSS') {
      startLevelCelebration(currentLevel, 'LEVEL1_CLEAR');
      showKhaleesiBanner('CELEBRATION ANIMATION TRIGGERED!', 180);
    }
  }

  // Allow Flap / Boost in both PLAYING and BOSS modes
  if (e.code === 'Space' && !e.repeat) {
    e.preventDefault();
    handleActionPress();
  }

  // Allow Manual Firing in both PLAYING and BOSS modes when Flap-Lock is active
  if (e.code === 'KeyF' && !e.repeat) {
    e.preventDefault();
    sound.init();
    if (fwCanLaunch()) { fwPress(); return; }   // FIREWORK: launched when F is let go (fireworks.js)
    if (festCanSing()) { festSing(); return; }
    if (dungeonPlaying()) { dunAssassinate(); return; }
    if (naveIntroBusy()) return;
    if ((state === 'PLAYING' || state === 'BOSS') && isFlapLockActive) {
      shootFire();
    }
  }

  // Allow Mode Toggle in PLAYING and BOSS modes
  if (e.code === 'KeyM' && !e.repeat) {
    e.preventDefault();
    if (dungeonPlaying()) { dunJump(); return; }
    toggleModeSwitch();
  }

  // Allow Pause in PLAYING and BOSS modes
  if (e.code === 'KeyP' && !e.repeat) {
    e.preventDefault();
    togglePauseGame();
  }
});

    function isolateBtnTouch(btn, callback) {
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, { passive: false });
      
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        e.stopPropagation();
        callback(e);
      }, { passive: false });

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        callback(e);
      });
    }

    isolateBtnTouch(document.getElementById('familyBtn'), () => { rcFamilyToggle(); });   // the vigil: STAY / COME (rescue.js)

    isolateBtnTouch(toggleFireModeBtn, () => {
      if (dungeonPlaying()) { dunJump(); return; }     // in the dungeon the MODE button is JUMP
      toggleModeSwitch();
    });

    // holding FIREWORK charges a bigger shell: note when the press began (fireworks.js)
    manualFireBtn.addEventListener('touchstart', () => { if (fwCanLaunch()) fwPress(); }, { passive: true });
    manualFireBtn.addEventListener('mousedown', () => { if (fwCanLaunch()) fwPress(); });
    window.addEventListener('keyup', (e) => { if (e.code === 'KeyF' && fireworks.holdStart) { if (fwCanLaunch()) fwRelease(); else fireworks.holdStart = 0; } });

    isolateBtnTouch(manualFireBtn, () => {
      sound.init();
      if (fwCanLaunch()) { fwRelease(); return; }          // the wedding and level celebrations: a firework, bigger the longer it was held (fireworks.js)
      if (festCanSing()) { festSing(); return; }   // on the festival roof the button sings
      if (dungeonPlaying()) { dunAssassinate(); return; }   // in the dungeon it is ASSASSINATE
      if (state === 'PLAYING' || state === 'BOSS') {
        shootFire();
      }
    });

    isolateBtnTouch(pauseBtn, () => {
      togglePauseGame();
    });

    isolateBtnTouch(closeSaveModalBtn, () => {
      pauseModal.style.display = 'none';
      // back to the pause menu, not straight into the game
    });

    const awardsModal = document.getElementById('awardsModal');
    isolateBtnTouch(document.getElementById('closeAwardsBtn'), () => { awardsModal.style.display = 'none'; });   // back to the screen it was opened from
    ['touchstart', 'touchend', 'mousedown'].forEach(ev => awardsModal.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
    isolateBtnTouch(closeCreditsBtn, () => {
      creditsModal.style.display = 'none';      // back to the pause menu
    });
    creditsModal.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    creditsModal.addEventListener('touchend', (e) => e.stopPropagation(), { passive: true });
    creditsModal.addEventListener('mousedown', (e) => e.stopPropagation());

    isolateBtnTouch(closeShareModalBtn, () => {
      shareModal.style.display = 'none';
    });

    isolateBtnTouch(copyCodeBtn, () => {
      const textToCopy = saveCodeDisplay.innerText.trim();
      if (!textToCopy || textToCopy === '-------') return;

      const setCopySuccessVisual = () => {
        const origText = copyCodeBtn.innerText;
        copyCodeBtn.innerText = 'COPIED!';
        copyCodeBtn.style.background = '#2ecc71';
        setTimeout(() => {
          copyCodeBtn.innerText = origText;
          copyCodeBtn.style.background = '';
        }, 1500);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(textToCopy).then(setCopySuccessVisual).catch(() => {
          fallbackCopyText(textToCopy, setCopySuccessVisual);
        });
      } else {
        fallbackCopyText(textToCopy, setCopySuccessVisual);
      }
    });

    function fallbackCopyText(text, successCallback) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        if (successCallback) successCallback();
      } catch (err) {
        alert("Copy failed. Please manually select and copy: " + text);
      }
      document.body.removeChild(textArea);
    }

    isolateBtnTouch(downloadShareBtn, () => {
      if (!shareCanvas) return;

      shareCanvas.toBlob((blob) => {
        if (!blob) return;

        const blobUrl = URL.createObjectURL(blob);

        if (navigator.canShare && navigator.share) {
          const file = new File([blob], 'conqueror.png', { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            navigator.share({
              files: [file],
              title: 'Flappy Dragon Conqueror',
              text: `I scored ${score} pts in Flappy Dragon Conqueror!`
            }).catch(() => {});
          }
        }

        const downloadAnchor = document.createElement('a');
        downloadAnchor.href = blobUrl;
        downloadAnchor.download = 'conqueror.png';
        downloadAnchor.target = '_blank';
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        document.body.removeChild(downloadAnchor);

        setTimeout(() => {
          window.open(blobUrl, '_blank');
        }, 100);

        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
        }, 10000);
      }, 'image/png');
    });


    isolateBtnTouch(confirmLoadBtn, () => {
      const code = loadCodeInput.value.trim();
      if (code && loadSaveCode(code)) {
        loadModal.style.display = 'none';
        pauseModal.style.display = 'none';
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
      } else {
        alert("Invalid save code!");
      }
    });

    isolateBtnTouch(cancelLoadBtn, () => {
      loadModal.style.display = 'none';
    });

    pauseModal.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: false });
    pauseModal.addEventListener('touchend', (e) => e.stopPropagation(), { passive: false });
    pauseModal.addEventListener('mousedown', (e) => e.stopPropagation());

    shareModal.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: false });
    shareModal.addEventListener('touchend', (e) => e.stopPropagation(), { passive: false });
    shareModal.addEventListener('mousedown', (e) => e.stopPropagation());

    loadModal.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: false });
    loadModal.addEventListener('touchend', (e) => e.stopPropagation(), { passive: false });
    loadModal.addEventListener('mousedown', (e) => e.stopPropagation());

