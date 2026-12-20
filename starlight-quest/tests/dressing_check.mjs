import assert from 'node:assert/strict';
import * as T from '../src/three.js';
import { fittings, stepDressing, swatches } from '../src/fx/dressing.js';
import { atPassage } from '../src/flow/hallWalk.js';
import { hallArt } from '../src/fx/hallArt.js';

const p = { x: -4.02, z: 3.57 };
assert(!atPassage(p, false));
for (let i = 0; i < 9; i++) stepDressing(p, -0.25, 0);
assert(atPassage(p, false));
for (let i = 0; i < 1000; i++) {
  stepDressing(p, Math.cos(i / 35) * 0.29, Math.sin(i / 21) * 0.29);
  assert(Math.abs(p.x) <= 6.37 && p.z >= 0.76 && p.z <= 5.54);
}
stepDressing(p, -p.x, 6);
assert(stepDressing(p, 0, 0));
const player = new T.Group();
const dress = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial());
dress.material.userData.finish = 'satin';
player.add(dress);
for (const high of [false, true]) {
  const a = hallArt(player, 7, high, () => new T.CanvasTexture(null));
  assert(!a.studio.visible);
  a.hall.visible = false;
  a.studio.visible = true;
  const count = () => {
    let n = 0;
    a.scene.traverseVisible((m) => {
      if (!m.isMesh) return;
      assert(!m.castShadow && m.geometry.attributes.position.array.every(Number.isFinite));
      n++;
    });
    return n;
  };
  const idle = count();
  assert(idle > 5 && idle < 30);
  for (const [id, color] of Object.entries(swatches)) {
    assert(fittings[id]);
    a.dressing.tryOn(id);
    assert.equal(a.zoe.children[0].material.color.getHex(), color);
    assert.equal(dress.material.color.getHex(), 0xffffff);
  }
  a.dressing.update(() => 0.5, false, false);
  assert.equal(count(), idle + 5);
  assert(a.zoe.rotation.y > 0);
  a.dressing.update(() => 0.5, true, false);
  assert.equal(a.zoe.rotation.y, 0);
  a.dressing.update(() => 1, false, false);
  assert.equal(count(), idle);
  a.dressing.reset();
  assert.equal(a.zoe.children[0].material, dress.material);
  a.dispose();
}
console.log('Dressing Room passages, exits, temporary fittings, motion and sparkle bounds passed');
