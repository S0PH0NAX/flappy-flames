// audio.js — SoundEngine (Web Audio synth + <audio> element playback)
// Classic script: shares global scope with the other src/js files. Load order matters (see index.html).

    const BONK_MIN_GAP = 0.22;   // seconds between peasant bonks
    class SoundEngine {
      constructor() {
        this.ctx = null;
        this.muted = false;
        this.isBoostPlaying = false;
        this.hidden = false;   // true while the app is in the background
      }
      init() {
        if (!this.ctx) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended' && !this.hidden) {
          this.ctx.resume();
        }
      }

      playSoundEffect(audioElem, volume = 0.8) {
        if (this.muted || this.hidden) return;
        if (audioElem && audioElem.src) {
          try {
            audioElem.currentTime = 0;
            audioElem.volume = volume;
            audioElem.play().catch(() => {});
          } catch(e) {}
        }
      }

      stopRoyalSounds() {
        if (sfxQueenEntrance) {
          sfxQueenEntrance.pause();
          sfxQueenEntrance.currentTime = 0;
        }
        if (sfxKingEntrance) {
          sfxKingEntrance.pause();
          sfxKingEntrance.currentTime = 0;
        }
      }

      playFlapSound() {
        if (this.muted || this.hidden || this.isBoostPlaying) return;
        
        if (sfxBoost && sfxBoost.src) {
          this.isBoostPlaying = true;
          sfxBoost.currentTime = 0;
          sfxBoost.volume = 0.4;
          
          const handleEnded = () => {
            this.isBoostPlaying = false;
            sfxBoost.removeEventListener('ended', handleEnded);
          };
          
          sfxBoost.addEventListener('ended', handleEnded);
          
          sfxBoost.play().catch(() => {
            this.isBoostPlaying = false;
          });
        }
      }

      whoosh() {
        this.playFlapSound();
      }

      flap() {
        this.playFlapSound();
      }

      // one second of white noise, made once and reused by the fire and bonk sounds
      noiseBuffer() {
        if (!this._noise) {
          const sr = this.ctx.sampleRate;
          this._noise = this.ctx.createBuffer(1, sr, sr);
          const d = this._noise.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        return this._noise;
      }

      // Dragon fire: a breathy "fwoosh" (noise swept from bright to dark), a low rumble under it,
      // and a few random crackles. Rapid shots get a lighter version so auto-fire doesn't pile up.
      fireRoar() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const rapid = this._lastFire != null && now - this._lastFire < 0.12;
        this._lastFire = now;
        const vol = rapid ? 0.55 : 1;
        const len = rapid ? 0.32 : 0.5;
        const out = c.createGain();
        out.gain.value = 0.38 * vol;   // kept below the music and other effects
        out.connect(c.destination);

        // the rush of flame
        const src = c.createBufferSource();
        src.buffer = this.noiseBuffer();
        src.playbackRate.value = 0.9 + Math.random() * 0.2;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 0.7;
        bp.frequency.setValueAtTime(2600, now);
        bp.frequency.exponentialRampToValueAtTime(420, now + len);
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 5200;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.5, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.22, now + len * 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, now + len);
        src.connect(bp).connect(lp).connect(g).connect(out);
        src.start(now, Math.random() * 0.4);
        src.stop(now + len + 0.05);

        // low body underneath
        const o = c.createOscillator();
        o.type = 'triangle';
        o.frequency.setValueAtTime(110, now);
        o.frequency.exponentialRampToValueAtTime(48, now + len);
        const og = c.createGain();
        og.gain.setValueAtTime(0.0001, now);
        og.gain.exponentialRampToValueAtTime(0.22, now + 0.04);
        og.gain.exponentialRampToValueAtTime(0.0001, now + len * 0.9);
        o.connect(og).connect(out);
        o.start(now);
        o.stop(now + len);

        // crackles
        if (!rapid) {
          for (let i = 0; i < 5; i++) {
            const t = now + 0.05 + Math.random() * (len - 0.1);
            const cs = c.createBufferSource();
            cs.buffer = this.noiseBuffer();
            const hp = c.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.value = 2500 + Math.random() * 2500;
            const cg = c.createGain();
            cg.gain.setValueAtTime(0.0001, t);
            cg.gain.exponentialRampToValueAtTime(0.12 + Math.random() * 0.1, t + 0.003);
            cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
            cs.connect(hp).connect(cg).connect(out);
            cs.start(t, Math.random() * 0.8);
            cs.stop(t + 0.03);
          }
        }
      }

      // Cartoon "bonk" for peasants knocked flying: a quick falling boing with a woody knock and a click.
      // Pitch varies a little each time. At most one plays every BONK_MIN_GAP seconds.
      bonk() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        // one bonk per wing beat: a crowd hit at once (or fast flapping) plays a single bonk, not a trill
        if (this._lastBonk != null && now - this._lastBonk < BONK_MIN_GAP) return;
        this._lastBonk = now;
        const pitch = 0.85 + Math.random() * 0.35;
        const out = c.createGain();
        out.gain.value = 0.6;
        out.connect(c.destination);

        const o = c.createOscillator();             // the boing
        o.type = 'sine';
        o.frequency.setValueAtTime(620 * pitch, now);
        o.frequency.exponentialRampToValueAtTime(150 * pitch, now + 0.13);
        const og = c.createGain();
        og.gain.setValueAtTime(0.0001, now);
        og.gain.exponentialRampToValueAtTime(0.42, now + 0.004);
        og.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        o.connect(og).connect(out);
        o.start(now); o.stop(now + 0.22);

        const w = c.createOscillator();             // woody knock
        w.type = 'triangle';
        w.frequency.setValueAtTime(980 * pitch, now);
        w.frequency.exponentialRampToValueAtTime(420 * pitch, now + 0.05);
        const wg = c.createGain();
        wg.gain.setValueAtTime(0.0001, now);
        wg.gain.exponentialRampToValueAtTime(0.18, now + 0.002);
        wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
        w.connect(wg).connect(out);
        w.start(now); w.stop(now + 0.08);

        const n = c.createBufferSource();           // impact click
        n.buffer = this.noiseBuffer();
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2200;
        bp.Q.value = 1.2;
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.exponentialRampToValueAtTime(0.3, now + 0.002);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
        n.connect(bp).connect(ng).connect(out);
        n.start(now, Math.random() * 0.8); n.stop(now + 0.04);
      }

      // ---- cathedral encounter (cathedral.js) ----
      // a short ringing tone; used for glass tinkles and the priest's shimmering magic
      _ping(t, freq, vol, dur, type, out) {
        const c = this.ctx;
        const o = c.createOscillator();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(out);
        o.start(t); o.stop(t + dur + 0.02);
      }

      // the great stained-glass window shattering: a bright crash and a shower of tinkles
      glassShatter() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.value = 0.5;
        out.connect(c.destination);
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const hp = c.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2400;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.7, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        n.connect(hp).connect(g).connect(out);
        n.start(now); n.stop(now + 0.5);
        for (let i = 0; i < 18; i++) {
          this._ping(now + 0.02 + Math.random() * 0.7, 2200 + Math.random() * 4200, 0.05 + Math.random() * 0.08, 0.12 + Math.random() * 0.25, 'sine', out);
        }
      }

      // Cyndraxx's giant breath of flame: a long, deep roar
      bigBreath() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime, len = 1.8;
        const out = c.createGain();
        out.gain.value = 0.5;
        out.connect(c.destination);
        const src = c.createBufferSource();
        src.buffer = this.noiseBuffer();
        src.loop = true;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 0.6;
        bp.frequency.setValueAtTime(900, now);
        bp.frequency.linearRampToValueAtTime(2200, now + 0.25);
        bp.frequency.exponentialRampToValueAtTime(380, now + len);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.6, now + 0.08);
        g.gain.setValueAtTime(0.5, now + len * 0.6);
        g.gain.exponentialRampToValueAtTime(0.0001, now + len);
        src.connect(bp).connect(g).connect(out);
        src.start(now); src.stop(now + len + 0.05);
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(70, now);
        o.frequency.exponentialRampToValueAtTime(40, now + len);
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 260;
        const og = c.createGain();
        og.gain.setValueAtTime(0.0001, now);
        og.gain.exponentialRampToValueAtTime(0.35, now + 0.1);
        og.gain.exponentialRampToValueAtTime(0.0001, now + len);
        o.connect(lp).connect(og).connect(out);
        o.start(now); o.stop(now + len);
      }

      // the priest's strange power: a glassy, rising shimmer of bell tones
      magicShimmer(dur = 1.6, vol = 0.35) {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.value = vol;
        out.connect(c.destination);
        const notes = [1046.5, 1174.7, 1396.9, 1568, 1760, 2093, 2349.3, 2793.8];
        const count = Math.round(dur * 14);
        for (let i = 0; i < count; i++) {
          const t = now + (i / count) * dur;
          const f = notes[Math.floor(Math.random() * notes.length)] * (Math.random() < 0.3 ? 0.5 : 1);
          this._ping(t, f, 0.07, 0.5 + Math.random() * 0.5, 'sine', out);
          this._ping(t, f * 1.003, 0.03, 0.6, 'triangle', out);
        }
      }

      // the teleportation spell: a rushing sweep upward into a bright ring
      teleportWhoosh() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime, len = 1.6;
        const out = c.createGain();
        out.gain.value = 0.45;
        out.connect(c.destination);
        const src = c.createBufferSource();
        src.buffer = this.noiseBuffer();
        src.loop = true;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 2.5;
        bp.frequency.setValueAtTime(250, now);
        bp.frequency.exponentialRampToValueAtTime(6000, now + len);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.6, now + len * 0.8);
        g.gain.exponentialRampToValueAtTime(0.0001, now + len + 0.3);
        src.connect(bp).connect(g).connect(out);
        src.start(now); src.stop(now + len + 0.35);
        const o = c.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(180, now);
        o.frequency.exponentialRampToValueAtTime(1800, now + len);
        const og = c.createGain();
        og.gain.setValueAtTime(0.0001, now);
        og.gain.exponentialRampToValueAtTime(0.18, now + len * 0.7);
        og.gain.exponentialRampToValueAtTime(0.0001, now + len + 0.2);
        o.connect(og).connect(out);
        o.start(now); o.stop(now + len + 0.25);
        this._ping(now + len, 2093, 0.15, 1.2, 'sine', out);
        this._ping(now + len, 3136, 0.08, 1.0, 'sine', out);
      }

      // ---- boss ending (boss-fall.js) ----
      // the chain paying out behind the arrow: a quick run of metallic clinks
      chainRattle(dur = 0.6) {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.value = 0.4;
        out.connect(c.destination);
        const n = Math.round(dur * 22);
        for (let i = 0; i < n; i++) {
          const t = now + (i / n) * dur + Math.random() * 0.02;
          this._ping(t, 2600 + Math.random() * 1800, 0.06, 0.06, 'square', out);
          this._ping(t, 5200 + Math.random() * 2000, 0.03, 0.04, 'sine', out);
        }
      }

      // the arrow striking Cyndraxx's heart: a hard thud and a deep, ringing heartbeat
      // ---- the angels' nave (nave.js) ----
      // a filtered noise burst, the building block for the stone and sword sounds below
      _noiseHit(t, type, f0, f1, q, vol, dur, out) {
        const c = this.ctx;
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const f = c.createBiquadFilter();
        f.type = type; f.Q.value = q;
        f.frequency.setValueAtTime(f0, t);
        f.frequency.exponentialRampToValueAtTime(f1, t + dur);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur * 0.2));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        n.connect(f).connect(g).connect(out);
        n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.05);
      }

      // a statue waking: stone grinding against stone, a low groan under it
      stoneGrind() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.value = 0.5;
        out.connect(c.destination);
        for (let i = 0; i < 5; i++) this._noiseHit(now + i * 0.13 + Math.random() * 0.05, 'bandpass', 420 + Math.random() * 200, 180, 2.5, 0.5, 0.22, out);
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(70, now);
        o.frequency.linearRampToValueAtTime(52, now + 0.8);
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 260;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.18, now + 0.15);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        o.connect(lp).connect(g).connect(out);
        o.start(now); o.stop(now + 0.9);
      }

      // a sword raised: a thin metallic ring
      swordRing() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.value = 0.22;
        out.connect(c.destination);
        this._ping(now, 2350, 0.5, 0.7, 'sine', out);
        this._ping(now, 3520, 0.25, 0.5, 'sine', out);
        this._ping(now + 0.01, 5010, 0.12, 0.35, 'triangle', out);
      }

      // the swing: a fast swoosh of air
      swordSwing() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.value = 0.55;
        out.connect(c.destination);
        this._noiseHit(now, 'bandpass', 900, 3400, 1.6, 0.6, 0.2, out);
      }

      // an angel shattering: a sharp crack, a heavy thud, and rubble rattling down
      angelShatter() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.value = 0.6;
        out.connect(c.destination);
        this._noiseHit(now, 'highpass', 1800, 900, 0.7, 0.8, 0.12, out);
        this._noiseHit(now, 'lowpass', 500, 90, 0.8, 0.9, 0.5, out);
        for (let i = 0; i < 9; i++) this._noiseHit(now + 0.08 + i * 0.06 + Math.random() * 0.05, 'bandpass', 1200 + Math.random() * 1500, 600, 3, 0.3, 0.08, out);
        this._ping(now, 1900, 0.15, 0.6, 'sine', out);   // the light leaving it
      }

      // an angel about to rush: an eerie choir-like wail rising in pitch
      angelCry() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.setValueAtTime(0.0001, now);
        out.gain.exponentialRampToValueAtTime(0.12, now + 0.15);
        out.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
        out.connect(c.destination);
        const lfo = c.createOscillator();
        lfo.frequency.value = 6.5;
        const lg = c.createGain();
        lg.gain.value = 9;
        lfo.connect(lg);
        [523, 659, 784].forEach((f, i) => {
          const o = c.createOscillator();
          o.type = i === 1 ? 'triangle' : 'sine';
          o.frequency.setValueAtTime(f * 0.94, now);
          o.frequency.exponentialRampToValueAtTime(f * 1.12, now + 0.7);
          o.detune.value = (i - 1) * 7;
          lg.connect(o.frequency);
          o.connect(out);
          o.start(now); o.stop(now + 0.8);
        });
        lfo.start(now); lfo.stop(now + 0.8);
      }

      // the spawn in the breeding pool wailing: a low, sobbing moan that sags downward, with a wet gurgle under it
      spawnWail(vol) {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const v = vol || 1, now = c.currentTime, dur = 1.1 + v * 0.5;
        const out = c.createGain();
        out.gain.setValueAtTime(0.0001, now);
        out.gain.exponentialRampToValueAtTime(0.14 * v, now + 0.12);
        out.gain.setValueAtTime(0.14 * v, now + dur * 0.55);
        out.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 1300; lp.Q.value = 3;
        lp.connect(out).connect(c.destination);
        const lfo = c.createOscillator();
        lfo.frequency.value = 4.2;                 // the sob
        const lg = c.createGain();
        lg.gain.value = 14;
        lfo.connect(lg);
        [196, 233, 147].forEach((f, i) => {
          const o = c.createOscillator();
          o.type = i === 2 ? 'sawtooth' : 'triangle';
          o.frequency.setValueAtTime(f * 1.15, now);
          o.frequency.exponentialRampToValueAtTime(f * 0.7, now + dur);
          o.detune.value = (i - 1) * 12;
          lg.connect(o.frequency);
          const og = c.createGain(); og.gain.value = i === 2 ? 0.35 : 0.6;
          o.connect(og).connect(lp);
          o.start(now); o.stop(now + dur + 0.05);
        });
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 320; bp.Q.value = 2;
        const ng = c.createGain(); ng.gain.value = 0.25;
        n.connect(bp).connect(ng).connect(lp);
        n.start(now); n.stop(now + dur);
        lfo.start(now); lfo.stop(now + dur + 0.05);
      }

      // Queen Seluna's lightning: a sharp crackle and a falling electric chirp
      arcaneBolt(vol) {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const v = vol || 1, now = c.currentTime;
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const hp = c.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 2200;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.22 * v, now + 0.005);
        for (let k = 1; k < 6; k++) g.gain.setValueAtTime(0.22 * v * (k % 2 ? 0.35 : 1), now + k * 0.03);   // crackling
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
        n.connect(hp).connect(g).connect(c.destination);
        n.start(now); n.stop(now + 0.34);
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(2400, now);
        o.frequency.exponentialRampToValueAtTime(180, now + 0.25);
        const og = c.createGain();
        og.gain.setValueAtTime(0.0001, now);
        og.gain.exponentialRampToValueAtTime(0.07 * v, now + 0.01);
        og.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        o.connect(og).connect(c.destination);
        o.start(now); o.stop(now + 0.3);
      }

      // Clement screaming as the tentacles tear out of his head: a raw, cracking voice and a wet tearing noise
      clementScream(vol) {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const v = vol || 1;
        const now = c.currentTime, dur = 1.6 * (0.6 + v * 0.4);
        const out = c.createGain();
        out.gain.setValueAtTime(0.0001, now);
        out.gain.exponentialRampToValueAtTime(0.16 * v, now + 0.08);
        out.gain.setValueAtTime(0.16 * v, now + dur * 0.6);
        out.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        out.connect(c.destination);
        const lfo = c.createOscillator();
        lfo.frequency.setValueAtTime(7, now);
        lfo.frequency.linearRampToValueAtTime(13, now + dur);
        const lg = c.createGain();
        lg.gain.value = 22;
        lfo.connect(lg);
        // two formants make the sawtooth sound like a throat
        [[850, 6], [1250, 8], [2600, 10]].forEach(([f, q], i) => {
          const bp = c.createBiquadFilter();
          bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
          const g = c.createGain(); g.gain.value = i === 2 ? 0.5 : 1;
          bp.connect(g); g.connect(out);
          [0, 9].forEach(det => {
            const o = c.createOscillator();
            o.type = 'sawtooth';
            const base = 330 * (1 + (Math.random() - 0.5) * 0.08);
            o.frequency.setValueAtTime(base * 0.8, now);
            o.frequency.exponentialRampToValueAtTime(base * 1.9, now + 0.25);
            o.frequency.exponentialRampToValueAtTime(base * 1.55, now + dur * 0.7);
            o.frequency.exponentialRampToValueAtTime(base * 0.9, now + dur);
            o.detune.value = det;
            lg.connect(o.frequency);
            o.connect(bp);
            o.start(now); o.stop(now + dur + 0.05);
          });
        });
        lfo.start(now); lfo.stop(now + dur + 0.05);
        // the tearing: filtered noise
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const nf = c.createBiquadFilter();
        nf.type = 'bandpass'; nf.frequency.setValueAtTime(1800, now); nf.frequency.exponentialRampToValueAtTime(500, now + 0.5); nf.Q.value = 1.2;
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.22 * v, now); ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        n.connect(nf); nf.connect(ng); ng.connect(c.destination);
        n.start(now); n.stop(now + 0.6);
      }

      // a cave spider's hiss as it leaps (also a web tearing)
      spiderHiss() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const hp = c.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 2600;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass'; bp.Q.value = 3;
        bp.frequency.setValueAtTime(5200, now);
        bp.frequency.exponentialRampToValueAtTime(3200, now + 0.35);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.32, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        n.connect(hp).connect(bp).connect(g).connect(c.destination);
        n.start(now); n.stop(now + 0.45);
      }

      // a blight creature spits a thorn: a short dry whip and a tick
      thornShot() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass'; bp.Q.value = 4;
        bp.frequency.setValueAtTime(1800, now);
        bp.frequency.exponentialRampToValueAtTime(5200, now + 0.12);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.22, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        n.connect(bp).connect(g).connect(c.destination);
        n.start(now); n.stop(now + 0.2);
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(900, now); o.frequency.exponentialRampToValueAtTime(300, now + 0.05);
        og.gain.setValueAtTime(0.06, now); og.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        o.connect(og).connect(c.destination); o.start(now); o.stop(now + 0.08);
      }

      // a blighted vine bitten through: a fibrous snap
      vineSnap() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass'; bp.Q.value = 1.5; bp.frequency.value = 1400;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.45, now + 0.005);
        g.gain.exponentialRampToValueAtTime(0.05, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        n.connect(bp).connect(g).connect(c.destination);
        n.start(now); n.stop(now + 0.3);
        const o = c.createOscillator(), og = c.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(220, now); o.frequency.exponentialRampToValueAtTime(70, now + 0.15);
        og.gain.setValueAtTime(0.25, now); og.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        o.connect(og).connect(c.destination); o.start(now); o.stop(now + 0.2);
      }

      // the owlbear's roar: a growl under a screeching hoot
      owlbearRoar(vol) {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const v = vol === undefined ? 0.5 : vol, now = c.currentTime;
        const o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(70, now); o.frequency.linearRampToValueAtTime(110, now + 0.3); o.frequency.exponentialRampToValueAtTime(55, now + 1.1);
        const lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = 23; lg.gain.value = 18; lfo.connect(lg).connect(o.frequency);
        lp.type = 'lowpass'; lp.frequency.value = 700;
        g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.5 * v, now + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
        o.connect(lp).connect(g).connect(c.destination);
        o.start(now); o.stop(now + 1.25); lfo.start(now); lfo.stop(now + 1.25);
        const h = c.createOscillator(), hg = c.createGain();
        h.type = 'triangle';
        h.frequency.setValueAtTime(600, now + 0.05); h.frequency.linearRampToValueAtTime(900, now + 0.25); h.frequency.exponentialRampToValueAtTime(450, now + 0.8);
        hg.gain.setValueAtTime(0.0001, now); hg.gain.exponentialRampToValueAtTime(0.16 * v, now + 0.1); hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        h.connect(hg).connect(c.destination); h.start(now); h.stop(now + 0.9);
      }

      // a spider burning up: a wet crackle and a squeal
      spiderSquish() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 1.4;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.45, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        n.connect(bp).connect(g).connect(c.destination);
        n.start(now); n.stop(now + 0.25);
        const o = c.createOscillator();
        o.type = 'square';
        o.frequency.setValueAtTime(1900, now);
        o.frequency.exponentialRampToValueAtTime(700, now + 0.18);
        const og = c.createGain();
        og.gain.setValueAtTime(0.0001, now);
        og.gain.exponentialRampToValueAtTime(0.06, now + 0.01);
        og.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
        o.connect(og).connect(c.destination);
        o.start(now); o.stop(now + 0.22);
      }

      // one slow, muffled heartbeat (lub-dub); `vol` 0..1 so the last ones can fade
      heartbeat(vol = 1) {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.value = 0.9 * vol;
        out.connect(c.destination);
        [0, 0.28].forEach((d, i) => {
          const o = c.createOscillator();
          o.type = 'sine';
          o.frequency.setValueAtTime(i ? 52 : 62, now + d);
          o.frequency.exponentialRampToValueAtTime(30, now + d + 0.25);
          const g = c.createGain();
          g.gain.setValueAtTime(0.0001, now + d);
          g.gain.exponentialRampToValueAtTime(i ? 0.55 : 0.9, now + d + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.38);
          const lp = c.createBiquadFilter();
          lp.type = 'lowpass'; lp.frequency.value = 160;
          o.connect(lp).connect(g).connect(out);
          o.start(now + d); o.stop(now + d + 0.42);
        });
      }

      // a dying breath: a long, wet, rattling exhale that sinks away
      deathRattle() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime, dur = 2.6;
        const out = c.createGain();
        out.gain.value = 0.55;
        out.connect(c.destination);
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        n.loop = true;
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass'; bp.Q.value = 2.2;
        bp.frequency.setValueAtTime(700, now);
        bp.frequency.exponentialRampToValueAtTime(180, now + dur);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.7, now + 0.25);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        // the rattle: the breath stutters through the throat
        const am = c.createGain();
        am.gain.value = 0.5;
        const lfo = c.createOscillator();
        lfo.type = 'square';
        lfo.frequency.setValueAtTime(19, now);
        lfo.frequency.linearRampToValueAtTime(9, now + dur);
        const lfoG = c.createGain();
        lfoG.gain.value = 0.5;
        lfo.connect(lfoG).connect(am.gain);
        n.connect(bp).connect(am).connect(g).connect(out);
        // a low groan under it
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(78, now);
        o.frequency.exponentialRampToValueAtTime(41, now + dur);
        const og = c.createGain();
        og.gain.setValueAtTime(0.0001, now);
        og.gain.exponentialRampToValueAtTime(0.12, now + 0.3);
        og.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.9);
        const olp = c.createBiquadFilter();
        olp.type = 'lowpass'; olp.frequency.value = 300;
        o.connect(olp).connect(og).connect(out);
        n.start(now); n.stop(now + dur + 0.1);
        lfo.start(now); lfo.stop(now + dur + 0.1);
        o.start(now); o.stop(now + dur);
      }

      pierceHit() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime;
        const out = c.createGain();
        out.gain.value = 0.6;
        out.connect(c.destination);
        const n = c.createBufferSource();
        n.buffer = this.noiseBuffer();
        const bp = c.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1;
        const ng = c.createGain();
        ng.gain.setValueAtTime(0.0001, now);
        ng.gain.exponentialRampToValueAtTime(0.8, now + 0.005);
        ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
        n.connect(bp).connect(ng).connect(out);
        n.start(now); n.stop(now + 0.15);
        [0, 0.32].forEach((d, i) => {          // lub... dub
          const o = c.createOscillator();
          o.type = 'sine';
          o.frequency.setValueAtTime(i ? 70 : 85, now + 0.05 + d);
          o.frequency.exponentialRampToValueAtTime(38, now + 0.35 + d);
          const g = c.createGain();
          g.gain.setValueAtTime(0.0001, now + 0.05 + d);
          g.gain.exponentialRampToValueAtTime(i ? 0.5 : 0.8, now + 0.07 + d);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.5 + d);
          o.connect(g).connect(out);
          o.start(now + 0.05 + d); o.stop(now + 0.55 + d);
        });
      }

      // the tower giving way: a long, deep crash
      collapseBoom() {
        if (this.muted || this.hidden) return;
        this.init();
        const c = this.ctx;
        if (!c) return;
        const now = c.currentTime, len = 2.4;
        const out = c.createGain();
        out.gain.value = 0.7;
        out.connect(c.destination);
        const src = c.createBufferSource();
        src.buffer = this.noiseBuffer();
        src.loop = true;
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(900, now);
        lp.frequency.exponentialRampToValueAtTime(120, now + len);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.9, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + len);
        src.connect(lp).connect(g).connect(out);
        src.start(now); src.stop(now + len + 0.05);
        const o = c.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(60, now);
        o.frequency.exponentialRampToValueAtTime(28, now + len);
        const og = c.createGain();
        og.gain.setValueAtTime(0.0001, now);
        og.gain.exponentialRampToValueAtTime(0.7, now + 0.05);
        og.gain.exponentialRampToValueAtTime(0.0001, now + len);
        o.connect(og).connect(out);
        o.start(now); o.stop(now + len);
      }

      towerDestroy() {
        this.playSoundEffect(sfxRockBreak, 0.15);
      }

      boulderLaunch() {
        this.playSoundEffect(sfxBoulder, 0.8);
      }

      arrowLaunch() {
        this.playSoundEffect(sfxArrow, 0.8);
      }

      fireworks() {
        this.playSoundEffect(sfxFireworks, 0.8);
      }

score() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    // High two-note chime (D5 -> A5)
    osc.frequency.setValueAtTime(587.33, this.ctx.currentTime);
    osc.frequency.setValueAtTime(880.00, this.ctx.currentTime + 0.08);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
}

heartPickup() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    // Ascending arpeggio chime (C5 -> E5 -> G5)
    osc.frequency.setValueAtTime(523.25, this.ctx.currentTime);
    osc.frequency.setValueAtTime(659.25, this.ctx.currentTime + 0.06);
    osc.frequency.setValueAtTime(783.99, this.ctx.currentTime + 0.12);
    
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.28);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.28);
}

powerup() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    // Rising pitch sweep
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(950, this.ctx.currentTime + 0.22);
    
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.22);
}

hit() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    // Low pitch impact drop
    osc.frequency.setValueAtTime(180, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(35, this.ctx.currentTime + 0.16);
    
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.16);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.16);
}

knightHit() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    // High metallic crunch
    osc.frequency.setValueAtTime(320, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.12);
    
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
}
      queenEntrance() {
        this.playSoundEffect(sfxQueenEntrance, 0.85);
      }
      kingEntrance() {
        this.playSoundEffect(sfxKingEntrance, 0.85);
      }

      // Low rumbling noise for the siege tower's wheels. level 0..1; 0 fades it out.
      setRumble(level) {
        if (!this.ctx) return;
        if (this.muted) level = 0;
        if (!this.rumbleGain) {
          if (level <= 0) return;
          const sr = this.ctx.sampleRate;
          const buf = this.ctx.createBuffer(1, sr * 2, sr);
          const d = buf.getChannelData(0);
          let last = 0;
          for (let i = 0; i < d.length; i++) {            // brown noise: deep and rolling
            last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
            d[i] = last * 3.5;
          }
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          src.loop = true;
          const lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = 160;
          const throb = this.ctx.createGain();          // wheels thudding over the ground
          throb.gain.value = 0.7;
          const lfo = this.ctx.createOscillator();
          lfo.frequency.value = 6;
          const lfoAmt = this.ctx.createGain();
          lfoAmt.gain.value = 0.3;
          lfo.connect(lfoAmt).connect(throb.gain);
          this.rumbleGain = this.ctx.createGain();
          this.rumbleGain.gain.value = 0;
          src.connect(lp).connect(throb).connect(this.rumbleGain).connect(this.ctx.destination);
          src.start();
          lfo.start();
          this.rumbleLevel = 0;
        }
        if (Math.abs(level - this.rumbleLevel) < 0.01) return;
        this.rumbleLevel = level;
        this.rumbleGain.gain.setTargetAtTime(level * 0.9, this.ctx.currentTime, 0.15);
      }

      // Rain in the forest (forest.js forRainLevel()): a looping hiss of filtered noise, 0..1
      setRain(level) {
        if (!this.ctx) return;
        if (this.muted || this.hidden) level = 0;
        if (!this.rainGain) {
          if (level <= 0) return;
          const sr = this.ctx.sampleRate, buf = this.ctx.createBuffer(1, sr * 2, sr), d = buf.getChannelData(0);
          let b0 = 0, b1 = 0;
          for (let i = 0; i < d.length; i++) {          // pink-ish noise, with now and then a louder drop
            const w = Math.random() * 2 - 1;
            b0 = 0.97 * b0 + w * 0.15; b1 = 0.6 * b1 + w * 0.4;
            d[i] = (b0 + b1) * 0.5 + (Math.random() < 0.0008 ? (Math.random() - 0.5) * 1.5 : 0);
          }
          const src = this.ctx.createBufferSource();
          src.buffer = buf; src.loop = true;
          const hp = this.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
          const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
          this.rainGain = this.ctx.createGain(); this.rainGain.gain.value = 0;
          src.connect(hp).connect(lp).connect(this.rainGain).connect(this.ctx.destination);
          src.start();
          this.rainLevel = 0;
        }
        if (Math.abs(level - this.rainLevel) < 0.01) return;
        this.rainLevel = level;
        this.rainGain.gain.setTargetAtTime(level * 0.22, this.ctx.currentTime, 0.4);
      }

      // Picks the one track for the current scene, pauses the others and plays it. 'keep' leaves whatever is
      // playing alone: the level celebrations and level start screens carry on the music of the level before.
      musicWanted(gameState) {
        if (this.muted || this.hidden || gameState === 'PAUSED') return null;   // the pause menu is silent
        // the beheading screen and the game-over screen have no music of their own: the scene's music runs on
        if (gameState === 'GAMEOVER' || gameState === 'CUTSCENE') return 'resume';
        // nor do the level-clear celebration and the level-complete screens: the level's music runs on until the next one starts
        if (gameState === 'LEVEL_CELEBRATE' || gameState === 'LEVEL_DIALOGUE') return 'resume';
        if (mystMusicOn()) return mystMusicAudio;   // the scenes of sorcery, the vigil and the climb
        // Queen Seluna's theme: her city, her parley, her ride to the lake, Ilythra's funeral, and the angels' nave (drow.js)
        if (seluMusicOn()) return seluMusicAudio;
        if (moonMusicOn()) return moonMusicAudio;   // the caves and the breeding pool
        const rm = retMusic();             // the return to the castle (return.js)
        if (rm) return rm;
        const fm = forestMusic();          // the forest after the colossus (forest.js)
        if (fm) return fm;
        // the beheading music: the capture's fall, story images and "captured" message, and levels 2 and 5
        const dm = drowMusic() || reunionMusic() || bqMusic();
        const sadMusic = dm === 'sad' || colMusicOn() || (!dm && (captureSadMusic() || (gameState === 'PLAYING' && (currentLevel === 2 || currentLevel === 5))));
        // Dragon Queen Sarai's theme: the opening, the meadow and the village, the reunion on the castle heights, the victory
        if (!sadMusic && saraiMusicOn()) return saraiMusicAudio;
        if (sadMusic) return cutsceneMusicAudio;
        if (dm === 'ui') return uiMusicAudio;
        if (gameState === 'BOSS_INTRO') return bossIntroMusicOn() ? cutsceneMusicAudio : null;   // silence, then the boss music when the tower smashes through
        if (gameState === 'BOSS_FALL' && bossFallSilent()) return null;   // his death on the cavern floor: no music, only his heart
        if (gameState === 'START' || gameState === 'CAPTURE' || (inPrologue() && (gameState === 'PLAYING' || gameState === 'GAMEOVER'))) return uiMusicAudio;
        if (gameState === 'PLAYING') return levelMusicAudio();
        if (gameState === 'SPLASH') return uiMusicAudio;
        if (gameState === 'CUTSCENE' || gameState === 'BOSS' || gameState === 'BOSS_FALL') return cutsceneMusicAudio;
        return 'keep';
      }

      updateMusicState(gameState) {
        let want = this.musicWanted(gameState);
        // 'resume': carry on the last track; if it was stopped (the app went to the background), start it again
        if (want === 'resume') {
          if (MUSIC_TRACKS.some(a => !a.paused)) return;
          want = this.lastTrack || null;
          if (!want) return;
        }
        if (want === 'keep') return;
        if (want) this.lastTrack = want;
        MUSIC_TRACKS.forEach(a => { if (a !== want && !a.paused) a.pause(); });
        if (want && want.paused) want.play().catch(() => {});
      }
    }

    // every music track (index.html); the level music rotates by level: levelMusicAudio()
    const MUSIC_TRACKS = [bgMusicAudio, bgMusic2Audio, uiMusicAudio, cutsceneMusicAudio, seluMusicAudio, saraiMusicAudio, moonMusicAudio, mystMusicAudio];
    // Mystical Theme: the scenes of sorcery. Clement in the level 2 cathedral, the vigil in his church and his change in
    // the nave; Brown Jenkins and Nyarlathotep; the throne room with Phaeton; the climb through the clouds.
    function mystMusicOn() {
      const past = (S, act) => !!(S && S.steps) && S.steps.slice(0, S.i + 1).some(s => s.act === act);   // the scene has reached this step
      if (dungeon && dungeon.rc && (state === 'PLAYING' || state === 'DUNGEON')) return true;      // the vigil (rescue.js)
      if (naveIntroBusy()) return true;                                                           // Clement's change (nave.js)
      if (state === 'CATHEDRAL') return past(cathScene, 'priest');                                // Clement appears (cathedral.js)
      if (state === 'BOSS_FALL') return !!bossFall && bossFall.phase === 'floor' && past(bossFall.floor, 'dimIn');   // Brown Jenkins (boss-fall.js)
      if (state === 'POOL') return !!pool && !pool.palace && (past(pool, 'jenkins') || (!pool.duel && past(pool, 'infect')));   // the slime taking Seluna; Brown Jenkins and Nyarlathotep's purge (pool.js)
      if (state === 'REUNION') return !!(reunion && reunion.scene && reunion.scene.throne);       // Phaeton's spell on Threnody (reunion.js)
      if (!ret || (state !== 'PLAYING' && state !== 'RETURN')) return false;
      const k = ret.scene && ret.scene.kind;
      if (ret.phase === 'ascent') return k !== 'top';                                             // the climb (ascent.js)
      if (ret.phase === 'angel') return k === 'fallen' || (k === 'end' && past(ret.scene, 'glyph'));   // Brown Jenkins' signs in his fire; the great glyph and Nyarlathotep (angel.js)
      if (ret.phase === 'wizard') return k === 'end' && !!ret.wiz.clem;                           // Clement comes for the king and Phaeton (wizard.js)
      return k === 'court';                                                                       // Phaeton sees the threads (return.js)
    }
    // When the music changes: for a new level, a new place, or a scene that suddenly changes the tone (the net, the throne
    // room, his death). It runs on through a scene set where the play was, and through the level-complete screens.
    // Cyberpunk Moonlight Sonata, the underground music: the slavers' dungeon, the two caves, and the breeding pool from the spawn's rising through
    // the possessed queen and Brown Jenkins to Ilythra's funeral. Phaeton's fight and chase play it too: retMusic() in return.js.
    function moonMusicOn() { return dungeonMusicOn() || (state === 'PLAYING' && caveLevel > 0) || (!!pool && !pool.palace && (state === 'PLAYING' || state === 'POOL')); }
    // Mystical Theme, for quiet scenes of sorcery
    function mystMusicOn() {
      if (state === 'CATHEDRAL') return true;                                                      // the level 2 cathedral (cathedral.js)
      if (state === 'BOSS_FALL') return !!bossFall && bossFall.phase === 'floor' && bossFall.floor.steps.slice(0, bossFall.floor.i + 1).some(s => s.act === 'dimIn');   // after the silence of his death: Brown Jenkins (boss-fall.js)
      if (state === 'SURFACE') return true;                                                        // the climb to the surface, on into...
      if (dungeon && dungeon.rc && (state === 'PLAYING' || state === 'DUNGEON')) return true;       // ...the vigil (rescue.js)
      if (nave && state === 'PLAYING') return true;                                                // Clement's change and the angels' nave (nave.js)
      if (state === 'REUNION' && reunion && reunion.scene) {                                       // the throne room, and the ride away from the nave just before it (reunion.js)
        const S = reunion.scene, st = S.steps[S.i];
        return !!S.throne || (!S.sawThrone && !!st && st.pic === 'ride');
      }
      if (!ret || (state !== 'PLAYING' && state !== 'RETURN')) return false;
      const k = ret.scene && ret.scene.kind;
      if (ret.phase === 'ascent') return true;                                                     // the climb through the clouds, up to the Angel (ascent.js)
      if (ret.phase === 'angel') return k === 'end';                                                // she breaks: the great glyph and Nyarlathotep (angel.js)
      return k === 'court';                                                                        // Phaeton sees the threads (return.js)
    }
    function levelMusicAudio() { return currentLevel === 3 ? bgMusic2Audio : bgMusicAudio; }   // level 3: Epic Symphonic Dubstep
    const sound = new SoundEngine();

    // Go quiet when the player switches to another app or tab (like a native phone app), and pause the game.
    function onAppHidden() {
      if (sound.hidden) return;
      sound.hidden = true;
      document.querySelectorAll('audio').forEach(a => { if (!a.paused) a.pause(); });
      if (sound.ctx && sound.ctx.state === 'running') sound.ctx.suspend().catch(() => {});
      if (state === 'PLAYING' || state === 'BOSS') togglePauseGame();
    }
    function onAppShown() {
      if (!sound.hidden) return;
      sound.hidden = false;
      if (sound.ctx && sound.ctx.state === 'suspended') sound.ctx.resume().catch(() => {});
      sound.updateMusicState(state);   // music picks back up for the current screen
    }
    document.addEventListener('visibilitychange', () => { document.hidden ? onAppHidden() : onAppShown(); });
    window.addEventListener('pagehide', onAppHidden);
    window.addEventListener('pageshow', () => { if (!document.hidden) onAppShown(); });

// Music not needed on the opening screen (<audio data-later>, preload="none") starts downloading a few
// seconds after the player's first tap or key, or 15 s after the page loads, so the first load stays small.
// Playing one before then simply loads it on the spot. Add data-later to any new track for later in the game.
(function () {
  let done = false;
  function fetchLater() {
    if (done) return;
    done = true;
    document.querySelectorAll('audio[data-later]').forEach(a => {
      if (a.readyState === 0 && a.paused) { a.preload = 'auto'; a.load(); }
    });
  }
  const soon = () => setTimeout(fetchLater, 4000);
  window.addEventListener('pointerdown', soon, { once: true });
  window.addEventListener('keydown', soon, { once: true });
  window.addEventListener('load', () => setTimeout(fetchLater, 15000));
})();
