import assert from 'node:assert/strict';
import * as T from '../src/three.js';
import { buildBayou } from '../js/bayou.js';
import { bayouGeometry } from '../js/worldmap.js';
import { installBayouBand, bayouLight, bayouTunes } from '../src/fx/bayouBand.js';

const scene = new T.Scene(),
  doll = new T.Group(),
  { center, pad } = bayouGeometry();
doll.position.set(pad.x, 0, pad.z);
doll.userData.doll = true;
const skin = new T.Mesh(new T.SphereGeometry(0.1).translate(0.5, 0.8, 0), new T.MeshStandardMaterial());
skin.userData.npcId = 'tiana';
skin.material.userData.finish = 'skin';
const bind = skin.geometry.attributes.position.array.slice();
doll.add(skin);
scene.add(doll);
const items = [];
function addTappable(build, x, z, arg, color, secret) {
  const group = new T.Group();
  group.scale.setScalar(1.25);
  group.position.set(x, 0, z);
  const { hitR, glowY } = build(group, arg);
  const hit = new T.Mesh(new T.SphereGeometry(0.1)),
    glow = new T.Group();
  glow.position.y = glowY;
  hit.scale.setScalar(hitR);
  group.add(hit, glow);
  scene.add(group);
  const item = { group, hit, glow, secret, baseY: 0, kind: 'cove' };
  hit.userData.tapItem = item;
  items.push(item);
  return item;
}
const make = (_, create) => create();
buildBayou({
  THREE: T,
  scene,
  softDot: null,
  center,
  G: make,
  M: make,
  addCollider() {},
  addTappable,
  starGeometry: (r) => new T.CircleGeometry(r, 10),
});
const map = new T.CanvasTexture(null),
  trail = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size: 0.82, vertexColors: true, map }));
trail.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(72), 3));
scene.add(trail);
const count = () => {
  let n = 0;
  scene.traverse((m) => {
    if (m.isMesh) {
      n++;
      assert(m.geometry.attributes.position.array.every(Number.isFinite));
    }
  });
  return n;
};
const total = count(),
  hits = items.map((it) => it.hit);
const bank = scene.children.find((o) => o.isMesh && o.position.x === center.x && o.position.z === center.z);
function crownHeight() {
  const points = bank.geometry.attributes.position;
  let height = 0;
  for (let i = 0; i < points.count; i++)
    if (Math.hypot(points.getX(i) - 8.5, points.getZ(i) - 3.6) < 1) height = Math.max(height, points.getY(i));
  return height;
}
assert(crownHeight() > 4);
const fx = installBayouBand(scene, () => new T.CanvasTexture(null));

assert(crownHeight() < 1.25);
assert.equal(count(), total + 3);
assert.equal(new Set(Object.values(bayouTunes).map((a) => a.join())).size, 3);
assert.deepEqual(
  items.filter((it) => it.secret).map((it) => it.secret),
  ['tally-board', 'tally-9', 'tally-5', 'tally-7'],
);
const musical = items.filter((it) => bayouTunes[it.kind]);
assert.deepEqual(
  musical.map((it) => it.kind),
  ['lotus-bell', 'skiff-song', 'turtle-bass'],
);
items.forEach((it, i) => assert.equal(it.hit, hits[i]));
const toys = scene.children.filter((m) => m.userData.closeOnly && m.isMesh);
assert.equal(toys.length, 3);
for (const toy of toys) {
  const origin = toy.position.clone();
  origin.y += 7;
  const ray = new T.Raycaster(origin, new T.Vector3(0, -1, 0));
  const found = ray.intersectObjects(
    musical.map((it) => it.hit),
    false,
  );
  assert.equal(found.length, 1);
  const it = found[0].object.userData.tapItem;
  assert(!it.secret);
  const size = toy.scale.clone(),
    base = toy.position.clone();
  it.t = it.dur * 0.35;
  fx.update(doll.position, 0.01, false);
  assert(toy.scale.x > size.x);
  it.t = -1;
  fx.update(doll.position, 0.01, false);
  assert.deepEqual(toy.position, base);
  assert.deepEqual(toy.scale, size);
}
assert.equal(bayouLight(0, 23), 0);
assert.equal(bayouLight(pad.x, pad.z), 1);
fx.update(doll.position, 0.24, false);
assert.notEqual(trail.material.map, map);
assert.notDeepEqual(skin.geometry.attributes.position.array, bind);
const heights = items.filter((it) => bayouTunes[it.kind]).map((it) => it.group.children[0].position.y);
fx.celebrate();
fx.update(doll.position, 0.45, false);
assert(doll.userData.pose < 0);
fx.update(doll.position, 0.1, true);
assert.deepEqual(
  items.filter((it) => bayouTunes[it.kind]).map((it) => it.group.children[0].position.y),
  heights,
);
assert.deepEqual(skin.geometry.attributes.position.array, bind);
assert.equal(trail.material.map, map);
fx.update(new T.Vector3(), 1, false);
assert.equal(trail.material.map, map);
console.log('Bayou geometry, toy resets, tally puzzle, flower pool and wave passed');
