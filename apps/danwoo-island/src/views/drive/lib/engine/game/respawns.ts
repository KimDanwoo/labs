import * as THREE from 'three/webgpu';

import { ISLAND_PLACES, type IslandPlace, STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import {
  arrivalCandidates,
  type LabelledSpot,
  nearestSpot,
  placeTarget,
  type Pose,
  type Target,
  unreachablePoints,
  unresolvedPlaces,
} from '@views/drive/lib/engine/game/respawnAim';
import {
  RESPAWN_POINTS,
  type RespawnPoint,
  respawnPosition,
} from '@views/drive/lib/engine/game/world/layout/islandLayout';

interface Respawn {
  name: string;
  position: THREE.Vector3;
  rotation: number;
}

const SPAWN_HEIGHT = 4;

function posedRespawn(name: string, { x, z, rotation }: Pose): Respawn {
  return { name, position: new THREE.Vector3(x, SPAWN_HEIGHT, z), rotation };
}

function placedRespawn(name: string, point: RespawnPoint): Respawn {
  const [x, z] = respawnPosition(point);
  return posedRespawn(name, { x, z, rotation: point.rotation });
}

function landmarkTarget({ landmark }: IslandPlace): Target | undefined {
  if (!landmark) return undefined;
  const [x, z] = respawnPosition({ ...landmark, rotation: 0 });
  return { x, z, radius: landmark.radius, standoff: landmark.standoff };
}

function targetSource(place: IslandPlace): Parameters<typeof placeTarget>[0] {
  const { respawnName: name, pointKey, pointText, standoff } = place;
  return { name, pointKey, pointText, standoff, landmark: landmarkTarget(place) };
}

export class Respawns {
  readonly #items = new Map<string, Respawn>();
  readonly #arrivals = new Map<string, Respawn>();
  readonly #targets = new Map<string, Target>();
  readonly #candidates = new Map<string, Pose[]>();
  #points: readonly LabelledSpot[] = [];
  readonly #defaultName: string;

  constructor(defaultName = 'landing') {
    this.#defaultName = defaultName;
    for (const [name, point] of Object.entries(RESPAWN_POINTS)) this.#items.set(name, placedRespawn(name, point));
  }

  getByName(name: string): Respawn {
    const respawn = this.#items.get(name);
    if (!respawn) throw new Error(`Unknown respawn ${name}`);
    return respawn;
  }

  aimArrivals(points: readonly LabelledSpot[]): void {
    this.#points = points;
    for (const place of ISLAND_PLACES) {
      const name = place.respawnName;
      const { position, rotation } = this.getByName(name);
      const respawn = { x: position.x, z: position.z, rotation };
      const target = placeTarget(targetSource(place), respawn, points);
      if (!target) continue;
      const candidates = arrivalCandidates(respawn, target, place.approach);
      const [preferred = respawn] = candidates;
      this.#targets.set(name, target);
      this.#candidates.set(name, candidates);
      this.#arrivals.set(name, posedRespawn(name, preferred));
    }
    const missing = unresolvedPlaces(STAMP_PLACES.map(targetSource), points);
    const shouldFail = missing.length > 0 && process.env.NODE_ENV === 'development';
    if (shouldFail) throw new Error(`도장 표식을 찾지 못한 장소: ${missing.join(', ')}`);
  }

  clearArrivals(isClear: (pose: Pose) => boolean): void {
    for (const [name, candidates] of this.#candidates) {
      const clear = candidates.find(isClear);
      if (clear) this.#arrivals.set(name, posedRespawn(name, clear));
    }
    const unreachable = this.unreachablePoints(isClear);
    const shouldReport = unreachable.length > 0 && process.env.NODE_ENV === 'development';
    if (shouldReport) reportError(new Error(`차가 닿을 빈자리가 없는 점: ${unreachable.join(', ')}`));
  }

  unreachablePoints(isClear: (pose: Pose) => boolean): string[] {
    return unreachablePoints(this.#points, isClear).map(({ text }) => text);
  }

  getArrival(name: string): Respawn {
    return this.#arrivals.get(name) ?? this.getByName(name);
  }

  getTarget(name: string): Target | null {
    return this.#targets.get(name) ?? null;
  }

  getDefault(): Respawn {
    return this.getByName(this.#defaultName);
  }

  getClosest(position: THREE.Vector3): Respawn {
    const spots = [...this.#items.values()].map(({ name, position: at }) => ({ name, x: at.x, z: at.z }));
    const closest = nearestSpot(position, spots);
    if (!closest) throw new Error('No respawns loaded');
    return this.getArrival(closest.name);
  }
}
