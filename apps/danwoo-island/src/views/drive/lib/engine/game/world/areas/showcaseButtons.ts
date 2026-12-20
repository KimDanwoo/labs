import { color, mix } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { TAU } from '@views/drive/lib/engine/game/utilities/maths';
import { PALETTE_SLOTS } from '@views/drive/lib/engine/game/world/islandMaterials';

const UPSTREAM_ACCENT_SLOT = 20;
const TRIANGLE = 3;
const PILL = { height: 0.26, depth: 0.03, front: 0.005, segments: 8 } as const;
const PILL_COLORS = { idle: '#1c86a8', hover: '#ff8466' } as const;
function dropUpstreamAccent(object: THREE.Object3D): void {
  if (!(object instanceof THREE.Mesh)) return;
  const { geometry } = object;
  const uv = geometry.getAttribute('uv');
  const index = geometry.getIndex();
  if (!uv) return;
  if (!index) return;
  const isAccent = (vertex: number): boolean => Math.floor(uv.getX(vertex) * PALETTE_SLOTS) === UPSTREAM_ACCENT_SLOT;
  const kept: number[] = [];
  for (let offset = 0; offset < index.count; offset += TRIANGLE) {
    const corners = [index.getX(offset), index.getX(offset + 1), index.getX(offset + 2)];
    if (!corners.every(isAccent)) kept.push(...corners);
  }
  if (kept.length === index.count) return;
  object.geometry = geometry.clone().setIndex(kept);
}

function pillGeometry(width: number): THREE.BufferGeometry {
  const radius = PILL.height / 2;
  const reach = Math.max(width / 2 - radius, 0);
  const outline = new THREE.Shape();
  outline.absarc(reach, 0, radius, -TAU / 4, TAU / 4, false);
  outline.absarc(-reach, 0, radius, TAU / 4, (TAU * 3) / 4, false);
  return new THREE.ExtrudeGeometry(outline, {
    depth: PILL.depth,
    bevelEnabled: false,
    curveSegments: PILL.segments,
  }).translate(0, 0, PILL.front);
}

export function linkPill(
  panel: THREE.Object3D,
  highlight: THREE.UniformNode<'float', number>,
): (width: number) => void {
  dropUpstreamAccent(panel);
  const material = new MeshDefaultMaterial({
    colorNode: mix(color(PILL_COLORS.idle), color(PILL_COLORS.hover), highlight).rgb,
    hasWater: false,
    hasSeeThrough: true,
  });
  material.userData.prevent = true;
  const pill = new THREE.Mesh(pillGeometry(1), material);
  pill.name = 'linkPill';
  pill.position.copy(panel.position);
  pill.quaternion.copy(panel.quaternion);
  pill.receiveShadow = true;
  panel.parent?.add(pill);
  return (width) => {
    pill.geometry.dispose();
    pill.geometry = pillGeometry(width);
  };
}
