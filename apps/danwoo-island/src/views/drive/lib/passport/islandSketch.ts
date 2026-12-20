import { STAMP_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import {
  ISLANDS,
  type Point,
  RESPAWN_POINTS,
  respawnPosition,
} from '@views/drive/lib/engine/game/world/layout/islandLayout';

const SKETCH_MARGIN = 8;

export interface SketchSpot {
  readonly name: string;
  readonly label: string;
  readonly isCore: boolean;
  readonly x: number;
  readonly y: number;
}

export interface IslandSketch {
  readonly viewBox: string;
  readonly coasts: readonly string[];
  readonly spots: readonly SketchSpot[];
}

const isRespawnName = (name: string): name is keyof typeof RESPAWN_POINTS => Object.hasOwn(RESPAWN_POINTS, name);

const coastPath = (outline: readonly Point[]): string =>
  `M${outline.map(([x, z]) => `${x.toFixed(1)} ${z.toFixed(1)}`).join('L')}Z`;

function sketchViewBox(points: readonly Point[]): string {
  const xs = points.map(([x]) => x);
  const zs = points.map(([, z]) => z);
  const left = Math.min(...xs) - SKETCH_MARGIN;
  const top = Math.min(...zs) - SKETCH_MARGIN;
  const width = Math.max(...xs) + SKETCH_MARGIN - left;
  const height = Math.max(...zs) + SKETCH_MARGIN - top;
  return [left, top, width, height].map((value) => value.toFixed(1)).join(' ');
}

export function islandSketch(): IslandSketch {
  const spots = STAMP_PLACES.flatMap(({ respawnName, name, isCore, landmark }) => {
    if (!isRespawnName(respawnName)) return [];
    const [x, y] = respawnPosition(landmark ? { ...landmark, rotation: 0 } : RESPAWN_POINTS[respawnName]);
    return [{ name: respawnName, label: name, isCore: isCore ?? false, x, y }];
  });
  return {
    viewBox: sketchViewBox(ISLANDS.flatMap(({ outline }) => outline)),
    coasts: ISLANDS.map(({ outline }) => coastPath(outline)),
    spots,
  };
}

export const ISLAND_SKETCH = islandSketch();
