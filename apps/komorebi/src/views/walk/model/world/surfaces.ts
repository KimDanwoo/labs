import type { Point, Region } from '@views/walk/model/world/world';

export const SURFACE = { dirt: 'dirt', stone: 'stone', wood: 'wood', sand: 'sand' } as const;
export type Surface = (typeof SURFACE)[keyof typeof SURFACE];

type Zone = { surface: Surface; minX: number; maxX: number; minZ: number; maxZ: number };

const SURFACES: Record<Region, { base: Surface; zones: Zone[] }> = {
  home: { base: SURFACE.wood, zones: [] },
  hallway: { base: SURFACE.wood, zones: [] },
  classroom: { base: SURFACE.wood, zones: [] },
  village: { base: SURFACE.dirt, zones: [{ surface: SURFACE.wood, minX: 80, maxX: 96, minZ: 37, maxZ: 46 }] },
  river: { base: SURFACE.dirt, zones: [{ surface: SURFACE.wood, minX: 25, maxX: 72, minZ: 41, maxZ: 55 }] },
  coast: { base: SURFACE.stone, zones: [] },
  forest: { base: SURFACE.stone, zones: [] },
  school: { base: SURFACE.sand, zones: [{ surface: SURFACE.dirt, minX: 40, maxX: 62, minZ: 88, maxZ: 100 }] },
  shops: { base: SURFACE.stone, zones: [] },
  'bus-stop': { base: SURFACE.stone, zones: [] },
  platform: { base: SURFACE.dirt, zones: [] },
  shallows: { base: SURFACE.sand, zones: [] },
  hill: { base: SURFACE.dirt, zones: [] },
  lighthouse: { base: SURFACE.stone, zones: [] },
};

export function surfaceAt(point: Point, region: Region): Surface {
  const { base, zones } = SURFACES[region];
  const zone = zones.find((z) => point.x >= z.minX && point.x <= z.maxX && point.z >= z.minZ && point.z <= z.maxZ);
  return zone?.surface ?? base;
}
