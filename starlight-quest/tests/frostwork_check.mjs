import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import { workshop } from '../js/toyWorkshop.js';
import { frostwork } from '../js/frostwork.js';

const scene = new T.Scene();
const pad = new T.Vector3(18.5,0,0);
const chalet = frostwork(T, workshop(T,()=>new T.Texture()), scene, pad);
const items = [];
chalet.register((build,x,z)=>{
  const group = new T.Group();
  group.position.set(x+.15,0,z);
  group.scale.setScalar(1.25);
  assert.ok(build(group).hitR*group.scale.x >= 1);
  scene.add(group);
  const item = {group};
  items.push(item);
  return item;
});
assert.deepEqual(items.map(i=>i.kind),['toy-penguin','toy-cocoa','toy-flake']);
for (const it of items) {
  const body = it.group.children[0];
  it.group.updateMatrix();
  const anchor = it.group.matrix.clone();
  body.updateMatrix();
  const start = body.matrix.clone();
  it.react(it,.35);
  body.updateMatrix();
  assert.ok(!start.equals(body.matrix));
  it.react(it,1);
  body.updateMatrix();
  it.group.updateMatrix();
  assert.ok(anchor.equals(it.group.matrix));
  assert.ok(start.elements.every((v,i)=>Math.abs(v-body.matrix.elements[i])<1e-6));
}
function calls(player,low) {
  chalet.update(player,low,-1,false);
  let total=0;
  scene.traverseVisible(o=>{
    if (!o.isMesh) return;
    assert.ok(o.parent.userData.closeOnly);
    assert.ok(o.geometry.attributes.color.array.every(Number.isFinite));
    total++;
  });
  return total;
}
assert.equal(calls(pad,true),4);
assert.equal(calls(pad,false),5);
assert.equal(calls({x:19,z:-5},false),3);
assert.equal(calls({x:0,z:0},false),0);
chalet.update(pad,false,.25,false);
assert.ok(scene.children[0].scale.y>1);
chalet.update(pad,false,.25,true);
assert.equal(scene.children[0].scale.y,1);
console.log('Frostfall toy anchors, reset, batches, visibility and calm celebration passed');
