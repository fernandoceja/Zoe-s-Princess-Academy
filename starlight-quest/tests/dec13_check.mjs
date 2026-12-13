// December play-test regressions. Run with node tests/playtest_check.mjs.
import assert from 'node:assert/strict';
import { clockSVG } from '../src/flow/visuals.js';
import { boundWalk, kingdomLands, pathSegments } from '../js/worldmap.js';
import { sanitizeOutfit } from '../js/save.js';
import { todayStarTarget } from '../src/flow/outcomes.js';

for (let h = 1; h <= 12; h++) {
  for (const m of [0, 30]) {
    const svg = clockSVG(h, m);
    const [, x, y] = svg.match(/<line x1="50" y1="50" x2="([^"]+)" y2="([^"]+)" stroke="#5b4a8a"/);
    const angle = (h + m / 60) * Math.PI / 6;
    assert.ok(Math.abs(x - 50 - 15 * Math.sin(angle)) < 1e-9);
    assert.ok(Math.abs(y - 50 + 15 * Math.cos(angle)) < 1e-9);
    if (m) continue;
    const [, nx, ny] = [...svg.matchAll(/<text x="([^"]+)" y="([^"]+)"/g)][h - 1];
    assert.ok(Math.abs((nx - 50) * (y - 50) - (ny - 50) * (x - 50)) < 1e-9);
    assert.ok((nx - 50) * (x - 50) + (ny - 50) * (y - 50) > 0);
  }
}

const paths = pathSegments();
for (const land of kingdomLands()) {
  for (const spot of [land.center, land.pad]) {
    const p = { ...spot };
    boundWalk(p, paths);
    assert.deepEqual(p, spot);
  }
}
const north = { x: 0, z: -38 };
for (let step = 0; step < 100; step++) { north.z -= 0.25; boundWalk(north, paths); }
assert.ok(north.z > -40);
assert.deepEqual(sanitizeOutfit({ trail: 'lilac' }, []), { trail: 'lilac' });
assert.deepEqual(sanitizeOutfit({ trail: 'rainbow' }, []), {});
const save = { lastPlay: {} };
for (let i = 0; i < 10; i++) {
  const next = todayStarTarget(save, '2026-12-13');
  assert.ok(next && !save.lastPlay[next]);
  save.lastPlay[next] = '2026-12-13';
}
assert.equal(todayStarTarget(save, '2026-12-13'), null);
console.log('Play-test regressions passed');
