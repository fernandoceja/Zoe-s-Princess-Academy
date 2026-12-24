import { RHYME_PAIRS } from '../engine-core.js';

export const rounds = ['shell', 'fish', 'moon'].map((word, i) => {
  const [, friend] = RHYME_PAIRS.find(([name]) => name === word);
  const other = ['fish', 'moon', 'bell'][i];
  return { word, friend, choices: i === 1 ? [other, friend] : [friend, other] };
});
export const clip = (word) => '../assets/audio/EN/princess_ariel_word_' + word + '.mp3';
export const startRound = (index = 0) => ({ index, heard: null, clue: false, matched: false });
export function choose(state, word) {
  const round = rounds[state.index];
  if (state.matched || !round.choices.includes(word)) return state;
  if (state.heard !== word) return { ...state, heard: word };
  return word === round.friend
    ? { ...state, matched: true, clue: false }
    : { ...state, heard: null, clue: true };
}
