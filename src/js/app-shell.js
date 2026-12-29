// app-shell.js — The game's side of the Android app (android/). In a browser window.AndroidApp is missing and nothing here runs.
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

    // Android's back button (MainActivity.kt asks): 'stay' = the game dealt with it, 'leave' = go to the home screen,
    // 'ask' = a menu or a scene that cannot be paused, so the app wants a second press before it leaves.
    function appBack() {
      if (Megid.on) return 'leave';
      for (const id of ['loadModal', 'pauseModal', 'shareModal', 'creditsModal', 'awardsModal']) {
        const m = document.getElementById(id);
        if (m.style.display !== 'none') {
          if (document.activeElement) document.activeElement.blur();   // the keyboard goes with it
          m.style.display = 'none';
          return 'stay';
        }
      }
      if (state === 'PLAYING' || state === 'BOSS') { togglePauseGame(); return 'stay'; }
      return state === 'PAUSED' ? 'leave' : 'ask';
    }

    // The screen stays lit while something is being played or told, and may go dark on the menus.
    if (window.AndroidApp) {
      downloadShareBtn.textContent = 'SHARE PICTURE';   // it opens the share sheet here, not a download
      let lit = null;
      setInterval(() => {
        const want = !document.hidden && (Megid.on || !['PAUSED', 'GAMEOVER', 'START', 'SPLASH'].includes(state));
        if (want !== lit) AndroidApp.keepAwake(lit = want);
      }, 1000);
    }
