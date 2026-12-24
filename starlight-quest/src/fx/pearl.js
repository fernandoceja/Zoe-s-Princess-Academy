// Seashell Cove. Keep the land builder in charge of walk limits, tap priority,
// static shell locations, water shimmer and the pearl lid's original hinge.
import * as T from '../three.js';
import { makeMerger } from '../../js/cove.js?v=20261028r3';
import { coveGeometry } from '../../js/worldmap.js?v=20261028r3';
import { workshop } from '../../js/toyWorkshop.js?v=20261028r3';
import { wavingArm } from './slipper.js';

const { center, pad } = coveGeometry();
const cream = 0xfff4d9,
  pink = 0xff6391,
  coral = 0xff834f,
  gold = 0xffca47,
  mint = 0x47e2c2,
  plum = 0x52244b,
  aqua = 0x21abbc,
  lilac = 0xbd8bf4;
const tau = 2 * Math.PI;
export const coveLight = (x, z) => 1 - T.MathUtils.smoothstep(Math.hypot(x - center.x, z - center.z), 8, 15);
export const seaNotes = {
  'pearl-song': [659, 988, 1318, 1568],
  'star-song': [1175, 988, 784, 988, 1175],
  'crab-song': [392, 523, 392, 659],
};

function paint(draw, n) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  draw(canvas.getContext('2d'), n);
  return new T.CanvasTexture(canvas);
}
function beads() {
  const batch = makeMerger(T),
    ball = new T.SphereGeometry(1, 10, 7);
  return {
    oval: (color, x, y, z, w, h = w, d = w, tilt = 0) => batch.add(ball, color, x, y, z, 0, 0, tilt, w, h, d),
    ring: (color, x, y, z, r, t) => batch.add(new T.TorusGeometry(r, t, 5, 24), color, x, y, z, Math.PI / 2),
    build: () => batch.build(),
  };
}

// Append carved pieces to the existing non-indexed, painted batch. Baking
// only the additions keeps the shallow-water vertex mask and sand intact.
function inlay(mesh, kit, carve) {
  const b = beads();
  carve(b);
  const deco = kit.bake(b.build()),
    base = mesh.geometry;
  for (const key of ['position', 'normal', 'color']) {
    const a = base.attributes[key].array,
      extra = deco.attributes[key].array;
    const data = new Float32Array(a.length + extra.length);
    data.set(a);
    data.set(extra, a.length);
    base.setAttribute(key, new T.BufferAttribute(data, 3));
  }
  base.computeBoundingSphere();
  base.computeBoundingBox();
  deco.dispose();
}
function reef(b) {
  const x = pad.x - center.x,
    z = pad.z - center.z;
  b.ring(aqua, x, 0.048, z, 2.28, 0.055);
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32;
    b.oval(
      i % 4 ? cream : gold,
      x + 2.27 * Math.sin(a),
      0.092,
      z + 2.27 * Math.cos(a),
      i % 4 ? 0.071 : 0.135,
    );
  }
  for (const s of [-1, 1]) {
    // Two shell fans framing the pad with an open sightline down the path.
    const u = x + s * 3.34,
      v = z - 1.57;
    b.oval(0xc57e63, u, 0.056, v, 1.57, 0.026, 0.71);
    b.oval(aqua, u, 0.23, v, 1.52, 0.29, 0.63);
    b.oval(mint, u, 0.42, v, 1.28, 0.26, 0.54);
    for (let i = -3; i <= 3; i++) {
      const angle = i * 0.305;
      const h = 1.26 - 0.06 * Math.abs(i);
      const xx = u + Math.sin(angle) * h,
        yy = 0.52 + Math.cos(angle) * h;
      b.oval(i % 2 ? pink : 0xffacc9, xx, yy, v, 0.355, h, 0.21, -angle);
      b.oval(i % 2 ? 0xffb2a5 : cream, xx, yy, v + 0.193, 0.044, h * 0.83, 0.042, -angle);
      b.oval(gold, u + Math.sin(angle) * h * 2, 0.52 + Math.cos(angle) * h * 2, v, 0.088);
    }
    b.oval(cream, u, 0.96, v + 0.31, 0.53);
    b.oval(0xffffff, u - 0.18, 1.22, v + 0.72, 0.083);
    for (let i = 0; i < 5; i++) {
      const a = i * 0.46;
      b.oval(i % 2 ? cream : gold, u + s * (i * 0.33 - 0.66), 0.6 + 0.07 * Math.sin(a), v + 0.52, 0.12);
    }
    for (let i = 0; i < 4; i++) {
      const xx = u + s * (1.49 + 0.3 * i),
        h = 1.45 - 0.25 * i;
      b.oval(i % 2 ? lilac : coral, xx, h * 0.5, v + 0.23, 0.15, h * 0.58, 0.15, -s * 0.25);
      b.oval(cream, xx + s * h * 0.13, h, v + 0.23, 0.16);
    }
  }
  // Pearl-edged dock posts and little anemones around the tide pool.
  for (const v of [5.4, 8.4, 11.4])
    for (const s of [-1, 1]) {
      b.oval(mint, 3.7 + s * 1.15, 0.81, v, 0.2, 0.11, 0.2);
      b.oval(cream, 3.7 + s * 1.15, 0.99, v, 0.16);
    }
  for (let j = 0; j < 9; j++) {
    const a = (tau * j) / 9 + 0.3,
      x = -5.6 + Math.cos(a) * 2.2,
      z = 1.6 + Math.sin(a) * 2.2;
    for (let k = 0; k < 5; k++)
      b.oval(
        j % 2 ? pink : mint,
        x + 0.16 * Math.sin((tau * k) / 5),
        0.52,
        z + 0.16 * Math.cos((tau * k) / 5),
        0.115,
        0.16,
        0.115,
      );
    b.oval(gold, x, 0.61, z, 0.11);
  }
}

function shell(b) {
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.182;
    b.oval(i % 2 ? pink : 0xff96b5, x, 0.18, 0.55, 0.142, 0.36 - 0.021 * i * i, 0.57 - 0.023 * i * i);
    b.oval(cream, x, 0.065, 1.08 - 0.022 * i * i, 0.076);
  }
}
function star(b) {
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5;
    b.oval(coral, 0.43 * Math.sin(a), 0.14, -0.43 * Math.cos(a), 0.162, 0.14, 0.162);
    b.oval(cream, 0.49 * Math.sin(a), 0.255, -0.49 * Math.cos(a), 0.057);
  }
  b.oval(0xffad4d, 0, 0.24, 0, 0.37, 0.23, 0.37);
  for (const s of [-1, 1]) {
    b.oval(plum, 0.13 * s, 0.435, 0, 0.043, 0.051, 0.061);
    b.oval(pink, 0.21 * s, 0.397, 0.094, 0.069, 0.034, 0.05);
  }
  b.oval(plum, 0, 0.415, 0.162, 0.047, 0.038, 0.048);
}
function crab(b) {
  for (const s of [-1, 1]) {
    b.oval(coral, 0.46 * s, 0.29, 0.44, 0.179, 0.21, 0.15);
    b.oval(cream, 0.38 * s, 0.47, 0.48, 0.081, 0.11, 0.081);
    b.oval(cream, 0.13 * s, 0.52, 0.57, 0.116);
    b.oval(plum, 0.13 * s, 0.55, 0.659, 0.053);
    for (let i = 0; i < 3; i++) b.oval(coral, 0.4 * s, 0.097, 0.18 - i * 0.18, 0.18, 0.096, 0.078);
  }
  b.oval(coral, 0, 0.26, 0.47, 0.34, 0.235, 0.22);
  for (let j = 0; j < 4; j++) b.ring(j % 2 ? mint : aqua, 0, 0.52 + j * 0.14, -0.09, 0.39 - j * 0.087, 0.048);
  b.oval(gold, 0, 1.03, -0.09, 0.115);
}

// Reuse the existing 24-slot sparkle emitter. Restore its original star map
// as soon as Zoe leaves the cove. No world-space objects or timers added.
function flowerMap(scene, canvas) {
  const pool = scene.children.find(
    (o) =>
      o.isPoints &&
      o.material.size === 0.82 &&
      o.geometry.attributes.position.count === 24 &&
      o.material.vertexColors,
  );
  if (!pool) return () => {};
  const mat = pool.material,
    original = mat.map;
  const flower = canvas((c) => {
    c.fillStyle = 'white';
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5;
      c.beginPath();
      c.arc(32 + 16 * Math.sin(a), 32 + 16 * Math.cos(a), 10, 0, tau);
      c.fill();
    }
    c.beginPath();
    c.arc(32, 32, 6, 0, tau);
    c.fill();
  }, 64);
  mat.addEventListener('dispose', () => {
    (mat.map === flower ? original : flower)?.dispose();
  });
  return (enabled) => {
    mat.map = enabled ? flower : original;
  };
}

export function installPearls(scene, canvas = paint) {
  const doll = scene.children.find(
    (o) => o.userData.doll && o.children.some((m) => m.userData.npcId === 'ariel'),
  );
  const shore = scene.children.find(
    (o) =>
      o.isMesh &&
      o.geometry.attributes.color &&
      Math.hypot(o.position.x - center.x, o.position.z - center.z) < 0.001,
  );
  if (!doll || !shore) return;
  const kit = workshop(T, canvas),
    candy = kit.finish('candy', { vertexColors: true, side: T.DoubleSide }),
    china = kit.finish('porcelain', { vertexColors: true, side: T.DoubleSide });
  const flowers = flowerMap(scene, canvas),
    wave = wavingArm(doll),
    toys = [];
  inlay(shore, kit, reef);
  for (const g of scene.children) {
    if (!g.isGroup || Math.hypot(g.position.x - center.x, g.position.z - center.z) > 11) continue;
    const it = g.children.find((m) => m.userData.tapItem)?.userData.tapItem;
    if (it?.kind !== 'cove' || it.secret) continue;
    const body = g.children.find((m) => m.isMesh && m !== it.hit && m.material === shore.material);
    if (!body) continue;
    const lid = g.userData.hinge?.children[0];
    let toy = body;
    if (lid) {
      it.kind = 'pearl-song';
      inlay(lid, kit, shell);
      inlay(body, kit, (b) => {
        b.oval(cream, 0, 0.52, 0.02, 0.31);
        b.ring(gold, 0, 0.428, 0, 0.61, 0.049);
      });
      body.material = china;
      lid.material = candy;
      toy = lid;
    } else if (it.hit.scale.x === 0.85) {
      it.kind = 'star-song';
      inlay(body, kit, star);
      body.material = candy;
      const wiggle = it.react;
      it.react = (item, p) => {
        wiggle(item, p);
        body.rotation.y = p === 1 ? 0 : tau * p * p * (3 - 2 * p);
        body.position.y = p === 1 ? 0 : 0.55 * Math.sin(Math.PI * p);
      };
    } else if (it.hit.scale.x === 0.9) {
      it.kind = 'crab-song';
      inlay(body, kit, crab);
      body.material = china;
      g.rotation.y = 0;
      it.dur = 1.48;
      it.react = (_, p) => {
        const arc = p === 1 ? 0 : Math.sin(Math.PI * p);
        body.position.x = 0.48 * arc * Math.sin(tau * p);
        body.position.y = 0.38 * arc * Math.abs(Math.sin(3 * Math.PI * p));
        body.rotation.z = 0.25 * arc * Math.sin(3 * tau * p);
      };
    } else continue;
    g.userData.closeOnly = true;
    toys.push(toy);
  }
  let noticed = false,
    hello = 1,
    cheer = 1;
  return {
    celebrate() {
      cheer = 0;
    },
    update(pos, dt, still) {
      if (!pos) return;
      flowers(!still && coveLight(pos.x, pos.z) > 0.1);
      const distance = Math.hypot(pos.x - doll.position.x, pos.z - doll.position.z);
      if (!noticed && distance < 7) {
        noticed = true;
        hello = 0;
      }
      if (distance > 9) noticed = false;
      if (hello === 1 && cheer === 1) return;
      hello = still ? 1 : Math.min(1, hello + dt / 1.3);
      cheer = still ? 1 : Math.min(1, cheer + dt / 1.04);
      wave(hello === 1 ? 0 : (2 + 0.36 * Math.sin(3 * tau * hello)) * Math.sin(Math.PI * hello) ** 0.6);
      const dip = cheer === 1 ? 0 : Math.sin(Math.PI * cheer) ** 2;
      doll.userData.pose = -0.12 * dip;
      doll.rotation.x = 0.19 * dip;
      for (const toy of toys) toy.scale.y = 1 + 0.31 * dip * Math.sin(5 * Math.PI * cheer);
    },
  };
}
