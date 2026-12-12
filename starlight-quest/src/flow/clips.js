/* Zoe's Starlight Quest — recorded princess voices (greeting / praise / encourage).
 * The MP3s live in the repo-root assets/audio/<LANG>/princess_<id>_<kind>_01.mp3 (precached in sw.js).
 * A clip plays only when its exact words are on screen: CLIP_LINES holds what each clip says
 * (transcribed from the files, Nov 2026). linePlan() splits a line into sentences and swaps in a
 * clip only for a run of sentences that matches one of hers word for word; every other sentence
 * is read by the speech voice. Imports nothing, so node tests can load it.
 */

export const CLIP_KINDS = ['greeting', 'praise', 'encourage', 'intro', 'complete', 'finale'];

// What each recorded clip says, word for word. Missing kinds have no file in that language.
export const CLIP_LINES = {
  EN: {
    belle: {
      greeting: "Hello, I'm Belle. I love stories. Shall we read together?",
      praise: 'Yes, what a wonderful reader!',
      encourage: "Almost. Let's look one more time.",
      intro: "Oh no! My storybook blew apart. The pages are hiding in the library. Will you help me find them? Read a page with me, and we will put it back together.",
      complete: "You did it! My storybook is whole again. Every page is home, thanks to you.",
      finale: "You did it, Zoe! All ten lands are glowing together! Your kindness brought the Starlight Crown back to the castle. Every friend and every kingdom shines because you kept trying. Thank you for learning and exploring with us. Shine on!",
    },
    elsa: {
      greeting: "Hello, I'm Elsa. Numbers sparkle when we try. Let's begin.",
      praise: 'Yes, your number magic sparkled!',
      encourage: 'Almost! Count with me one more time.',
      intro: "Brrr! My bridges froze solid. Each one needs just the right number of snowflakes to sparkle again. Count with me, and we will cross together!",
      complete: "All five bridges sparkle! You are a counting star. Now we can visit everyone in Frostfall Peaks.",
    },
    rapunzel: {
      greeting: "Hi, I'm Rapunzel. Every question is a new lantern. Let's explore!",
      praise: 'Yes! You lit up that answer!',
      encourage: 'Look closer. What do you notice?',
      intro: "Oh no, my flowers fell asleep! They need the things every plant needs to wake up and grow. Help me wake them, and the meadow will bloom!",
      complete: "Yay! The whole garden is awake and blooming. The flowers are dancing just for you!",
    },
    cinderella: {
      greeting: "Hello, I'm Cinderella. Every minute with you is magical. Shall we begin?",
      praise: 'Yes, kind and clever!',
      encourage: 'Almost! Kind learners try again!',
      intro: "Oh my! All the village clocks fell asleep. The clock tower stopped, and nobody knows the time! Read each clock with me, and we will wind them all back up.",
      complete: "Tick tock! Every clock in the village is chiming. You saved the day before midnight!",
    },
    ariel: {
      greeting: "Oh, hello! I'm Ariel. I would love to learn with you.",
      praise: 'Oh, that was wonderful!',
      encourage: "Almost! Let's try once more.",
      intro: "Hello! Welcome to Seashell Cove. My seashells love to sing, but their songs got mixed up. Can you find the words that sound the same? Then the shells can sing again!",
      complete: "You did it! The shells are singing again. Every word found its friend, thanks to you.",
    },
    anna: {
      greeting: "Hi, I'm Anna. Okay, ready? Let's go on a reading adventure!",
      praise: 'Yes! What a reading adventure!',
      encourage: "Almost. Let's try that page again.",
      intro: "Hello! Welcome to Sunny Fjord Harbor. A big wind mixed up our welcome signs, and the boats cannot read them. Can you fix each sentence? Then the boats can sail in!",
      complete: "You did it! The harbor signs are fixed. Now every boat can read them. Thank you!",
    },
    tiana: {
      greeting: "Hey there. I'm Tiana. We work hard and we shine. Let's get started.",
      praise: 'Yes, hard work shines!',
      encourage: 'Almost. Work it one more time.',
      intro: "Hello! Welcome to Firefly Bayou. I run the vegetable stand. The rain smudged my tally board! Can you help me count with tally marks? Then every basket is counted!",
      complete: "You did it! Every basket is counted. My tally board is as good as new. Thank you!",
    },
    aurora: {
      greeting: 'Hello, I am Aurora. Let us make today a little more magical.',
      praise: 'Yes, that was lovely work.',
      encourage: 'Almost. Softly, try again.',
      intro: "Welcome to Rosewood Glen! The word garden needs your help. Let us find naming words and action words together!",
      complete: "The word garden is shining again! You found naming words and action words. Thank you!",
    },
    moana: {
      greeting: "Hello! I'm Moana. The ocean chose us for an adventure. Let's sail!",
      praise: "Yes! You found the way!",
      encourage: "Almost! The ocean is calling. Try once more.",
      intro: "Hello! Welcome to Wayfinder Isle. My island path is made of shape stones, but they got scattered. Can you name them? Then the path will be whole again!",
      complete: "You did it! The path is whole again. Every shape stone is home, thanks to you.",
    },
    jasmine: {
      greeting: "Hello, I'm Jasmine. A whole new world of stories is waiting. Let's explore!",
      praise: "Yes! That was a magical answer!",
      encourage: "Almost! Look at the lanterns once more.",
      intro: "Hello! Welcome to the Moonlit Palace Garden. My story lanterns got mixed up, so the garden cannot tell its stories. Can you put each story in order? Then the lanterns will glow again!",
      complete: "You did it! The lanterns are glowing again. Every story is in the right order, thanks to you.",
    },
    zoe: {
      greeting: "Hi! I'm Zoe. Let's go on a starlight adventure together!",
      praise: "Yes! You did it! Hooray!",
      encourage: "Almost! You can do it. Try again!",
    },
  },
  // What the Spanish clips say (transcribed Nov 16). Only these kinds have Spanish files.
  ES: {
    belle: {
      greeting: '¡Hola! Soy Bella. Me encantan los cuentos. ¿Leemos juntas?',
      praise: 'Sí, ¡qué lectora tan maravillosa!',
      encourage: '¡Casi! ¡Miremos una vez más!',
    },
    elsa: {
      greeting: 'Hola, soy Elsa. Los números brillan cuando lo intentamos. Empecemos.',
      praise: 'Sí, ¡tu magia de números brilló!',
      encourage: '¡Casi! ¡Cuenta conmigo una vez más!',
    },
    rapunzel: {
      greeting: 'Hola, soy Rapunzel. Cada pregunta es una linterna nueva. ¡Vamos a explorar!',
      praise: '¡Sí! ¡Iluminaste esa respuesta!',
      encourage: 'Mira más de cerca. ¿Qué notas?',
    },
    ariel: { greeting: '¡Oh, hola! Soy Ariel. Me encantaría aprender contigo.' },
    anna: { greeting: 'Hola, soy Ana. ¿Lista? Vamos a una aventura de lectura.' },
    tiana: { greeting: 'Hola, soy Tiana. Trabajamos duro y brillamos. Empecemos.' },
    aurora: { greeting: 'Hola, soy Aurora. Hagamos este día un poco más mágico.' },
  },
};

// Greetings that do not fit the game (none since the Dec 12, 2026 voice pass).
const GREETING_UNUSED = [];

/** Lowercase words only: no punctuation, emoji or extra spaces. "Hello, I'm Belle!" -> "hello im belle". */
export function norm(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Sentences of a line, split after . ! ? (keeps the marks and any emoji with their sentence). */
export function sentences(text) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) return [];
  return s.split(/(?<=[.!?…])\s+(?=\S)/).map((p) => p.trim()).filter(Boolean);
}

/** The clip text for one princess and kind, or undefined (no file, or she has no clips: noClipIds). */
export function clipLine(lang, npcId, kind, noClipIds = []) {
  if (noClipIds.includes(npcId)) return undefined;
  const set = (CLIP_LINES[lang] || {})[npcId];
  return (set && set[kind]) || undefined;
}

/** Her greeting, if it has a clip and fits the game. */
export function greetingLine(lang, npcId, noClipIds = []) {
  if (GREETING_UNUSED.includes(npcId)) return undefined;
  return clipLine(lang, npcId, 'greeting', noClipIds);
}

/**
 * How to say one on-screen line: [{ type: 'clip', kind, text } | { type: 'tts', text }].
 * Clips only stand in for a run of whole sentences whose words match hers exactly.
 */
export function linePlan(lang, npcId, text, noClipIds = []) {
  const parts = sentences(text);
  const clips = CLIP_KINDS.map((kind) => ({ kind, text: clipLine(lang, npcId, kind, noClipIds) })).filter((c) => c.text);
  const out = [];
  const pushTts = (t) => {
    const last = out[out.length - 1];
    if (last && last.type === 'tts') last.text += ' ' + t;
    else out.push({ type: 'tts', text: t });
  };
  let i = 0;
  while (i < parts.length) {
    let hit = null;
    for (let j = parts.length; j > i && !hit; j--) {
      const run = parts.slice(i, j).join(' ');
      const c = clips.find((cl) => norm(cl.text) === norm(run));
      if (c) hit = { kind: c.kind, text: run, end: j };
    }
    if (hit) { out.push({ type: 'clip', kind: hit.kind, text: hit.text }); i = hit.end; }
    else { pushTts(parts[i]); i += 1; }
  }
  // A part with no words (only an emoji) is not worth a speech call.
  return out.filter((p) => p.type === 'clip' || norm(p.text));
}

/**
 * Say a line: her clip where the words match, the speech voice for the rest, in order, then onDone.
 * narrator: the engine Narrator (speak = clip with speech fallback, speakExact = speech only).
 */
export function sayLine(narrator, lang, npcId, text, onDone, noClipIds = []) {
  const plan = linePlan(lang, npcId, text, noClipIds);
  if (!plan.length) { narrator.speakExact(npcId, text, onDone); return plan; }
  const step = (k) => {
    const p = plan[k];
    const next = k + 1 < plan.length ? () => step(k + 1) : onDone;
    if (p.type === 'clip') narrator.speak(npcId, p.kind, p.text, next);
    else narrator.speakExact(npcId, p.text, next);
  };
  step(0);
  return plan;
}
