import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rounds, choose, clip, startRound } from '../src/flow/shells.js';
const read = (path) => readFileSync(new URL('../' + path, import.meta.url));
const cache = read('sw.js').toString();
const app = read('src/App.tsx').toString();
assert.match(app, /if \(part.startsWith\('shell-'\)\) return shellTap.current/);
assert.ok(!app.includes('rhymeLine'));
assert.match(app, /finish=.*revealSecret\('shellrhyme'\)/);
assert.deepEqual(
  rounds.map(({ word, friend, choices }) => [word, friend, choices.find((c) => c !== friend)]),
  [
    ['shell', 'bell', 'fish'],
    ['fish', 'dish', 'moon'],
    ['moon', 'spoon', 'bell'],
  ],
);
const names = new Set();
for (const [i, { word, friend, choices }] of rounds.entries()) {
  const other = choices.find((c) => c !== friend);
  const first = choose(startRound(i), other);
  assert.equal(first.heard, other);
  const retry = choose(first, other);
  assert.deepEqual(retry, { ...startRound(i), clue: true });
  const preview = choose(retry, friend);
  assert.equal(preview.matched, false);
  const win = choose(preview, friend);
  assert.ok(win.matched);
  assert.equal(choose(win, other), win);
  for (const w of [word, ...choices]) names.add(w);
}
assert.equal(names.size, 6);
for (const name of names) {
  const file = read(clip(name));
  assert.ok(file.length > 8000 && (file.toString('ascii', 0, 3) === 'ID3' || file[0] === 255));
  assert.ok(cache.includes(clip(name)));
}
console.log('Singing Seashells: preview, clue, retry, completion and 6/6 recorded words passed');
