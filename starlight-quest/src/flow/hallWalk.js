import { CASTLE_POS } from '../../js/worldmap.js?v=20261028r3';
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const hallTargets = {
  throne: [0, 1.85, -3.6, 1.45],
  crown: [0, 4.5, -4, 0.86],
  trumpet: [-5.88, 1.83, -1.24, 1],
  knight: [5.66, 1.4, -1.16, 1.21],
  chandelier: [-3.45, 4.46, -0.98, 1.13],
  tea: [-5.25, 1.48, 2.82, 1.3],
  mirror: [5.4, 1.94, 2.8, 1.35],
  outside: [0, 0.15, 5.59, 1.18],
};
const solids = [
  [0, -3.6, 2.19],
  [-5.25, 2.82, 1.74],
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
