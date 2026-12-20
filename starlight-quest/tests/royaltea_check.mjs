import assert from 'node:assert/strict';
import * as T from '../src/three.js';
import { atPassage, stepHall, stepTea, teaTargets } from '../src/flow/hallWalk.js';
import { hallArt } from '../src/fx/hallArt.js';
import { teaParty } from '../src/fx/teaParty.js';

for (const tea of [true, false]) {
  const p = { x: tea ? 4.02 : -4.02, z: 3.57 };
  assert(!atPassage(p, tea));
  for (let j = 0; j < 8; j++) {
    assert(!(tea ? stepTea : stepHall)(p, tea ? 0.26 : -0.26, 0));
  }
  assert(atPassage(p, tea));
}
const p = { x: 0, z: 3.57 };
for (let j = 0; j < 40; j++) stepTea(p, 0, -0.29);
assert(p.z > 2.4);
for (let j = 0; j < 20; j++) stepTea(p, 0, 0.29);
assert(stepTea(p, 0, 0));
for (let j = 0; j < 5000; j++) {
  const a = Math.floor(j / 29) * 2.4;
  stepTea(p, Math.cos(a) * 0.29, Math.sin(a) * 0.29);
  assert(Math.hypot(p.x, p.z) <= 7 && p.z >= 1 && p.z <= 5.54);
}
for (const high of [false, true]) {
  const player = new T.Group();
  const castle = hallArt(player, 0, high, () => new T.CanvasTexture(null));
  const { tea, hall, salon } = castle;
  hall.visible = false;
  salon.visible = true;
  const pose = (times, serving = -1, still = false) =>
    teaParty(tea, (key) => times[key] ?? 1, serving, still);
  const count = () => {
    let draws = 0;
    castle.scene.traverseVisible((m) => {
      if (!m.isMesh) return;
      assert(!m.castShadow);
      assert(m.geometry.attributes.position.array.every(Number.isFinite));
      draws++;
    });
    return draws;
  };
  pose({});
  const idle = count();
  assert(idle < 40);
  assert(!tea.stream.visible && !tea.stars.visible);
  pose({ bell: 0.5, pot: 0.5, stand: 0.42 });
  assert(tea.stream.visible && tea.stars.visible && tea.stand.rotation.y > 0);
  assert(tea.friends.some((f) => f.doll.position.y > 1.1));
  assert.equal(count(), idle + 2);
  for (const [i, id] of ['rabbit', 'bear', 'mouse'].entries()) {
    assert(teaTargets[id]);
    const f = tea.friends[i];
    pose({ [id]: 0.5 });
    assert(f.mug.position.y > 1.9 && f.lobes.rotation.z !== 0);
    pose({ cupcake: 0.45 }, i);
    assert.equal(tea.cupcake.position.x, f.doll.position.x);
    assert(!f.mug.visible);
    assert.equal(tea.cupcake.scale.x, [5 / 6, 1, 2.03][i]);
    pose({ cupcake: 0.61 }, i);
    if (i === 1) assert.equal(tea.cupcake.scale.x, 0.5);
    pose({}, i);
    assert(f.mug.visible && tea.cupcake.scale.x === 1 && tea.cupcake.position.x === 1.94);
  }
  pose({ bell: 0.5, pot: 0.5, rabbit: 0.5, stand: 0.5 }, 2, true);
  assert(tea.stars.visible && !tea.stars.rotation.y && tea.stream.visible && !tea.stand.rotation.y);
  const tilt = tea.pot.rotation.z;
  pose({ bell: 0.92, pot: 0.92, rabbit: 0.92, stand: 0.92 }, 2, true);
  assert.equal(tea.pot.rotation.z, tilt, 'one still pour pose');
  assert(tea.friends.every((f) => f.doll.position.y === 0.97 && !f.lobes.rotation.z));
  pose({});
  assert.equal(count(), idle);
  castle.dispose();
}
console.log(
  'Royal Tea Room: both passages, circular limits, sun exit, pours, bites, party pool and calm resets passed',
);
