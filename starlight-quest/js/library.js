// Whispering Library. All offsets measured from the existing book-tree clearing.
import { makeMerger } from './cove.js?v=20261028r3';

export function library(T, kit, canvas, scene, center) {
  const {finish,bake} = kit;
  const details = new T.Group();
  details.position.copy(center);
  details.userData.closeOnly=true;
  scene.add(details);
  const ball = new T.SphereGeometry(1,12,9), block = new T.BoxGeometry(1,1,1);
  const post = new T.CylinderGeometry(.8,1,1,12), bead = new T.SphereGeometry(1,7,5);
  const bronze = 0xe6a231, ivory = 0xffeabb, rose = 0xdf3856, leaf = 0x268673;
  const paint = makeMerger(T), gild = makeMerger(T), fine = makeMerger(T);
  const covers = [0x318f89,0xbb394f,0x595094,0xe39832,0x27769d,0xeb7153];
  const mesh = (parent, batch, kind) => {
    const m = new T.Mesh(bake(batch.build()),finish(kind,{vertexColors:true}));
    parent.add(m);
    return m;
  };
  // Carved bookcases fitted around tree trunks. No new collision shapes.
  for (const side of [-1,1]) {
    const x = side*3.21, z = side < 0 ? 5.84 : 7.5;
    const board = (dx,y,dz,w,h,d,color) => paint.add(block,color,x+dx,y,z+dz,0,0,0,w,h,d);
    board(0,1.19,0,1.95,2.35,.48,0x562739);
    for (const sign of [-1,1]) {
      board(sign*.96,1.17,.2,.18,2.34,.78,0x8e3b2b);
      gild.add(ball,bronze,x+sign*.96,2.59,z+.22,0,0,0,.135);
    }
    for(let row=0;row<3;row++) {
      const y=.14+row*.75;
      board(0,y,.23,2.12,.12,.88,0xbf6130);
      gild.add(block,bronze,x,y,z+.685,0,0,0,2.12,.04,.04);
      for(let j=0;j<7;j++) {
        const h=.39+.07*((5*j+row)%4), dx=(j-3)*.24;
        board(dx,y+.06+h/2,.43,.21,h,.38,covers[(j+row*2)%covers.length]);
        for(const dy of [.14,h-.03]) fine.add(block,ivory,x+dx,y+dy,z+.63,0,0,0,.18,.03,.02);
      }
    }
    board(0,2.37,.22,2.28,.18,.94,0x9e4930);
    // Scalloped canopy, gold rosette and a pair of open pages.
    for(let j=-4;j<=4;j++) paint.add(ball,j%2?rose:ivory,x+j*.24,2.45,z+.38,0,0,0,.16,.16,.48);
    for(const sign of [-1,1]) {
      const a = sign*.36;
      gild.add(block,bronze,x+sign*.37,2.8,z+.27,0,0,a,.83,.12,.83);
      paint.add(ball,ivory,x+sign*.34,2.9,z+.27,0,0,a,.4,.135,.4);
    }
    gild.add(ball,bronze,x,2.43,z+.88,0,0,0,.2,.2,.08);
    // A miniature flower bed with leaves, waxy petals and pearl centres.
    for(let j=0;j<17;j++) {
      const a=j*2.4, dx=x+1.13*Math.cos(a), dz=z+1.3+.39*Math.sin(a);
      paint.add(ball,leaf,dx,.18,dz,0,a,0,.34,.28,.38);
      for(let k=0;k<5;k++) {
        const t=k*1.257;
        fine.add(bead,j%2?0xff8899:ivory,dx+.12*Math.cos(t),.48+.085*Math.sin(t),dz+.08*Math.sin(t),0,0,0,.1);
      }
      fine.add(bead,bronze,dx,.5,dz,0,0,0,.09);
    }
  }
  mesh(details,paint,'wood');
  mesh(details,gild,'gold');
  const inlay = mesh(details,fine,'porcelain');
  // Woven medallion, with sunbursts and pearl stitching around the edge.
  const rug = canvas((ctx,s) => {
    ctx.translate(s/2,s/2);
    for(const [r,color] of [[255,'#6b2747'],[250,'#ffa743'],[243,'#af2049'],[211,'#ffc66a'],[207,'#931d47'],[199,'#ce4660']]) {
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
    }
    for(let i=0;i<48;i++) {
      ctx.rotate(Math.PI/24);
      ctx.fillStyle=i%2?'#fff1bd':'#f79e54';
      ctx.beginPath();ctx.moveTo(-7,227);ctx.lineTo(0,215);ctx.lineTo(7,227);ctx.lineTo(0,239);ctx.fill();
      if(i%3===0) {
        ctx.fillStyle='#eb785d';
        ctx.beginPath();ctx.ellipse(0,130,18,65,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#ffe8a6';ctx.beginPath();ctx.arc(0,183,6,0,Math.PI*2);ctx.fill();
      }
    }
  },512);
  const carpet = new T.Mesh(new T.CircleGeometry(2.7,72),finish('fabric',{map:rug}));
  carpet.rotation.x=-Math.PI/2;
  carpet.position.set(0,.033,8.25);
  details.add(carpet);

  // Small surprises use the existing release-only raycast and its cooldown.
  function surprises(add) {
    const toys = [];
    function toy(kind,x,z,build) {
      const batch=makeMerger(T);
      build(batch);
      const item=add(group=>{
        group.rotation.y=0;
        mesh(group,batch,kind==='bell'?'gold':kind==='flower'?'porcelain':'candy');
        return {hitR:.78,glowY:1};
      },x,center.z+z,0,0xffe692);
      item.kind='toy-' + kind;
      item.group.userData.closeOnly=true;
      item.dur=.95;
      item.react=(it,p)=>{
        const wave=Math.sin(p*Math.PI);
        if(kind==='flower') it.group.rotation.y=Math.PI*2*p;
        if(kind==='bell') it.group.rotation.z=Math.sin(p*Math.PI*5)*wave*.48;
        if(kind==='mushroom') {
          it.group.scale.y=1.25*(1-.34*Math.sin(p*4*Math.PI)*wave);
          it.group.position.y=wave**3*.48;
        }
      };
      toys.push(item.group);
    }
    toy('mushroom',-3.38,10.2,b=>{
      b.add(ball,ivory,0,.35,0,0,0,0,.32,.39,.32);
      b.add(ball,rose,0,.74,0,0,0,0,.63,.38,.63);
      b.add(ball,ivory,0,1.11,0,0,0,0,.17,.04,.17);
      for(let i=0;i<7;i++) b.add(bead,ivory,.44*Math.sin(i*.898),1,.44*Math.cos(i*.898),0,0,0,.105);
      for(const s of [-1,1]) b.add(bead,0x421d37,.12*s,.35,.29,0,0,0,.04,.06,.04);
    });
    toy('flower',3.45,10.35,b=>{
      b.add(post,leaf,0,.48,0,0,0,0,.09,.97,.09);
      for(const s of [-1,1]) b.add(ball,leaf,.23*s,.33,0,0,0,s*.55,.33,.13,.14);
      for(let i=0;i<9;i++) {
        const a=i*.698;
        b.add(ball,i%2?0xff974b:0xffcd3b,.42*Math.cos(a),1.1+.35*Math.sin(a),.25*Math.sin(a),.6,0,a,.29,.15,.12);
      }
      b.add(ball,0x963342,0,1.15,.08,.6,0,0,.29,.29,.2);
    });
    toy('bell',-4.95,8.8,b=>{
      b.add(new T.LatheGeometry([[0,.3],[.55,.3],[.56,.4],[.44,.49],[.34,1],[.17,1.1],[0,1.1]].map(v=>new T.Vector2(...v)),24),bronze);
      b.add(ball,bronze,0,.27,0,0,0,0,.16);
      b.add(new T.TorusGeometry(.15,.055,8,20),bronze,0,1.19);
      b.add(new T.TorusGeometry(.41,.046,8,20),ivory,0,.63,0,Math.PI/2);
    });
    return toys;
  }
  return {details,inlay,surprises};
}
