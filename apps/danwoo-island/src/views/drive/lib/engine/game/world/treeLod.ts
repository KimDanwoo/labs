import * as THREE from 'three/webgpu';

import { QUALITY, type QualityLevel } from '@views/drive/lib/engine/game/quality';

type Point = readonly [x: number, y: number, z: number];

const CORNERS = 3;
const AXES = 3;
export const UNDERSIDE_LIMIT: Record<QualityLevel, number> = { [QUALITY.high]: -0.92, [QUALITY.low]: -0.7 };
const OWN_ATTRIBUTES = new Set(['position', 'normal']);

interface Cluster {
  readonly sum: THREE.Vector3;
  readonly source: number;
  count: number;
}

export interface ClusterGrid {
  readonly cellSizes: readonly number[];
  readonly share: number;
  readonly slots: number;
}

type CellSizeOf = (slot: number) => number;

function pointAt(position: ArrayLike<number>, vertex: number): Point {
  const start = vertex * AXES;
  return [position[start] ?? 0, position[start + 1] ?? 0, position[start + 2] ?? 0];
}

export function faceNormalY([ax, ay, az]: Point, [bx, by, bz]: Point, [cx, cy, cz]: Point): number {
  const [ux, uy, uz] = [bx - ax, by - ay, bz - az];
  const [vx, vy, vz] = [cx - ax, cy - ay, cz - az];
  const normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx] as const;
  const length = Math.hypot(...normal);
  return length === 0 ? 0 : normal[1] / length;
}

export function withoutUndersides(index: ArrayLike<number>, position: ArrayLike<number>, limit: number): number[] {
  const kept: number[] = [];
  for (let corner = 0; corner + CORNERS <= index.length; corner += CORNERS) {
    const face = [index[corner] ?? 0, index[corner + 1] ?? 0, index[corner + 2] ?? 0] as const;
    const [a, b, c] = face;
    const normalY = faceNormalY(pointAt(position, a), pointAt(position, b), pointAt(position, c));
    if (normalY >= limit) kept.push(...face);
  }
  return kept;
}

function slotOf(geometry: THREE.BufferGeometry, vertex: number, slots: number): number {
  return Math.floor(geometry.getAttribute('uv').getX(vertex) * slots);
}

function clusterKey(geometry: THREE.BufferGeometry, vertex: number, slot: number, cellSize: number): string {
  const position = geometry.getAttribute('position');
  const cell = (axis: number): number => Math.floor(position.getComponent(vertex, axis) / cellSize);
  return `${cell(0)}:${cell(1)}:${cell(2)}:${slot}`;
}

interface Clustering {
  readonly clusters: readonly Cluster[];
  readonly clusterOf: ReadonlyMap<number, number>;
}

function clusterVertices(
  geometry: THREE.BufferGeometry,
  corners: readonly number[],
  { slots, cellSizeOf }: { slots: number; cellSizeOf: CellSizeOf },
): Clustering {
  const position = geometry.getAttribute('position');
  const clusters: Cluster[] = [];
  const idByKey = new Map<string, number>();
  const clusterOf = new Map<number, number>();
  const point = new THREE.Vector3();
  for (const vertex of corners) {
    if (clusterOf.has(vertex)) continue;
    const slot = slotOf(geometry, vertex, slots);
    const key = clusterKey(geometry, vertex, slot, cellSizeOf(slot));
    const id = idByKey.get(key) ?? clusters.push({ sum: new THREE.Vector3(), source: vertex, count: 0 }) - 1;
    idByKey.set(key, id);
    const cluster = clusters[id];
    if (!cluster) continue;
    cluster.sum.add(point.fromBufferAttribute(position, vertex));
    cluster.count += 1;
    clusterOf.set(vertex, id);
  }
  return { clusters, clusterOf };
}

interface CoarseFace {
  readonly corners: Point;
  readonly normal: THREE.Vector3;
}

function survivingFaces(
  geometry: THREE.BufferGeometry,
  corners: readonly number[],
  clusterOf: ReadonlyMap<number, number>,
): CoarseFace[] {
  const normal = geometry.getAttribute('normal');
  const faces = new Map<string, CoarseFace>();
  const sourceNormal = new THREE.Vector3();
  for (let corner = 0; corner + CORNERS <= corners.length; corner += CORNERS) {
    const source = corners.slice(corner, corner + CORNERS);
    const face = source.map((vertex) => clusterOf.get(vertex) ?? 0);
    const [a = 0, b = 0, c = 0] = face;
    const isCollapsed = new Set(face).size < CORNERS;
    if (isCollapsed) continue;
    const first = face.indexOf(Math.min(a, b, c));
    const key = [...face.slice(first), ...face.slice(0, first)].join(':');
    const known = faces.get(key) ?? { corners: [a, b, c], normal: new THREE.Vector3() };
    faces.set(key, known);
    if (normal) known.normal.add(sourceNormal.fromBufferAttribute(normal, source[0] ?? 0));
  }
  return [...faces.values()];
}

function cornersBySlot(
  geometry: THREE.BufferGeometry,
  corners: readonly number[],
  slots: number,
): Map<number, number[]> {
  const bySlot = new Map<number, number[]>();
  for (let corner = 0; corner + CORNERS <= corners.length; corner += CORNERS) {
    const face = corners.slice(corner, corner + CORNERS);
    const slot = slotOf(geometry, face[0] ?? 0, slots);
    const own = bySlot.get(slot) ?? [];
    own.push(...face);
    bySlot.set(slot, own);
  }
  return bySlot;
}

function slotCellSizes(geometry: THREE.BufferGeometry, corners: readonly number[], grid: ClusterGrid): CellSizeOf {
  const finest = Math.min(...grid.cellSizes);
  const coarsestFirst = [...grid.cellSizes].sort((a, b) => b - a);
  const sizes = new Map<number, number>();
  for (const [slot, own] of cornersBySlot(geometry, corners, grid.slots)) {
    const wanted = (own.length / CORNERS) * grid.share;
    const keeps = (cellSize: number): boolean => {
      const { clusterOf } = clusterVertices(geometry, own, { slots: grid.slots, cellSizeOf: () => cellSize });
      return survivingFaces(geometry, own, clusterOf).length >= wanted;
    };
    sizes.set(slot, coarsestFirst.find(keeps) ?? finest);
  }
  return (slot) => sizes.get(slot) ?? finest;
}

export function clusteredGeometry(geometry: THREE.BufferGeometry, grid: ClusterGrid): THREE.BufferGeometry {
  const { index } = geometry;
  if (!index) return geometry;
  const corners = Array.from(index.array);
  const cellSizeOf = slotCellSizes(geometry, corners, grid);
  const { clusters, clusterOf } = clusterVertices(geometry, corners, { slots: grid.slots, cellSizeOf });
  const faces = survivingFaces(geometry, corners, clusterOf);
  const centres = clusters.map(({ sum, count }) => sum.clone().divideScalar(count));
  const faceCorners = faces.flatMap(({ corners: face }) => face);
  const coarse = new THREE.BufferGeometry();
  const positions = faceCorners.flatMap((cluster) => centres[cluster]?.toArray() ?? [0, 0, 0]);
  coarse.setAttribute('position', new THREE.Float32BufferAttribute(positions, AXES));
  const normals = faces.flatMap(({ normal }) => {
    const unit = normal.normalize().toArray();
    return [...unit, ...unit, ...unit];
  });
  coarse.setAttribute('normal', new THREE.Float32BufferAttribute(normals, AXES));
  for (const [name, attribute] of Object.entries(geometry.attributes)) {
    if (OWN_ATTRIBUTES.has(name)) continue;
    const { itemSize } = attribute;
    const values = faceCorners.flatMap((cluster) => {
      const source = clusters[cluster]?.source ?? 0;
      return Array.from({ length: itemSize }, (_, component) => attribute.getComponent(source, component));
    });
    coarse.setAttribute(name, new THREE.Float32BufferAttribute(values, itemSize));
  }
  coarse.setIndex([...faceCorners.keys()]);
  coarse.computeBoundingBox();
  coarse.computeBoundingSphere();
  return coarse;
}
