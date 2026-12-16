# Living toy kingdom

## What changed on screen

High quality at 900 × 540 with the same saved outfit and camera target in both builds. The camera angle changed deliberately. Flower placement and animation phase can vary. Open either picture to inspect details. The review images stay out of the production build and offline cache.

| Main at 534ed27 | Toy renderer |
|---|---|
| ![Plaza before](.review/toy/beforehub.jpg) | ![Plaza with sculpted Zoe, enamel and flowers](.review/toy/afterhub.jpg) |
| ![Castle before](.review/toy/beforecastle.jpg) | ![Castle with masonry and glowing windows](.review/toy/aftercastle.jpg) |
| ![Meadow before](.review/toy/beforepond.jpg) | ![Pond reflecting a flower stem](.review/toy/afterpond.jpg) |

## Transfer from SHUTO

[SHUTO / EDENFALL](https://shuto-edenfall.tokengremlin.chatgpt.site/) embeds a renderer, data and many application scripts in one HTML response. In the application scripts I found custom shader materials, physical material adjustments, reflection layers and cube targets, Fresnel and roughness terms, hemisphere and directional lighting, fog, instancing, FXAA and bloom sampling. In motion the sharp highlights on car paint, broad broken reflections under street lights and progressively softer skyline make the surfaces easy to distinguish. These observations don't establish the exact pass order or the GPU cost.

I wrote the toy effects independently. Gloss belongs on Zoe's hair and ceramic trim, soft fill on faces, and a real reflection in the small pool. A full city reflection system would add cost to nearly every view. Strong camera blur, dark storm lighting and glare would make the trail harder to follow. The learning cards stay in the native-resolution DOM.

## Rendering decisions

- **Figures.** A turned, pleated skirt, puffed overskirt, modeled hands, upswept hair, larger heads, visible eyes and a lower camera bring the dolls into view. Their existing movement, breathing and turning drive the figures. Parts are batched by finish in doll space. The batches remain tappable and Zoe's dress and tiara gems keep independent materials.
- **Lighting.** A golden key, area-dependent hemisphere light, soft contact shadows and a normal-based cool sky and peach ground bounce shape the figures. GLSL adds wrapped light, satin edges and studio highlights. The bounce and skin effects are approximations. High retains PCF soft shadows. Low uses a smaller PCF map.
- **Scenery.** New canvas stamps for shingles, masonry and wood, a raised plaza rim, enamel compass, stone edging, arched doors, lit windows, instanced posies, scalloped crowns and petal geometry replace flat surfaces. Grass, flags, foliage, light patches and motes move gently. The route sparkles have a plum rim for contrast against pale stone. No new colliders.
- **Water.** High mirrors the camera across the meadow pond, projects just the sky, figures and flowers into a 128² target when nearby and distorts the reflection with ripples. The sky shader adds sun glow and drifting clouds, visible mainly in reflection given the downward view. Other waters and Low retain lighter shimmer. No screen capture or pixel reads.
- **Lens.** High on WebGL 2 uses one fullscreen resolve for FXAA, a depth-based blur outside Zoe's focus range, vignette and warm saturation before ACES output. Magic-only bloom is composited separately at much lower intensity after early captures showed washed-out faces. Low bypasses the lens, reflection pass and bloom.
- **Scope.** The quest and save engines, voice recordings, music, rewards, wardrobe rules, map routes, root redirect and Pages workflows are unchanged. No new dependencies or runtime media. The offline cache is v67. Only the world checksum changed in the engine fixture.

## Performance budget and evidence

**Goal for Safari** is at least 30 fps during steady exploration, or at most 33.3 ms per frame. This remains a phone-test gate. The test machine uses Chromium with SwiftShader, which renders on the CPU. It cannot establish that the iPhone meets the target.

- Test budget across the four camera positions is 320 GPU draws per frame on Low and 500 on High including shadows, reflections and glow. This is a regression guard on sampled views. Other routes can have different costs.
- Drawing buffer ceiling is 1.25 million pixels. Touch starts at up to 1.5×, Low caps at 1.1×. Sustained slow frames lower the requested ratio by 0.25 per window toward 1×. Auto can switch to Low. No change to DOM scaling.
- New static texture budget is 320 KiB. Three 128² sheets and one 64² contact map need approximately 277 KiB including mipmaps. The plaza reuses its original atlas size. Additional offscreen buffer budget is 16 MiB. At the pixel cap an RGBA16F lens with 32-bit depth and a 128² RGBA8 reflection with depth total about 14.44 MiB, excluding driver padding, the existing shadow and bloom buffers and browser-owned surfaces.
- Built JS and CSS increased from 1,807,629 to 1,823,185 bytes, or 712,664 to 718,306 with gzip. The 5,642-byte compressed increase pays for geometry generation, shader code and renderer control. No new asset downloads.

### Landscape comparison

At 900 × 540 on High, four complete frame intervals per view after settling, the aggregate software rate **fell from 1.96 to 1.29 fps**. Fewer draws did not offset the cost of extra triangles, fragment work and depth processing here. This is a short diagnostic, not a sustained hardware benchmark. Locations are plaza (0,4), library (0,-15), meadow pond (3,23) and castle (-11.5,2).

| Full-frame GL draws | Main | Toy |
|---|---:|---:|
| Plaza | 306 | 256 |
| Library | 335 | 291 |
| Pond | 311 | 332 |
| Castle | 367 | 352 |

### Portrait check

430 × 932 CSS pixels, DPR 2. The optional test counts the GL calls across all passes for eight frames after six settling frames. The two quality modes use the same save fixture. The 11 figures include Zoe.

| Low | High |
|---|---|
| ![Portrait Low](.review/toy/low-hub.jpg) | ![Portrait High](.review/toy/high-hub.jpg) |

| Location | Low draws / fps | High draws / fps |
|---|---:|---:|
| Plaza | 162 / 1.4 | 266 / 0.9 |
| Library | 142 / 1.5 | 237 / 0.9 |
| Pond | 152 / 1.4 | 289 / 1.2 |
| Castle | 169 / 1.3 | 290 / 0.9 |

Low rendered 484,825 pixels and High rendered 901,710. Some High samples overlapped local tests. Treat these rates only as diagnostic observations. The test reports real GL calls, including the shadow and bloom passes that the existing main-scene counter misses.

All 75 local Node test scripts passed including 354 clipvoice assertions. Both rendering checks passed with all 11 figures and zero GPU readbacks. An early development build failed to render because of a missing Three import. The corrected production assembly passed with Vite’s warning for a chunk over 500 kB.

### Reproduce

From `starlight-quest/`, run `node tools/assemble-site.mjs` and the following with Playwright available locally. Set `CHROMIUM_PATH` to the system executable if using SwiftShader. Set `SHOTS` to save images.

```sh
for f in tests/*_check.mjs tests/soundscape.mjs; do node "$f" || exit 1; done
RENDER_CHECK=low node tools/iphone_check.mjs
RENDER_CHECK=high node tools/iphone_check.mjs
```

## Remaining gaps

Full-scene reflections, true scattering, articulated limbs and volumetric clouds would need more rendering work. The figures still move as toys. The outer lands inherit the new lighting and camera but retain most of their existing scenery. The sky plays a supporting role from above. Check sustained Safari performance before expanding those details. If High stutters, compare Low on the same route and profile the reflection and lens passes first.

## Fernando's Safari check · 105 seconds

Preview storage is separate from the live game. Use Auto first.

- **0–20 s** Start, walk across the plaza and turn quickly. Check Zoe's face, the outline of the trail on light tile and camera steadiness.
- **20–40 s** Open the map and fly to Sunflower Meadows. Walk by the pond. Check the frame rate by feel near the flowers. High shows reflections and Low keeps the shimmer.
- **40–75 s** Tap the princess, listen, start a question and try a gentle retry. Check that the speaker, labels and feedback remain sharp, then answer correctly.
- **75–105 s** Pause, change an available wardrobe color and resume. Confirm the current round and stars. Return to the world and check Zoe's outfit. Note the phone model and any stalls before deciding whether to merge.
