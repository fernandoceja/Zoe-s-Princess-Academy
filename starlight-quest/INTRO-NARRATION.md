# Startup narration audit

**Voice substitution for phone review.** The original Muse pipeline `avocado_v2:MAI_01` (Aria) was unavailable. The existing English title and pause MP3s are unchanged. The 20 new clips use one alternative, Kokoro-82M v1.0 `af_heart`, generated offline at 0.93 speed (0.84 for Spanish talk and welcome prompts) and encoded as 24 kHz mono MP3. They may sound different from Aria. For a matching re-record, use the rows below except the existing English title. Keep the paths and bump the worker version again. No generator or model ships with the game.

## What plays

- [TitleModal.tsx](src/components/TitleModal.tsx#L20) reads the title on mount and [Listen](src/components/TitleModal.tsx#L82) repeats it. The old `titleSay()` produced “Princess Zoe No timers” where the recording lookup expected “Princess Zoe. No timers”. Restoring that period in [screens.js](src/flow/screens.js#L25) fixes the match without changing the visible subtitle.
- [TutorialModal.tsx](src/components/TutorialModal.tsx#L17) reads one of five cards on step change and [Listen again](src/components/TutorialModal.tsx#L71) repeats it. [tutorialSteps](src/flow/screens.js#L69) chooses touch or keyboard wording. Start Adventure includes the tutorial on first play. How to Play also reaches it from the title and pause menu.
- [App.tsx](src/App.tsx#L765) reads one welcome after the tutorial or immediately for a returning player. Gamepad takes priority over touch. If a kingdom card replaces the welcome, [CelebrationModal](src/components/CelebrationModal.tsx#L70) uses Zoe’s voice. The walk and silent-switch tips explicitly disable speech. Gamepad connection announcements are event-driven.
- All three narrator paths use `speakText` through [spokenFor](src/i18n/lang.js#L43). The old recording table had only English title and pause entries. The tutorial and welcome had no keys or MP3s. The new exact lookup shares the princess playback guard. A missing, blocked or failed clip can use local speech while its line remains current. A cancelled line cannot restart. iOS may require tapping Listen before audio is allowed.

## Exact lines in `assets/audio/EN/`

| Recording | Spoken text |
| --- | --- |
| `narrator_title_01.mp3` | Zoe's Starlight Quest. A gentle 3D learning adventure for Princess Zoe. No timers, no penalties, and always gentle hints. Have fun! |
| `narrator_tutorial_move_touch_01.mp3` | How to Move. Drag your finger anywhere on the ground to walk Princess Zoe. The round joystick works too! |
| `narrator_tutorial_talk_touch_01.mp3` | Talk to Friends. Walk up to any princess and tap her to say hello and start her quest! |
| `narrator_tutorial_answers_01.mp3` | Answer Questions. Pick an answer from the big cards. Wrong answers get gentle hints and second chances. No losing ever! |
| `narrator_tutorial_stars_01.mp3` | Collect Stars. Earn stars with every quest! Finishing all ten lands brings the golden Starlight Crown back to the castle. |
| `narrator_tutorial_pause_touch_01.mp3` | Pause and Dress Up. Tap the pause button anytime to change your dress or check your stickers. |
| `narrator_tutorial_move_keys_01.mp3` | How to Move. Use WASD, arrow keys, or drag with your mouse on the screen to walk Princess Zoe around the kingdom. |
| `narrator_tutorial_talk_keys_01.mp3` | Talk to Friends. Walk up to any princess and press E, Space, or click her to say hello and start her quest! |
| `narrator_tutorial_pause_keys_01.mp3` | Pause and Dress Up. Press P or click the pause button anytime to change your dress or check your stickers. |
| `narrator_welcome_touch_01.mp3` | Welcome to Starlight Quest! Walk to a princess and tap her to say hello. |
| `narrator_welcome_keys_01.mp3` | Welcome to Starlight Quest! Walk to a princess and click her or press E to say hello. |
| `narrator_welcome_gamepad_01.mp3` | Welcome to Starlight Quest! Walk to a princess and press ✕ to say hello. |

## Exact lines in `assets/audio/ES/`

| Recording | Spoken text |
| --- | --- |
| `narrator_title_01.mp3` | La Aventura Estelar de Zoe. Una aventura tranquila en 3D para aprender con la Princesa Zoe. Sin relojes, sin castigos y siempre con pistas amables. ¡Diviértete! |
| `narrator_tutorial_move_touch_01.mp3` | Cómo caminar. Arrastra el dedo en el suelo para que camine la Princesa Zoe. ¡El control redondo también sirve! |
| `narrator_tutorial_talk_touch_01.mp3` | Habla con tus amigas. ¡Camina hasta una princesa y tócala para saludarla y empezar su misión! |
| `narrator_tutorial_answers_01.mp3` | Contesta preguntas. Elige una respuesta de las tarjetas grandes. Si te equivocas, recibes pistas amables y otra oportunidad. ¡Nunca pierdes! |
| `narrator_tutorial_stars_01.mp3` | Junta estrellas. ¡Gana estrellas en cada misión! Al terminar las diez tierras, la Corona de Estrellas dorada vuelve al castillo. |
| `narrator_tutorial_move_keys_01.mp3` | Cómo caminar. Usa WASD, las flechas o arrastra con el ratón para que la Princesa Zoe camine por el reino. |
| `narrator_tutorial_talk_keys_01.mp3` | Habla con tus amigas. ¡Camina hasta una princesa y presiona E, Espacio o haz clic en ella para saludarla y empezar su misión! |
| `narrator_welcome_touch_01.mp3` | ¡Bienvenida a la Aventura Estelar! Camina hasta una princesa y tócala para saludarla. |
| `narrator_welcome_keys_01.mp3` | ¡Bienvenida a la Aventura Estelar! Camina hasta una princesa y haz clic en ella o presiona E para saludarla. |

In Spanish mode, the two Pause and Dress Up variants and the gamepad welcome have no full-line translation in the current lookup. They retain the original English wording and use those English recordings. WASD is spelled out and ✕ is pronounced X.

## Other narrator speech left on synthesis

- [PauseMenu](src/components/PauseMenu.tsx#L25) has an English pause clip. Spanish pause narration and spoken button names (Resume Adventure, Princess Wardrobe, Treasure Book and Stickers, How to Play) still use speech.
- [KingdomMap](src/components/KingdomMap.tsx#L26) reads the overview, locked-land information and Fly or Walk prompt.
- [TreasureBookModal](src/components/TreasureBookModal.tsx#L20) reads totals and sticker descriptions. [WardrobeModal](src/components/WardrobeModal.tsx#L28) reads star counts, category hints and selections.
- [App toast announcements](src/App.tsx#L194) cover stickers, flight and walking directions, scoot legs, controller events, arrivals, gates, treasure counts and row rewards. Spoken princess and Zoe lines use separate routes.

## Phone check

1. Tap Listen on the title. Compare the English Aria recording with the first How to Play step.
2. Tap Listen again, then Next before it ends. Only the new step should continue. Finish or skip to hear the welcome.
3. Pause, open How to Play and return. Resume and confirm the previous tutorial line stays stopped. Mute and repeat.
4. After the cache finishes, reopen offline and replay a tutorial step.
