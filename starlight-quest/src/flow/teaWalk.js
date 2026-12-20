// A single annular walkway. Project onto the inner/outer circles so Zoe
// slides around the furniture without getting pinned between chair legs.
export function stepTea(p, dx, dz) {
  const x = p.x + dx,
    z = p.z + dz,
    d = Math.hypot(x, z);
  const r = Math.max(4.91, Math.min(7.17, d));
  p.x = d ? (x * r) / d : 0;
  p.z = d ? (z * r) / d : r;
}
export function crossedDoor(p, dx, inTea) {
  const side = inTea ? 1 : -1;
  return dx * side > 0 && p.x * side > 5.92 && Math.abs(p.z - 3.25) < 1.49;
}
export const guests = [
  ['bear', 0, -3.66],
  ['rabbit', -3.44, -1.58],
  ['mouse', 3.44, -1.58],
];
export const teaTargets = {
  hall: [6.28, 1.48, 3.25, 1.46],
  pot: [-2.24, 2.04, 1.2, 1.13],
  cupcake: [0, 1.92, 2.67, 1.04],
  stand: [0, 2.46, -0.25, 1.11],
  bell: [2.44, 1.94, 1.23, 0.91],
};
for (const [id, x, z] of guests) teaTargets[id] = [x, 2.48, z, 1.21];
