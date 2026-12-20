import { float, frontFacing, mix, normalWorld, sin, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { FRAME_UNIFORMS } from '@views/drive/lib/engine/game/frameUniforms';
import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;
type Vec3Node = THREE.Node<'vec3'>;

const PUSH = { reach: 3.2, core: 1.1, strength: 0.55, dip: 0.4 } as const;
const FLUTTER = { speed: 2.3, spread: 0.6, lift: 0.07 } as const;
const WIND_DIP = 0.35;
const UP_BLEND = 0.4;
const GLOW = { tint: [1.5, 1.42, 0.5], strength: 0.75, sharpness: 1.6 } as const;
const FULL_TURN = Math.PI * 2;

let vehicle: THREE.UniformNode<'vec2', THREE.Vector2> | null = null;

function vehiclePosition(): THREE.UniformNode<'vec2', THREE.Vector2> {
  if (vehicle) return vehicle;
  const game = getGame();
  const node = FRAME_UNIFORMS.floraVehicle;
  game.ticker.events.on(
    'tick',
    () => node.value.set(game.physicalVehicle.position.x, game.physicalVehicle.position.z),
    TICK_ORDER.flora,
  );
  vehicle = node;
  return node;
}

export function swayOffset(ground: Vec2Node, weight: FloatNode, phase: FloatNode, windScale: number): Vec3Node {
  const game = getGame();
  const wind = game.wind.offsetNode(ground).mul(windScale);
  const flutter = sin(
    game.ticker.elapsedScaledUniform
      .mul(FLUTTER.speed)
      .add(phase.mul(FULL_TURN))
      .add(ground.x.add(ground.y).mul(FLUTTER.spread)),
  ).mul(FLUTTER.lift);
  const away = ground.sub(vehiclePosition());
  const distance = away.length().max(PUSH.core * 0.1);
  const push = away.div(distance).mul(distance.smoothstep(PUSH.core, PUSH.reach).oneMinus().mul(PUSH.strength));
  const side = wind.add(push);
  return vec3(side.x, flutter.sub(wind.length().mul(WIND_DIP)).sub(push.length().mul(PUSH.dip)), side.y).mul(weight);
}

export function upNormal(): Vec3Node {
  return vec3(0, 1, 0).mul(frontFacing.select(float(1), float(-1)));
}

export function litLeafNormal(): Vec3Node {
  const toLight = getGame().lighting.directionUniform;
  const facingLight = normalWorld.mul(normalWorld.dot(toLight).sign());
  const soft = facingLight.add(vec3(0, UP_BLEND, 0)).normalize();
  return soft.mul(frontFacing.select(float(1), float(-1)));
}

export function leafGlow(): FloatNode {
  const facingCamera = normalWorld.mul(frontFacing.select(float(1), float(-1)));
  return facingCamera.dot(getGame().lighting.directionUniform).negate().mul(GLOW.sharpness).clamp(0, 1);
}

export function glowTint(leafColor: Vec3Node, amount: FloatNode): Vec3Node {
  return leafColor.mul(mix(vec3(1), vec3(...GLOW.tint), amount.mul(GLOW.strength)));
}
