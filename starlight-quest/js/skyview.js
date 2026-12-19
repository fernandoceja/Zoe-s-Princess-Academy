// The regular map already pauses simulation. Borrow its frozen scene and camera,
// drawing only while the view changes. No second renderer or screenshot texture.
export function skyView({ camera, scene, renderer, draw, calm, low, project }) {
  const home = camera.position.clone(), rotation = camera.quaternion.clone();
  const point = home.clone(), aim = home.clone();
  const { near, far } = camera;
  const mist = scene.fog.near, haze = scene.fog.far;
  const shadows = renderer.shadowMap.autoUpdate;
  const hidden = [];
  const closeOnly = scene.children.filter(o => o.visible && o.userData.closeOnly);
  for (const o of closeOnly) o.visible = false;
  const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v));
  let x = 0, z = 0, zoom = 1, tx = 0, tz = 0, scale = 1;
  let height = 1, span = 1, frame = 0, last = 0, progress = 0;
  let leaving = null, closed = false, simplified = false;

  // Tiny painted details disappear at this scale. Keep whole batches, buildings,
  // path ribbons and terrain. Restore exactly the nodes hidden by this view.
  function simplify(on) {
    if (simplified === on) return;
    simplified = on;
    if (!on) {
      for (const o of hidden) o.visible = true;
      hidden.length = 0;
      return;
    }
    scene.traverseVisible(o => {
      if (o.isInstancedMesh) return;
      if (o.isMesh) {
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        if (o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > (low ? 1.15 : .68)) return;
      } else if (!o.isPoints && !o.isSprite) return;
      hidden.push(o);
    });
    for (const o of hidden) o.visible = false;
  }

  function restore() {
    closed = true;
    cancelAnimationFrame(frame);
    simplify(false);
    for (const o of closeOnly) o.visible = true;
    camera.position.copy(home);
    camera.quaternion.copy(rotation);
    camera.near = near;
    camera.far = far;
    camera.updateProjectionMatrix();
    scene.fog.near = mist;
    scene.fog.far = haze;
    renderer.shadowMap.autoUpdate = shadows;
    delete camera.userData.skyMap;
  }

  function request() {
    if (!closed && !frame) frame = requestAnimationFrame(paint);
  }

  function paint(now) {
    frame = 0;
    const dt = Math.min(.14, (now - (last || now)) / 1000);
    last = now;
    progress = calm ? (leaving ? 0 : 1) : Math.max(0, Math.min(1, progress + dt * (leaving ? -2 : 1.6)));
    if (leaving && !progress) {
      restore();
      leaving();
      return;
    }
    const t = progress * progress * (3 - 2 * progress);
    const k = calm ? 1 : 1 - Math.exp(-16 * dt);
    zoom += (scale - zoom) * k;
    x += (tx - x) * k;
    z += (tz - z) * k;
    const canvas = renderer.domElement;
    height = Math.max(1, canvas.clientHeight);
    // Fit a radius of 60 on the short axis, with room for Back on short screens.
    const sideControls = camera.aspect > 1 && height <= 540;
    const fit = sideControls ? Math.min(.98, camera.aspect * .63) : Math.min(camera.aspect, Math.max(.6, 1 - 142 / height));
    span = 132 / (zoom * fit);
    const altitude = span / (2 * Math.tan(camera.fov * Math.PI / 360));
    aim.set(x, 0, z);
    camera.position.set(x, altitude, z + altitude * .34);
    camera.lookAt(aim);
    camera.quaternion.slerp(rotation, 1 - t);
    camera.position.lerp(home, 1 - t);
    camera.near = near + t * altitude * .3;
    camera.far = far + t * (altitude * 1.6 + 100);
    camera.updateProjectionMatrix();
    scene.fog.near = mist + t * (altitude + 5);
    scene.fog.far = haze + t * (altitude + 95);
    simplify(t > .32);
    draw();
    project(screenPoint, t);
    if (leaving || progress < 1 || Math.abs(tx - x) + Math.abs(tz - z) + Math.abs(scale - zoom) > .002) request();
  }

  function screenPoint(pos, el) {
    if (!el) return;
    point.set(pos.x, 0, pos.z).project(camera);
    const left = (point.x + 1) * renderer.domElement.clientWidth / 2;
    const top = (1 - point.y) * height / 2;
    el.style.transform = `translate3d(${left}px,${top}px,0) translate(-50%,-50%)`;
  }

  camera.userData.skyMap = true;
  renderer.shadowMap.autoUpdate = false;
  request();
  return {
    resize: request,
    move(dx, dy, factor = 1) {
      if (leaving) return;
      scale = Math.max(1, Math.min(2.5, scale * factor));
      // Keep the plaza in sight and recenter on zooming all the way out.
      const limit = Math.min(12 + (scale - 1) * 45, 62 / scale - 5);
      tx = clamp(tx - dx * span / height, limit);
      tz = clamp(tz - dy * span / height, limit);
      if (factor < 1 && scale === 1) tx = tz = 0;
      request();
    },
    reset() { tx = tz = 0; scale = 1; request(); },
    leave(done) { if (!leaving) leaving = done; request(); },
    dispose() { if (!closed) restore(); },
  };
}
