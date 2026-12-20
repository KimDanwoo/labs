import { uniform, vec2 } from 'three/tsl';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import { InteractivePoint } from '@views/drive/lib/engine/game/interactivePoint';
import {
  discMaterials,
  type InteractivePointOptions,
  labelMaterials,
  type PointColors,
  type PointRegistry,
  type SharedParts,
} from '@views/drive/lib/engine/game/interactivePointShared';
import type { ScreenRect } from '@views/drive/lib/engine/game/labelSpacing';
import { paperColors } from '@views/drive/lib/engine/game/paperTheme';
import { crowdedPoints, nearestVisiblePoint, needsRetest } from '@views/drive/lib/engine/game/pointProximity';
import type { LabelledSpot } from '@views/drive/lib/engine/game/respawnAim';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';

export class InteractivePoints implements PointRegistry {
  readonly #items: InteractivePoint[] = [];
  readonly #shared: SharedParts;
  #activeItem: InteractivePoint | null = null;
  #peeked: InteractivePoint | null = null;
  #interactionCount = 0;
  #isTemporarilyHidden = true;
  #needsTest = false;
  #labelRects: readonly ScreenRect[] = [];

  constructor() {
    const game = getGame();
    const plane = new THREE.PlaneGeometry(2, 2);
    const label = new THREE.PlaneGeometry(1, 1, 1, 1);
    label.translate(0.5, 0, 0);
    const { paper, edge, ink: frontColor } = paperColors();
    const colors: PointColors = { frontColor, backColor: paper, edgeColor: edge };
    this.#shared = {
      plane,
      label,
      ...colors,
      labelMaterials: labelMaterials(colors),
      discMaterials: discMaterials(colors),
      playerPosition: uniform(vec2()),
      sounds: {
        reveal: game.audio.register({
          group: 'reveal',
          path: 'sounds/paper/PaperMovement_fNAyV_01-3.mp3',
          autoplay: false,
          volume: 0.25,
        }),
        conceal: game.audio.register({
          group: 'reveal',
          path: 'sounds/paper/PaperMovement_fNAyV_01-2.mp3',
          autoplay: false,
          volume: 0.25,
        }),
      },
    };
    this.#bindInteract();
    game.ticker.events.on('tick', () => this.update(), TICK_ORDER.interactivePoints);
    game.viewport.events.on('change', () => {
      for (const item of this.#items) item.fit();
    });
  }

  #bindInteract(): void {
    const { inputs } = getGame();
    const interactWithActive = (): void => {
      if (this.#activeItem?.state === 'open') this.#activeItem.interact();
      else if (this.#peeked) getGame().guide.nudgeCloser(this.#peeked.text);
    };
    inputs.events.on('interact', (action) => {
      if (action.active) interactWithActive();
    });
    inputs.interactiveButtons.events.on('interact', interactWithActive);
  }

  create(options: InteractivePointOptions): InteractivePoint {
    const item = new InteractivePoint(this, this.#shared, options, this.#isTemporarilyHidden);
    this.#items.push(item);
    return item;
  }

  get activeText(): string | null {
    return this.#activeItem?.state === 'open' ? this.#activeItem.text : null;
  }

  get labelRects(): readonly ScreenRect[] {
    return this.#labelRects;
  }

  get interactionCount(): number {
    return this.#interactionCount;
  }

  noteInteraction(item: InteractivePoint): void {
    this.#interactionCount += 1;
    getGame().passport.stampPoint(item);
  }

  reachableSpots(): LabelledSpot[] {
    const shown = this.#items.filter(({ recoveryState }) => recoveryState !== 'hidden');
    return shown.map(({ position, text, place, reach }) => ({ x: position.x, z: position.y, text, place, reach }));
  }

  isActive(item: InteractivePoint): boolean {
    return this.#activeItem === item;
  }

  focus(item: InteractivePoint): void {
    if (item.state === 'hidden') return;
    const active = this.#activeItem;
    const isOtherActive = active !== null && active !== item;
    if (isOtherActive) active.conceal();
    this.#activeItem = item;
    item.reveal();
  }

  blur(item: InteractivePoint): void {
    if (this.#activeItem !== item) return;
    if (item.state === 'hidden') return;
    item.conceal();
    this.#activeItem = null;
  }

  release(item: InteractivePoint): void {
    if (this.#activeItem === item) this.#activeItem = null;
  }

  requestTest(): void {
    this.#needsTest = true;
  }

  update(): void {
    this.#labelRects = this.#items.flatMap((item) => item.screenLabel() ?? []);
    const { player } = getGame();
    const { playerPosition } = this.#shared;
    const traveled = playerPosition.value.distanceTo(player.position2);
    if (!needsRetest(traveled, this.#needsTest)) return;
    this.#needsTest = false;
    playerPosition.value.copy(player.position2);

    const approach = nearestVisiblePoint(this.#items, player.position2);
    const nextActive = approach?.isInRange ? approach.item : null;
    this.#concealLeftItems(nextActive);
    if (nextActive) this.#activate(nextActive);
    else this.#activeItem = null;
    this.#peekAt(nextActive ? null : (approach?.item ?? null));
    const crowded = crowdedPoints(this.#items, player.position2);
    for (const item of this.#items) item.setMuted(crowded.has(item));
  }

  #peekAt(item: InteractivePoint | null): void {
    if (this.#peeked !== item) this.#peeked?.unpeek();
    this.#peeked = item;
    item?.peek();
  }

  #concealLeftItems(staying: InteractivePoint | null): void {
    for (const item of this.#items) {
      if (item === staying) continue;
      if (!item.isIn) continue;
      item.isIn = false;
      if (item.state !== 'hidden') item.conceal();
    }
  }

  #activate(nextActive: InteractivePoint): void {
    const previous = this.#activeItem;
    const isSwitching = previous !== null && nextActive !== previous;
    if (isSwitching) {
      previous.isIn = false;
      previous.conceal();
    }
    const shouldActivate = !nextActive.isIn || this.#activeItem === null;
    if (shouldActivate) {
      this.#activeItem = nextActive;
      nextActive.isIn = true;
      nextActive.reveal();
    }
  }

  temporaryHide(): void {
    this.#isTemporarilyHidden = true;
    for (const item of this.#items) {
      item.recoveryState = item.state;
      item.hide();
    }
  }

  recover(): void {
    this.#isTemporarilyHidden = false;
    for (const item of this.#items) {
      if (item.recoveryState !== 'hidden') item.show();
    }
  }
}
