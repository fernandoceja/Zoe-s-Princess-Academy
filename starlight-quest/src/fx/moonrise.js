// Jasmine's garden. Keep all three story lanterns and their navigation untouched.
import * as T from '../three.js';
import { makeMerger } from '../../js/cove.js?v=20261028r3';
import { gardenGeometry } from '../../js/worldmap.js?v=20261028r3';
import { workshop } from '../../js/toyWorkshop.js?v=20261028r3';
import { wavingArm } from './slipper.js';

const { center, pad } = gardenGeometry();
const tau = Math.PI * 2,
  jade = 0x16d9cc,
  coral = 0xff639d,
  yellow = 0xffcd50,
  cream = 0xfff4ce,
  violet = 0x703caf;
export const gardenLight = (x, z) =>
  1 - T.MathUtils.smoothstep(Math.hypot(x - center.x, z - center.z), 8, 15);
export const gardenTunes = {
  'moon-song': [659, 784, 988, 784, 659],
  'jet-song': [523, 659, 784, 1047, 1319],
  'bloom-song': [880, 1175, 988, 1319],
};
function paint(draw, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  return new T.CanvasTexture(canvas);
}

// Each part joins its parent's own non-indexed geometry. Retain the pond
// vertex colours so the original water mask and reflections keep working.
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

function court(oval, ring, bloom) {
  // A low scalloped lapis-and-gold rim leaves the stepping tiles clear.
  for (let i = 0; i < 48; i++) {
    const a = (tau * i) / 48,
      x = 3.39 * Math.cos(a),
      z = 2.71 * Math.sin(a) - 0.2;
    oval(i % 2 ? jade : violet, x, 0.105, z, 0.215, 0.105, 0.21);
    if (i % 2 === 0) oval(yellow, x, 0.212, z, 0.076);
  }
  ring(yellow, 0, 0.42, -5.3, 1.31, 0.09);
  ring(jade, 0, 0.25, -5.3, 1.4, 0.068);
  ring(yellow, 0, 0.91, -5.3, 0.61, 0.063);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    oval(i % 2 ? coral : cream, 1.28 * Math.sin(a), 0.51, -5.3 + 1.28 * Math.cos(a), 0.12, 0.165, 0.12);
  }
  const x = pad.x - center.x,
    z = pad.z - center.z;
  ring(yellow, x, 0.08, z, 2.15, 0.065);
  // Gilded finials and pink jasmine rosettes on the existing arch posts.
  for (const u of [-1.4, 3]) {
    for (const h of [0.22, 0.46, 1.75]) ring(yellow, u, h, 9.3, 0.2, 0.047);
    oval(jade, u, 0.32, 9.3, 0.21, 0.32, 0.21);
    bloom(u, 1.98, 9.48, 0.31);
  }
  for (const s of [-1, 1]) {
    oval(violet, x + s * 2.35, 0.17, z - 0.9, 0.64, 0.25, 0.53);
    ring(yellow, x + s * 2.35, 0.32, z - 0.9, 0.49, 0.055);
    for (let j = -1; j <= 1; j++)
      oval(jade, x + s * 2.35 + j * 0.28, 0.58, z - 0.9, 0.16, j ? 0.47 : 0.72, 0.14, -0.48 * j);
    bloom(x + s * 2.35, 0.6, z - 0.6, 0.35);
  }
}
function jet(oval) {
  // The original jet stretches. A crown of glass drops rides along with it.
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    oval(
      i % 2 ? jade : 0x88ccff,
      0.35 * Math.sin(a),
      0.41,
      0.35 * Math.cos(a),
      0.083,
      i % 2 ? 0.21 : 0.14,
      0.083,
    );
  }
  oval(yellow, 0, 0.88, 0, 0.112);
}
function jasmine(oval, ring, bloom) {
  for (const [x, z, h] of [
    [0, 0, 0.95],
    [0.55, 0.3, 0.7],
    [-0.5, 0.35, 0.78],
    [0.3, -0.55, 0.85],
    [-0.35, -0.5, 0.65],
  ]) {
    bloom(x, h + 0.2, z + 0.07, 0.26);
    oval(jade, x - 0.1, h * 0.6, z, 0.09, 0.2, 0.06, 0.73);
  }
}
function moon(oval, ring) {
  // A tiny sleeping moon on the west half of the moving reflection.
  const x = -1.15,
    z = -0.25;
  oval(cream, x, 0.122, z, 0.65, 0.05, 0.66);
  ring(yellow, x, 0.134, z, 0.66, 0.035);
  for (const s of [-1, 1]) {
    oval(coral, x + s * 0.38, 0.17, z + 0.12, 0.105, 0.02, 0.073);
    for (let j = -2; j <= 2; j++)
      oval(0x442267, x + s * 0.235 + 0.046 * j, 0.19, z - 0.07 - 0.013 * j * j, 0.035, 0.014, 0.03);
  }
  for (let j = -3; j <= 3; j++)
    oval(violet, x + 0.04 * j, 0.19, z + 0.24 - 0.006 * j * j, 0.032, 0.017, 0.03);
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
    c.fillStyle = '#ffe0ff';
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

export function installMoonrise(scene, canvas = paint) {
  const doll = scene.children.find(
    (o) => o.userData.doll && o.children.some((c) => c.userData.npcId === 'jasmine'),
  );
  const distance = (o) => Math.hypot(o.position.x - center.x, o.position.z - center.z);
  const courtMesh = scene.children.find(
    (o) => o.isMesh && o.geometry.attributes.color && distance(o) < 0.001,
  );
  if (!doll || !courtMesh) return;
  const kit = workshop(T, canvas),
    wave = wavingArm(doll),
    flowers = trail(scene, canvas),
    toys = [];
  decorate(courtMesh, kit, court);
  for (const g of scene.children) {
    if (!g.isGroup || distance(g) > 11) continue;
    const it = g.children.find((m) => m.userData.tapItem)?.userData.tapItem;
    if (it?.kind !== 'cove' || it.secret || !it.react) continue;
    const body = g.children.find((m) => m.isMesh && m !== it.hit);
    if (!body) continue;
    // Land builders share the generic 'cove' type. Distinguish the original
    // moving props by hit radius, even if a treasure has shifted their origin.
    const spec = {
      1.25: ['jet-song', 'porcelain', jet],
      1.2: ['bloom-song', 'candy', jasmine],
      2.1: ['moon-song', null, moon],
    }[it.hit.scale.x];
    if (!spec) continue;
    const [name, finish, draw] = spec;
    decorate(body, kit, draw);
    if (finish) body.material = kit.finish(finish, { vertexColors: true, side: T.DoubleSide });
    it.kind = name;
    // The original flower tween only resets scale on its last frame.
    if (draw === jasmine) {
      const open = it.react;
      it.react = (item, p) => {
        open(item, p);
        if (p >= 1) body.rotation.y = 0;
      };
    }
    toys.push({ body, y: body.position.y });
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
      flowers(!still && gardenLight(pos.x, pos.z) > 0.1);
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
      for (const { body, y } of toys) body.position.y = y + 0.18 * bow * Math.abs(Math.sin(2 * tau * cheer));
    },
  };
}
