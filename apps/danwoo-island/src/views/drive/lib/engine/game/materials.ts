import { float, Fn, luminance, mix, normalWorld, texture, uniform, uv, vec4 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { MeshDefaultMaterial, revealNode } from '@views/drive/lib/engine/game/materials/meshDefaultMaterial';
import { ISLAND_COLORS } from '@views/drive/lib/engine/game/world/islandMaterials';

type ConvertibleMaterial = THREE.MeshStandardMaterial | THREE.MeshLambertNodeMaterial;

interface EmissiveGradientOptions {
  inner: THREE.ColorRepresentation;
  outer: THREE.ColorRepresentation;
  intensity: number;
  isNormalized: boolean;
}

const { cream, coral, mango, lilac, glass, lagoon } = ISLAND_COLORS;
const EMISSIVE_GRADIENTS: Record<string, EmissiveGradientOptions> = {
  emissiveOrangeRadialGradient: { inner: mango, outer: coral, intensity: 1.7, isNormalized: true },
  emissivePurpleRadialGradient: { inner: lilac, outer: coral, intensity: 1.7, isNormalized: true },
  emissiveBlueRadialGradient: { inner: glass, outer: lagoon, intensity: 1.7, isNormalized: true },
  emissiveGreenRadialGradient: { inner: cream, outer: lagoon, intensity: 1.5, isNormalized: true },
  emissiveWhiteRadialGradient: { inner: '#ffffff', outer: '#666666', intensity: 2.7, isNormalized: false },
};
const RED_GRADIENT = { name: 'redGradient', top: '#ff3a3a', bottom: '#721551' } as const;
const RADIAL_GRADIENT_SCALE = 2;
const LABEL_MATERIALS = new Set(['blackboardLabels']);

function isConvertible(material: THREE.Material): material is ConvertibleMaterial {
  return material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshLambertNodeMaterial;
}

function isPreserved(material: THREE.Material): boolean {
  return Boolean(material.userData.prevent);
}

function baseAlpha({ alphaMap, opacity }: ConvertibleMaterial): THREE.Node<'float'> {
  return alphaMap ? texture(alphaMap).r : float(opacity);
}

function convert(base: ConvertibleMaterial): MeshDefaultMaterial {
  const { map } = base;
  const isLabel = LABEL_MATERIALS.has(base.name) && map !== null;
  const colorNode = map ? texture(map).rgb : uniform(base.color.clone()).rgb;
  const alphaNode = isLabel ? texture(map).r : baseAlpha(base);
  const material = new MeshDefaultMaterial({
    colorNode,
    alphaNode,
    transparent: isLabel || base.transparent,
    hasSeeThrough: true,
  });
  material.name = base.name;
  material.premultipliedAlpha = isLabel;
  material.map = map;
  return material;
}

const NORMAL_GRADIENT_SCALE = 0.4;
const GRADIENT_AXIS = { uv: 0, normal: 1 } as const;

function gradientAlong(
  top: THREE.ColorRepresentation,
  bottom: THREE.ColorRepresentation,
  axis: number,
): THREE.Node<'vec3'> {
  const isAlongNormal = uniform(axis).equal(GRADIENT_AXIS.normal);
  const factor = isAlongNormal.select(normalWorld.y.abs().mul(NORMAL_GRADIENT_SCALE), uv().y);
  return mix(uniform(new THREE.Color(top)), uniform(new THREE.Color(bottom)), factor);
}

export function gradientColor(top: THREE.ColorRepresentation, bottom: THREE.ColorRepresentation): THREE.Node<'vec3'> {
  return gradientAlong(top, bottom, GRADIENT_AXIS.uv);
}

export function normalGradientColor(
  top: THREE.ColorRepresentation,
  bottom: THREE.ColorRepresentation,
): THREE.Node<'vec3'> {
  return gradientAlong(top, bottom, GRADIENT_AXIS.normal);
}

const PALETTE = 'palette';

export class Materials {
  readonly #named = new Map<string, THREE.Material>();
  readonly #unnamed = new WeakMap<THREE.Material, THREE.Material>();
  readonly #emissiveOutputs = new Map<string, THREE.Node<'vec4'>>();

  constructor() {
    const palette = new MeshDefaultMaterial({
      colorNode: texture(getGame().texture('paletteTexture')).rgb,
      hasSeeThrough: true,
    });
    palette.name = PALETTE;
    this.#named.set(PALETTE, palette);
    for (const [name, options] of Object.entries(EMISSIVE_GRADIENTS)) this.emissiveGradient(name, options);
    this.createGradient(RED_GRADIENT.name, RED_GRADIENT.top, RED_GRADIENT.bottom);
  }

  has(name: string): boolean {
    return this.#named.has(name);
  }

  get(name: string): THREE.Material {
    const material = this.#named.get(name);
    if (!material) throw new Error(`Unknown material: ${name}`);
    return material;
  }

  emissiveGradient(name: string, { inner, outer, intensity, isNormalized }: EmissiveGradientOptions): THREE.Material {
    const existing = this.#named.get(name);
    if (existing) return existing;

    const gradient = mix(
      uniform(new THREE.Color(inner)),
      uniform(new THREE.Color(outer)),
      uv().sub(0.5).length().mul(RADIAL_GRADIENT_SCALE),
    );
    const normalization = uniform(Number(isNormalized));
    const baseColor = gradient.div(mix(float(1), luminance(gradient), normalization));
    const intensityUniform = uniform(intensity);
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true });
    material.name = name;
    const outputNode = Fn(() => vec4(revealNode(baseColor.mul(intensityUniform)), 1))();
    material.outputNode = outputNode;
    this.#emissiveOutputs.set(name, outputNode);
    material.fog = false;
    this.#named.set(name, material);
    return material;
  }

  emissiveOutput(name: string): THREE.Node<'vec4'> {
    const output = this.#emissiveOutputs.get(name);
    if (!output) throw new Error(`Unknown emissive material: ${name}`);
    return output;
  }

  createGradient(name: string, top: THREE.ColorRepresentation, bottom: THREE.ColorRepresentation): THREE.Material {
    const material = new MeshDefaultMaterial({ colorNode: gradientColor(top, bottom) });
    material.name = name;
    this.#named.set(name, material);
    return material;
  }

  resolve(base: THREE.Material): THREE.Material {
    if (!base.name) return this.#resolveUnnamed(base);
    const existing = this.#named.get(base.name);
    if (existing) return existing;
    const material = isConvertible(base) ? convert(base) : base;
    this.#named.set(base.name, material);
    return material;
  }

  #resolveUnnamed(base: THREE.Material): THREE.Material {
    const known = this.#unnamed.get(base);
    if (known) return known;
    const material = isConvertible(base) ? convert(base) : base;
    this.#unnamed.set(base, material);
    this.#unnamed.set(material, material);
    return material;
  }

  updateObject(object: THREE.Object3D): void {
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      const { material } = child;
      const isReplaceable = material instanceof THREE.Material && !isPreserved(material);
      if (isReplaceable) {
        child.material = this.resolve(material);
      }
    });
  }
}
