import type * as THREE from 'three/webgpu';

import { roundToMillisecond } from '@views/drive/lib/engine/game/utilities/time';
import type { Area } from '@views/drive/lib/engine/game/world/areas/area';
import { CircuitClock } from '@views/drive/lib/engine/game/world/areas/circuitClock';
import { GhostRecorder } from '@views/drive/lib/engine/game/world/areas/circuitGhost';
import { CircuitGhostCar } from '@views/drive/lib/engine/game/world/areas/circuitGhostCar';
import { CircuitHud } from '@views/drive/lib/engine/game/world/areas/circuitHud';
import { rumble, RUMBLE } from '@views/drive/lib/engine/game/world/areas/circuitRumble';
import {
  type BestRun,
  clearBestRun,
  loadBestRun,
  saveBestRun,
} from '@views/drive/lib/engine/game/world/areas/circuitStorage';

export interface RaceResult {
  readonly time: number;
  readonly previousBest: number | null;
  readonly isNewBest: boolean;
}

export class CircuitRun {
  readonly hud: CircuitHud;
  readonly clock = new CircuitClock();
  readonly #game: Area['game'];
  readonly #recorder = new GhostRecorder();
  readonly #ghost: CircuitGhostCar;
  #best: BestRun | null = loadBestRun();
  #splits: number[] = [];

  constructor(game: Area['game'], checkpointCount: number) {
    this.#game = game;
    this.hud = new CircuitHud(checkpointCount);
    this.#ghost = new CircuitGhostCar(game);
  }

  get bestTime(): number | null {
    return this.#best?.time ?? null;
  }

  clearBest(): void {
    this.#best = null;
    this.#ghost.stop();
    clearBestRun();
  }

  prepare(): void {
    this.halt();
    this.clock.reset();
    this.hud.show();
    this.hud.setBest(this.bestTime);
  }

  halt(): void {
    this.clock.stop();
    this.#ghost.stop();
    this.hud.setTiming(false);
    this.hud.pointTo(null);
  }

  start(): void {
    this.clock.start();
    this.#recorder.reset();
    this.#splits = [];
    this.#ghost.play(this.#best?.ghost ?? null);
    this.hud.setTiming(true);
    rumble(RUMBLE.start);
  }

  reach(reachedCount: number, isLapComplete: boolean, crossedAt: number): void {
    const time = roundToMillisecond(crossedAt);
    this.#splits.push(time);
    this.hud.setProgress(reachedCount);
    const bestSplit = this.#best?.splits[reachedCount - 1];
    this.hud.flashSplit(time, isLapComplete ? (this.bestTime ?? undefined) : bestSplit);
    rumble(isLapComplete ? RUMBLE.finish : RUMBLE.checkpoint);
  }

  finish(): RaceResult {
    const time = this.#splits.at(-1) ?? roundToMillisecond(this.clock.elapsed);
    const previousBest = this.bestTime;
    const isNewBest = previousBest === null || time < previousBest;
    this.halt();
    this.hud.setClock(time);
    if (isNewBest) {
      this.#best = { time, splits: this.#splits, ghost: this.#recorder.finish() };
      saveBestRun(this.#best);
      this.hud.setBest(time);
    }
    return { time, previousBest, isNewBest };
  }

  stop(): void {
    this.halt();
    this.hud.hide();
  }

  update(target: THREE.Vector3 | null): void {
    const { physicalVehicle, ticker } = this.#game;
    const time = this.clock.elapsed;
    this.hud.pointTo(target);
    this.#recorder.record(time, physicalVehicle);
    this.#ghost.update(time, physicalVehicle.position, ticker.delta);
    this.hud.setClock(time);
  }
}
