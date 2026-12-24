/* Zoe's Starlight Quest — offline service worker. No analytics, no network calls
 * beyond this site. Bump CACHE_VERSION whenever game files change. */
const CACHE_VERSION = 'v86-shell-draw';
const CACHE_NAME = 'starlight-quest-' + CACHE_VERSION;

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './vendor/three.module.js',
  './vendor/fonts/nunito.css?v=20261028r3',
  './vendor/fonts/nunito-latin-var.woff2',
  './vendor/fonts/andika.css?v=20261028r3',
  './vendor/fonts/andika-latin-400.woff2',
  './vendor/fonts/andika-latin-700.woff2',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512-maskable.png',
  './js/audio.js?v=20261028r3',
  './js/bayou.js?v=20261028r3',
  './js/cove.js?v=20261028r3',
  './js/garden.js?v=20261028r3',
  './js/glen.js?v=20261028r3',
  './js/harbor.js?v=20261028r3',
  './js/chart120.js?v=20261028r3',
  './js/colorbynum.js?v=20261028r3',
  './js/input.js?v=20261028r3',
  './js/isle.js?v=20261028r3',
  './js/ladder.js?v=20261028r3',
  './js/library.js?v=20261028r3',
  './js/sunwheel.js?v=20261028r3',
  './js/frostwork.js?v=20261028r3',
  './js/toyWorkshop.js?v=20261028r3',
  './js/skyview.js?v=20261028r3',
  './js/main.js?v=20261028r3',
  './js/padnav.js?v=20261028r3',
  './js/portrait-belle.js?v=20261028r3',
  './js/portrait-cinderella.js?v=20261028r3',
  './js/portrait-elsa.js?v=20261028r3',
  './js/portrait-rapunzel.js?v=20261028r3',
  './js/portrait-zoe.js?v=20261028r3',
  './js/portraits-new.js?v=20261028r3',
  './js/quests.js?v=20261028r3',
  './js/save.js?v=20261028r3',
  './js/shapes.js?v=20261028r3',
  './js/tally.js?v=20261028r3',
  './js/treasures.js?v=20261028r3',
  './js/ui.js?v=20261028r3',
  './js/world.js?v=20261028r3',
  './js/worldmap.js?v=20261028r3',
  // Princess voice clips (shared with the Academy in the repo-root assets/).
  '../assets/audio/EN/princess_belle_greeting_01.mp3',
  '../assets/audio/EN/princess_belle_praise_01.mp3',
  '../assets/audio/EN/princess_belle_encourage_01.mp3',
  '../assets/audio/EN/princess_elsa_greeting_01.mp3',
  '../assets/audio/EN/princess_elsa_praise_01.mp3',
  '../assets/audio/EN/princess_elsa_encourage_01.mp3',
  '../assets/audio/EN/princess_rapunzel_greeting_01.mp3',
  '../assets/audio/EN/princess_rapunzel_praise_01.mp3',
  '../assets/audio/EN/princess_rapunzel_encourage_01.mp3',
  '../assets/audio/EN/princess_cinderella_greeting_01.mp3',
  '../assets/audio/EN/princess_cinderella_praise_01.mp3',
  '../assets/audio/EN/princess_cinderella_encourage_01.mp3',
  '../assets/audio/EN/princess_zoe_greeting_01.mp3',
  '../assets/audio/EN/princess_zoe_praise_01.mp3',
  '../assets/audio/EN/princess_zoe_encourage_01.mp3',
  '../assets/audio/EN/princess_ariel_greeting_01.mp3',
  '../assets/audio/EN/princess_ariel_praise_01.mp3',
  '../assets/audio/EN/princess_ariel_encourage_01.mp3',
  '../assets/audio/EN/princess_anna_greeting_01.mp3',
  '../assets/audio/EN/princess_anna_praise_01.mp3',
  '../assets/audio/EN/princess_anna_encourage_01.mp3',
  '../assets/audio/EN/princess_tiana_greeting_01.mp3',
  '../assets/audio/EN/princess_tiana_praise_01.mp3',
  '../assets/audio/EN/princess_tiana_encourage_01.mp3',
  '../assets/audio/EN/princess_aurora_greeting_01.mp3',
  '../assets/audio/EN/princess_aurora_praise_01.mp3',
  '../assets/audio/EN/princess_aurora_encourage_01.mp3',
  '../assets/audio/EN/princess_belle_intro_01.mp3',
  '../assets/audio/EN/princess_belle_complete_01.mp3',
  '../assets/audio/EN/princess_elsa_intro_01.mp3',
  '../assets/audio/EN/princess_elsa_complete_01.mp3',
  '../assets/audio/EN/princess_rapunzel_intro_01.mp3',
  '../assets/audio/EN/princess_rapunzel_complete_01.mp3',
  '../assets/audio/EN/princess_cinderella_intro_01.mp3',
  '../assets/audio/EN/princess_cinderella_complete_01.mp3',
  '../assets/audio/EN/princess_ariel_word_shell.mp3',
  '../assets/audio/EN/princess_ariel_word_bell.mp3',
  '../assets/audio/EN/princess_ariel_word_fish.mp3',
  '../assets/audio/EN/princess_ariel_word_dish.mp3',
  '../assets/audio/EN/princess_ariel_word_moon.mp3',
  '../assets/audio/EN/princess_ariel_word_spoon.mp3',
  '../assets/audio/EN/princess_ariel_intro_01.mp3',
  '../assets/audio/EN/princess_ariel_complete_01.mp3',
  '../assets/audio/EN/princess_moana_greeting_01.mp3',
  '../assets/audio/EN/princess_moana_praise_01.mp3',
  '../assets/audio/EN/princess_moana_encourage_01.mp3',
  '../assets/audio/EN/princess_moana_intro_01.mp3',
  '../assets/audio/EN/princess_moana_complete_01.mp3',
  '../assets/audio/EN/princess_jasmine_greeting_01.mp3',
  '../assets/audio/EN/princess_jasmine_praise_01.mp3',
  '../assets/audio/EN/princess_jasmine_encourage_01.mp3',
  '../assets/audio/EN/princess_jasmine_intro_01.mp3',
  '../assets/audio/EN/princess_jasmine_complete_01.mp3',
  '../assets/audio/EN/princess_anna_intro_01.mp3',
  '../assets/audio/EN/princess_anna_complete_01.mp3',
  '../assets/audio/EN/princess_tiana_intro_01.mp3',
  '../assets/audio/EN/princess_tiana_complete_01.mp3',
  '../assets/audio/EN/princess_aurora_intro_01.mp3',
  '../assets/audio/EN/princess_aurora_complete_01.mp3',
  '../assets/audio/EN/princess_belle_finale_01.mp3',
  '../assets/audio/EN/narrator_title_01.mp3',
  '../assets/audio/EN/narrator_pause_01.mp3',
  '../assets/audio/EN/narrator_tutorial_move_touch_01.mp3',
  '../assets/audio/EN/narrator_tutorial_talk_touch_01.mp3',
  '../assets/audio/EN/narrator_tutorial_answers_01.mp3',
  '../assets/audio/EN/narrator_tutorial_stars_01.mp3',
  '../assets/audio/EN/narrator_tutorial_pause_touch_01.mp3',
  '../assets/audio/EN/narrator_tutorial_move_keys_01.mp3',
  '../assets/audio/EN/narrator_tutorial_talk_keys_01.mp3',
  '../assets/audio/EN/narrator_tutorial_pause_keys_01.mp3',
  '../assets/audio/EN/narrator_welcome_touch_01.mp3',
  '../assets/audio/EN/narrator_welcome_keys_01.mp3',
  '../assets/audio/EN/narrator_welcome_gamepad_01.mp3',
  '../assets/audio/ES/narrator_title_01.mp3',
  '../assets/audio/ES/narrator_tutorial_move_touch_01.mp3',
  '../assets/audio/ES/narrator_tutorial_talk_touch_01.mp3',
  '../assets/audio/ES/narrator_tutorial_answers_01.mp3',
  '../assets/audio/ES/narrator_tutorial_stars_01.mp3',
  '../assets/audio/ES/narrator_tutorial_move_keys_01.mp3',
  '../assets/audio/ES/narrator_tutorial_talk_keys_01.mp3',
  '../assets/audio/ES/narrator_welcome_touch_01.mp3',
  '../assets/audio/ES/narrator_welcome_keys_01.mp3',
  '../assets/audio/ES/princess_belle_greeting_01.mp3',
  '../assets/audio/ES/princess_belle_praise_01.mp3',
  '../assets/audio/ES/princess_belle_encourage_01.mp3',
  '../assets/audio/ES/princess_elsa_greeting_01.mp3',
  '../assets/audio/ES/princess_elsa_praise_01.mp3',
  '../assets/audio/ES/princess_elsa_encourage_01.mp3',
  '../assets/audio/ES/princess_rapunzel_greeting_01.mp3',
  '../assets/audio/ES/princess_rapunzel_praise_01.mp3',
  '../assets/audio/ES/princess_rapunzel_encourage_01.mp3',
  '../assets/audio/ES/princess_cinderella_greeting_01.mp3',
  '../assets/audio/ES/princess_ariel_greeting_01.mp3',
  '../assets/audio/ES/princess_anna_greeting_01.mp3',
  '../assets/audio/ES/princess_tiana_greeting_01.mp3',
  '../assets/audio/ES/princess_aurora_greeting_01.mp3',
  '../assets/audio/ES/princess_zoe_greeting_01.mp3',
  '../assets/audio/ES/princess_zoe_praise_01.mp3',
  '../assets/audio/ES/princess_zoe_encourage_01.mp3',
  // Belle phonics sound clips (wrong-answer hint plays the letter's sound)
  '../assets/audio/EN/curriculum/belle/a_says_ah_apple.mp3',
  '../assets/audio/EN/curriculum/belle/b_says_buh_ball.mp3',
  '../assets/audio/EN/curriculum/belle/c_says_kuh_cat.mp3',
  '../assets/audio/EN/curriculum/belle/d_says_duh_dog.mp3',
  '../assets/audio/EN/curriculum/belle/e_says_eh_egg.mp3',
  '../assets/audio/EN/curriculum/belle/f_says_fuh_fish.mp3',
  '../assets/audio/EN/curriculum/belle/g_says_guh_goat.mp3',
  '../assets/audio/EN/curriculum/belle/h_says_huh_hat.mp3',
  '../assets/audio/EN/curriculum/belle/i_says_ih_igloo.mp3',
  '../assets/audio/EN/curriculum/belle/j_says_juh_jar.mp3',
  '../assets/audio/EN/curriculum/belle/k_says_kuh_kite.mp3',
  '../assets/audio/EN/curriculum/belle/l_says_luh_lion.mp3',
  '../assets/audio/EN/curriculum/belle/m_says_mmm_moon.mp3',
  '../assets/audio/EN/curriculum/belle/n_says_nuh_nest.mp3',
  '../assets/audio/EN/curriculum/belle/p_says_puh_pig.mp3',
  '../assets/audio/EN/curriculum/belle/r_says_ruh_rainbow.mp3',
  '../assets/audio/EN/curriculum/belle/s_says_sss_sun.mp3',
  '../assets/audio/EN/curriculum/belle/t_says_tuh_turtle.mp3',
  '../assets/audio/EN/curriculum/belle/u_says_uh_umbrella.mp3',
  '../assets/audio/EN/curriculum/belle/v_says_vuh_van.mp3',
  '../assets/audio/EN/curriculum/belle/w_says_wuh_wagon.mp3',
  '../assets/audio/EN/curriculum/belle/y_says_yuh_yarn.mp3',
  '../assets/audio/EN/curriculum/belle/z_says_zzz_zebra.mp3',
  '../assets/audio/EN/curriculum/belle/s_h_says_shh_ship.mp3',
  '../assets/audio/EN/curriculum/belle/c_h_says_chh_chair.mp3',
  '../assets/audio/EN/curriculum/belle/t_h_says_thh_three.mp3',
  '../assets/audio/EN/curriculum/belle/w_h_says_wuh_wheel.mp3',
  '../assets/audio/EN/curriculum/belle/c_k_says_kuh_clock.mp3',
  '../assets/audio/EN/curriculum/belle/n_g_says_ing_ring.mp3',
];
const BUILD_URLS = []; // filled by tools/assemble-site.mjs

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Cache each file on its own so one missing clip can't break install.
    // Start the built shell first. Limit simultaneous downloads and cache writes on phones.
    const pending = [...new Set([...BUILD_URLS, ...PRECACHE_URLS])];
    async function fill() {
      while (pending.length) {
        const url = pending.shift();
        try {
          const res = await fetch(new Request(url, { cache: 'reload' }));
          if (res.ok) await cache.put(url, res);
        } catch (e) { /* offline during install: runtime cache will fill it */ }
      }
    }
    await Promise.all(Array.from({ length: 6 }, fill));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((k) => k.startsWith('starlight-quest-') && k !== CACHE_NAME)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

/** Serve a byte range from a cached full response (Safari asks for ranges on audio). */
async function rangeResponse(full, rangeHeader) {
  const buf = await full.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(rangeHeader || '');
  const size = buf.byteLength;
  let start = m && m[1] ? parseInt(m[1], 10) : 0;
  let end = m && m[2] ? parseInt(m[2], 10) : size - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
  end = Math.min(end, size - 1);
  if (start > end || start >= size) {
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  }
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': full.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const url = new URL(request.url);
  const isAudio = /\.mp3$/i.test(url.pathname);
  const range = request.headers.get('range');
  // Exact URL match only, so a new ?v= stamp always fetches the new file.
  // Only the main page ignores its query string (e.g. a ?source= link).
  let cached = await cache.match(request.url);
  if (!cached && request.mode === 'navigate') {
    cached = await cache.match(request.url, { ignoreSearch: true }) || await cache.match('./index.html');
  }
  if (cached) return (isAudio && range) ? rangeResponse(cached, range) : cached;

  try {
    // Always fetch the full file so the cached copy is complete.
    const fresh = await fetch(isAudio ? new Request(request.url) : request);
    if (fresh && fresh.ok && fresh.status === 200) {
      await cache.put(request.url, fresh.clone());
      if (isAudio && range) return rangeResponse(fresh, range);
    }
    return fresh;
  } catch (err) {
    if (request.mode === 'navigate') {
      const shell = await cache.match('./index.html');
      if (shell) return shell;
    }
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // nothing external is used
  event.respondWith(cacheFirst(request));
});
