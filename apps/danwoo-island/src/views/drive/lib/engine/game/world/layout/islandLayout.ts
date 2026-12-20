export type Point = readonly [x: number, z: number];

export type AreaKey =
  'achievements' | 'beachGoal' | 'behindTheScene' | 'career' | 'circuit' | 'lab' | 'landing' | 'projects' | 'social';

interface IslandShape {
  readonly name: string;
  readonly outline: readonly Point[];
}

export interface BridgeSpan {
  readonly from: Point;
  readonly to: Point;
  readonly width: number;
}

export type Bounds = readonly [minX: number, minZ: number, maxX: number, maxZ: number];

interface AreaAnchor {
  readonly original: Point;
  readonly placed: Point;
  readonly bounds: Bounds;
  readonly runUp?: Bounds;
  readonly rotation?: number;
}

export const WORLD_SIZE = 192;

export const TRACK = {
  width: 10,
  centerline: [
    [52, 40],
    [52, 20],
    [52, 0],
    [51, -20],
    [53, -40],
    [56, -58],
    [62, -70],
    [71, -74],
    [79, -69],
    [82, -56],
    [81, -40],
    [80, -20],
    [80, 0],
    [81, 20],
    [80, 38],
    [79.5, 54],
    [75, 64],
    [66, 67.5],
    [57, 64.5],
    [52.5, 56],
  ],
  waterJump: { from: [72, -15], to: [94, -12] },
  kickers: [
    [52, -30],
    [81, -42],
  ],
} as const satisfies {
  width: number;
  centerline: readonly Point[];
  waterJump: { from: Point; to: Point };
  kickers: readonly Point[];
};

export const ISLANDS: readonly IslandShape[] = [
  {
    name: 'circuit',
    outline: [
      [16, -68],
      [26, -67],
      [35, -71],
      [42, -80],
      [46, -88],
      [52.8, -93.2],
      [67.8, -92.2],
      [68.2, -93.8],
      [72.8, -93.8],
      [81.8, -85.8],
      [85.8, -85.2],
      [87.2, -83.2],
      [87.2, -80.8],
      [85.2, -79.8],
      [85.2, -78.2],
      [88.2, -73.8],
      [88.8, -68.2],
      [86.2, -64.8],
      [86.2, -62.8],
      [89.8, -62.2],
      [90.2, -59.8],
      [86.8, -60.2],
      [83.2, -58.8],
      [82.8, -55.8],
      [84.8, -52.2],
      [84.8, -46.8],
      [87.5, -40],
      [88, -30],
      [86.5, -22],
      [88.8, -15.8],
      [89.8, -10.2],
      [92.2, -5.8],
      [92.2, -0.8],
      [89.8, 4.2],
      [92.2, 12.2],
      [92.2, 17.2],
      [84.8, 22.8],
      [85.2, 29.2],
      [88, 34],
      [87.5, 39],
      [86.8, 43.8],
      [89.8, 47.8],
      [88.8, 53.8],
      [92.2, 60.8],
      [92.2, 68.8],
      [85.2, 66.2],
      [82.2, 68.2],
      [81.2, 72.2],
      [83.2, 75.2],
      [89.2, 76.2],
      [90.8, 85.2],
      [89.2, 86.2],
      [87.8, 91.2],
      [79.2, 92.8],
      [69.8, 92.2],
      [64.2, 93.8],
      [54.2, 93.2],
      [44.2, 88.8],
      [43.2, 87.2],
      [44.8, 83.2],
      [44.2, 81.2],
      [41.8, 79.8],
      [36.8, 79.2],
      [34.8, 74.2],
      [32.2, 73.2],
      [24, 74],
      [8, 60],
      [9.2, 52.8],
      [8.8, 37.2],
      [3.8, 20.2],
      [-2, 16],
      [-5, 6],
      [-5, -2],
      [-3, -11.8],
      [0.8, -13.2],
      [-0.2, -16.8],
      [-5.8, -21.8],
      [-6.8, -25.8],
      [-17.8, -36.8],
      [-22.8, -38.8],
      [-33.8, -39.2],
      [-36.8, -41.8],
      [-38.8, -41.8],
      [-44.2, -38.2],
      [-49.8, -38.8],
      [-60.8, -45.8],
      [-69.2, -56.2],
      [-69.8, -62.8],
      [-67.2, -66.8],
      [-67.2, -73.8],
      [-64.8, -80.2],
      [-57.2, -85.8],
      [-53.8, -91.2],
      [-50.2, -91.2],
      [-48.8, -89.2],
      [-46.8, -89.2],
      [-42.8, -91.8],
      [-30.8, -93.2],
      [-28.2, -91.8],
      [-21.2, -92.2],
      [-2.2, -89.8],
      [4, -84],
      [8, -74],
    ],
  },
  {
    name: 'beachGoal',
    outline: [
      [-83.8, -58.2],
      [-79.2, -58.2],
      [-75.8, -54.2],
      [-71.2, -52.2],
      [-66.8, -45.2],
      [-60.2, -39.8],
      [-57.2, -34.2],
      [-57.2, -31.2],
      [-60.8, -27.8],
      [-59.2, -9.2],
      [-61.2, -2.8],
      [-61.8, -1.2],
      [-67.2, 1.2],
      [-68.2, 3.2],
      [-67.8, 8.8],
      [-72.2, 11.2],
      [-74.2, 12.2],
      [-79.2, 10.2],
      [-84.2, 12.2],
      [-87.8, 11.2],
      [-93.2, -4.2],
      [-92.2, -10.8],
      [-93.8, -13.8],
      [-93.8, -18.8],
      [-91.2, -23.8],
      [-91.8, -34.8],
      [-88.8, -40.8],
      [-89.8, -49.8],
      [-86.2, -54.2],
      [-86.2, -56.8],
    ],
  },
  {
    name: 'plaza',
    outline: [
      [-32.8, -35.8],
      [-28.8, -35.8],
      [-23.8, -31.2],
      [-18.8, -30.2],
      [-16.8, -28.2],
      [-16.8, -25.2],
      [-3.8, -10.2],
      [-0.8, -4.2],
      [-3.8, 3.2],
      [-0.8, 6.8],
      [0.8, 16.2],
      [-0.2, 19.2],
      [-4.2, 23.8],
      [-11.8, 26.2],
      [-19.8, 34.2],
      [-28.2, 34.8],
      [-35.8, 32.2],
      [-43.2, 34.2],
      [-49.8, 34.2],
      [-51.8, 32.8],
      [-51.8, 29.2],
      [-53.8, 26.2],
      [-61.2, 24.8],
      [-64.8, 17.2],
      [-64.8, 13.8],
      [-58.2, 5.2],
      [-57.8, -2.8],
      [-55.8, -8.2],
      [-53.8, -10.2],
      [-53.8, -22.2],
      [-50.8, -25.8],
      [-50.8, -29.8],
      [-43.8, -34.2],
      [-36.8, -31.8],
    ],
  },
  {
    name: 'career',
    outline: [
      [-77.8, 19.2],
      [-73.8, 19.2],
      [-70.2, 21.2],
      [-59.8, 34.2],
      [-51.8, 39.2],
      [-49.2, 44.8],
      [-50.2, 53.2],
      [-54.2, 57.8],
      [-56.8, 63.8],
      [-62.2, 68.2],
      [-70.2, 68.2],
      [-81.2, 68.2],
      [-86.2, 64.8],
      [-90.2, 59.8],
      [-91.8, 55.8],
      [-92.8, 48.2],
      [-91.2, 38.8],
      [-91.8, 27.8],
      [-89.2, 22.8],
      [-85.8, 20.2],
      [-79.2, 20.2],
    ],
  },
  {
    name: 'landing',
    outline: [
      [-35.2, 55.8],
      [-29.2, 56.8],
      [-22.8, 62.2],
      [-18.2, 63.2],
      [-11.2, 62.8],
      [-4.2, 59.2],
      [-2.8, 56.8],
      [1.8, 56.8],
      [2.2, 58.2],
      [11.2, 57.8],
      [15.2, 64.2],
      [22.8, 66.8],
      [23.8, 72.8],
      [25.2, 73.8],
      [28.2, 81.8],
      [27.8, 85.8],
      [24.2, 89.2],
      [18.2, 91.8],
      [11.8, 91.8],
      [-1.2, 91.2],
      [-8.8, 93.2],
      [-20.2, 91.2],
      [-38.8, 91.8],
      [-48.2, 87.8],
      [-53.2, 81.8],
      [-55.8, 80.8],
      [-55.2, 75.2],
      [-51.2, 71.2],
      [-49.8, 65.8],
      [-45.8, 60.2],
      [-40.2, 59.2],
    ],
  },
];

export const BRIDGES: readonly BridgeSpan[] = [
  { from: [-80.5, 7], to: [-80.5, 17], width: 5 },
  { from: [-65.5, 25], to: [-55.5, 25], width: 5 },
  { from: [-54.8, 68.5], to: [-46.2, 73.5], width: 5 },
];

interface Waterway {
  readonly course: readonly Point[];
  readonly width: number;
}

export const RIVERS: readonly Waterway[] = [
  {
    width: 8,
    course: [
      [-98, 14],
      [-88, 12.5],
      [-80.5, 12],
      [-72, 12],
      [-64.5, 14.5],
      [-60.5, 21],
      [-60.5, 28],
      [-60, 34],
      [-57, 38.5],
      [-52, 39.5],
      [-47, 41.5],
    ],
  },
  {
    width: 4,
    course: [
      [-44, 53],
      [-46.5, 57],
      [-47, 63],
      [-48.5, 68],
    ],
  },
  {
    width: 6,
    course: [
      [-48.5, 68],
      [-50.5, 71],
      [-54, 77.5],
      [-56, 86],
      [-57, 98],
    ],
  },
];

export const TRAILS: readonly (readonly Point[])[] = [
  [
    [-75, -6],
    [-79, -1],
    [-80.5, 4],
  ],
  [
    [-80.5, 20],
    [-78.5, 24],
  ],
  [
    [-72, 27],
    [-68.5, 25],
  ],
  [
    [-52.5, 25],
    [-49.8, 22.5],
  ],
  [
    [-68.5, 25],
    [-66.5, 32],
    [-63, 43],
    [-59.5, 50],
  ],
  [
    [-59, 60],
    [-58.5, 64],
    [-57.4, 67],
  ],
  [
    [-43.6, 75],
    [-39, 74.5],
  ],
  [
    [22, -1],
    [8, 3],
    [-4, 4],
  ],
  [
    [24, -24],
    [26, -38],
  ],
  [
    [36, -4],
    [46, 12],
  ],
  [
    [-19, -69],
    [-23, -56],
    [-31, -45],
  ],
];

interface Pond {
  readonly center: Point;
  readonly radius: number;
}

export const PONDS: readonly Pond[] = [
  { center: [-17, 20], radius: 6 },
  { center: [-82, 54], radius: 4.5 },
  { center: [-78, -44], radius: 4.5 },
  { center: [18, 40], radius: 5 },
  { center: [72, 84], radius: 4.5 },
  { center: [-40, -62], radius: 7 },
  { center: [-6, -62], radius: 6 },
  { center: [6, -47], radius: 5.5 },
];

interface Lagoon {
  readonly center: Point;
  readonly radii: Point;
}

export const LAGOON: Lagoon = { center: [-32, 46], radii: [17, 11] };

export interface RespawnPoint {
  readonly area: AreaKey;
  readonly offset: Point;
  readonly rotation: number;
}

export const RESPAWN_POINTS = {
  achievements: { area: 'achievements', offset: [-2, -10.5], rotation: -1.57 },
  beachStart: { area: 'landing', offset: [-9.05, 5.53], rotation: 2.615 },
  behindTheScene: { area: 'behindTheScene', offset: [-1.8, -0.2], rotation: -0.19 },
  bonfire: { area: 'landing', offset: [4.9, 5.7], rotation: -2.2 },
  beachGoal: { area: 'beachGoal', offset: [9.5, 1.75], rotation: 3.14 },
  career: { area: 'career', offset: [0, 11.4], rotation: 1.57 },
  circuit: { area: 'circuit', offset: [0.7, 15.4], rotation: 0.04 },
  controls: { area: 'landing', offset: [-1, -6.5], rotation: 0 },
  ebbIslet: { area: 'landing', offset: [-9.05, 5.53], rotation: 2.615 },
  jukebox: { area: 'beachGoal', offset: [23.5, -12], rotation: 3.14 },
  lab: { area: 'lab', offset: [-7, 7], rotation: 1.57 },
  landing: { area: 'landing', offset: [-10.7, -0.5], rotation: -0.23 },
  projects: { area: 'projects', offset: [1, 7.7], rotation: 1.16 },
  social: { area: 'social', offset: [0, -11.5], rotation: -1.57 },
} as const satisfies Record<string, RespawnPoint>;

export const AREA_ANCHORS: Readonly<Record<AreaKey, AreaAnchor>> = {
  beachGoal: {
    original: [6.3, 66],
    placed: [-62, -19],
    bounds: [-21.5, -12.7, 20.2, 12.7],
    runUp: [-21.5, -1.7, 45, 5.3],
  },
  achievements: { original: [70.75, 8.9], placed: [27, -48], bounds: [-5, -7, 5, 7] },
  social: { original: [29, -25.2], placed: [-41, 18], bounds: [-8.8, -8.6, 11.6, 8.8] },
  projects: { original: [34.8, 9.9], placed: [-20, -80], bounds: [-4.6, -3.6, 5.6, 4.1] },
  lab: { original: [12.3, 15.55], placed: [-9.5, -3], bounds: [-4.5, -4.8, 4.5, 2.9] },
  career: { original: [26.3, -1.75], placed: [24, -12], bounds: [-14, -14, 14, 14] },
  behindTheScene: { original: [50.65, -11.3], placed: [36, 72], bounds: [-4.3, -5.8, 4.2, 5.8] },
  landing: { original: [50.2, 38.3], placed: [-28.5, 73], bounds: [-10.6, -10.1, 10.7, 9.8] },
  circuit: { original: [-11.3, -0.5], placed: [50.25, 22], bounds: [-20.5, -11.7, 16.4, 34.5] },
};

export const BOTTLE_SPOTS: readonly Point[] = [
  [-22, -92.5],
  [-45.5, -90.5],
  [-92, -30],
  [-74, 18.5],
  [-45, 90],
  [9.5, 92],
  [84, -86],
  [-32, 35.5],
];

export function respawnPosition({ area, offset }: RespawnPoint): Point {
  const { placed } = AREA_ANCHORS[area];
  return [placed[0] + offset[0], placed[1] + offset[1]];
}

export const EBB_ISLET = {
  islet: [-78, 85.5],
  shore: [-46.5, 85.5],
  shower: [-42.5, 85.5],
  valve: [-48.5, 81.5],
} as const satisfies Record<string, Point>;

export const INTRO_RING = { center: [-28.4, 73.5], radius: 3.5 } as const satisfies { center: Point; radius: number };

export function introRingCenter(): Point {
  return INTRO_RING.center;
}
