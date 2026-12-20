import * as THREE from 'three/webgpu';

import type { ProjectContent } from '@views/drive/lib/engine/data/worldContent';
import { PROJECTS_POINT_TEXT } from '@views/drive/lib/engine/game/islandPlaces';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { parseJson } from '@views/drive/lib/engine/game/utilities/json';
import { readStored, writeStored } from '@views/drive/lib/engine/game/utilities/storage';
import { SPHERICAL } from '@views/drive/lib/engine/game/view/viewConfig';
import type { Area } from '@views/drive/lib/engine/game/world/areas/area';
import { interactButtons } from '@views/drive/lib/engine/game/world/areas/areaPoint';
import { BottleArt } from '@views/drive/lib/engine/game/world/areas/bottleArt';
import {
  BOTTLE_STORAGE_KEY,
  parseFoundBottles,
  serializeFoundBottles,
} from '@views/drive/lib/engine/game/world/areas/bottleRules';
import { BOTTLE_SPOTS } from '@views/drive/lib/engine/game/world/layout/islandLayout';

const GOLDEN_TURN = 2.39996;
const PHASE_STEP = 1.7;
const POINT_LIFT = 0.6;
const POINT_REACH = 4.6;
const SHORE_SEARCH = { rings: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4], directions: 12, dryGround: -0.02 } as const;
const VIEW_SEARCH = { directions: 16, reaches: [3, 6, 9, 12], turnCost: 0.15 } as const;
const TURN = Math.PI * 2;

interface BottleBeachOptions {
  readonly area: Area;
  readonly projects: readonly ProjectContent[];
  readonly onOpen: (index: number) => void;
  readonly onNear: (index: number) => void;
}

export class BottleBeach {
  readonly #area: Area;
  readonly #projects: readonly ProjectContent[];
  readonly #bottles: BottleArt[];
  readonly #viewYaws: number[] = [];
  readonly #found: Set<string>;
  readonly #handlers: Pick<BottleBeachOptions, 'onOpen' | 'onNear'>;

  constructor({ area, projects, onOpen, onNear }: BottleBeachOptions) {
    this.#area = area;
    this.#handlers = { onOpen, onNear };
    this.#projects = projects.slice(0, BOTTLE_SPOTS.length);
    this.#found = new Set(parseFoundBottles(parseJson(readStored(BOTTLE_STORAGE_KEY) ?? '')));
    this.#bottles = this.#projects.map((project, index) => {
      const bottle = this.#placeBottle(index);
      if (this.#found.has(project.url)) bottle.spill();
      return bottle;
    });
    this.#bottles.forEach((bottle, index) => this.#addPoint(bottle, index));
    const { ticker } = area.game;
    ticker.events.on('tick', () => this.#rock(ticker.elapsedScaled), TICK_ORDER.area);
  }

  get count(): number {
    return this.#bottles.length;
  }

  #groundAt(x: number, z: number): number {
    return this.#area.game.world.floor?.heightAt(x, z) ?? 0;
  }

  #openViewYaw(spot: THREE.Vector3): number {
    const step = TURN / VIEW_SEARCH.directions;
    const yaws = Array.from({ length: VIEW_SEARCH.directions }, (_, turn) => SPHERICAL.theta + turn * step);
    const cost = (yaw: number): number => {
      const heights = VIEW_SEARCH.reaches.map((reach) =>
        this.#groundAt(spot.x + Math.sin(yaw) * reach, spot.z + Math.cos(yaw) * reach),
      );
      const turned = Math.abs(Math.atan2(Math.sin(yaw - SPHERICAL.theta), Math.cos(yaw - SPHERICAL.theta)));
      return Math.max(...heights) + turned * VIEW_SEARCH.turnCost;
    };
    return yaws.reduce((best, yaw) => (cost(yaw) < cost(best) ? yaw : best), SPHERICAL.theta);
  }

  viewYaw(index: number): number {
    return this.#viewYaws[index] ?? SPHERICAL.theta;
  }

  #shoreSpot(x: number, z: number): THREE.Vector3 {
    const { water } = this.#area.game;
    const step = TURN / SHORE_SEARCH.directions;
    const turns = Array.from({ length: SHORE_SEARCH.directions }, (_, turn) => turn * step);
    const candidates = SHORE_SEARCH.rings.flatMap((ring) =>
      turns.map((angle) => new THREE.Vector3(x + Math.cos(angle) * ring, 0, z + Math.sin(angle) * ring)),
    );
    const isDry = (spot: THREE.Vector3): boolean => this.#groundAt(spot.x, spot.z) > SHORE_SEARCH.dryGround;
    const spot = candidates.find(isDry) ?? new THREE.Vector3(x, 0, z);
    return spot.setY(Math.max(this.#groundAt(spot.x, spot.z), water.surfaceElevation));
  }

  #placeBottle(index: number): BottleArt {
    const [x, z] = BOTTLE_SPOTS[index] ?? [0, 0];
    const position = this.#shoreSpot(x, z);
    this.#viewYaws[index] = this.#openViewYaw(position);
    const bottle = new BottleArt({
      position,
      yaw: index * GOLDEN_TURN,
      phase: index * PHASE_STEP,
    });
    this.#area.game.scene.add(bottle.group);
    return bottle;
  }

  #addPoint(bottle: BottleArt, index: number): void {
    const { onOpen, onNear } = this.#handlers;
    const buttons = interactButtons(this.#area);
    this.#area.game.interactivePoints.create({
      position: bottle.group.position.clone().setY(bottle.group.position.y + POINT_LIFT),
      text: PROJECTS_POINT_TEXT,
      align: 'right',
      state: 'concealed',
      reach: POINT_REACH,
      onInteract: () => onOpen(index),
      ...buttons,
      onReveal: () => {
        buttons.onReveal();
        onNear(index);
      },
    });
  }

  uncork(index: number, onPop: () => void): void {
    const bottle = this.#bottles[index];
    const url = this.#projects[index]?.url ?? '';
    if (!bottle) return;
    bottle.uncork({ isSealed: !this.#found.has(url), onPop });
    this.#found.add(url);
    writeStored(BOTTLE_STORAGE_KEY, serializeFoundBottles(this.#found));
  }

  mouthPosition(index: number, target: THREE.Vector3): THREE.Vector3 {
    return this.#bottles[index]?.mouthPosition(target) ?? target;
  }

  groundPosition(index: number): THREE.Vector3 {
    return this.#bottles[index]?.group.position.clone() ?? new THREE.Vector3();
  }

  #rock(elapsed: number): void {
    for (const bottle of this.#bottles) bottle.rock(elapsed);
  }
}
