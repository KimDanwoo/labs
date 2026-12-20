import * as THREE from 'three/webgpu';

import type { Area } from '@views/drive/lib/engine/game/world/areas/area';
import type { CircuitClock } from '@views/drive/lib/engine/game/world/areas/circuitClock';
import {
  type Checkpoint,
  CHECKPOINT,
  type CircuitSounds,
  createCheckpoint,
  DOOR,
} from '@views/drive/lib/engine/game/world/areas/circuitConfig';
import { touchRatio } from '@views/drive/lib/engine/game/world/areas/circuitCrossing';
import { createDoor, placeDoor } from '@views/drive/lib/engine/game/world/areas/circuitSetup';

type ReachListener = (reachedCount: number, isLapComplete: boolean, time: number) => void;

export class CircuitCheckpoints {
  readonly #area: Area;
  readonly #sounds: CircuitSounds;
  readonly #checkpoints: Checkpoint[];
  readonly #doors;
  readonly #onReach: ReachListener;
  readonly #sweep = { from: new THREE.Vector2(), to: new THREE.Vector2(), radius: CHECKPOINT.radius };
  #hasPrevious = false;
  #target: Checkpoint | null = null;
  #lastCheckpoint: Checkpoint | null = null;
  #reachedCount = 0;

  constructor(area: Area, references: THREE.Object3D[], sounds: CircuitSounds, onReach: ReachListener) {
    this.#area = area;
    this.#sounds = sounds;
    this.#onReach = onReach;
    this.#checkpoints = references.sort((a, b) => a.name.localeCompare(b.name)).map(createCheckpoint);
    this.#doors = {
      target: createDoor(area, DOOR.targetOpacity),
      reached: createDoor(area, DOOR.reachedOpacity),
    };
  }

  get count(): number {
    return this.#checkpoints.length;
  }

  get reachedCount(): number {
    return this.#reachedCount;
  }

  get target(): Checkpoint | null {
    return this.#target;
  }

  get last(): Checkpoint | null {
    return this.#lastCheckpoint;
  }

  hideDoors(): void {
    this.#doors.reached.mesh.visible = false;
    this.#doors.target.mesh.visible = false;
  }

  reset(): void {
    this.hideDoors();
    const first = this.#checkpoints[0];
    if (first) this.#setTarget(first);
    this.#reachedCount = 0;
    this.#lastCheckpoint = null;
    this.#hasPrevious = false;
  }

  clearTarget(): void {
    this.#target = null;
    this.#doors.target.mesh.visible = false;
  }

  detect(position: THREE.Vector2, clock: CircuitClock): void {
    const { from, to } = this.#sweep;
    const isContinuous = this.#hasPrevious && to.distanceTo(position) <= CHECKPOINT.maxStep;
    from.copy(isContinuous ? to : position);
    to.copy(position);
    this.#hasPrevious = true;
    const target = this.#target;
    if (!target) return;
    const ratio = touchRatio(this.#sweep, target.a, target.b);
    if (ratio !== null) this.#reach(target, clock.at(ratio));
  }

  #setTarget(checkpoint: Checkpoint): void {
    this.#target = checkpoint;
    placeDoor(this.#doors.target, checkpoint);
  }

  #reach(checkpoint: Checkpoint, time: number): void {
    const { confetti } = this.#area.game.world;
    confetti?.pop(new THREE.Vector3(checkpoint.a.x, 0, checkpoint.a.y));
    confetti?.pop(new THREE.Vector3(checkpoint.b.x, 0, checkpoint.b.y));
    placeDoor(this.#doors.reached, checkpoint);
    this.#lastCheckpoint = checkpoint;
    this.#reachedCount += 1;
    this.#sounds.checkpoint.play(this.#reachedCount);

    const isLapComplete = this.#reachedCount === this.#checkpoints.length + 1;
    const next = this.#checkpoints[this.#reachedCount % this.#checkpoints.length];
    const upcoming = isLapComplete ? null : next;
    if (upcoming) this.#setTarget(upcoming);
    this.#onReach(this.#reachedCount, isLapComplete, time);
  }
}
