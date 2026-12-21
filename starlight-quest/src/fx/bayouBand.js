import * as T from '../three.js';
import { makeMerger } from '../../js/cove.js?v=20261028r3';
import { BAYOU_SPOTS } from '../../js/bayou.js?v=20261028r3';
import { bayouGeometry } from '../../js/worldmap.js?v=20261028r3';
import { workshop } from '../../js/toyWorkshop.js?v=20261028r3';
import { wavingArm } from './slipper.js';

const { center, pad } = bayouGeometry();
const coral = 0xff6787,
  yellow = 0xffd750,
  tau = Math.PI * 2,
  gold = 0xffba34,
  jade = 0x13957a;
export const bayouLight = (x, z) => 1 - T.MathUtils.smoothstep(Math.hypot(x - center.x, z - center.z), 8, 15);
export const bayouTunes = {
  'lotus-bell': [659, 784, 988, 1319],
  'turtle-bass': [262, 330, 294, 392, 262],
  'skiff-song': [523, 784, 659, 784, 1047],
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

// Only the landing cypress, isolated by its palette and local footprint.
// Retain the collision radius. Lower the crown into a clipped hedge.
function topiary(geometry) {
  const { position: p, color: c } = geometry.attributes;
  const colors = new Set([0x8a6c4e, 0x7a5d41, 0x3f7a48, 0x52905a, 0x33683f, 0xa9c08f, 0xbccfa3]);
  const tint = new T.Color(),
    scale = new T.Vector3(0.62, 0.16, 0.62),
    v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    if (Math.hypot(x - 8.5, z - 3.6) > 2.4 || !colors.has(tint.fromBufferAttribute(c, i).getHex())) continue;
    const normal = geometry.attributes.normal;
    v.fromBufferAttribute(normal, i).divide(scale).normalize();
    normal.setXYZ(i, v.x, v.y, v.z);
    p.setXYZ(i, 8.5 + (x - 8.5) * 0.62, p.getY(i) * 0.16, 3.6 + (z - 3.6) * 0.62);
  }
}
const band = [
  ['lily', 'lotus-bell', 'candy', 4.55, 1.08],
  ['turtle', 'turtle-bass', 'porcelain', 7.83, 1.16],
  ['boat', 'skiff-song', 'wood', 9.78, 0.86],
];
const bank = 1.87;
function stage(oval, ring, bloom) {
  ring(gold, pad.x - center.x, 0.085, pad.z - center.z, 2.22, 0.045);
  for (const [, , , x] of band) {
    oval(0x80512c, x, 0.84, bank, 0.17, 0.95, 0.19);
    oval(jade, x, 1.67, bank, 0.88, 0.13, 0.66);
    ring(gold, x, 1.67, bank, 0.67, 0.048);
    for (let j = -1; j <= 1; j++) oval(j === 0 ? gold : 0xfff3b1, x + j * 0.23, 1.62, bank + 0.61, 0.075);
    bloom(x, 1.22, bank + 0.19, 0.21);
  }
}
function trim(key) {
  return (oval, ring, bloom) => {
    if (key === 'lily') {
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8;
        oval(
          i % 2 ? 0xff6696 : 0xffdac7,
          0.31 * Math.sin(a),
          0.35,
          0.31 * Math.cos(a),
          0.135,
          0.25,
          0.13,
          -a,
        );
      }
      oval(gold, 0, 0.72, 0, 0.16);
    } else if (key === 'turtle') {
      oval(jade, 0, 0.31, 0, 0.39, 0.19, 0.33);
      for (let j = -1; j <= 1; j++) oval(gold, j * 0.19, 0.49 - Math.abs(j) * 0.035, 0, 0.063);
      for (const side of [-1, 1]) oval(0xffa581, 0.58, 0.09, 0.134 * side, 0.055);
    } else {
      oval(jade, 0, 0.27, 0.49, 0.72, 0.093, 0.05);
      for (let j = -1; j <= 1; j++) oval(gold, j * 0.32, 0.27, 0.54, 0.055);
      oval(gold, -0.3, 0.83, 0, 0.04, 0.6, 0.04);
      oval(0xff567a, -0.09, 1.25, 0, 0.24, 0.135, 0.05);
    }
  };
}
// Each carving is a second handle for the matching water prop. Extend its
// existing ray test so quests, treasure and princesses still win first.
function echo(scene, it, body, key, x, size) {
  const toy = new T.Mesh(body.geometry, body.material);
  toy.position.set(center.x + x, 1.81, center.z + bank);
  toy.rotation.y = key === 'turtle' ? -0.6 : 0;
  toy.scale.setScalar(size);
  toy.userData.closeOnly = true;
  scene.add(toy);
  const sphere = new T.Sphere(new T.Vector3(toy.position.x, 2.17, toy.position.z), 0.91);
  const hit = it.hit,
    original = hit.raycast;
  hit.raycast = function (raycaster, hits) {
    original.call(this, raycaster, hits);
    if (!toy.visible) return;
    const point = raycaster.ray.intersectSphere(sphere, new T.Vector3());
    if (!point) return;
    const distance = point.distanceTo(raycaster.ray.origin);
    if (distance >= raycaster.near && distance <= raycaster.far) hits.push({ point, distance, object: this });
  };
  let moving = false;
  return (still, bow) => {
    const active = it.t >= 0 || bow > 0;
    if (!active && !moving) return;
    moving = active;
    const p = it.t >= 0 ? Math.min(1, it.t / it.dur) : 0;
    const pulse = Math.sin(Math.PI * p),
      beat = still ? 0 : pulse * Math.sin(tau * 2 * p);
    toy.scale.setScalar(size * (1 + pulse * (still ? 0.12 : key === 'lily' ? 0.48 : 0.18)));
    toy.position.y = 1.81 + bow + (still ? 0 : key === 'turtle' ? 0.6 * Math.abs(beat) : 0.22 * pulse);
    toy.rotation.z = beat * (key === 'boat' ? 0.44 : 0.16);
    toy.rotation.y = key === 'turtle' ? -0.6 + 0.74 * beat : 0;
  };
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
    c.fillStyle = '#ffefbb';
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

export function installBayouBand(scene, canvas = paint) {
  const doll = scene.children.find(
    (o) => o.userData.doll && o.children.some((c) => c.userData.npcId === 'tiana'),
  );
  const distance = (o) => Math.hypot(o.position.x - center.x, o.position.z - center.z);
  const clearing = scene.children.find((o) => o.isMesh && o.geometry.attributes.color && distance(o) < 0.001);
  if (!doll || !clearing) return;
  const kit = workshop(T, canvas),
    wave = wavingArm(doll),
    flowers = trail(scene, canvas),
    toys = [];

  topiary(clearing.geometry);
  decorate(clearing, kit, stage);
  for (const g of [...scene.children]) {
    if (!g.isGroup || distance(g) > 11) continue;
    const it = g.children.find((m) => m.userData.tapItem)?.userData.tapItem;
    if (it?.kind !== 'cove' || it.secret || !it.react) continue;
    const spec = band.find(([key]) => {
      const [x, z] = BAYOU_SPOTS[key];
      return Math.hypot(g.position.x - center.x - x, g.position.z - center.z - z) < 0.05;
    });
    if (!spec) continue;
    const [key, name, finish, x, size] = spec,
      body = g.children[0];
    decorate(body, kit, trim(key));
    body.material = kit.finish(finish, { vertexColors: true, side: T.DoubleSide });
    it.kind = name;
    toys.push(echo(scene, it, body, key, x, size));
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
      flowers(!still && bayouLight(pos.x, pos.z) > 0.1);
      const d = Math.hypot(pos.x - doll.position.x, pos.z - doll.position.z);
      if (!noticed && d < 7) {
        noticed = true;
        greeting = 0;
      }
      if (d > 9) noticed = false;
      if (greeting === 1 && cheer === 1) {
        for (const play of toys) play(still, 0);
        return;
      }
      greeting = still ? 1 : Math.min(1, greeting + dt / 1.35);
      cheer = still ? 1 : Math.min(1, cheer + dt / 1.16);
      wave(
        greeting === 1 ? 0 : Math.sin(Math.PI * greeting) ** 0.6 * (2 + 0.38 * Math.sin(tau * 3 * greeting)),
      );
      const bow = cheer === 1 ? 0 : Math.sin(Math.PI * cheer) ** 2;
      doll.userData.pose = -0.14 * bow;
      doll.rotation.x = 0.17 * bow;

      for (const play of toys) play(still, 0.24 * bow * Math.abs(Math.sin(2 * tau * cheer)));
    },
  };
}
