import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RECORDED_WORDS, ROUND_COUNT, choose, clip, makeRounds, playablePairs, startRound } from '../src/flow/shells.js';
import { RHYME_PAIRS } from '../src/engine-core.js';
const read = (path) => readFileSync(new URL('../' + path, import.meta.url));
const cache = read('sw.js').toString();
const app = read('src/App.tsx').toString();
assert.match(app, /if \(part.startsWith\('shell-'\)\) return shellTap.current/);
assert.ok(!app.includes('rhymeLine'));
assert.match(app, /finish=.*revealSecret\('shellrhyme'\)/);
const shells = read('src/components/SingingShells.tsx').toString();
// Seeded random so every check is repeatable.
const seeded = (seed) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

// The library is Ariel's 16 rhyme words; only pairs with BOTH words recorded can be played.
assert.equal(RHYME_PAIRS.flat().length, 16);
const recorded = new Set(RECORDED_WORDS);
const pool = playablePairs();
assert.ok(pool.length >= ROUND_COUNT, 'enough recorded pairs for a full set');
for (const [a, b] of pool) assert.ok(recorded.has(a) && recorded.has(b));
assert.deepEqual(playablePairs(RHYME_PAIRS, ['shell', 'bell', 'sand']), [['shell', 'bell']], 'half-recorded pairs stay out');
assert.deepEqual(makeRounds(Math.random, { recorded: [] }), [], 'no recordings, no rounds (never the speech voice)');

// Every recorded word is a real, precached clip and has its own picture.
for (const name of RECORDED_WORDS) {
  const file = read(clip(name));
  assert.ok(file.length > 8000 && (file.toString('ascii', 0, 3) === 'ID3' || file[0] === 255), name + ' clip');
  assert.ok(cache.includes(clip(name)), name + ' precached');
  assert.ok(name === 'dish' ? shells.includes("word === 'dish'") : new RegExp('\\b' + name + ": '").test(shells), name + ' picture');
}
// The lesson only speaks through Ariel's clips: no speech-voice fallback inside it.
assert.ok(!/Narrator\.(say|speak)/.test(shells), 'Singing Seashells never calls the speech voice');

// Many draws: every round is well formed, every word recorded, and the answers move around.
const firstWords = new Set(), friendSlots = new Set(), others = new Set();
for (let seed = 1; seed <= 400; seed++) {
  const set = makeRounds(seeded(seed));
  assert.equal(set.length, ROUND_COUNT);
  assert.equal(new Set(set.map((r) => [r.word, r.friend].sort().join())).size, ROUND_COUNT, 'no pair twice in a set');
  for (const r of set) {
    const pair = RHYME_PAIRS.find((p) => p.includes(r.word));
    assert.ok(pair.includes(r.friend) && r.friend !== r.word);
    assert.equal(r.choices.length, 2);
    assert.ok(r.choices.includes(r.friend));
    const other = r.choices.find((c) => c !== r.friend);
    assert.ok(!pair.includes(other), 'the other choice never rhymes');
    for (const w of [r.word, ...r.choices]) assert.ok(recorded.has(w), w + ' must be recorded');
    friendSlots.add(r.choices.indexOf(r.friend));
    others.add(other);
  }
  firstWords.add(set[0].word);
}
assert.equal(friendSlots.size, 2, 'the rhyme shows up on both sides');
assert.equal(firstWords.size, RECORDED_WORDS.length, 'any recorded word can open a set');
assert.equal(others.size, RECORDED_WORDS.length, 'any recorded word can be the other shell');
// Play again never opens on the pair that just ended.
for (let seed = 1; seed <= 200; seed++) {
  const set = makeRounds(seeded(seed), { avoid: 'moon' });
  assert.ok(!['moon', 'spoon'].includes(set[0].word));
}

// Hear, clue, retry, match: unchanged gentle flow, on drawn rounds.
for (const [i, round] of makeRounds(seeded(7)).entries()) {
  const other = round.choices.find((c) => c !== round.friend);
  const first = choose(startRound(i), round, other);
  assert.equal(first.heard, other);
  const retry = choose(first, round, other);
  assert.deepEqual(retry, { ...startRound(i), clue: true });
  const preview = choose(retry, round, round.friend);
  assert.equal(preview.matched, false);
  const win = choose(preview, round, round.friend);
  assert.ok(win.matched);
  assert.equal(choose(win, round, other), win);
}
console.log(`Singing Seashells: ${pool.length} recorded pairs of ${RHYME_PAIRS.length}, 400 random sets, clue, retry and completion passed`);
