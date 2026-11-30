import { SCENIC_PLACES } from '@views/walk/model/world/scenicPlaces';
import { REGION, type Gate, type Point, type Region, type World } from '@views/walk/model/world/world';

interface ScenicConnection {
  image: string;
  entry: Point;
  path: Point[];
  exit: Gate;
  origin: Region;
  originLabel: string;
  originSpawn: Point;
}

const CONNECTIONS = {
  [REGION.busStop]: {
    image: 'bus-stop',
    entry: { x: 60, z: 52 },
    path: [
      { x: 50, z: 57 },
      { x: 42, z: 62 },
    ],
    exit: { edge: 'top', boundary: 45, center: { x: 61, z: 44 }, lateralRange: [56, 64], extent: 3 },
    origin: REGION.village,
    originLabel: '논길',
    originSpawn: { x: 46, z: 89 },
  },
  [REGION.platform]: {
    image: 'wooden-platform',
    entry: { x: 44, z: 87 },
    path: [
      { x: 44, z: 78 },
      { x: 49, z: 68 },
    ],
    exit: { edge: 'bottom', boundary: 96, center: { x: 45, z: 97 }, lateralRange: [32, 65] },
    origin: REGION.village,
    originLabel: '논길',
    originSpawn: { x: 30, z: 47 },
  },
  [REGION.shallows]: {
    image: 'shallows',
    entry: { x: 31, z: 89 },
    path: [
      { x: 31, z: 80 },
      { x: 40, z: 76 },
    ],
    exit: { edge: 'bottom', boundary: 96, center: { x: 30, z: 97 }, lateralRange: [12, 47] },
    origin: REGION.river,
    originLabel: '물소리 다리',
    originSpawn: { x: 20, z: 88 },
  },
  [REGION.hill]: {
    image: 'persimmon-hill',
    entry: { x: 45, z: 88 },
    path: [
      { x: 43, z: 76 },
      { x: 46, z: 66 },
      { x: 53, z: 60 },
    ],
    exit: { edge: 'bottom', boundary: 96, center: { x: 45, z: 97 }, lateralRange: [31, 61] },
    origin: REGION.forest,
    originLabel: '산길',
    originSpawn: { x: 82, z: 72 },
  },
  [REGION.lighthouse]: {
    image: 'lighthouse',
    entry: { x: 49, z: 89 },
    path: [
      { x: 47, z: 78 },
      { x: 44, z: 66 },
      { x: 49, z: 54 },
      { x: 59, z: 46 },
    ],
    exit: { edge: 'bottom', boundary: 96, center: { x: 50, z: 97 }, lateralRange: [29, 68] },
    origin: REGION.coast,
    originLabel: '바닷길',
    originSpawn: { x: 92, z: 76 },
  },
} satisfies Record<(typeof SCENIC_PLACES)[number]['region'], ScenicConnection>;

const TRAIL_WIDTH = 4;

function makeWorld(place: (typeof SCENIC_PLACES)[number]): World {
  const link = CONNECTIONS[place.region];
  const nodes = [
    { id: 'back', ...link.exit.center },
    { id: 'entry', ...link.entry },
    ...link.path.map((point, index) => ({ id: `path-${index}`, ...point })),
    { id: place.id, x: place.x, z: place.z },
  ];
  return {
    image: `/art/${link.image}.webp`,
    name: place.name,
    nodes,
    routes: nodes.slice(1).map((next, index) => ({ a: nodes[index]!.id, b: next.id, width: TRAIL_WIDTH })),
    portals: [{ node: 'back', to: link.origin, spawn: link.originSpawn, label: link.originLabel, gate: link.exit }],
  };
}

export const SCENIC_WORLDS = {
  [REGION.busStop]: makeWorld(SCENIC_PLACES[0]),
  [REGION.platform]: makeWorld(SCENIC_PLACES[1]),
  [REGION.shallows]: makeWorld(SCENIC_PLACES[2]),
  [REGION.hill]: makeWorld(SCENIC_PLACES[3]),
  [REGION.lighthouse]: makeWorld(SCENIC_PLACES[4]),
};

function branch(
  place: (typeof SCENIC_PLACES)[number],
  from: string,
  gate: Gate,
): Pick<World, 'nodes' | 'routes' | 'portals'> {
  const id = `toward-${place.id}`;
  return {
    nodes: [{ id, ...gate.center }],
    routes: [{ a: from, b: id, width: TRAIL_WIDTH }],
    portals: [{ node: id, to: place.region, spawn: CONNECTIONS[place.region].entry, label: place.short, gate }],
  };
}

const busStop = branch(SCENIC_PLACES[0], 'bottom', {
  edge: 'left',
  boundary: 42.4,
  center: { x: 42, z: 90 },
  lateralRange: [87, 92],
  extent: 3,
});
const platform = branch(SCENIC_PLACES[1], 'left', {
  edge: 'top',
  boundary: 42.7,
  center: { x: 27.7, z: 42.5 },
  lateralRange: [26.6, 28.6],
  extent: 1.8,
});

export const SCENIC_EXITS = {
  village: {
    nodes: [...busStop.nodes, ...platform.nodes],
    routes: [...busStop.routes, ...platform.routes],
    portals: [...busStop.portals, ...platform.portals],
  },
  river: branch(SCENIC_PLACES[2], 'picnic', {
    edge: 'bottom',
    boundary: 91.8,
    center: { x: 19, z: 92.2 },
    lateralRange: [17, 22],
    extent: 3,
  }),
  forest: branch(SCENIC_PLACES[3], 'right', {
    edge: 'right',
    boundary: 87.8,
    center: { x: 88.5, z: 73 },
    lateralRange: [69, 77],
    extent: 3,
  }),
  coast: branch(SCENIC_PLACES[4], 'end', {
    edge: 'right',
    boundary: 97,
    center: { x: 97.5, z: 76 },
    lateralRange: [68, 79],
  }),
};
