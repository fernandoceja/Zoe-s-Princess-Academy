import { Frustum, InstancedMesh, Matrix4, Sphere } from '../three.js';

// Only stationary opaque scenery. Each of these pieces is large enough to survive
// both map detail thresholds. Never batch toys, hit targets or animated props.
function isStaticScenery(o, scene) {
  if (!o.isMesh || o.isInstancedMesh || !o.visible || o.children.length || Object.keys(o.userData).length ||
      !o.material?.isMeshStandardMaterial || o.material.transparent || !o.material.map) return false;
  const { type, parameters } = o.geometry;
  const finish = o.material.userData.finish;
  if (o.parent === scene) {
    return (finish === 'lawn' && type === 'CircleGeometry' && parameters.radius === 9) ||
      (type === 'PlaneGeometry' && parameters.width === 4.4 && parameters.height === 16);
  }
  return (finish === 'ceramic' && type === 'CylinderGeometry' && parameters.height === 7) ||
    (finish === 'lacquer' && type === 'ConeGeometry' && parameters.radius === 2.1);
}

export function batchScenery(scene) {
  const sets = [];
  scene.traverse(o => {
    if (!isStaticScenery(o, scene)) return;
    const set = sets.find(([first]) => first.parent === o.parent &&
      first.material === o.material && first.geometry === o.geometry);
    if (set) set.push(o);
    else sets.push([o]);
  });
  for (const set of sets) {
    if (set.length < 2) continue;
    const { parent, geometry, material } = set[0];
    const batch = new InstancedMesh(geometry, material, set.length);
    set.forEach((part, i) => {
      part.updateMatrix();
      batch.setMatrixAt(i, part.matrix);
      parent.remove(part);
    });
    parent.add(batch);
  }
}

// Several lands pool their sparkle effects in world-space Points. A cached
// bounding sphere would go stale when a surprise starts. Test the current
// vertices instead, stopping at the first possible hit. Never pause simulation.
export function sparkleCuller(scene) {
  const pools = scene.children.filter(o => o.isPoints && !o.frustumCulled &&
    o.material.isPointsMaterial && o.material.vertexColors && !o.userData.fireflies);
  const frustum = new Frustum(), clip = new Matrix4(), dot = new Sphere();
  const hidden = [];
  function inView(pool) {
    const { attributes, drawRange } = pool.geometry;
    const end = Math.min(attributes.position.count, drawRange.start + drawRange.count);
    dot.radius = pool.material.size;
    for (let i = drawRange.start; i < end; i++) {
      dot.center.fromBufferAttribute(attributes.position, i).applyMatrix4(pool.matrixWorld);
      if (frustum.intersectsSphere(dot)) return true;
    }
    return false;
  }
  return {
    cull(camera) {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (const pool of pools) {
        if (!pool.visible) continue;
        pool.updateWorldMatrix(true, false);
        if (!inView(pool)) {
          pool.visible = false;
          hidden.push(pool);
        }
      }
    },
    restore() {
      for (const pool of hidden) pool.visible = true;
      hidden.length = 0;
    },
  };
}
