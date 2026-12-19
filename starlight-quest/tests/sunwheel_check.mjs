import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import { workshop } from '../js/toyWorkshop.js';
import { sunwheel } from '../js/sunwheel.js';

const scene = new T.Scene();
const pad = new T.Vector3(0,0,18.5);
const garden = sunwheel(T, workshop(T,()=>new T.Texture()), scene, pad);
const items = [];
garden.register((build,x,z)=>{
  const group = new T.Group();
  group.scale.setScalar(1.25);
  group.position.set(x+.2,0,z); // placement may move to clear a collider
  assert.ok(build(group).hitR*group.scale.x >= 1);
  scene.add(group);
  const item = {group};
  items.push(item);
  return item;
});
assert.deepEqual(items.map(i=>i.kind),['toy-sunwheel','toy-bee','toy-watering-can']);
for (const it of items) {
  const g=it.group;
  g.updateMatrix();
  const start=g.matrix.clone();
  it.react(it,.38);
  g.updateMatrix();
  assert.ok(!start.equals(g.matrix));
  it.react(it,1);
  g.updateMatrix();
  assert.ok(start.elements.every((v,i)=>Math.abs(v-g.matrix.elements[i])<1e-6));
}
for (const [near,low,expected] of [[false,false,0],[true,true,4],[true,false,5]]) {
  garden.update(near,low,0);
  let meshes=0;
  scene.traverseVisible(o=>{
    if (!o.isMesh) return;
    meshes++;
    assert.ok(o.parent.userData.closeOnly);
    assert.ok(o.geometry.attributes.color.array.every(Number.isFinite));
  });
  assert.equal(meshes,expected);
}
console.log('Meadow toys, reset after relocation and close-only batches passed');
