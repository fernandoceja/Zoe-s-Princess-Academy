// Glass Slipper Village. Dress the existing scenery in place so the engine
// retains its own colliders, ray targets, tap priority and map visibility.
import * as T from '../three.js';
import { makeMerger } from '../../js/cove.js?v=20261028r3';
import { workshop } from '../../js/toyWorkshop.js?v=20261028r3';

const gold = 0xffc34c, cream = 0xfff2cf, plum = 0x62355d, blue = 0x70deff;
const pi = Math.PI;

function paint(draw, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  return new T.CanvasTexture(canvas);
}

function parts(kit, material) {
  const batch = makeMerger(T);
  const ball = new T.SphereGeometry(1, 10, 6);
  return {
    box: (c,x,y,z,w,h,d) => batch.add(new T.BoxGeometry(w,h,d),c,x,y,z),
    bead: (c,x,y,z,w,h=w,d=w) => batch.add(ball,c,x,y,z,0,0,0,w,h,d),
    ring: (c,x,y,z,r) => batch.add(new T.TorusGeometry(r,.04,5,16),c,x,y,z),
    roof: (c,y,r,h) => batch.add(new T.ConeGeometry(r,h,4),c,0,y,0,0,pi/4),
    mesh: () => new T.Mesh(kit.bake(batch.build()),material),
  };
}

// Nested roof courses, piped icing eaves and a little clock dormer.
function cottage(g, kit, wood) {
  const [walls,roof] = g.children;
  const tint = roof.material.color.getHex();
  const a = parts(kit,wood);
  a.box(walls.material.color.getHex(),0,1.3,0,3.4,2.6,3);
  a.box(cream,0,.16,0,3.51,.31,3.12);
  a.box(gold,0,2.54,0,3.94,.14,3.94);
  a.roof(tint,3.5,2.9,1.8);
  a.roof(0x7261ad,3.8,2.08,1.36);
  a.roof(tint,4.1,1.23,.85);
  a.bead(gold,0,4.55,0,.16,.24);
  a.box(plum,0,.74,1.53,.94,1.48,.1);
  a.bead(plum,0,1.47,1.53,.47,.46,.06);
  a.bead(gold,.29,.83,1.64,.09);
  a.bead(cream,0,2.96,1.69,.41,.41,.19);
  a.ring(gold,0,2.96,1.85,.39);
  a.box(plum,0,3.06,1.89,.047,.23,.05);
  a.box(plum,.085,2.96,1.89,.19,.047,.05);
  for (const side of [-1,1]) {
    const x = side*1.05;
    a.box(cream,side*1.61,1.37,1.5,.18,2.2,.16);
    a.box(0xffdb7c,x,1.63,1.52,.85,.93,.09);
    a.box(cream,x,1.63,1.59,.07,.9,.06);
    a.box(cream,x,1.69,1.59,.88,.07,.06);
    for (let i=-2;i<=2;i++) {
      const c = i%2 ? cream : tint;
      a.box(c,x+.21*i,2.12,1.69,.21,.16,.45);
      a.bead(c,x+.21*i,2.04,1.9,.105,.13,.07);
    }
    for (let i=-4;i<=4;i++) a.bead(cream,.43*i,2.53,side*1.95,.22,.14,.09);
  }
  for (const m of g.children) m.visible = false;
  g.add(a.mesh());
}

function carriage(a) {
  for (let i=-2;i<=2;i++) a.bead(i%2 ? 0xff822c : 0xffae32,i*.19,.59,0,.26,.48-.04*i*i,.38);
  a.bead(0x65b878,0,1.05,0,.26,.09,.19);
  a.bead(gold,0,1.16,0,.07,.13);
  for (const s of [-1,1]) {
    a.bead(blue,0,.63,.38*s,.19,.23,.035);
    a.ring(gold,0,.63,.41*s,.21);
    for (const x of [-.42,.42]) {
      a.ring(plum,x,.23,.32*s,.19);
      a.bead(gold,x,.23,.32*s,.085);
    }
  }
}
function mouse(a) {
  a.bead(0xe69dba,0,.29,0,.45,.34,.38);
  a.bead(cream,0,.65,0,.33,.3,.3);
  for (const s of [-1,1]) {
    a.bead(cream,s*.29,.88,0,.19,.2,.1);
    a.bead(0xff92ae,s*.29,.88,.08,.14,.15,.05);
    a.bead(plum,s*.13,.69,.28,.04,.061);
  }
  a.bead(plum,0,.59,.32,.06);
}
function bell(a) {
  a.box(plum,0,.64,0,.11,1.28,.11);
  a.ring(gold,0,1.44,0,.16);
  a.bead(gold,0,1.07,0,.36,.43,.36);
  a.bead(gold,0,.81,0,.47,.1,.47);
  a.bead(blue,0,.69,.15,.13);
}

// Rotate only the right sleeve's exposed arm and hand in the existing skin
// batch. Keep its original raycast mesh and restore from bind pose each time.
export function wavingArm(doll) {
  const skin = doll.children.find(m => m.material?.userData.finish === 'skin');
  if (!skin) return () => {};
  const {position:p,normal:n} = skin.geometry.attributes;
  const arm = [];
  for (let i=0;i<p.count;i++) {
    if (p.getX(i)>.38 && p.getY(i)<1.34)
      arm.push([i,p.getX(i)-.52,p.getY(i)-1.28,n.getX(i),n.getY(i)]);
  }
  skin.geometry.computeBoundingSphere();
  skin.geometry.boundingSphere.radius += 1;
  let last = 0;
  return angle => {
    if (angle === last) return;
    last = angle;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (const [i,x,y,u,v] of arm) {
      p.setXY(i,.52+c*x-s*y,1.28+s*x+c*y);
      n.setXY(i,c*u-s*v,s*u+c*v);
    }
    p.needsUpdate = n.needsUpdate = true;
  };
}

export function installVillage(scene, canvas=paint) {
  const doll = scene.children.find(g => g.userData.doll && g.children.some(m => m.userData.npcId === 'cinderella'));
  if (!doll) return;
  const kit = workshop(T,canvas);
  const wood = kit.finish('wood',{vertexColors:true});
  const candy = kit.finish('candy',{vertexColors:true});
  const toys = [];
  const wave = wavingArm(doll);
  for (const g of scene.children) {
    if (!g.isGroup || Math.hypot(g.position.x+27,g.position.z)>9) continue;
    if (g.children.length===5 && g.children[0].geometry?.parameters?.width===3.4 &&
        g.children[1].geometry?.type==='ConeGeometry') cottage(g,kit,wood);
    const it = g.children.find(m => m.userData.tapItem)?.userData.tapItem;
    if (!it || it.secret || !['lantern','pot'].includes(it.kind)) continue;
    const build = it.kind==='lantern' ? bell : g.position.x < -27 ? mouse : carriage;
    const a = parts(kit,candy);
    build(a);
    for (const o of g.children) if (o!==it.hit && o!==it.glow) o.visible=false;
    const toy = a.mesh();
    g.add(toy);
    g.rotation.y = 0;
    g.userData.closeOnly = true;
    toys.push(toy);
    it.kind = build===bell ? 'coach-bell' : build===mouse ? 'coach-mouse' : 'pumpkin-coach';
    it.dur = 1;
    it.react = (_,p) => {
      const arc = p===1 ? 0 : Math.sin(pi*p);
      if (build===bell) toy.rotation.z = .4*arc*Math.sin(6*pi*p);
      if (build===mouse) toy.position.y = .65*arc*Math.abs(Math.sin(2*pi*p));
      if (build===carriage) toy.rotation.y = p===1 ? 0 : 2*pi*p*p*(3-2*p);
    };
  }
  let near = false, hello = 1, cheer = 1;
  return {
    celebrate() { cheer = 0; },
    update(pos,dt,still) {
      if (!pos) return;
      const dist = Math.hypot(pos.x-doll.position.x,pos.z-doll.position.z);
      if (!near && dist<7) { near=true; hello=0; }
      if (dist>9) near=false;
      if (hello===1 && cheer===1) return;
      hello = still ? 1 : Math.min(1,hello+dt/1.3);
      cheer = still ? 1 : Math.min(1,cheer+dt/.9);
      wave(hello===1 ? 0 : (2+.36*Math.sin(6*pi*hello))*Math.sin(pi*hello)**.6);
      const dip = cheer===1 ? 0 : Math.sin(pi*cheer)**2;
      doll.userData.pose = -.12*dip;
      doll.rotation.x = .2*dip;
      for (const toy of toys) toy.scale.y = 1+.32*dip*Math.sin(5*pi*cheer);
    },
  };
}
