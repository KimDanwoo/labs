import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import { getGame } from '@views/drive/lib/engine/game/gameContext';
import {
  concealedOffset,
  type LabelArt,
  labelArt,
  layoutLabel,
  oppositeAlign,
  type PointAlign,
} from '@views/drive/lib/engine/game/interactivePointArt';
import {
  CENTER_BIAS_NDC,
  DISC,
  fitPointGroup,
  HIT_RADIUS,
  type InteractivePointOptions,
  placePointGroup,
  type PointLook,
  type PointPart,
  type PointRegistry,
  REACH_BY_TEXT,
  RENDER_ORDER,
  setDepthTest,
  type SharedParts,
  tweenDisc,
  wearLook,
} from '@views/drive/lib/engine/game/interactivePointShared';
import { isOnScreen, type ScreenRect } from '@views/drive/lib/engine/game/labelSpacing';
import type { PointState } from '@views/drive/lib/engine/game/pointProximity';
import type { Intersect } from '@views/drive/lib/engine/game/rayCursor';

const HALF = 0.5;
const NDC_FAR = 1;

export class InteractivePoint {
  state: PointState;
  recoveryState: PointState;
  isIn = false;
  #isPeeking = false;
  #isLabelOut = false;
  readonly position: THREE.Vector2;
  readonly intersect: Intersect;
  readonly #points: PointRegistry;
  readonly #shared: SharedParts;
  readonly #options: InteractivePointOptions;
  readonly #defaultAlign: PointAlign;
  #align: PointAlign;
  readonly #group = new THREE.Group();
  readonly #label: THREE.Mesh;
  readonly #disc: THREE.Mesh;
  readonly #parts: PointPart[] = [];
  readonly #look: PointLook;
  readonly #screenCenter = new THREE.Vector3();
  readonly #screenUnit = new THREE.Vector3();

  constructor(points: PointRegistry, shared: SharedParts, options: InteractivePointOptions, isHidden: boolean) {
    const game = getGame();
    const state = options.state ?? 'concealed';
    const art = labelArt(options.text ?? '');
    this.#points = points;
    this.#shared = shared;
    this.#options = options;
    this.#defaultAlign = options.align ?? 'left';
    this.#align = this.#defaultAlign;
    this.position = new THREE.Vector2(options.position.x, options.position.z);
    this.state = isHidden ? 'hidden' : state;
    this.recoveryState = state;
    this.#look = {
      threshold: { value: 0 },
      lineThickness: { value: DISC.hidden.thickness },
      lineOffset: { value: DISC.hidden.offset },
      labelOffset: { value: 1 },
      labelMap: art.texture,
    };

    placePointGroup(this.#group, options.position);
    game.scene.add(this.#group);

    this.#label = this.#createLabel(art);
    this.#disc = this.#createDisc();
    this.intersect = game.rayCursor.addIntersect({
      active: false,
      shape: new THREE.Sphere(this.#group.position.clone(), HIT_RADIUS),
      onClick: () => {
        if (this.state !== 'hidden') this.interact();
      },
      onEnter: () => this.#points.focus(this),
      onLeave: () => this.#points.blur(this),
    });
    if (state === 'concealed') this.state = 'hidden';
  }

  #createPart(geometry: THREE.BufferGeometry, materials: PointPart['materials']): THREE.Mesh {
    const mesh = new THREE.Mesh(geometry, materials.tested);
    wearLook(mesh, this.#look);
    this.#parts.push({ mesh, materials });
    mesh.visible = false;
    this.#group.add(mesh);
    return mesh;
  }

  #createLabel(art: LabelArt): THREE.Mesh {
    const label = this.#createPart(this.#shared.label, this.#shared.labelMaterials);
    label.renderOrder = RENDER_ORDER.label;
    label.position.z = -0.01;
    layoutLabel(label, art);
    return label;
  }

  #alignTowardScreenCenter(): void {
    const { camera } = getGame().view;
    const ndcX = this.#group.getWorldPosition(new THREE.Vector3()).project(camera).x;
    const awayFromCenter = ndcX < 0 ? 'right' : 'left';
    const align = Math.abs(ndcX) < CENTER_BIAS_NDC ? this.#defaultAlign : oppositeAlign(awayFromCenter);
    if (align === this.#align) return;
    this.#align = align;
    this.#look.labelOffset.value = concealedOffset(align);
  }

  #createDisc(): THREE.Mesh {
    const disc = this.#createPart(this.#shared.plane, this.#shared.discMaterials);
    disc.renderOrder = RENDER_ORDER.disc;
    return disc;
  }

  get text(): string {
    return this.#options.text ?? '';
  }

  get reach(): number | undefined {
    return this.#options.reach ?? REACH_BY_TEXT[this.text];
  }

  get place(): string | undefined {
    return this.#options.place;
  }

  hide(): void {
    if (this.state === 'hidden') return;
    this.state = 'hidden';
    this.#isPeeking = false;
    this.intersect.active = false;
    tweenDisc(this.#look, DISC.hidden, { ease: 'back.in(4.5)', duration: 0.6 }, () => {
      this.#disc.visible = false;
      this.#isLabelOut = false;
    });
    gsap.to(this.#look.labelOffset, { value: 1, ease: 'power2.in', duration: 0.6, overwrite: true });
    this.#points.release(this);
    this.#options.onHide?.();
  }

  reveal(): void {
    if (this.state === 'open') return;
    this.state = 'open';
    this.#isPeeking = false;
    this.intersect.active = true;
    this.#disc.visible = true;
    this.#alignTowardScreenCenter();
    this.#isLabelOut = true;
    tweenDisc(this.#look, DISC.hidden, { ease: 'power2.in', duration: 0.2 });
    gsap.to(this.#look.labelOffset, { value: 0, ease: 'power2.out', duration: 0.6, delay: 0.2, overwrite: true });
    setDepthTest(this.#parts, false);
    this.#shared.sounds.reveal.play();
    this.#options.onReveal?.();
  }

  conceal(): void {
    if (this.state === 'concealed') return;
    const ease = this.state === 'hidden' ? 'power2.out' : 'back.in(4.5)';
    this.state = 'concealed';
    this.intersect.active = true;
    this.#disc.visible = true;
    tweenDisc(this.#look, DISC.concealed, { ease, duration: 0.6, delay: 0.2 }, () => this.#settleConcealed());
    gsap.to(this.#look.labelOffset, {
      value: concealedOffset(this.#align),
      ease: 'power2.in',
      duration: 0.6,
      overwrite: true,
    });
    this.#shared.sounds.conceal.play();
    this.#options.onConceal?.();
  }

  peek(): void {
    if (this.#isPeeking) return;
    if (this.state !== 'concealed') return;
    this.#isPeeking = true;
    this.#alignTowardScreenCenter();
    this.#isLabelOut = true;
    setDepthTest(this.#parts, false);
    tweenDisc(this.#look, DISC.hidden, { ease: 'power2.in', duration: 0.2 });
    gsap.to(this.#look.labelOffset, { value: 0, ease: 'power2.out', duration: 0.6, overwrite: true });
  }

  unpeek(): void {
    if (!this.#isPeeking) return;
    this.#isPeeking = false;
    if (this.state !== 'concealed') return;
    tweenDisc(this.#look, DISC.concealed, { ease: 'power2.out', duration: 0.6, delay: 0.2 });
    gsap.to(this.#look.labelOffset, {
      value: concealedOffset(this.#align),
      ease: 'power2.in',
      duration: 0.6,
      overwrite: true,
      onComplete: () => this.#settleConcealed(),
    });
  }

  #settleConcealed(): void {
    if (this.#isPeeking) return;
    if (this.state !== 'concealed') return;
    this.#isLabelOut = false;
    setDepthTest(this.#parts, true);
  }

  interact(): void {
    this.#points.noteInteraction(this);
    this.#options.onInteract?.();
  }

  screenLabel(): ScreenRect | null {
    const isShown = this.#isLabelOut && this.#group.visible;
    const rect = isShown ? this.#labelRect() : null;
    this.#label.visible = rect !== null;
    return rect;
  }

  #labelRect(): ScreenRect | null {
    const { view, viewport } = getGame();
    const center = this.#group.localToWorld(this.#screenCenter.set(0, 0, 0)).project(view.camera);
    const unit = this.#group.localToWorld(this.#screenUnit.set(1, 0, 0)).project(view.camera);
    const pixelsPerUnit = (unit.x - center.x) * HALF * viewport.width;
    const isProjectable = center.z < NDC_FAR && pixelsPerUnit > 0;
    if (!isProjectable) return null;
    const { scale } = this.#label;
    const half = scale.x * HALF * pixelsPerUnit;
    const halfHeight = scale.y * HALF * pixelsPerUnit;
    const x = (center.x * HALF + HALF) * viewport.width;
    const y = (HALF - center.y * HALF) * viewport.height;
    const rect = { left: x - half, right: x + half, top: y - halfHeight, bottom: y + halfHeight };
    return isOnScreen(rect, viewport.width, viewport.height) ? rect : null;
  }

  fit(): void {
    fitPointGroup(this.#group);
  }

  setMuted(isMuted: boolean): void {
    this.#group.visible = !isMuted;
  }

  show(): void {
    if (this.isIn) this.reveal();
    else this.conceal();
    this.#points.requestTest();
  }
}
