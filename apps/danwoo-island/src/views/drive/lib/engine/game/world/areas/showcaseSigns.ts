import gsap from 'gsap';
import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import type { Intersect } from '@views/drive/lib/engine/game/rayCursor';
import { linkPill } from '@views/drive/lib/engine/game/world/areas/showcaseButtons';
import {
  childStartingWith,
  type Direction,
  firstChild,
  highlightTextMaterial,
  type Shades,
  showcaseTextCanvas,
  TEXT_DENSITY,
} from '@views/drive/lib/engine/game/world/areas/showcaseVisuals';

const FLIP = { duration: 1, ease: 'power2.in', settleEase: 'back.out(2)' } as const;
const URL_CANVAS = { fontSize: 0.23, width: 4, height: 0.2, fitWidth: 1.8 } as const;
const URL_FLIP_DELAY = 0.3;
const PANEL_PADDING = 0.4;
const PROTOCOL = /https?:\/\//;

class FlipSign {
  readonly #inner: THREE.Object3D;
  readonly #delay: number;
  #isHiding = false;

  constructor(inner: THREE.Object3D, delay: number) {
    this.#inner = inner;
    this.#delay = delay;
  }

  flip(direction: Direction, onTurned: () => void): void {
    if (this.#isHiding) return;
    this.#isHiding = true;
    const turn = direction === 'next' ? -1 : 1;
    const rotation = this.#inner.rotation;
    rotation.x = 0;
    gsap.to(rotation, {
      x: Math.PI * turn,
      duration: FLIP.duration,
      delay: this.#delay,
      ease: FLIP.ease,
      overwrite: true,
      onComplete: () => {
        this.#isHiding = false;
        gsap.to(rotation, {
          x: Math.PI * 2 * turn,
          duration: FLIP.duration,
          delay: 0,
          ease: FLIP.settleEase,
          overwrite: true,
        });
        onTurned();
      },
    });
  }
}

export class UrlSign {
  readonly highlight = uniform(0);
  readonly #flip: FlipSign;
  readonly #canvas = showcaseTextCanvas(URL_CANVAS);
  readonly #resizePill: (width: number) => void;
  readonly #panel: THREE.Object3D;
  readonly #getUrl: () => string;

  constructor({ group, shades, getUrl }: { group: THREE.Object3D; shades: Shades; getUrl: () => string }) {
    const inner = firstChild(group);
    this.#flip = new FlipSign(inner, URL_FLIP_DELAY);
    this.#resizePill = linkPill(childStartingWith(inner, 'panel'), this.highlight);
    this.#panel = childStartingWith(inner, 'panel');
    this.#getUrl = getUrl;

    const textMesh = childStartingWith(inner, 'text');
    textMesh.castShadow = false;
    textMesh.receiveShadow = false;
    if (textMesh instanceof THREE.Mesh) {
      textMesh.material = highlightTextMaterial(this.#canvas.texture, shades, this.highlight);
    }
  }

  update(direction: Direction): void {
    this.#flip.flip(direction, () => this.show());
  }

  show(): void {
    this.#canvas.updateText(this.#getUrl().replace(PROTOCOL, ''));
    const width = this.#canvas.getMeasure().width / TEXT_DENSITY + PANEL_PADDING;
    this.#panel.scale.x = width;
    this.#resizePill(width);
  }

  open(): void {
    const url = this.#getUrl();
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export function hideIntersectMesh(intersectMesh: THREE.Object3D): THREE.Mesh {
  if (!(intersectMesh instanceof THREE.Mesh)) throw new Error(`Intersect is not a mesh: ${intersectMesh.name}`);
  intersectMesh.visible = false;
  return intersectMesh;
}

export function urlSignIntersect(sign: UrlSign, intersectMesh: THREE.Object3D): Intersect {
  return getGame().rayCursor.addIntersect({
    active: false,
    shape: hideIntersectMesh(intersectMesh),
    onClick: () => sign.open(),
    onEnter: () => {
      sign.highlight.value = 1;
    },
    onLeave: () => {
      sign.highlight.value = 0;
    },
  });
}
