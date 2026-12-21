import assert from 'node:assert/strict';
import * as T from '../src/three.js';
import { buildGlen } from '../js/glen.js';
import { glenGeometry } from '../js/worldmap.js';
import { installRosewood, glenLight, glenTunes } from '../src/fx/rosewood.js';

const scene = new T.Scene(),
  doll = new T.Group(),
  { center, pad } = glenGeometry();
doll.position.set(pad.x, 0, pad.z);
doll.userData.doll = true;
const skin = new T.Mesh(new T.SphereGeometry(0.1).translate(0.5, 0.8, 0), new T.MeshStandardMaterial());
skin.userData.npcId = 'aurora';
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
buildGlen({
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
const fx = installRosewood(scene, () => new T.CanvasTexture(null));
assert.equal(count(), total);
assert.equal(new Set(Object.values(glenTunes).map((notes) => notes.join())).size, 3);
assert.deepEqual(
  items.map((it) => it.kind),
  ['rose-song', 'cove', 'robin-song', 'cove', 'cove', 'petal-song', 'cove', 'cove', 'cove'],
);
assert.deepEqual(
  items.filter((it) => it.secret).map((it) => it.secret),
  ['word-bird', 'word-sing', 'word-rose'],
);
for (const [i, it] of items.entries()) {
  assert.equal(it.hit, hits[i]);
  if (!glenTunes[it.kind]) continue;
  assert.equal(it.group.userData.closeOnly, true);
  if (it.kind === 'petal-song') {
    assert.equal(it.group.position.y, it.baseY);
    assert(it.baseY > 1);
    assert(Math.abs(it.hit.position.y - it.glow.position.y) < 0.1);
  }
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
assert.equal(glenLight(0, 23), 0);
assert.equal(glenLight(pad.x, pad.z), 1);
fx.update(doll.position, 0.24, false);
assert.notEqual(trail.material.map, map);
assert.notDeepEqual(skin.geometry.attributes.position.array, bind);
const heights = items.filter((it) => glenTunes[it.kind]).map((it) => it.group.children[0].position.y);
fx.celebrate();
fx.update(doll.position, 0.45, false);
assert(doll.userData.pose < 0);
fx.update(doll.position, 0.1, true);
assert.deepEqual(
  items.filter((it) => glenTunes[it.kind]).map((it) => it.group.children[0].position.y),
  heights,
);
assert.deepEqual(skin.geometry.attributes.position.array, bind);
assert.equal(trail.material.map, map);
fx.update(new T.Vector3(), 1, false);
assert.equal(trail.material.map, map);
console.log('Glen geometry, toy resets, word puzzle, flower pool and wave passed');
