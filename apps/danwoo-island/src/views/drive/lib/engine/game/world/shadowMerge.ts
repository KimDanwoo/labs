import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three/webgpu';

import type { Events } from '@views/drive/lib/engine/game/events';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { cullCell } from '@views/drive/lib/engine/game/world/cullCells';

export const SHADOW_ONLY_LAYER = 2;
export const ISLAND_WIDE_CELL = 'islandWideCell';

const MATRIX_TOLERANCE = 1e-4;
const MIN_MEMBERS = 2;
const MAX_MERGED_VERTICES = 6000;
const TRIANGLE = 3;
const RIGID_PARTS = ['chassis', 'wheelCylinder'];
const SHADOW_SIDES: Record<THREE.Side, THREE.Side> = {
  [THREE.FrontSide]: THREE.BackSide,
  [THREE.BackSide]: THREE.FrontSide,
  [THREE.DoubleSide]: THREE.DoubleSide,
};

interface Baked {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.Material;
  readonly matrix: THREE.Matrix4;
}

export interface MergeContext {
  readonly scene: THREE.Scene;
  readonly ticker: { readonly events: Events<{ tick: [] }> };
  readonly movingVisuals: () => Iterable<THREE.Object3D>;
  readonly castsAtLevel: (mesh: THREE.Mesh) => boolean;
}

interface Cell {
  readonly frame: THREE.Object3D;
  readonly side: THREE.Side;
  members: THREE.Mesh[];
  baked: Baked[];
  merged: THREE.Mesh | null;
  isDirty: boolean;
}

const relative = new THREE.Matrix4();
const shadowMaterials = new Map<THREE.Side, THREE.Material>();

function soleMaterial({ material }: THREE.Mesh): THREE.Material {
  if (material instanceof Array) throw new Error('그림자 합치기는 재질이 하나인 메시만 받아요.');
  return material;
}

function shadowSide(material: THREE.Material): THREE.Side {
  return material.shadowSide ?? SHADOW_SIDES[material.side];
}

function hasShadowNodes(material: THREE.Material): boolean {
  if (!(material instanceof THREE.NodeMaterial)) return true;
  const nodes = [material.positionNode, material.colorNode, material.maskShadowNode, material.castShadowNode];
  return nodes.some((node) => node !== null && node !== undefined);
}

function hasShadowMaps(material: THREE.Material): boolean {
  const maps = ['map', 'alphaMap', 'displacementMap'].map((key) => Reflect.get(material, key));
  return maps.some((map) => map instanceof THREE.Texture);
}

function vertexCount({ index, attributes }: THREE.BufferGeometry): number {
  return index?.count ?? attributes.position?.count ?? 0;
}

function hasPlainGeometry({ geometry }: THREE.Mesh): boolean {
  const hasMorphs = Object.keys(geometry.morphAttributes).length > 0;
  const isPartial = geometry.drawRange.start !== 0 || Number.isFinite(geometry.drawRange.count);
  const isSmall = vertexCount(geometry) <= MAX_MERGED_VERTICES;
  return geometry.hasAttribute('position') && isSmall && !hasMorphs && !isPartial;
}

function isPlainCaster(mesh: THREE.Mesh): boolean {
  const { material } = mesh;
  const isSingleMesh = !(mesh instanceof THREE.InstancedMesh) && !(material instanceof Array);
  if (!isSingleMesh) return false;
  return hasPlainGeometry(mesh) && !hasShadowNodes(material) && !hasShadowMaps(material);
}

function relativeMatrix(frame: THREE.Object3D, mesh: THREE.Mesh, target: THREE.Matrix4): THREE.Matrix4 {
  target.copy(mesh.matrix);
  for (let node = mesh.parent; node && node !== frame; node = node.parent) target.premultiply(node.matrix);
  return target;
}

function isShownWithin(mesh: THREE.Mesh, frame: THREE.Object3D): boolean {
  const isHiddenBySelf = !mesh.visible && mesh.userData[ISLAND_WIDE_CELL] !== true;
  if (isHiddenBySelf) return false;
  for (let node = mesh.parent; node; node = node.parent) {
    if (!node.visible) return false;
    if (node === frame) return true;
  }
  return false;
}

function isInPlace({ mesh, matrix }: Baked, frame: THREE.Object3D): boolean {
  if (mesh.castShadow) return false;
  if (!isShownWithin(mesh, frame)) return false;
  const current = relativeMatrix(frame, mesh, relative).elements;
  return matrix.elements.every((value, index) => Math.abs(value - (current[index] ?? 0)) <= MATRIX_TOLERANCE);
}

function isUnchanged(baked: Baked, frame: THREE.Object3D): boolean {
  return baked.mesh.material === baked.material && isInPlace(baked, frame);
}

function fitsCell(mesh: THREE.Mesh, side: THREE.Side): boolean {
  return isPlainCaster(mesh) && shadowSide(soleMaterial(mesh)) === side;
}

function flipWinding(index: THREE.BufferAttribute): void {
  for (let first = 0; first < index.count; first += TRIANGLE) {
    const second = index.getX(first + 1);
    index.setX(first + 1, index.getX(first + 2));
    index.setX(first + 2, second);
  }
}

function bakedGeometry({ mesh, matrix }: Baked): THREE.BufferGeometry {
  const source = mesh.geometry;
  const position = source.getAttribute('position');
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', position.clone());
  const indices = source.index ? Array.from(source.index.array) : [...Array(position.count).keys()];
  geometry.setIndex(new THREE.Uint32BufferAttribute(indices, 1));
  geometry.applyMatrix4(matrix);
  const { index } = geometry;
  if (!index) return geometry;
  if (matrix.determinant() < 0) flipWinding(index);
  return geometry;
}

function shadowMaterial(side: THREE.Side): THREE.Material {
  const known = shadowMaterials.get(side);
  if (known) return known;
  const material = new THREE.MeshBasicNodeMaterial({ side, colorWrite: false, depthWrite: false });
  material.shadowSide = side;
  shadowMaterials.set(side, material);
  return material;
}

function mergedCaster(cell: Cell): THREE.Mesh | null {
  const parts = cell.baked.map(bakedGeometry);
  const geometry = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  if (!geometry) return null;
  geometry.computeBoundingSphere();
  const mesh = new THREE.Mesh(geometry, shadowMaterial(cell.side));
  mesh.name = 'shadowCasters';
  mesh.castShadow = true;
  mesh.layers.set(SHADOW_ONLY_LAYER);
  mesh.matrixAutoUpdate = false;
  mesh.onBeforeShadow = () => {
    if (!cell.isDirty) cell.isDirty = !cell.baked.every((baked) => isUnchanged(baked, cell.frame));
  };
  return mesh;
}

function rigidFrames({ scene, movingVisuals }: MergeContext): Set<THREE.Object3D> {
  const frames = new Set<THREE.Object3D>([scene, ...movingVisuals()]);
  scene.traverse((child) => {
    if (RIGID_PARTS.includes(child.name)) frames.add(child);
  });
  return frames;
}

export class ShadowMerge {
  readonly #cells: Cell[] = [];
  readonly #movers = new WeakSet<THREE.Mesh>();
  readonly #context: MergeContext;

  constructor(context: MergeContext) {
    this.#context = context;
    context.ticker.events.on('tick', () => this.#repair(), TICK_ORDER.lighting);
  }

  build(casters: readonly THREE.Mesh[]): void {
    this.#clear();
    const { scene } = this.#context;
    scene.updateMatrixWorld(true);
    const frames = rigidFrames(this.#context);
    const groups = new Map<string, Cell>();
    for (const mesh of casters) {
      const frame = this.#frameOf(mesh, frames);
      if (!frame) continue;
      const side = shadowSide(soleMaterial(mesh));
      const area = frame === scene ? cullCell(this.#groundOf(mesh)) : frame.uuid;
      const key = `${area}|${side}`;
      const cell = groups.get(key) ?? { frame, side, members: [], baked: [], merged: null, isDirty: false };
      cell.members.push(mesh);
      groups.set(key, cell);
    }
    for (const cell of groups.values()) this.#merge(cell);
  }

  #groundOf(mesh: THREE.Mesh): readonly [number, number] {
    const { elements } = mesh.matrixWorld;
    return [elements[12] ?? 0, elements[14] ?? 0];
  }

  #frameOf(mesh: THREE.Mesh, frames: Set<THREE.Object3D>): THREE.Object3D | null {
    const isCandidate = mesh.castShadow && !this.#movers.has(mesh) && isPlainCaster(mesh);
    if (!isCandidate) return null;
    for (let node = mesh.parent; node; node = node.parent) if (frames.has(node)) return node;
    return null;
  }

  #merge(cell: Cell): void {
    const shown = cell.members.filter((mesh) => mesh.castShadow && isShownWithin(mesh, cell.frame));
    if (shown.length < MIN_MEMBERS) return;
    cell.baked = shown.map((mesh) => ({
      mesh,
      material: soleMaterial(mesh),
      matrix: relativeMatrix(cell.frame, mesh, new THREE.Matrix4()),
    }));
    for (const mesh of shown) mesh.castShadow = false;
    cell.merged = mergedCaster(cell);
    if (!cell.merged) {
      this.#release(cell);
      return;
    }
    cell.frame.add(cell.merged);
    cell.merged.updateMatrixWorld();
    this.#cells.push(cell);
  }

  #release(cell: Cell): void {
    for (const { mesh } of cell.baked) mesh.castShadow = this.#context.castsAtLevel(mesh);
    cell.baked = [];
    cell.merged?.removeFromParent();
    cell.merged?.geometry.dispose();
    cell.merged = null;
  }

  #clear(): void {
    for (const cell of this.#cells) this.#release(cell);
    this.#cells.length = 0;
  }

  #repair(): void {
    for (const cell of this.#cells.filter(({ isDirty }) => isDirty)) {
      const moved = cell.baked.filter((baked) => !isInPlace(baked, cell.frame)).map(({ mesh }) => mesh);
      for (const mesh of moved) this.#movers.add(mesh);
      const kept = cell.members.filter((mesh) => !this.#movers.has(mesh) && fitsCell(mesh, cell.side));
      const ownCasting = new Map(moved.map((mesh) => [mesh, mesh.castShadow]));
      this.#release(cell);
      for (const [mesh, wasCasting] of ownCasting) if (wasCasting) mesh.castShadow = true;
      cell.members = kept;
      cell.isDirty = false;
      this.#cells.splice(this.#cells.indexOf(cell), 1);
      this.#merge(cell);
    }
  }
}
