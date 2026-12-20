import assert from 'node:assert/strict';
import * as T from '../src/three.js';
import { hallArt } from '../src/fx/hallArt.js';
import { stepHall } from '../src/flow/hallWalk.js';
import { crossedDoor, stepTea, teaTargets } from '../src/flow/teaWalk.js';

const pos = { x: 0, z: 3.85 };
for (let i = 0; i < 22; i++) assert(!stepHall(pos, -0.29, 0));
assert(crossedDoor(pos, -1, false));
assert(!crossedDoor(pos, 1, false));
pos.x = 5.01;
pos.z = 3.25;
assert(!crossedDoor(pos, 0, true));
for (let j = 0; j < 5; j++) stepTea(pos, 0.29, 0);
assert(crossedDoor(pos, 1, true));
assert(!crossedDoor(pos, -1, true));
for (let i = 0; i < 240; i++) {
  const a = (i * Math.PI) / 120;
  for (const dir of [-1, 1]) {
    pos.x = 6 * Math.cos(a);
    pos.z = 6 * Math.sin(a);
    for (let j = 0; j < 10; j++) stepTea(pos, dir * Math.cos(a) * 0.29, dir * Math.sin(a) * 0.29);
    const r = Math.hypot(pos.x, pos.z);
    assert(r >= 4.909 && r <= 7.171);
    stepTea(pos, -dir * Math.cos(a) * 0.25, -dir * Math.sin(a) * 0.25);
    assert(Math.abs(Math.hypot(pos.x, pos.z) - r) > 0.23, 'can walk away from either edge');
  }
}
for (const high of [false, true]) {
  const art = hallArt(new T.Group(), 3, high, () => ({ dispose() {} }));
  const t = art.tea;
  assert.notEqual(art.scene, art.salon);
  assert.equal(t.pot.parent, art.salon);
  assert.equal(t.stars.length, high ? 18 : 7);
  const pool = art.salon.children.slice();
  t.update(0, false);
  assert(!t.stream.visible && t.stars.every((o) => !o.visible));
  for (const id of Object.keys(teaTargets)) {
    if (id !== 'hall') assert(t.play(id, 0));
  }
  t.update(0.81, false);
  assert(t.stream.visible && t.stars.every((o) => o.visible));
  assert(t.pot.rotation.z < 0 && t.stand.rotation.y > 0);
  assert(t.animals[1].pair.rotation.z !== 0);
  assert(t.mouseCup.position.y > 2.3);
  for (let i = 0; i < 12; i++) {
    if (i) assert(t.play('cupcake', 3 * i));
    t.update(3 * i + 0.85, false);
    const food = t.animals.filter((a) => a.snack.visible);
    assert.deepEqual(food, [t.animals[i % 3]]);
    t.update(3 * i + 2.2, false);
    assert(!t.animals.some((a) => a.snack.visible));
    assert.equal(t.cupcake.scale.x, 1);
  }
  t.play('bell', 40);
  t.play('pot', 40);
  t.update(40.55, true);
  assert(!t.stream.visible && t.stars.some((s) => s.visible));
  assert.equal(t.bell.rotation.z, 0);
  t.reset();
  t.update(0, false);
  assert(t.stars.every((o) => !o.visible));
  assert.deepEqual(art.salon.children, pool);
  assert(pool.length < 80);
  for (const m of pool)
    if (m.isMesh) {
      assert(m.geometry.attributes.position.array.every(Number.isFinite));
      assert(!m.castShadow && !m.material.transparent);
    }
  art.dispose();
}
console.log('Tea Room passages, boundary recovery, guest rotation, motion, pooling and reset passed');
