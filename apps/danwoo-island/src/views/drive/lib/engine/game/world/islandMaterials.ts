import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { attribute, uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

export const ISLAND_COLORS = {
  leafShadow: '#2f7d3f',
  leafDeep: '#4b9e47',
  leafMid: '#58ab48',
  leafLight: '#7cc254',
  leafBright: '#8fcc56',
  leafPale: '#9bd07c',
  leafTip: '#b9dc74',
  leafDry: '#e3dc98',
  leafTeal: '#3f8f6a',
  leafOlive: '#4a8f2e',
  leafSun: '#a3bf5a',
  fleckLight: '#a5d667',
  fleckDark: '#3a8743',
  shell: '#fff6e6',
  coralSand: '#f2a48e',
  pebble: '#c4ae93',
  deckLight: '#ecd1a2',
  deckDark: '#c29a70',
  asphalt: '#716960',
  plankton: '#3df5e2',
  planktonDeep: '#2fc4ea',
  teal: '#36AFC0',
  coral: '#F47F75',
  sunny: '#F6CF68',
  cream: '#FFF1D6',
  lilac: '#AA91CC',
  orchid: '#f59ac0',
  lagoon: '#49BDC5',
  mango: '#F4B94F',
  glass: '#bfe3ea',
  paper: '#FBF3E4',
  paperEdge: '#DCC594',
  ink: '#173F49',
  inkLagoon: '#167A85',
  stampCore: '#D9442E',
  curbTeal: '#4FB3A6',
  signalGlass: '#2F7E86',
  dune: '#C9B28A',
  duneShade: '#B39A74',
  bamboo: '#D7B66F',
} as const;

const SHADES = {
  stone: '#a39a90',
  stoneDark: '#857c74',
  wood: '#9a5b34',
  woodDark: '#6b3d24',
  fieldstone: '#9a948b',
  thatch: '#d6a548',
  thatchRope: '#a3772c',
  iron: '#3b3a3f',
  glass: ISLAND_COLORS.glass,
  earth: '#b9956b',
  dune: ISLAND_COLORS.dune,
  duneShade: ISLAND_COLORS.duneShade,
  metalDark: '#3a3a40',
  cabinetWood: '#8a4f2c',
  grille: '#c9b48a',
  timber: '#bb8650',
  paperBoard: ISLAND_COLORS.paper,
  paperEdge: ISLAND_COLORS.paperEdge,
  signalGlass: ISLAND_COLORS.signalGlass,
  bunting1: ISLAND_COLORS.teal,
  bunting2: ISLAND_COLORS.coral,
  bunting3: ISLAND_COLORS.sunny,
  bunting4: ISLAND_COLORS.cream,
  bunting5: ISLAND_COLORS.lilac,
  bronze: '#b0803a',
  bamboo: ISLAND_COLORS.bamboo,
  coconutShell: '#76503A',
  palmLeaf: '#398767',
  sand: '#F1DEB7',
  lagoon: ISLAND_COLORS.lagoon,
  lagoonDeep: '#14658b',
  mango: ISLAND_COLORS.mango,
  pineapple: '#EDBC46',
  terracotta: '#c46a43',
} as const;
const GLOW = {
  lantern: { name: 'emissiveSeokdeungGradient', inner: '#fff1b8', outer: '#ffad3d', intensity: 1.6 },
} as const;

export type PartName = ShadeName | keyof typeof GLOW;
const SIGNAGE_FACES = new Set<string>(['glass']);
function isPartName(name: string): name is PartName {
  return name in SHADES || name in GLOW;
}

type ShadeName = keyof typeof SHADES;
const shadedMaterials = new Map<string, MeshDefaultMaterial>();
export const VERTEX_COLOR_KEY = 'shaded';
let vertexColorMaterial: MeshDefaultMaterial | null = null;
function sharedVertexColorMaterial(): MeshDefaultMaterial {
  if (vertexColorMaterial) return vertexColorMaterial;
  vertexColorMaterial = new MeshDefaultMaterial({ colorNode: attribute('color', 'vec3'), hasSeeThrough: true });
  vertexColorMaterial.userData.prevent = true;
  return vertexColorMaterial;
}
export function isVertexColored(name: PartName): name is ShadeName {
  return !isGlow(name) && !SIGNAGE_FACES.has(name);
}
export function paintVertices(geometry: THREE.BufferGeometry, name: ShadeName): void {
  paintColor(geometry, SHADES[name]);
}
export function paintColor(geometry: THREE.BufferGeometry, shade: THREE.ColorRepresentation): void {
  const { count } = geometry.getAttribute('position');
  const { r, g, b } = new THREE.Color(shade);
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) colors.set([r, g, b], index * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}
export function isGlow(name: string): name is keyof typeof GLOW {
  return name in GLOW;
}
function shadedMaterial(name: ShadeName): MeshDefaultMaterial {
  const cached = shadedMaterials.get(name);
  if (cached) return cached;
  const isLit = !SIGNAGE_FACES.has(name);
  const material = new MeshDefaultMaterial({
    colorNode: uniform(new THREE.Color(SHADES[name])).rgb,
    hasCoreShadows: isLit,
    hasDropShadows: isLit,
    hasSeeThrough: true,
  });
  material.userData.prevent = true;
  shadedMaterials.set(name, material);
  return material;
}

export function islandMaterial(name: PartName): THREE.Material {
  if (!isGlow(name)) return shadedMaterial(name);
  const { name: materialName, inner, outer, intensity } = GLOW[name];
  return getGame().materials.emissiveGradient(materialName, { inner, outer, intensity, isNormalized: true });
}
export function islandMaterialByKey(name: string): THREE.Material {
  if (name === VERTEX_COLOR_KEY) return sharedVertexColorMaterial();
  if (!isPartName(name)) throw new Error(`Unknown island material: ${name}`);
  return islandMaterial(name);
}

export const PALETTE_SLOTS = 32;
const PALETTE_ROW = 0.5;

type SlotRepaint = ReadonlyMap<number, number>;

function paletteSlot(u: number): number {
  return Math.floor(u * PALETTE_SLOTS);
}

export function repaintSlots(geometry: THREE.BufferGeometry, repaint: SlotRepaint): void {
  const uv = geometry.getAttribute('uv');
  if (!uv) return;
  for (let vertex = 0; vertex < uv.count; vertex += 1) {
    const slot = repaint.get(paletteSlot(uv.getX(vertex)));
    if (slot !== undefined) uv.setXY(vertex, (slot + 0.5) / PALETTE_SLOTS, PALETTE_ROW);
  }
  uv.needsUpdate = true;
}

export function fillSlot(geometry: THREE.BufferGeometry, slot: number): THREE.BufferGeometry {
  const uv = geometry.getAttribute('uv');
  if (!uv) return geometry;
  for (let vertex = 0; vertex < uv.count; vertex += 1) uv.setXY(vertex, (slot + 0.5) / PALETTE_SLOTS, PALETTE_ROW);
  return geometry;
}
