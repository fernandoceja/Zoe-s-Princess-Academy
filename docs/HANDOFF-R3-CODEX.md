# Starlight Quest • project handoff

This is the current guide at the original Round 3 handoff path. For the historical plan, see this file at `0e57dea`. That plan has been superseded.

[Starlight Quest](https://play.zoebonanza.com/starlight-quest/) is an offline-capable HTML/Three.js exploration and learning game for Fernando’s daughter Zoe, age six, first grade. Walk, meet princesses, practice gently and collect stars. The site root redirects here. Work in [fernandoceja/Zoe-s-Princess-Academy](https://github.com/fernandoceja/Zoe-s-Princess-Academy), under `starlight-quest/`. Leave Princess Academy and unrelated files alone unless Fernando explicitly asks. Commands below start at the repo root.

## First five minutes in a fresh coding thread

1. Prove you have the correct checkout. If absent, run `git clone https://github.com/fernandoceja/Zoe-s-Princess-Academy.git` in a coding environment and enter the clone. Preserve existing work. Check pending PRs and start an approved change on a new branch from fetched main.

```sh
git rev-parse --show-toplevel
git remote get-url origin
git status -sb
git fetch origin main
git log -8 --oneline FETCH_HEAD
git show FETCH_HEAD:starlight-quest/sw.js | grep '^const CACHE_VERSION'
gh pr list --state open
# Once scope and browser access are confirmed, choose a unique branch name.
# git switch -c your-branch FETCH_HEAD
```

2. Check the live service worker directly, outside browser caches. Verify the root redirect too.

```sh
curl -fsSL https://play.zoebonanza.com/ | grep 'starlight-quest/'
curl -fsSL -H 'Cache-Control: no-cache' https://play.zoebonanza.com/starlight-quest/sw.js | grep '^const CACHE_VERSION'
```

3. **Prove live WebGL before game work.** Open production in a real browser with a disposable profile. Start Adventure, finish or skip the tutorial, walk, open Kingdom Map and visit Whispering Library. Capture a screenshot showing Zoe, scenery and a changed viewpoint. A title, HUD, moving counters or successful context creation alone can hide a blank canvas. Check console errors and the renderer. If WebGL is unavailable (for example `GL_RENDERER = Disabled`), **stop and report the exact blocker. Never merge blind.** A rendered SwiftShader session can verify visuals and interaction. Label it as software rendering.

## Verified game history • 2026-12-19 UTC

| Merged PR | Commit | Change | Service worker |
|---|---|---|---|
| #166 | `534ed27` | Painted paths, gentler stops, clearer quest progress | `v66-20261216` |
| #167 | `2a066a5` | Living Toy Kingdom diorama and Node 22 Firebase preview | `v67-20261216` |
| #168 | `a207fa7` | Free roam, touch, quest exits and recovery | `v68-roam` |
| #169 | `6e9d8f1` | Bird’s-eye map of all ten lands | `v69-sky` |
| #170 | `d74b900` | Node 20 → 22 for Firebase live, Pages and test jobs | `v69-sky` |
| #171 | `0e57dea` | Belle’s living toy book garden, poses, surprises and reward flights | `v70-workshop` |

Both #171 main deployments succeeded. The live worker returned `v70-workshop`, browser Cache Storage contained `starlight-quest-v70-workshop` and refresh loaded `app/index-LdUx7a93.js`. Its SHA-256 matched the assembled showcase bundle. Recheck browser storage with `await caches.keys()` in the game tab and the script name in Network after refreshing. Check release status with `gh pr view 171 --json state,mergeCommit`, and `gh run list --commit "$(git rev-parse FETCH_HEAD)"` after fetching main. Use the actual new PR number and merge SHA when checking a later release.

## Where to work

File paths in this section are relative to `starlight-quest/`.

- `src/App.tsx` connects the React shell to the engine through `src/engine-core.js`. Look in `src/components/` for HUD, quests and KingdomMap. `js/world.js` builds the scene, characters and hit targets. `js/skyview.js` borrows the paused scene and camera. `src/fx/worldfx.js` controls quality and lighting. `src/fx/navfx.js` handles navigation effects and gems.
- Belle’s reference implementation lives in `js/library.js` and `js/toyWorkshop.js`. Try the spotted mushroom, gold bell and spinning flower. Keep princesses, treasure and movement gestures ahead of scenery taps. `src/fx/RewardFlight.tsx` observes totals. Award logic stays independent of animation. Matched images are in `.review/showcase/`.
- `js/quests.js` defines the princess order. Respect existing `js/save.js` data and device-local progress. The engine integrity check protects files with `tests/fixtures/engine-sha256.json`. Investigate differences first. Only for an intentional approved engine edit, run `node starlight-quest/tests/engine_untouched_check.mjs --write`, inspect the fixture diff and rerun tests. Never regenerate to hide unexplained differences.

## Build and test

Use **Node 22** like all four workflows. Firebase CLI 16 requires Node 22+ and rejected 20.20.2. The shell package has no `npm test` script. For development run `npm ci` then `npm run dev` in `starlight-quest/` (Vite port 5173). Use the assembled site for production checks.

Check `node -v` first. Node 24.22.3 rejected the syntax flag below. If Node 22 is missing, save the next block to a temporary shell script outside the checkout and run it from the repo root with `npm exec --yes --package=node@22 -- bash /path/to/script.sh`. This does not add a project dependency.

The following includes the install, build and syntax commands from `.github/workflows/starlight-tests.yml`. The loop runs the broader local suite, including checks outside CI. Always verify clipvoice separately.

```sh
set -e
for f in starlight-quest/js/*.js starlight-quest/sw.js; do
  node --experimental-default-type=module --check "$f"
done
node starlight-quest/tests/engine_untouched_check.mjs
node starlight-quest/tests/savecontinuity_check.mjs
(
  cd starlight-quest
  npm ci
  npm run build
)
node starlight-quest/tools/assemble-site.mjs
node starlight-quest/tests/buildprecache_check.mjs
node starlight-quest/tests/bundle_check.mjs
node starlight-quest/tests/clipvoice_check.mjs
for f in starlight-quest/tests/*_check.mjs starlight-quest/tests/soundscape.mjs; do
  node "$f"
done
```

The assembler itself repeats install and build, recreates `_site/`, copies the built shell and writes hashed asset URLs into the output worker. Never hand-edit generated files. Serve with `python3 -m http.server 8080 --bind 127.0.0.1 --directory _site` and open `http://127.0.0.1:8080/starlight-quest/`. Check package scripts and workflows again when tooling changes.

## Browser and performance gates for game changes

Play production **before coding** and the latest live Firebase preview **after changes**. Use ordinary controls, including random taps and wrong answers. Attach matched before/after screenshots to the PR and describe what you actually did, felt and saw. Code review, automated tests and debug teleports alone cannot satisfy this gate.

1. Walk in all directions with the crown, drag and tap off path, go away from the objective and push the visible boundaries. Check portrait and landscape, legibility and recovery.
2. Talk to a princess, answer wrong and right, retry and leave mid-quest. Check voice, muted clues, reward feedback and counters.
3. Try Today’s Star, Walk and Fly. Enter bird’s-eye, drag and pinch, select a land, travel, re-enter and go Back to Zoe. Verify her location and progress.
4. Pause, try wardrobe and resume. Reload and verify progress. Exercise any changed features specifically, including Low and Reduce Motion.

Target **30+ fps on Fernando’s iPhone Duo in Safari**. Low must stay smooth. Report matched **before and after** ground and aerial draw calls, resolution, quality, renderer and any measured FPS. Include transitions. Preserve aerial performance. Aim for Toy Story craft through baked lighting, contact decals, merged geometry, instancing and pooled, capped particles. Exclude screen-space reflections, SSAO, full-resolution bloom, depth of field, multiple shadow-casting lights, large transparent particle clouds and cloth simulation.

### Showcase draw calls

Recorded 2026-12-18 UTC during #171 development, checked against the saved profiling outputs on 2026-12-19. These are local Chromium SwiftShader WebGL calls per frame, including extra passes. The showcase samples precede the final HUD spacing adjustment. The table uses peak values from each sample.

| View | #170 Low | #171 Low | #170 High | #171 High |
|---|---:|---:|---:|---:|
| Plaza (0, 4) | 161 | 162 | 268 | 269 |
| Belle approach (0, −16) | 152 | 165 | 269 | 292 |
| Inside Library (0, −21) | 144 | 157 | 262 | 285 |
| Bird’s-eye from Library | 140 | 139 | 207 | 207 |

The #169 preview peaked at 233 including transitions on a different 430×846 / 846×430 run. A still map stops drawing. A single settled frame cannot establish peak cost.

To reproduce, use Playwright and Chromium installed outside the game. From the repo root after assembly, run `RENDER_CHECK=low node starlight-quest/tools/iphone_check.mjs` and repeat with `high`. Set `CHROMIUM_PATH` and `NODE_PATH` if needed. This is a ground smoke test. For the matched profile, adapt its browser harness in a temporary file.

- Use touch emulation at 700×520 CSS px, DPR 0.72, `?fxdebug`, `tests/fixtures/save-v1.json` in localStorage key `zoe-starlight-quest-v1`, `zsq_tutorial_seen_v1=1` and `zsq_quality_v1` set to `low` or `high`. Use an isolated test profile only.
- Before app startup, count WebGL2 `drawArrays`, `drawElements` and both instanced variants between animation frames as in the harness. A renderer counter can reset between passes. After starting, use `window.__zsqFx.teleport(x,z)` at each point above. Sample the last five of 17 frames per point.
- From the last point open Kingdom Map → Bird’s-eye. Capture the maximum while `.zsq-sky` exists through entry and 1.5 seconds after the pins reach full opacity. Repeat identically on main and the proposed build. Report variation from moving objects, daily finds and camera position.

**Open evidence gap.** Fernando reported approving #171 on his Duo preview. There is no sustained physical Safari FPS trace. SwiftShader timing cannot validate that target. The full agent preview run for #171 was interrupted before handoff. The release is merged and live. The next two approvals covered Sunflower Meadows and Frostfall Peaks. Wait for Fernando before another rollout.

## Scope and release contract

- Pitch new ideas first. Fernando picks the scope. Protect quests, questions, voices, princess dialogue, wardrobe and unlocks, save format, free-roam boundaries, hosting and routes unless explicitly approved. Use original assets. Keep play calm, accessible and offline-capable, with no external runtime services, trackers, accounts, chat or purchases. Use generous labeled controls and gentle retries. No punitive failures, falls out of the world or losing Zoe.
- For game changes bump `CACHE_VERSION` in `starlight-quest/sw.js` and keep precache URLs and import stamps consistent. Docs-only changes leave the game cache alone. Review the diff and push a focused branch. Open a draft PR. The same-repo Firebase preview workflow comments a URL. Append `/starlight-quest/` and verify it points at the latest PR commit.
- Run the full local suite, clipvoice and production build. Require **all** GitHub checks to pass (`gh pr checks NUMBER --watch`). Expect `test`, `shell`, `build_and_preview` and `Deploy Preview`. Confirm live play and screenshots for game changes. If any gate fails, **do not merge**. Report the exact failed step and error. Respect any explicit draft-only or phone-test hold.
- For Fernando-approved scope with every applicable gate green, mark ready and squash-merge the tested head. Use `gh pr ready NUMBER` then `gh pr merge NUMBER --squash --match-head-commit "$(git rev-parse HEAD)"`. Never push directly to main. Check `gh pr view NUMBER --json state,mergeCommit` and `gh run list --commit SHA`. Both `.github/workflows/pages.yml` and `firebase-hosting-merge.yml` deploy on main. Verify both finish successfully.
- Recheck live `sw.js`, refresh the actual game and verify the change and active cache in browser storage. Report PR number, merge SHA, cache, ground and aerial draw calls, refresh result and any device limits. Flag any deployment failure verbatim.
- **Every PR changing baseline facts, including cache, draw calls, commands or rules, updates root AGENTS.md and this handoff in the same PR.** Date observations, distinguish measured results from goals and explain how to repeat them.

## Sunflower Meadows • 2026-12-19 UTC

PR #173 (`89e5660`), verified live with `v71-sunwheel`, extends the workshop to Rapunzel only. Look in `js/sunwheel.js` for the close-only window boxes and three chime toys. The spinning sun, hopping bee and pouring can use the scenery tap handler. Keep the original secret sunflower separate. The boxes bounce with Rapunzel's existing celebration. The arm and curtsy timers belong to each princess individually. Low skips the gilded seeds. The fence is one baked mesh with the same collider positions. No new light or screen pass.

Repeat the showcase profile above with the same fixture and a fixed browser clock (2026-10-27 noon), using the meadow approach (0,16), then inside (0,21). For repeatable placement seed browser Math.random at 171 before startup with the 32-bit recurrence (1664525 × seed + 1013904223) modulo 2³², divided by 2³². Start counting aerial frames on entry to .zsq-sky, including the initial ground-to-sky transition, through 1.5 s after the pin board reaches opacity 1. These peaks are specific to this route. Do not compare them directly to Library peaks or infer device FPS from software rendering.

Matched peak WebGL calls per frame, including extra passes, on local Chromium SwiftShader at 700×520 CSS px and DPR 0.72. Main was 8525e97, PR #173 game bundle was 45066a4. See `starlight-quest/.review/sunwheel/` for Low screenshots from inside. The map retains flower heads and skips the two tiny stalk and seed-centre batches. Timing can move the transition peak by a few calls.

| View | Main Low | #173 Low | Main High | #173 High |
|---|---:|---:|---:|---:|
| Approach | 144 | 152 | 266 | 281 |
| Inside | 159 | 167 | 294 | 309 |
| Bird’s-eye entry | 254 | 253 | 254 | 252 |

Node 22 local checks passed (32 syntax files, 78 distinct test scripts including 354 clipvoice checks, both production builds, 168 source precache entries and 3 shell files). No device FPS claim.

## Frostfall Peaks • 2026-12-19 UTC

Cache `v72-frostwork` adds Elsa's greeting and curtsy and a painted music chalet. In `js/frostwork.js`, the penguin hops, the cocoa mug tilts and the gold snowflake spins. Each plays its own notes through the existing scenery hook. The original paired crystal secret stays separate. The chalet and firs bounce on Elsa's celebration, disappear when Zoe walks behind them and add no colliders. Low omits the gold baubles. Bird’s-eye hides the close-only props, drifting snow, six small scenery props and floating crystals, retaining one combined mountain mesh. No new lighting or post-processing pass.

Repeat the Sunflower Meadows protocol above from main `89e5660` and the proposed build, changing only the route to (16,0) then (21,0) and entering bird’s-eye from there. Use the same 700×520 touch viewport, DPR 0.72, fixed date, seed, last five of 17 frames and full entry window. Compare route-specific peaks, including intermediate frames. SwiftShader timings cannot establish 30 fps on the Duo.

Matched peak calls per frame on local Chromium SwiftShader, game commit `42795f5` in #174. See `starlight-quest/.review/frostwork/` for the matched Low interior screenshots.

| View | Main Low | #174 Low | Main High | #174 High |
|---|---:|---:|---:|---:|
| Approach | 144 | 147 | 261 | 264 |
| Inside | 118 | 125 | 217 | 230 |
| Bird’s-eye entry | 173 | 162 | 199 | 191 |

Node 22 passed 33 syntax checks, 79 unique local scripts including 354 clipvoice checks, both production builds and precache verification (169 source entries plus 3 shell files).

## Performance pass • 2026-12-19 Pacific

Verified production #174 (`1645c16`, `v72-frostwork`, `app/index-BxtrGzM5.js`) by walking and flying to the Library. Candidate `8ca8bfc` uses `v73-batches` and `app/index-CPC7Z6mR.js`. Fernando owns the physical Duo verdict and merge. Do not merge or deploy this candidate on his behalf.

Repeat the Frostfall protocol immediately above on both assembled sites. Chrome 157 WebGL2 via ANGLE SwiftShader, touch 700×520 at DPR 0.72 (504×374 drawing buffer), October 27 2026 browser-local noon, seed 171, same save. Count the four WebGL draw methods across all passes; measure `useProgram` the same way. The table shows peak draw calls/frame, including the full bird’s-eye entry, not a settled map frame.

| View | #174 rerun Low | Candidate Low | #174 rerun High | Candidate High |
|---|---:|---:|---:|---:|
| Approach (16,0) | 147 | 136 | 266 | 246 |
| Inside (21,0) | 125 | 116 | 230 | 213 |
| Bird’s-eye entry | 167 | 159 | 191 | 176 |

The historical #174 peaks above are not overwritten: floating objects and how many intermediate camera positions fall between frames vary. This rerun differed by +2 High approach and +5 Low entry. No Safari FPS inference from software timing.

- `src/fx/scenery.js` instances matching lawn patches, path ribbons, castle turrets and roofs, and culls whole sparkle pools only when all current points miss the camera. `worldfx.js` uses a single double-sided pass for flat talk stars and reuses world transforms for bloom. `navfx.js` reuses idle poses and skips unchanged path gem matrices under Reduce Motion. No hash-locked changes.
- With the same fixture on High + Reduce Motion at (21,0), wait 30 frames, then use Three’s `observe` devtools event to count world scene `updateMatrixWorld` calls and the change in `zsq-path-gems.instanceMatrix.version` over ten frames. World traversals fell from 30 to 10 and idle updates to the 4,096-byte matrix buffer (39 gems) from 10 to 0. Fewer JS traversals, graphics submissions and buffer writes should help mobile CPUs; the 30+ fps target still needs a sustained physical test.
- Vite 8.3.8 patches [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7). `src/three.js` narrows the r160 namespace passed to builders; add new Three symbols there. `vite.config.js` separates the intact shader table, Three, world, portraits and React using static imports. No on-demand network dependency. `node starlight-quest/tests/performance_check.mjs` after assembly checks shader equality, symbol coverage, the 500,000-byte chunk budget, batching and culling.
- Sum file lengths in the assembled game (`app/*.js`, then all `app/` plus `index.html`). JS: 1,811,138 → 1,672,957 bytes (one → seven files, largest 402,985); shell: 1,854,530 → 1,716,798. Per-file Node `gzipSync` totals: JS 720,961 → 684,939; shell 730,794 → 694,882. Summing distinct precache URLs with query stamps stripped for lookup and `./` counted as an index response gives 14,350,279 → 14,212,996 bytes. The assembled `starlight-quest/` subtree including sources/tests is 5,747,628 → 5,623,415 bytes.
- Node 22.24.0: 33 syntax checks, 80 unique local scripts, 354 clipvoice checks, both production builds, 169 original precache entries plus 9 shell files (177 distinct URLs) and zero npm audit findings. On refresh check **all** `app/` assets and cache `starlight-quest-v73-batches`, not only the entry script.

## Glass Slipper Village • 2026-12-19 Pacific

Verified #175 on main (`5c7d419`, live worker and Cache Storage `v73-batches`). Walked all seven remaining lands. The four cottages beside Cinderella let us trade separate wall, roof, door and window draws for one baked wood batch per cottage. #176 (`d2062bb` game code, `v74-slipper`, `app/index-fOhMaD1Y.js`) uses the existing lights and workshop finishes. The approach wave poses the arm inside its existing mesh. On return from interaction she dips and the three toys bounce. Try the swinging bell near the path, hopping mouse and spinning pumpkin coach around the cottages. The clock secret stays separate. Shared contact shadows, movement, rewards and the engine fixture are unchanged.

Repeat the #175 fixture and five-frame peak protocol above with both assembled sites. For the village mirror the X coordinates west and enter bird’s-eye from inside. For the control repeat east. Chrome SwiftShader, 700×520 DPR 0.72, all passes. Values are Low / High. Compare within each route because different scenery fills the camera.

| View | #175 rerun | #176 | Change |
|---|---:|---:|---:|
| Village approach (-16,0) | 161 / 285 | 149 / 264 | −12 / −21 |
| Village inside (-21,0) | 169 / 300 | 153 / 266 | −16 / −34 |
| Village map entry | 222 / 211 | 199 / 199 | −23 / −12 |
| Frostfall approach | 136 / 244 | 136 / 244 | 0 / 0 |
| Frostfall inside | 116 / 213 | 116 / 213 | 0 / 0 |
| Frostfall map entry | 156 / 176 | 156 / 168 | 0 / −8 |

Against the published #175 Frostfall values above the changes are 0 / −2, 0 / 0 and −3 / −8. Entry peaks vary with frame timing. No Safari FPS inference. See `starlight-quest/.review/slipper/` for matched Low interiors. The foreground cottage can partly hide the bell from the path.

Node 22.24.0 passed 80 existing scripts plus `tests/slipper_check.mjs` (tap isolation, single batches, gesture and calm resets), 354 clipvoice checks, syntax, both builds and precache. Fernando checks physical Duo Safari after deployment. Wait for his go before another land.

## Royal Hall • 2026-12-19 Pacific

Checked main #176 (`db1bd62`) and live `v74-slipper` before work. #177 game head `9624a27` uses `v75-royalhall` and `app/index-DTq7Z6-D.js`. One room only. The Tea Room, Dressing Room and Star Gallery each require Fernando’s separate go after the Duo review.

- Walk northwest from the plaza to the front of the gold-trimmed doors and tap the handles or Go inside. The wishing star remains a separate toy. No auto-entry. Exit by tapping the sun, walking across it or pressing Outside. There is a 1.15 s cooldown. Intentional reload behavior is the usual outdoor spawn.
- `src/fx/hall.js` uses the normal input and the engine’s pause and resume API. The same WebGL renderer draws one orthographic scene. The door uses CSS over a paused backdrop. Keep resume on the next animation frame because it submits a draw synchronously. An earlier draft combined the last hall render and the first outdoor one into 160 Low calls.
- `src/fx/hallArt.js` batches each static finish and gives moving toys their own meshes. Zoe shares outfit materials and has her own skin geometry for waving. The star sockets use the existing completed-land count. The mirror opens the existing wardrobe. No new save fields, awards or engine hashes. A cached playset can be reused until quality or completion count changes.
- `src/flow/hallWalk.js` contains the interior-only movement limits and tap centers. Sit by tapping the throne, tap the crown to march, then tap the seat again or move. Try the trumpet on the left, the chandelier, the knight on the right and the teapot. Back to Zoe keeps the hall position. Selecting travel releases the room for normal navigation.
- Node 22.24.0, 82 unique scripts including `tests/royalhall_check.mjs`, clipvoice 354/354, 44 JS syntax checks including FX and hall helpers, both production builds and precache (169 source entries plus 9 shell files). No engine fixture changes.

### Royal Hall profiling

Use the #175 browser instrumentation above with the phone-size settings from `tools/iphone_check.mjs` (430×932 CSS, DPR 2, fixed Low then High, no reduced motion). Count four WebGL draw methods over each whole animation frame. With the same fixture, seed and clock, wait six frames and take the next eight at (0,4), (−11.5,2) and (−11.5,−1.7). Tap Go inside, sample the door overlay and idle scene separately. Tap throne, let the climb finish, reset the peak, tap crown then teapot for overlapping effects, sample the march and exit using Outside. The paused sky view uses the outdoor map. Do not infer Safari FPS from Chromium SwiftShader.

| Peak draws per frame | Low | High | Budget Low / High |
|---|---:|---:|---|
| Plaza | 147 | 244 | #176 smoke reference 148 / 245 |
| Castle approach | 140 | 243 | #176 smoke reference 143 / 252 |
| Outside, doors | 136 | 236 | — |
| Door overlay | 21 | 21 | ≤148 / ≤245 |
| Hall idle | 21 | 21 | 75–105 / 120–165 |
| Seated parade and tea | 25 | 25 | ≤130 / ≤210 |
| Leaving, including resumed world | 136 | 236 | ≤148 / ≤245 |

Measured on `81eee6f`. The following game commit only moved the indoor location label out of the map locator, which short landscape layouts hide. Counting the exterior frame immediately before entry also gives 136 / 236 on the phone route. A separate 700×520 DPR 0.72 Low check on the earlier build reached 157 outdoors at the door. Do not substitute a wide outdoor frame for an indoor transition. No additional cuts were needed. Low trims crystal drops and parquet detail in the same batches. No GPU readbacks detected by the harness. Use sustained Duo Safari play for the 30 fps verdict.

The matched outdoor approach and Firebase room, wave, knight, parade and map screenshots are in `starlight-quest/.review/royalhall/`. The portrait shot is from the local phone profile. Live Low completed ten entries, including both door tap methods, all three exit choices, Back to Zoe, flight to Cinderella and an outdoor reload.

## Royal Tea Room • 2026-12-19 Pacific

Verified fetched main #177 (`d07cf01`), the root redirect, production worker and browser storage `v75-royalhall`, a crown walk and a flight to Whispering Library in rendered 3D before editing. The 82 baseline scripts and 354 clipvoice checks passed. The local candidate (`7314732`, `v76-royaltea`, `app/index-Cm0O46h1.js`) adds just the Tea Room. Fernando decides on release after testing the preview. Never merge or deploy this candidate on his behalf. Wait for separate approval before another room.

- In the Hall walk left along the front lane to the teacup sign, tap the sign or press Tea Room. The original tea set has moved into the Tea Room. Walk right to the star sign or tap it or Royal Hall to go back. The sun and Outside go straight outdoors from either room. Back to Zoe preserves the room and position. Travel releases the interior; reload starts outdoors.
- `src/fx/hall.js` pauses outdoor play throughout both rooms. It glides the camera and switches the visible group at the midpoint, sharing one renderer, doll, contact shadow and light rig. Reduce Motion switches immediately. `src/flow/hallWalk.js` keeps Zoe on the front arc so she cannot vanish behind a chair. No changes to the outdoor limits or engine fixture.
- `src/fx/teaArt.js` paints strawberry wallpaper and lace locally and batches fixed pieces by finish. `src/fx/teaParty.js` poses three stitched toys. Tap guests to sip, the pot to pour, the stand to spin, and the cupcake repeatedly for rabbit nibbles, two teddy bites and a mouse-sized surprise. The bell animates a single reusable star batch. Low uses 20 instead of 36 stars, a smaller lace texture and fewer trim pieces. No progress, save or reward changes.
- Node 22.24.0: 83 distinct scripts including `tests/royaltea_check.mjs`, 354/354 clipvoice, both builds and precache (169 source entries and 9 shell files). For the expanded **69** syntax checks, run the syntax loop above with `starlight-quest/js/*.js starlight-quest/sw.js starlight-quest/src/*.js starlight-quest/src/fx/*.js starlight-quest/src/flow/*.js`.

### Tea Room profiling

Repeat the #177 phone protocol on both assembled builds (Chrome 157 ANGLE SwiftShader, 430×932 CSS, DPR 2, buffers 473×1025 Low and 645×1398 High, same clock, fixture and seed). Include the last outdoor frame going in. Take 12 idle frames and 20 after sitting and tapping the crown (also tap the old teapot on main). Stand, tap the teacup sign on the candidate and sample through 30 frames after the Royal Hall button appears, then 12 idle frames. Tap bell, dessert stand and pot together and count 24 frames. From the Hall on main and Tea Room on the candidate open the map, count bird’s-eye through 1.5 seconds after pin opacity reaches 1, return to Zoe and take 12 frames from Outside. Values are peak calls/frame, Low / High. No Safari FPS inference; the 30+ fps target needs sustained physical Duo play.

| View | #177 rerun | Tea Room | Budget Low / High |
|---|---:|---:|---|
| Plaza | 147 / 244 | 147 / 244 | — |
| Castle approach | 143 / 246 | 140 / 243 | — |
| Entry including exterior | 136 / 236 | 136 / 236 | ≤148 / ≤245 |
| Hall idle | 21 / 21 | 20 / 20 | 75–105 / 120–165 |
| Seated parade | 25 / 25 with pour | 23 / 23 | ≤130 / ≤210 |
| Passage | — | 32 / 32 | ≤148 / ≤245 |
| Tea Room idle | — | 32 / 32 | 85–115 / 135–180 |
| Bell, stand and pour | — | 34 / 34 | ≤130 / ≤210 |
| Bird’s-eye entry | 151 / 171 | 151 / 171 | preserve |
| Return including exterior | 136 / 236 | 136 / 236 | ≤148 / ≤245 |

Both indoor idle counts are below the planning ranges. No budget overruns or additional cuts. Outdoor approach variation is not a claimed improvement. The profile counted no page WebGL readbacks; Chrome logged its own ReadPixels performance warnings on both builds.

## Royal Dressing Room • #180 • 2026-12-20 UTC

Fernando accepted #179 on the physical Duo. Verified remote main 01ef734, production v76-royaltea, 83 local scripts, 354 clipvoice checks and a rendered walk to the Hall plus a flight to Belle before editing. #178 is closed and superseded. The Dressing Room game commit 74ee8e7 uses v77-dressing and app/index-Ddrjo0P3.js.

Walk right along the Hall’s front lane, tap the pearl mirror or use Dressing Room. The Wardrobe shortcut now lives in this room and opens the existing collection. Tapping the little dresses swaps only the indoor clone’s satin material. Leaving the room drops the preview. Mirror, tiara box, slipper shelf, stool and bell are toys with no rewards. Walk left to the star, tap it or use Royal Hall. The sun threshold and Outside go outdoors. The map keeps the castle marker, Back to Zoe preserves the room, Fly releases the playset and reloading indoors starts outdoors.

### Matched draw calls

Repeat the #179 phone setup on the assembled site with motion enabled. Count all four WebGL draw methods over whole frames. Sample eight settled Hall frames, tap the mirror at (386,539), count through 30 frames after Royal Hall appears and take 12 idle frames. Tap teal, jewelry, slippers, mirror and bell at (103,364), (102,476), (363,398), (244,350), (341,476). Count at least 24 frames. Repeat after sitting at (244,464) for 18 frames, then open the map and sample bird’s-eye through 1.5 s after pins reach opacity 1.

| Peak calls/frame | Low | High | Low / High budget |
| --- | ---: | ---: | --- |
| Plaza | 147 | 244 | #179 was 147 / 244 |
| Hall | 20 | 20 | #179 was 20 / 20 |
| Glide | 20 | 20 | One tray visible |
| Dressing Room idle | 17 | 17 | 85–115 / 135–180 |
| Bell plus other effects | 22 | 22 | ≤130 / ≤210 |
| Same while seated | 23 | 23 | ≤130 / ≤210 |
| Bird’s-eye entry | 148 | 171 | #179 was 151 / 171 |

For the matched outdoor comparison use (0,4), (−11.5,2), (−11.5,−1.7) with six settling and eight sample frames each. Enter the Hall, tap the Tea sign on production or the pearl mirror on the candidate, wait 16 frames after Royal Hall appears, then open bird’s-eye. Approach was 140 / 246 before and 140 / 243 after, door 136 / 236 on both. For aerial entry the #179 production rerun measured 148 / 171. A separate candidate run skipping the intermediate approach and opening the map during the seated party reached 186 / 171. Peaks depend on the frames sampled. No changes to aerial rendering or outdoor code.

Static scenery is batched by finish. One party mesh holds 16 stars on Low or 32 on High. No extra cuts. Chrome SwiftShader is a draw-call check only. Check sustained 30+ FPS, tap comfort at the jewelry box beside the exit sign, and chime timing on Duo before considering another room.

### Checks

84 distinct tests including dressing_check.mjs, 354 clipvoice checks, 70 JS syntax checks using the #179 globs, unchanged engine and both builds. Firebase preview evidence in starlight-quest/.review/dressing/ includes the matched Hall views, toys, return and map. Portrait shots come from the local profile. Wait for Fernando’s Duo verdict and explicit go before Star Gallery.

## Star Gallery • #181 • 2026-12-20 UTC

Fernando accepted the Dressing Room on Duo and authorized only the final Play Castle room. Verified main 9c29014 and live v77-dressing, a rendered castle walk and flight to Belle, 84 baseline tests and 354 clipvoice checks. The Gallery uses v78-gallery, game head 2706ca1, app/index-BdfsbAV7.js. This completes the four-room scope.

Tap the right-hand star window in the Hall or press Star Gallery. The two portraits twinkle, the telescope brings a star close, the globe spins with its satellite and the bell starts a paper-star celebration. No progress or rewards. A fresh visit clears the toy timers. Walk left to the star sign or use Royal Hall. Outside and the sun leave the castle. Back to Zoe retains the room, Fly leaves it and indoor reloads start outdoors.

### Matched peak draw calls per frame

Repeat the #180 phone profile on v77 production and the assembled candidate, 430×932 CSS pixels, DPR 2, fixed Low then High, October 27 noon, seed 171, same fixture, motion enabled. Count all four draw methods per frame. Use the three outdoor positions above, six settling and eight sample frames each. Enter the Hall, sample eight frames, tap the mirror, wait 16 frames after Royal Hall appears and enter bird’s-eye through 1.5 seconds after pins reach opacity 1. On the candidate return to Zoe, check Tea Room and go back to the Hall. Measure Star Gallery through 30 frames after Royal Hall appears, then 12 idle frames. Tap both portraits, globe, telescope and bell at (83,321), (347,321), (340,426), (94,425), (290,491) and sample for at least 24 more frames.

| View | v77 Low / High | v78 Low / High | Budget Low / High |
| --- | ---: | ---: | --- |
| Plaza | 147 / 244 | 147 / 244 | preserve |
| Approach | 140 / 243 | 139 / 243 | preserve |
| Door | 136 / 236 | 136 / 236 | preserve |
| Hall | 20 / 20 | 20 / 20 | preserve |
| Tea Room (prior documented reference) | 32 / 32 | 32 / 32 | preserve |
| Dressing Room | 17 / 17 | 17 / 17 | preserve |
| Bird’s-eye entry | 148 / 171 | 148 / 171 | preserve |
| Gallery glide | — | 20 / 20 | one visible room |
| Gallery idle | — | 16 / 16 | 85–115 / 135–180 |
| All Gallery effects | — | 20 / 20 | ≤130 / ≤210 |

Profiled on 6841773. The only subsequent game change moved the Gallery camera focus for aspect ratios above 0.77 to clear the pause controls. The phone profile uses 0.46. No page readbacks or extra cuts. The one-call approach variation is not a claimed optimization. SwiftShader cannot establish sustained 30+ FPS on Safari.

85 distinct tests including gallery_check.mjs, 354 clipvoice checks, 71 JS syntax checks, engine unchanged and both builds passed. See starlight-quest/.review/gallery/ for production Hall, Firebase preview landscape and local phone profile images. On Duo check short-screen tap comfort, chimes, glide and sustained play. No further room authorized.

## Seashell Cove #182 · v79-pearl · 2026-12-20 UTC

Started on #181 `e08fa9d` with live `v78-gallery`, 85 passing tests and 354 clipvoice checks. Game commit `8d5fc4e`, entry `app/index-Coz_7AUL.js`. Both builds passed, 86/86 tests including pearl_check, 72 syntax checks and 354/354 clipvoice. Engine fixture unchanged.

Ariel's open sand had room for a pair of painted pearl fans without blocking her path. Baked details share the shore mesh. Warm sunlight and seafoam fill fade locally. Ariel waves and dips, with shared movement, contact shadows, star rewards and a temporary flower texture on the pooled trail. Three existing play props have their own tunes and resetting reactions (opening pearl clam, spinning starfish, sidestepping crab). The ordered shells puzzle stays separate. No changes to progression, saves, boundaries, other showcase lands or castle rooms.

| Peak WebGL calls | Low v78 → v79 | High v78 → v79 |
|---|---:|---:|
| Village control | 148 → 148 | 262 → 251 |
| Approach | 114 → 113 | 211 → 213 |
| Inside | 108 → 107 | 201 → 198 |
| Quest celebration | 84 → 88 | 160 → 164 |
| Bird’s-eye transition | 285 → 278 | 278 → 278 |
| After return (19,44) | 112 → 113 | 208 → 208 |

Chromium SwiftShader, 700×520 CSS, DPR 0.72, touch, seed 171 and fixed noon. Matched local production builds with 137 stars and seven lands glowing. Sample the last five of 17 frames at (−21,0), (17,33), (19,43). Track through 1.5 seconds after map pins appear, then return. For celebration use live production vs Firebase preview, four lands glowing, Fly to Ariel, retry a wrong rhyme and finish five rounds. Peak from final Next through reward card. Peaks vary with animation timing. High approach rose two, Low return one and quest celebration four in both modes. Check sustained 30 fps, sound and tap feel on Fernando's Duo.

## Wayfinder Isle #183 · v80-voyage · 2026-12-20 UTC

Starting main #182 `9a0b4d0`, production `v79-pearl`, 86/86 tests and 354 clipvoice checks. Game commit `6c6f257`, entry `app/index-diLRUxGG.js`. Both production builds, 87/87 tests including voyage_check, 73 JS syntax checks and 354/354 clipvoice passed. Engine fixture unchanged.

Moana greets Zoe between carved paddle stands with hibiscus rosettes. Warm key light, lagoon fill and gold rims fade with distance. Baked paint shares the island batch and three moving meshes. Reused movement, contact shadows, star effects and the 24-slot trail with temporary flowers. The rocking striped canoe, calling conch and circling seabird have distinct tunes. All use existing hit targets. No new rewards, saved state or changes to shape stones, quests, voices, routes, boundaries, previous showcase lands or castle rooms.

| Peak calls | Low v79 → v80 | High v79 → v80 |
|---|---:|---:|
| Village control | 142 → 142 | 262 → 251 |
| Approach | 102 → 104 | 186 → 188 |
| Inside | 112 → 115 | 205 → 207 |
| Quest celebration | 90 → 92 | 163 → 169 |
| Bird’s-eye entry, ordinary timing | 289 → 312 | 285 → 285 |
| After map return | 120 → 122 | 215 → 217 |
| Bird’s-eye entry, fixed 100 ms steps | 288 → 288 | — |

Use #175 Chromium SwiftShader touch profiling, 700×520 CSS, DPR 0.72, fixed noon 2026-10-27, seed 171, save-v1 with seven lands glowing. On each assembled build take the last five of 17 frames at (−21,0), (−17,33), (−19,43). Track the transition through 1.5 seconds after full pin opacity, then Back to Zoe and (−19,44). For celebration use live production and Firebase preview with the first five lands glowing and Moana fresh. Fly to Moana, retry one wrong answer, finish all five rounds and measure from final Next through the reward card. Both modes restored 145 stars and six lands after reload.

The first Low transition was 23 calls higher. On live v79 and preview v80 repeat with a browser-only requestAnimationFrame timestamp increment of 100 ms per distinct frame from the open map. The peak matched, with no extra meshes added. The original spike remains a device check along with the six-call High celebration increase. Palms can partially obscure the sail and shell near the flower fence. Both accepted taps there. Fernando checks visibility, sound and sustained 30 fps on his Duo.

## Moonlit Palace Garden #184 · v81-moonrise · 2026-12-21 UTC

Started on #183 `12bd2a1`, live `v80-voyage`, 87 passing tests and 354 clipvoice checks. Game commit `2df5b87`, entry `app/index-DfYfmi76.js`. Both production builds passed, 88/88 tests including moonrise_check, 74 JS syntax checks, 354/354 clipvoice. Engine fixture unchanged.

From the path Zoe can see the pool, fountain and flowers without a tree between her and the toys. The three original touch targets play distinct tunes. The sleeping moon wobbles on the water, glass drops rise and pink jasmine opens. The story lanterns and the quest remain separate. Only the garden layer corrects the flower bed's residual rotation. Baked gold trim, glazed water, petal highlights and arch rosettes share existing meshes. Jasmine waves and bows, the props bounce and the 24-slot trail temporarily draws flowers. Shared movement, shadows and rewards continue unchanged.

| Peak calls | Low v80 → v81 | High v80 → v81 |
|---|---:|---:|
| Village control | 142 → 142 | 262 → 262 |
| Approach | 77 → 79 | 143 → 145 |
| Inside | 74 → 76 | 138 → 140 |
| Quest celebration | 77 → 79 | 142 → 144 |
| Bird’s-eye entry | 114 → 113 | 167 → 167 |
| After map return | 73 → 75 | 136 → 138 |

Repeat #175 profiling in touch Chromium SwiftShader at 700×520 CSS, DPR 0.72, 2026-10-27 noon, seed 171, save-v1 with seven lands glowing. Production and Firebase preview with ?fxdebug, last five of 17 frames at (−21,0), (19,−36), (19,−43). Peak through 1.5 seconds after bird’s-eye pins become opaque. Back to Zoe, then (19,−44). For celebration use six glowing lands, Jasmine fresh, Fly from plaza, one deliberate retry and five story rounds using Ask here between lanterns. Measure final Next through reward card.

All three toys responded from the gate. The fountain spray can reach the HUD from there. The existing hanging star sometimes overlaps Zoe on the central path and Zoe can cover the moon when standing directly on the pool. Step sideways for a clearer view. Check the sight lines, sound and sustained Safari frame rate on Fernando’s Duo.

## Rosewood Glen #185 · v82-rosewood · 2026-12-21 UTC

Starting main #184 `07bf4ec`, production `v81-moonrise`, 88/88 tests and 354 clipvoice. Game commit `480275d`, entry `app/index-GT9fZ2SH.js`. Both builds, 89/89 tests including rosewood_check, 75 syntax checks and 354/354 clipvoice passed. Engine fixture unchanged.

Scouted all three paths on v81. Tiana's tree blocks the landing and Anna's house and puzzle boards screen much of the harbor. Aurora's bird, rose and chimes are visible together. Added a scalloped flower fence, rose arches and a gold-edged welcome pad in the glen batch. Painted moving props use three existing meshes and original reactions. The rose blooms, the bird hops and sings, and the chimes swing. Raised the chimes and their tap and glow together on the existing post, keeping their ground position and clearing the foreground branches. The word signs are untouched. Warm light, wave, bow, prop bounce and a temporary flower texture on the 24-slot trail complement shared movement, contact shadows and rewards. No new state or currency.

| Peak WebGL calls | Low v81 → v82 | High v81 → v82 |
|---|---:|---:|
| Village control | 148 → 148 | 262 → 251 |
| Approach | 101 → 101 | 177 → 177 |
| Inside | 91 → 91 | 161 → 161 |
| Quest celebration | 83 → 83 | 137 → 137 |
| Bird’s-eye entry | 114 → 113 | 164 → 161 |
| After map return | 87 → 87 | 157 → 157 |

Use #175 Chromium SwiftShader touch profiling at 700×520 CSS, DPR 0.72, 2026-10-27 noon, seed 171. On production and Firebase preview with ?fxdebug and seven glowing lands, sample the last five of 17 frames at (−21,0), (36,−19), (43,−19). Peak through 1.5 seconds after full pin opacity, then Back to Zoe and (44,−19). For the quest use the same seven lands, Aurora fresh, Fly from plaza, deliberately miss one naming word and retry, then finish five rounds. Count final Next through the reward card.

Duo checks include sustained Safari frame rate, tap feedback and visibility. At the Fly landing the right edge can crop the outer bells. A few steps in, the whole rack is above the tree. Existing daily finds can take the first tap over scenery. The tests preserve that priority and check each musical reaction separately.

## Firefly Bayou #186 · v83-firefly · 2026-12-21 UTC

Started on #185 main `287c89c`, production `v82-rosewood`, 89 tests and 354 clipvoice. Game head `0427b11`, entry `app/index-OG137aqE.js`. Both production builds, syntax, 90/90 tests including bayouband_check and 354/354 clipvoice passed. Engine lock unchanged.

Tiana's landing cypress became a low topiary in the existing scenery batch. Its collider stays in place. Three raised lily-pad music stands leave a gap in front of Tiana. Miniatures share the existing water lily, turtle and skiff geometry, materials and tap reactions. The lily opens, turtle bobs and skiff rocks. Each plays a separate tune. The original tally board and baskets keep their puzzle. Warm fill, painted trim, wave, bow and the temporary flower texture reuse the existing lighting, movement, shadow, reward and 24-point trail systems. No new state or rewards.

| Peak WebGL calls | Low v82 → v83 | High v82 → v83 |
|---|---:|---:|
| Village control | 142 → 150 | 251 → 253 |
| Approach | 151 → 156 | 291 → 299 |
| Inside | 126 → 131 | 243 → 251 |
| Quest celebration | 112 → 110 | 222 → 222 |
| Bird’s-eye entry | 182 → 182 | 182 → 182 |
| After map return | 132 → 136 | 264 → 270 |

Chromium SwiftShader touch, 700×520 CSS, DPR 0.72, seed 171, 2026-10-27 noon, seven-land save-v1. Use the #175 method with ?fxdebug on v82 production and v83 Firebase preview. Take the peak of the last five of 17 frames at (−21,0), (−36,19), (−43,19), then bird’s-eye through 1.5 seconds after the pins reach full opacity, Back to Zoe and (−44,19). No bird’s-eye spike. The first Low control varied during camera settling. A separate paired repeat peaked at 148 → 144 in the original sample and 153 → 155 in the last six frames after another 25 frames.

Separately, fly to Tiana with zero Tiana shards. Miss one answer, retry, complete five rounds and count from the last Next through the reward card. Reload restores 145 stars and 8/10 glowing lands. Check Low, High, Reduce Motion, map, Back to Zoe and Fly. See starlight-quest/.review/bayou for screenshots.

At the Fly landing and on the boardwalk all three miniatures fit above the phone controls. A daily treasure can claim the first tap over the lily. Once collected the flower responds. Beyond Tiana at the bridge the boat starts leaving the right edge. Fernando checks real Safari frame pacing, tap comfort and sound on Duo.

## Sunny Fjord Harbor #187 · v84-fjord · 2026-12-24 UTC

Starting main #186 `6c32b1d`, production `v83-firefly`, 90/90 tests and 354 clipvoice. Game head `d280180`, entry `app/index-SVDLcYFL.js`. Both production builds, JavaScript syntax, 91/91 local tests including fjord_check and 354/354 clipvoice passed. Engine lock reports zero changes.

Anna’s boathouse and flags screened the dock from the landing. Painted scallops, a gable flower, a gold-edged welcome pad and three striped posts join the existing scenery batch. The launch, gull and brass bell share geometry and tap reactions with the original harbor props. Each plays an existing game sound. Anna waves and bows. The temporary blue flowers use the 24-point pool. Movement, contact shadows and rewards stay shared. No new state or awards. The three sentence flags retain their original puzzle.

| Peak WebGL calls | Low v83 → v84 | High v83 → v84 |
|---|---:|---:|
| Village control | 150 → 144 | 253 → 253 |
| Approach | 132 → 138 | 257 → 264 |
| Inside | 120 → 124 | 243 → 250 |
| Quest celebration | 95 → 104 | 214 → 199 |
| Bird’s-eye entry | 143 → 143 | 160 → 160 |
| After map return | 131 → 135 | 277 → 284 |

Matched Chromium SwiftShader touch profiles on v83 production and v84 Firebase preview, 700×520 CSS, DPR 0.72, seed 171, 2026-10-27 noon, seven-land save-v1. Follow #175 with ?fxdebug and peak calls from the last five of 17 frames at (−21,0), (36,19) and (43,19). Peak through 1.5 seconds after full pin opacity, then Back to Zoe and (44,19). Low village control sampled 144/144/144/144/150 and 144/144/144/144/144, so the lower peak need not indicate a lasting improvement. Both aerial peaks matched v83. No camera rerun was required.

Fly separately with Anna’s shards at zero. Miss a mark, retry and finish all five rounds. Count final Next through the reward card. The first v83 automation attempt stopped on the colored icon before the punctuation label. The corrected run used the visible punctuation on both builds. Reload restored 145 stars and 8/10 glowing lands. Low and High, Reduce Motion, map, bird’s-eye, Back to Zoe and Fly checked. See starlight-quest/.review/fjord for screenshots.

All three musical taps worked at the Fly landing and again beside Anna. No first-tap interception on the tested day. The gull sits close to Anna’s sleeve. Further east at the flags the miniature launch starts leaving the left edge. Check these edges, sound balance and sustained Safari frame pacing on Fernando’s Duo. This finishes the ten showcase lands.

## Singing Seashells #188 · v85-singing · 2026-12-24 UTC

Starting main #187 `9805f80`, production `v84-fjord`, 91 tests. Game head `cc8db40`, entry `app/index-BxRC_htR.js`. The learning audit found that Zoe sorted shells by size under a three-second limit and heard a rhyme only after solving it. Now she listens for the same ending sound. The sparkling shell, hinged clam and old shell taps lead to the same untimed game. The locked engine’s size tracker remains untouched and the app intercepts Cove shell taps before it runs.

Tap a picture to listen, then tap the marked choice again to pick it. Fish instead of Bell replays Fish and Shell and lights Bell. A match plays both names with the existing pearl tune, bubbles and Cove reaction. Tap the arrow for the next pair. Shell → Bell (Fish), Fish → Dish (Moon), Moon → Spoon (Bell) use the existing rhyme library. Each picture target is 78 × 74 CSS pixels. Closing the activity or walking away clears the round. Only the existing Rhyming shells sticker persists. The princess quest and its rewards are independent.

### Recording handoff

Fernando’s ElevenLabs account → My Voices → **Starlight Quest - Ariel Cove EN** (`gCuXyeFwZHbfWzCTe1oB`). Instant Voice Clone from the five existing English Ariel recordings on the current Creator plan. Six approved English words only, eleven_multilingual_v2, speed 0.92, stability 0.68, similarity 0.88. Level-adjusted mono 24 kHz MP3s in `assets/audio/EN/princess_ariel_word_*.mp3`, precached and played locally. No runtime API calls or synthetic fallback. Reuse the account profile only with approval for further recordings. Keep credentials in the secure environment. No other kingdom lesson authorized.

### Verification


92/92 test programs, including `tests/singing_check.mjs`, 354/354 original clipvoice checks and 6/6 additional word files. Both production builds and JS syntax passed. Firebase preview bundles and all six MP3s matched local output byte for byte. Screenshots in `starlight-quest/.review/singing/`.

| Peak WebGL calls | Low v84 → v85 | High v84 → v85 |
|---|---:|---:|
| Village | 150 → 144 | 253 → 264 |
| Village repeat | 144 → 150 | 264 → 264 |
| Approach | 111 → 112 | 207 → 207 |
| Cove | 111 → 111 | 205 → 205 |
| Ariel quest celebration | 84 → 84 | 160 → 160 |
| Bird’s-eye entry | 275 → 291 | 275 → 275 |
| Bird’s-eye fixed steps | 277 → 277 | — |
| After map return | 115 → 115 | 212 → 212 |

Live v84 vs Firebase preview, Chromium SwiftShader touch, 700 × 520 CSS, DPR 0.72, seed 171, 2026-10-27 noon, seven glowing lands. Count all four draw methods per frame. Use ?fxdebug, last five of 17 frames at (−21,0), (19,36), (19,43), through 1.5 s after full pin opacity and Back to Zoe at (19,44). Separate village repeat after a tunnel error interrupted one control attempt. The higher village counts occurred on both builds. For Low’s +16 aerial peak, repeat from (19,43) in isolated browsers advancing requestAnimationFrame timestamps 100 ms per distinct frame from the open map. It did not repeat. The overlay reuses the existing hinge and adds no WebGL pass. These figures cannot predict iPhone frame rate.

On Low and High with Reduce Motion on High, Fly to the Cove using a save without the sticker. Choose Fish, see Bell sparkle, wait over four seconds between Bell taps, then take the map and bird’s-eye detour in round two. Back to Zoe retains Fish and Dish and one star. Finish, Fly to Belle and reload. Both retained the new sticker with the original 137 stars and seven glowing lands. Separately, use four lands and zero Ariel shards, miss and retry a quest answer, finish five questions, count the last Next through the reward screen and reload with 145 stars and five glowing lands.

Fernando’s Duo checks include first-tap comfort by the joystick, whether the second tap and next arrow make sense without text, Dish versus a plate, word levels against the pearl tune, paired playback on Safari, aerial smoothness and sustained FPS. No further lesson until Fernando approves.

## Tiana English voice · PR #191 · v88-warmth · 2026-12-25 UTC

From #190 `1c79747` / `v87-portraits`. The five English Tiana files use exactly the greeting, praise, encouragement, introduction and completion in `starlight-quest/src/flow/clips.js`. No changes to scripts, engine, saves, portraits, other characters, curriculum or Spanish. Reuse the existing URLs in `assets/audio/EN/princess_tiana_*_01.mp3` with the new worker cache. The first proposed cache name contained “bayou”, reserved by bayou_check. Renamed the cache and left the test intact.

### Voice profile and recording notes

Fernando’s ElevenLabs → My Voices → **Starlight Quest - Tiana Firefly Bayou EN** (`ZqavIzf7WTcwUSJSkm87`). Original Voice Design `eleven_multilingual_ttv_v2`, second batch, third audition. Young adult, warm, grounded, lively conversational voice with understated New Orleans phrasing. No performer reference. The first model’s readings had audible pops and uneven pauses. Final request settings for all five files were `eleven_v3`, stability 0.50, similarity_boost 0.76, speed 0.82. Treat these as request parameters, since model support for each control varies. No style override or seed. FFmpeg tempo 0.94× for greeting and encouragement, otherwise 1×. Gain in dB by file was greeting −9.3, praise −9.5, encourage −10.1, intro −12.6, complete −11.2. Mono MP3 24 kHz, 128 kbps, measured −23.0 to −22.7 LUFS integrated. Total Creator usage 485 credits (242 design, 84 discarded tests, 159 final), from 20,595 to 20,110 left. Credentials remain outside the repository. Only Tiana authorized.

### Verification

Node 22.24.0, 33 syntax checks, 92/92 test programs, 354/354 clipvoice, engine lock zero changes, save continuity and both production builds passed. Preview app assets and five English MP3s compared byte for byte to local. Same script text and file names throughout.

| Peak WebGL calls | Low v87 → v88 | High v87 → v88 |
|---|---:|---:|
| Village | 150 → 150 | 253 → 253 |
| Approach | 157 → 157 | 300 → 300 |
| Bayou | 130 → 131 | 251 → 251 |
| Quest celebration | 107 → 107 | 199 → 199 |
| Bird’s-eye entry | 182 → 182 | 182 → 182 |
| After map return | 136 → 136 | 270 → 270 |

Matched production and Firebase preview on Chromium SwiftShader, touch at 700×520 CSS, DPR 0.72, seed 171, Oct 27 noon. With ?fxdebug count all four WebGL draw methods. Last five of 17 frames at (−21,0), (−36,19), (−43,19), through 1.5 s after full bird’s-eye pin opacity, then Back to Zoe and (−44,19). Low inside preview was 131,130,130,130,130. Timing variation is an inference. No rendering code changed. Separately Fly to Tiana with seven glowing lands and zero Tiana shards. Miss a tally answer, retry, finish five questions and count from the last Next through reward. Verify 145 stars and eight lands after reload.

Live preview registered playback of all five new files. Same-day return rests. For the greeting use a browser fixture with Tiana glowing and last played yesterday. The first Low walkthrough did not log intro playback. High did, and a separate Low reload with the worker controlling the page showed all five files cached and intro playing twice (automatic and Repeat speech). No cause established for the first missed event. Check cold-start audio on Duo.

Also tested Reduce Motion, Today’s star, Walk, crown in four directions, off-path taps and dragging, map pinch and pan, Back to Zoe, Fly, pause and wardrobe, a muted wrong choice, leaving mid-quest, portrait and recovery near the boardwalk. In short landscape the lower retry text can extend below the visible screen. No UI change made. See `starlight-quest/.review/tiana-voice/`. Fernando checks natural warmth, speed, sound balance and device performance. No next voice authorized.

## Moana English voice · PR #192 · v89-breeze · 2026-12-25 UTC

From #191 `4979b47` / `v88-warmth`. Five existing Moana English URLs in `assets/audio/EN/`, exact transcripts from `src/flow/clips.js`, existing precache list. No Spanish recordings, game logic, engine, save, lesson, portrait or other character changes.

### Profile and settings

ElevenLabs → My Voices → **Starlight Quest - Moana Wayfinder Isle EN** (`jRIDd6YCznqwKHkWlpOh`). ElevenLabs blocked the initial design request. Selected Hoku, a shared professional Hawaiian voice in the ElevenLabs Voice Library, after comparing three library previews. This is a saved library selection with a custom name. No custom clone or performer imitation. Confirm availability before any future authorized work. The game plays bundled files offline.

All five final readings use `eleven_v3`, requested similarity_boost 0.80, no style override. Settings are API inputs. Tempo and gain were applied separately in FFmpeg. All five final files measured −22.8 LUFS integrated, 24 kHz mono MP3 at 128 kbps.

| Line | Stability | Speed | Tempo | Gain dB |
|---|---:|---:|---:|---:|
| Greeting | 0 | 0.88 | 0.95× | −6.4 |
| Praise | 0 | 0.96 | 1× | −8.5 |
| Encouragement | 0.50 | 0.91 | 0.96× | −4.9 |
| Introduction | 0 | 0.96 | 0.94× | −4.7 |
| Completion | 0 | 0.96 | 0.94× | −5.1 |

Creator balance fell from 20,110 to 19,619. Count the entire 491 against the 2,000 limit. Successful speech requests reported 464 credits including 158 for final takes. The other 27 were already reflected before the first speech request and could not be assigned conclusively. No plan changes or purchases.

### Verification

Node 22.24.0, syntax, 92/92 test programs, 354/354 clipvoice, engine lock zero changes, save continuity and both production builds passed. Preview game bundles and five English files matched local output byte for byte. Screenshots in `starlight-quest/.review/moana-voice/`.

| Peak WebGL calls | Low v88 → v89 | High v88 → v89 |
|---|---:|---:|
| Village | 144 → 144 | 253 → 253 |
| Approach | 104 → 105 | 189 → 189 |
| Inside | 117 → 117 | 211 → 211 |
| Quest celebration | 92 → 92 | 164 → 164 |
| Bird’s-eye entry | 285 → 320 | 285 → 285 |
| Bird’s-eye fixed steps | 290 → 290 | — |
| Back to Zoe | 126 → 126 | 224 → 224 |

Production vs Firebase preview on Chromium SwiftShader touch, 700×520 CSS, DPR 0.72, seed 171, Oct 27 noon. Count all four WebGL draw methods with ?fxdebug, last five of 17 frames at (−21,0), (−17,33), (−19,43). Monitor through 1.5 seconds after the pins reach full opacity, Back to Zoe and (−19,44). For the paired aerial repeat use isolated browsers from (−19,43), stepping requestAnimationFrame timestamps by 100 ms per distinct frame from the open map. Separately use five glowing lands with zero Moana shards. Fly, start the quest, answer wrong, retry, finish all five questions and measure final Next through reward.

The combined preview runner exited nonzero after logging both completed walkthroughs, with no page error in the logs. Separate full benchmark and quest reruns each exited zero. All preview peaks repeated except Low bird’s-eye, which came down from 320 to 259. At fixed camera timing both versions reached 290. Timing sensitivity is an inference. The first Low aerial peak and the one extra Low approach call remain visible in the table. No renderer change. SwiftShader cannot measure Duo FPS.

On both Low and High reload restored 145 stars and six glowing lands. Use a separate browser save with Moana completed yesterday to hear the returning greeting. Also exercised pause, wardrobe, Today’s Star, Walk, map drag/pinch, Back to Zoe, Fly, muted retry, leaving mid-quest, portrait, movement recovery and Reduce Motion. In short landscape the shape can scroll partly out of view when answering. No visual behavior changed.

Cold start: all five new files registered playback during live preview testing. The parallel quest walkthroughs missed an intro playing event on High in the first pass and Low in the second. In separate fresh browser contexts with no prior site data, both Low and High automatically played the intro through its ended event and started it again via Repeat Speech. Service worker active by the time of arrival. No cause established for the intermittent missing events. Replay start verified, replay end not measured. Fernando should check cold-start reliability, pronunciation, pacing, sound balance and sustained FPS on Duo. Only Moana authorized.
