import * as THREE from 'three/webgpu';

type RenderObjectFunction = Parameters<THREE.WebGPURenderer['setRenderObjectFunction']>[0];
type RenderObjectCall = NonNullable<RenderObjectFunction>;

interface ShadowReach {
  readonly renderer: THREE.WebGPURenderer;
  readonly shadowCamera: THREE.Camera;
  readonly viewCamera: THREE.PerspectiveCamera;
  readonly toLight: THREE.Vector3;
  readonly lowestReceiver: number;
}

const MIN_LIGHT_HEIGHT = 0.05;
const SHADOW_DEPTH_TEXTURE = 'ShadowDepthTexture';

const frustum = new THREE.Frustum();
const viewProjection = new THREE.Matrix4();
const sphere = new THREE.Sphere();
const shadowEnd = new THREE.Vector3();

function boundsOf(object: THREE.Object3D): THREE.Sphere | null {
  if (object instanceof THREE.InstancedMesh) {
    if (!object.boundingSphere) object.computeBoundingSphere();
    return object.boundingSphere;
  }
  if (!(object instanceof THREE.Mesh)) return null;
  if (!object.geometry.boundingSphere) object.geometry.computeBoundingSphere();
  return object.geometry.boundingSphere;
}

function isBehindPlane(plane: THREE.Plane, radius: number): boolean {
  return plane.distanceToPoint(sphere.center) < -radius && plane.distanceToPoint(shadowEnd) < -radius;
}

function castsIntoView(object: THREE.Object3D, { toLight, lowestReceiver }: ShadowReach): boolean {
  if (!object.frustumCulled) return true;
  const bounds = boundsOf(object);
  if (!bounds) return true;
  sphere.copy(bounds).applyMatrix4(object.matrixWorld);
  const length = Math.max(0, sphere.center.y + sphere.radius - lowestReceiver) / toLight.y;
  shadowEnd.copy(sphere.center).addScaledVector(toLight, -length);
  return !frustum.planes.some((plane) => isBehindPlane(plane, sphere.radius));
}

function isRenderingShadowMap(renderer: THREE.WebGPURenderer): boolean {
  return renderer.getRenderTarget()?.depthTexture?.name === SHADOW_DEPTH_TEXTURE;
}

const wrapped = new WeakSet<RenderObjectCall>();

function reachingCasters(draw: RenderObjectCall, reach: ShadowReach): RenderObjectCall {
  if (wrapped.has(draw)) return draw;
  const call: RenderObjectCall = (object, scene, camera, ...rest) => {
    const isShadowMap = camera === reach.shadowCamera && isRenderingShadowMap(reach.renderer);
    const isSkipped = isShadowMap && !castsIntoView(object, reach);
    if (!isSkipped) draw(object, scene, camera, ...rest);
  };
  wrapped.add(call);
  return call;
}

export function cullUnreachableCasters(reach: ShadowReach): void {
  const { renderer, viewCamera, toLight } = reach;
  const setFunction = renderer.setRenderObjectFunction.bind(renderer);
  renderer.setRenderObjectFunction = (draw) => {
    const canCull = draw !== null && toLight.y > MIN_LIGHT_HEIGHT;
    if (!canCull) {
      setFunction(draw);
      return;
    }
    viewProjection.multiplyMatrices(viewCamera.projectionMatrix, viewCamera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(viewProjection, viewCamera.coordinateSystem);
    setFunction(reachingCasters(draw, reach));
  };
}
