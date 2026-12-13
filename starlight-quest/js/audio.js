/* Zoe's Starlight Quest — audio systems
 * SoundFX: gentle WebAudio oscillator chimes (never harsh, no buzzers).
 * Narrator: fixed recordings first, local speech for dynamic lines and fallback.
 * ES module, zero network requests on its own.
 */

import { NO_CLIP_IDS } from './quests.js?v=20261028r3';

export let LANG = 'EN';
export function setLang(l) {
  LANG = (l === 'ES') ? 'ES' : 'EN';
}

/* ------------------------------ SoundFX ------------------------------ */

let _ctx = null;

let bus;
function _master(ctx) {
  if (!bus) {
    bus = ctx.createGain();
    bus.gain.value = _muted ? 0 : 0.12;
    bus.connect(ctx.destination);
  }
  return bus;
}

/** Soft plink of a single note. freq in Hz, delay in seconds. */
function _plink(ctx, master, freq, delay = 0, dur = 0.45) {
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  // Gentle bell-ish envelope: quick soft attack, long warm decay.
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.9, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
  // Add a whisper of a harmonic shimmer on top.
  const osc2 = ctx.createOscillator();
  const g2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.value = freq * 2;
  g2.gain.setValueAtTime(0.0001, t0);
  g2.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02);
  g2.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.7);
  osc2.connect(g2);
  g2.connect(master);
  osc2.start(t0);
  osc2.stop(t0 + dur);
}

// C-major pentatonic neighborhood — always sweet, never dissonant.
const NOTES = {
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98
};

export const SoundFX = {
  /** Create/resume the AudioContext. Call on first user gesture (Start button). */
  ensure() {
    try {
      if (!_ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        _ctx = new AC();
      }
      if (_ctx.state === 'suspended') {
        _ctx.resume().catch(() => {});
      }
      return true;
    } catch (e) {
      return false;
    }
  },

  _ready() {
    return !_muted && typeof document !== 'undefined' && !document.hidden && this.ensure() && !!_ctx;
  },

  // A felt mallet for walking and buttons, with no high overtone.
  soft(freq, level, duration, delay = 0) {
    if (!this._ready()) return;
    const t = _ctx.currentTime + delay;
    const osc = _ctx.createOscillator(), gain = _ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(_master(_ctx));
    osc.start(t); osc.stop(t + duration);
  },

  // Each hello has a signature pair, even when the device has a single voice.
  hello(id) {
    const slot = cast[id]?.[0];
    if (!slot) return;
    const notes = [330, 392, 440, 523, 659];
    this.soft(notes[slot % 5], 0.19, 0.35);
    this.soft(notes[(slot + 1 + Math.floor(slot / 5)) % 5], 0.15, 0.44, 0.14);
  },

  star() {
    this.soft(523, 0.55, 0.46);
    this.soft(784, 0.42, 0.55, 0.10);
    this.soft(1047, 0.26, 0.72, 0.22);
  },

  retry() {
    this.soft(330, 0.28, 0.42);
    this.soft(392, 0.24, 0.5, 0.14);
  },

  /** One soft chime. */
  chime() {
    if (!this._ready()) return;
    _plink(_ctx, _master(_ctx), NOTES.E5);
  },

  /** Little rising major arpeggio for big wins. */
  fanfare() {
    if (!this._ready()) return;
    const m = _master(_ctx);
    [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6].forEach((f, i) =>
      _plink(_ctx, m, f, i * 0.11, 0.6)
    );
  },

  /** Short friendly blip for taps / button presses. */
  pop() {
    if (!this._ready()) return;
    _plink(_ctx, _master(_ctx), NOTES.G5, 0, 0.22);
  },

  /** Twinkly sparkle sweep for star rewards. */
  sparkle() {
    if (!this._ready()) return;
    const m = _master(_ctx);
    [NOTES.E5, NOTES.G5, NOTES.A5, NOTES.C6, NOTES.E6].forEach((f, i) =>
      _plink(_ctx, m, f, i * 0.06, 0.5)
    );
  }
};

/* ------------------------------ Narrator ----------------------------- */

let _muted = false;
let _currentAudio = null;   // in-flight MP3 element
let _speaking = false;      // true while an MP3 or TTS utterance is playing

function _stopTTS() {
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch (e) {}
}

function _stopMP3() {
  try {
    if (_currentAudio) {
      _currentAudio.oncanplaythrough = _currentAudio.onended = _currentAudio.onerror = null;
      _currentAudio.pause();
      _currentAudio = null;
    }
  } catch (e) {}
}

// Chosen voice per language prefix; cleared when the voice list changes.
const _voiceCache = {};
try {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      for (const k of Object.keys(_voiceCache)) delete _voiceCache[k];
    });
  }
} catch (e) {}

// Voice slot, pitch, pace, volume. Keep the same cast across greetings and lessons.
// Slots wrap on devices with few installed voices. Pitch and rhythm still differ.
const cast = {
  narrator:   [0, 0.96, 0.86, 0.86],
  belle:      [1, 1.09, 0.89, 0.86],
  elsa:       [2, 0.86, 0.80, 0.79],
  rapunzel:   [3, 1.28, 1.01, 0.78],
  cinderella: [4, 1.18, 0.81, 0.80],
  ariel:      [5, 1.32, 0.91, 0.76],
  moana:      [6, 0.98, 1.01, 0.88],
  jasmine:    [7, 1.04, 0.83, 0.82],
  anna:       [8, 1.16, 1.04, 0.82],
  tiana:      [9, 0.90, 0.96, 0.88],
  aurora:     [10, 1.24, 0.78, 0.76],
  zoe:        [11, 1.36, 0.98, 0.76],
};

function _pickVoice(slot) {
  try {
    const lang = LANG.toLowerCase();
    if (!_voiceCache[lang]) {
      const pool = window.speechSynthesis.getVoices().filter(v =>
        v.localService && v.lang.toLowerCase().split(/[-_]/)[0] === lang &&
        !/novelty|whisper|trinoids|zarvox|bad news|good news|bells|boing|hysterical|jester|organ|cellos|bubbles|deranged|superstar|wobble/i.test(v.name));
      const rank = v => (/premium|enhanced/i.test(v.name) ? 2 : 0) +
        (/samantha|karen|moira|tessa|serena|ava|allison|susan|paulina|monica|luciana|marisol|zira/i.test(v.name) ? 4 : 0);
      if (!pool.length) return null;
      pool.sort((a, b) => rank(b) - rank(a) || a.name.localeCompare(b.name));
      const names = new Set();
      _voiceCache[lang] = pool.filter(v => {
        const name = v.name.split(' (')[0];
        if (names.has(name)) return false;
        names.add(name);
        return true;
      });
    }
    const voices = _voiceCache[lang];
    return voices[slot % voices.length];
  } catch { return null; }
}

function _voiceParams(id) {
  const [slot, pitch, rate, volume] = cast[id] || cast.narrator;
  return { slot, pitch, rate, volume };
}

// Each new speak bumps _seq; an onDone callback only fires if nothing newer
// has started (so a cancelled line never triggers its follow-up).
let _seq = 0;
function _once(onDone) {
  const my = _seq;
  let fired = false;
  return () => {
    if (fired || my !== _seq || typeof onDone !== 'function') return;
    fired = true;
    onDone();
  };
}

function _speakTTS(text, params, onDone, waitForVoices = true) {
  const { slot, pitch, rate, volume } = params;
  if (_muted || !text) { if (onDone) onDone(); return; }
  try {
    const voice = _pickVoice(slot);
    // Never send a child's words to a remote speech provider.
    if (!voice) {
      // Safari can populate the list asynchronously on first open.
      if (waitForVoices && window.speechSynthesis?.addEventListener) {
        const seq = _seq;
        const retry = () => {
          clearTimeout(timer);
          window.speechSynthesis.removeEventListener('voiceschanged', retry);
          if (seq === _seq) _speakTTS(text, params, onDone, false);
        };
        const timer = setTimeout(retry, 900);
        window.speechSynthesis.addEventListener('voiceschanged', retry);
      } else if (onDone) onDone();
      return;
    }
    _stopTTS();
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = LANG === 'ES' ? 'es-US' : 'en-US';
    u.pitch = pitch;
    u.rate = rate;
    u.volume = volume;
    u.voice = voice;
    _speaking = true;
    const token = _seq;
    u.onend = u.onerror = () => {
      if (_seq !== token) return;
      _speaking = false;
      if (onDone) onDone();
    };
    window.speechSynthesis.speak(u);
  } catch (e) { _speaking = false; if (onDone) onDone(); }
}

/**
 * Speak one princess line. Uses the matching clip first. On load
 * error (missing file, 404, decode failure) falls back to speechSynthesis
 * with that princess's pitch/rate. Cancels anything in flight first.
 */
function _speakPrincess(princessId, kind, text, onDone) {
  _stopTTS();
  _stopMP3();
  _speaking = false;
  _seq++;
  const done = _once(onDone);
  if (_muted) return;
  const textStr = String(text || '');

  // Princesses without recorded clips: no MP3 lookup, speak right away.
  // Everyone else hears her recorded clip first (Dec 12, 2026 voice pass);
  // the speech voice is only the fallback if the clip cannot load.
  if (NO_CLIP_IDS.includes(princessId)) {
    _speakTTS(textStr, _voiceParams(princessId), done);
    return;
  }

  // NOTE: when deployed as starlight-quest/ inside Zoe's Princess Academy repo,
  // the voice MP3s live in the repo-root assets/audio/ folder (shared with the Academy).
  const url = '../assets/audio/' + LANG + '/princess_' + princessId + '_' + kind + '_01.mp3';
  _playRecordedLine(url, textStr, _voiceParams(princessId), { done });
}

// Both casts share the same sequence guard. A missing or blocked recording
// may fall back only while its line is still current.
function _playRecordedLine(url, textStr, vp, { done, startNow = false }) {
  let mp3Ok = false;

  try {
    if (typeof Audio === 'undefined') {
      _speakTTS(textStr, vp, done);
      return;
    }
    const a = new Audio();
    a.volume = 0.82;
    _currentAudio = a;
    let fellBack = false;
    // A newer line (or stop()) cancels this one: its late load or fallback timer must stay quiet.
    const mySeq = _seq;
    const live = () => mySeq === _seq && _currentAudio === a;

    const fallback = () => {
      if (fellBack) return;
      fellBack = true;
      if (!live()) return;
      _stopMP3();
      _speaking = false;
      _speakTTS(textStr, vp, done);
    };

    a.onerror = fallback;
    if (!startNow) a.onstalled = () => setTimeout(() => { if (!mp3Ok) fallback(); }, 2500);
    a.onended = () => { if (live() && !fellBack) { _speaking = false; _currentAudio = null; done?.(); } };
    if (startNow) {
      // Listen must call play inside the tap on iOS. Waiting for canplaythrough
      // loses that gesture, especially when a new clip is still loading.
      a.src = url;
      _speaking = true;
      // The first world frame can delay delivery of playback events.
      // Do not switch to speech if audio has already advanced.
      const timer = setTimeout(() => {
        if (live() && a.currentTime === 0) fallback();
      }, 8000);
      a.play().then(() => clearTimeout(timer), fallback);
      return;
    }
    a.oncanplaythrough = () => {
      if (!live()) { try { a.pause(); } catch (e) {} return; }
      mp3Ok = true;
      _speaking = true;
      a.play().catch(fallback);
    };
    // If canplaythrough never fires (file missing → error), the timeout
    // below is our last-resort net so the child never waits in silence.
    setTimeout(() => { if (!mp3Ok && !fellBack) fallback(); }, 3000);
    a.src = url;
    a.load();
  } catch (e) {
    _stopMP3();
    _speaking = false;
    _speakTTS(textStr, vp, done);
  }
}

// Exact spoken strings after translation. Never guess a clip for a dynamic line.
const NARRATOR_CLIPS = {
  EN: new Map([
    ["Zoe's Starlight Quest. A gentle 3D learning adventure for Princess Zoe. No timers, no penalties, and always gentle hints. Have fun!", 'narrator_title_01.mp3'],
    ["How to Move. Drag your finger anywhere on the ground to walk Princess Zoe. The round joystick works too!", 'narrator_tutorial_move_touch_01.mp3'],
    ["Talk to Friends. Walk up to any princess and tap her to say hello and start her quest!", 'narrator_tutorial_talk_touch_01.mp3'],
    ["Answer Questions. Pick an answer from the big cards. Wrong answers get gentle hints and second chances. No losing ever!", 'narrator_tutorial_answers_01.mp3'],
    ["Collect Stars. Earn stars with every quest! Finishing all ten lands brings the golden Starlight Crown back to the castle.", 'narrator_tutorial_stars_01.mp3'],
    ["Pause and Dress Up. Tap the pause button anytime to change your dress or check your stickers.", 'narrator_tutorial_pause_touch_01.mp3'],
    ["How to Move. Use WASD, arrow keys, or drag with your mouse on the screen to walk Princess Zoe around the kingdom.", 'narrator_tutorial_move_keys_01.mp3'],
    ["Talk to Friends. Walk up to any princess and press E, Space, or click her to say hello and start her quest!", 'narrator_tutorial_talk_keys_01.mp3'],
    ["Pause and Dress Up. Press P or click the pause button anytime to change your dress or check your stickers.", 'narrator_tutorial_pause_keys_01.mp3'],
    ["Welcome to Starlight Quest! Walk to a princess and tap her to say hello.", 'narrator_welcome_touch_01.mp3'],
    ["Welcome to Starlight Quest! Walk to a princess and click her or press E to say hello.", 'narrator_welcome_keys_01.mp3'],
    ["Welcome to Starlight Quest! Walk to a princess and press ✕ to say hello.", 'narrator_welcome_gamepad_01.mp3'],
    ['Adventure Paused. Take a break or explore your treasures!', 'narrator_pause_01.mp3'],
  ]),
  ES: new Map([
    ["La Aventura Estelar de Zoe. Una aventura tranquila en 3D para aprender con la Princesa Zoe. Sin relojes, sin castigos y siempre con pistas amables. ¡Diviértete!", 'narrator_title_01.mp3'],
    ["Cómo caminar. Arrastra el dedo en el suelo para que camine la Princesa Zoe. ¡El control redondo también sirve!", 'narrator_tutorial_move_touch_01.mp3'],
    ["Habla con tus amigas. ¡Camina hasta una princesa y tócala para saludarla y empezar su misión!", 'narrator_tutorial_talk_touch_01.mp3'],
    ["Contesta preguntas. Elige una respuesta de las tarjetas grandes. Si te equivocas, recibes pistas amables y otra oportunidad. ¡Nunca pierdes!", 'narrator_tutorial_answers_01.mp3'],
    ["Junta estrellas. ¡Gana estrellas en cada misión! Al terminar las diez tierras, la Corona de Estrellas dorada vuelve al castillo.", 'narrator_tutorial_stars_01.mp3'],
    ["Cómo caminar. Usa WASD, las flechas o arrastra con el ratón para que la Princesa Zoe camine por el reino.", 'narrator_tutorial_move_keys_01.mp3'],
    ["Habla con tus amigas. ¡Camina hasta una princesa y presiona E, Espacio o haz clic en ella para saludarla y empezar su misión!", 'narrator_tutorial_talk_keys_01.mp3'],
    ["¡Bienvenida a la Aventura Estelar! Camina hasta una princesa y tócala para saludarla.", 'narrator_welcome_touch_01.mp3'],
    ["¡Bienvenida a la Aventura Estelar! Camina hasta una princesa y haz clic en ella o presiona E para saludarla.", 'narrator_welcome_keys_01.mp3'],
  ]),
};

export const Narrator = {
  get muted() { return _muted; },
  /** True while a clip or speech line is playing (the background sound ducks under it). */
  get speaking() { return _speaking; },

  /** Mute or unmute narration. Muting also stops anything playing. */
  setMuted(m) {
    _muted = !!m;
    if (bus) {
      bus.gain.setTargetAtTime(_muted ? 0 : 0.12, _ctx.currentTime, 0.008);
      if (_muted) bus = null; // old scheduled notes stay silent after unmuting
    }
    if (_muted) this.stop();
  },

  /** Stop any in-flight MP3 or TTS. A stopped line's follow-up (onDone) never fires. */
  stop() {
    _seq++;
    _stopTTS();
    _stopMP3();
    _speaking = false;
  },

  /**
   * Speak a princess line: speak(princessId, kind, text).
   * kind is 'greeting' | 'praise' | 'encourage'.
   */
  speak(princessId, kind, text, onDone) {
    _speakPrincess(princessId, kind, text, onDone);
  },

  /**
   * Speak a princess line as exact text via TTS with her voice shaping,
   * skipping the MP3. Use for quest-specific lines (story, questions,
   * hints) where the spoken words must match the on-screen text.
   */
  speakExact(princessId, text, onDone) {
    _stopTTS();
    _stopMP3();
    _speaking = false;
    _seq++;
    _speakTTS(text, _voiceParams(princessId), _once(onDone));
  },

  /**
   * Play one recorded clip by URL, then call onDone. Respects mute and cancels
   * anything in flight. If muted, or the clip is missing or fails, it is skipped
   * silently (no TTS fallback) and onDone still fires, unless something newer started.
   * stopAt (seconds, optional): cut the clip there (timer backs up timeupdate).
   */
  playClip(url, onDone, stopAt) {
    _stopTTS();
    _stopMP3();
    _speaking = false;
    _seq++;
    const done = _once(onDone);
    if (_muted) { done(); return; }
    try {
      if (typeof Audio === 'undefined') { done(); return; }
      const a = new Audio();
      a.volume = 0.82;
      _currentAudio = a;
      let over = false;
      const finish = () => {
        if (over) return;
        over = true;
        if (stopAt) { try { a.pause(); } catch (e) {} }
        if (_currentAudio === a) { _stopMP3(); _speaking = false; }
        done();
      };
      a.onerror = finish;
      a.onended = finish;
      if (stopAt) {
        a.addEventListener('timeupdate', () => { if (a.currentTime >= stopAt) finish(); });
        // timeupdate is only ~4x/s: also a timer from when sound actually starts.
        a.addEventListener('playing', () => {
          const t0 = Date.now();
          const chk = () => {
            if (over) return;
            const left = stopAt - a.currentTime;
            if (left <= 0.01 || Date.now() - t0 > stopAt * 1000 + 400) finish();
            else setTimeout(chk, Math.max(10, left * 1000));
          };
          setTimeout(chk, stopAt * 1000 * 0.9);
        }, { once: true });
      }
      a.oncanplaythrough = () => {
        if (over || _muted || _currentAudio !== a) return;
        _speaking = true;
        const p = a.play();
        if (p && p.catch) p.catch(finish);
      };
      setTimeout(() => { if (!_speaking) finish(); }, 3000);
      a.src = url;
      a.load();
    } catch (e) { done(); }
  },

  /** Speak a non-princess line with explicit voice shaping. */
  speakText(text, { pitch = 1.1, rate = 0.95 } = {}) {
    this.stop();
    if (_muted) return;
    const fixed = NARRATOR_CLIPS[LANG]?.get(String(text || '').trim());
    const v = _voiceParams('narrator');
    v.pitch += (pitch - 1.15) * 0.4;
    v.rate += (rate - 0.95) * 0.5;
    if (fixed) _playRecordedLine('../assets/audio/' + LANG + '/' + fixed, text, v, { startNow: true });
    else _speakTTS(text, v);
  }
};

/* --------------------------- iOS audio care --------------------------- */
// 1) Request an ambient session so iOS can honor Silent Mode.
// 2) After the app is hidden (lock screen, app switch) iOS suspends audio:
//    resume the AudioContext, paused clips and speech on return, and again on
//    the very next touch/click/key (iOS only allows resume inside a gesture).

/** True when the browser lets us opt out of the silent switch. */
export function canBypassSilentSwitch() {
  try { return !!(navigator.audioSession && 'type' in navigator.audioSession); } catch (e) { return false; }
}

export function isIOS() {
  try {
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  } catch (e) { return false; }
}

function _setAmbientSession() {
  try { if (canBypassSilentSwitch()) navigator.audioSession.type = 'ambient'; } catch (e) {}
}

function _resumeAll() {
  _setAmbientSession();
  try { if (_ctx && _ctx.state !== 'running') _ctx.resume().catch(() => {}); } catch (e) {}
  try {
    if (_currentAudio && _currentAudio.paused && !_currentAudio.ended && _currentAudio.currentTime > 0) {
      _currentAudio.play().catch(() => {});
    }
  } catch (e) {}
  try { if ('speechSynthesis' in window && window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch (e) {}
}

let _audioCareOn = false;
export function installAudioCare() {
  if (_audioCareOn || typeof window === 'undefined') return;
  _audioCareOn = true;
  _setAmbientSession();
  const onGesture = () => _resumeAll();
  // Every gesture is cheap to handle and keeps audio unlocked after a lock/unlock.
  ['touchend', 'pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, onGesture, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) _resumeAll(); });
  window.addEventListener('pageshow', _resumeAll);
  window.addEventListener('focus', _resumeAll);
}
