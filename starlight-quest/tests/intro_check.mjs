// Exercise the actual spoken strings and cancellation behaviour, without audio hardware.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { titleSay, tutorialSteps, tutorialSay, pauseSay } from '../src/flow/screens.js';
import { toEs } from '../src/i18n/es.js';

const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const welcome = app.match(/\x60(Welcome to Starlight Quest![^\x60]+)\x60/)[1];
const spoken = [];
const synth = new EventTarget();
synth.cancel = () => {};
synth.getVoices = () => ['en', 'es'].map(lang => ({ lang, localService: true, name: lang }));
synth.speak = u => spoken.push(u.text);
globalThis.window = { speechSynthesis: synth };
globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
let current, rejectPlay = false;
globalThis.Audio = class {
  play() {
    current = this;
    return rejectPlay ? Promise.reject(new Error('blocked')) : Promise.resolve();
  }
  pause() { this.paused = true; }
};
const { Narrator, setLang } = await import('../js/audio.js');
const urls = new Set();
function check(text, kind, lang) {
  setLang(lang);
  current = null;
  Narrator.speakText(text);
  const url = '../assets/audio/' + lang + '/narrator_' + kind + '_01.mp3';
  assert.equal(current?.src, url, text);
  assert.ok(existsSync(new URL('../' + url, import.meta.url)), url);
  assert.ok(sw.includes("'" + url + "'"), 'offline ' + url);
  assert.ok(Narrator.speaking);
  current.onended();
  assert.equal(Narrator.speaking, false);
  urls.add(url);
}
function intro(text, kind) {
  check(text, kind, 'EN');
  const es = toEs(text);
  if (es) check(es, kind, 'ES');
}
intro(titleSay(), 'title');
for (const touch of [true, false]) {
  const input = touch ? 'touch' : 'keys';
  const kinds = ['move_' + input, 'talk_' + input, 'answers', 'stars', 'pause_' + input];
  tutorialSteps(touch).forEach((step, i) => intro(tutorialSay(step), 'tutorial_' + kinds[i]));
}
for (const [input, how] of Object.entries({ touch: 'tap her', keys: 'click her or press E', gamepad: 'press ✕' })) {
  assert.ok(app.includes("'" + how + "'"));
  intro(welcome.replace('${how}', how), 'welcome_' + input);
}
assert.equal(urls.size, 21);
assert.deepEqual(spoken, []);
setLang('EN');
Narrator.speakText(titleSay());
const interrupted = current;
const lateError = current.onerror;
Narrator.stop();
assert.ok(interrupted.paused);
check(pauseSay(), 'pause', 'EN');
lateError();
check(titleSay(), 'title', 'EN');
assert.deepEqual(spoken, []);
Narrator.speakText(titleSay());
current.onerror();
assert.deepEqual(spoken, [titleSay()]);
rejectPlay = true;
Narrator.speakText(titleSay());
await Promise.resolve();
assert.equal(spoken.length, 2);
Narrator.speakText(titleSay());
Narrator.setMuted(true);
current = null;
Narrator.speakText(titleSay());
await Promise.resolve();
assert.equal(current, null);
assert.equal(spoken.length, 2);
Narrator.setMuted(false);
Narrator.speakText(titleSay() + ' Different.');
assert.equal(spoken.at(-1), titleSay() + ' Different.');
console.log('21 startup recordings, pause, replay, failure, mute and exact matching passed');
