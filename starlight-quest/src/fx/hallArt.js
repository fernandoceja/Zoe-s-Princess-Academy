import { galleryArt } from './gallery.js';
import { dressingArt } from './dressing.js';
// A single cutaway playset. All fixed pieces sharing a finish go into one
// vertex-coloured batch. Only independently moving parts need a new mesh.
import * as T from '../three.js';
import { makeMerger } from '../../js/cove.js?v=20261028r3';
import { workshop } from '../../js/toyWorkshop.js?v=20261028r3';
import { wavingArm } from './slipper.js';
import { teaArt } from './teaArt.js';

const cream = 0xffedcd,
  gold = 0xffbc32,
  lemon = 0xffeb86,
  rose = 0xf884a4,
  ruby = 0xc32459,
  blue = 0x86cafa,
  navy = 0x49468a,
  plum = 0x643253,
  aqua = 0x79eadd;
const pi = Math.PI;
const canvas = (draw, n) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  draw(c.getContext('2d'), n);
  return new T.CanvasTexture(c);
};

export function hallArt(player, earned, high, paint = canvas) {
  const scene = new T.Scene(),
    kit = workshop(T, paint);
  const hall = new T.Group(),
    salon = new T.Group();
  scene.add(hall, salon);
  salon.visible = false;
  scene.background = new T.Color(0xbab4ed);
  const sun = new T.DirectionalLight(0xffebc9, 2);
  sun.position.set(-4, 9, 6);
  scene.add(sun, new T.HemisphereLight(0xfff6ee, 0xffc1af, 1.95));
  const sphere = new T.SphereGeometry(1, 12, 8),
    cube = new T.BoxGeometry();
  const tube = new T.CylinderGeometry(1, 1, 1, 16);
  const jewel = new T.OctahedronGeometry(1);
  const points = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.47 : 1,
      angle = (i * pi) / 5;
    points[i ? 'lineTo' : 'moveTo'](r * Math.sin(angle), r * Math.cos(angle));
  }
  points.closePath();
  const star = new T.ExtrudeGeometry(points, {
    depth: 0.06,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 1,
  });
  const materials = new Map();
  function batch(kind = 'wood', parent = hall) {
    const m = makeMerger(T);
    if (!materials.has(kind)) materials.set(kind, kit.finish(kind, { vertexColors: true }));
    return {
      box: (c, x, y, z, w, h, d, a = 0) => m.add(cube, c, x, y, z, 0, a, 0, w, h, d),
      oval: (c, x, y, z, w, h = w, d = w, tilt = 0) => m.add(sphere, c, x, y, z, 0, 0, tilt, w, h, d),
      post: (c, x, y, z, w, h, tilt = 0) => m.add(tube, c, x, y, z, 0, 0, tilt, w, h, w),
      gem: (c, x, y, z, w, h = w) => m.add(jewel, c, x, y, z, 0, 0, 0, w, h, w),
      star: (c, x, y, z, r, flat = false) => m.add(star, c, x, y, z, flat ? -pi / 2 : 0, 0, 0, r),
      ring: (c, x, y, z, r, t = 0.055, flat = false) =>
        m.add(new T.TorusGeometry(r, t, 6, 24), c, x, y, z, flat ? pi / 2 : 0),
      add: m.add,
      build(x = 0, y = 0, z = 0) {
        const o = new T.Mesh(kit.bake(m.build()), materials.get(kind));
        o.position.set(x, y, z);
        parent.add(o);
        return o;
      },
    };
  }
  const wood = batch(),
    fabric = batch('fabric'),
    brass = batch('gold'),
    glass = batch('candy');
  const shadow = (x, z, r, d) => wood.oval(0xa65a42, x, 0.019, z, r, 0.012, d);
  // Cutaway plinth floating above a cloud garden, with sunlit steps
  // leading back to the grounds. Keep this silhouette even in portrait.
  wood.box(0x8b4171, 0, -0.66, 0, 16.68, 0.52, 13.48);
  wood.box(gold, 0, -0.43, 0, 16.76, 0.095, 13.56);
  for (let i = 0; i < 4; i++) {
    wood.box(cream, 0, -0.23 - 0.17 * i, 6.37 + 0.47 * i, 3.85 + 0.43 * i, 0.29, 0.56);
    wood.box(lemon, 0, -0.16 - 0.17 * i, 6.62 + 0.47 * i, 3.84 + 0.43 * i, 0.08, 0.09);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const a = 1.5 + i * 0.96;
      wood.oval(i % 2 ? 0xfff1ee : 0xf9e2f6, s * a, -1.95, 9 + Math.sin(i * 2), 1.85, 1.13, 1.93);
      wood.oval(0xffedfa, s * a, 1.9, -13 + Math.cos(i * 3), 1.97, 1.3, 2.1);
      wood.oval(0xfbe0f2, s * 9, -1.9, i * 1.67 - 8, 1.9, 1.27, 1.88);
    }
  }
  // Honey parquet, inlaid brass stars and scalloped velvet carpet.
  wood.box(0x924830, 0, -0.29, 0, 16.4, 0.46, 13.4);
  const honey = [0xffc166, 0xe9954d, 0xffb254, 0xffcd84];
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 6; j++)
      for (let k = 0; k < 3; k++) {
        const a = (i + j) % 2,
          u = ((k - 1) * 2) / 3;
        if (high || k === 1) {
          wood.box(
            0xffda89,
            i * 2 - 7 + a * u + 0.036,
            0.013,
            2 * j - 5 + (1 - a) * u + 0.06,
            a ? 0.027 : 1.46,
            0.003,
            a ? 1.5 : 0.025,
          );
        }
        wood.box(
          honey[(i + 3 * j + k) % 4],
          i * 2 - 7 + a * u,
          -0.03,
          2 * j - 5 + (1 - a) * u,
          a ? 0.65 : 1.99,
          0.08,
          a ? 1.99 : 0.65,
        );
      }
  fabric.box(gold, 0, 0.04, 0.45, 3.4, 0.05, 11.45);
  fabric.box(ruby, 0, 0.075, 0.45, 3.24, 0.04, 11.44);
  for (let i = -4; i <= 5; i++) {
    for (const s of [-1, 1]) {
      fabric.star(lemon, s * 1.45, 0.103, i, 0.11, true);
      wood.star(cream, s * 3.75, 0.023, i + 0.25, i % 2 ? 0.12 : 0.23, true);
    }
    if (i % 2 === 0) fabric.star(0xff8492, 0, 0.105, i, 0.32, true);
  }
  // Rear wall, arched panes with painted pools of light, turned pillars.
  wood.box(cream, 0, 3, -6.32, 16.4, 6, 0.55);
  for (const y of [0.22, 5.85]) wood.box(gold, 0, y, -6, 16.45, 0.26, 0.32);
  for (const s of [-1, 1]) {
    wood.box(rose, 8 * s, 0.42, 0, 0.35, 0.87, 12);
    wood.box(lemon, 8 * s, 0.89, 0, 0.45, 0.12, 12);
    for (const x of [2.34, 7.52]) {
      wood.post(rose, x * s, 2.91, -5.58, 0.36, 5.82);
      for (const y of [0.28, 0.61, 5.37, 5.7])
        wood.post(y < 0.5 || y > 5.5 ? cream : gold, x * s, y, -5.58, 0.49, 0.28);
      brass.oval(gold, x * s, 6, -5.58, 0.42);
    }
    const x = 5.97 * s;
    wood.box(plum, x, 2.46, -5.96, 1.95, 3.3, 0.18);
    glass.oval(blue, x, 4, -5.85, 0.97, 1, 0.14);
    for (let k = -1; k <= 1; k++) {
      const c = [0xf99aba, aqua, blue][k + 1];
      glass.box(c, x + k * 0.58, 2.5, -5.84, 0.53, 3, 0.08);
      wood.box(c, x + k * 0.53, 0.032, -3.7, 0.49, 0.009, 2.3, -0.16);
    }
    glass.ring(gold, x, 4, -5.68, 0.95);
    glass.star(lemon, x, 4, -5.61, 0.6);
    fabric.box(blue, 3.72 * s, 3.99, -5.75, 1.28, 3.22, 0.14);
    fabric.oval(blue, s * 3.72, 2.43, -5.75, 0.64, 0.48, 0.08);
    fabric.star(cream, s * 3.72, 3.72, -5.63, 0.42);
    brass.box(gold, s * 3.72, 5.61, -5.7, 1.62, 0.12, 0.15);
  }
  // Braided valance with a row of painted pearls and paired drapes.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = s * (0.44 + i * 0.87);
      fabric.oval(i % 2 ? ruby : 0xdf476d, x, 6.29, -5.86, 0.58, 0.55, 0.31);
      brass.oval(gold, x, 5.89, -5.63, 0.11);
    }
    for (const x of [5, 6.96]) {
      fabric.oval(0xb92c64, s * x, 3.19, -5.71, 0.23, 2.35, 0.21);
      brass.post(lemon, s * x, 2.46, -5.72, 0.27, 0.2);
    }
    wood.box(gold, 5.97 * s, 3.96, -5.61, 1.87, 0.075, 0.09);
    wood.box(gold, 5.97 * s, 2.59, -5.61, 0.065, 2.99, 0.09);
    for (let j = 0; j < 6; j++) fabric.oval(cream, 3.18 * s, 5.28 - 0.42 * j, -5.65, 0.052);
    for (let j = 0; j < 8; j++) brass.oval(lemon, s * 1.07, 1.44 + j * 0.27, -3.83, 0.083);
  }
  fabric.box(navy, 0, 5.11, -5.95, 4.02, 1.72, 0.15);
  // Ten sockets, lit only by existing completed lands.
  for (let i = 0; i < 10; i++) {
    const x = ((i % 5) - 2) * 0.75,
      y = 5.49 - Math.floor(i / 5) * 0.74;
    wood.oval(plum, x, y, -5.82, 0.34, 0.34, 0.045);
    glass.star(i < earned ? lemon : 0x986a97, x, y, -5.74, 0.25);
  }
  // Gilt throne, carved finials and heart-shaped cushion.
  const seat = batch('fabric');
  wood.post(plum, 0, 0.19, -3.45, 1.9, 0.24);
  brass.post(gold, 0, 0.32, -3.45, 1.81, 0.1);
  brass.box(gold, 0, 0.77, -3.58, 2.44, 0.83, 1.64);
  brass.oval(gold, 0, 2.48, -4.22, 1.41, 1.85, 0.28);
  seat.oval(ruby, 0, 2.42, -4, 1.23, 1.64, 0.25);
  seat.oval(rose, 0, 1.18, -3.44, 1.31, 0.24, 0.96);
  for (const s of [-1, 1]) {
    seat.oval(rose, s * 0.35, 2.63, -3.68, 0.48, 0.84, 0.17, -s * 0.65);
    brass.post(gold, 1.24 * s, 1.88, -4, 0.14, 2.96);
    brass.oval(lemon, 1.24 * s, 3.44, -4, 0.24);
    brass.post(gold, 1.17 * s, 1, -2.88, 0.15, 1.34);
    brass.oval(gold, 1.17 * s, 1.66, -3.42, 0.21, 0.21, 0.87);
  }
  seat.build();
  const crownArt = batch('candy');
  crownArt.post(gold, 0, 0.08, 0, 0.51, 0.23);
  for (let i = -1; i <= 1; i++) {
    crownArt.add(new T.ConeGeometry(0.207, 0.54, 8), lemon, i * 0.32, 0.41, 0, 0, 0, -i * 0.3);
    crownArt.gem(i ? blue : ruby, i * 0.41, 0.72, 0, 0.116);
  }
  const crown = crownArt.build(0, 4.09, -4);
  // Chandelier offset from the sight line to the throne.
  const crystals = batch('candy');
  crystals.post(gold, 0, 0.65, 0, 0.045, 1.5);
  crystals.ring(gold, 0, 0, 0, 1, 0.11, true);
  crystals.gem(rose, 0, -0.39, 0, 0.36, 0.69);
  const drops = high ? 14 : 8;
  for (let i = 0; i < drops; i++) {
    const x = Math.cos((i * 2 * pi) / drops),
      z = Math.sin((i * 2 * pi) / drops);
    crystals.gem(i % 2 ? blue : aqua, x, -0.34, z, 0.17, 0.37);
    crystals.oval(lemon, x, 0.17, z, 0.097, 0.2);
  }
  const chandelier = crystals.build(-3.45, 4.8, -0.98);
  // Brass fanfare horn on a painted spool.
  const horn = batch('candy');
  horn.add(new T.CylinderGeometry(0.53, 0.12, 0.83, 16), gold, 0.59, 0.32, 0, 0, 0, -1.18);
  horn.post(lemon, -0.35, 0, 0, 0.12, 1.4, -pi / 2);
  horn.ring(gold, 0, -0.25, 0, 0.36, 0.1);
  for (let j = -1; j <= 1; j++) horn.post(lemon, j * 0.2, 0.1, 0, 0.06, 0.34);
  wood.post(navy, -5.88, 0.61, -1.24, 0.67, 1.2);
  brass.post(gold, -5.88, 1.22, -1.24, 0.74, 0.14);
  shadow(-5.88, -1.24, 0.9, 0.77);
  const trumpet = horn.build(-5.88, 1.82, -1.24);
  // One painted teacup sign, not a second tea set.
  passage(wood, glass, -1);
  // Pearl vanity.
  shadow(5.4, 2.8, 1.37, 0.59);
  wood.post(plum, 5.4, 0.31, 2.8, 0.78, 0.56);
  brass.oval(gold, 5.4, 1.93, 2.8, 1.22, 1.72, 0.2);
  glass.oval(blue, 5.4, 1.93, 2.94, 1.04, 1.52, 0.18);
  for (let i = 0; i < 18; i++)
    glass.oval(cream, 5.4 + 1.14 * Math.cos((i * pi) / 9), 1.93 + 1.63 * Math.sin((i * pi) / 9), 3, 0.105);
  for (const i of [-1, 1])
    glass.oval(0xcff6ff, 5.4 + i * 0.27, 1.92 + i * 0.23, 3.13, 0.064, 0.6, 0.02, -0.46);
  glass.star(cream, 5.09, 2.53, 3.17, 0.25);
  glass.star(cream, 5.81, 2.98, 3.17, 0.13);
  glass.box(cream, 5.4, 0.14, 3.94, 1.3, 0.07, 0.25);
  for (const s of [-1, 1]) glass.box(cream, 5.87, 0.15, 3.94 + s * 0.26, 0.8, 0.08, 0.24, s * 0.78);
  // A smiling sentry. His arm and helmet separate for the catch.
  function soldier(c) {
    const a = batch();
    for (const s of [-1, 1]) {
      a.post(plum, s * 0.23, 0.28, 0, 0.16, 0.57);
      a.oval(navy, s * 0.23, 0.14, 0.11, 0.21, 0.14, 0.29);
      a.oval(plum, s * 0.159, 1.61, 0.41, 0.044, 0.07);
    }
    a.post(c, 0, 0.83, 0, 0.43, 0.87);
    a.post(gold, 0, 1.18, 0, 0.46, 0.12);
    for (let i = 0; i < 3; i++) a.oval(lemon, 0, 0.64 + i * 0.19, 0.43, 0.057);
    a.oval(0xffbd92, 0, 1.56, 0, 0.46);
    a.post(c, -0.48, 0.95, 0, 0.12, 0.61, -0.22);
    a.oval(cream, -0.55, 0.65, 0, 0.145);
    return a;
  }
  shadow(5.66, -1.16, 0.94, 0.62);
  const knight = soldier(navy).build(5.66, 0, -1.16);
  const hat = batch('candy');
  hat.oval(blue, 0, 0.14, 0, 0.54, 0.48, 0.55);
  hat.post(gold, 0, 0, 0, 0.6, 0.11);
  hat.oval(ruby, 0, 0.74, 0, 0.13, 0.34, 0.18, -0.3);
  const helmet = hat.build(5.66, 1.81, -1.16);
  const arm = batch();
  arm.post(navy, 0, -0.24, 0, 0.13, 0.55);
  arm.oval(cream, 0, -0.56, 0, 0.16);
  const salute = arm.build(6.1, 1.2, -1.08);
  const guards = [];
  for (const sign of [-1, 1]) {
    const a = soldier(ruby);
    a.post(ruby, 0.47, 0.95, 0, 0.12, 0.62, 0.22);
    a.post(navy, 0, 2, 0, 0.5, 0.6);
    a.star(lemon, 0, 2, 0.51, 0.22);
    const g = a.build(2.77 * sign, 0, 4);
    g.scale.setScalar(0.82);
    guards.push(g);
  }
  // Daylight at the open front edge, sun inlaid in the sill.
  sunExit(glass, wood, brass);
  wood.build();
  glass.build();
  brass.build();
  fabric.build();
  const tea = teaArt(
    salon,
    (kind) => batch(kind, salon),
    paint,
    high,
    (wood, glass, brass) => {
      passage(wood, glass, 1);
      sunExit(glass, wood, brass);
    },
  );
  const shade = batch('fabric', scene);
  shade.oval(0x873554, 0, 0, 0, 0.61, 0.018, 0.36);
  const contact = shade.build();
  // Share outfit materials, never mutate the outdoor pose or its geometry.
  const zoe = player.clone();
  zoe.scale.setScalar(1);
  zoe.rotation.set(0, 0, 0);
  const skin = zoe.children.find((o) => o.material?.userData.finish === 'skin');
  if (skin) skin.geometry = skin.geometry.clone();
  const wave = wavingArm(zoe);
  const shoes = [-1, 1].map((s) => {
    const a = batch('candy');
    a.post(cream, 0, -0.23, 0, 0.109, 0.56);
    a.oval(ruby, 0, -0.5, 0.06, 0.156, 0.14, 0.23);
    a.oval(gold, 0, -0.45, 0.23, 0.08);
    return a.build(s * 0.26, 1.28, -2.52);
  });
  const studio = new T.Group();
  scene.add(studio);
  studio.visible = false;
  const dressing = dressingArt((kind) => batch(kind, studio), high, zoe);
  const floor = batch('wood', studio),
    enamel = batch('candy', studio),
    trim = batch('gold', studio);
  passage(floor, enamel, -1, true);
  sunExit(enamel, floor, trim);
  for (const b of [floor, enamel, trim]) b.build();
  const gallery = new T.Group();
  gallery.visible = false;
  scene.add(gallery);
  const stars = galleryArt(
    (kind) => batch(kind, gallery),
    high,
    (wood, glass, trim) => {
      passage(wood, glass, -1, true);
      sunExit(glass, wood, trim);
    },
  );
  scene.add(zoe);
  function dispose() {
    scene.remove(zoe);
    skin?.geometry.dispose();
    tea.dispose();
    dressing.dispose();
    scene.traverse((o) => o.geometry?.dispose());
    materials.forEach((m) => m.dispose());
  }
  return {
    scene,
    hall,
    salon,
    studio,
    gallery,
    stars,
    dressing,
    tea,
    zoe,
    wave,
    shoes,
    contact,
    crown,
    guards,
    knight,
    salute,
    helmet,
    trumpet,
    chandelier,
    dispose,
  };
}

function sunExit(glass, wood, brass) {
  glass.box(0xffefad, 0, 0.115, 5.6, 3.4, 0.04, 1.35);
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    glass.box(0xf38322, 0.56 * Math.sin(a), 0.16, 5.57 + 0.56 * Math.cos(a), 0.077, 0.035, 0.22, a);
  }
  glass.post(0xff9e20, 0, 0.19, 5.57, 0.35, 0.07);
  for (const s of [-1, 1]) {
    wood.post(rose, 1.95 * s, 0.62, 5.8, 0.24, 1.23);
    brass.oval(lemon, 1.95 * s, 1.33, 5.8, 0.32);
  }
}

function passage(wood, trim, sign, back = false) {
  const x = sign * 5.87;
  wood.oval(plum, x, 0.05, 2.98, 1.32, 0.04, 1.1);
  wood.post(gold, x, 1.1, 2.65, 0.13, 2.2);
  trim.oval(gold, x, 1.94, 2.65, 1.05, 1, 0.16);
  trim.oval(sign < 0 ? 0x249e90 : ruby, x, 1.94, 2.73, 0.95, 0.9, 0.17);
  if (sign < 0 && !back) {
    trim.oval(cream, x, 1.89, 2.91, 0.48, 0.41, 0.1);
    trim.ring(cream, x + 0.43, 1.96, 2.91, 0.19, 0.07);
    trim.oval(plum, x, 2.15, 3, 0.46, 0.11, 0.07);
    trim.oval(rose, x, 1.55, 3, 0.6, 0.08, 0.08);
  } else {
    trim.star(lemon, x, 1.94, 2.96, 0.64);
  }
  trim.box(cream, x, 0.13, 3.48, 1.3, 0.07, 0.25);
  for (const s of [-1, 1])
    trim.box(cream, x + sign * 0.47, 0.14, 3.48 + s * 0.26, 0.8, 0.08, 0.24, sign * s * 0.78);
}
