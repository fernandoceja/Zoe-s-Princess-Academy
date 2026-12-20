import assert from 'node:assert/strict';
import * as T from '../src/three.js';
import { buildIsle } from '../js/isle.js';
import { isleGeometry } from '../js/worldmap.js';
import { installVoyage, isleLight, islandTunes } from '../src/fx/voyage.js';

const scene = new T.Scene(),
  doll = new T.Group(),
  { center, pad } = isleGeometry();
doll.position.set(pad.x, 0, pad.z);
doll.userData.doll = true;
const skin = new T.Mesh(new T.SphereGeometry(0.1).translate(0.5, 0.8, 0), new T.MeshStandardMaterial());
skin.userData.npcId = 'moana';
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
  const hit = new T.Group(),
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
buildIsle({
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
const fx = installVoyage(scene, () => new T.CanvasTexture(null));
assert.equal(count(), total);
assert.equal(new Set(Object.values(islandTunes).map((notes) => notes.join())).size, 3);
assert.deepEqual(
  items.map((it) => it.kind),
  ['cove', 'canoe-song', 'conch-song', 'cove', 'tern-song', 'cove', 'cove', 'cove', 'cove'],
);
assert.deepEqual(
  items.filter((it) => it.secret).map((it) => it.secret),
  ['shape-1', 'shape-2', 'shape-3'],
);
for (const [i, it] of items.entries()) {
  assert.equal(it.hit, hits[i]);
  if (!islandTunes[it.kind]) continue;
  assert(!it.secret);
  const poses = () => {
    const p = [];
    it.group.traverse((o) => p.push(...o.position, ...o.quaternion, ...o.scale));
    return p;
  };
  const idle = poses();
  it.react(it, 0.27);
  assert.notDeepEqual(poses(), idle);
  it.react(it, 1);
  assert(poses().every((v, j) => Math.abs(v - idle[j]) < 1e-6));
}
assert.equal(isleLight(0, 23), 0);
assert.equal(isleLight(pad.x, pad.z), 1);
fx.update(doll.position, 0.24, false);
assert.notEqual(trail.material.map, map);
assert.notDeepEqual(skin.geometry.attributes.position.array, bind);
fx.celebrate();
fx.update(doll.position, 0.45, false);
assert(doll.userData.pose < 0);
fx.update(doll.position, 0.1, true);
assert.deepEqual(skin.geometry.attributes.position.array, bind);
assert.equal(trail.material.map, map);
fx.update(new T.Vector3(), 1, false);
assert.equal(trail.material.map, map);
console.log('Isle geometry, toy resets, shape puzzle, flower pool and wave passed');
