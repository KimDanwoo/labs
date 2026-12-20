import type { AudioItem } from '@views/drive/lib/engine/game/audioItem';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import type { InteractivePoint } from '@views/drive/lib/engine/game/interactivePoint';
import type { PointAlign } from '@views/drive/lib/engine/game/interactivePointArt';
import { BONFIRE_POINT_TEXT } from '@views/drive/lib/engine/game/islandPlaces';
import type { PointState } from '@views/drive/lib/engine/game/pointProximity';
import { warmStateVariant } from '@views/drive/lib/engine/game/preRenderer';
import { SPHERICAL } from '@views/drive/lib/engine/game/view/viewConfig';
import gsap from 'gsap';
import { Fn, mix, step, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import * as THREE from 'three/webgpu';

export interface InteractivePointOptions {
  position: THREE.Vector3;
  text?: string;
  align?: PointAlign;
  state?: PointState;
  reach?: number;
  place?: string;
  onInteract?: () => void;
  onReveal?: () => void;
  onConceal?: () => void;
  onHide?: () => void;
}

export interface PointColors {
  backColor: THREE.UniformNode<'color', THREE.Color>;
  edgeColor: THREE.UniformNode<'color', THREE.Color>;
  frontColor: THREE.UniformNode<'color', THREE.Color>;
}

export interface DepthPair {
  tested: THREE.Material;
  untested: THREE.Material;
}

export interface PointPart {
  mesh: THREE.Mesh;
  materials: DepthPair;
}

export interface TweenValue {
  value: number;
}

export interface PointLook {
  threshold: TweenValue;
  lineThickness: TweenValue;
  lineOffset: TweenValue;
  labelOffset: TweenValue;
  labelMap: THREE.Texture;
}

export interface SharedParts extends PointColors {
  plane: THREE.PlaneGeometry;
  label: THREE.PlaneGeometry;
  playerPosition: THREE.UniformNode<'vec2', THREE.Vector2>;
  labelMaterials: DepthPair;
  discMaterials: DepthPair;
  sounds: { reveal: AudioItem; conceal: AudioItem };
}

export interface PointRegistry {
  focus(item: InteractivePoint): void;
  blur(item: InteractivePoint): void;
  release(item: InteractivePoint): void;
  isActive(item: InteractivePoint): boolean;
  requestTest(): void;
  noteInteraction(item: InteractivePoint): void;
}
export const CENTER_BIAS_NDC = 0.15;
export const REACH_BY_TEXT: Readonly<Record<string, number>> = {
  [BONFIRE_POINT_TEXT]: 4.8,
  쥬크박스: 5.2,
  'Danwoo Lab': 4.6,
};
const GROUP = { pitch: -Math.PI * 0.15, yaw: SPHERICAL.theta, scale: 0.85, lift: 3.3 } as const;
const COMPACT = { width: 720, grow: 2 } as const;
export const RENDER_ORDER = { label: 6, disc: 7 } as const;
export const HIT_RADIUS = 0.75;
export const DISC = {
  hidden: { threshold: 0, thickness: 0.1, offset: 0.05 },
  concealed: { threshold: 0.25, thickness: 0.1, offset: 0.05 },
} as const;
function foggedBackColor(colors: PointColors): THREE.Node<'vec3'> {
  const { fog } = getGame();
  return fog.strength.mix(colors.backColor, fog.color);
}

const looks = new WeakMap<THREE.Object3D, PointLook>();

export function wearLook(part: THREE.Object3D, look: PointLook): void {
  looks.set(part, look);
}

function lookOf(object: THREE.Object3D | null): PointLook | undefined {
  return object ? looks.get(object) : undefined;
}

function perPoint(read: (look: PointLook) => number): THREE.UniformNode<'float', number> {
  return uniform(0).onObjectUpdate(({ object }) => {
    const look = lookOf(object);
    return look ? read(look) : undefined;
  });
}

function depthPair(material: THREE.Material): DepthPair {
  warmStateVariant(material, { depthTest: false });
  const untested = material.clone();
  untested.depthTest = false;
  return { tested: material, untested };
}

export function labelMaterials(colors: PointColors): DepthPair {
  const material = new THREE.MeshLambertNodeMaterial({ transparent: true, depthTest: true });
  const labelOffset = perPoint((look) => look.labelOffset.value);
  const labelUv = vec2(uv().x.sub(labelOffset), uv().y);
  const labelMap = texture(new THREE.Texture(), labelUv).onObjectUpdate(({ object }) => lookOf(object)?.labelMap);
  material.outputNode = Fn(() => {
    labelUv.x.greaterThan(1).discard();
    labelUv.x.lessThan(0).discard();
    const paper = mix(foggedBackColor(colors), colors.edgeColor, labelMap.b);
    return vec4(vec3(mix(paper, colors.frontColor, labelMap.r)), labelMap.g);
  })();
  return depthPair(material);
}

export function discMaterials(colors: PointColors): DepthPair {
  const material = new THREE.MeshLambertNodeMaterial({ transparent: true, depthTest: true });
  const threshold = perPoint((look) => look.threshold.value);
  const lineOffset = perPoint((look) => look.lineOffset.value);
  const lineThickness = perPoint((look) => look.lineThickness.value);
  material.outputNode = Fn(() => {
    const pointUv = uv();
    const distance = pointUv.sub(0.5).length().mul(2);
    const lineDistance = threshold.sub(distance).sub(lineOffset).abs();
    const line = step(lineDistance, lineThickness.mul(0.5));
    distance.greaterThan(threshold).discard();
    return vec4(vec3(mix(foggedBackColor(colors), colors.edgeColor, line)), 1);
  })();
  return depthPair(material);
}

export function placePointGroup(group: THREE.Group, position: THREE.Vector3): void {
  group.rotation.reorder('YXZ');
  group.rotation.x = GROUP.pitch;
  group.rotation.y = GROUP.yaw;
  group.position.copy(position);
  group.position.y += GROUP.lift;
  fitPointGroup(group);
}

export function fitPointGroup(group: THREE.Group): void {
  const isCompact = getGame().viewport.width <= COMPACT.width;
  group.scale.setScalar(isCompact ? GROUP.scale * COMPACT.grow : GROUP.scale);
}

export function setDepthTest(parts: readonly PointPart[], isDepthTested: boolean): void {
  for (const { mesh, materials } of parts) mesh.material = isDepthTested ? materials.tested : materials.untested;
}

export function tweenDisc(
  {
    threshold,
    lineThickness,
    lineOffset,
  }: { threshold: TweenValue; lineThickness: TweenValue; lineOffset: TweenValue },
  target: (typeof DISC)[keyof typeof DISC],
  vars: gsap.TweenVars,
  onComplete?: () => void,
): void {
  gsap.to(threshold, { value: target.threshold, ...vars, overwrite: true });
  gsap.to(lineThickness, { value: target.thickness, ...vars, overwrite: true });
  gsap.to(lineOffset, { value: target.offset, ...vars, overwrite: true, onComplete });
}
