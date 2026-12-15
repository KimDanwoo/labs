import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { introCenter } from '@views/drive/lib/engine/game/introCenter';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { tideWaveGeometry, tideWaveMaterial } from '@views/drive/lib/engine/game/world/tideLoading';
const LOADER = { elevation: 0.001, smoothing: 10 } as const;

export class Intro {
  readonly center: THREE.Vector3;
  readonly #loader: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicNodeMaterial>;
  readonly #smoothedProgress = uniform(0);
  readonly #loaderOpacity = uniform(1);
  #progress = 0;
  readonly #update = (): void => this.#tick();

  constructor() {
    const game = getGame();
    this.center = introCenter(game.respawns);
    this.#loader = this.#createLoader();
    game.ticker.events.on('tick', this.#update, TICK_ORDER.intro);
  }

  #createLoader(): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicNodeMaterial> {
    const game = getGame();
    const loader = new THREE.Mesh(tideWaveGeometry(), tideWaveMaterial(this.#smoothedProgress, this.#loaderOpacity));
    loader.position.copy(this.center);
    loader.position.y = LOADER.elevation;
    loader.rotation.reorder('YXZ');
    loader.rotation.y = game.view.spherical.theta;
    loader.rotation.x = -Math.PI * 0.5;
    game.scene.add(loader);
    return loader;
  }

  hideLoader(): void {
    this.#loader.removeFromParent();
  }

  updateProgress(progress: number): void {
    this.#progress = progress;
  }

  #tick(): void {
    const smoothed = this.#smoothedProgress;
    smoothed.value += (this.#progress - smoothed.value) * getGame().ticker.delta * LOADER.smoothing;
  }

  destroy(): void {
    const game = getGame();
    this.#loader.geometry.dispose();
    this.#loader.material.dispose();
    game.ticker.events.off('tick', this.#update);
  }
}
