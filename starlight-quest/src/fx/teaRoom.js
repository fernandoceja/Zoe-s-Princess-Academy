import * as T from '../three.js';
import { guests, teaTargets } from '../flow/teaWalk.js';

const jam = 0xe43356,
  rose = 0xff91ae,
  mint = 0x77dfb8,
  leaf = 0x398465,
  cocoa = 0x583434,
  butter = 0xffcf62,
  cream = 0xfff4dc,
  honey = 0xe2904a,
  china = 0xf4fffe,
  sky = 0x95e6fc;
const pi = Math.PI;
function berry(b, x, y, z, r) {
  b.oval(jam, x, y, z, r, r * 1.13, r * 0.68);
  for (const i of [-1, 1]) {
    b.oval(leaf, x + i * r * 0.4, y + r, z, r * 0.65, r * 0.27, r * 0.46, i * 0.33);
    b.gem(cream, x + i * r * 0.44, y + 0.14 * r, z + r * 0.6, 0.11 * r);
  }
  b.gem(butter, x, y - r * 0.41, z + r * 0.64, 0.12 * r);
}

// Paired arches and arrows face the camera, with a berry going out and
// crown coming back. The carpet is the walkable part of each doorway.
export function passage(wood, trim, side) {
  const x = 6.28 * side,
    z = 3.25;
  wood.box(mint, x, 0.06, z, 2.64, 0.07, 2.82);
  for (const s of [-1, 1]) {
    wood.post(jam, x + s * 1.04, 1.14, z, 0.15, 2.28);
    trim.post(butter, x + s * 1.04, 0.24, z, 0.24, 0.44);
    trim.oval(butter, x + s * 1.04, 2.25, z, 0.22);
    trim.box(cream, x - side * 0.42, 0.11, z + s * 0.23, 0.91, 0.04, 0.22, s * side * 0.64);
  }
  trim.add(new T.TorusGeometry(1.04, 0.16, 6, 18, pi), rose, x, 2.25, z);
  if (side < 0) {
    berry(trim, x, 3.23, z + 0.04, 0.48);
    trim.oval(cream, x, 2.45, z, 0.51, 0.27, 0.26);
    trim.ring(cream, x + 0.49, 2.52, z, 0.14, 0.066);
  } else {
    trim.box(butter, x, 3.08, z, 0.99, 0.28, 0.32);
    for (let i = -1; i <= 1; i++) trim.add(new T.ConeGeometry(0.22, 0.56, 8), butter, x + i * 0.35, 3.46, z);
    trim.gem(jam, x, 3.13, z + 0.18, 0.13);
  }
}

function cake(b, x, y, z, r, c) {
  b.add(new T.CylinderGeometry(r, r * 0.74, r, 12), c, x, y + r * 0.5, z);
  b.oval(cream, x, y + r, z, r * 1.08, r * 0.53, r * 1.08);
  b.oval(rose, x, y + 1.36 * r, z, r * 0.83, r * 0.46, r * 0.83);
  b.oval(cream, x, y + 1.67 * r, z, r * 0.51, r * 0.29, r * 0.51);
  b.oval(jam, x, y + r * 2, z, r * 0.265);
}
function guest(batch, cloth, wood, id, x, z) {
  const rabbit = id === 'rabbit',
    mouse = id === 'mouse',
    r = mouse ? 0.56 : 0.81;
  const plush = batch('fabric'),
    ears = batch('fabric');
  const fur = mouse ? 0xb6a4cf : rabbit ? cream : 0xc07543;
  wood.post(leaf, x, 0.51, z, 0.43, 1);
  cloth.post(mint, x, 1, z, 1.08, 0.36);
  cloth.oval(mint, x, 1.96, z - 0.62, 1.18, 1.46, 0.37);
  cloth.oval(leaf, x, 1.88, z - 0.35, 1, 1.31, 0.12);
  plush.oval(fur, 0, 0.66, 0, 0.73, 0.82, 0.6);
  plush.oval(cream, 0, 0.65, 0.45, 0.46, 0.58, 0.22);
  plush.oval(fur, 0, 1.68, 0, r, r * 0.93, r * 0.93);
  plush.oval(cream, 0, 1.53, r * 0.87, r * 0.45, 0.27, 0.17);
  plush.oval(cocoa, 0, 1.63, r * 1.04, 0.123, 0.092, 0.094);
  for (const s of [-1, 1]) {
    const w = mouse ? 0.414 : 0.29,
      h = rabbit ? 0.71 : w;
    ears.oval(fur, s * r * 0.65, rabbit ? 0.51 : 0.05, 0, w, h, 0.19, -s * 0.18);
    ears.oval(
      rabbit ? rose : 0xffc1a4,
      s * r * 0.65,
      rabbit ? 0.51 : 0.05,
      0.11,
      w * 0.66,
      h * 0.8,
      0.1,
      -s * 0.18,
    );
    plush.oval(cocoa, s * r * 0.41, 1.85, r * 0.818, 0.095, 0.13, 0.08);
    plush.oval(china, s * r * 0.41 - 0.021, 1.89, r * 0.818 + 0.077, 0.032);
    plush.oval(rose, s * r * 0.62, 1.62, r * 0.7, 0.112, 0.072, 0.058);
    plush.oval(fur, s * 0.58, 0.86, 0.38, 0.22, 0.38, 0.22, s * 0.39);
    plush.oval(id === 'bear' ? jam : mint, s * 0.18, 1.11, 0.64, 0.21, 0.15, 0.12, s * 0.31);
    // Painted cross stitches on the paws.
    for (const d of [-1, 1]) plush.oval(cocoa, s * 0.58, 0.83, 0.6, 0.021, 0.088, 0.015, d * 0.82);
  }
  for (let j = -2; j <= 2; j++) plush.oval(honey, j * 0.096, 0.53, 0.68, 0.027, 0.016, 0.012);
  const body = plush.build(x, 1.08, z),
    pair = ears.build(0, 1.68 + r * 0.68, 0);
  body.add(pair);
  const food = batch('candy');
  cake(food, 0, 0, 0, mouse ? 0.88 : 0.53, mouse ? mint : rose);
  const snack = food.build();
  return { body, pair, snack, mouse, rabbit };
}
export function buildTeaRoom(batch, high) {
  const wood = batch(),
    cloth = batch('fabric'),
    glaze = batch('porcelain'),
    trim = batch('candy');
  const round = new T.CylinderGeometry(1, 1, 1, 56);
  const disk = (b, c, x, y, z, r, h) => b.add(round, c, x, y, z, 0, 0, 0, r, h, r);
  disk(wood, jam, 0, -0.49, 0, 8.19, 0.76);
  disk(wood, butter, 0, -0.15, 0, 8.29, 0.16);
  disk(wood, 0xffdec0, 0, -0.05, 0, 8.1, 0.15);
  disk(wood, 0xffb1ab, 0, 0.05, 0, 5.46, 0.042);
  wood.ring(cream, 0, 0.079, 0, 5.21, 0.061, true);
  wood.ring(honey, 0, 0.044, 0, 7.56, 0.09, true);
  // Curved strawberry paper, beadboard and a bright sun window.
  for (let i = -10; i <= 10; i++) {
    const angle = i * 0.135,
      x = Math.sin(angle),
      z = -Math.cos(angle);
    const h = 5.29 - Math.abs(i) * 0.223;
    wood.box(i % 2 ? 0xffd7c4 : 0xffecdb, x * 7.94, h / 2, z * 7.94, 1.1, h, 0.2, -angle);
    wood.box(mint, x * 7.82, 0.57, z * 7.82, 1.1, 1.22, 0.16, -angle);
    for (const y of [1.19, h]) wood.box(butter, x * 7.76, y, z * 7.76, 1.13, 0.14, 0.28, -angle);
    if (Math.abs(i) > 1) {
      berry(wood, x * 7.63, 1.95 + (i % 2 ? 0.36 : 0), z * 7.63, 0.245);
      if (high && h > 3.8) berry(wood, x * 7.63, 3.31, z * 7.63, 0.185);
    }
  }
  glaze.oval(sky, 0, 3.34, -7.44, 1.87, 1.87, 0.14);
  trim.ring(butter, 0, 3.34, -7.31, 1.87, 0.16);
  glaze.oval(0xffea86, 0, 3.48, -7.24, 0.84, 0.84, 0.11);
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    glaze.oval(butter, Math.cos(a) * 1.23, 3.48 + Math.sin(a) * 1.23, -7.19, 0.26, 0.069, 0.06, a);
  }
  for (const s of [-1, 1]) {
    glaze.oval(cream, s * 0.94, 2.58, -7.12, 0.81, 0.27, 0.18);
    glaze.oval(cream, s * 1.06, 2.8, -7.11, 0.4, 0.32, 0.15);
    for (let i = 0; i < 8; i++) wood.oval(0xfff3e8, s * (i + 1), -1.87, 7.9 - i * 0.35, 2, 1.2, 1.64);
  }
  // Backlit cloud bank behind the paper wall.
  for (let i = -6; i <= 6; i++) {
    wood.oval(
      i % 2 ? 0xfff8eb : 0xffeddc,
      i * 1.48,
      1.9,
      -12.2 + Math.abs(i) * 0.65,
      1.7,
      i % 2 ? 1.48 : 1.1,
      1.88,
    );
  }
  const count = high ? 32 : 22;
  for (let j = 0; j < count; j++) {
    const a = (2 * pi * j) / count,
      x = Math.sin(a),
      z = Math.cos(a);
    wood.star(cream, x * 6.4, 0.046, z * 6.4, 0.173, true);
    cloth.oval(china, x * 3.48, 1.29, z * 3.48, 0.47, 0.34, 0.47);
    cloth.oval(rose, x * 3.72, 1.29, z * 3.72, 0.14, 0.108, 0.14);
  }
  // Scalloped cloth and porcelain. All dishes share one batch.
  disk(wood, 0xd88678, 0, 0.086, 0, 3.78, 0.023);
  for (const [, x, z] of guests) wood.oval(0xd58f75, x, 0.094, z, 1.14, 0.019, 0.88);
  for (const s of [-1, 1]) {
    wood.post(honey, s * 1.74, 0.69, 1.9, 0.24, 1.26);
    wood.oval(butter, s * 1.74, 0.27, 1.9, 0.33, 0.17, 0.33);
  }
  disk(wood, cocoa, 0, 0.66, 0, 1.46, 1.22);
  disk(cloth, rose, 0, 1.29, 0, 3.69, 0.5);
  disk(cloth, cream, 0, 1.56, 0, 3.69, 0.075);
  cloth.ring(rose, 0, 1.608, 0, 3.32, 0.042, true);
  const animals = guests.map(([id, x, z]) => guest(batch, cloth, wood, id, x, z));
  let mouseCup;
  for (const [x, z] of [
    [-1.29, 1.93],
    [-2.24, -0.87],
    [2.24, -0.87],
  ]) {
    glaze.post(mint, x, 1.65, z, 0.49, 0.09);
    const cup = batch('porcelain');
    cup.post(china, 0, 0, 0, 0.32, 0.43);
    cup.ring(butter, 0, 0.22, 0, 0.316, 0.042, true);
    cup.ring(rose, 0.38, 0.03, 0, 0.13, 0.055);
    if (z < 0) cup.post(honey, 0, 0.2, 0, 0.281, 0.02);
    const mug = cup.build(x, 1.88, z);
    if (x > 0) mouseCup = mug;
  }
  const drink = batch('candy');
  drink.post(honey, 0, 0, 0, 0.281, 0.02);
  const tea = drink.build(-1.29, 2.067, 1.93);
  passage(wood, trim, 1);
  wood.build();
  cloth.build();
  glaze.build();
  trim.build();
  const kettle = batch('porcelain');
  kettle.oval(mint, 0, 0.54, 0, 0.72, 0.61, 0.65);
  kettle.ring(leaf, -0.67, 0.56, 0, 0.39, 0.096);
  kettle.post(mint, 0.64, 0.68, 0, 0.174, 0.9, -0.76);
  kettle.oval(cream, 0, 1.08, 0, 0.54, 0.14, 0.52);
  kettle.oval(butter, 0, 1.32, 0, 0.18);
  berry(kettle, 0, 0.54, 0.62, 0.21);
  const pot = kettle.build(-2.29, 1.64, 1.22);
  const pour = batch('candy');
  pour.post(honey, 0, 0, 0, 0.066, 1);
  const stream = pour.build(-1.29, 2.5, 1.93);
  const desserts = batch('porcelain');
  desserts.post(butter, 0, 0.66, 0, 0.074, 1.55);
  for (const [y, r, n] of [
    [0.15, 1.13, 6],
    [0.91, 0.78, 4],
  ]) {
    desserts.post(mint, 0, y, 0, r, 0.12);
    desserts.ring(butter, 0, y + 0.056, 0, r, 0.036, true);
    for (let j = 0; j < n; j++) {
      const a = (j * pi * 2) / n;
      cake(desserts, Math.sin(a) * r * 0.69, y + 0.07, Math.cos(a) * r * 0.69, 0.236, [jam, butter, sky][j % 3]);
    }
  }
  desserts.ring(butter, 0, 1.66, 0, 0.19);
  const stand = desserts.build(0, 1.61, -0.25);
  const treat = batch('porcelain');
  cake(treat, 0, 0, 0, 0.56, jam);
  const cupcake = treat.build(0, 1.61, 2.67);
  const chime = batch('candy');
  chime.add(new T.CylinderGeometry(0.18, 0.54, 0.66, 16), butter, 0, 0.4, 0);
  chime.ring(honey, 0, 0.09, 0, 0.52, 0.067, true);
  chime.oval(jam, 0, 0.9, 0, 0.224);
  chime.star(cream, 0, 0.39, 0.438, 0.14);
  const bell = chime.build(2.44, 1.63, 1.23);
  // A fixed, reusable burst. No transparency or new objects on repeat taps.
  const stars = [];
  for (let j = 0; j < (high ? 18 : 7); j++) {
    const a = batch('candy');
    a.star([butter, jam, sky][j % 3], 0, 0, 0, 0.158);
    stars.push(a.build());
  }
  const mark = batch('candy');
  mark.star(butter, 0, 0, 0, 0.32);
  const highlight = mark.build();
  return teaParty({ animals, pot, stream, tea, mouseCup, stand, cupcake, bell, stars, highlight });
}

// Each tap starts a short, independent performance. No timers, rewards
// or persistence. Serve in table order so each guest gets a turn.
function teaParty(parts) {
  const { animals, pot, stream, tea, mouseCup, stand, cupcake, bell, stars, highlight } = parts;
  const events = new Map();
  let next = 0,
    served = -1,
    last;
  function reset() {
    events.clear();
    last = null;
    next = 0;
    served = -1;
  }
  function play(id, t) {
    if (t - (events.get(id) ?? -10) < 0.29) return false;
    events.set(id, t);
    last = id;
    if (id === 'cupcake') {
      served = next;
      next = (next + 1) % animals.length;
    }
    return true;
  }
  function update(t, still) {
    const phase = (id, duration) => Math.min(1, (t - (events.get(id) ?? -10)) / duration);
    const pulse = (p) => (p === 1 || still ? 0 : Math.sin(pi * p));
    const party = phase('bell', 2.45),
      pour = phase('pot', 1.67),
      serve = phase('cupcake', 2.12);
    const bounce = pulse(party) * Math.abs(Math.sin(6 * pi * party));
    bell.rotation.z = 0.42 * pulse(party) * Math.sin(party * 10 * pi);
    bell.position.y = 1.63 + bounce * 0.43;
    const tilt = Math.min(1, 1.55 * pulse(pour));
    pot.position.set(-2.29 - 0.38 * tilt, 1.64 + 1.39 * tilt, 1.22 + 0.71 * tilt);
    pot.rotation.z = -0.808 * tilt;
    stream.visible = tilt === 1;
    tea.visible = pour > 0.35 || still;
    tea.scale.setScalar(still ? 1 : 0.56 + 0.44 * Math.min(1, pour * 1.44));
    highlight.visible = !!(still && last && phase(last, 1) < 1);
    if (highlight.visible) {
      const [x, y, z] = teaTargets[last];
      highlight.position.set(x, y + 1.45, z + 0.33);
    }
    const sip = pulse(phase('mouse', 1.48));
    mouseCup.position.set(2.24 + 1.13 * sip, 1.88 + 0.69 * sip, -0.87);
    mouseCup.rotation.z = -0.39 * sip;
    const turn = phase('stand', 1.97);
    stand.rotation.y = still || turn === 1 ? 0 : pi * 2 * turn * turn * (3 - 2 * turn);
    stand.position.y = 1.61 + bounce * 0.29;
    cupcake.scale.setScalar(still ? 1 : 1 - 0.23 * pulse(serve));
    cupcake.position.y = 1.61 + bounce * 0.18;
    for (let i = 0; i < animals.length; i++) {
      const { body, pair, snack, mouse, rabbit } = animals[i];
      const [id, x, z] = guests[i];
      const tap = phase(id, 1.48),
        active = served === i && serve < 1;
      const feed = active ? Math.max(0, (serve - 0.28) / 0.72) : 0;
      const nibble = still ? 0 : Math.abs(Math.sin(feed * pi * (rabbit ? 6 : 2)));
      const giggle = pulse(tap) * Math.sin(8 * pi * tap);
      body.position.y =
        1.08 +
        bounce * 0.58 +
        (rabbit ? 0.06 : 0.21) * nibble +
        0.19 * Math.abs(giggle) -
        (mouse ? 0.43 * pulse(feed) : 0);
      body.rotation.z = (rabbit ? 0.1 : 0.21) * giggle;
      body.scale.y = 1 + 0.09 * giggle;
      pair.rotation.z = rabbit ? giggle * 0.62 : 0.14 * giggle;
      snack.visible = active;
      if (!active) continue;
      const f = still ? 1 : Math.min(1, serve / 0.28);
      snack.position.set(x * f, 1.64 + 0.59 * f + 1.61 * Math.sin(f * pi), 2.67 + (z + 0.93 - 2.67) * f);
      // Discrete bites for the bear, tiny nibbles for the rabbit.
      const amount = mouse ? 1 : 1 - (rabbit ? 0.115 * Math.floor(feed * 7) : 0.44 * Math.floor(feed * 2.6));
      snack.scale.setScalar(still ? 1 : amount * Math.min(1, (1 - serve) * 9));
    }
    for (let i = 0; i < stars.length; i++) {
      const star = stars[i],
        a = (2 * pi * i) / stars.length;
      star.visible = party < 1 && (!still || i % 3 === 0);
      if (!star.visible) continue;
      const f = still ? 0.56 : party;
      star.position.set(
        (2 + 4 * f) * Math.cos(a),
        2.35 + 2.1 * Math.sin(pi * f) + 0.37 * (i % 3),
        3 * Math.sin(a),
      );
      star.rotation.z = 5 * f + a;
      star.scale.setScalar(Math.sin(pi * f));
    }
  }
  return { ...parts, reset, play, update };
}
