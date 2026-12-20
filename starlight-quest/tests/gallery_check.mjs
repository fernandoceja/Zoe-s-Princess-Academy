import assert from 'node:assert/strict';
import * as T from '../src/three.js';
import { hallArt } from '../src/fx/hallArt.js';
import { galleryTargets, stepGallery } from '../src/fx/gallery.js';
import { atPassage, hallTargets } from '../src/flow/hallWalk.js';

const p = { x: -4.02, z: 3.57 };
assert(!atPassage(p, false));
for (let n = 0; n < 7; n++) stepGallery(p, -0.29, 0);
assert(atPassage(p, false));
for (let i = 0; i < 5000; i++) {
  stepGallery(p, 0.29 * Math.sin(i / 35), 0.29 * Math.cos(i / 18));
  assert(Math.abs(p.x) <= 6.35 && p.z >= 0.69 && p.z <= 5.54);
}
stepGallery(p, -p.x, 0);
assert(stepGallery(p, 0, 6));
assert.equal(galleryTargets.outside, hallTargets.outside);
for (const high of [false, true]) {
  const a = hallArt(new T.Group(), 7, high, () => new T.CanvasTexture(null));
  assert(a.hall.visible && !a.gallery.visible);
  a.hall.visible = false;
  a.gallery.visible = true;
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
  assert(idle > 6 && idle < 24);
  const { update, zoom, globe, effects } = a.stars;
  for (const key of ['comet', 'twins', 'chime', 'scope', 'globe']) {
    assert(galleryTargets[key]);
    update((id) => (id === key ? 0.4 : 1), false);
    assert.equal(count(), idle + (key === 'globe' ? 0 : 1));
    if (key === 'scope') assert(zoom.visible && zoom.scale.x > 0.8);
    if (key === 'globe') assert(Math.abs(Math.sin(globe.rotation.y)) > 0.1);
    if (key in effects) assert(effects[key].visible);
  }
  update(() => 0.3, true);
  assert.equal(count(), idle + 4);
  const still = globe.rotation.y;
  update(() => 0.7, true);
  assert.equal(globe.rotation.y, still);
  assert.equal(zoom.scale.x, 1);
  assert.equal(effects.chime.rotation.z, 0);
  update(() => 1, false);
  assert.equal(count(), idle);
  a.dispose();
}
console.log('Star Gallery passages, toy isolation, motion, batches and reset passed');
