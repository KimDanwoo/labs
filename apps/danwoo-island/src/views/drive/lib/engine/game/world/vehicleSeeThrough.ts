import { cameraPosition, float, max, mix, positionWorld, screenCoordinate, smoothstep, step, vec2 } from 'three/tsl';
import type * as THREE from 'three/webgpu';

import { FRAME_UNIFORMS } from '@views/drive/lib/engine/game/frameUniforms';

type FloatNode = THREE.Node<'float'>;
type PointNode = THREE.Node<'vec3'>;

interface SightZone {
  readonly clear: number;
  readonly edge: number;
  readonly low: number;
  readonly tall: number;
  readonly aheadWeight: number;
}

const ZONE = {
  prop: { clear: 1.75, edge: 3.2, low: 0.7, tall: 1.5, aheadWeight: 1 },
  canopy: { clear: 2, edge: 3.6, low: 1.6, tall: 3, aheadWeight: 1 },
} as const satisfies Record<string, SightZone>;
const SIGHT = {
  groundDrop: 0.8,
  carDepth: 2.5,
  behindWeight: 3.5,
  faint: 0.12,
  gone: 0.85,
  minCameraHeight: 0.5,
} as const;
const CUT = { edge: 0.5, rim: 0.3, rimStrength: 0.6 } as const;
const THINNED = { kept: 0.3 } as const;
const DITHER = { scale: 52.9829189, x: 0.06711056, y: 0.00583715 } as const;
const PARKED_SIGHT = 1e5;

const vehicle = FRAME_UNIFORMS.vehicleSight;

export function updateVehicleSight(position: THREE.Vector3): void {
  vehicle.value.set(position.x, position.y, position.z, 0);
}

export function parkVehicleSight(): void {
  vehicle.value.set(PARKED_SIGHT, 0, PARKED_SIGHT, 0);
}

function sightCover(point: PointNode, zone: SightZone, reach: FloatNode): FloatNode {
  const ground = vehicle.y.sub(SIGHT.groundDrop);
  const height = point.y.sub(ground);
  const cameraHeight = cameraPosition.y.sub(ground);
  const stretch = cameraHeight.div(cameraHeight.sub(height).max(SIGHT.minCameraHeight));
  const landing = cameraPosition.xz.add(point.xz.sub(cameraPosition.xz).mul(stretch)).sub(vehicle.xz);
  const towardCamera = cameraPosition.xz.sub(vehicle.xz).normalize();
  const along = landing.dot(towardCamera);
  const across = landing.sub(towardCamera.mul(along)).length();
  const behind = along.negate().sub(SIGHT.carDepth).max(0).mul(SIGHT.behindWeight);
  const span = vec2(across, max(along.mul(zone.aheadWeight), behind)).length();
  const around = smoothstep(reach.mul(zone.clear), reach.mul(zone.edge), span).oneMinus();
  const above = smoothstep(zone.low, zone.tall, height);
  return smoothstep(SIGHT.faint, SIGHT.gone, around.mul(above));
}

export function propCover(): FloatNode {
  return sightCover(positionWorld, ZONE.prop, float(1));
}

export function canopyCover(reach: FloatNode): FloatNode {
  return sightCover(positionWorld, ZONE.canopy, reach);
}

function screenDither(): FloatNode {
  return screenCoordinate.x.mul(DITHER.x).add(screenCoordinate.y.mul(DITHER.y)).fract().mul(DITHER.scale).fract();
}

export function thinnedVisibility(cover: FloatNode): FloatNode {
  return step(cover.mul(1 - THINNED.kept), screenDither());
}

export function isClearOfVehicleSight(): THREE.Node<'bool'> {
  return propCover().lessThanEqual(CUT.edge);
}

export function discardOverVehicle(): void {
  propCover().greaterThan(CUT.edge).discard();
}

export function cutAroundVehicle(shaded: THREE.Node<'vec3'>): THREE.Node<'vec3'> {
  const cover = propCover().toVar();
  cover.greaterThan(CUT.edge).discard();
  const rim = smoothstep(CUT.rim, CUT.edge, cover).mul(CUT.rimStrength);
  return mix(shaded, shaded.mul(FRAME_UNIFORMS.shadowColor.xyz), rim);
}
