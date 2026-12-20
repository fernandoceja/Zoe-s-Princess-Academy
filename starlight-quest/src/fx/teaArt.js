// The tea party is a second tray in the Hall playset. Pieces that move
// together share one baked mesh. No shadow passes or external textures.
import * as T from '../three.js';
import { guests } from '../flow/hallWalk.js';

const cream = 0xfff4db,
  honey = 0xffba38,
  mint = 0x69dfbf,
  jade = 0x158882,
  berry = 0xd92450,
  blush = 0xff86a3,
  plum = 0x51243b,
  lilac = 0xb397ed;
const tau = 2 * Math.PI;

function wallpaper(ctx, n) {
  const light = ctx.createLinearGradient(0, 0, 0, n);
  light.addColorStop(0, '#ffb4b6');
  light.addColorStop(0.24, '#fff1c5');
  light.addColorStop(1, '#f79492');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, n, n);
  ctx.scale(n / 256, n / 256);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#ffffff3a';
    ctx.fillRect(64 * i, 0, 32, 256);
    for (let j = 0; j < 4; j++) {
      ctx.save();
      ctx.translate(64 * i + (j % 2 ? 45 : 17), 64 * j + 32);
      ctx.rotate((i + j) % 2 ? 0.27 : -0.27);
      ctx.fillStyle = '#ed4662';
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.bezierCurveTo(-26, -18, -10, 16, 0, 17);
      ctx.bezierCurveTo(10, 16, 26, -18, 0, -11);
      ctx.fill();
      ctx.fillStyle = '#ffe599';
      for (let k = -1; k <= 1; k++) {
        ctx.fillRect(k * 7 - 1, -4, 2, 3);
        ctx.fillRect(k * 4 - 1, 5, 2, 3);
      }
      ctx.fillStyle = '#269676';
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.ellipse(k * 6, -12, 4, 8, k * 1.1, 0, tau);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

// A continuous scalloped doily. The printed eyelets and embroidery don't
// need individual meshes, even at the higher stitch density.
function lace(ctx, n) {
  ctx.scale(n / 512, n / 512);
  ctx.fillStyle = '#fff6de';
  ctx.fillRect(0, 0, 512, 512);
  ctx.translate(256, 256);
  ctx.lineWidth = 3;
  for (const r of [148, 157, 225, 235, 250]) {
    ctx.strokeStyle = r === 225 ? '#f993a5' : '#e2ab76';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, tau);
    ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    ctx.rotate(tau / 40);
    ctx.fillStyle = '#ffbdc8';
    ctx.beginPath();
    ctx.ellipse(0, 192, 10, 25, 0, 0, tau);
    ctx.fill();
    ctx.fillStyle = '#fff9ed';
    ctx.beginPath();
    ctx.ellipse(0, 192, 6, 18, 0, 0, tau);
    ctx.fill();
    ctx.fillStyle = '#db6781';
    ctx.beginPath();
    ctx.arc(0, 242, 4, 0, tau);
    ctx.fill();
  }
}

function cup(a, x, y, z, tint) {
  a.post(tint, x, y + 0.05, z, 0.2, 0.1);
  a.oval(tint, x, y + 0.25, z, 0.36, 0.27, 0.36);
  a.ring(honey, x, y + 0.4, z, 0.33, 0.04, true);
  a.oval(0x9f4729, x, y + 0.43, z, 0.29, 0.096, 0.29);
  a.ring(tint, x + 0.37, y + 0.26, z, 0.14, 0.048);
  a.oval(berry, x, y + 0.24, z + 0.35, 0.067);
}

function friend(batch, { id, x, z }) {
  const rabbit = id === 'rabbit',
    mouse = id === 'mouse';
  const fur = rabbit ? 0xffeacf : mouse ? 0xaaa2d5 : 0xc67537;
  const bib = rabbit ? berry : mouse ? 0x6f459b : jade;
  const body = batch('fabric'),
    head = batch('fabric'),
    ears = batch('fabric');
  body.oval(fur, 0, 0.67, 0, 0.82, 0.94, 0.71);
  body.oval(cream, 0, 0.59, 0.35, 0.55, 0.63, 0.44);
  head.oval(fur, 0, 0, 0, 1.06, 0.94, 0.88);
  head.oval(cream, 0, -0.18, 0.73, 0.44, 0.35, 0.24);
  head.oval(mouse || rabbit ? berry : plum, 0, -0.075, 0.976, 0.145, 0.1, 0.1);
  head.post(plum, 0, -0.2, 0.978, 0.022, 0.16);
  for (const s of [-1, 1]) {
    body.oval(fur, s * 0.8, 0.69, 0.56, 0.31, 0.49, 0.34, -s * 0.64);
    body.oval(bib, s * 0.21, 1.02, 0.8, 0.26, 0.18, 0.1, s * 0.33);
    head.oval(plum, s * 0.38, 0.11, 0.826, 0.102, 0.135, 0.054);
    head.oval(cream, s * 0.36, 0.162, 0.875, 0.036);
    head.oval(blush, s * 0.59, -0.13, 0.708, 0.147, 0.083, 0.065);
    head.oval(plum, s * 0.077, -0.275, 0.966, 0.098, 0.021, 0.02, s * 0.28);
    const r = mouse ? 0.68 : rabbit ? 0.34 : 0.43;
    const h = rabbit ? 0.98 : r,
      ex = s * (rabbit ? 0.49 : 0.86);
    ears.oval(fur, ex, h * 0.76, 0, r, h, 0.27, -0.23 * s);
    ears.oval(rabbit || mouse ? blush : 0x8a432a, ex, h * 0.76, 0.17, r * 0.69, h * 0.79, 0.14, -0.23 * s);
    // Short inset stitches curve around each cheek.
    for (let i = 0; i < 6; i++) {
      const a = i * 0.22 - 0.52;
      head.oval(
        mouse ? 0x574272 : rabbit ? 0xcc865b : 0xffbf74,
        s * 0.84 * Math.cos(a),
        0.79 * Math.sin(a),
        0.525,
        0.019,
        0.05,
        0.023,
        s * a,
      );
    }
    if (mouse)
      for (const y of [-0.1, -0.27])
        head.post(plum, s * 0.59, y, 0.91, 0.012, 0.59, Math.PI / 2 + s * (y + 0.2) * 2);
  }
  body.oval(honey, 0, 1.02, 0.88, 0.117);
  const doll = body.build(x, 0.97, z);
  const face = head.build(0, 1.93, 0);
  const lobes = ears.build(0, 0.53, -0.08);
  doll.add(face);
  face.add(lobes);
  const china = batch('porcelain');
  cup(china, 0, 0, 0, rabbit ? blush : mouse ? lilac : mint);
  const mug = china.build(x, 1.55, z + 1.56);
  return { doll, face, lobes, mug, size: mouse ? 0.76 : rabbit ? 0.96 : 1.12 };
}

export function teaArt(room, batch, paint, high, exits) {
  const wood = batch(),
    trim = batch('candy'),
    gold = batch('gold');
  const linen = batch('fabric'),
    china = batch('porcelain');
  const textures = [];
  function printed(geometry, pattern, size) {
    const map = paint(pattern, size);
    map.colorSpace = T.SRGBColorSpace;
    const mat = new T.MeshStandardMaterial({ map, side: T.DoubleSide });
    mat.forceSinglePass = true;
    textures.push(mat);
    const mesh = new T.Mesh(geometry, mat);
    room.add(mesh);
    return mesh;
  }
  const wall = printed(
    new T.CylinderGeometry(7.45, 7.45, 6.1, 48, 1, true, Math.PI / 2, Math.PI),
    wallpaper,
    256,
  );
  wall.material.map.wrapS = T.RepeatWrapping;
  wall.material.map.repeat.set(4, 1);
  wall.position.y = 3.05;
  const disc = new T.CylinderGeometry(1, 1, 1, 64);
  for (const [color, y, r, h] of [
    [berry, -0.68, 7.52, 0.56],
    [honey, -0.39, 7.58, 0.11],
    [0xeaa061, -0.18, 7.48, 0.33],
    [0xffd19a, 0, 7.11, 0.025],
    [mint, 0.029, 5.72, 0.03],
    [jade, 0.049, 5.47, 0.02],
    [0x84e8c8, 0.068, 5.35, 0.02],
  ])
    wood.add(disc, color, 0, y, 0, 0, 0, 0, r, h, r);
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28 - 0.5) * Math.PI,
      x = Math.sin(a),
      z = -Math.cos(a);
    wood.box(mint, x * 7.39, 0.46, z * 7.39, 0.86, 0.92, 0.15, -a);
    for (const y of [0.96, 6.08]) wood.box(honey, x * 7.4, y, z * 7.4, 0.9, 0.15, 0.28, -a);
    linen.oval(i % 2 ? 0xff6987 : berry, x * 7.4, 6.19, z * 7.4, 0.54, 0.45, 0.54);
    gold.oval(honey, x * 7.31, 5.77, z * 7.31, 0.1);
    if (i % 2 === 0) {
      const puff = 1.5 + 0.4 * Math.cos(i * 2);
      wood.oval(0xffe7f6, x * 9, -1.66 + 0.39 * Math.sin(i), -z * 9, puff, 1.32, puff);
      wood.oval(0xffedf9, x * 9.45, 2.54 + 0.45 * Math.cos(i), z * 10.4, 1.78, puff, 1.86);
    }
    if (high || i % 2 === 0) linen.oval(cream, x * 5.06, 0.083, -z * 5.06, 0.068, 0.012, 0.068);
  }
  // A chain of embroidered daisies along the open edge of the rug.
  for (const x of [-3.45, -2.35, -1.2, 0, 1.2, 2.35, 3.45]) {
    const z = 4.04 - 0.097 * x * x;
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5;
      linen.oval(cream, x + 0.19 * Math.sin(a), 0.091, z + 0.19 * Math.cos(a), 0.115, 0.012, 0.115);
    }
    linen.oval(honey, x, 0.1, z, 0.13, 0.012, 0.13);
  }
  // Round leaded sun window, with a scalloped valance and tied curtains.
  trim.oval(0x8cdffa, 0, 3.87, -7.02, 2.15, 2.15, 0.15);
  wood.ring(cream, 0, 3.87, -6.94, 2.18, 0.16);
  gold.ring(honey, 0, 3.87, -6.8, 2);
  trim.oval(0xffe663, 0.8, 4.76, -6.83, 0.56, 0.56, 0.1);
  for (let i = 0; i < 5; i++) trim.oval(cream, -1.3 + 0.38 * i, 3.74, -6.8, 0.4, i % 2 ? 0.39 : 0.22, 0.06);
  wood.box(cream, 0, 3.88, -6.61, 0.12, 4.18, 0.12);
  wood.box(cream, 0, 4.02, -6.61, 4.12, 0.12, 0.12);
  for (const s of [-1, 1]) {
    linen.oval(berry, s * 2.08, 4.45, -6.48, 0.49, 1.94, 0.29, s * -0.22);
    linen.oval(blush, s * 2.43, 2.12, -6.43, 0.39, 1.16, 0.26);
    gold.oval(honey, s * 2.38, 3, -6.35, 0.41, 0.18, 0.29);
  }
  for (let i = 0; i < 3; i++)
    wood.box(cream, 0, -0.19 - i * 0.19, 7.36 + i * 0.46, 3.46 + i * 0.45, 0.26, 0.54);
  exits(wood, trim, gold);
  const friends = guests.map((guest) => {
    const { x, z } = guest;
    wood.oval(jade, x, 0.1, z, 1.41, 0.02, 1.17);
    wood.post(mint, x, 0.52, z, 0.76, 0.97);
    wood.oval(mint, x, 1, z, 1.21, 0.24, 1.09);
    wood.oval(jade, x, 2.17, z - 0.67, 1.33, 1.63, 0.32);
    wood.oval(mint, x, 2.19, z - 0.52, 1.26, 1.56, 0.28);
    for (const s of [-1, 1]) gold.oval(honey, x + 1.22 * s, 2.07, z - 0.51, 0.15);
    china.post(cream, x, 1.51, z + 1.56, 0.51, 0.09);
    return friend(batch, guest);
  });
  // The table's oval footprint leaves one continuous walking lane.
  wood.add(disc, 0x439783, 0, 0.09, -1, 0, 0, 0, 4.93, 0.018, 2.82);
  wood.post(berry, 0, 0.73, -1, 1.52, 1.25);
  linen.add(disc, berry, 0, 1.14, -1, 0, 0, 0, 4.85, 0.62, 2.56);
  const cloth = printed(new T.CircleGeometry(1, 64), lace, high ? 512 : 256);
  cloth.position.set(0, 1.47, -1);
  cloth.rotation.x = -Math.PI / 2;
  cloth.scale.set(4.86, 2.57, 1);
  for (let i = 0; i < 36; i++) {
    const a = (tau * i) / 36,
      x = Math.sin(a) * 4.77,
      z = Math.cos(a) * 2.5 - 1;
    linen.oval(cream, x, 1.25, z, 0.45, 0.4, 0.27);
    if (high) linen.oval(blush, x, 0.95, z, 0.12, 0.095, 0.15);
  }
  for (const [x, z, r] of [
    [-3.21, -0.42, 0.73],
    [-1.78, -0.42, 0.49],
    [0, 0, 1.14],
    [1.94, 0.35, 0.74],
    [3.65, -0.46, 0.57],
  ])
    china.oval(0xdd9874, x, 1.48, z, r, 0.023, r * 0.84);
  china.post(cream, -1.78, 1.53, -0.42, 0.5, 0.08);
  cup(china, -1.78, 1.57, -0.42, blush);
  china.post(mint, 1.94, 1.52, 0.35, 0.74, 0.09);
  china.ring(honey, 1.94, 1.58, 0.35, 0.68, 0.036, true);
  const kettle = batch('porcelain');
  kettle.oval(mint, 0, 0.54, 0, 0.64, 0.57, 0.57);
  kettle.ring(jade, -0.62, 0.61, 0, 0.33, 0.087);
  kettle.post(honey, 0, 1, 0, 0.4, 0.1);
  kettle.oval(cream, 0, 1.08, 0, 0.36, 0.13, 0.36);
  kettle.oval(berry, 0, 1.26, 0, 0.14);
  kettle.add(new T.CylinderGeometry(0.12, 0.22, 0.88, 12), mint, 0.73, 0.69, 0, 0, 0, -0.89);
  kettle.oval(honey, 1.08, 0.97, 0, 0.15, 0.08, 0.15, -0.89);
  kettle.oval(berry, 0, 0.55, 0.55, 0.18, 0.18, 0.09);
  kettle.oval(jade, 0.11, 0.73, 0.53, 0.12, 0.069, 0.06, 0.4);
  const pot = kettle.build(-3.21, 1.51, -0.42);
  const tea = batch('candy');
  tea.post(0xff9c36, 0, 0, 0, 0.066, 1);
  const stream = tea.build(-1.78, 2.32, -0.42);
  const plate = batch('porcelain');
  plate.post(honey, 0, 0.81, 0, 0.078, 1.62);
  plate.ring(honey, 0, 1.84, 0, 0.22, 0.06);
  for (const [y, r, n] of [
    [0.21, 1, 6],
    [1, 0.69, 4],
  ]) {
    plate.post(cream, 0, y, 0, r, 0.12);
    plate.ring(honey, 0, y + 0.04, 0, r, 0.044, true);
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        x = Math.sin(a) * r * 0.68,
        z = Math.cos(a) * r * 0.68;
      const color = [blush, mint, lilac, honey, berry, 0xfb9364][i];
      plate.oval(cream, x, y + 0.25, z, 0.22, 0.08, 0.22);
      for (const s of [-1, 1]) plate.oval(color, x, y + 0.25 + s * 0.1, z, 0.24, 0.097, 0.24);
    }
  }
  const stand = plate.build(0, 1.51, 0);
  const cake = batch('candy');
  cake.add(new T.CylinderGeometry(0.51, 0.38, 0.56, 16), berry, 0, 0.28);
  for (let i = 0; i < 12; i++)
    cake.oval(
      blush,
      0.44 * Math.sin((i * tau) / 12),
      0.3,
      0.44 * Math.cos((i * tau) / 12),
      0.057,
      0.26,
      0.057,
    );
  for (let i = 0; i < 3; i++) cake.oval(cream, 0, 0.58 + 0.16 * i, 0, 0.58 - 0.13 * i, 0.2, 0.58 - 0.13 * i);
  cake.oval(berry, 0, 1.14, 0, 0.18, 0.23, 0.18);
  cake.oval(jade, 0.13, 1.33, 0, 0.16, 0.07, 0.09, 0.42);
  const cupcake = cake.build(1.94, 1.58, 0.35);
  const chime = batch('gold');
  chime.add(new T.CylinderGeometry(0.24, 0.49, 0.62, 20), honey, 0, 0.42);
  chime.oval(honey, 0, 0.7, 0, 0.29, 0.22, 0.29);
  chime.ring(honey, 0, 0.13, 0, 0.49, 0.08, true);
  chime.ring(honey, 0, 1.05, 0, 0.19, 0.067);
  const bell = chime.build(3.65, 1.51, -0.46);
  wood.build();
  trim.build();
  gold.build();
  linen.build();
  china.build();
  const sparks = batch('candy');
  for (let i = 0; i < (high ? 36 : 20); i++) {
    const a = (tau * i) / 17;
    sparks.star(
      [0xffeb5b, cream, blush, mint][i % 4],
      Math.sin(a) * (4.4 + (i % 3)),
      0.4 + ((i * 13) % 19) / 4,
      Math.cos(a) * 3.2,
      i % 3 ? 0.2 : 0.32,
    );
  }
  const stars = sparks.build();
  return {
    friends,
    pot,
    stream,
    stand,
    bell,
    cupcake,
    stars,
    dispose() {
      textures.forEach((m) => {
        m.map.dispose();
        m.dispose();
      });
    },
  };
}
