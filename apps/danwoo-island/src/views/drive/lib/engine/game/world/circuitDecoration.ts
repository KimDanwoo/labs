import * as THREE from 'three/webgpu';

import { byeotgari } from '@views/drive/lib/engine/game/world/byeotgari';
import {
  type DecorationKind,
  CIRCUIT_DECORATION,
  START_LIGHT_FRAME_LIFT,
} from '@views/drive/lib/engine/game/world/circuitDecorationConfig';
import { hongsalmun } from '@views/drive/lib/engine/game/world/circuitGates';
import { bannerStand, dancerChest, tentPole } from '@views/drive/lib/engine/game/world/circuitStands';
import { createParts } from '@views/drive/lib/engine/game/world/islandGeometry';
import { islandMaterial, PALETTE_SLOTS } from '@views/drive/lib/engine/game/world/islandMaterials';
import { islandModelMesh } from '@views/drive/lib/engine/game/world/islandModels';
import { type MeshComponent, removeComponents } from '@views/drive/lib/engine/game/world/meshComponents';

type SlotOf = (component: MeshComponent) => number;

function isLens(component: MeshComponent, slotOf: SlotOf): boolean {
  return CIRCUIT_DECORATION.startLights.containsBox(component.box) && slotOf(component) === CIRCUIT_DECORATION.lensSlot;
}

function classifyDecoration({ box }: MeshComponent): DecorationKind {
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const design = CIRCUIT_DECORATION;
  const isProp = [...design.dancerBases, ...design.bannerStands].some(
    ([x, z]) => Math.hypot(center.x - x, center.z - z) < design.propReach,
  );
  const isMarking = [design.resetLetters, design.courseBoard, design.clock, ...design.tires].some((region) =>
    region.containsPoint(center),
  );
  const isGantryPaint =
    design.gantry.containsPoint(center) && !design.startLights.containsBox(box) && box.max.y > design.groundPaintTop;
  const isErasable = isProp || isMarking || isGantryPaint;
  if (isErasable) return 'erase';
  const isThinPole = size.x < design.legMaxWidth && size.z < design.legMaxWidth && size.y > design.legMinHeight;
  const isTentLeg = design.tents.containsPoint(center) && isThinPole;
  if (isTentLeg) return 'tentLeg';
  return 'keep';
}

function startLightFrame(): THREE.Mesh {
  const center = CIRCUIT_DECORATION.startLights.getCenter(new THREE.Vector3());
  center.y += START_LIGHT_FRAME_LIFT;
  return islandModelMesh('startLightFrame', new THREE.Matrix4().makeTranslation(center));
}

function paletteSlotOf(geometry: THREE.BufferGeometry, index: readonly number[]): SlotOf {
  const uv = geometry.getAttribute('uv');
  return ({ offsets: [first = 0] }) => Math.floor(uv.getX(index[first] ?? 0) * PALETTE_SLOTS);
}

function lensGlass(
  source: THREE.BufferGeometry,
  lenses: readonly MeshComponent[],
  index: readonly number[],
): THREE.Mesh {
  const geometry = source.clone();
  geometry.setIndex(lenses.flatMap(({ offsets }) => offsets.flatMap((offset) => index.slice(offset, offset + 3))));
  const mesh = new THREE.Mesh(geometry, islandMaterial('signalGlass'));
  mesh.name = 'startLightLenses';
  return mesh;
}

export function reshapeCircuitDecoration(model: THREE.Object3D): void {
  const decoration = model.getObjectByName('Cube088');
  if (!(decoration instanceof THREE.Mesh)) return;
  const index = Array.from(decoration.geometry.index?.array ?? [], Number);
  const slotOf = paletteSlotOf(decoration.geometry, index);
  const parts = createParts();
  const removed = removeComponents(
    decoration,
    (component) => isLens(component, slotOf) || classifyDecoration(component) !== 'keep',
  );
  for (const component of removed) {
    if (classifyDecoration(component) === 'tentLeg') tentPole(parts, component.box);
  }
  const lenses = removed.filter((component) => isLens(component, slotOf));
  byeotgari(parts);
  dancerChest(parts);
  bannerStand(parts);
  hongsalmun(parts);
  decoration.add(parts.build(), startLightFrame(), lensGlass(decoration.geometry, lenses, index));
}
