import * as THREE from 'three';

// Finish the existing Three lighting in linear space. Each program gets only
// the features its material needs. World-space fill stays fixed on camera moves.
export function finishPaint(material, shader) {
  const kind = material.userData.finish;
  const skin = kind === 'skin', satin = kind === 'satin';
  const gloss = skin ? 0.05 : satin ? 0.12 : kind === 'lacquer' ? 0.38 : 0.21;
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    {
      vec3 n = inverseTransformDirection(normal, viewMatrix);
      vec3 v = inverseTransformDirection(normalize(vViewPosition), viewMatrix);
      vec3 r = reflect(-v,n);
      vec3 bounce = mix(vec3(1.,.54,.35), vec3(.53,.78,1.), .5+.5*n.y);
      float wrap = smoothstep(-.68,.62,dot(n,normalize(vec3(-16.,21.,9.))));
      outgoingLight += diffuseColor.rgb * (bounce * .16 + ${skin ? 'vec3(1.,.56,.38)*.34' : 'vec3(.09)'} * wrap);
      // Two broad studio cards and a high strip reflected in the varnish.
      float strip = smoothstep(.82,.99, r.y) * (.68+.32*r.x);
      float card = smoothstep(.87,.99,dot(r,vec3(.74,.48,.47)));
      float sheen = pow(max(0.,1.-abs(dot(n,v))),2.);
      outgoingLight += ${gloss} * (strip * vec3(1.,.88,.72) + card * vec3(.8,.9,1.)
        + sheen * ${satin ? 'diffuseColor.rgb * 2.4' : 'vec3(.42,.55,.75)'});
    }
    #include <opaque_fragment>`);
}

export function finishProp(m, time) {
  if (m.userData.finished || !m.userData.finish) return;
  m.userData.finished = true;
  if (m.userData.finish === 'lawn') {
    // Broad moving shade on the lawn, including the instanced tint patches.
    m.onBeforeCompile = sh => {
      sh.uniforms.cloudTime = time;
      sh.vertexShader = 'varying vec2 meadowXZ;\n' + sh.vertexShader.replace('#include <project_vertex>', `
        vec4 lawnPoint = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          lawnPoint = instanceMatrix*lawnPoint;
        #endif
        meadowXZ = (modelMatrix*lawnPoint).xz;
        #include <project_vertex>`);
      sh.fragmentShader = 'uniform float cloudTime; varying vec2 meadowXZ;\n' +
        sh.fragmentShader.replace('#include <opaque_fragment>', `
          vec2 field = meadowXZ * .37 + cloudTime * vec2(.032,-.017);
          float patchLight = sin(field.x + sin(field.y)) + .7*sin(1.34*field.y-field.x);
          outgoingLight *= mix(vec3(.56,.74,.87),vec3(1.06,1.06,.97),smoothstep(-1.45,1.,patchLight));
          #include <opaque_fragment>`);
    };
    m.needsUpdate = true;
    return;
  }
  const wind = m.userData.finish === 'leaf' || m.userData.finish === 'ribbon';
  m.flatShading = false;
  m.roughness = wind ? 0.55 : 0.35;
  m.onBeforeCompile = sh => {
    finishPaint(m, sh);
    if (!wind) return;
    sh.uniforms.toyTime = time;
    sh.vertexShader = 'uniform float toyTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        float phase = dot(instanceMatrix[3].xz,vec2(.72,.29));
        float wave = sin(phase + toyTime*1.55) - sin(phase);
        ${m.userData.finish === 'ribbon'
          ? 'transformed.z += .16*uv.x*sin(6.*uv.x + phase + toyTime*2.2);'
          : 'transformed.x += .048 * wave * max(0.,position.y + .32);'}
      #endif`);
  };
  m.customProgramCacheKey = () => 'toy-' + m.userData.finish;
  m.needsUpdate = true;
}

export function skyPaint(m, time) {
  m.onBeforeCompile = sh => {
    sh.uniforms.skyTime = time;
    sh.vertexShader = 'varying vec3 dome;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ndome = position;');
    sh.fragmentShader = 'varying vec3 dome; uniform float skyTime;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 ray = normalize(dome);
      vec2 p = ray.xz / max(.22,ray.y+.2);
      p.x += skyTime*.012;
      float clouds = sin(3.*p.x + sin(5.*p.y)) + sin(6.*p.y + cos(4.*p.x)) + .4*cos(12.*p.x-7.*p.y);
      float sun = max(0.,dot(ray, normalize(vec3(-16.,21.,9.))));
      outgoingLight = mix(outgoingLight,vec3(1.,.95,.88),smoothstep(.45,1.9,clouds)*.7);
      outgoingLight += vec3(1.,.69,.36)*(pow(sun,9.)*.62+smoothstep(.993,.999,sun)*2.);
      #include <opaque_fragment>`);
  };
  m.needsUpdate = true;
}

export function starDust(m, time) {
  m.onBeforeCompile = sh => {
    sh.uniforms.dustTime = time;
    sh.vertexShader = 'varying float shine; uniform float dustTime;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        shine = .8+.2*sin(position.y*3.+position.x+dustTime*2.);
      `);
    sh.fragmentShader = 'varying float shine;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 p = abs(gl_PointCoord-.5);
      float crossLight = 1.-smoothstep(.0,.045,min(p.x,p.y));
      outgoingLight *= shine * (.65 + 1.75 * crossLight);
      #include <opaque_fragment>`);
  };
  m.needsUpdate = true;
}

// One small planar reflection for the meadow pool. Render a narrow cone from
// the reflected eye through the pond. Only the sky, dolls and flowers opt in.
export const MIRROR = 7;
export function pondMirror() {
  const eye = new THREE.PerspectiveCamera(30,1,.1,320);
  eye.layers.set(MIRROR);
  const project = new THREE.Matrix4();
  const target = new THREE.WebGLRenderTarget(128,128);
  const weight = { value: 0 };
  const clip = new THREE.Vector3();
  let pond;
  return {
    bind(mesh, sh) {
      pond = mesh;
      sh.uniforms.pool = { value: target.texture };
      sh.uniforms.mirrorVP = { value: project };
      sh.uniforms.reflectionWeight = weight;
      sh.fragmentShader = 'uniform sampler2D pool; uniform mat4 mirrorVP; uniform float reflectionWeight;\n' +
        sh.fragmentShader.replace('#include <opaque_fragment>', `
          if (reflectionWeight > .0) {
            vec4 projected = mirrorVP * vec4(zsqXZ.x, .035, zsqXZ.y, 1.);
            vec2 uv = .5 + .5 * projected.xy / projected.w;
            uv.x += .009 * sin(13.*zsqXZ.y + 1.7*zsqTime);
            vec3 reflection = texture2D(pool,uv).rgb;
            outgoingLight = mix(outgoingLight * vec3(.3,.93,1.19),reflection,reflectionWeight);
            float caustic = sin(12.*zsqXZ.y + 2.*sin(zsqXZ.x*5.+zsqTime) + zsqTime);
            outgoingLight += .14 * smoothstep(.72,1.,caustic) * smoothstep(.4,1.,sin(zsqXZ.x*4.+zsqTime)) * zsqWater;
          }
          #include <opaque_fragment>`);
    },
    update(renderer,render,scene,camera,sky,active) {
      weight.value = 0;
      if (!active || !pond || !sky) return;
      camera.updateMatrixWorld();
      clip.copy(pond.position).project(camera);
      const d = camera.position.distanceTo(pond.position);
      if (d>32 || Math.abs(clip.x)>1.65 || Math.abs(clip.y)>1.65 || clip.z>1) return;
      eye.position.copy(camera.position);
      eye.position.y = 2*pond.position.y-eye.position.y;
      eye.fov = 2*Math.asin(Math.min(1,3/d))*180/Math.PI;
      eye.updateProjectionMatrix();
      eye.lookAt(pond.position);
      eye.updateMatrixWorld();
      project.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
      const auto = renderer.shadowMap.autoUpdate;
      const oldY = sky.position.y;
      try {
        sky.position.y = eye.position.y;
        renderer.shadowMap.autoUpdate = false;
        renderer.setRenderTarget(target);
        render(scene,eye);
        weight.value = .39 * Math.min(1,(32-d)/6);
      } finally {
        sky.position.y = oldY;
        renderer.setRenderTarget(null);
        renderer.shadowMap.autoUpdate = auto;
      }
    },
    dispose() { target.dispose(); }
  };
}

// One resolve for High. FXAA edge search and depth blur share the central
// sample. Keep text, UI and the existing selective magic glow outside it.
export function toyLens(renderer) {
  const size = new THREE.Vector2();
  const frame = new THREE.WebGLRenderTarget(1,1,{
    type: renderer.extensions.has('EXT_color_buffer_float') ? THREE.HalfFloatType : THREE.UnsignedByteType,
    depthTexture: new THREE.DepthTexture(1,1)
  });
  const uniforms = {
    image: {value:frame.texture}, depthMap:{value:frame.depthTexture},
    texel:{value:new THREE.Vector2()}, planes:{value:new THREE.Vector2()}, focus:{value:14}
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, depthWrite:false, depthTest:false,
    vertexShader: 'varying vec2 uv0; void main(){uv0=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      uniform sampler2D image, depthMap;
      uniform vec2 texel, planes;
      uniform float focus;
      varying vec2 uv0;
      float lumin(vec2 d) {
        return dot(texture2D(image,uv0+d*texel).rgb,vec3(.299,.587,.114));
      }
      void main() {
        float z = texture2D(depthMap,uv0).r;
        float distanceZ = planes.x * planes.y / mix(planes.y,planes.x,z);
        vec3 c = texture2D(image,uv0).rgb;
        float nw=lumin(vec2(-1,1)), ne=lumin(vec2(1,1));
        float sw=lumin(vec2(-1,-1)), se=lumin(vec2(1,-1));
        float dark=min(min(nw,ne),min(sw,se)), light=max(max(nw,ne),max(sw,se));
        if (light-dark > max(.045,light*.13)) {
          vec2 dir=vec2(sw+se-nw-ne,nw+sw-ne-se);
          dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+.03*(nw+ne+sw+se)+.01),-4.,4.)*texel;
          vec3 edge=.5*(texture2D(image,uv0-dir/6.).rgb+texture2D(image,uv0+dir/6.).rgb);
          vec3 wide=.5*edge+.25*(texture2D(image,uv0-dir*.5).rgb+texture2D(image,uv0+dir*.5).rgb);
          float lum=dot(wide,vec3(.299,.587,.114));
          c=mix(c,(lum<dark || lum>light)?edge:wide,.86);
        }
        float blur=smoothstep(5.,16.,abs(distanceZ-focus));
        if (blur>.01) {
          vec2 dx=texel*vec2(1.,.55)*(1.+blur);
          vec2 dy=texel*vec2(-.55,1.)*(1.+blur);
          c=mix(c,.25*(texture2D(image,uv0+dx).rgb + texture2D(image,uv0-dx).rgb
                     + texture2D(image,uv0+dy).rgb + texture2D(image,uv0-dy).rgb),.72*blur);
        }
        vec2 screen=uv0-.5;
        c *= vec3(1.06,1.,.98)*(1.-.43*dot(screen,screen));
        c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.18);
        gl_FragColor=vec4(max(c*1.08-.028,vec3(.0)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);
  quad.frustumCulled=false;
  scene.add(quad);
  return {
    begin(camera,player) {
      renderer.getDrawingBufferSize(size);
      if (frame.width!==size.x || frame.height!==size.y) frame.setSize(size.x,size.y);
      uniforms.texel.value.set(1/size.x,1/size.y);
      uniforms.planes.value.set(camera.near,camera.far);
      uniforms.focus.value = player ? camera.position.distanceTo(player.position) : 14;
      renderer.setRenderTarget(frame);
    },
    finish(render) {
      renderer.setRenderTarget(null);
      render(scene,cam);
    },
    dispose() { frame.dispose(); mat.dispose(); quad.geometry.dispose(); }
  };
}
