import type { RigidBody, Vector } from '@dimforge/rapier3d-compat';
import type * as THREE from 'three/webgpu';

import { objectOf, type WorldObject } from '@views/drive/lib/engine/game/objectColliders';
import { isShown } from '@views/drive/lib/engine/game/panelState';
import { Player } from '@views/drive/lib/engine/game/player';
import type { Area } from '@views/drive/lib/engine/game/world/areas/area';
import {
  type Checkpoint,
  DRIVING_FILTER,
  type DrivingFilter,
  type Podium,
  RACE_DAY,
  RACE_WEATHER,
  requireBody,
} from '@views/drive/lib/engine/game/world/areas/circuitConfig';
import { createPodium, createRails } from '@views/drive/lib/engine/game/world/areas/circuitSetup';
import { bindMenu, type MenuHandlers } from '@views/drive/lib/engine/game/world/areas/circuitUi';

interface Pose {
  readonly position: THREE.Vector3;
  readonly rotation: number;
}

export interface RaceWorld {
  readonly start: Pose;
  readonly roadBody: RigidBody;
  readonly rails: WorldObject;
  readonly podium: Podium;
  readonly racingButtons: HTMLElement;
}

export function createRaceWorld(area: Area, menu: MenuHandlers): RaceWorld {
  const start = area.requireReference('start');
  const roadBody = requireBody(objectOf(area.requireReference('road')));
  roadBody.setEnabled(false);
  return {
    start: { position: start.position.clone(), rotation: start.rotation.y },
    roadBody,
    rails: createRails(area),
    podium: createPodium(area),
    racingButtons: bindMenu(area, menu),
  };
}

export function enterRaceWorld(game: Area['game'], race: RaceWorld): void {
  const { physicalVehicle, world, weather, dayCycles, objects } = game;
  race.racingButtons.classList.add('is-active');
  physicalVehicle.chassis.physical.body.setEnabled(true);
  physicalVehicle.moveTo(race.start.position, race.start.rotation);
  world.floor?.physical.body.setEnabled(false);
  race.roadBody.setEnabled(true);
  world.explosiveCrates?.reset();
  weather.override.start(RACE_WEATHER, 0);
  dayCycles.override.start(RACE_DAY, 0);
  objects.enable(race.rails);
  objects.disable(race.podium.object);
}

export function leaveRaceWorld(game: Area['game'], race: RaceWorld): void {
  const { respawns, physicalVehicle, world, weather, dayCycles, objects, player } = game;
  race.racingButtons.classList.remove('is-active');
  setDrivingFilter(game, DRIVING_FILTER.wandering);
  player.state = Player.STATE_DEFAULT;
  const respawn = respawns.getByName('circuit');
  physicalVehicle.chassis.physical.body.setEnabled(true);
  physicalVehicle.moveTo(respawn.position, respawn.rotation);
  world.floor?.physical.body.setEnabled(true);
  race.roadBody.setEnabled(false);
  weather.override.end(0);
  dayCycles.override.end(0);
  objects.disable(race.rails);
  world.explosiveCrates?.reset();
}

export function respawnPose(last: Checkpoint | null, start: Pose): Pose {
  if (!last) return { position: start.position.clone(), rotation: start.rotation };
  return { position: last.respawnPosition.clone(), rotation: last.rotation + Math.PI * 0.5 };
}

export function setDrivingFilter(game: Area['game'], filter: DrivingFilter): void {
  const { inputs, menu, modals } = game;
  const isPanelShown = isShown(menu.state) || isShown(modals.state);
  if (isPanelShown) return;
  inputs.filters.clear();
  inputs.filters.add(filter);
}

export interface FrozenVehicle {
  readonly linear: Vector;
  readonly angular: Vector;
}

export function freezeVehicle({ physicalVehicle }: Area['game']): FrozenVehicle {
  const { body } = physicalVehicle.chassis.physical;
  const frozen = { linear: body.linvel(), angular: body.angvel() };
  physicalVehicle.deactivate();
  return frozen;
}

export function thawVehicle({ physicalVehicle }: Area['game'], frozen: FrozenVehicle | null): void {
  const { body } = physicalVehicle.chassis.physical;
  body.setEnabled(true);
  if (!frozen) return;
  body.setLinvel(frozen.linear, true);
  body.setAngvel(frozen.angular, true);
}
