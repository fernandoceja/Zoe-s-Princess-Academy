// Round 2 QA regressions. Run with node tests/round2_check.mjs.
import assert from 'node:assert/strict';
import { easeAtEdge, boundWalk, kingdomLands, pathSegments } from '../js/worldmap.js';
import { Save, merge } from '../js/save.js';
import { countPractice, recordSkillResults, skillRows } from '../src/flow/skills.js';
import { pathGemSpots } from '../src/flow/pathgems.js';
import { guidePlan } from '../src/flow/guide.js';
import { landingSpot } from '../src/flow/flight.js';

const paths = pathSegments();
function reachable(spot) {
  const p = { x: spot.x, z: spot.z };
  assert.equal(boundWalk(p, paths), false, JSON.stringify(spot));
}
for (const land of kingdomLands()) {
  reachable(landingSpot(land.npc));
  reachable(land.pad);
  reachable(land.center);
  for (const other of kingdomLands()) {
    guidePlan(land.pad, other.npc).dots.forEach(reachable);
    guidePlan(landingSpot(land.npc), other.npc).dots.forEach(reachable);
  }
}
for (const path of paths) {
  for (let step = 0; step <= 40; step++) {
    const at = key => path.from[key] + (path.to[key] - path.from[key]) * step / 40;
    reachable({ x: at('x'), z: at('z') });
  }
}
for (let d = 1; d <= 28; d++) {
  pathGemSpots('2026-12-' + String(d).padStart(2, '0')).forEach(reachable);
}
const north = { x: 0, z: 4 };
for (let i = 0; i < 540; i++) {
  north.z -= 7.5 * 0.05;
  boundWalk(north, paths);
}
assert.equal(north.z, -37.5);
assert.ok(boundWalk({ x: -25, z: -25 }, paths));

const day = '2026-12-13';
let data = merge({ skills: { sight: [{ ok: true, day }] } });
assert.equal(data.practice, undefined);
const round = { skill: 'sight' };
for (let i = 0; i < 14; i++) {
  countPractice(data, 'belle', round, day);
  recordSkillResults(data, 'belle', [{ round, firstTry: true }], day);
  data = merge(JSON.parse(JSON.stringify(data)));
}
countPractice(data, 'rapunzel', {}, '2026-12-14');
assert.deepEqual(data.practice, { since: day, total: 15, counts: { sight: 14 } });
assert.equal(data.skills.sight.length, 10);
assert.equal(skillRows(data).find(r => r.id === 'sight').status, 'practicing');
assert.deepEqual(merge({ practice: { since: day, total: 3, counts: { sight: -1, bad: 1, blends: 4 } } }).practice.counts, {});

// Walk across both sides of the library and meadows without path snapping.
for (const z of [-18, 18]) {
  for (let x = -20; x <= 20; x++) reachable({x, z});
}
const edge = { x:0, z:-36 };
const along = { x:3, z:-5 };
easeAtEdge(edge, along, 7.5);
assert.ok(along.z > -5 && along.z < 0 && Math.abs(along.x - 3) < .05);
const inward = { x:0, z:7.5 };
easeAtEdge(edge, inward, 7.5);
assert.equal(inward.z, 7.5);

// A reload keeps both totals. A denied write warns once per outage.
let stored, warnings = 0;
globalThis.window = { localStorage: {
  setItem(key, text) { stored = text; },
  getItem() { return stored; },
} };
Save.data = merge({ stars:1, pathGems:{ day, got:['p1-0','p1-1'] } });
Save.save();
Save.data = null;
assert.equal(Save.load().stars, 1);
assert.deepEqual(Save.data.pathGems, { day, got:['p1-0','p1-1'] });
Save.onWriteError = () => warnings++;
window.localStorage.setItem = () => { throw new Error('storage denied'); };
Save.save();
Save.save();
assert.equal(warnings, 1);
delete globalThis.window;
console.log('Walk limits, landings, path gems, save recovery and practice totals passed');
