import type { Parts } from '@views/drive/lib/engine/game/world/islandGeometry';
import { type PropFrame, lathe, scaleProfile } from '@views/drive/lib/engine/game/world/villageKit';
import * as THREE from 'three/webgpu';

const GOCHUJANG_JAR_DESIGN = {
  profile: [
    [0, 0],
    [0.7, 0],
    [0.86, 0.12],
    [0.86, 0.6],
    [0.7, 0.7],
    [0.32, 0.79],
    [0.32, 0.9],
    [0, 0.9],
  ],
  labelRadiusRatio: 0.88,
  labelHeightRatio: 0.2,
  labelLevel: 0.36,
  capRadiusRatio: 0.36,
  capHeightRatio: 0.12,
  capLevel: 0.94,
  segments: 10,
} as const;

export function gochujangJar(parts: Parts, { radius, height, matrix }: PropFrame): void {
  const design = GOCHUJANG_JAR_DESIGN;
  const bottom = -height / 2;
  lathe(parts, 'bunting2', scaleProfile(design.profile, { radius, bottom, height }), { matrix }, design.segments);
  const labelRadius = radius * design.labelRadiusRatio;
  parts.prism(
    'mango',
    labelRadius,
    labelRadius,
    height * design.labelHeightRatio,
    { position: [0, bottom + height * design.labelLevel, 0], matrix },
    design.segments,
  );
  const capRadius = radius * design.capRadiusRatio;
  parts.prism(
    'palmLeaf',
    capRadius,
    capRadius,
    height * design.capHeightRatio,
    { position: [0, bottom + height * design.capLevel, 0], matrix },
    design.segments,
  );
}
const OIL_BOTTLE_DESIGN = {
  bodyTopRadiusRatio: 0.94,
  bodyBottomRadiusRatio: 0.96,
  bodyHeightRatio: 0.62,
  bodyLevel: 0.31,
  neckRadiusRatio: 0.3,
  shoulderHeightRatio: 0.18,
  shoulderLevel: 0.71,
  capRadiusRatio: 0.32,
  capHeightRatio: 0.16,
  capLevel: 0.88,
  labelRadiusRatio: 0.98,
  labelHeightRatio: 0.22,
  labelLevel: 0.32,
  segments: 10,
  capSegments: 8,
} as const;

export function oilBottle(parts: Parts, { radius, height, matrix }: PropFrame): void {
  const design = OIL_BOTTLE_DESIGN;
  const bottom = -height / 2;
  const at = (level: number): { position: [number, number, number]; matrix: THREE.Matrix4 } => ({
    position: [0, bottom + height * level, 0],
    matrix,
  });
  parts.prism(
    'sand',
    radius * design.bodyTopRadiusRatio,
    radius * design.bodyBottomRadiusRatio,
    height * design.bodyHeightRatio,
    at(design.bodyLevel),
    design.segments,
  );
  parts.prism(
    'sand',
    radius * design.neckRadiusRatio,
    radius * design.bodyTopRadiusRatio,
    height * design.shoulderHeightRatio,
    at(design.shoulderLevel),
    design.segments,
  );
  parts.prism(
    'coconutShell',
    radius * design.capRadiusRatio,
    radius * design.capRadiusRatio,
    height * design.capHeightRatio,
    at(design.capLevel),
    design.capSegments,
  );
  parts.prism(
    'palmLeaf',
    radius * design.labelRadiusRatio,
    radius * design.labelRadiusRatio,
    height * design.labelHeightRatio,
    at(design.labelLevel),
    design.segments,
  );
}
