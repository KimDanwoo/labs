import content from '../../src/views/drive/lib/engine/data/danwoo';
import {
  AREA_ANCHORS,
  BOTTLE_SPOTS,
  BRIDGES,
  INTRO_RING,
  introRingCenter,
  PONDS,
  RESPAWN_POINTS,
  respawnPosition,
  WORLD_SIZE,
  type AreaKey,
  type BridgeSpan,
  type Point,
  type RespawnPoint,
} from '../../src/views/drive/lib/engine/game/world/layout/islandLayout';
import { ISLAND_SCATTER } from '../../src/views/drive/lib/engine/game/world/layout/islandScatter';
import { boxDistance, bridgeDistance, landDistance, trackClearance, zoneBox } from './fields';

type Box = readonly [from: Point, to: Point];

const STEP = 1;
const ENTRY_MARGIN = 5;
const TRACK_ROOM = 5;
const ZONE_GAP = 15;
const CIRCUIT_GAP = 5;
const POND_TRACK_ROOM = 3;
const BRIDGE_SAMPLES = 10;
const BRIDGE_WET_SHARE = 0.4;
const RESPAWN_SHORE = 6;
const RESPAWN_TRACK_ROOM = 2;
const RESPAWN_PROP_ROOM = 3;
const BOTTLE_SHORE = { from: -1.5, to: 0.5 } as const;
const BOTTLE_TRACK_ROOM = 8;
const BOTTLE_REACH = 2.5;
const BRIDGE_HALF_WIDTH = 2.5;
const HALF_WORLD = WORLD_SIZE / 2;

const zones = Object.entries(AREA_ANCHORS) as [AreaKey, (typeof AREA_ANCHORS)[AreaKey]][];
const STANDING = ['palms', 'jungle', 'rocks', 'lights', 'lanterns', 'crates'] as const;
const [ringX, ringZ] = introRingCenter();
const isStartGarden = ([x, z]: Point): boolean => Math.hypot(x - ringX, z - ringZ) <= INTRO_RING.radius;
const props = STANDING.flatMap((kind) => ISLAND_SCATTER[kind].map(([x, z]): Point => [x, z])).filter(
  (point) => !isStartGarden(point),
);

const grown = ([from, to]: Box, margin: number): Box => [
  [from[0] - margin, from[1] - margin],
  [to[0] + margin, to[1] + margin],
];

const isInside = (point: Point, [from, to]: Box): boolean => boxDistance(point, from, to) < 0;

const gapBetween = ([aFrom, aTo]: Box, [bFrom, bTo]: Box): number =>
  Math.hypot(Math.max(0, aFrom[0] - bTo[0], bFrom[0] - aTo[0]), Math.max(0, aFrom[1] - bTo[1], bFrom[1] - aTo[1]));

const overlaps = ([aFrom, aTo]: Box, [bFrom, bTo]: Box): boolean =>
  aFrom[0] < bTo[0] && bFrom[0] < aTo[0] && aFrom[1] < bTo[1] && bFrom[1] < aTo[1];

function cells([from, to]: Box): Point[] {
  const points: Point[] = [];
  for (let x = from[0]; x <= to[0]; x += STEP) for (let z = from[1]; z <= to[1]; z += STEP) points.push([x, z]);
  return points;
}

const wetCells = (box: Box): number => cells(box).filter((point) => landDistance(point) < 0).length;
const propsIn = (box: Box): number => props.filter((point) => isInside(point, box)).length;
const touchesTrack = (box: Box): boolean => cells(box).some((point) => trackClearance(point) < TRACK_ROOM);

function bridgeSamples({ from, to }: BridgeSpan): Point[] {
  return Array.from({ length: BRIDGE_SAMPLES + 1 }, (_, index): Point => {
    const along = index / BRIDGE_SAMPLES;
    return [from[0] + (to[0] - from[0]) * along, from[1] + (to[1] - from[1]) * along];
  });
}

function zoneProblems(name: AreaKey): string[] {
  const { placed, bounds } = AREA_ANCHORS[name];
  const box = zoneBox(placed, bounds);
  const wet = wetCells(grown(box, ENTRY_MARGIN));
  const isOverlappingTrack = name !== 'circuit' && touchesTrack(box);
  return [
    wet > 0 ? `${name}: 둘레 ${ENTRY_MARGIN}m 안에 물 ${wet}칸` : '',
    propsIn(box) > 0 ? `${name}: 구역 안에 소품 ${propsIn(box)}개` : '',
    isOverlappingTrack ? `${name}: 트랙과 겹침` : '',
  ];
}

function runUpProblems(name: AreaKey): string[] {
  const { placed, runUp } = AREA_ANCHORS[name];
  if (!runUp) return [];
  const box = zoneBox(placed, runUp);
  const blockers = zones.filter(
    ([other, anchor]) => other !== name && overlaps(box, zoneBox(anchor.placed, anchor.bounds)),
  );
  const bridges = BRIDGES.filter((bridge) => bridgeSamples(bridge).some((point) => isInside(point, box)));
  return [
    wetCells(box) > 0 ? `${name}: 도움닫기에 물 ${wetCells(box)}칸` : '',
    propsIn(box) > 0 ? `${name}: 도움닫기에 소품 ${propsIn(box)}개` : '',
    touchesTrack(box) ? `${name}: 도움닫기가 트랙과 겹침` : '',
    ...blockers.map(([other]) => `${name}: 도움닫기를 ${other}가 막음`),
    ...bridges.map(({ from }) => `${name}: 도움닫기에 다리 [${from.join(', ')}]`),
  ];
}

function respawnProblems(name: string, respawn: RespawnPoint): string[] {
  const point = respawnPosition(respawn);
  const intruded = zones.filter(
    ([other, anchor]) => other !== respawn.area && isInside(point, zoneBox(anchor.placed, anchor.bounds)),
  );
  const nearestProp = Math.min(...props.map(([x, z]) => Math.hypot(point[0] - x, point[1] - z)));
  const isRespawnOnTrack = respawn.area !== 'circuit' && trackClearance(point) < RESPAWN_TRACK_ROOM;
  return [
    landDistance(point) < RESPAWN_SHORE ? `리스폰 ${name}: 물가 ${RESPAWN_SHORE}m 안` : '',
    isRespawnOnTrack ? `리스폰 ${name}: 트랙 위` : '',
    nearestProp < RESPAWN_PROP_ROOM ? `리스폰 ${name}: 소품이 ${nearestProp.toFixed(1)}m 앞` : '',
    ...intruded.map(([other]) => `리스폰 ${name}: ${other} 구역 안`),
  ];
}

function spacingProblems(): string[] {
  return zones.flatMap(([name, anchor], index) =>
    zones.slice(index + 1).flatMap(([other, otherAnchor]) => {
      const gap = gapBetween(zoneBox(anchor.placed, anchor.bounds), zoneBox(otherAnchor.placed, otherAnchor.bounds));
      const isCircuitPair = name === 'circuit' || other === 'circuit';
      const wanted = isCircuitPair ? CIRCUIT_GAP : ZONE_GAP;
      return gap < wanted ? [`${name}↔${other}: 간격 ${gap.toFixed(1)}m (최소 ${wanted}m)`] : [];
    }),
  );
}

function pondProblems(): string[] {
  return PONDS.filter(({ center, radius }) => trackClearance(center) < radius + POND_TRACK_ROOM).map(
    ({ center }) => `연못 [${center.join(', ')}]: 트랙에서 ${POND_TRACK_ROOM}m 안`,
  );
}

function bridgeProblems(): string[] {
  const wetShare = (bridge: BridgeSpan): number =>
    bridgeSamples(bridge).filter((point) => landDistance(point) < 0).length / (BRIDGE_SAMPLES + 1);
  return BRIDGES.filter((bridge) => wetShare(bridge) < BRIDGE_WET_SHARE).map(
    (bridge) =>
      `다리 [${bridge.from.join(', ')}]→[${bridge.to.join(', ')}]: 물 위 구간이 ${Math.round(wetShare(bridge) * 100)}%뿐`,
  );
}

const cellKey = ([x, z]: Point): string => `${Math.round(x)},${Math.round(z)}`;
const isPassable = (point: Point): boolean => landDistance(point) >= 0 || bridgeDistance(point) < BRIDGE_HALF_WIDTH;
const isInWorld = ([x, z]: Point): boolean => Math.abs(x) <= HALF_WORLD && Math.abs(z) <= HALF_WORLD;

function reachableCells(start: Point): Set<string> {
  const first: Point = [Math.round(start[0]), Math.round(start[1])];
  const reached = new Set([cellKey(first)]);
  const queue: Point[] = [first];
  for (let cell = queue.shift(); cell; cell = queue.shift()) {
    const [x, z] = cell;
    const neighbours: Point[] = [
      [x + STEP, z],
      [x - STEP, z],
      [x, z + STEP],
      [x, z - STEP],
    ];
    for (const next of neighbours) {
      const isOpen = isInWorld(next) && !reached.has(cellKey(next)) && isPassable(next);
      if (!isOpen) continue;
      reached.add(cellKey(next));
      queue.push(next);
    }
  }
  return reached;
}

function isNearReached([x, z]: Point, reached: Set<string>): boolean {
  return cells([
    [x - BOTTLE_REACH, z - BOTTLE_REACH],
    [x + BOTTLE_REACH, z + BOTTLE_REACH],
  ]).some((cell) => reached.has(cellKey(cell)));
}

function reachProblems(): string[] {
  const reached = reachableCells(respawnPosition(RESPAWN_POINTS.beachStart));
  const respawns = Object.entries(RESPAWN_POINTS)
    .filter(([, respawn]) => !reached.has(cellKey(respawnPosition(respawn))))
    .map(([name]) => `리스폰 ${name}: 출발점에서 닿지 않음`);
  const bottles = BOTTLE_SPOTS.filter((spot) => !isNearReached(spot, reached)).map(
    (spot) => `유리병 [${spot.join(', ')}]: 출발점에서 닿지 않음`,
  );
  return [...respawns, ...bottles];
}

function bottleProblems(): string[] {
  const isOffShore = (spot: Point): boolean =>
    landDistance(spot) < BOTTLE_SHORE.from || landDistance(spot) > BOTTLE_SHORE.to;
  return [
    ...BOTTLE_SPOTS.filter(isOffShore).map(
      (spot) => `유리병 [${spot.join(', ')}]: 물가가 아님 (${landDistance(spot).toFixed(1)}m)`,
    ),
    ...BOTTLE_SPOTS.filter((spot) => trackClearance(spot) < BOTTLE_TRACK_ROOM).map(
      (spot) => `유리병 [${spot.join(', ')}]: 트랙에서 ${BOTTLE_TRACK_ROOM}m 안`,
    ),
    BOTTLE_SPOTS.length < content.projects.length
      ? `유리병 ${BOTTLE_SPOTS.length}개 < 프로젝트 ${content.projects.length}개`
      : '',
  ];
}

function layoutProblems(): string[] {
  return [
    ...zones.flatMap(([name]) => [...zoneProblems(name), ...runUpProblems(name)]),
    ...Object.entries(RESPAWN_POINTS).flatMap(([name, respawn]) => respawnProblems(name, respawn)),
    ...spacingProblems(),
    ...pondProblems(),
    ...bridgeProblems(),
    ...bottleProblems(),
    ...reachProblems(),
  ].filter(Boolean);
}

const problems = layoutProblems();
process.stdout.write(problems.length ? `${problems.join('\n')}\n` : '배치 문제 없음\n');
process.exitCode = problems.length ? 1 : 0;
