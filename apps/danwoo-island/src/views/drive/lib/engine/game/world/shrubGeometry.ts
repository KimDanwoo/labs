import { alea } from 'seedrandom';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three/webgpu';

type LeafRow = readonly [segment: number, halfWidth: number, pitchDegrees: number];

interface LeafPose {
  readonly yaw: number;
  readonly lean: number;
  readonly scale: number;
}

interface ShrubSpecies {
  readonly rows: readonly LeafRow[];
  readonly stalkRows: number;
  readonly leaves: number;
  readonly pose: (leaf: number, random: () => number) => LeafPose;
}

const SWAY_CURVE = 1.5;
const TIP_HALF_WIDTH = 0.01;
const FULL_TURN = Math.PI * 2;

const MONSTERA_ROWS: readonly LeafRow[] = [
  [0, 0.03, 0],
  [0.85, 0.035, 68],
  [0.2, 0.4, 5],
  [0.5, 0.46, -38],
  [0.42, TIP_HALF_WIDTH, -62],
];
const FAN_ROWS: readonly LeafRow[] = [
  [0, 0.04, 0],
  [0.75, 0.05, 90],
  [0.3, 0.32, 88],
  [0.8, 0.37, 79],
  [0.42, TIP_HALF_WIDTH, 56],
];
const FROND_ROWS: readonly LeafRow[] = [
  [0, 0.03, 0],
  [0.5, 0.2, 58],
  [0.55, 0.25, 26],
  [0.5, 0.21, -6],
  [0.42, TIP_HALF_WIDTH, -38],
];
const FAN_SPREAD = 0.3;
const FAN_TWIST = 1.7;
const THICKET = { cell: 13, loyalty: 0.72 } as const;
export const SHRUB_KIND = { monstera: 0, fan: 1, frond: 2 } as const;
const FROND = { kind: SHRUB_KIND.frond, kept: 0.3, salt: 97 } as const;
const POSE_JITTER = { yaw: 0.5, lean: 0.14, scale: 0.3 } as const;

const LEAVES = { monstera: 5, fan: 6, frond: 6 } as const;
const MONSTERA_POSE = { yawJitter: 0.12, minScale: 0.78 } as const;
const FAN_POSE = { shrink: 0.09, scaleJitter: 0.08 } as const;
const FROND_POSE = { yawJitter: 0.06, leanSpread: 3, minScale: 0.85 } as const;

export const SHRUB_SPECIES: readonly ShrubSpecies[] = [
  {
    rows: MONSTERA_ROWS,
    stalkRows: 2,
    leaves: LEAVES.monstera,
    pose: (leaf, random) => ({
      yaw: (leaf / LEAVES.monstera + random() * MONSTERA_POSE.yawJitter) * FULL_TURN,
      lean: (random() - 0.5) * POSE_JITTER.lean * 2,
      scale: MONSTERA_POSE.minScale + random() * POSE_JITTER.scale,
    }),
  },
  {
    rows: FAN_ROWS,
    stalkRows: 2,
    leaves: LEAVES.fan,
    pose: (leaf, random) => ({
      yaw: (random() - 0.5) * FAN_TWIST + (leaf % 2) * Math.PI,
      lean: -Math.floor(leaf / 2) * FAN_SPREAD + (random() - 0.5) * POSE_JITTER.lean,
      scale: 1 - Math.floor(leaf / 2) * FAN_POSE.shrink + random() * FAN_POSE.scaleJitter,
    }),
  },
  {
    rows: FROND_ROWS,
    stalkRows: 1,
    leaves: LEAVES.frond,
    pose: (leaf, random) => ({
      yaw: (leaf / LEAVES.frond + (random() - 0.5) * FROND_POSE.yawJitter) * FULL_TURN,
      lean: (random() - 0.5) * POSE_JITTER.lean * FROND_POSE.leanSpread,
      scale: FROND_POSE.minScale + random() * POSE_JITTER.scale,
    }),
  },
];

function spine(rows: readonly LeafRow[], lean: number): THREE.Vector2[] {
  const point = new THREE.Vector2();
  return rows.map(([segment, , pitchDegrees]) => {
    const pitch = THREE.MathUtils.degToRad(pitchDegrees) + lean;
    point.add(new THREE.Vector2(Math.cos(pitch), Math.sin(pitch)).multiplyScalar(segment));
    point.y = Math.max(point.y, 0);
    return point.clone();
  });
}

function leafGeometry(species: ShrubSpecies, pose: LeafPose, phase: number): THREE.BufferGeometry {
  const { rows, stalkRows } = species;
  const points = spine(rows, pose.lean);
  const lengths = rows.map((_, row) => rows.slice(0, row + 1).reduce((sum, [segment]) => sum + segment, 0));
  const total = lengths.at(-1) ?? 1;
  const stalk = lengths[stalkRows - 1] ?? 0;
  const position: number[] = [];
  const uv: number[] = [];
  const flora: number[] = [];
  const index: number[] = [];
  rows.forEach(([, halfWidth], row) => {
    const { x, y } = points[row] ?? new THREE.Vector2();
    const along = lengths[row] ?? 0;
    const blade = along < stalk ? along / stalk - 1 : (along - stalk) / (total - stalk);
    const sway = (along / total) ** SWAY_CURVE * pose.scale;
    for (const side of [-1, 1]) {
      position.push(x, y, side * halfWidth);
      uv.push(side, blade);
      flora.push(sway, phase);
    }
    if (row === 0) return;
    const corner = row * 2;
    index.push(corner - 2, corner - 1, corner, corner, corner - 1, corner + 1);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('flora', new THREE.Float32BufferAttribute(flora, 2));
  geometry.setIndex(index);
  geometry.scale(pose.scale, pose.scale, pose.scale);
  geometry.rotateY(pose.yaw);
  geometry.computeVertexNormals();
  return geometry;
}

export function shrubGeometries(): THREE.BufferGeometry[] {
  const random = alea('shrubs');
  return SHRUB_SPECIES.map((species) =>
    mergeGeometries(
      Array.from({ length: species.leaves }, (_, leaf) => leafGeometry(species, species.pose(leaf, random), random())),
    ),
  );
}

function thicketKind(x: number, z: number, roll: number): number {
  const cell = `${Math.floor(x / THICKET.cell)}:${Math.floor(z / THICKET.cell)}`;
  const local = Math.floor(alea(cell)() * SHRUB_SPECIES.length);
  if (roll < THICKET.loyalty) return local;
  return Math.floor(((roll - THICKET.loyalty) / (1 - THICKET.loyalty)) * SHRUB_SPECIES.length);
}

export function shrubKind(x: number, z: number, roll: number): number {
  const kind = thicketKind(x, z, roll);
  if (kind !== FROND.kind) return kind;
  const second = (roll * FROND.salt) % 1;
  if (second < FROND.kept) return kind;
  return Math.floor(((second - FROND.kept) / (1 - FROND.kept)) * FROND.kind);
}
