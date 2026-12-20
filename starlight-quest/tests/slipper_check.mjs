import assert from 'node:assert/strict';
import * as T from '../src/three.js';
import { installVillage } from '../src/fx/slipper.js';

const scene = new T.Scene(), doll = new T.Group();
const skin = new T.Mesh(new T.SphereGeometry(.1,8,6).translate(.5,.8,0),new T.MeshStandardMaterial());
skin.material.userData.finish = 'skin';
skin.userData.npcId = 'cinderella';
doll.userData.doll = true;
doll.add(skin);
scene.add(doll);
const pose = skin.geometry.attributes.position.array.slice();
function prop(kind,x,z,secret=null) {
  const group = new T.Group(), hit = new T.Group(), glow = new T.Group();
  group.position.set(x,0,z);
  group.add(hit,glow);
  scene.add(group);
  return hit.userData.tapItem = {group,hit,glow,kind,secret};
}
const toys = [prop('lantern',-23.5,-1.5),prop('pot',-28.5,2.5),prop('pot',-25,6.5)];
const outside = prop('pot',27,0), secret = prop('clock',-32,1.5,'clock');
const fx = installVillage(scene,()=>null);
assert.equal(outside.react,undefined);
assert.equal(secret.react,undefined);
assert.deepEqual(toys.map(t=>t.kind),['coach-bell','coach-mouse','pumpkin-coach']);
fx.update(doll.position,.3,false);
assert.notDeepEqual(skin.geometry.attributes.position.array,pose);
fx.celebrate();
fx.update(doll.position,.45,false);
assert.ok(doll.userData.pose<0);
for (const t of toys) {
  const toy = t.group.children.at(-1);
  assert.equal(t.hit.parent,t.group);
  assert.equal(t.group.userData.closeOnly,true);
  assert.equal(t.group.children.filter(o=>o.isMesh).length,1);
  assert.ok(toy.scale.y>1);
  t.react(t,.25);
  assert.ok(toy.rotation.y || toy.rotation.z || toy.position.y);
  t.react(t,1);
  assert.equal(toy.rotation.y+toy.rotation.z+toy.position.y,0);
}
fx.update(doll.position,.05,true);
assert.deepEqual(skin.geometry.attributes.position.array,pose);
assert.equal(doll.rotation.x,0);
assert.ok(toys.every(t=>t.group.children.at(-1).scale.y===1));
console.log('Glass Slipper Village tap, pose and calm resets passed');
