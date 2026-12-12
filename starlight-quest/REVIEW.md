# Zoe’s Starlight Quest review · December 12, 2026

## Pages is serving main

GitHub reports successful Pages deployments on [November 17](https://github.com/fernandoceja/Zoe-s-Princess-Academy/actions/runs/44181730837) and [November 20](https://github.com/fernandoceja/Zoe-s-Princess-Academy/actions/runs/44779146545). Before editing, I built main at `6c4b02e`. The live page referenced the same JS and CSS files, and both SHA-256 hashes matched the local build. The public worker was v59-20261120. I found no ongoing deployment failure or reason to change the workflow.

An open game can keep running old code after its cache-first worker updates. This is a possible explanation, unconfirmed on Zoe’s device. Compare the site in a fresh private tab, then reopen the regular game online and reload after the update finishes. Avoid clearing site data because progress lives there. If it persists, compare the failing run URL and device version. A visible build number in Parent Corner would make that easier.

## Changes

- The stick ignores the first six pixels of thumb drift, then ramps smoothly to full speed. Drag, stick and keyboard input reset on focus or visibility changes. The shell clears private input fields because the locked engine lacks a public reset method.
- Shortened the extra camera smoothing time constant from 111 to 63 ms. The engine still eases movement. The HUD star briefly glows and pops on increases, respecting Reduce Motion. Gems keep their separate counter and chime.
- The previous Auto guard reset and solid-only bloom occlusion fixes are present. The glow pass now forgets disposed particles and frees bloom buffers on Low. Stationary players reuse sky targets while the colour blend settles. A collision-free colour key prevents missed sky updates.
- Cache v60 starts with the built shell, deduplicates URLs and caps concurrent install jobs at six. This reduces contention but may extend the wait for full offline readiness.
- Fixed the iPhone-sized test to count only Picture quality choices and resume play before checking Auto a second time. The old test included language and sound buttons and stayed paused.

## Scope and next checks

I left the locked engine, saves, rewards, lessons, voices, lighting palette and dependencies intact. Open PRs [#15](https://github.com/fernandoceja/Zoe-s-Princess-Academy/pull/15) and [#16](https://github.com/fernandoceja/Zoe-s-Princess-Academy/pull/16) cover Cursor skills and Belle’s greeting. Both language clip paths remain cached. Bump the cache again if audio changes at the same URL after this patch.

The JS bundle is about 698 kB gzipped. Profile startup and sustained frame rate on the oldest iPhone before splitting it. Check offline reopening after a slow connection. The worker still tolerates individual failed downloads, including shell files.

## Phone check · about 100 seconds

1. **15 s** — Open online in portrait. Start Adventure. Check the star count and clear, readable buttons.
2. **20 s** — Rest a thumb at stick centre, push to the edge, turn and lift. Expect no drift and a smooth camera.
3. **20 s** — Drag on grass, switch apps while moving, then come back. Zoe should stop. Tap a princess to check tap alignment.
4. **30 s** — Answer a regular quest correctly. Watch for one count increase and a brief golden pop. With Reduce Motion enabled, expect just the count change.
5. **15 s** — Rotate to landscape, pause and resume. Check that the stick and buttons remain reachable and the count stays put.
