import { shadow } from 'three/tsl';
import * as THREE from 'three/webgpu';

export type Restore = () => void;

const WARM_TARGET_SIZE = 1;
const SHADOW_CLEAR_ALPHA = 0;

export const READS_FRAMEBUFFER = 'readsFramebuffer';
export const SKIP_PRE_RENDER = 'preventPreRender';

type Toggle = 'visible' | 'frustumCulled';

function flipWhere(scene: THREE.Scene, toggle: Toggle, shouldFlip: (child: THREE.Object3D) => boolean): Restore {
  const flipped: THREE.Object3D[] = [];
  scene.traverse((child) => {
    if (!shouldFlip(child)) return;
    child[toggle] = !child[toggle];
    flipped.push(child);
  });
  return () => {
    for (const child of flipped) child[toggle] = !child[toggle];
  };
}

const isEmptyMesh = (child: THREE.Object3D): boolean =>
  child instanceof THREE.Mesh && !child.geometry.hasAttribute('position');

const isHiddenByDefault = (child: THREE.Object3D): boolean =>
  !child.visible && child.userData[SKIP_PRE_RENDER] === undefined;

const isCullable = (child: THREE.Object3D): boolean => child.frustumCulled && !isEmptyMesh(child);

const isVisibleFramebufferReader = (child: THREE.Object3D): boolean =>
  child.visible && child.userData[READS_FRAMEBUFFER] === true;

export const revealHiddenObjects = (scene: THREE.Scene): Restore => flipWhere(scene, 'visible', isHiddenByDefault);

export const disableFrustumCulling = (scene: THREE.Scene): Restore => flipWhere(scene, 'frustumCulled', isCullable);

export const hideFramebufferReaders = (scene: THREE.Scene): Restore =>
  flipWhere(scene, 'visible', isVisibleFramebufferReader);

type MaterialState = Partial<Pick<THREE.Material, 'depthTest' | 'depthWrite'>>;

const detachedObjects = new Map<THREE.Object3D, THREE.Object3D | null>();
const stateVariants = new WeakMap<THREE.Material, MaterialState>();

export function warmWhileDetached(object: THREE.Object3D, parent: THREE.Object3D | null = null): void {
  detachedObjects.set(object, parent);
}

export function warmStateVariant(material: THREE.Material, state: MaterialState): void {
  stateVariants.set(material, state);
}

function attachDetached(scene: THREE.Scene): Restore {
  const attached = [...detachedObjects].filter(([object]) => object.parent === null);
  for (const [object, parent] of attached) (parent ?? scene).add(object);
  return () => {
    for (const [object] of attached) object.removeFromParent();
  };
}

interface VariantTwin {
  source: THREE.Material;
  twin: THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
}

const variantTwins = new WeakMap<THREE.Mesh, VariantTwin>();

function buildTwin(mesh: THREE.Mesh, material: THREE.Material, state: MaterialState): VariantTwin {
  const twinMaterial = material.clone();
  Object.assign(twinMaterial, state);
  return { source: material, twin: new THREE.Mesh(mesh.geometry, twinMaterial) };
}

function variantTwin(mesh: THREE.Mesh, material: THREE.Material, state: MaterialState): THREE.Mesh {
  const cached = variantTwins.get(mesh);
  const isCurrent = cached !== undefined && cached.source === material && cached.twin.geometry === mesh.geometry;
  const entry = isCurrent ? cached : buildTwin(mesh, material, state);
  if (!isCurrent) {
    cached?.twin.material.dispose();
    variantTwins.set(mesh, entry);
  }
  entry.twin.renderOrder = mesh.renderOrder;
  return entry.twin;
}

function addStateVariants(scene: THREE.Scene): Restore {
  const pairs: [THREE.Mesh, THREE.Mesh][] = [];
  scene.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const material: unknown = child.material;
    if (!(material instanceof THREE.Material)) return;
    const state = stateVariants.get(material);
    if (state) pairs.push([child, variantTwin(child, material, state)]);
  });
  for (const [mesh, twin] of pairs) mesh.add(twin);
  return () => {
    for (const [, twin] of pairs) twin.removeFromParent();
  };
}

export function exposeWholeScene(scene: THREE.Scene): Restore {
  const detachAgain = attachDetached(scene);
  const removeVariants = addStateVariants(scene);
  const hideAgain = revealHiddenObjects(scene);
  const cullAgain = disableFrustumCulling(scene);
  const showReaders = hideFramebufferReaders(scene);
  return () => {
    showReaders();
    cullAgain();
    hideAgain();
    removeVariants();
    detachAgain();
  };
}

const isDrawable = (child: THREE.Object3D): boolean =>
  child instanceof THREE.Mesh ||
  child instanceof THREE.Line ||
  child instanceof THREE.Points ||
  child instanceof THREE.Sprite;

const isBandAnchor = (child: THREE.Object3D): boolean =>
  isDrawable(child) && !(child.parent !== null && isDrawable(child.parent));

export function anchorOf(object: THREE.Object3D): THREE.Object3D {
  const { parent } = object;
  if (parent === null) return object;
  return isDrawable(parent) ? anchorOf(parent) : object;
}

export function rootOf(object: THREE.Object3D): THREE.Object3D {
  return object.parent === null ? object : rootOf(object.parent);
}

export function visibleAnchors(scene: THREE.Scene): THREE.Object3D[] {
  const anchors: THREE.Object3D[] = [];
  scene.traverseVisible((child) => {
    if (isBandAnchor(child)) anchors.push(child);
  });
  return anchors;
}

const isInView = (anchor: THREE.Object3D, frustum: THREE.Frustum): boolean =>
  !anchor.frustumCulled || anchor.intersectsFrustum(frustum);

export function framedAnchors(scene: THREE.Scene, frustum: THREE.Frustum): THREE.Object3D[] {
  return visibleAnchors(scene).filter((anchor) => isInView(anchor, frustum));
}

export type BandOf = (object: THREE.Object3D) => number;

interface AnchorQuery {
  expose: (scene: THREE.Scene) => Restore;
  rank: (anchor: THREE.Object3D) => number;
  isPlanned: (anchor: THREE.Object3D) => boolean;
}

interface BandPlan extends AnchorQuery {
  count: number;
  fallback: number;
}

export function rankedAnchors(scene: THREE.Scene, { expose, rank, isPlanned }: AnchorQuery): THREE.Object3D[] {
  const restore = expose(scene);
  scene.updateMatrixWorld();
  const ranked: { anchor: THREE.Object3D; order: number }[] = [];
  scene.traverseVisible((child) => {
    const isPlannedAnchor = isBandAnchor(child) && isPlanned(child);
    if (isPlannedAnchor) ranked.push({ anchor: child, order: rank(child) });
  });
  restore();
  return ranked.sort((a, b) => a.order - b.order).map(({ anchor }) => anchor);
}

export function planBands(scene: THREE.Scene, { count, fallback, ...query }: BandPlan): BandOf {
  const ranked = rankedAnchors(scene, query);
  const bands = new Map(ranked.map((anchor, index) => [anchor, Math.floor((index * count) / ranked.length)]));
  return (object) => bands.get(object) ?? fallback;
}

export const onlyAnchors =
  (anchors: ReadonlySet<THREE.Object3D>): BandOf =>
  (object) =>
    anchors.has(object) ? 0 : 1;

const worldPosition = new THREE.Vector3();
const worldScale = new THREE.Vector3();
const worldSphere = new THREE.Sphere();

function boundsOf(object: THREE.Object3D): THREE.Sphere | null {
  if (object instanceof THREE.InstancedMesh) return instancedSphere(object);
  const isGeometric = object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points;
  return isGeometric ? geometrySphere(object.geometry) : null;
}

export const distanceTo =
  (origin: THREE.Vector3) =>
  (object: THREE.Object3D): number => {
    const bounds = boundsOf(object);
    const hasUsableBounds = bounds !== null && bounds.radius >= 0;
    const metres = hasUsableBounds
      ? worldSphere.copy(bounds).applyMatrix4(object.matrixWorld).distanceToPoint(origin)
      : worldPosition.setFromMatrixPosition(object.matrixWorld).distanceTo(origin);
    return Number.isNaN(metres) ? Infinity : Math.max(0, metres);
  };

function instancedSphere(mesh: THREE.InstancedMesh): THREE.Sphere | null {
  if (!mesh.boundingSphere) mesh.computeBoundingSphere();
  return mesh.boundingSphere;
}

function geometrySphere(geometry: THREE.BufferGeometry): THREE.Sphere | null {
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  return geometry.boundingSphere;
}

export function largestFirst(object: THREE.Object3D): number {
  if (!(object instanceof THREE.Mesh)) return 0;
  const sphere = object instanceof THREE.InstancedMesh ? instancedSphere(object) : geometrySphere(object.geometry);
  worldScale.setFromMatrixScale(object.matrixWorld);
  return -(sphere?.radius ?? 0) * Math.max(worldScale.x, worldScale.y, worldScale.z);
}

function hideOtherBands(scene: THREE.Scene, bandOf: BandOf, band: number): Restore {
  return flipWhere(scene, 'visible', (child) => child.visible && isBandAnchor(child) && bandOf(child) !== band);
}

interface BandExposure {
  expose: (scene: THREE.Scene) => Restore;
  bandOf: BandOf;
  band: number;
}

export function exposeBand(scene: THREE.Scene, { expose, bandOf, band }: BandExposure): Restore {
  const restoreScene = expose(scene);
  const restoreBands = hideOtherBands(scene, bandOf, band);
  return () => {
    restoreBands();
    restoreScene();
  };
}

function exposeShadowCasters(scene: THREE.Scene): Restore {
  const hideAgain = revealHiddenObjects(scene);
  const cullAgain = disableFrustumCulling(scene);
  return () => {
    cullAgain();
    hideAgain();
  };
}

function prepareShadowWarm(renderer: THREE.WebGPURenderer, scene: THREE.Scene, light: THREE.DirectionalLight) {
  const lightShadow = light.shadow;
  const target = new THREE.RenderTarget(WARM_TARGET_SIZE, WARM_TARGET_SIZE, {
    type: lightShadow.mapType,
    depthTexture: new THREE.DepthTexture(WARM_TARGET_SIZE, WARM_TARGET_SIZE),
  });
  const rendererState = THREE.RendererUtils.resetRendererState(
    renderer,
    THREE.RendererUtils.saveRendererState(renderer),
  );
  const sceneState = THREE.RendererUtils.resetSceneState(scene, THREE.RendererUtils.saveSceneState(scene));
  scene.overrideMaterial = shadow(light, lightShadow).getShadowMaterial();
  renderer.setClearColor(0x000000, SHADOW_CLEAR_ALPHA);
  renderer.setRenderTarget(target);
  lightShadow.updateMatrices(light);
  const restore = (): void => {
    THREE.RendererUtils.restoreRendererState(renderer, rendererState);
    THREE.RendererUtils.restoreSceneState(scene, sceneState);
  };
  return { target, restore, camera: lightShadow.camera };
}

export function warmShadowPipelines(
  renderer: THREE.WebGPURenderer,
  scene: THREE.Scene,
  light: THREE.DirectionalLight,
): void {
  const { target, restore, camera } = prepareShadowWarm(renderer, scene, light);
  let unexpose: Restore = () => undefined;
  try {
    unexpose = exposeShadowCasters(scene);
    renderer.setRenderObjectFunction((object, ...rest) => {
      if (object.castShadow) renderer.renderObject(object, ...rest);
    });
    renderer.render(scene, camera);
  } finally {
    unexpose();
    restore();
    target.dispose();
  }
}
