import { RHYME_PAIRS } from '../engine-core.js';

// Singing Seashells: picture-rhyme rounds drawn from Ariel's rhyme library (RHYME_PAIRS, 16 words).
// Only words with Ariel's own recording may be spoken: the lesson never falls back to the speech voice.
// A pair joins the pool only when BOTH of its words are recorded. To grow the pool, record the clip
// (assets/audio/EN/princess_ariel_word_<word>.mp3), precache it in sw.js, add the word here and give it a picture.
export const RECORDED_WORDS = ['shell', 'bell', 'fish', 'dish', 'moon', 'spoon'];
export const ROUND_COUNT = 3;

export const clip = (word) => '../assets/audio/EN/princess_ariel_word_' + word + '.mp3';

/** Rhyme pairs whose two words both have a recording. */
export function playablePairs(pairs = RHYME_PAIRS, recorded = RECORDED_WORDS) {
  const ok = new Set(recorded);
  return pairs.filter(([a, b]) => ok.has(a) && ok.has(b));
}

function pick(list, rand) {
  return list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
}
function shuffle(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rand() * (i + 1)));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * A fresh set of rounds. Each round: the word Ariel sings (either word of a pair), its rhyming friend,
 * and one other recorded word from a different pair, in a random left/right order.
 * `avoid` keeps the first round from repeating the word that ended the last set.
 */
export function makeRounds(rand = Math.random, { count = ROUND_COUNT, avoid = null, pairs, recorded } = {}) {
  const pool = playablePairs(pairs, recorded);
  if (!pool.length) return [];
  let order = shuffle(pool, rand);
  if (avoid && order.length > 1 && order[0].includes(avoid)) order = [...order.slice(1), order[0]];
  const words = pool.flat();
  const rounds = [];
  for (let i = 0; i < Math.min(count, order.length); i++) {
    const pair = order[i];
    const flip = rand() < 0.5;
    const word = flip ? pair[1] : pair[0];
    const friend = flip ? pair[0] : pair[1];
    const other = pick(words.filter((w) => !pair.includes(w)), rand);
    const choices = rand() < 0.5 ? [friend, other] : [other, friend];
    rounds.push({ word, friend, choices });
  }
  return rounds;
}

export const startRound = (index = 0) => ({ index, heard: null, clue: false, matched: false });

/** First tap on a choice hears it; a second tap on the same one chooses it. A miss gives a clue and a retry. */
export function choose(state, round, word) {
  if (!round || state.matched || !round.choices.includes(word)) return state;
  if (state.heard !== word) return { ...state, heard: word };
  return word === round.friend
    ? { ...state, matched: true, clue: false }
    : { ...state, heard: null, clue: true };
}
