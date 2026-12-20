import { color, renderGroup, uniform, vec2 } from 'three/tsl';
import * as THREE from 'three/webgpu';

type FloatUniform = THREE.UniformNode<'float', number>;
type PackedUniform = THREE.UniformNode<'vec4', THREE.Vector4>;

const float = (): FloatUniform => uniform(0).setGroup(renderGroup);
const packed = (): PackedUniform => uniform(new THREE.Vector4()).setGroup(renderGroup);

export function packColor(target: THREE.Vector4, { r, g, b }: THREE.Color, scale = 1): void {
  target.set(r * scale, g * scale, b * scale, 1);
}

export const FRAME_UNIFORMS = {
  elapsed: float(),
  delta: float(),
  elapsedScaled: float(),
  deltaScaled: float(),
  windTime: float(),
  windStrength: float(),
  lightIntensity: float(),
  plankton: float(),
  seaShade: float(),
  fogNear: float(),
  fogFar: float(),
  fogAreaRadius: float(),
  fogAreaCenter: uniform(vec2(0, 0)).setGroup(renderGroup),
  tracksDelta: uniform(vec2(0, 0)).setGroup(renderGroup),
  floraVehicle: uniform(vec2(0, 0)).setGroup(renderGroup),
  lightDirection: packed(),
  lightColor: packed(),
  shadowColor: packed(),
  fogColorA: packed(),
  fogColorB: packed(),
  vehicleSight: packed(),
  headPosition: packed(),
  headDirection: packed(),
  headColor: packed(),
  glintColor: uniform(color('#000000')).setGroup(renderGroup),
} as const;
