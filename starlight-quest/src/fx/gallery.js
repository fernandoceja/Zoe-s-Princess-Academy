import * as T from '../three.js';
import { hallTargets } from '../flow/hallWalk.js';

export const starWindow = [5.97, 4, -5.61, 1.16];
export const galleryTargets = {
  comet: [-4.64, 3.92, -5.04, 1.52],
  twins: [4.64, 3.92, -5.04, 1.52],
  scope: [-4.25, 2.36, -1.17, 1.66],
  globe: [4.38, 2.32, -1.15, 1.64],
  chime: [2.63, 1.18, 1.03, 1.1],
  hall: [-5.87, 1.7, 2.8, 1.42],
  outside: hallTargets.outside,
};

// A continuous path along the plinths and around the music box.
export function stepGallery(p, x, z) {
  p.x = Math.max(-6.35, Math.min(6.35, p.x + x));
  const front = Math.max(0.69, 2.32 - Math.abs(p.x - 2.63) * 0.82);
  p.z = Math.max(front, Math.min(5.54, p.z + z));
  return p.z >= 5.28 && Math.abs(p.x) < 1.48;
}

const navy = 0x292454,
  indigo = 0x55489a,
  iris = 0x9484df,
  plum = 0x623c75,
  cream = 0xffedcb,
  gold = 0xffb83e,
  honey = 0xffde64,
  pink = 0xff87a8,
  mint = 0x69e2d6,
  blue = 0x4d9ede,
  tau = 2 * Math.PI;

// All fixed pieces share four baked batches. Moving assemblies each have
// a single pivot, including the entire shower of paper stars.
export function galleryArt(batch, high, thresholds) {
  const wood = batch('wood'),
    trim = batch('gold'),
    glass = batch('candy'),
    felt = batch('fabric');
  thresholds(wood, glass, trim);
  wood.box(plum, 0, -0.38, 0, 14.65, 0.67, 12.52);
  trim.box(gold, 0, -0.15, 0, 14.71, 0.12, 12.58);
  wood.box(0xeeaa80, 0, -0.04, 0, 14.6, 0.18, 12.48);
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.75;
    wood.box(i % 2 ? indigo : 0x6256ab, x, 3, -5.86, 0.76, 6, 0.38);
    for (let j = 0; j < 5; j++)
      wood.box((i + j) % 2 ? 0xffc58d : 0xffd59e, x, 0.058, j * 2.45 - 4.9, 0.73, 0.014, 2.42);
    felt.oval(iris, x, 6.07, -5.56, 0.59, 0.46, 0.38);
    trim.oval(honey, x, 5.81, -5.22, 0.086);
  }
  for (const side of [-1, 1]) {
    const x = side * 7.07;
    wood.box(iris, x, 0.33, 0, 0.4, 0.7, 12.4);
    wood.box(cream, x, 0.73, 0, 0.42, 0.12, 12.4);
    wood.post(pink, x, 3.06, -5.39, 0.34, 6.12);
    for (const y of [0.4, 5.81]) trim.post(gold, x, y, -5.39, 0.43, 0.23);
    trim.oval(honey, x, 6.2, -5.39, 0.44);
    for (let j = 0; j < 3; j++) {
      const a = side * (2.04 + 2.03 * j),
        z = -3.42 + j * 0.58,
        y = 5.41 - j * 0.45;
      trim.post(gold, a, (6.35 + y) / 2, z, 0.026, 6.35 - y);
      felt.star([honey, pink, mint][j], a, y, z, 0.37 + j * 0.052);
      glass.oval(cream, a, y, z + 0.1, 0.08);
    }
  }
  // Round observatory window with a painted night sky and a velvet seat.
  glass.oval(navy, 0, 3.3, -5.49, 2.33, 2.33, 0.18);
  trim.ring(gold, 0, 3.3, -5.36, 2.32, 0.14);
  for (let i = 0; i < (high ? 47 : 22); i++) {
    const r = 1.98 * Math.sqrt((i + 1) / (high ? 47 : 22));
    glass.star(
      i % 3 ? cream : mint,
      r * Math.sin(i * 2.4),
      3.3 + r * Math.cos(i * 2.4),
      -5.25,
      i % 5 ? 0.052 : 0.115,
    );
  }
  glass.oval(honey, 0, 3.36, -5.1, 0.96, 0.96, 0.1);
  glass.oval(navy, 0.34, 3.62, -5, 0.8, 0.8, 0.1);
  trim.star(cream, 0.59, 3.27, -4.82, 0.28);
  wood.box(plum, 0, 0.52, -3.74, 4.22, 0.96, 1.73);
  felt.oval(pink, 0, 1.06, -3.68, 2.34, 0.44, 1.27);
  for (const s of [-1, 1]) {
    felt.oval(mint, 1.34 * s, 1.7, -4.06, 0.7, 0.7, 0.48, -0.31 * s);
    felt.star(cream, 1.34 * s, 1.7, -3.58, 0.32);
  }
  // Two miniature star portraits.
  for (const s of [-1, 1]) {
    const x = 4.64 * s;
    wood.box(plum, x, 3.91, -5.46, 3.07, 3.37, 0.26);
    wood.box(navy, x, 3.91, -5.26, 2.73, 3.05, 0.17);
    for (const d of [-1, 1]) {
      trim.post(gold, x + d * 1.42, 3.91, -5.04, 0.088, 3.17);
      trim.post(gold, x, 3.91 + d * 1.56, -5.04, 0.088, 2.84, tau / 4);
      for (const h of [-1, 1]) glass.oval(cream, x + d * 1.42, 3.91 + h * 1.56, -5, 0.16);
    }
    for (const k of s < 0 ? [0] : [-1, 1]) {
      const u = x + k * 0.63,
        v = 3.91 - k * 0.37,
        r = k ? 0.68 : 1.02;
      glass.star(k < 0 ? mint : k ? pink : honey, u, v, -4.99, r);
      for (const d of [-1, 1]) {
        glass.oval(navy, u + d * r * 0.17, v + 0.02, -4.86, r * 0.05, r * 0.088, 0.05);
        glass.oval(cream, u + d * r * 0.28, v - r * 0.11, -4.86, r * 0.075, r * 0.039, 0.03);
      }
    }
  }
  // Crescent rug with stitched edging and a trail of little stars.
  for (const [color, r, y] of [
    [plum, 4.71, 0.075],
    [cream, 4.54, 0.085],
    [indigo, 4.37, 0.095],
  ])
    felt.oval(color, 0, y, 1.81, r, 0.014, r * 0.69);
  felt.oval(honey, -0.28, 0.112, 1.83, 2.19, 0.012, 2.18);
  felt.oval(indigo, 0.4, 0.124, 1.35, 1.98, 0.012, 1.98);
  for (let i = 0; i < 24; i++)
    felt.star(
      i % 2 ? mint : cream,
      4.04 * Math.cos((i * tau) / 24),
      0.11,
      1.81 + 2.71 * Math.sin((i * tau) / 24),
      0.124,
      true,
    );
  for (let j = 0; j < 3; j++)
    felt.star([pink, cream, mint][j], j * 0.87 - 0.71, 0.14, 2.23 - j * 0.49, 0.28, true);

  // Brass telescope and turned tripod. Local Y runs along the barrel.
  for (const x of [-4.25, 4.38, 2.63])
    felt.oval(plum, x, 0.14, x === 2.63 ? 1.03 : -1.15, x === 2.63 ? 0.91 : 1.39, 0.02, 0.78);
  for (const d of [-1, 0, 1])
    wood.post(plum, -4.25 + d * 0.53, 1, -1.16 + (d ? 0 : 0.55), 0.12, 2.07, d * 0.53);
  trim.oval(gold, -4.25, 1.97, -1.17, 0.43);
  const tube = batch('gold');
  tube.post(blue, 0, 0.13, 0, 0.47, 2.28);
  tube.post(plum, 0, -1.28, 0, 0.26, 0.72);
  for (const y of [-1.01, 0.65, 1.23]) tube.post(gold, 0, y, 0, 0.54, 0.18);
  tube.post(mint, 0, 1.34, 0, 0.44, 0.09);
  const telescope = tube.build(-4.25, 2.49, -1.17);
  telescope.rotation.z = 1.04;
  // Painted globe, orbit and tiny satellite.
  wood.post(plum, 4.38, 0.43, -1.15, 0.92, 0.59);
  trim.post(gold, 4.38, 0.83, -1.15, 0.44, 0.42);
  trim.ring(gold, 4.38, 2.45, -1.15, 1.53, 0.083);
  const sphere = batch('candy');
  sphere.oval(blue, 0, 0, 0, 1.21);
  sphere.ring(honey, 0, 0, 0, 1.27, 0.055, true);
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14,
      y = i % 2 ? 0.56 : -0.56;
    sphere.star(i % 3 ? cream : honey, 1.07 * Math.sin(a), y, 1.07 * Math.cos(a), 0.25);
  }
  sphere.oval(pink, 1.74, 0.15, 0, 0.31);
  const globe = sphere.build(4.38, 2.45, -1.15);
  globe.rotation.z = 0.27;
  wood.post(plum, 2.63, 0.42, 1.03, 0.77, 0.61);
  trim.post(gold, 2.63, 0.75, 1.03, 0.83, 0.1);
  const ch = batch('gold');
  ch.add(new T.CylinderGeometry(0.21, 0.55, 0.76, 18), gold, 0, 0.46, 0);
  ch.ring(honey, 0, 1.01, 0, 0.23, 0.075);
  ch.ring(honey, 0, 0.11, 0, 0.58, 0.07, true);
  const bell = ch.build(2.63, 0.86, 1.03);
  for (const b of [wood, trim, glass, felt]) b.build();

  function sparkle(x, y, z, r, n) {
    const b = batch('candy');
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n;
      b.star(
        [cream, honey, mint, pink][i % 4],
        Math.sin(a) * r,
        Math.cos(a) * r * 0.76,
        0,
        i % 3 ? 0.17 : 0.29,
      );
    }
    return b.build(x, y, z);
  }
  const effects = {
    comet: sparkle(-4.64, 3.92, -4.56, 1.26, 8),
    twins: sparkle(4.64, 3.92, -4.56, 1.26, 8),
    chime: sparkle(0, 2.46, 0, 5.35, high ? 30 : 16),
  };
  const lens = batch('candy');
  lens.oval(navy, 0, 0, 0, 1.92, 1.92, 0.18);
  lens.ring(gold, 0, 0, 0.12, 1.92, 0.12);
  lens.star(honey, 0, 0, 0.22, 1.24);
  for (let i = 0; i < 10; i++)
    lens.star(
      i % 2 ? mint : cream,
      1.49 * Math.sin((i * tau) / 10),
      1.49 * Math.cos((i * tau) / 10),
      0.24,
      0.16,
    );
  const zoom = lens.build(0, 3.42, -0.9);
  zoom.rotation.x = -0.68;
  function update(progress, still) {
    for (const [id, mesh] of Object.entries(effects)) {
      const t = progress(id, id === 'chime' ? 2.5 : 1.46);
      mesh.visible = t < 1;
      mesh.rotation.z = still ? 0 : 0.49 * t;
      mesh.scale.setScalar(still ? 1 : 0.86 + 0.21 * Math.sin(Math.PI * t));
    }
    const spin = progress('globe', 2.8),
      party = progress('chime', 2.5),
      look = progress('scope', 2.2);
    globe.rotation.y = still ? (spin < 1 ? Math.PI : 0) : tau * (1 - (1 - spin) ** 3);
    bell.rotation.z = still ? 0 : 0.48 * Math.sin(5 * tau * party);
    telescope.rotation.z = 1.04 - (still ? 0 : 0.4 * Math.sin(Math.PI * look));
    zoom.visible = look < 1;
    zoom.scale.setScalar(
      still ? 1 : Math.min(1, look * 5, (1 - look) * 5) * (1 + 0.08 * Math.sin(look * tau * 2)),
    );
  }
  update(() => 1, false);
  return { update, zoom, globe, effects };
}
