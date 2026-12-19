// Sunflower Meadows. Everything is relative to Rapunzel's existing pad.
// Leave the ribbon of path through the middle free, including the flight landing.
import { makeMerger } from './cove.js?v=20261028r3';

export function sunwheel(T, kit, scene, pad) {
  const beds = new T.Group();
  beds.position.copy(pad);
  beds.userData.closeOnly = true;
  scene.add(beds);

  const oval = new T.SphereGeometry(1, 9, 6);
  const box = new T.BoxGeometry();
  const paint = makeMerger(T), trim = makeMerger(T);
  const honey = 0xffb217, lemon = 0xffee73, cocoa = 0x71342b;
  const jade = 0x198969, cream = 0xfff1ce, raspberry = 0xce325a;
  function mount(parent, batch, kind) {
    const mesh = new T.Mesh(kit.bake(batch.build()), kit.finish(kind, {vertexColors:true}));
    parent.add(mesh);
    return mesh;
  }
  function bloom(batch, x, y, z, size, color) {
    for (let i=0; i<12; i++) {
      const a = i*Math.PI/6;
      batch.add(oval, i%2 ? color : honey, x+.56*size*Math.cos(a), y+.56*size*Math.sin(a), z,
        0,0,a, .41*size,.18*size,.13*size);
    }
    batch.add(oval,cocoa,x,y,z+.08*size,0,0,0,.43*size,.43*size,.21*size);
  }

  // Two painted window boxes with scalloped rims and gilded seed spirals.
  for (const side of [-1,1]) {
    const x = side*3.65, z = -1.65;
    paint.add(box,0x177376,x,.35,z,0,0,0,2.65,.66,.9);
    for (let i=-4; i<=4; i++) {
      paint.add(oval,i%2 ? raspberry : cream,x+i*.3,.67,z+.46,0,0,0,.18,.14,.11);
    }
    for (let i=-1; i<=1; i++) {
      const dx=x+i*.87, h=i===0 ? 2.18 : 1.34, r=i===0 ? .88 : .55;
      paint.add(box,jade,dx,h/2,z,0,0,0,.1,h,.1);
      paint.add(oval,jade,dx+.22*side,.98,z,0,0,side*.54,.38,.15,.13);
      bloom(paint,dx,h,z,r,i===0 ? lemon : 0xff7955);
      for (let k=0; k<15; k++) {
        const a=k*2.4, d=.082*Math.sqrt(k)*r;
        trim.add(oval,honey,dx+d*Math.cos(a),h+d*Math.sin(a),z+.28*r,0,0,0,.04*r);
      }
    }
  }
  mount(beds,paint,'wood');
  const seeds = mount(beds,trim,'gold');
  const toys = [];
  function register(add) {
    function toy(name,x,z,finish,build,react) {
      const batch = makeMerger(T);
      build(batch);
      const item = add(group=>{
        group.rotation.y=0;
        mount(group,batch,finish);
        return {hitR:.82,glowY:.84};
      },pad.x+x,pad.z+z,0,lemon);
      item.kind='toy-'+name;
      item.group.userData.closeOnly=true;
      item.dur=1;
      const restX=item.group.position.x;
      item.react=({group},p)=>react(group,p,Math.sin(Math.PI*p),restX);
      toys.push(item.group);
    }
    toy('sunwheel',-3.6,.63,'porcelain',b=>{
      bloom(b,0,.79,0,.77,lemon);
      for(const s of [-1,1]) b.add(oval,cream,s*.11,.8,.24,0,0,0,.04,.07,.04);
    },(g,p,w,restX)=>{
      g.rotation.z=2*Math.PI*p;
      // Keep the hub centred as the wheel turns.
      const r=.79*g.scale.x;
      g.position.x=restX+r*Math.sin(g.rotation.z);
      g.position.y=r*(1-Math.cos(g.rotation.z))+.28*w;
    });
    toy('bee',3.5,.64,'candy',b=>{
      b.add(oval,honey,0,.6,0,0,0,0,.57,.49,.48);
      b.add(oval,cocoa,0,.56,0,0,0,0,.59,.12,.5);
      for(const s of [-1,1]) {
        b.add(oval,cream,s*.39,1,-.1,0,0,-s*.67,.21,.44,.11);
        b.add(oval,cocoa,s*.17,.79,.43,0,0,0,.05,.08,.04);
        b.add(oval,raspberry,s*.31,.69,.4,0,0,0,.07,.04,.04);
      }
    },(g,p,w)=>{
      g.position.y=1.1*w;
      g.rotation.z=.4*w*Math.sin(4*Math.PI*p);
    });
    toy('watering-can',-5.65,.16,'porcelain',b=>{
      b.add(new T.CylinderGeometry(.43,.51,.83,14),0x28bcb2,0,.5);
      b.add(new T.TorusGeometry(.32,.08,6,14),honey,-.48,.58);
      b.add(box,0x28bcb2,.56,.55,0,0,0,-.72,.22,.88,.22);
      b.add(oval,honey,.87,.9,0,0,0,-.72,.27,.1,.23);
      bloom(b,0,.51,.48,.3,lemon);
    },(g,p,w)=>{
      g.position.y=.34*w;
      g.rotation.z=-.84*w;
    });
  }
  function update(near,low,cheer) {
    beds.visible=near;
    seeds.visible=!low;
    for (const toy of toys) toy.visible=near;
    beds.scale.y=1+.12*cheer;
  }
  return {register,update};
}
