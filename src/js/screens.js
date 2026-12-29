// screens.js — Level dialogue, beheading cutscene, game-over screens
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

    // the start menu's buttons (main.js draws them, input.js reads the taps); CONTINUE is only there with a saved run (autosave.js)
    function startMenuLayout() {
      const y = height / 2 - 10, more = autosaved ? 58 : 0;
      return { continueBtnY: autosaved ? y : null, startBtnY: y + more, loadBtnY: y + more + 58 };
    }

    const LEVEL_DIALOGUE_PY = 150;   // portrait top; keeps the title below the score and hearts (input.js uses it for the button)

    // Sarai's words on the level-start / level-1-clear dialogue (input.js sizes the button tap area from these)
    const RESCUE_SPEECH = {           // by how many families she led out of the vigil (rescue.js)
      all: ['The families are safe, my love.', 'But something wakes in Clement.', 'Wherever you are, Cyndraxx,', 'come back to me.'],
      some: ['Some of them are safe, my love.', 'I had to leave the others kneeling,', 'and something wakes in Clement.', 'Cyndraxx, come back to me.'],
      none: ['I left them kneeling there, my love.', 'I could not bring one family out,', 'and something wakes in Clement.', 'Cyndraxx, come back to me.']
    };
    const LEVEL_SPEECH = {
      INTRO: { px: 15, lineH: 22, lines: [
        'My brave Cyndraxx, burn their',
        'towers, slay the slavers, and bring',
        'me to victory. I love you!'] },
      LEVEL1_CLEAR: { px: 14, lineH: 21, lines: [
        'My beloved Cyndraxx, you will now',
        'encounter the nobles. DO NOT BURN',
        'THE NOBLES! Bring me their heads to',
        'mount on the city walls!'] },
      DUNGEON_CLEAR: { px: 14, lineH: 21, lines: [
        'I am free, my love! Find me on',
        'the battlements, and we will burn',
        'their towers together.'] },
      RESCUE_CLEAR: { px: 14, lineH: 21, get lines() { return RESCUE_SPEECH[vigilSaved >= 3 ? 'all' : vigilSaved ? 'some' : 'none']; } },
      BANQUET_CLEAR: { px: 14, lineH: 21, lines: [
        'Their feast is ended, Cyndraxx.',
        'I wait for you on the high parapet.',
        'Burn your way to me, beloved.'] }
    };
    function levelSpeechHeight(type) {
      const sp = LEVEL_SPEECH[type];
      return speechBoxHeight(sp.lines.length, sp.px, sp.lineH);
    }

    // the button on these screens (input.js reads it too)
    function levelDialogueButton() {
      if (storyScreen()) return storyLayout();
      return { btnW: 220, btnH: 46, btnX: (width - 220) / 2, btnY: LEVEL_DIALOGUE_PY + 140 + 20 + levelSpeechHeight(levelDialogueType) + 20 };
    }

    function renderLevelDialogue() {
      ctx.fillStyle = 'rgba(10, 10, 20, 0.92)';
      ctx.fillRect(0, 0, width, height);

      const L = storyScreen() ? storyLayout() : null;      // the story scroll (story.js), or Sarai's speech
      const pSize = L ? L.pSize : 140;
      const pX = (width - pSize) / 2;
      const pY = L ? L.pY : LEVEL_DIALOGUE_PY;
      const activeFrame = (Math.floor(Date.now() / 5000) % 2 === 0) ? khaleesiFrame1 : khaleesiFrame2;

      ctx.fillStyle = '#11161d';
      ctx.fillRect(pX, pY, pSize, pSize);
      if (activeFrame.complete && activeFrame.naturalWidth !== 0) {
        ctx.drawImage(activeFrame, pX, pY, pSize, pSize);
      }
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#f1c40f';
      ctx.strokeRect(pX, pY, pSize, pSize);

      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 22px "Proxima Nova", sans-serif';
      ctx.textAlign = 'center';

      let title = "LEVEL 1: THE SIEGE BEGINS!";
      let buttonText = "BEGIN CONQUEST";

      if (levelDialogueType === 'LEVEL1_CLEAR') {
        title = "LEVEL 1 CONQUERED!";
        buttonText = "START LEVEL 2";
      } else if (levelDialogueType === 'LEVEL2_CLEAR') {
        title = "LEVEL 2 CONQUERED!";
        buttonText = "CONTINUE";
      } else if (levelDialogueType === 'DUNGEON_CLEAR') {
        title = "SARAI ESCAPED THE DUNGEON!";
        buttonText = "START LEVEL 3";
      } else if (levelDialogueType === 'BOSS_CLEAR') {
        title = "SIEGE TOWER DESTROYED!";
        buttonText = "CONTINUE";
      } else if (levelDialogueType === 'RESCUE_CLEAR') {
        title = vigilSaved >= 3 ? "SARAI SAVED THE FAMILIES!" : vigilSaved ? "SARAI SAVED SOME OF THE FAMILIES" : "SARAI ESCAPED THE CATHEDRAL";
        buttonText = "START LEVEL 4";
      } else if (levelDialogueType === 'LEVEL4_CLEAR') {
        title = "LEVEL 4 CONQUERED!";
        buttonText = "CONTINUE";
      } else if (levelDialogueType === 'BANQUET_CLEAR') {
        title = "SARAI ESCAPED THE FEAST!";
        buttonText = "START LEVEL 5";
      } else if (levelDialogueType === 'CAVE_CLEAR') {
        title = "OUT OF THE DEPTHS!";
        buttonText = "CONTINUE";
      } else if (levelDialogueType === 'VICTORY') {
        title = faeEnding === 'fey' ? "LOST IN THE FEYWILD" : faeEnding === 'ascent' ? "AT THE TOP OF THE SKY!" : faeEnding === 'angel' ? "THE ANGEL IS DEFEATED! VICTORY!" : faeEnding === 'fell' ? "THE ANGEL IS DEFEATED, THE FLOOR FELL" : faeEnding === 'helpless' ? "CYNDRAXX HAS FALLEN" : "SLAVERS DEFEATED! VICTORY!";
        buttonText = "PLAY AGAIN";
      }

      fitFont(title, 22, width - 24);
      ctx.fillText(title, width / 2, pY - 20);

      if (L) {
        ctx.fillStyle = '#2ecc71';
        ctx.font = 'bold 15px "Proxima Nova", sans-serif';
        ctx.fillText('I LOVE YOU SO MUCH CYNDRAXX!', width / 2, pY + pSize + 22);
        drawStoryScroll(L);
      } else {
        const sp = LEVEL_SPEECH[levelDialogueType];
        drawSpeechBox(sp.lines, width / 2, pY + pSize + 20, sp.px, sp.lineH);
      }

      awDrawStrip();                                       // the awards (awards.js)
      const { btnW, btnH, btnX, btnY } = levelDialogueButton();

      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(btnX, btnY, btnW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, btnY, btnW, btnH);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px "Proxima Nova", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(buttonText, width / 2, btnY + 28);
    }

    const CUTSCENE_BUTTON_FRAME = 270;   // head shows at 200; button appears a moment later

    function renderCutscene() {
      cutsceneTimer++;
      
      ctx.fillStyle = 'rgba(10, 10, 20, 0.92)';
      ctx.fillRect(0, 0, width, height);

      const pSize = 54;
      const pX = 15;
      const pY = 65;
      const khaleesiImg = (Math.floor(Date.now() / 5000) % 2 === 0) ? khaleesiFrame1 : khaleesiFrame2;

      ctx.fillStyle = '#11161d';
      ctx.fillRect(pX, pY, pSize, pSize);
      if (khaleesiImg.complete && khaleesiImg.naturalWidth !== 0) {
        ctx.drawImage(khaleesiImg, pX, pY, pSize, pSize);
      }
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#f1c40f';
      ctx.strokeRect(pX, pY, pSize, pSize);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Proxima Nova", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Death to tyrants, gods and masters!', pX, pY + pSize + 18);

      const boxSize = 240;
      const bX = (width - boxSize) / 2;
      const bY = height / 2 - 80;

      // a random noble's portrait, which slowly closes in on the head
      const zt = Math.max(0, Math.min(1, (cutsceneTimer - 110) / 90));
      const zoom = zt * zt * (3 - 2 * zt);
      ctx.save();
      ctx.beginPath(); ctx.rect(bX, bY, boxSize, boxSize); ctx.clip();
      drawNoble(cutsceneNoble, bX, bY, boxSize, zoom);
      ctx.restore();

      ctx.lineWidth = 4;
      ctx.strokeStyle = '#e74c3c';
      ctx.strokeRect(bX, bY, boxSize, boxSize);

      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 20px "Proxima Nova", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("YOU'VE TAKEN A NOBLE!", width / 2, bY - 20);

      ctx.fillStyle = '#2ecc71';
      ctx.font = 'bold 16px "Proxima Nova", sans-serif';
      ctx.fillText('+5,000 POINTS!', width / 2, bY + boxSize + 25);

      const btnW = 200;
      const btnH = 44;
      const btnX = (width - btnW) / 2;
      const btnY = bY + boxSize + 45;

      // the button only appears once the whole animation has played
      if (cutsceneTimer < CUTSCENE_BUTTON_FRAME) return;
      ctx.globalAlpha = Math.min(1, (cutsceneTimer - CUTSCENE_BUTTON_FRAME) / 15);
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(btnX, btnY, btnW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, btnY, btnW, btnH);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "Proxima Nova", sans-serif';
      ctx.fillText('RETURN TO GAME', width / 2, btnY + 27);
      ctx.globalAlpha = 1;
    }

   function renderPauseScreen() {
      ctx.fillStyle = 'rgba(10, 10, 20, 0.88)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 34px "Proxima Nova", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAME PAUSED', width / 2, height / 2 - 210);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "Proxima Nova", sans-serif';
      ctx.fillText("NOBLE HEADS: " + royalHeads, width / 2, height / 2 - 175);

      // One row of 48px heads; once that row is full, half-size heads in two rows (the buttons start at height / 2 - 100).
      // If even two half-size rows are full, the last slot shows how many more there are.
      const headsY = height / 2 - 160;
      const rowW = width - 40;
      const perRow = (size, gap) => Math.max(1, Math.floor((rowW + gap) / (size + gap)));
      const small = royalHeads > perRow(48, 10);
      const headIconSize = small ? 24 : 48;
      const headGap = small ? 5 : 10;
      const cols = perRow(headIconSize, headGap);
      const rows = small ? 2 : 1;
      const slots = cols * rows;
      const extra = royalHeads > slots ? royalHeads - (slots - 1) : 0;
      const shown = extra ? slots - 1 : royalHeads;
      const rowCount = r => Math.min(cols, Math.max(0, (extra ? slots : shown) - r * cols));

      for (let h = 0; h < (extra ? slots : shown); h++) {
        const r = Math.floor(h / cols), c = h % cols;
        const n = rowCount(r);
        const hx = (width - (n * headIconSize + (n - 1) * headGap)) / 2 + c * (headIconSize + headGap);
        const hy = headsY + r * (headIconSize + headGap);

        ctx.save();
        if (h < shown) {
          drawNoble(royalHeadNobles[h] || 0, hx, hy, headIconSize);
        } else {
          ctx.fillStyle = '#2a0d0d'; ctx.fillRect(hx, hy, headIconSize, headIconSize);
          ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px "Proxima Nova", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('+' + extra, hx + headIconSize / 2, hy + headIconSize / 2 + 4);
        }
        ctx.lineWidth = small ? 1.5 : 2; ctx.strokeStyle = "#8a1a1a"; ctx.strokeRect(hx, hy, headIconSize, headIconSize);
        ctx.restore();
      }

      // Enlarged Canvas Buttons (layout shared with checkPauseScreenClick() in input.js)
      const { btnW, btnH, btnX, resumeBtnY, saveBtnY, loadBtnY, flipBtnY, shareBtnY, creditsBtnY, halfW, soundBtnX } = pauseBtnLayout();
      const tY = btnH / 2 + 6;

      // RESUME
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(btnX, resumeBtnY, btnW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, resumeBtnY, btnW, btnH);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px "Proxima Nova", sans-serif';
      ctx.fillText('RESUME GAME', width / 2, resumeBtnY + tY);

      // SAVE
      ctx.fillStyle = '#f39c12';
      ctx.fillRect(btnX, saveBtnY, btnW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, saveBtnY, btnW, btnH);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px "Proxima Nova", sans-serif';
      ctx.fillText('SAVE CODE', width / 2, saveBtnY + tY);

      // LOAD
      ctx.fillStyle = '#2980b9';
      ctx.fillRect(btnX, loadBtnY, btnW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, loadBtnY, btnW, btnH);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px "Proxima Nova", sans-serif';
      ctx.fillText('LOAD GAME', width / 2, loadBtnY + tY);

      // FLIP and SOUND, side by side
      ctx.fillStyle = '#8e44ad';
      ctx.fillRect(btnX, flipBtnY, halfW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, flipBtnY, halfW, btnH);
      ctx.fillStyle = '#ffffff';
      fitFont('CONTROL FLIP', 15, halfW - 10);
      ctx.fillText('CONTROL FLIP', btnX + halfW / 2, flipBtnY + tY - 1);
      ctx.fillStyle = sound.muted ? '#7f8c8d' : '#16a085';
      ctx.fillRect(soundBtnX, flipBtnY, halfW, btnH);
      ctx.strokeRect(soundBtnX, flipBtnY, halfW, btnH);
      ctx.fillStyle = '#ffffff';
      fitFont(sound.muted ? 'MUTED 🔇' : 'SOUND 🔊', 15, halfW - 10);
      ctx.fillText(sound.muted ? 'MUTED 🔇' : 'SOUND 🔊', soundBtnX + halfW / 2, flipBtnY + tY - 1);

      // SHARE
      ctx.fillStyle = '#e67e22';
      ctx.fillRect(btnX, shareBtnY, btnW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, shareBtnY, btnW, btnH);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px "Proxima Nova", sans-serif';
      ctx.fillText('SHARE POST 📸', width / 2, shareBtnY + tY);

      // CREDITS (the credits screen, #creditsModal in index.html)
      // and AWARDS (awards.js), side by side
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      [['MEDALS', btnX, '#b8860b'], ['CREDITS', soundBtnX, '#34495e']].forEach(([label, x, col]) => {
        ctx.fillStyle = col;
        ctx.fillRect(x, creditsBtnY, halfW, btnH);
        ctx.strokeRect(x, creditsBtnY, halfW, btnH);
        ctx.fillStyle = '#ffffff';
        fitFont(label, 15, halfW - 10);
        ctx.fillText(label, x + halfW / 2, creditsBtnY + tY - 1);
      });
    }

    
    // the pause menu's six buttons, below the noble heads (which end at height / 2 - 112)
    function pauseBtnLayout() {
      const short = height < 720;                          // short phones: tighter rows, so the last one clears the FIRE and MODE buttons
      const btnW = 240, btnH = short ? 44 : 50, btnGap = short ? 8 : 12;
      const btnX = (width - btnW) / 2;
      const resumeBtnY = height / 2 - 100;
      const y = i => resumeBtnY + i * (btnH + btnGap);
      const halfW = (btnW - btnGap) / 2, soundBtnX = btnX + halfW + btnGap;   // CONTROL FLIP and SOUND share a row
      return { btnW, btnH, btnX, resumeBtnY, saveBtnY: y(1), loadBtnY: y(2), flipBtnY: y(3), shareBtnY: y(4), creditsBtnY: y(5), halfW, soundBtnX };
    }

    function renderGameOverScreen() {
      ctx.fillStyle = 'rgba(10, 10, 20, 0.88)';
      ctx.fillRect(0, 0, width, height);

      if (noHeadContinuePopupTimer > 0) {
        noHeadContinuePopupTimer--;
        const portraitSize = 160;
        const pX = (width - portraitSize) / 2;
        const pY = height / 2 - 140;

        const activeFrame = (Math.floor(Date.now() / 5000) % 2 === 0) ? khaleesiFrame1 : khaleesiFrame2;

        ctx.fillStyle = '#11161d';
        ctx.fillRect(pX, pY, portraitSize, portraitSize);
        if (activeFrame.complete && activeFrame.naturalWidth !== 0) {
          ctx.drawImage(activeFrame, pX, pY, portraitSize, portraitSize);
        }
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#f1c40f';
        ctx.strokeRect(pX, pY, portraitSize, portraitSize);

        const bY = pY + portraitSize + 20;
        const bH = drawSpeechBox([
          'I\'m sorry beloved, you can\'t',
          'continue without the severed',
          'head of a noble.'
        ], width / 2, bY, 14, 21).h;

        ctx.fillStyle = '#e74c3c';
        ctx.font = 'bold 12px "Proxima Nova", sans-serif';
        ctx.fillText('(Tap anywhere to close)', width / 2, bY + bH + 25);
        return;
      }

      ctx.fillStyle = '#e74c3c';
      ctx.font = 'bold 34px "Proxima Nova", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', width / 2, height / 2 - 170);

      if (jenkinsRejected) {          // refused Brown Jenkins: one way on, straight to level 4
        ctx.fillStyle = '#d8d0c0';
        fitFont('Cyndraxx refused Nyarlathotep\'s price.', 16, width - 30);
        ctx.fillText('Cyndraxx refused Nyarlathotep\'s price.', width / 2, height / 2 - 120);
        const bw = 200, bx = (width - bw) / 2, by = height / 2 - 35;
        ctx.fillStyle = '#2ecc71';
        ctx.fillRect(bx, by, bw, 44);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(bx, by, bw, 44);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px "Proxima Nova", sans-serif';
        ctx.fillText('CONTINUE', width / 2, by + 28);
        return;
      }

      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 15px "Proxima Nova", sans-serif';
      ctx.fillText("NOBLE HEAD CONTINUES: " + royalHeads, width / 2, height / 2 - 135);

      const headIconSize = 56;
      const headGap = 12;
      const totalHeadsWidth = (royalHeads * headIconSize) + (Math.max(0, royalHeads - 1) * headGap);
      const startHeadX = (width - Math.min(totalHeadsWidth, width - 40)) / 2;
      const headsY = height / 2 - 110;

      for (let h = 0; h < royalHeads; h++) {
        const hx = startHeadX + (h * (headIconSize + headGap));
        if (hx + headIconSize > width - 10) break;

        ctx.save();
        if (h === headFadingIndex) {
          const glow = Math.sin(Date.now() / 40) * 0.5 + 0.5;
          ctx.globalAlpha = headFadeTimer / 35.0;
          ctx.shadowColor = '#f1c40f';
          ctx.shadowBlur = 20 * glow;
        }

        drawNoble(royalHeadNobles[h] || 0, hx, headsY, headIconSize);
        ctx.lineWidth = 2; ctx.strokeStyle = "#8a1a1a"; ctx.strokeRect(hx, headsY, headIconSize, headIconSize);
        ctx.restore();
      }

      const btnW = 200;
      const btnH = 44;
      const btnX = (width - btnW) / 2;

      const continueBtnY = height / 2 - 35;
      const restartBtnY = continueBtnY + 54;
      const loadBtnY = restartBtnY + 54;

      ctx.fillStyle = royalHeads > 0 ? '#2ecc71' : '#7f8c8d';
      ctx.fillRect(btnX, continueBtnY, btnW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, continueBtnY, btnW, btnH);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "Proxima Nova", sans-serif';
      ctx.fillText("CONTINUE (1 NOBLE HEAD)", width / 2, continueBtnY + 27);

      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(btnX, restartBtnY, btnW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, restartBtnY, btnW, btnH);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px "Proxima Nova", sans-serif';
      ctx.fillText(restartIsCheckpoint() ? 'RESTART CHECKPOINT' : 'RESTART GAME', width / 2, restartBtnY + 27);

      ctx.fillStyle = '#2980b9';
      ctx.fillRect(btnX, loadBtnY, btnW, btnH);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(btnX, loadBtnY, btnW, btnH);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px "Proxima Nova", sans-serif';
      ctx.fillText('LOAD GAME', width / 2, loadBtnY + 27);
    }

