import gsap from 'gsap';
import { color, float, Fn, max, mix, step, uniform, uv, vec3, vec4 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import type { AudioItem } from '@views/drive/lib/engine/game/audioItem';
import { FRAME_UNIFORMS } from '@views/drive/lib/engine/game/frameUniforms';
import type { InteractivePoint } from '@views/drive/lib/engine/game/interactivePoint';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { objectOf, type WorldObject } from '@views/drive/lib/engine/game/objectColliders';
import { warmWhileDetached } from '@views/drive/lib/engine/game/preRenderer';
import { Area } from '@views/drive/lib/engine/game/world/areas/area';
import {
  BANNER,
  DOOR,
  OBSTACLE,
  PODIUM_CONFETTI_DELAY,
  PODIUM_FOCUS_OFFSET,
  requireMesh,
  type Checkpoint,
  type CircuitSounds,
  type Door,
  type Obstacle,
  type Podium,
} from '@views/drive/lib/engine/game/world/areas/circuitConfig';
import { layCircuitCourse, trackSideAt } from '@views/drive/lib/engine/game/world/circuitCourse';
import { reshapeCircuitDecoration } from '@views/drive/lib/engine/game/world/circuitDecoration';
import { rebuildPodium } from '@views/drive/lib/engine/game/world/circuitPodiumProps';
import { rebuildCircuitObjects } from '@views/drive/lib/engine/game/world/circuitProps';
import { rebuildTentCanopies } from '@views/drive/lib/engine/game/world/circuitStands';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';
import { replaceAirDancers } from '@views/drive/lib/engine/game/world/islandReskins';

export function registerCircuitSounds(area: Area): CircuitSounds {
  const { audio } = area.game;
  const register = (path: string, onPlay?: (item: AudioItem, reachedCount: unknown) => void): AudioItem =>
    audio.register({ path, autoplay: false, loop: false, volume: 0.5, antiSpam: 0.1, onPlay });
  return {
    countdown: register('sounds/circuit/countdown/Game Start Countdown 31-1.mp3'),
    go: register('sounds/circuit/countdown/Game Start Countdown 31-2.mp3'),
    checkpoint: register('sounds/circuit/checkpoint/Win Score 1.mp3', (item, reachedCount) => {
      if (typeof reachedCount === 'number') item.rate = 1 + (reachedCount - 1) * 0.06;
    }),
    finish: register('sounds/circuit/finish/Big Win Fanfare 2.mp3'),
    applause: register('sounds/circuit/applause/huge win.mp3'),
  };
}

export function createDoor(area: Area, opacity: number): Door {
  const scale = uniform(2);
  const [first, second, third] = DOOR.flags;
  const alpha = uniform(opacity);
  const { ticker } = area.game;
  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    forceSinglePass: true,
  });
  material.outputNode = Fn(() => {
    const width = scale.mul(DOOR.size);
    const across = uv().x.mul(width);
    const height = uv().y.mul(DOOR.size);
    const post = step(across, DOOR.post).max(step(width.sub(DOOR.post), across));
    const [beamBottom, beamTop] = DOOR.beam;
    const beam = step(beamBottom, height).mul(step(height, beamTop));
    const slot = across.div(DOOR.flagSpacing);
    const index = slot.floor();
    const flutter = ticker.elapsedScaledUniform.mul(DOOR.flutterSpeed).add(index.mul(DOOR.flagShift)).sin();
    const point = slot.fract().sub(0.5).abs().mul(2).oneMinus();
    const drop = point.mul(flutter.mul(DOOR.flutter).add(DOOR.flagLength));
    const flag = step(float(beamBottom).sub(drop), height).mul(step(height, beamBottom));
    const mask = max(post, beam, flag);
    mask.lessThan(0.5).discard();
    const pick = index.mod(DOOR.flags.length);
    const flagColor = mix(mix(color(first), color(second), step(1, pick)), color(third), step(2, pick));
    const shade = mix(mix(flagColor, color(DOOR.beamColor), beam), color(DOOR.wood), post);
    const light = FRAME_UNIFORMS.lightColor.xyz.mul(FRAME_UNIFORMS.lightIntensity);
    return vec4(shade.mul(mix(vec3(1), light, DOOR.shading)), alpha);
  })();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.size, DOOR.size), material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.visible = false;
  area.game.scene.add(mesh);
  return { mesh, scale };
}

export function placeDoor({ mesh, scale }: Door, checkpoint: Checkpoint): void {
  scale.value = checkpoint.scale;
  mesh.visible = true;
  mesh.position.copy(checkpoint.position);
  mesh.rotation.y = checkpoint.rotation;
  mesh.scale.x = checkpoint.scale;
}

function warmDetachedVisual({ visual }: WorldObject): void {
  if (visual) warmWhileDetached(visual.object3D, visual.parent);
}

export function createRails(area: Area): WorldObject {
  const mesh = requireMesh(area.requireReference('rails'));
  mesh.material = new MeshDefaultMaterial({
    colorNode: color(ISLAND_COLORS.bamboo).rgb,
    side: THREE.DoubleSide,
    hasCoreShadows: false,
    hasWater: false,
  });
  const rails = objectOf(mesh);
  area.game.objects.disable(rails);
  warmDetachedVisual(rails);
  return rails;
}

export function createStartPoint(area: Area, onRestart: () => void): InteractivePoint {
  const { interactiveButtons } = area.game.inputs;
  return area.game.interactivePoints.create({
    position: area.requireReference('interactivePoint').position,
    text: '출발!',
    align: 'right',
    state: 'concealed',
    onInteract: () => {
      area.game.audio.groups.get('click')?.play(true);
      onRestart();
    },
    onReveal: () => interactiveButtons.addItems(['interact']),
    onConceal: () => interactiveButtons.removeItems(['interact']),
    onHide: () => interactiveButtons.removeItems(['interact']),
  });
}

export function createPodium(area: Area): Podium {
  const respawn = area.game.respawns.getByName('circuit');
  const viewFocusPosition = respawn.position.clone().add(PODIUM_FOCUS_OFFSET);
  viewFocusPosition.y = 0;
  const podium: Podium = {
    object: objectOf(area.requireReference('podium')),
    confettiPositions: [
      area.requireReference('podiumConfettiA').position.clone(),
      area.requireReference('podiumConfettiB').position.clone(),
    ],
    viewFocusPosition,
    confettiIndex: 0,
  };
  area.game.objects.disable(podium.object);
  warmDetachedVisual(podium.object);
  return podium;
}

export function popPodiumConfetti(game: Area['game'], podium: Podium): void {
  const { world, view } = game;
  if (!world.confetti) return;
  const position = podium.confettiPositions[podium.confettiIndex % 2];
  if (position) world.confetti.pop(position);
  podium.confettiIndex += 1;
  if (view.focusPoint.isTracking) return;
  gsap.delayedCall(PODIUM_CONFETTI_DELAY.min + Math.random() * PODIUM_CONFETTI_DELAY.spread, () =>
    popPodiumConfetti(game, podium),
  );
}

export function showPodium(game: Area['game'], podium: Podium): void {
  const { objects, view } = game;
  objects.enable(podium.object);
  view.focusPoint.isTracking = false;
  view.focusPoint.position.copy(podium.viewFocusPosition);
}

const swayPosition = new THREE.Vector3();

export function swayObstacles(obstacles: readonly Obstacle[], elapsedTime: number): void {
  for (const { object, basePosition, side, phase } of obstacles) {
    const sway = Math.sin(elapsedTime * OBSTACLE.frequency + phase) * OBSTACLE.amplitude;
    swayPosition.copy(basePosition).addScaledVector(side, sway);
    object.physical?.body.setNextKinematicTranslation(swayPosition);
    object.needsUpdate = true;
  }
}

export function waveBanners(banners: readonly THREE.Object3D[], localTime: number): void {
  for (const [index, banner] of banners.entries()) {
    const time = localTime * BANNER.speed + index * BANNER.phase;
    const sway = Math.sin(time) + Math.sin(time * 2.34) * 0.5 + Math.sin(time * 3.45) * 0.25;
    banner.rotation.y = BANNER.base + sway * BANNER.amplitude;
  }
}

export function createObstacles(references: THREE.Object3D[]): Obstacle[] {
  return references.map((reference, index) => {
    const object = objectOf(reference);
    const basePosition = (object.visual?.object3D ?? reference).position.clone();
    return { object, basePosition, side: trackSideAt(basePosition), phase: -index };
  });
}

export function rebuildCircuitModel(model: THREE.Object3D): void {
  rebuildCircuitObjects(model);
  rebuildPodium(model);
  reshapeCircuitDecoration(model);
  rebuildTentCanopies(model);
  replaceAirDancers(model);
  layCircuitCourse(model);
}
