// After npm ci and the production build. Uses the same r160 classes as the game.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import * as T from '../src/three.js';
import { ShaderChunk } from '../vendor/three.module.js';
import { batchScenery, sparkleCuller } from '../src/fx/scenery.js';
import config from '../vite.config.js';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
for (const dir of ['js/', 'src/fx/']) {
  for (const file of readdirSync(new URL(dir, root)).filter(s => s.endsWith('.js'))) {
    for (const [, key] of read(dir + file).matchAll(/\b(?:THREE|T)\.(\w+)/g)) {
      assert.ok(key in T, `${file} needs ${key} in the Three facade`);
    }
  }
}
const app = new URL('dist/app/', root);
const chunks = readdirSync(app).filter(f => f.endsWith('.js'));
assert.ok(chunks.length > 1);
for (const file of chunks) assert.ok(statSync(new URL(file, app)).size <= 500000, file);
const plugin = config.plugins.find(p => p.name === 'split-three-shaders');
const source = plugin.load(plugin.resolveId('virtual:three-shaders'));
const split = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
assert.deepEqual(split.ShaderChunk, ShaderChunk);

const scene = new T.Scene();
const geo = new T.CircleGeometry(9, 24);
const mat = new T.MeshStandardMaterial({ map: new T.CanvasTexture() });
mat.userData.finish = 'lawn';
const a = new T.Mesh(geo, mat), b = a.clone(), tagged = a.clone(), other = a.clone();
a.position.set(2, .01, -4);
b.position.set(-2, .01, 4);
tagged.userData.closeOnly = true;
other.material = mat.clone();
scene.add(a, b, tagged, other);
batchScenery(scene);
const batch = scene.children.find(o => o.isInstancedMesh);
assert.equal(batch.count, 2);
assert.equal(batch.material, mat);
assert.equal(batch.geometry, geo);
assert.deepEqual([...batch.instanceMatrix.array], [...a.matrix.elements, ...b.matrix.elements].map(Math.fround));
assert.equal(tagged.parent, scene);
assert.equal(other.parent, scene);

const camera = new T.PerspectiveCamera(60, 1, .1, 100);
const positions = new T.Float32BufferAttribute([40, 0, -5, 0, 0, -5], 3);
const pool = new T.Points(new T.BufferGeometry().setAttribute('position', positions),
  new T.PointsMaterial({ vertexColors: true }));
pool.frustumCulled = false;
scene.add(pool);
const culler = sparkleCuller(scene);
for (const [visible, count, x, expected] of [
  [true, 1, 40, false], [true, 2, 40, true], [false, 2, 0, false], [true, 1, 0, true],
]) {
  pool.visible = visible;
  pool.geometry.setDrawRange(0, count);
  positions.setX(0, x);
  culler.cull(camera);
  assert.equal(pool.visible, expected);
  culler.restore();
  assert.equal(pool.visible, visible);
}
console.log('Performance: split shader parity, chunk budget, Three exports, scenery and particle culling passed');
