import { CASTLE_POS } from '../../js/worldmap.js?v=20261028r3';
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const hallTargets = {
  throne: [0, 1.85, -3.6, 1.45],
  crown: [0, 4.5, -4, 0.86],
  trumpet: [-5.88, 1.83, -1.24, 1],
  knight: [5.66, 1.4, -1.16, 1.21],
  chandelier: [-3.45, 4.46, -0.98, 1.13],
  tea: [-5.85, 1.25, 2.96, 1.55],
  mirror: [5.4, 1.94, 2.8, 1.35],
  outside: [0, 0.15, 5.59, 1.18],
};
const solids = [
  [0, -3.6, 2.19],
  [5.4, 2.8, 1.37],
  [-5.88, -1.24, 1.11],
  [5.66, -1.16, 1],
];
export function stepHall(p, x, z) {
  p.x = clamp(p.x + x, -7.15, 7.15);
  p.z = clamp(p.z + z, -4.61, 5.54);
  for (const [cx, cz, r] of solids) {
    const dx = p.x - cx,
      dz = p.z - cz,
      d = Math.hypot(dx, dz);
    if (d < r) {
      p.x = cx + (d ? dx / d : 0) * r;
      p.z = cz + (d ? dz / d : 1) * r;
    }
  }
  p.z = clamp(p.z, -4.61, 5.54);
  return p.z >= 5.28 && Math.abs(p.x) < 1.48;
}
export function atGate(p) {
  return Math.abs(p.x - CASTLE_POS.x) < 3.75 && p.z > CASTLE_POS.z + 3 && p.z < 1.35;
}

export const guests = [
  { id: 'rabbit', x: -3.27, z: -3.42 },
  { id: 'bear', x: 0, z: -4.33 },
  { id: 'mouse', x: 3.27, z: -3.42 },
];
export const teaTargets = {
  rabbit: [-3.27, 2.75, -3.1, 1.47],
  bear: [0, 2.87, -4, 1.5],
  mouse: [3.27, 2.55, -3.15, 1.45],
  pot: [-3.21, 2.1, -0.42, 1.19],
  stand: [0, 2.15, 0, 1.13],
  cupcake: [1.94, 2.02, 0.35, 0.91],
  bell: [3.65, 1.94, -0.46, 0.94],
  hall: [5.72, 1.24, 2.91, 1.48],
  outside: hallTargets.outside,
};

// Both thresholds open onto the same clear lane. Set down a step inside
// the new room, so a held direction carries Zoe away from the doorway.
export function atPassage(p, tea) {
  return (tea ? p.x : -p.x) >= 5.47 && p.z > 1.68 && p.z < 4.32;
}

export function stepTea(p, x, z) {
  // Slide round the curved front of the table; no gaps between the chairs
  // for Zoe to get trapped in or disappear behind a guest.
  p.x = clamp(p.x + x, -6.28, 6.28);
  const front = 2.42 - 0.035 * p.x * p.x;
  p.z = clamp(p.z + z, front, Math.min(5.54, Math.sqrt(6.99 ** 2 - p.x ** 2)));
  return p.z >= 5.28 && Math.abs(p.x) < 1.48;
}
