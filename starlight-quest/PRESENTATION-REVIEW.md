# Starlight Quest · picture and sound review

Built on main `44e2ef4`, including PR #159. All changes are in `starlight-quest/`. This patch is local and has not been deployed.

## Picture

The phone camera looks mostly at the ground. A rose-and-gold compass now surrounds the hub star. Each princess stands in a ring with her own colour and emblem, such as Elsa’s snowflake and Rapunzel’s sun. The rings share one canvas texture and one draw call. A second draw call handles nearby fireflies. The trail has four-point sparkles. Ten richer sky palettes tint the fill light, character rims and haze. The sun warms toward evening using the device hour at entry. Existing shadow maps and High bloom stay in use.

Cream cards have gilded borders and eased entrances. Correct answers sparkle at the message itself so a tall card cannot hide the whole reward. Quest wins use fewer confetti particles shaped like stars and circles. Reduce Motion removes the new animated effects, CSS motion and quest bursts. The locked world still owns its existing movement and idle animations.

## Sound and voices

A repeating eight-bar waltz follows the local scale over the existing crossfading chords, waves, wind and leaves. Questions leave more space, celebration speeds up the tune and speech lowers the backing. Footfalls follow distance. The buttons use a soft mallet, retries get two rising notes, and earned stars get a three-note bell. Background Off silences the score and nature sounds. The speaker button also stops voices and effects. The old iOS playback override is replaced by an ambient session request. Safari controls hardware Silent Mode and system speech, so test the switch on the target device.

**I chose local speech synthesis.** Existing recordings have natural delivery but only cover selected fixed lines. Moana and Jasmine lack English sets. A fixed library cannot cover shuffled choices, numbers or family word lists. The game now assigns installed voices per language, with separate pitch, rate and volume for ten princesses, Zoe and the narrator. Each princess also has a short musical hello. The cast stays consistent from greeting to question when a local voice is available.

Only voices marked local are eligible. If the device has fewer voices, speakers share a voice with different tuning. If none are available for the language, existing matching clips can still play, and other lines remain readable but may be silent. Check installed English and Spanish voices before offline use. The existing clip index and phonics recordings remain in place. No new recordings or clip manifest were needed. Automated tests verify routing and callbacks, not how distinct the voices sound to Zoe.

## Cost and checks

| Production resource | Main | Patch |
| --- | ---: | ---: |
| JS, bytes | 1,743,504 | 1,750,327 |
| CSS, bytes | 35,333 | 37,387 |
| Combined JS and CSS, gzip bytes | 702,483 | 705,827 |
| 73 precached MP3s, bytes | 3,563,990 | 3,563,990 |
| 9 precached fonts and icons, bytes | 323,737 | 323,737 |

The extra 3,344 gzip bytes (0.48%, measured with `gzip -nc`) buy the generated art, music, voice selection and transitions. Added media files and dependencies total zero. Canvas textures use about 1.5 MiB of base RGBA pixels before mipmaps. Cache v61 refreshes the same-URL audio module. The engine checksum fixture changed only for `js/audio.js` because the mute override and shared voice selector lived there.

I compared local production builds with the same save in Chromium at 430 × 932, DPR 2, Low, software WebGL. After 2.5 seconds in the hub I sampled 15 animation intervals. Median frame time went from 519 to 375 ms, draw calls from 174 to 176 and navigation load from 643 to 585 ms. These single runs are noisy. Low caps WebGL resolution at 1.1 pixels per CSS pixel. The HTML interface stays sharp. Neither run demonstrates playable performance on an older iPhone. The patched title reopened with the browser offline after worker readiness.

No changes to progress storage, rewards, lesson text, quest decisions, world geometry files, Pages workflows or #159’s controls. The remaining checks are sustained iPhone performance, Silent Mode and listening to real installed voices.

## Phone check · 105 seconds

Use a returning game with Belle and Elsa available, volume low, Background Soft and sound enabled. Run this on the patched build. Reloading between greetings avoids having to finish a full quest.

1. **0–10 s** — Tap the title speaker for the narrator. Start Adventure.
2. **10–30 s** — Open the map, select Whispering Library and tap Fly. Wait for the arrival voice to finish, listen for the melody, then tap Belle. Notice her greeting.
3. **30–55 s** — Reload and start again. Fly to Frostfall Peaks. Listen for a different melody, then tap Elsa. Compare her voice to Belle’s.
4. **55–75 s** — Start a regular quest. Answer correctly. Look for the gold sparkle and listen for three rising notes.
5. **75–105 s** — Reload, start and tap the speaker to mute before opening a quest. Earn another star. Expect visual feedback and no voice, chime or music. Restore sound after the check.
