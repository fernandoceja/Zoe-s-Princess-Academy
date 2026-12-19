// Exercise the actual camera transforms without a GPU.
import assert from 'node:assert/strict';
import { PerspectiveCamera, Scene, Fog, Vector3, Mesh, SphereGeometry } from '../vendor/three.module.js';
import { skyView } from '../js/skyview.js';
import { kingdomLands } from '../js/worldmap.js';

let next, now = 100;
globalThis.requestAnimationFrame = fn => { next = fn; return 1; };
globalThis.cancelAnimationFrame = () => { next = null; };
function settle() {
  for (let i = 0; next && i < 150; i++) {
    const paint = next;
    next = null;
    paint(now += 16);
  }
  assert.ok(!next, 'stops drawing at rest');
}
for (const [width, height] of [[360,640],[430,932],[932,430],[1024,768],[320,720]]) {
  for (const calm of [false, true]) {
    const camera = new PerspectiveCamera(50, width / height, .1, 54);
    camera.position.set(12, 14, -20);
    camera.lookAt(12, 0, -32);
    const home = camera.clone();
    const scene = new Scene();
    scene.fog = new Fog(0xffffff, 30, 57);
    const bead = new Mesh(new SphereGeometry(.1));
    scene.add(bead);
    const renderer = { domElement:{clientWidth:width, clientHeight:height}, shadowMap:{autoUpdate:true} };
    const view = skyView({ camera, scene, renderer, calm, low:true,
      draw: () => camera.updateMatrixWorld(), project: () => {} });
    settle();
    assert.equal(bead.visible, false);
    const allVisible = () => {
      for (const {center, npc} of kingdomLands()) {
        const point = new Vector3(center.x, 0, center.z).project(camera);
        assert.ok(Math.abs(point.x) < .9 && Math.abs(point.y) < .9 && Math.abs(point.z) < 1, npc);
      }
    };
    allVisible();
    view.move(9999,-9999,100);
    settle();
    const plaza = new Vector3().project(camera);
    assert.ok(Math.abs(plaza.x) < 1 && Math.abs(plaza.y) < 1);
    view.reset();
    settle();
    allVisible();
    let exits = 0;
    view.leave(() => exits++);
    view.leave(() => exits++);
    settle();
    assert.equal(exits, 1);
    assert.ok(camera.position.equals(home.position) && camera.quaternion.equals(home.quaternion));
    assert.equal(camera.far, 54);
    assert.equal(scene.fog.near, 30);
    assert.ok(bead.visible && renderer.shadowMap.autoUpdate);
  }
}
console.log('Sky map framing, pan limits, reduced motion, idle and return passed');
