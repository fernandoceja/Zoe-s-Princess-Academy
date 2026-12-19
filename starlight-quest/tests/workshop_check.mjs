// Exercise real geometry and reactions without needing a GPU or a saved game.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import { workshop } from '../js/toyWorkshop.js';
import { library } from '../js/library.js';

const scene = new T.Scene();
const canvas = () => new T.Texture();
const kit = workshop(T, canvas);
const nook = library(T, kit, canvas, scene, new T.Vector3(0,0,-27));
const items = [];
nook.surprises((build,x,z) => {
  const group = new T.Group();
  group.position.set(x,0,z);
  group.scale.setScalar(1.25);
  scene.add(group);
  const {hitR} = build(group);
  assert.ok(hitR * group.scale.x > .9);
  const item = {group};
  items.push(item);
  return item;
});
assert.deepEqual(items.map(i => i.kind).sort(), ['toy-bell','toy-flower','toy-mushroom']);
for (const it of items) {
  const g = it.group;
  g.updateMatrix();
  const rest = g.matrix.clone();
  it.react(it,.35);
  g.updateMatrix();
  assert.ok(!rest.equals(g.matrix), it.kind + ' should move');
  it.react(it,1);
  g.updateMatrix();
  assert.ok(rest.elements.every((v,i) => Math.abs(v-g.matrix.elements[i]) < 1e-6), it.kind + ' should reset');
}
function calls(low, aerial) {
  let total = 0;
  nook.inlay.visible = !low;
  for (const group of scene.children) {
    assert.ok(group.userData.closeOnly);
    group.visible = !aerial;
  }
  scene.traverseVisible(o => {
    if (!o.isMesh) return;
    total++;
    if (o.material.vertexColors) {
      const {position,color} = o.geometry.attributes;
      assert.equal(position.count,color.count);
      assert.ok(color.array.every(Number.isFinite));
    }
  });
  return total;
}
assert.equal(calls(false,false),7);
assert.equal(calls(true,false),6);
assert.equal(calls(true,true),0);
assert.equal(calls(false,true),0);
console.log('Workshop batches, baked colors and three resetting toys passed');
