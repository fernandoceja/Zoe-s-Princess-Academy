# Kingdom light · review for Fernando

## Benchmark

I drove briefly in [SHUTO / EDENFALL](https://shuto-edenfall.tokengremlin.chatgpt.site/) in Light Rain. The brightest reds sit on the tail lamps and their wet-road reflections. The paint carries tight glints while the street spreads the same colors into broad streaks. Cool shop lights pick out the curb. A luminous sky silhouettes towers that lose contrast with distance. A moving overhead dragon gives the street life even at a stop. The chase view keeps the car low and centered as it accelerates. Compact corner instruments leave the road clear.

The useful lesson for Zoe is to put detail where she looks and reserve the brightest marks for guidance. Her camera mostly sees the floor. A warm path against varied, cooler grass does more for her than an elaborate skyline. Keep her near the center, let distant scenery recede and leave space for voices. Racing instruments, storm effects, motion blur and a second camera for reflections would spend attention or GPU time that Zoe needs for exploring and reading.

These are visual observations from software WebGL 2. The first browser lacked WebGL 2. I couldn't assess the sound mix, isolate rain particles or verify how SHUTO renders reflections, batches geometry or scales quality. Its staged loading messages give useful feedback but don't establish a performance technique. I used no reference code or assets.

## Changes

1. **World.** The flat lawn and plain paths now have seeded dapple, tiny paired leaves and staggered sandstone with light-catching edges. A shared border shades the inner clearings. Cooler sky fill and less ground bounce shape the existing shadows. Haze begins beyond Zoe and adjusts to portrait zoom. The existing water shader adds a pale glancing highlight and narrower ripples. The same 48 plaza motes now brighten independently and fade before wrapping.
2. **Feel.** Both input methods use quicker acceleration and shorter coasting. Steps scale with speed and settle on release. Reduce Motion turns off the step bob. The secondary camera filter follows sooner and the movement loop reuses four vectors. A soft lower octave opens alternate bars during exploration on full audio, through the existing mute and ducking bus.
3. **Learning.** A round count replaces ambiguous dots on phones. Larger screens also mark finished rounds, including guided completions. A purple ring points to replay after a miss. The wardrobe uses its hint space to show stars toward the next locked category until a more specific hint is needed.
4. **Compatibility.** Cache v66. Only the world module changed in the engine checksum fixture. No changes to lessons, scoring, saves, milestones, recorded speech, route logic, deployment or redirects. Kept the existing sky, shadow maps, fireflies, celebration burst and transitions to avoid competing effects. No new dependencies, media files or requests.

## Budget and verification

Target steady exploration at 30 fps or better (33 ms per frame) in iPhone Safari. **Unverified on hardware.** Low-quality Chromium with SwiftShader at 390 × 844 CSS pixels and DPR 2 is a rendering check. It took hundreds of milliseconds per frame, sometimes over a second with concurrent tests. Those timings cannot establish phone speed.

| Budget | Result against main f125edd |
| --- | --- |
| No added scene draws in sampled views | Plaza 176 → 176, library 132 → 132, pond 198 → 198, cove 173 → 173 |
| Under 1 MiB added GPU texture data | About 768 KiB RGBA8 including mipmaps for two 256² tiles and one 128² border, excluding driver overhead and CPU canvases |
| Under 6 KB added gzip JS + CSS | 711,613 → 712,664 bytes (+1,051). Raw 1,805,584 → 1,807,629 bytes |

All 75 local scripts passed, including 354 clipvoice assertions. Run each `tests/*_check.mjs` and `tests/soundscape.mjs` with Node. Production assembly via `node tools/assemble-site.mjs` passed with Vite's large-chunk warning. A first smoke run exposed a camera vector declaration error missed by static tests. Fixed and reran the build, suite and browser check. No page errors or GPU readbacks in the four final samples. A separate High run with Reduce Motion confirmed 8 of 10 stars on the wardrobe meter and opened Belle’s first question at 1 of 5. For another comparison, load the save-v1 fixture in the built game with `?fxdebug`, select Low, and sample `__zsqFx.drawCalls()` after teleporting to (0,4), (0,-15), (3,23) and (16,39). Moving objects can shift a snapshot by a draw.

## Fernando's phone check · 105 seconds

Use the draft preview in Safari. Preview saves are separate from live progress.

- **0–20 s** Start with sound low. Walk toward the princess along the sparkle trail, turn sharply, then lift your thumb. Check that Zoe stops close by without a camera jerk.
- **20–40 s** Look for clear gems against the pavers and soft haze behind the trees. Fly to the flower meadow and walk past the pond. Watch for stutter or flickering. Listen for the land change. Tap the HUD speaker to mute, check silence, then unmute.
- **40–75 s** Talk to the princess. Check that her voice is clear over the music. Try a wrong answer, tap the outlined speaker after the hint, then answer correctly. Check the celebration and round count.
- **75–105 s** Pause, open Wardrobe and check the next goal if any items are locked. Tap one for a clue. Return, resume and replay. Confirm the same round. Leave the PR in draft until the phone check passes.
