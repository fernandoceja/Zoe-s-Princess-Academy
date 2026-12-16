import * as THREE from 'three';

// One illustrated atlas and one mesh for all ten floor medallions. They sit below
// the characters, outside the interaction list. The symbols match the lands.
const motifs = {
  belle: '✿', elsa: '❄', rapunzel: '☀', cinderella: '♕', ariel: '≈',
  moana: '✵', jasmine: '☾', anna: '♥', tiana: '♬', aurora: '❀',
};

// Paint a compass into the existing plaza surface, leaving its raised star clear.
function gildPlaza(scene) {
  const plaza = scene.children.find(o => o.geometry?.type === 'CircleGeometry' &&
    o.geometry.parameters.radius === 8.5 && o.position.y === 0.02);
  if (!plaza) return;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d');
  c.translate(256, 256);
  const wash = c.createRadialGradient(0, 0, 70, 0, 0, 256);
  wash.addColorStop(0, '#fff5d6');
  wash.addColorStop(0.7, '#ebbdde');
  wash.addColorStop(1, '#9370c3');
  c.fillStyle = wash;
  c.fillRect(-256, -256, 512, 512);
  // Cut a ring of enamel tiles and paint opposing lips for a recessed grout.
  for (let j=0; j<32; j++) {
    c.rotate(Math.PI/16);
    c.fillStyle = j%2 ? '#fff3e633' : '#83467226';
    c.beginPath();
    c.arc(0,0,210,-Math.PI/32,Math.PI/32);
    c.arc(0,0,116,Math.PI/32,-Math.PI/32,true);
    c.closePath(); c.fill();
    c.strokeStyle='#692b6266'; c.lineWidth=1.5; c.stroke();
    c.strokeStyle='#ffffdbbd'; c.lineWidth=1;
    c.beginPath(); c.moveTo(116,-10); c.lineTo(208,-19); c.stroke();
  }
  for (const r of [101, 177, 248]) {
    c.beginPath(); c.arc(0,0,r,0,Math.PI*2);
    c.strokeStyle='#95508788'; c.lineWidth=2; c.stroke();
  }
  for (const r of [109, 116, 210, 217, 244]) {
    c.lineWidth = r === 217 ? 6 : 3;
    c.strokeStyle = r === 217 ? '#d29a58' : '#fff9df';
    c.beginPath(); c.arc(0, 0, r, 0, 2 * Math.PI); c.stroke();
  }
  for (let i = 0; i < 32; i++) {
    c.fillStyle = i % 2 ? '#fffbe5' : '#fff7dca0';
    c.beginPath(); c.moveTo(-11, 117); c.lineTo(0, i % 2 ? 150 : 207);
    c.lineTo(11, 117); c.fill();
    c.fillStyle = i % 4 ? '#fff4bc' : '#8862b0';
    c.beginPath(); c.moveTo(0, 219); c.lineTo(7, 232);
    c.lineTo(0, 244); c.lineTo(-7, 232); c.fill();
    c.rotate(Math.PI / 16);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  plaza.material.userData.finish = 'ceramic';
  plaza.material.map = texture;
  plaza.material.needsUpdate = true;
}

export function makeLanterns(scene, palette, texture) {
  gildPlaza(scene);
  const stars = scene.children.filter(o => o.geometry?.type === 'ShapeGeometry' && palette[o.userData.npcId]);
  if (!stars.length) return null;
  const canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 256;
  const c = canvas.getContext('2d');
  const xyz = [], uv = [], indices = [];
  stars.forEach(({ position: { x, z }, userData: { npcId } }, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const ink = '#' + palette[npcId].core.toString(16).padStart(6, '0');
    c.save();
    c.translate(64 + col * 128, 64 + row * 128);
    const halo = c.createRadialGradient(0, 0, 12, 0, 0, 62);
    halo.addColorStop(0, '#fffbd6bd');
    halo.addColorStop(0.58, ink + 'bb');
    halo.addColorStop(1, ink + '00');
    c.fillStyle = halo;
    c.fillRect(-64, -64, 128, 128);
    c.strokeStyle = '#fffad9'; c.lineWidth = 2;
    for (const r of [34, 45]) {
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
    }
    c.font = 'bold 23px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let j = 0; j < 8; j++) {
      c.fillStyle = j % 2 ? '#fffce3' : '#553968';
      c.beginPath(); c.arc(0, 44, j % 2 ? 4 : 13, 0, 2 * Math.PI); c.fill();
      if (!(j % 2)) { c.fillStyle = '#fff6c7'; c.fillText(motifs[npcId], 0, 44); }
      c.rotate(Math.PI / 4);
    }
    c.restore();
    for (const [u, v] of [[0,0],[0,1],[1,1],[1,0]]) {
      xyz.push(x + (u - 0.5) * 4.8, 0.065, z + (v - 0.5) * 4.8);
      uv.push((col + u) / 5, 1 - (row + v) / 2);
    }
    const n = i * 4;
    indices.push(n, n+1, n+2, n, n+2, n+3);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const pads = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false,
  }));
  pads.renderOrder = 1;
  scene.add(pads);

  // Shared tiny pool. Only update fireflies within sight of Zoe.
  const dust = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(stars.length * 6 * 3), 3);
  dust.setAttribute('position', pos);
  const lights = new THREE.Points(dust, new THREE.PointsMaterial({
    map: texture, color: 0xffed9e, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, size: 0.64, toneMapped: false,
  }));
  lights.frustumCulled = false;
  scene.add(lights);
  return (p, t, still) => {
    let n = 0;
    if (!still) for (const star of stars) {
      const { x, z } = star.position;
      if ((p.x-x)**2 + (p.z-z)**2 > 26**2) continue;
      for (let j = 0; j < 6; j++) {
        const a = j * 2.4 + t * 0.36;
        const r = 1.35 + 0.45 * Math.sin(j + t);
        pos.setXYZ(n++, x + r * Math.cos(a), 1.6 + 1.25 * Math.sin(j * 4 + t * 0.82), z + r * Math.sin(a));
      }
    }
    lights.visible = n > 0;
    dust.setDrawRange(0, n);
    if (n) pos.needsUpdate = true;
  };
}
