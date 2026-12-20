// Wayfinder Isle. Keep the world builder's hit targets, flight path and shape puzzle.
import * as T from '../three.js';
import { makeMerger } from '../../js/cove.js?v=20261028r3';
import { isleGeometry } from '../../js/worldmap.js?v=20261028r3';
import { workshop } from '../../js/toyWorkshop.js?v=20261028r3';
import { wavingArm } from './slipper.js';

const { center, pad } = isleGeometry();
const tau = Math.PI * 2,
  jade = 0x029991,
  coral = 0xff5340,
  yellow = 0xffbf27,
  cream = 0xfff4ce,
  wood = 0x9b4828;
export const isleLight = (x, z) => 1 - T.MathUtils.smoothstep(Math.hypot(x - center.x, z - center.z), 8, 15);
export const islandTunes = {
  'canoe-song': [392, 523, 659, 523, 392],
  'conch-song': [330, 494, 659],
  'tern-song': [1175, 1568, 1319, 1760],
};

function paint(draw, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  return new T.CanvasTexture(canvas);
}

// Each part joins its parent's own non-indexed geometry. Retain the lagoon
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

function landing(oval, ring, bloom) {
  const x = pad.x - center.x,
    z = pad.z - center.z;
  ring(jade, x, 0.065, z, 2.19, 0.07);
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24;
    oval(i % 3 ? cream : yellow, x + 2.19 * Math.cos(a), 0.13, z + 2.19 * Math.sin(a), 0.11, 0.08, 0.11);
  }
  // Two splayed paddle stands with hibiscus rosettes, clear of the path.
  for (const s of [-1, 1]) {
    const u = x + 3.1 * s,
      v = z - 0.45;
    oval(jade, u, 0.16, v, 1.05, 0.24, 0.53);
    for (let j = -1; j <= 1; j++) {
      const a = j * 0.37,
        h = j ? 1.62 : 2.06;
      oval(wood, u - h * 0.5 * Math.sin(a), h * 0.5 * Math.cos(a), v, 0.095, h * 0.55, 0.095, a);
      const px = u - h * Math.sin(a),
        py = h * Math.cos(a);
      oval(wood, px, py, v, 0.39, 0.98, 0.14, a);
      oval(j ? jade : coral, px, py, v + 0.06, 0.33, 0.9, 0.13, a);
      oval(cream, px, py, v + 0.18, 0.23, 0.31, 0.045, a);
      oval(yellow, px, py, v + 0.21, 0.14, 0.21, 0.04, a);
    }
    bloom(u, 0.77, v + 0.39, 0.59);
    for (const sign of [-1, 1])
      oval(0x79c633, u + sign * 0.55, 0.54, v + 0.24, 0.23, 0.61, 0.13, -sign * 0.88);
  }
  ring(jade, 0, 0.078, 2.4, 1.2, 0.06);
  ring(coral, 0, 0.08, 2.4, 1.39, 0.04);
}

function canoe(oval) {
  for (const s of [-1, 1]) {
    oval(jade, s * 0.39, 0.41, 0, 0.105, 0.125, 1.34);
    for (let j = -2; j <= 2; j++) oval(j % 2 ? cream : yellow, s * 0.48, 0.39, j * 0.38, 0.042, 0.063, 0.103);
    oval(coral, 0, 0.55, s * 1.59, 0.23, 0.17, 0.32);
  }
  // Mast and a striped, curved toy sail, across the hull's long axis.
  oval(wood, 0, 1.32, -0.3, 0.046, 1.12, 0.046);
  for (let i = 0; i < 11; i++) {
    const t = i / 11,
      w = 0.74 * (1 - t);
    oval(
      [coral, cream, jade, cream][Math.floor(i / 3)],
      0.19 * Math.sin(t * Math.PI),
      0.86 + i * 0.135,
      w - 0.3,
      0.088,
      0.123,
      w + 0.05,
    );
  }
  oval(yellow, 0, 2.4, -0.3, 0.126);
}
function conch(oval, _ring, bloom) {
  for (let j = 0; j < 13; j++) {
    const a = (j * tau) / 13;
    oval(j % 2 ? cream : yellow, 0.37 * Math.sin(a), 0.43 + 0.25 * Math.cos(a), 0.65, 0.067);
  }
  for (let s of [-1, 1]) oval(jade, 0.31 * s, 0.71, 0.08, 0.09, 0.13, 0.27, -s * 0.44);
  bloom(0, 0.89, 0.19, 0.26);
}
function tern(oval) {
  for (const s of [-1, 1]) {
    oval(jade, s * 0.59, 0.397, -0.03, 0.294, 0.036, 0.136, 0.11 * s);
    oval(yellow, s * 0.73, 0.422, -0.035, 0.082, 0.024, 0.12, 0.11 * s);
    oval(0x282947, 0.074 * s, 0.47, 0.487, 0.032);
  }
  oval(coral, 0, 0.36, 0.29, 0.182, 0.057, 0.144);
  oval(coral, 0, 0.43, 0.66, 0.067, 0.052, 0.127);
  oval(yellow, 0, 0.554, 0.32, 0.093, 0.085, 0.18);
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
    c.fillStyle = '#fff4c7';
    for (let j = 0; j < 5; j++) {
      const a = (j * tau) / 5;
      c.beginPath();
      c.arc(32 + 16 * Math.sin(a), 32 + 16 * Math.cos(a), 11, 0, tau);
      c.fill();
    }
    c.fillStyle = '#ff9629';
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

export function installVoyage(scene, canvas = paint) {
  const doll = scene.children.find(
    (o) => o.userData.doll && o.children.some((c) => c.userData.npcId === 'moana'),
  );
  const distance = (o) => Math.hypot(o.position.x - center.x, o.position.z - center.z);
  const sand = scene.children.find((o) => o.isMesh && o.geometry.attributes.color && distance(o) < 0.001);
  if (!doll || !sand) return;
  const kit = workshop(T, canvas),
    wave = wavingArm(doll),
    flowers = trail(scene, canvas),
    toys = [];
  decorate(sand, kit, landing);
  for (const g of scene.children) {
    if (!g.isGroup || distance(g) > 11) continue;
    const it = g.children.find((m) => m.userData.tapItem)?.userData.tapItem;
    if (it?.kind !== 'cove' || it.secret || !it.react || g.userData.coco) continue;
    const body = g.children.find((m) => m.isMesh && m !== it.hit && m.material === sand.material);
    if (!body) continue;
    // Land builders share the generic 'cove' type. Distinguish the original
    // moving props by hit radius, even if a treasure has shifted their origin.
    const spec = {
      1.5: ['canoe-song', 'wood', canoe],
      1.1: ['conch-song', 'porcelain', conch],
      0.95: ['tern-song', 'candy', tern],
    }[it.hit.scale.x];
    if (!spec) continue;
    const [name, finish, draw] = spec;
    decorate(body, kit, draw);
    body.material = kit.finish(finish, { vertexColors: true, side: T.DoubleSide });
    it.kind = name;
    toys.push(body);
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
      flowers(!still && isleLight(pos.x, pos.z) > 0.1);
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
      for (const toy of toys) toy.position.y = 0.34 * bow * Math.abs(Math.sin(2 * tau * cheer));
    },
  };
}
