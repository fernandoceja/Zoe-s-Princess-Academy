import { galleryTargets, starWindow, stepGallery } from './gallery.js';
import { fittings, stepDressing, swatches } from './dressing.js';
import { atGate, atPassage, guests, hallTargets, stepHall, stepTea, teaTargets } from '../flow/hallWalk.js';
import * as T from '../three.js';
import { CASTLE_POS } from '../../js/worldmap.js?v=20261028r3';
import { hallArt } from './hallArt.js';
import { teaParty } from './teaParty.js';
import { getFxStatus, onWorldFrame } from './worldfx.js';
import { DRAG_START_PX } from '../flow/playfix.js';

const clamp = T.MathUtils.clamp;
const hallDoors = { ...hallTargets, gallery: starWindow };
const music = {
  gallery: [659, 988, 1318],
  comet: [988, 1318, 1568],
  twins: [1047, 1318, 1047, 1568],
  scope: [523, 784, 988, 1318, 2093],
  globe: [784, 988, 1175, 1568, 1175, 988],
  chime: [523, 784, 988, 1318, 1175, 988, 784, 880, 1047, 1318, 1568, 2093],
  enter: [523, 659, 784],
  throne: [392, 523],
  crown: [392, 523, 659, 784, 659, 784, 1047],
  trumpet: [392, 392, 523, 784],
  chandelier: [1568, 1318, 1047, 784],
  knight: [330, 494, 659, 330],
  tea: [659, 784, 988],
  hall: [988, 784, 659],
  rabbit: [1047, 1318, 1047, 1318],
  bear: [330, 392, 330, 523],
  mouse: [1318, 1568, 1760],
  pot: [659, 698, 784, 880, 988],
  stand: [523, 659, 784, 1047, 784, 659],
  cupcake: [784, 1047, 1318],
  bell: [1568, 1047, 784, 659, 784, 880, 988, 1047, 1318, 1047, 784, 659, 784, 1047, 1318, 1568],
  mirror: [784, 1047],
  vanity: [1047, 1568, 2093],
  stool: [523, 784],
  turn: [659, 784, 1047, 1318],
  jewel: [1318, 1568, 2093],
  slippers: [784, 988, 1175, 988, 1568],
  music: [523, 659, 784, 1047, 988, 784, 659, 784, 1047, 1318, 1568],
};
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The engine owns the canvas and its context. Pause its loop and render just
// this orthographic stage until a map takes over or Zoe leaves.
export function installHall(world, container, input, sound, ui) {
  const camera = new T.OrthographicCamera(-10, 10, 7, -7, 0.1, 100);
  const spot = new T.Vector3(),
    home = new T.Vector3(0, 0.12, 3.85);
  const pos = home.clone(),
    from = home.clone(),
    seat = new T.Vector3(0, 1.31, -3.04);
  const elapsed = {};
  let gallery = false,
    dress = false,
    tea = false,
    glide = null,
    serving = -1;
  let frame,
    art,
    artKey,
    raf,
    down,
    near = false,
    inside = false,
    releasing = false,
    cool = 0,
    returning = false;
  let sitting = false,
    sitTime = 0,
    now = 0,
    last = 0,
    transition = 0;
  const setNear = (value) => {
    if (value !== near) {
      near = value;
      ui.near(value);
    }
  };
  const tune = (k) =>
    music[k]?.forEach((hz, i) => sound.soft(hz, 0.11, k === 'chandelier' ? 0.46 : 0.2, i * 0.134));
  const unhook = onWorldFrame((f) => {
    if (!f.player || inside) return;
    frame = f;
    if (returning) {
      if (Math.hypot(input.vector.x, input.vector.z) > 0.04 || !ui.roam()) returning = false;
      else f.player.rotation.y = 1.16;
    }
    setNear(f.now > cool && ui.roam() && atGate(f.player.position));
    if (near) {
      const xy = project([CASTLE_POS.x, 1.22, CASTLE_POS.z + 0.73], f.camera);
      ui.glow(xy.x, xy.y);
    }
  });
  function project([x, y, z], cam = camera) {
    spot.set(x, y, z).project(cam);
    spot.x = ((1 + spot.x) * container.clientWidth) / 2;
    spot.y = ((1 - spot.y) * container.clientHeight) / 2;
    return spot;
  }
  function leave(travel = false) {
    if (!inside) return;
    cancelAnimationFrame(raf);
    container.style.opacity = '';
    glide = null;
    art?.dressing.reset();
    inside = false;
    ui.inside(false);
    ui.transition(false);
    cool = performance.now() + 1150;
    returning = !travel;
    const p = frame.player;
    p.position.set(CASTLE_POS.x, 0, -1.59);
    p.rotation.y = 1.16;
    // Reuse the small playset on re-entry. Its outfit materials follow the live doll.
    world.setInputEnabled(!travel);
    // resume() draws synchronously. Keep the cover observer paused until
    // the final hall frame has been presented, even on a mid-frame tap.
    // Travel already goes through the map's camera restore and cover observer.
    if (!travel) {
      releasing = true;
      raf = requestAnimationFrame(() => {
        releasing = false;
        if (!ui.map()) world.resume();
      });
    }
  }
  function fail(error) {
    console.warn('Royal Hall unavailable', error);
    art?.dispose();
    art = null;
    leave();
    ui.failed();
  }
  function enter() {
    if (!near || inside || !ui.roam() || ui.blocked()) return;
    setNear(false);
    inside = true;
    world.setInputEnabled(false);
    world.pause();
    // Stop the outdoor loop before the composited doors start. The frozen
    // canvas is the backdrop until the first, fully covered hall frame.
    raf = requestAnimationFrame(begin);
  }
  function begin() {
    ui.transition(true);
    ui.inside(true);
    try {
      pos.copy(home);
      sitting = false;
      now = 0;
      last = 0;
      const high = getFxStatus().level === 'high',
        earned = ui.earned();
      const key = earned + '-' + high;
      if (!art || artKey !== key) {
        art?.dispose();
        art = hallArt(frame.player, earned, high);
        artKey = key;
      }
      art.zoe.rotation.y = 0;
      gallery = false;
      art.gallery.visible = false;
      dress = false;
      art.studio.visible = false;
      tea = false;
      art.hall.visible = true;
      art.salon.visible = false;
      serving = -1;
      for (const key in elapsed) delete elapsed[key];
      tune('enter');
      transition = performance.now() + (calm() ? 240 : 1080);
      raf = requestAnimationFrame(draw);
    } catch (e) {
      fail(e);
    }
  }
  function stand() {
    sitting = false;
    if (dress) pos.set(1, 0.12, 1.05);
    else pos.set(0, 0.12, -1.28);
  }
  function cross(toStudio = false, toGallery = false) {
    if (glide || transition || !inside || ui.blocked()) return;
    glide = {
      start: now,
      destination: !tea && !dress && !gallery,
      right: dress || gallery || toStudio || toGallery,
      toGallery,
      swapped: false,
    };
    tune(tea || dress || gallery ? 'hall' : toGallery ? 'gallery' : toStudio ? 'mirror' : 'tea');
  }
  function slide(still) {
    if (!glide) return 0;
    const { start, destination, right } = glide;
    const t = still ? 1 : Math.min(1, (now - start) / 0.59);
    if (t >= 0.5 && !glide.swapped) {
      glide.swapped = true;
      art.dressing.reset();
      gallery = destination && glide.toGallery;
      art.gallery.visible = gallery;
      dress = destination && right && !gallery;
      tea = destination && !right;
      art.studio.visible = dress;
      art.hall.visible = !destination;
      art.salon.visible = tea;
      ui.room(gallery ? 'gallery' : dress ? 'dress' : tea ? 'tea' : 'hall');
      sitting = false;
      pos.set((right ? -1 : 1) * (destination ? 4.02 : -4.02), 0.12, 3.57);
      art.zoe.rotation.y = 0;
      for (const key in elapsed) delete elapsed[key];
    }
    // The old tray slides away before the new tray comes into view.
    const edge = Math.abs(2 * t - 1);
    container.style.opacity = t === 1 ? '' : String(Math.min(1, edge * 2));
    if (t === 1) glide = null;
    return (right ? -1 : 1) * (tea || dress || gallery ? 1 : -1) * 4 * (1 - edge) ** 2;
  }
  function play(id) {
    if (id === 'outside') return leave();
    if (id === 'tea' || id === 'hall') return cross();
    if (id === 'gallery') return cross(false, true);
    if (id === 'mirror') return cross(true);
    if (id === 'vanity') ui.praise();
    if (id in swatches) {
      art.dressing.tryOn(id);
      id = 'turn';
      delete elapsed.turn;
    }
    if (id === 'throne' || id === 'stool') {
      seat.set(...(dress ? [1, 1.23, -0.72] : [0, 1.31, -3.04]));
      if (sitting) return stand();
      sitting = true;
      sitTime = now;
      from.copy(pos);
    }
    if (now - (elapsed[id] ?? -10) < (id === 'bell' || id === 'chime' ? 2.2 : 0.44)) return;
    if (id === 'cupcake') serving = (serving + 1) % guests.length;
    elapsed[id] = now;
    tune(id);
  }
  function start(e) {
    if (e.isPrimary && !e.button) down = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  function end(e) {
    if (down?.id !== e.pointerId) return;
    const d = down;
    down = null;
    if (Math.hypot(d.x - e.clientX, d.y - e.clientY) >= DRAG_START_PX || ui.blocked()) return;
    const rect = container.getBoundingClientRect();
    const dist = (v) => Math.hypot(v.x + rect.left - e.clientX, v.y + rect.top - e.clientY);
    if (!inside) {
      if (
        near &&
        dist(project([CASTLE_POS.x, 1.4, CASTLE_POS.z + 0.7], frame.camera)) <
          Math.max(38, rect.height * 0.115)
      )
        enter();
      return;
    }
    if (transition || glide || !art) return;
    let best = 1,
      id;
    for (const [key, target] of Object.entries(
      gallery ? galleryTargets : dress ? fittings : tea ? teaTargets : hallDoors,
    )) {
      const score =
        dist(project(target)) / Math.max(29, (target[3] * rect.width) / (camera.right - camera.left));
      if (score < best) {
        id = key;
        best = score;
      }
    }
    if (id) play(id);
  }
  container.addEventListener('pointerdown', start, true);
  container.addEventListener('pointerup', end, true);

  function animate(dt, still) {
    const { zoe, wave, contact, shoes, guards, crown, helmet, salute, knight, trumpet, chandelier } = art;
    const { x, z } = transition || glide ? { x: 0, z: 0 } : input.vector,
      speed = Math.hypot(x, z),
      moving = speed > 0.08;
    if (sitting && moving) stand();
    const climb = still ? 1 : clamp((now - sitTime) / 0.68, 0, 1);
    if (sitting) {
      pos.lerpVectors(from, seat, climb * climb * (3 - 2 * climb));
      pos.y += 0.75 * Math.sin(Math.PI * climb);
      zoe.rotation.y = 0;
    } else if (moving) {
      const step = (dt * 5.8) / Math.max(1, speed);
      if (
        (gallery ? stepGallery : dress ? stepDressing : tea ? stepTea : stepHall)(pos, x * step, z * step)
      ) {
        leave();
        return;
      }
      if (atPassage(pos, tea)) cross();
      if (!gallery && !tea && !dress && x > 0 && pos.x >= 4 && pos.z > 1.7 && pos.z < 4.35) cross(true);
      zoe.rotation.y = Math.atan2(x, z);
    }
    const bounce = still || !moving ? 0 : Math.abs(Math.sin(now * 13));
    zoe.position.copy(pos);
    zoe.position.y += bounce * 0.11;
    zoe.scale.y = still ? 1 : 1 + 0.012 * Math.sin(now * 2) + bounce * 0.045;
    contact.visible = !sitting;
    contact.position.set(pos.x, 0.134, pos.z);
    contact.scale.setScalar(1 - bounce * 0.23);
    const w = clamp((now - sitTime - 0.5) / 1.5, 0, 1);
    wave(
      !still && sitting && w < 1 ? (2 + 0.38 * Math.sin(6 * Math.PI * w)) * Math.sin(Math.PI * w) ** 0.6 : 0,
    );
    shoes.forEach((shoe, i) => {
      if (shoe.parent !== (dress ? art.studio : art.hall)) (dress ? art.studio : art.hall).add(shoe);
      shoe.position.set((dress ? 1 : 0) + (i ? 0.26 : -0.26), dress ? 1.21 : 1.28, dress ? -0.15 : -2.52);
      shoe.visible = sitting && climb > 0.94;
      shoe.rotation.x = still ? 0 : -0.32 + 0.47 * Math.sin(5 * now + i * Math.PI);
    });
    const progress = (key, length) => Math.min(1, (now - (elapsed[key] ?? -20)) / length);
    if (gallery) return art.stars.update(progress, still);
    if (dress) return art.dressing.update(progress, still, moving);
    if (tea) return teaParty(art.tea, progress, serving, still);
    const pulse = (p) => (p === 1 || still ? 0 : Math.sin(Math.PI * p));
    const march = progress('crown', 4),
      k = progress('knight', 1.4),
      h = progress('trumpet', 1);
    guards.forEach((g, i) => {
      g.visible = march < 1;
      g.position.z = still ? 0 : 4.9 - 8 * march;
      g.position.y = still ? 0 : Math.abs(Math.sin(36 * march + i)) * 0.24;
      g.rotation.z = still ? 0 : 0.14 * Math.sin(march * 36 + i);
    });
    crown.rotation.y = pulse(march) * Math.sin(now * 6);
    crown.position.y = 4.09 + pulse(march) * 0.32;
    helmet.position.y = 1.81 + 1.76 * pulse(k);
    helmet.rotation.z = k === 1 || still ? 0 : k * 2 * Math.PI;
    salute.rotation.z = 2.62 * pulse(k);
    knight.rotation.z = 0.09 * pulse(k);
    trumpet.rotation.z = 0.48 * pulse(h);
    trumpet.scale.setScalar(1 + 0.16 * pulse(h) * Math.sin(22 * h));
    const c = progress('chandelier', 1.85);
    chandelier.rotation.z = 0.29 * pulse(c) * Math.sin(c * 4 * Math.PI);
  }
  function draw(time) {
    try {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
      last = time;
      const still = calm();
      if (transition && time >= transition) {
        transition = 0;
        ui.transition(false);
      }
      if (glide && ui.blocked()) container.style.opacity = '';
      if (!ui.map()) {
        input.poll();
        if (input.consumePause() && !transition) ui.pause();
        if (!ui.blocked()) {
          now += dt;
          const shift = slide(still);
          animate(dt, still);
          if (!inside) return;
          const ratio = container.clientWidth / Math.max(1, container.clientHeight);
          const height = Math.max(16.7, (dress || gallery ? 15.1 : tea ? 14.6 : 13.6) / ratio),
            width = height * ratio;
          const pan = tea || dress || gallery ? 0 : Math.max(0, 8.6 - width / 2);
          camera.left = -width / 2;
          camera.right = width / 2;
          camera.top = height / 2;
          camera.bottom = -height / 2;
          camera.updateProjectionMatrix();
          // Clear the wrapped pause controls above the left star portrait.
          const focus = gallery && ratio > 0.77 ? 3.57 : tea && ratio > 0.77 ? 2.84 : ratio > 1 ? 2.16 : 1.45;
          camera.position.set(clamp(pos.x * 0.66, -pan, pan) + shift, focus + 13.9, 17);
          camera.lookAt(camera.position.x, focus, 0);
          frame.renderer.render(art.scene, camera);
        }
      }
      raf = requestAnimationFrame(draw);
    } catch (e) {
      fail(e);
    }
  }
  return {
    enter,
    leave,
    cross,
    get active() {
      return inside || releasing;
    },
    dispose() {
      cancelAnimationFrame(raf);
      unhook();
      art?.dispose();
      container.removeEventListener('pointerdown', start, true);
      container.removeEventListener('pointerup', end, true);
    },
  };
}
