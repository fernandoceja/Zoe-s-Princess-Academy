// Frostfall's musical chalet. Local coordinates are relative to Elsa's pad.
// No lights, extra render passes or colliders. The snowy trim is painted in.
import { makeMerger } from './cove.js?v=20261028r3';

export function frostwork(T, kit, scene, pad) {
  const house = new T.Group();
  house.position.set(pad.x+.5, 0, pad.z-4.8);
  house.userData.closeOnly = true;
  scene.add(house);
  const ball = new T.SphereGeometry(1,10,7);
  const block = new T.BoxGeometry();
  const cone = new T.ConeGeometry(1,1,10);
  const snow = 0xfff8ea, berry = 0xc52950, spruce = 0x158178, pine = 0x124c60;
  const amber = 0xffb633, cocoa = 0x692f3d, ink = 0x201e46;
  const mount = (parent,batch,kind) => {
    const mesh = new T.Mesh(kit.bake(batch.build()),kit.finish(kind,{vertexColors:true}));
    parent.add(mesh);
    return mesh;
  };
  const paint = makeMerger(T), gild = makeMerger(T);
  // Carved timber, a pitched roof with scalloped icing, and two lit windows.
  paint.add(block,spruce,0,.98,0,0,0,0,3.35,1.96,1.28);
  for(let j=0;j<7;j++) {
    paint.add(block,spruce,0,2+j*.16,0,0,0,0,3.35-j*.46,.17,1.27);
  }
  paint.add(block,berry,0,.75,.68,0,0,0,.84,1.5,.14);
  paint.add(ball,berry,0,1.47,.68,0,0,0,.42,.34,.08);
  paint.add(ball,amber,.24,.81,.8,0,0,0,.08);
  paint.add(block,cocoa,1.12,2.75,-.1,0,0,0,.47,1.3,.5);
  paint.add(ball,snow,1.12,3.41,-.1,0,0,0,.37,.15,.4);
  for(const s of [-1,1]) {
    paint.add(block,berry,s,2.48,0,0,0,-s*.59,2.5,.27,1.88);
    paint.add(block,snow,s,2.66,0,0,0,-s*.59,2.54,.22,1.93);
    for(let k=0;k<9;k++) {
      const x=k*.235+.089;
      paint.add(ball,snow,s*x,3.31-.68*x,.94,0,0,0,.18,.18,.14);
    }
    paint.add(block,cocoa,s*1.04,1,.7,0,0,0,.95,1.12,.14);
    for(const dx of [-.2,.2]) for(const y of [.8,1.24]) {
      paint.add(block,0xffdb67,s*1.04+dx,y,.79,0,0,0,.33,.38,.06);
    }
    paint.add(ball,snow,s*1.04,.46,.81,0,0,0,.61,.12,.2);
    for(let k=0;k<6;k++) {
      paint.add(block,k%2?berry:snow,s*1.62,.18+.31*k,.68,0,0,0,.17,.31,.22);
    }
    // Nesting firs with gold baubles. One optional batch for all fine details.
    for(let j=0;j<2;j++) {
      const x=s*(2.51+j*1.13), z=j*.55;
      const scale=j ? .69 : 1;
      for(let k=0;k<3;k++) {
        const h=(1+k*.68)*scale, r=(1-.16*k)*scale;
        paint.add(cone,k%2?spruce:pine,x,h,z,0,0,0,r,1.85*scale,r);
        paint.add(cone,snow,x,h+.29*scale,z,0,0,0,r*.77,1.45*scale,r*.77);
        for(const dir of [-1,1]) gild.add(ball,amber,x+dir*r*.42,h-.37*scale,z+r*.6,0,0,0,.097*scale);
      }
      paint.add(ball,amber,x,3.31*scale,z,0,0,0,.15*scale);
    }
  }
  for(let i=0;i<3;i++) {
    paint.add(block,snow,0,2.23,.76,0,0,i*Math.PI/3,.83,.09,.1);
  }
  mount(house,paint,'wood');
  const ornaments=mount(house,gild,'gold');
  const toys=[];
  function register(add) {
    // Animate the painted child, keeping the existing hit sphere stationary.
    function toy(kind,x,z,finish,build,animate) {
      const batch=makeMerger(T);
      build(batch);
      let body;
      const item=add(group=>{
        group.rotation.y=0;
        body=mount(group,batch,finish);
        return {hitR:.83,glowY:.9};
      },pad.x+x,pad.z+z,0,0xffdc82);
      item.kind='toy-'+kind;
      item.group.userData.closeOnly=true;
      item.dur=1.1;
      item.react=(_,p)=>animate(body,p,Math.sin(Math.PI*p));
      item.react(item,0);
      toys.push(item.group);
    }
    toy('penguin',-2.65,-2.48,'porcelain',b=>{
      b.add(ball,ink,0,.63,0,0,0,0,.5,.6,.43);
      b.add(ball,snow,0,.57,.21,0,0,0,.4,.48,.28);
      b.add(ball,ink,0,1.16,0,0,0,0,.47,.45,.43);
      b.add(ball,berry,0,.9,0,0,0,0,.55,.12,.53);
      for(const s of [-1,1]) {
        b.add(ball,ink,s*.46,.7,0,0,0,s*.52,.15,.39,.2);
        b.add(ball,amber,s*.23,.1,.16,0,0,0,.23,.12,.28);
        b.add(ball,snow,s*.14,1.2,.31,0,0,0,.21,.21,.14);
        b.add(ball,ink,s*.14,1.23,.44,0,0,0,.055,.08,.04);
        b.add(ball,berry,s*.44,1.28,0,0,0,0,.13,.22,.21);
      }
      b.add(cone,amber,0,1.11,.49,Math.PI/2,0,0,.13,.28,.12);
    },(m,p,w)=>{
      m.position.y=.62*w;
      m.rotation.z=.38*w*Math.sin(4*Math.PI*p);
    });
    toy('cocoa',3.6,2.12,'candy',b=>{
      b.add(new T.CylinderGeometry(.55,.46,.86,16),berry,0,.48);
      b.add(new T.TorusGeometry(.3,.085,7,16),berry,.51,.5);
      b.add(ball,cocoa,0,.92,0,0,0,0,.53,.048,.53);
      for(const s of [-1,1]) {
        b.add(block,snow,s*.19,1,0,0,.4,s*.26,.27,.24,.27);
        b.add(ball,snow,s*.1,.58,.5,0,0,0,.13,.13,.055);
      }
      b.add(cone,snow,0,.42,.5,Math.PI,0,0,.22,.29,.055);
    },(m,p,w)=>{
      m.rotation.z=-.54*w;
      m.position.y=.32*w;
      m.scale.y=1+.15*w*Math.sin(6*Math.PI*p);
    });
    toy('flake',3.8,-2.93,'gold',b=>{
      for(let i=0;i<6;i++) {
        const a=i*Math.PI/3;
        b.add(block,amber,.34*Math.cos(a),.34*Math.sin(a),0,0,0,a,.7,.13,.13);
        b.add(ball,snow,.71*Math.cos(a),.71*Math.sin(a),0,0,0,0,.125);
      }
      b.add(new T.OctahedronGeometry(.34),0x54e5ff);
    },(m,p,w)=>{
      m.rotation.z=2*Math.PI*p;
      m.position.y=.9+.42*w;
    });
  }
  function update(player,low,hop,calm) {
    const near=Math.hypot(player.x-pad.x,player.z-pad.z)<15;
    // The playset folds away if Zoe walks behind it. Keep the path walkable.
    house.visible=near && !(player.z<house.position.z+.85 && Math.abs(player.x-house.position.x)<4.5);
    ornaments.visible=!low;
    house.scale.y=calm || hop<0 || hop>=1 ? 1 : 1+.11*Math.sin(hop*Math.PI*2)**2;
    for(const toy of toys) toy.visible=near;
  }
  return {register,update};
}
