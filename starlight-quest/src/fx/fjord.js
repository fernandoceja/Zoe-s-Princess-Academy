import { islandTunes } from './voyage.js';
import { glenTunes } from './rosewood.js';
import * as T from '../three.js';
import { makeMerger } from '../../js/cove.js?v=20261028r3';
import { HARBOR_SPOTS } from '../../js/harbor.js?v=20261028r3';
import { harborGeometry } from '../../js/worldmap.js?v=20261028r3';
import { workshop } from '../../js/toyWorkshop.js?v=20261028r3';
import { wavingArm } from './slipper.js';

const { center, pad } = harborGeometry();
const coral = 0xff6787,
  yellow = 0xffd750,
  tau = Math.PI * 2,
  gold = 0xffba34,
  ice = 0x96e6ff;
export const fjordLight = (x, z) => 1 - T.MathUtils.smoothstep(Math.hypot(x - center.x, z - center.z), 8, 15);
// Use the existing toy voices for the steam launch, dock bell and gull.
export const fjordTunes = {
  launch: islandTunes['canoe-song'],
  'dock-gull': islandTunes['tern-song'],
  'brass-bell': glenTunes['petal-song'],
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

// The launch and gull flank the path to the west. Leave the princess pad
// open between them and the bell. All three sit in front of the word flags.
const band = [
  ['boat', 'launch', 'wood', -9.56, 0.63, 1.77],
  ['gull', 'dock-gull', 'porcelain', -7.76, 2.26, 2.19],
  ['bell', 'brass-bell', 'gold', -4.94, 1.96, 2.87],
];
const bank = 1.63,
  red = 0xe83d45,
  white = 0xfff3cb,
  navy = 0x16549c;
function stage(oval, ring, bloom) {
  const u = pad.x - center.x,
    v = pad.z - center.z;
  ring(gold, u, 0.085, v, 2.18, 0.048);
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24;
    oval(i % 2 ? white : red, u + 2.15 * Math.sin(a), 0.115, v + 2.15 * Math.cos(a), 0.118, 0.07, 0.11);
  }
  for (const [key, , , x] of band) {
    oval(navy, x, 0.83, bank, 0.18, 0.99, 0.18);
    for (const y of [0.28, 0.67, 1.06, 1.45]) ring(white, x, y, bank, 0.173, 0.059);
    oval(red, x, 1.61, bank, 0.78, 0.145, 0.6);
    ring(gold, x, 1.64, bank, 0.61, 0.055);
    for (let i = -1; i <= 1; i++) oval(white, x + 0.21 * i, 1.61, bank + 0.56, 0.07);
    if (key === 'bell') {
      oval(navy, x, 2.3, bank - 0.28, 0.098, 0.79, 0.1);
      oval(gold, x, 2.94, bank - 0.1, 0.13, 0.13, 0.3);
    }
  }
  // Scalloped painted fascia on the boathouse gable, and a rosette.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      oval(
        j % 2 ? white : gold,
        -5.6 + side * (0.09 + j * 0.18),
        3.68 - (0.09 + j * 0.18) * 1.4,
        -2.16,
        0.123,
        0.135,
        0.077,
      );
    }
  }
  bloom(-5.6, 2.32, -2.11, 0.38);
}
function trim(key) {
  return (oval, ring, bloom) => {
    if (key === 'boat') {
      for (let i = -1; i <= 1; i++) oval(navy, -0.35 + i * 0.174, 0.74, 0.261, 0.069, 0.083, 0.029);
      for (const side of [-1, 1]) oval(gold, 0, 0.28, 0.604 * side, 0.75, 0.047, 0.044);
      oval(red, 0.38, 1.45, 0.03, 0.123, 0.052, 0.03);
    } else if (key === 'gull') {
      oval(navy, 0.19, 0.211, 0, 0.113, 0.04, 0.106);
      oval(white, 0.19, 0.242, 0, 0.086, 0.041, 0.087);
      oval(red, 0.134, 0.057, 0, 0.069, 0.03, 0.107);
      for (const side of [-1, 1]) oval(gold, 0.064, -0.175, side * 0.048, 0.054, 0.018, 0.03);
    } else {
      ring(red, 0, -0.292, 0, 0.252, 0.029);
      ring(ice, 0, -0.351, 0, 0.252, 0.022);
      oval(navy, 0, -0.545, 0, 0.074);
      for (const side of [-1, 1]) oval(red, side * 0.104, 0.024, 0, 0.126, 0.072, 0.045, side * 0.45);
    }
  };
}
// Each carving is a second handle for the matching harbor prop. Extend its
// existing ray test so quests, treasure and princesses still win first.
function echo(scene, it, body, key, x, size, height) {
  const toy = new T.Mesh(body.geometry, body.material);
  toy.position.set(center.x + x, height, center.z + bank);
  toy.rotation.y = key === 'gull' ? -0.6 : 0;
  toy.scale.setScalar(size);
  toy.userData.closeOnly = true;
  scene.add(toy);
  const sphere = new T.Sphere(new T.Vector3(toy.position.x, 2.14, toy.position.z), 0.88);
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
    toy.scale.setScalar(size * (1 + pulse * (still ? 0.12 : key === 'gull' ? 0.25 : 0.14)));
    toy.position.y = height + bow + (still ? 0 : key === 'gull' ? 0.6 * Math.abs(beat) : 0.22 * pulse);
    toy.rotation.z = beat * (key === 'bell' ? 0.73 : 0.32);
    toy.rotation.y = key === 'gull' ? -0.6 + 0.74 * beat : 0;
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
    c.fillStyle = '#aeeaff';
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

export function installFjord(scene, canvas = paint) {
  const doll = scene.children.find(
    (o) => o.userData.doll && o.children.some((c) => c.userData.npcId === 'anna'),
  );
  const distance = (o) => Math.hypot(o.position.x - center.x, o.position.z - center.z);
  const clearing = scene.children.find((o) => o.isMesh && o.geometry.attributes.color && distance(o) < 0.001);
  if (!doll || !clearing) return;
  const kit = workshop(T, canvas),
    wave = wavingArm(doll),
    flowers = trail(scene, canvas),
    toys = [];

  decorate(clearing, kit, stage);
  for (const g of [...scene.children]) {
    if (!g.isGroup || distance(g) > 11) continue;
    const it = g.children.find((m) => m.userData.tapItem)?.userData.tapItem;
    if (it?.kind !== 'cove' || it.secret || !it.react) continue;
    const spec = band.find(([key]) => {
      const [x, z] = HARBOR_SPOTS[key];
      return Math.hypot(g.position.x - center.x - x, g.position.z - center.z - z) < 0.05;
    });
    if (!spec) continue;
    const [key, name, finish, x, size, height] = spec,
      body = key === 'boat' ? g.children[0].children[0] : g.children[0];
    decorate(body, kit, trim(key));
    body.material = kit.finish(finish, { vertexColors: true, side: T.DoubleSide });
    it.kind = name;
    toys.push(echo(scene, it, body, key, x, size, height));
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
      flowers(!still && fjordLight(pos.x, pos.z) > 0.1);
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
