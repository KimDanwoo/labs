import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { type GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three/webgpu';

interface TextureSpec {
  kind: 'texture';
  name: string;
  path: string;
  configure?: (texture: THREE.Texture) => void;
}

interface ModelSpec {
  kind: 'model';
  name: string;
  path: string;
}

interface BuiltSpec {
  kind: 'built';
  name: string;
  path: string;
  build: () => THREE.Group;
}

export type LoadedModel = Pick<GLTF, 'scene'>;
export type ResourceSpec = TextureSpec | ModelSpec | BuiltSpec;
type LoadedResource = THREE.Texture | LoadedModel;
export type Resources = Record<string, LoadedResource>;
type LoadProgress = (remaining: number, total: number) => void;

export function isModel(resource: LoadedResource): resource is LoadedModel {
  return 'scene' in resource;
}

const DRACO_DECODER_PATH = './draco/';
const RETRY_DELAY_MS = 500;

export function textureResource(
  name: string,
  path: string,
  configure?: (texture: THREE.Texture) => void,
): ResourceSpec {
  return { kind: 'texture', name, path, configure };
}

export function modelResource(name: string, path: string): ResourceSpec {
  return { kind: 'model', name, path };
}

export function builtResource(name: string, build: () => THREE.Group): ResourceSpec {
  return { kind: 'built', name, path: `built:${name}`, build };
}

export class ResourcesLoader {
  readonly #cache = new Map<string, LoadedResource>();
  readonly #textureLoader = new THREE.TextureLoader();
  #dracoLoader: DRACOLoader | null = null;
  #gltfLoader: GLTFLoader | null = null;
  #inFlight = 0;

  async load(specs: readonly ResourceSpec[], onProgress?: LoadProgress): Promise<Resources> {
    let remaining = specs.length;
    this.#inFlight += 1;
    try {
      const entries = await Promise.all(
        specs.map(async (spec) => {
          const resource = await this.#loadCached(spec);
          remaining -= 1;
          onProgress?.(remaining, specs.length);
          return [spec.name, resource] as const;
        }),
      );
      return Object.fromEntries(entries);
    } finally {
      this.#inFlight -= 1;
      if (this.#inFlight === 0) this.#releaseDecoder();
    }
  }

  #releaseDecoder(): void {
    this.#dracoLoader?.dispose();
    this.#dracoLoader = null;
    this.#gltfLoader = null;
  }

  async #loadCached(spec: ResourceSpec): Promise<LoadedResource> {
    const cached = this.#cache.get(spec.path);
    if (cached) return cached;
    const resource = await this.#loadFresh(spec).catch(async () => {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      return this.#loadFresh(spec);
    });
    this.#cache.set(spec.path, resource);
    return resource;
  }

  async #loadFresh(spec: ResourceSpec): Promise<LoadedResource> {
    if (spec.kind === 'built') return { scene: spec.build() };
    if (spec.kind === 'model') return this.#gltf().loadAsync(spec.path);
    const texture = await this.#textureLoader.loadAsync(spec.path);
    spec.configure?.(texture);
    return texture;
  }

  #gltf(): GLTFLoader {
    if (this.#gltfLoader) return this.#gltfLoader;
    this.#dracoLoader = new DRACOLoader().setDecoderPath(DRACO_DECODER_PATH);
    this.#dracoLoader.preload();
    this.#gltfLoader = new GLTFLoader().setDRACOLoader(this.#dracoLoader);
    return this.#gltfLoader;
  }
}
