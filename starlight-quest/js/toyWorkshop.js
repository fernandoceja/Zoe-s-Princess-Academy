// Local finishes for hand-painted lands. One tiny sky/studio strip for polished brass.
// Sampling the reflected direction avoids cube captures, prefiltering or a screen pass.
export function workshop(T, canvas) {
  const studio = canvas((ctx,s) => {
    const g = ctx.createLinearGradient(0,0,0,s);
    for (const [at,c] of [[0,'#83caff'],[.29,'#fff9da'],[.45,'#fff'],[.51,'#703044'],[.71,'#ffae42'],[1,'#442654']])
      g.addColorStop(at,c);
    ctx.fillStyle = g; ctx.fillRect(0,0,s,s);
  },32);
  const finishes = {
    wood: [.46, '.08 * diffuseColor.rgb'],
    velvet: [.92, 'rim * vec3(.14,.19,.09)'],
    porcelain: [.23, 'vec3(.12)*rim + diffuseColor.rgb*.1'],
    fabric: [.78, 'diffuseColor.rgb * (.07 + .42*rim)'],
    candy: [.2, 'vec3(.46,.25,.38)*rim + .19*diffuseColor.rgb'],
    gold: [.28, 'texture2D(workshopLight,vec2(.5, .5+.5*reflection.y)).rgb * vec3(.88,.53,.15)'],
  };
  function finish(kind, options = {}) {
    const [roughness, coat] = finishes[kind];
    const m = new T.MeshStandardMaterial({roughness, ...options});
    m.userData.workshop = true;
    m.customProgramCacheKey = () => 'workshop-' + kind;
    m.onBeforeCompile = shader => {
      shader.uniforms.workshopLight = {value: studio};
      shader.fragmentShader = 'uniform sampler2D workshopLight;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
        {
          vec3 v = normalize(vViewPosition);
          float edge = 1. - clamp(dot(normal,v),0.,1.);
          float rim = edge*edge;
          vec3 reflection = inverseTransformDirection(reflect(-v, normal), viewMatrix);
          outgoingLight += ${coat};
        }
        #include <opaque_fragment>`);
    };
    if (kind === 'gold') m.addEventListener('dispose', () => studio.dispose());
    return m;
  }
  // Bake the cool, sheltered undersides and warm top-left key into vertices.
  // Geometry must belong to this land, never a shared character mesh.
  function bake(g) {
    const {position:p, normal:n} = g.attributes;
    const colors = g.attributes.color || new T.BufferAttribute(new Float32Array(p.count*3).fill(1),3);
    for (let i=0;i<p.count;i++) {
      const key = .78 + .26*n.getY(i) - .13*n.getX(i) + .12*n.getZ(i);
      const ao = Math.min(1,.68+.48*Math.max(0,p.getY(i)));
      colors.setXYZ(i,colors.getX(i)*ao*key, colors.getY(i)*ao*(.08+.88*key),colors.getZ(i)*ao*(.32+.59*key));
    }
    g.setAttribute('color', colors);
    return g;
  }
  return {finish,bake};
}
