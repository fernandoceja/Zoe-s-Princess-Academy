import assert from 'node:assert/strict';
import * as T from '../src/three.js';
import { hallArt } from '../src/fx/hallArt.js';
import { atGate, hallTargets, stepHall } from '../src/flow/hallWalk.js';
import { CASTLE_POS, CASTLE_R } from '../js/worldmap.js';

assert(atGate({ x: CASTLE_POS.x, z: CASTLE_POS.z + CASTLE_R + 1 }));
assert(!atGate({ x: 0, z: 4 }));
assert(!atGate({ x: CASTLE_POS.x, z: CASTLE_POS.z - 6 }));
assert(!atGate({ x: -19, z: 0 }));
assert.equal(Object.keys(hallTargets).length, 8);
const p = { x: 0, z: 3.85 };
assert(!stepHall(p, 0, 0));
for (let i = 0; i < 30; i++) stepHall(p, 0, -0.29);
assert(p.z >= -1.42, 'cannot walk into throne');
for (let i = 0; i < 40; i++) stepHall(p, 0, 0.29);
assert(stepHall(p, 0, 0), 'exit via sun');
for (let i = 0; i < 5000; i++) {
  const a = Math.floor(i / 33) * 2.4;
  stepHall(p, Math.cos(a) * 0.29, Math.sin(a) * 0.29);
  assert(Math.abs(p.x) <= 7.16 && p.z >= -4.62 && p.z <= 5.55);
  if (Math.abs(p.x) > 1.5) assert(!stepHall(p, 0, 0));
}
const player = new T.Group();
const skin = new T.Mesh(new T.SphereGeometry(0.1).translate(0.5, 0.8, 0), new T.MeshStandardMaterial());
skin.material.userData.finish = 'skin';
player.add(skin);
const original = skin.geometry.attributes.position.array.slice();
for (const high of [false, true]) {
  const hall = hallArt(player, 7, high, () => new T.CanvasTexture(null));
  assert.equal(hall.guards.length, 2);
  assert.equal(hall.shoes.length, 2);
  assert.equal(hall.zoe.children[0].material, skin.material);
  assert.notEqual(hall.zoe.children[0].geometry, skin.geometry);
  hall.wave(1.8);
  assert.deepEqual(skin.geometry.attributes.position.array, original);
  let count = 0;
  assert(hall.hall.visible && !hall.salon.visible);
  hall.scene.traverseVisible((m) => {
    if (!m.isMesh) return;
    count++;
    assert(!m.castShadow);
    assert(m.geometry.attributes.position.array.every(Number.isFinite));
  });
  assert(count < 30);
  hall.dispose();
  assert.equal(player.children[0], skin);
}
console.log('Royal Hall gate, exit, limits, batches and wardrobe isolation passed');
