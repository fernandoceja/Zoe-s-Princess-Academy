// The world passes the Three namespace to land builders. Re-export only what
// they use so the shell can tree-shake unused loaders, animation and XR helpers.
export {
  REVISION, ACESFilmicToneMapping, AdditiveBlending, BackSide, Box3, BoxGeometry,
  BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Clock, Color,
  ConeGeometry, CylinderGeometry, DepthTexture, DirectionalLight, DodecahedronGeometry,
  DoubleSide, Euler, ExtrudeGeometry, Float32BufferAttribute, Fog, Frustum, Group, HalfFloatType,
  HemisphereLight, IcosahedronGeometry, InstancedMesh, LatheGeometry, MathUtils,
  Matrix3, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D,
  OctahedronGeometry, OrthographicCamera, PCFShadowMap, PCFSoftShadowMap,
  PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Quaternion, Raycaster,
  RepeatWrapping, RingGeometry, SRGBColorSpace, Scene, ShaderMaterial, Shape,
  ShapeGeometry, Sphere, SphereGeometry, Sprite, SpriteMaterial, TorusGeometry,
  UnsignedByteType, Vector2, Vector3, WebGLRenderTarget, WebGLRenderer,
} from '../vendor/three.module.js';
