import gsap from 'gsap';
import * as THREE from 'three/webgpu';

import content from '@views/drive/lib/engine/data/danwoo';
import type { ProjectContent } from '@views/drive/lib/engine/data/worldContent';
import { motionSeconds } from '@views/drive/lib/engine/game/utilities/reducedMotion';
import type { CinematicShot } from '@views/drive/lib/engine/game/view/cinematic';
import { SPHERICAL } from '@views/drive/lib/engine/game/view/viewConfig';
import { Area } from '@views/drive/lib/engine/game/world/areas/area';
import { playGroups } from '@views/drive/lib/engine/game/world/areas/areaPoint';
import { BottleBeach } from '@views/drive/lib/engine/game/world/areas/bottleBeach';
import { bottleCaption } from '@views/drive/lib/engine/game/world/areas/bottleRules';
import { clearPostcardBooth, Postcard } from '@views/drive/lib/engine/game/world/areas/postcardRack';
import { hideForgeTools } from '@views/drive/lib/engine/game/world/areas/projectsAreaConfig';
import { ShowcaseImages } from '@views/drive/lib/engine/game/world/areas/showcaseImages';
import {
  bindShowcaseInputs,
  showcaseCaption,
  ShowcaseSession,
  type ShowcaseState,
} from '@views/drive/lib/engine/game/world/areas/showcaseSession';
import { UrlSign, urlSignIntersect } from '@views/drive/lib/engine/game/world/areas/showcaseSigns';
import { createShades } from '@views/drive/lib/engine/game/world/areas/showcaseVisuals';
import { removeAwardsTable } from '@views/drive/lib/engine/game/world/islandReskins';
import { rebuildVillageProps } from '@views/drive/lib/engine/game/world/islandVillage';

const INSTANT = 0;
const ANNOUNCE_DELAY = 0.15;
const CARD_YAW = SPHERICAL.theta;
const STAND = { height: 1.75, forward: 0.9 } as const;
const TUCKED_SCALE = 0.05;
const RISE = { delay: 0.35, duration: 1.1, ease: 'back.out(1.2)' } as const;
const SINK = { duration: 0.6, ease: 'power2.in' } as const;

export class ProjectsArea extends Area {
  readonly #projects = content.projects;
  #index = 0;
  #shown: ProjectContent | null = null;
  #shot: CinematicShot;
  readonly #shades = createShades();
  readonly #images: ShowcaseImages;
  readonly #card: Postcard;
  readonly #url: UrlSign;
  readonly #session: ShowcaseSession;
  readonly #beach: BottleBeach;
  readonly #setCaption = showcaseCaption();
  readonly #mouth = new THREE.Vector3();

  constructor(model: THREE.Object3D) {
    super(model);
    const require = (name: string): THREE.Object3D => this.requireReference(name);
    bindShowcaseInputs({
      isOpen: () => this.#session.isOpen,
      openUrl: () => this.#url.open(),
      close: () => this.close(),
    });
    this.#images = new ShowcaseImages({
      mesh: require('images'),
      shades: this.#shades,
      currentKey: () => this.#shown?.images[0] ?? '',
    });
    this.#url = new UrlSign({ group: require('url'), shades: this.#shades, getUrl: () => this.#shown?.url ?? '' });
    const urlIntersect = urlSignIntersect(this.#url, require('intersectUrl'));
    this.#card = new Postcard(require('images'), [require('url')]);
    this.#card.group.visible = false;
    this.objects.hideable = this.objects.hideable.filter((object) => object.parent !== this.#card.group);
    this.#shot = this.#card.moveTo(this.#card.group.position, CARD_YAW);
    hideForgeTools(require);
    this.#session = new ShowcaseSession({
      shot: () => this.#shot,
      shades: this.#shades,
      setIntersectsActive: (isActive) => {
        urlIntersect.active = isActive;
      },
    });
    this.#beach = new BottleBeach({
      area: this,
      projects: this.#projects,
      onOpen: (index) => this.#openBottle(index),
      onNear: (index) => this.#images.preload(this.#projects[index]?.images[0] ?? ''),
    });
    this.#show(0);
  }

  override setObjects(): void {
    clearPostcardBooth(this.model);
    rebuildVillageProps(this.model);
    removeAwardsTable(this.model);
    super.setObjects();
  }

  get state(): ShowcaseState {
    return this.#session.state;
  }

  get isShown(): boolean {
    return this.#session.isShown;
  }

  close(): void {
    if (this.#session.isHidden) return;
    this.#session.close();
    this.#setCaption('');
    this.#sinkCard();
  }

  #show(index: number): void {
    this.#index = index;
    this.#shown = this.#projects[index] ?? null;
    this.#images.update('next', INSTANT);
    this.#url.show();
  }

  #openBottle(index: number): void {
    if (this.#session.isShown) return;
    this.#show(index);
    const yaw = this.#beach.viewYaw(index);
    this.#shot = this.#card.moveTo(this.#standPosition(index, yaw), yaw);
    this.#beach.uncork(index, () => playGroups(this, ['click', 'slide']));
    this.#riseCard(index);
    this.#session.open();
    gsap.delayedCall(ANNOUNCE_DELAY, () => this.#announce());
  }

  #standPosition(index: number, yaw: number): THREE.Vector3 {
    const ground = this.#beach.groundPosition(index);
    const forward = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(STAND.forward);
    return ground.add(forward).setY(ground.y + STAND.height);
  }

  #riseCard(index: number): void {
    const { group } = this.#card;
    const stand = group.position.clone();
    const mouth = this.#beach.mouthPosition(index, this.#mouth);
    gsap.killTweensOf([group.position, group.scale]);
    group.position.copy(mouth);
    group.scale.setScalar(TUCKED_SCALE);
    group.visible = true;
    const tween = { delay: motionSeconds(RISE.delay), duration: motionSeconds(RISE.duration), ease: RISE.ease };
    gsap.to(group.position, { x: stand.x, y: stand.y, z: stand.z, ...tween });
    gsap.to(group.scale, { x: 1, y: 1, z: 1, ...tween });
  }

  #sinkCard(): void {
    const { group } = this.#card;
    const mouth = this.#beach.mouthPosition(this.#index, this.#mouth);
    const tween = { duration: motionSeconds(SINK.duration), ease: SINK.ease, overwrite: true };
    gsap.to(group.position, { x: mouth.x, y: mouth.y, z: mouth.z, ...tween });
    gsap.to(group.scale, {
      x: TUCKED_SCALE,
      y: TUCKED_SCALE,
      z: TUCKED_SCALE,
      ...tween,
      onComplete: () => {
        group.visible = false;
      },
    });
  }

  #announce(): void {
    if (this.#session.isHidden) return;
    this.#setCaption(bottleCaption(this.#shown, this.#index, this.#beach.count));
  }
}
