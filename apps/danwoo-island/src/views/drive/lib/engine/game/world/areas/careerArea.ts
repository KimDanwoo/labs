import * as THREE from 'three/webgpu';

import { CAREER_POINT_TEXT } from '@views/drive/lib/engine/game/islandPlaces';
import { Area } from '@views/drive/lib/engine/game/world/areas/area';
import { interactButtons } from '@views/drive/lib/engine/game/world/areas/areaPoint';
import { beacon, heroLighthouse, keeperDesk, rockRing } from '@views/drive/lib/engine/game/world/areas/lighthouseKeep';
import { AREA_ANCHORS } from '@views/drive/lib/engine/game/world/layout/islandLayout';

const ZONE = /^refZone/;
const GROUND = 0;
const DESK_SPOT = { distance: 4.6, yaw: Math.PI / 4 } as const;
const POINT = { reach: 2.3, height: 1.3 } as const;
const BEACON = { speed: 0.6, screenReach: 11 } as const;
const UP = new THREE.Vector3(0, 1, 0);

function towardCamera(distance: number): THREE.Vector3 {
  const [x, z] = AREA_ANCHORS.career.placed;
  const reach = distance * Math.SQRT1_2;
  return new THREE.Vector3(x + reach, GROUND, z + reach);
}

interface Placement {
  readonly world: THREE.Vector3;
  readonly yaw: number;
}

function placeIn(model: THREE.Object3D, object: THREE.Object3D, { world, yaw }: Placement): void {
  const toModel = model.quaternion.clone().invert();
  object.position.copy(world).sub(model.position).applyQuaternion(toModel);
  object.quaternion.setFromAxisAngle(UP, yaw).premultiply(toModel);
  model.add(object);
}

export class CareerArea extends Area {
  readonly #beacon: THREE.Mesh;

  constructor(model: THREE.Object3D) {
    super(model);
    this.#beacon = this.#lightBeacon();
    this.#createPoint();
  }

  override setObjects(): void {
    for (const child of this.model.children.filter((item) => !ZONE.test(item.name))) child.removeFromParent();
    const center = { world: towardCamera(0), yaw: 0 };
    placeIn(this.model, heroLighthouse(), center);
    placeIn(this.model, rockRing(), center);
    placeIn(this.model, keeperDesk(), { world: towardCamera(DESK_SPOT.distance), yaw: DESK_SPOT.yaw });
    super.setObjects();
  }

  #lightBeacon(): THREE.Mesh {
    const lamp = beacon();
    lamp.position.add(towardCamera(0));
    this.game.scene.add(lamp);
    return lamp;
  }

  #isTowerBeforeCar(): boolean {
    const { player, view } = this.game;
    const tower = towardCamera(0);
    const towerX = tower.x - player.position.x;
    const towerZ = tower.z - player.position.z;
    const cameraX = view.camera.position.x - player.position.x;
    const cameraZ = view.camera.position.z - player.position.z;
    const isCameraSide = towerX * cameraX + towerZ * cameraZ > 0;
    return isCameraSide && Math.hypot(towerX, towerZ) < BEACON.screenReach;
  }

  #createPoint(): void {
    const { interactivePoints, modals } = this.game;
    interactivePoints.create({
      position: towardCamera(DESK_SPOT.distance + POINT.reach).setY(POINT.height),
      text: CAREER_POINT_TEXT,
      align: 'right',
      state: 'concealed',
      onInteract: () => modals.open('logbook'),
      ...interactButtons(this),
    });
  }

  override update(): void {
    const { lighting, ticker } = this.game;
    this.#beacon.visible = lighting.local.isLit && !this.#isTowerBeforeCar();
    this.#beacon.rotation.y = ticker.elapsedScaled * BEACON.speed;
  }
}
