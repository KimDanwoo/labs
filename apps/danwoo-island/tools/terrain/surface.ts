import {
  AREA_ANCHORS,
  type Point,
  RESPAWN_POINTS,
  respawnPosition,
} from '../../src/views/drive/lib/engine/game/world/layout/islandLayout';
import {
  boxDistance,
  landDistance,
  objectDistance,
  smoothstep,
  trackClearance,
  trailDistance,
  zoneBox,
} from './fields';
import { GLADE_RADIUS, gladeDistance, GROVE_RADIUS, groveDistance } from './groves';
import { ragged, valueNoise } from './noise';

const BEACH = { inland: 1.5, offshore: -4 } as const;
const GRASS = { coast: 2, trackClearance: 3, padClearance: 2.5, edge: 1.5 } as const;
const GROVE_FLOOR = 3;
const GROVE_EDGE = { cell: 6, reach: 3 } as const;
const CLEARING_EDGE = { cell: 7, reach: 2.5 } as const;
const TUFTS = { cell: 9, from: 0.68, to: 0.74 } as const;
const GLADE_EDGE = { cell: 4, reach: 1.5 } as const;
const GLADE_FRINGE = 1.5;
const TRAIL = { clearance: 1.6, edge: 1.2 } as const;
const TRAIL_EDGE = { cell: 3, reach: 0.6 } as const;
const PAVED = { shoulder: 2.5, edge: 1.5 } as const;
const PLAZA = { clearance: 4.6, edge: 1.4 } as const;
const MEADOW = zoneBox(AREA_ANCHORS.career.placed, AREA_ANCHORS.career.bounds);
const MEADOW_FRINGE = 3;
const PLAZA_ARRIVALS = [
  RESPAWN_POINTS.projects,
  RESPAWN_POINTS.career,
  RESPAWN_POINTS.behindTheScene,
  RESPAWN_POINTS.lab,
  RESPAWN_POINTS.social,
  RESPAWN_POINTS.achievements,
].map(respawnPosition);

function plazaDistance([x, z]: Point): number {
  return Math.min(...PLAZA_ARRIVALS.map(([plazaX, plazaZ]) => Math.hypot(x - plazaX, z - plazaZ)));
}

function grassCover(point: Point, land: number): number {
  const coast = smoothstep(GRASS.coast, GRASS.coast + GRASS.edge, land);
  const groveEdge = groveDistance(point) + ragged(point, GROVE_EDGE);
  const grove = smoothstep(GROVE_RADIUS + GROVE_FLOOR, GROVE_RADIUS, groveEdge);
  const tufts = smoothstep(TUFTS.from, TUFTS.to, valueNoise(point, TUFTS.cell));
  const gladeEdge = gladeDistance(point) + ragged(point, GLADE_EDGE);
  const glade = smoothstep(GLADE_RADIUS + GLADE_FRINGE, GLADE_RADIUS, gladeEdge);
  const meadowEdge = boxDistance(point, ...MEADOW) + ragged(point, CLEARING_EDGE);
  const meadow = smoothstep(MEADOW_FRINGE, 0, meadowEdge);
  return Math.max(grove, glade, tufts, meadow) * coast;
}

export interface TerrainSample {
  readonly paved: number;
  readonly grass: number;
  readonly depth: number;
}

export function sampleTerrain(point: Point): TerrainSample {
  const land = landDistance(point);
  const track = trackClearance(point);
  const depth = smoothstep(BEACH.inland, BEACH.offshore, land);
  const paved = land > 0 ? smoothstep(PAVED.shoulder + PAVED.edge, PAVED.shoulder, track) : 0;
  const grass =
    grassCover(point, land) *
    smoothstep(GRASS.trackClearance, GRASS.trackClearance + GRASS.edge, track) *
    smoothstep(TRAIL.clearance, TRAIL.clearance + TRAIL.edge, trailDistance(point) + ragged(point, TRAIL_EDGE)) *
    smoothstep(
      GRASS.padClearance,
      GRASS.padClearance + GRASS.edge,
      objectDistance(point) + ragged(point, CLEARING_EDGE),
    ) *
    smoothstep(PLAZA.clearance, PLAZA.clearance + PLAZA.edge, plazaDistance(point) + ragged(point, CLEARING_EDGE));
  return { paved, grass, depth };
}
