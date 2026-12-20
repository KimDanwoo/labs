import {
  type Point,
  RESPAWN_POINTS,
  respawnPosition,
} from '../../src/views/drive/lib/engine/game/world/layout/islandLayout';

const ARRIVAL_GARDEN = {
  glades: [
    [-2.6, -2.8],
    [-4.4, 1.6],
    [1.2, -5.6],
    [5.8, -6],
    [-1.2, 4.6],
    [4.2, 5],
    [10, -5.4],
    [9.4, 5.2],
  ],
  palms: [
    [-4.8, -3.4],
    [-5.4, 1.4],
  ],
  rocks: [
    [-7.2, -2.4],
    [-6.6, 3.6],
    [-3.8, 5.8],
  ],
  ferns: [
    [-5, -4.4],
    [-5, -0.6],
    [-4.2, 2.8],
    [-2.6, 4.6],
    [0.6, 5.6],
    [3.9, 5],
    [-1, 7.4],
  ],
  monsteras: [
    [-5.3, -3.1],
    [5.2, -4.6],
    [7, 4.8],
    [10.2, 5.4],
  ],
  bushes: [
    [8.2, -5.2],
    [12, -6.4],
  ],
  flowers: [
    [-2, -1.8],
    [-2.8, 0.8],
    [-1.2, 2.8],
    [1.8, -3.4],
    [3.2, 3.2],
    [0.4, -4.4],
    [4.5, -3.6],
    [6, 3.8],
    [-4, -1],
    [8.5, 3.6],
    [9.5, -3.8],
    [2, 4.4],
    [-3.4, 3.4],
    [6.8, -5.8],
    [11, 4.4],
    [13, -3.6],
    [-0.6, -6.6],
    [3.6, -5.4],
  ],
} as const satisfies Record<string, readonly Point[]>;

export function arrivalGarden(kind: keyof typeof ARRIVAL_GARDEN): Point[] {
  const [x, z] = respawnPosition(RESPAWN_POINTS.beachStart);
  return ARRIVAL_GARDEN[kind].map(([offsetX, offsetZ]): Point => [x + offsetX, z + offsetZ]);
}

const ARRIVAL_LANE = { length: 45, clearance: 2.8 } as const;
const ARRIVAL_GARDEN_RADIUS = 7;

export function isOutsideArrivalGarden([x, z]: Point): boolean {
  const [startX, startZ] = respawnPosition(RESPAWN_POINTS.beachStart);
  return Math.hypot(x - startX, z - startZ) > ARRIVAL_GARDEN_RADIUS;
}

export function isOffArrivalLane([x, z]: Point): boolean {
  const { rotation } = RESPAWN_POINTS.beachStart;
  const [startX, startZ] = respawnPosition(RESPAWN_POINTS.beachStart);
  const heading: Point = [Math.cos(rotation), -Math.sin(rotation)];
  const along = (x - startX) * heading[0] + (z - startZ) * heading[1];
  const reached = Math.min(ARRIVAL_LANE.length, Math.max(0, along));
  const distance = Math.hypot(x - startX - heading[0] * reached, z - startZ - heading[1] * reached);
  return distance > ARRIVAL_LANE.clearance;
}
