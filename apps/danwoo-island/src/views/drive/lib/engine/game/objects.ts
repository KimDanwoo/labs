import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import {
  BODY_TYPE_TAGS,
  type ModelPhysicalDescription,
  type ObjectVisual,
  PHYSICAL_PATTERN,
  type VisualDescription,
  type WorldObject,
  bodyTypeFromName,
  extractColliders,
  isStatic,
  markInstanceDirty,
  prepareModel,
  stopBody,
  surfaceOverrides,
} from '@views/drive/lib/engine/game/objectColliders';
import type { Physical, PhysicalDescription } from '@views/drive/lib/engine/game/physics/physicsTypes';
import { isReference } from '@views/drive/lib/engine/game/references';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { describeObject, findMovedStatic, freezeMatrices } from '@views/drive/lib/engine/game/world/staticMatrices';

const STATIC_CHECK_FRAMES = 30;

function snapStaticVisual(object: WorldObject, physicalDescription: PhysicalDescription): void {
  const { visual, physical } = object;
  if (!visual) return;
  if (!physical) return;
  if (!isStatic(physicalDescription, physical)) return;
  visual.object3D.position.copy(physical.body.translation());
  visual.object3D.quaternion.copy(physical.body.rotation());
}

function syncVisual(object: WorldObject, visual: ObjectVisual, body: Physical['body']): void {
  object.needsUpdate = false;
  visual.object3D.position.copy(body.translation());
  visual.object3D.quaternion.copy(body.rotation());
  visual.object3D.updateMatrix();
  markInstanceDirty(visual.object3D);
}

function sleepIfFar(body: Physical['body'], isFar: boolean): void {
  const shouldSleep = isFar && body.isEnabled() && !body.isSleeping();
  if (shouldSleep) body.sleep();
}

export class Objects {
  readonly list = new Map<number, WorldObject>();
  readonly #frozen: THREE.Object3D[] = [];
  #key = 0;
  readonly #roundedView = { x: 0, z: 0 };

  constructor() {
    getGame().ticker.events.on('tick', () => this.update(), TICK_ORDER.objects);
  }

  add(
    visualDescription: VisualDescription | null = null,
    physicalDescription: PhysicalDescription | null = null,
  ): WorldObject {
    const object: WorldObject = { visual: null, physical: null, needsUpdate: false, isResetting: false };

    if (visualDescription?.model) object.visual = this.#createVisual(visualDescription.model, visualDescription);
    if (physicalDescription) {
      object.physical = getGame().physics.getPhysical(physicalDescription);
      object.physical.body.userData = { object };
    }
    if (object.visual) object.visual.object3D.userData.object = object;

    this.#key += 1;
    this.list.set(this.#key, object);

    if (physicalDescription) snapStaticVisual(object, physicalDescription);
    return object;
  }

  #createVisual(model: THREE.Object3D, description: VisualDescription): ObjectVisual {
    const options = {
      updateMaterials: true,
      castShadow: true,
      receiveShadow: true,
      parent: getGame().scene,
      ...description,
    };
    prepareModel(model, options);
    options.parent?.add(model);
    return { object3D: model, parent: options.parent };
  }

  getFromModel(
    model: THREE.Object3D,
    visualDescription: VisualDescription = {},
    physicalDescription: ModelPhysicalDescription = {},
  ): [VisualDescription, PhysicalDescription | null] {
    const visual = { ...visualDescription, model };
    if (!PHYSICAL_PATTERN.test(model.name)) return [visual, null];

    const description: PhysicalDescription = {
      ...physicalDescription,
      type: physicalDescription.type ?? bodyTypeFromName(model.name),
      ...surfaceOverrides(model),
      colliders: [],
    };
    model.name = model.name.replaceAll(BODY_TYPE_TAGS, '');
    return [visual, { ...description, colliders: extractColliders(model) }];
  }

  addFromModel(
    model: THREE.Object3D,
    visualDescription: VisualDescription = {},
    physicalDescription: ModelPhysicalDescription = {},
  ): WorldObject {
    return this.add(...this.getFromModel(model, visualDescription, physicalDescription));
  }

  resetObject(object: WorldObject): void {
    const { physical, visual } = object;
    if (!physical) return;
    if (object.isResetting) return;
    const isImmovable = physical.type !== 'dynamic' && physical.type !== 'kinematicPositionBased';
    if (isImmovable) return;

    object.isResetting = true;
    const { body, initialState } = physical;
    const wasEnabled = body.isEnabled();
    body.setEnabled(false);
    body.setTranslation(initialState.position, false);
    body.setRotation(initialState.rotation, false);
    stopBody(physical);

    const { ticker } = getGame();
    ticker.wait(1, () => {
      body.setEnabled(wasEnabled);
      if (initialState.sleeping) body.sleep();
      object.isResetting = false;
      ticker.wait(1, () => {
        object.needsUpdate = true;
      });
    });

    if (!visual) return;
    const isDetached = Boolean(visual.parent) && visual.parent !== visual.object3D.parent;
    if (isDetached) visual.parent?.add(visual.object3D);
    visual.object3D.position.copy(initialState.position);
    visual.object3D.quaternion.copy(initialState.rotation);
    visual.object3D.updateMatrix();
    markInstanceDirty(visual.object3D);
  }

  freezeStatic(roots: readonly THREE.Object3D[]): void {
    for (const root of roots) freezeMatrices(root, isReference, this.#frozen);
  }

  freezeVisuals(): void {
    const { scene, ticker } = getGame();
    const frozen = this.#frozen;
    for (const { visual, physical } of this.list.values()) {
      const isPlaced = visual && physical && visual.object3D.parent === scene;
      if (!isPlaced) continue;
      const isMovedByPhysics = physical.type !== 'fixed';
      const roots = isMovedByPhysics ? visual.object3D.children : [visual.object3D];
      for (const root of roots) freezeMatrices(root, isReference, frozen);
    }
    scene.updateMatrixWorld(true);
    scene.matrixAutoUpdate = false;
    if (process.env.NODE_ENV === 'development') this.#watchStatic(frozen, ticker);
  }

  #watchStatic(
    frozen: readonly THREE.Object3D[],
    ticker: { wait: (frames: number, callback: () => void) => void },
  ): void {
    const reported = new WeakSet<THREE.Object3D>();
    const check = (): void => {
      for (const object of findMovedStatic(frozen)) {
        if (reported.has(object)) continue;
        reported.add(object);
        reportError(new Error(`Static object moved without updateMatrix(): ${describeObject(object)}`));
      }
      ticker.wait(STATIC_CHECK_FRAMES, check);
    };
    check();
  }

  resetAll(): void {
    for (const object of this.list.values()) this.resetObject(object);
  }

  disable({ physical, visual }: WorldObject): void {
    if (physical) {
      stopBody(physical);
      physical.body.setEnabled(false);
    }
    visual?.object3D.removeFromParent();
  }

  enable({ physical, visual }: WorldObject): void {
    physical?.body.setEnabled(true);
    const isDetachedVisual = visual && visual.parent !== visual.object3D.parent;
    if (isDetachedVisual) visual.parent?.add(visual.object3D);
  }

  readonly #awake = new WeakSet<WorldObject>();

  update(): void {
    const game = getGame();
    const isFrozen = !game.has('physics') || game.physics.isPaused;
    if (isFrozen) return;
    const { focusPoint } = game.view;
    const roundedX = Math.round(focusPoint.position.x);
    const roundedZ = Math.round(focusPoint.position.z);
    const hasViewMoved = roundedX !== this.#roundedView.x || roundedZ !== this.#roundedView.z;
    this.#roundedView.x = roundedX;
    this.#roundedView.z = roundedZ;

    for (const object of this.list.values()) {
      this.#updateObject(object, hasViewMoved, roundedX, roundedZ);
    }
  }

  #trackAwake(object: WorldObject, isResting: boolean): boolean {
    const wasAwake = this.#awake.has(object);
    if (isResting) this.#awake.delete(object);
    else this.#awake.add(object);
    return wasAwake;
  }

  #updateObject(object: WorldObject, hasViewMoved: boolean, roundedX: number, roundedZ: number): void {
    const game = getGame();
    const { physical, visual } = object;
    if (!physical) return;
    const { body } = physical;
    const isResting = body.isSleeping() || !body.isEnabled();
    const wasAwake = this.#trackAwake(object, isResting);
    const isStillAsleep = !object.needsUpdate && !wasAwake && isResting;
    if (isStillAsleep) return;
    const position = body.translation();

    if (visual) syncVisual(object, visual, body);
    if (position.y < game.water.depthElevation) this.resetObject(object);
    if (!hasViewMoved) return;

    const distanceToView = Math.hypot(roundedX - position.x, roundedZ - position.z);
    sleepIfFar(body, distanceToView > game.view.optimalArea.radius);
  }
}
