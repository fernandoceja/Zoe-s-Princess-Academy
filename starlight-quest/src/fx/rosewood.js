// Rosewood Glen. The word signs remain in the original unlit lettering batch.
import * as T from '../three.js';
import { makeMerger } from '../../js/cove.js?v=20261028r3';
import { GLEN_SPOTS } from '../../js/glen.js?v=20261028r3';
import { glenGeometry } from '../../js/worldmap.js?v=20261028r3';
import { workshop } from '../../js/toyWorkshop.js?v=20261028r3';
import { wavingArm } from './slipper.js';

const { center, pad } = glenGeometry();
const tau = Math.PI * 2,
  jade = 0x20856a,
  coral = 0xec376b,
  yellow = 0xffbb32,
  cream = 0xfff4ce,
  honey = 0xc6753b;
export const glenLight = (x, z) => 1 - T.MathUtils.smoothstep(Math.hypot(x - center.x, z - center.z), 8, 15);
export const glenTunes = {
  'rose-song': [523, 659, 784, 1047],
  'robin-song': [1319, 1760, 1568, 1319, 1568],
  'petal-song': [1175, 988, 784, 659, 587],
};
function paint(draw, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  return new T.CanvasTexture(canvas);
}

// Each part joins its parent's own non-indexed geometry.
function decorate(mesh, kit, draw) {
  const parts = makeMerger(T),
    ball = new T.SphereGeometry(1, 8, 5);
  const oval = (c, x, y, z, w, h = w, d = w, angle = 0) => parts.add(ball, c, x, y, z, 0, 0, angle, w, h, d);
  const ring = (c, x, y, z, r, t) => parts.add(new T.TorusGeometry(r, t, 5, 24), c, x, y, z, Math.PI / 2);
  function bloom(x, y, z, r) {
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5;
      oval(coral, x - r * 0.58 * Math.sin(a), y + r * 0.58 * Math.cos(a), z, r * 0.41, r * 0.62, r * 0.26, a);
    }
    oval(yellow, x, y, z + 0.19 * r, 0.39 * r);
  }
  draw(oval, ring, bloom);
  const extra = kit.bake(parts.build()),
    base = mesh.geometry;
  for (const key of ['position', 'color', 'normal']) {
    const a = base.attributes[key].array,
      b = extra.attributes[key].array;
    const joined = new Float32Array(a.length + b.length);
    joined.set(a);
    joined.set(b, a.length);
    base.setAttribute(key, new T.BufferAttribute(joined, 3));
  }
  base.computeBoundingBox();
  base.computeBoundingSphere();
  extra.dispose();
  ball.dispose();
}

// A low scalloped garden fence behind the welcome pad, with a carved
// flower on each painted picket. Keep the eye line to the bird clear.
function grove(oval, ring, bloom) {
  const x = pad.x - center.x,
    z = pad.z - center.z;
  ring(jade, x, 0.08, z, 2.21, 0.065);
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28;
    oval(i % 2 ? cream : yellow, x + 2.21 * Math.sin(a), 0.13, z + 2.21 * Math.cos(a), 0.105, 0.08, 0.105);
  }
  for (let i = -3; i <= 3; i++) {
    const u = x + i * 0.54,
      v = z - 2.85 + 0.085 * i * i,
      h = 0.8 + 0.055 * i * i;
    oval(honey, u, h / 2, v, 0.29, h * 0.65, 0.16);
    oval(cream, u, h / 2, v + 0.07, 0.25, h * 0.63, 0.14);
    oval(jade, u, 0.18, v + 0.18, 0.38, 0.26, 0.31);
    bloom(u, h * 0.85, v + 0.23, 0.23);
  }
  for (const [u, v] of [
    [0, -7.4],
    [3.2, 6.3],
  ]) {
    for (const s of [-1, 1]) {
      for (const h of [0.25, 1.94]) ring(yellow, u + 1.5 * s, h, v, 0.174, 0.044);
      oval(jade, u + 1.5 * s, 0.22, v, 0.35, 0.29, 0.31);
    }
    for (let j = 0; j <= 6; j++) {
      const a = (j * Math.PI) / 6;
      bloom(u + 1.5 * Math.cos(a), 2.15 + 1.5 * Math.sin(a), v + 0.26, j === 3 ? 0.39 : 0.23);
    }
  }
  // Extend the existing chime post above the foreground tree canopy.
  const [cx, cz] = GLEN_SPOTS.chime;
  oval(honey, cx - 1.1, 3.3, cz, 0.12, 0.93, 0.12);
  oval(jade, cx - 0.22, 4.05, cz, 1.22, 0.135, 0.145);
  for (const h of [2.8, 3.9]) ring(yellow, cx - 1.1, h, cz, 0.14, 0.043);
  bloom(cx - 1.1, 4.07, cz + 0.17, 0.29);
}
function rose(oval, ring, bloom) {
  for (const s of [-1, 1]) {
    oval(jade, s * 0.32, 0.62, 0, 0.19, 0.45, 0.13, -s * 0.86);
    oval(0x91cb50, s * 0.29, 0.62, 0.09, 0.04, 0.38, 0.06, -s * 0.86);
  }
  bloom(0, 1.47, 0.1, 0.59);
  bloom(0, 1.47, 0.32, 0.33);
  ring(yellow, 0, 0.18, 0, 0.29, 0.05);
  oval(honey, 0, 0.1, 0, 0.31, 0.14, 0.31);
}
function robin(oval, ring) {
  oval(cream, 0, 1.27, 0.24, 0.34, 0.29, 0.19);
  oval(coral, 0, 1.49, 0.04, 0.45, 0.076, 0.39);
  for (const s of [-1, 1]) {
    oval(0x168ba8, s * 0.46, 1.36, 0, 0.32, 0.14, 0.29, s * 0.44);
    oval(cream, s * 0.56, 1.4, 0.185, 0.15, 0.05, 0.08, s * 0.44);
    oval(0xff9995, s * 0.19, 1.59, 0.34, 0.066, 0.045, 0.043);
    oval(cream, s * 0.15 + 0.015, 1.72, 0.373, 0.019);
  }
  oval(yellow, 0, 1.88, 0.12, 0.097, 0.195, 0.09, -0.37);
  ring(yellow, 0, 0.8, 0, 0.18, 0.052);
  ring(jade, 0, 0.59, 0, 0.18, 0.06);
}
function bells(oval, ring) {
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.25,
      y = 1.55 - (i % 3) * 0.18;
    oval(i % 2 ? jade : coral, x, y + 0.145, 0, 0.115, 0.21, 0.12);
    ring(yellow, x, y + 0.05, 0, 0.123, 0.027);
    oval(yellow, x, y - 0.135, 0, 0.074);
  }
}
function trail(scene, canvas) {
  const mat = scene.children.find(
    (o) =>
      o.isPoints &&
      o.material.size === 0.82 &&
      o.geometry.attributes.position.count === 24 &&
      o.material.vertexColors,
  )?.material;
  if (!mat) return () => {};
  const original = mat.map;
  const flower = canvas((c) => {
    c.fillStyle = '#ffbfd2';
    for (let j = 0; j < 5; j++) {
      const a = (j * tau) / 5;
      c.beginPath();
      c.arc(32 + 16 * Math.sin(a), 32 + 16 * Math.cos(a), 11, 0, tau);
      c.fill();
    }
    c.fillStyle = '#ffc046';
    c.beginPath();
    c.arc(32, 32, 8, 0, tau);
    c.fill();
  }, 64);
  mat.addEventListener('dispose', () => flower.dispose());
  return (active) => {
    if (active) mat.map = flower;
    else if (mat.map === flower) mat.map = original;
  };
}

export function installRosewood(scene, canvas = paint) {
  const doll = scene.children.find(
    (o) => o.userData.doll && o.children.some((c) => c.userData.npcId === 'aurora'),
  );
  const distance = (o) => Math.hypot(o.position.x - center.x, o.position.z - center.z);
  const clearing = scene.children.find((o) => o.isMesh && o.geometry.attributes.color && distance(o) < 0.001);
  if (!doll || !clearing) return;
  const kit = workshop(T, canvas),
    wave = wavingArm(doll),
    flowers = trail(scene, canvas),
    toys = [];
  const designs = [
    ['rose', 'rose-song', 'candy', rose],
    ['bird', 'robin-song', 'porcelain', robin],
    ['chime', 'petal-song', 'wood', bells],
  ];
  decorate(clearing, kit, grove);
  for (const g of scene.children) {
    if (!g.isGroup || distance(g) > 11) continue;
    const it = g.children.find((m) => m.userData.tapItem)?.userData.tapItem;
    if (it?.kind !== 'cove' || it.secret || !it.react) continue;
    const body = g.children.find((m) => m.isMesh && m !== it.hit);
    if (!body) continue;
    // The six garden props all have the same hit radius. Match by anchor
    // and exclude every word sign before touching any reaction or material.
    const spec = designs.find(([key]) => {
      const [x, z] = GLEN_SPOTS[key];
      return Math.hypot(g.position.x - center.x - x, g.position.z - center.z - z) < 0.05;
    });
    if (!spec) continue;
    const [, name, finish, draw] = spec;
    decorate(body, kit, draw);
    body.material = kit.finish(finish, { vertexColors: true, side: T.DoubleSide });
    if (draw === bells) {
      // Keep the sound, flash and touch target on the raised bells, even
      // when the original reaction returns its group to baseY.
      g.position.y = it.baseY = 1.55;
      it.hit.position.y = 1.37;
      it.glow.position.y = 1.42;
    }
    it.kind = name;
    g.userData.closeOnly = true;
    toys.push({ body, it });
  }
  let noticed = false,
    greeting = 1,
    cheer = 1;
  return {
    celebrate() {
      cheer = 0;
    },
    update(pos, dt, still) {
      if (!pos) return;
      flowers(!still && glenLight(pos.x, pos.z) > 0.1);
      const d = Math.hypot(pos.x - doll.position.x, pos.z - doll.position.z);
      if (!noticed && d < 7) {
        noticed = true;
        greeting = 0;
      }
      if (d > 9) noticed = false;
      if (greeting === 1 && cheer === 1) return;
      greeting = still ? 1 : Math.min(1, greeting + dt / 1.35);
      cheer = still ? 1 : Math.min(1, cheer + dt / 1.16);
      wave(
        greeting === 1 ? 0 : Math.sin(Math.PI * greeting) ** 0.6 * (2 + 0.38 * Math.sin(tau * 3 * greeting)),
      );
      const bow = cheer === 1 ? 0 : Math.sin(Math.PI * cheer) ** 2;
      doll.userData.pose = -0.14 * bow;
      doll.rotation.x = 0.17 * bow;
      for (const { body, it } of toys)
        if (!(it.t >= 0)) body.position.y = 0.2 * bow * Math.abs(Math.sin(2 * tau * cheer));
    },
  };
}
