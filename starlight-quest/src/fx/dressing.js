// Coordinates are in playset units, shared by the camera hit test and art.
import * as T from '../three.js';
import { hallTargets } from '../flow/hallWalk.js';

export const swatches = { coral: 0xf43467, lagoon: 0x12c8bc, iris: 0x9e59fc };
export const fittings = {
  coral: [-5.55, 2.5, -3.34, 1.22],
  lagoon: [-3.92, 2.5, -3.34, 1.22],
  iris: [-2.29, 2.5, -3.34, 1.22],
  vanity: [1, 3.68, -3.74, 1.9],
  stool: [1, 0.95, -0.72, 1.12],
  slippers: [5.18, 1.89, -3.25, 1.6],
  jewel: [-4, 1.4, 0.48, 1.4],
  music: [4.42, 1.46, 0.54, 1.38],
  hall: [-5.87, 1.7, 2.8, 1.36],
  outside: hallTargets.outside,
};

export function stepDressing(p, x, z) {
  p.x = Math.max(-6.37, Math.min(6.37, p.x + x));
  // Continuous front edge around both cabinets and the little stool.
  const edge = Math.max(2.1 - Math.abs(p.x + 4) * 0.65, 2.1 - Math.abs(p.x - 4.42) * 0.65, 0.76);
  p.z = Math.max(edge, Math.min(5.54, p.z + z));
  return p.z >= 5.28 && Math.abs(p.x) < 1.48;
}

const cream = 0xfff1d0,
  gold = 0xffba39,
  pink = 0xff94ae,
  wine = 0x982b60,
  lilac = 0xbb92ef,
  plum = 0x633966,
  aqua = 0x80edff,
  teal = 0x216a85,
  lemon = 0xffed83,
  tau = 2 * Math.PI;

export function dressingArt(batch, high, zoe) {
  const w = batch('wood'),
    g = batch('gold'),
    f = batch('fabric'),
    c = batch('candy');
  // Piped edge, scalloped cornice and pinstripe walls.
  w.box(wine, 0, -0.35, 0, 14.5, 0.66, 12.6);
  w.box(0xffca93, 0, -0.08, 0, 14.4, 0.32, 12.5);
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.74;
    w.box(i % 2 ? 0xffcece : 0xffded1, x, 3, -5.84, 0.75, 6, 0.35);
    f.oval(lilac, x, 6, -5.48, 0.61, 0.72, 0.35);
    g.star(lemon, x, 5.61, -5.1, 0.18);
    for (let j = 0; j < 6; j++) w.box(j % 2 ? 0xffd7a3 : 0xffc18e, x, 0.081, j * 2 - 5, 0.72, 0.014, 1.98);
  }
  for (const s of [-1, 1]) {
    w.post(cream, s * 6.95, 3, -5.53, 0.38, 6);
    g.oval(gold, s * 6.95, 6, -5.53, 0.46);
    w.box(pink, s * 7.04, 0.36, 0, 0.32, 0.66, 12);
    for (let j = 0; j < 11; j++) w.oval(cream, s * 7, 0.58, j - 5, 0.29, 0.38, 0.61);
  }
  for (const [color, r, y] of [
    [wine, 4.88, 0.095],
    [cream, 4.65, 0.102],
    [pink, 4.39, 0.11],
  ])
    f.oval(color, 0, y, 1.58, r, 0.015, r * 0.67);
  for (let i = 0; i < 24; i++)
    f.star(cream, 4 * Math.cos((i * tau) / 24), 0.125, 1.58 + 2.54 * Math.sin((i * tau) / 24), 0.15, true);
  function cabinet(x, z, width, height, color) {
    f.oval(plum, x, 0.1, z, width * 0.58, 0.02, 0.93);
    w.box(color, x, height / 2, z, width, height, 1.26);
    w.box(cream, x, height, z, width + 0.12, 0.16, 1.4);
    g.box(gold, x, height - 0.14, z + 0.65, width, 0.08, 0.08);
    for (const s of [-1, 1]) w.post(color, x + (s * width) / 2, height / 2, z + 0.55, 0.15, height);
    g.oval(gold, x, height / 2, z + 0.68, 0.12);
  }
  cabinet(-3.92, -3.89, 5.24, 0.68, lilac);
  w.box(plum, -3.92, 2.68, -4.68, 5.37, 4.45, 0.36);
  for (const s of [-1, 1]) w.post(lilac, -3.92 + s * 2.62, 2.6, -3.93, 0.18, 4.78);
  g.post(gold, -3.92, 4.65, -3.83, 0.073, 5.24, Math.PI / 2);
  for (const [id, color] of Object.entries(swatches)) {
    const [x] = fittings[id];
    g.ring(gold, x, 4.61, -3.83, 0.17);
    for (const s of [-1, 1]) {
      w.post(cream, x + s * 0.29, 4.19, -3.83, 0.07, 0.86, s * 0.98);
      f.oval(color, x + s * 0.46, 3.64, -3.62, 0.24, 0.31, 0.29);
    }
    f.oval(color, x, 3.28, -3.65, 0.43, 0.72, 0.34);
    f.add(new T.CylinderGeometry(0.31, 0.76, 1.57, 16), color, x, 2.02, -3.65);
    g.ring(gold, x, 2.85, -3.65, 0.36, 0.062, true);
    c.star(lemon, x, 2.86, -3.24, 0.21);
    for (let i = -2; i <= 2; i++) f.oval(cream, x + i * 0.28, 1.24, -3.03 - 0.128 * i * i, 0.19, 0.14, 0.18);
  }
  cabinet(1, -3.77, 3.6, 1.56, wine);
  g.ring(gold, 1, 3.68, -4, 1.76, 0.22);
  c.oval(aqua, 1, 3.68, -4, 1.68, 1.68, 0.12);
  for (const s of [-1, 1]) c.oval(cream, 1 + s * 0.26, 3.68, -3.85, 0.085, s > 0 ? 0.64 : 1.15, 0.05, -0.5);
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16,
      x = 1 + 1.76 * Math.cos(a),
      y = 3.68 + 1.76 * Math.sin(a);
    c.oval(lemon, x, y, -3.8, 0.19);
    c.oval(cream, x, y + 0.05, -3.66, 0.11);
  }
  for (const s of [-1, 1]) {
    c.oval(pink, 1 + 1.41 * s, 1.91, -3.45, 0.24, 0.3, 0.26);
    g.gem(gold, 1 + 1.41 * s, 2.3, -3.45, 0.14);
    w.post(wine, 1 + 0.56 * s, 0.49, -0.72, 0.14, 0.8);
  }
  f.oval(plum, 1, 0.1, -0.72, 1, 0.02, 0.72);
  g.post(gold, 1, 0.81, -0.72, 0.86, 0.17);
  f.oval(lilac, 1, 0.99, -0.72, 0.95, 0.3, 0.81);
  cabinet(5.18, -3.73, 2.88, 1.23, teal);
  for (const s of [-1, 1]) {
    const x = 5.18 + s * 0.71;
    c.oval(aqua, x, 1.59, -3.65, 0.42, 0.32, 0.84);
    c.oval(teal, x, 1.81, -3.91, 0.28, 0.14, 0.44);
    c.oval(aqua, x, 2, -4.25, 0.39, 0.57, 0.16);
    g.star(lemon, x, 1.91, -3.09, 0.24);
    c.gem(cream, x, 2.61, -4.22, 0.18);
  }
  cabinet(-4, 0.48, 1.86, 1.16, wine);
  w.oval(pink, -4, 1.39, 0.48, 1.02, 0.35, 0.77);
  c.gem(aqua, -4, 1.46, 1.21, 0.23);
  const ti = batch('gold');
  ti.ring(gold, 0, 0, 0, 0.66, 0.09, true);
  for (let i = -2; i <= 2; i++) {
    const y = 0.75 - Math.abs(i) * 0.16;
    ti.gem(gold, i * 0.29, y / 2, 0.49, 0.2, y * 0.69);
    ti.oval(i === 0 ? pink : lemon, i * 0.29, y + 0.18, 0.49, 0.12);
  }
  const tiara = ti.build(-4, 2.1, 0.48);
  cabinet(4.42, 0.54, 1.78, 1.1, teal);
  const chime = batch('gold');
  chime.add(new T.CylinderGeometry(0.23, 0.61, 0.8, 18), gold, 0, 0.46, 0);
  chime.ring(gold, 0, 0.96, 0, 0.23, 0.08);
  chime.oval(lemon, 0, 0.07, 0, 0.18);
  const bell = chime.build(4.42, 1.22, 0.54);
  function sparkle(x, y, z, n, r) {
    const b = batch('candy');
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n;
      b.star(
        [cream, lemon, aqua][i % 3],
        r * Math.sin(a),
        r * 0.63 * Math.cos(a),
        (i % 3) * 0.14,
        i % 2 ? 0.16 : 0.27,
      );
    }
    return b.build(x, y, z);
  }
  const shine = sparkle(1, 3.67, -3.48, 10, 1.64),
    glow = sparkle(5.18, 2.2, -3, 7, 1.26),
    party = sparkle(0, 2.69, 0, high ? 32 : 16, 5.1);
  const trim = batch('candy');
  trim.oval(0xccffff, 0, 0, 0, 1.25, 0.045, 0.73);
  const light = trim.build(5.18, 1.37, -3.65);
  for (const b of [w, g, c, f]) b.build();

  // Only the indoor clone ever wears the temporary material.
  const original = zoe.children.find((m) => m.material?.userData.finish === 'satin')?.material;
  const pieces = zoe.children.filter((m) => original && m.material === original);
  const sample = original?.clone();
  let base = 0;
  function reset() {
    for (const m of pieces) m.material = original;
    for (const m of [shine, glow, party, tiara, light]) m.visible = false;
  }
  reset();
  return {
    reset,
    dispose: () => sample?.dispose(),
    tryOn(id) {
      sample?.color.setHex(swatches[id]);
      for (const m of pieces) m.material = sample;
      base = zoe.rotation.y;
    },
    update(progress, still, moving) {
      const turn = progress('turn', 1.16);
      if (!moving && turn < 1) zoe.rotation.y = still ? 0 : base * (1 - turn) + tau * turn;
      for (const [mesh, id] of [
        [shine, 'vanity'],
        [glow, 'slippers'],
        [party, 'music'],
      ]) {
        const t = progress(id, 2);
        mesh.visible = t < 1;
        mesh.rotation.z = still ? 0 : t * 0.8;
        mesh.scale.setScalar(still ? 1 : 0.79 + 0.22 * Math.sin(t * Math.PI));
      }
      light.visible = glow.visible;
      const up = progress('jewel', 1.9);
      tiara.visible = up < 1;
      tiara.position.y = still ? 2.34 : 1.64 + Math.sin(up * Math.PI) ** 0.38;
      bell.rotation.z = still ? 0 : 0.49 * Math.sin(progress('music', 2) * tau * 5);
    },
  };
}
