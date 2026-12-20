import { teaTargets, crossedDoor, stepTea } from '../flow/teaWalk.js';
import { atGate, hallTargets, stepHall } from '../flow/hallWalk.js';
import * as T from '../three.js';
import { CASTLE_POS } from '../../js/worldmap.js?v=20261028r3';
import { hallArt } from './hallArt.js';
import { getFxStatus, onWorldFrame } from './worldfx.js';
import { DRAG_START_PX } from '../flow/playfix.js';

const clamp = T.MathUtils.clamp;
const music = {
  hall: [784, 659, 523],
  bear: [262, 330, 262],
  rabbit: [880, 1047, 880],
  mouse: [1319, 1568],
  cupcake: [587, 740, 880],
  pot: [523, 659, 784],
  stand: [659, 784, 988, 784],
  bell: [784, 1047, 1319, 1568, 1319, 1047, 1568],
  enter: [523, 659, 784],
  throne: [392, 523],
  crown: [392, 523, 659, 784, 659, 784, 1047],
  trumpet: [392, 392, 523, 784],
  chandelier: [1568, 1318, 1047, 784],
  knight: [330, 494, 659, 330],
  tea: [659, 784, 988],
  mirror: [784, 1047],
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
  let inTea = false,
    glide = null,
    shift = 0;
  function switchRoom(tea) {
    inTea = tea;
    (tea ? art.salon : art.scene).add(art.zoe, art.contact);
    art.tea.reset();
    sitting = false;
    art.zoe.rotation.y = tea ? -Math.PI / 2 : Math.PI / 2;
    pos.set(tea ? 5.01 : -5.01, 0.12, 3.25);
  }
  function cross() {
    if (glide) return;
    glide = { start: now, toTea: !inTea };
    tune(inTea ? 'hall' : 'tea');
  }
  function slide(still) {
    if (!glide) return;
    const t = still ? 1 : Math.min(1, (now - glide.start) / 0.54);
    if (t >= 0.5 && inTea !== glide.toTea) switchRoom(glide.toTea);
    // A wash of sunlight covers the handoff. Never draw both rooms.
    const f = 1 - Math.abs(2 * t - 1);
    shift = (inTea ? 1 : -1) * f * f * 4;
    container.style.setProperty('--room-light', String(Math.min(1, f * f * 1.65)));
    if (t === 1) {
      glide = null;
      container.style.removeProperty('--room-light');
    }
  }
  function leave(travel = false) {
    if (!inside) return;
    cancelAnimationFrame(raf);
    glide = null;
    shift = 0;
    container.style.removeProperty('--room-light');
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
      switchRoom(false);
      pos.copy(home);
      art.zoe.rotation.y = 0;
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
    pos.set(0, 0.12, -1.28);
  }
  function play(id) {
    if (id === 'tea' || id === 'hall') return cross();
    if (inTea) {
      if (art.tea.play(id, now)) tune(id);
      return;
    }
    if (id === 'outside') return leave();
    if (id === 'mirror') return ui.wardrobe();
    if (id === 'throne') {
      if (sitting) return stand();
      sitting = true;
      sitTime = now;
      from.copy(pos);
    }
    if (now - (elapsed[id] ?? -10) < 0.44) return;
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
        dist(project([CASTLE_POS.x, 1.4, CASTLE_POS.z + 0.7], frame.camera)) < Math.max(38, rect.height * 0.115)
      )
        enter();
      return;
    }
    if (transition || glide || !art) return;
    let best = 1,
      id;
    for (const [key, target] of Object.entries(inTea ? teaTargets : hallTargets)) {
      const score = dist(project(target)) / Math.max(29, (target[3] * rect.width) / (camera.right - camera.left));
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
    slide(still);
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
      if (inTea) stepTea(pos, x * step, z * step);
      else if (stepHall(pos, x * step, z * step)) {
        leave();
        return;
      }
      if (crossedDoor(pos, x, inTea)) cross();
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
    wave(!still && sitting && w < 1 ? (2 + 0.38 * Math.sin(6 * Math.PI * w)) * Math.sin(Math.PI * w) ** 0.6 : 0);
    shoes.forEach((shoe, i) => {
      shoe.visible = sitting && climb > 0.94;
      shoe.rotation.x = still ? 0 : -0.32 + 0.47 * Math.sin(5 * now + i * Math.PI);
    });
    if (inTea) return art.tea.update(now, still);
    const progress = (key, length) => Math.min(1, (now - (elapsed[key] ?? -20)) / length);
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
      if (!ui.map()) {
        input.poll();
        if (input.consumePause() && !transition) ui.pause();
        if (!ui.blocked()) {
          now += dt;
          animate(dt, still);
          if (!inside) return;
          const ratio = container.clientWidth / Math.max(1, container.clientHeight);
          const height = Math.max(16.7, 15.7 / ratio),
            width = height * ratio;
          const pan = inTea ? 0 : Math.max(0, 8.6 - width / 2);
          camera.left = -width / 2;
          camera.right = width / 2;
          camera.top = height / 2;
          camera.bottom = -height / 2;
          camera.updateProjectionMatrix();
          const focus = ratio > 1 ? 2.16 : 1.45;
          camera.position.set(clamp(pos.x * 0.66, -pan, pan) + shift, focus + 13.9, 17);
          camera.lookAt(camera.position.x, focus, 0);
          frame.renderer.render(inTea ? art.salon : art.scene, camera);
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
