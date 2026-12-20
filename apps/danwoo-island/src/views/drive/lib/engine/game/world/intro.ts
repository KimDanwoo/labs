import gsap from 'gsap';
import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { LOADER } from '@views/drive/lib/engine/game/world/introPrompt';
import {
  TIDE_LAYER,
  TIDE_RENDER_ORDER,
  tideWaveGeometry,
  tideWaveMaterial,
} from '@views/drive/lib/engine/game/world/tideLoading';

export class Intro {
  readonly #loader: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicNodeMaterial>;
  readonly #smoothedProgress = uniform(0);
  readonly #loaderOpacity = uniform(1);
  #progress = 0;
  readonly #update = (): void => this.#tick();

  constructor() {
    const game = getGame();
    this.#loader = new THREE.Mesh(tideWaveGeometry(), tideWaveMaterial(this.#smoothedProgress, this.#loaderOpacity));
    this.#loader.renderOrder = TIDE_RENDER_ORDER.wave;
    this.#loader.layers.enable(TIDE_LAYER);
    this.#loader.rotation.reorder('YXZ');
    this.#loader.rotation.y = game.view.spherical.theta + game.view.overview.yaw;
    this.#loader.rotation.x = -Math.PI * 0.5;
    this.place();
    game.scene.add(this.#loader);
    game.ticker.events.on('tick', this.#update, TICK_ORDER.intro);
  }

  place(): void {
    const { reveal } = getGame();
    const scale = reveal.loaderScale;
    this.#loader.position.copy(reveal.position);
    this.#loader.position.y = LOADER.elevation * scale;
    this.#loader.scale.setScalar(scale);
  }

  hideLoader(onHidden: () => void): void {
    const loader = this.#loader;
    gsap.to(this.#loaderOpacity, {
      value: 0,
      duration: LOADER.hideDuration,
      ease: 'power2.in',
      overwrite: true,
      onComplete: () => {
        onHidden();
        loader.removeFromParent();
      },
    });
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
    this.#loader.removeFromParent();
    this.#loader.geometry.dispose();
    this.#loader.material.dispose();
    game.ticker.events.off('tick', this.#update);
  }
}
