import * as THREE from 'three/webgpu';

import { isArrivalClear } from '@views/drive/lib/engine/game/arrivalClearance';
import { Audio } from '@views/drive/lib/engine/game/audio';
import { ClosingManager } from '@views/drive/lib/engine/game/closingManager';
import { DayCycles } from '@views/drive/lib/engine/game/cycles/dayCycles';
import { YearCycles } from '@views/drive/lib/engine/game/cycles/yearCycles';
import { exposeDevProbe } from '@views/drive/lib/engine/game/devProbe';
import { Explosions } from '@views/drive/lib/engine/game/explosions';
import { FirstVisitGuide } from '@views/drive/lib/engine/game/firstVisitGuide';
import { Fog } from '@views/drive/lib/engine/game/fog';
import { bindGame } from '@views/drive/lib/engine/game/gameContext';
import { GameRegistry } from '@views/drive/lib/engine/game/gameRegistry';
import { driveResources, introResources } from '@views/drive/lib/engine/game/gameResources';
import { type GameSystems, loadRapier } from '@views/drive/lib/engine/game/gameSystems';
import { Inputs } from '@views/drive/lib/engine/game/inputs/inputs';
import { InteractivePoints } from '@views/drive/lib/engine/game/interactivePoints';
import { KonamiCode } from '@views/drive/lib/engine/game/konamiCode';
import { Lighting } from '@views/drive/lib/engine/game/lighting';
import { WorldMap } from '@views/drive/lib/engine/game/map';
import { Materials } from '@views/drive/lib/engine/game/materials';
import { Menu } from '@views/drive/lib/engine/game/menu';
import { Modals } from '@views/drive/lib/engine/game/modals';
import { Noises } from '@views/drive/lib/engine/game/noises';
import { Notifications } from '@views/drive/lib/engine/game/notifications';
import { Objects } from '@views/drive/lib/engine/game/objects';
import { Options } from '@views/drive/lib/engine/game/options';
import { Overlay } from '@views/drive/lib/engine/game/overlay';
import { bindPaperTheme } from '@views/drive/lib/engine/game/paperTheme';
import { Passport } from '@views/drive/lib/engine/game/passport';
import { Physics } from '@views/drive/lib/engine/game/physics/physics';
import { PhysicsVehicle } from '@views/drive/lib/engine/game/physics/physicsVehicle';
import { Player } from '@views/drive/lib/engine/game/player';
import { Quality } from '@views/drive/lib/engine/game/quality';
import { RayCursor } from '@views/drive/lib/engine/game/rayCursor';
import { Rendering } from '@views/drive/lib/engine/game/rendering';
import {
  isModel,
  type LoadedModel,
  type Resources,
  ResourcesLoader,
} from '@views/drive/lib/engine/game/resourcesLoader';
import { Respawns } from '@views/drive/lib/engine/game/respawns';
import { Reveal } from '@views/drive/lib/engine/game/reveal';
import { Terrain } from '@views/drive/lib/engine/game/terrain';
import { Ticker } from '@views/drive/lib/engine/game/ticker';
import { TICK_ORDER } from '@views/drive/lib/engine/game/tickOrder';
import { Time } from '@views/drive/lib/engine/game/time';
import { Tracks } from '@views/drive/lib/engine/game/tracks';
import { framesFor } from '@views/drive/lib/engine/game/utilities/animationFrames';
import { requireElement } from '@views/drive/lib/engine/game/utilities/requireElement';
import { yieldToMain } from '@views/drive/lib/engine/game/utilities/yieldToMain';
import { View } from '@views/drive/lib/engine/game/view';
import { Viewport } from '@views/drive/lib/engine/game/viewport';
import { Water } from '@views/drive/lib/engine/game/water';
import { Weather } from '@views/drive/lib/engine/game/weather';
import { Wind } from '@views/drive/lib/engine/game/wind';
import { showPreparingCard } from '@views/drive/lib/engine/game/world/introPrompt';
import { World } from '@views/drive/lib/engine/game/world/world';
import { Zones } from '@views/drive/lib/engine/game/zones';
import { setStartupStage, STARTUP } from '@views/drive/lib/engine/islandStartup';
import { WORLD_CONFIG } from '@views/drive/lib/engine/worldConfig';

const REVEAL_DELAY_FRAMES = 3;
const REVEAL_COMPILE_CAP_MS = 2500;
const WARM_NEAREST_BAND_MS = 400;
const SETTLE_FRAMES = 1;
const FONT_FACES = ['400 24px MaruBuri', '700 24px MaruBuri'];
const FONT_SAMPLE = '섬 여행 Aa1';

export class Game extends GameRegistry {
  #loadingProgress = 0;
  #isIntroShown = false;

  constructor() {
    super();
    bindGame(this);
    exposeDevProbe(this);
    this.#start().catch((error: unknown) => {
      setStartupStage(STARTUP.error);
      reportError(error);
    });
  }

  model(name: string): LoadedModel {
    const resource = this.resources[name];
    if (!resource) throw new Error(`Model ${name} is not loaded`);
    if (!isModel(resource)) throw new Error(`Model ${name} is not loaded`);
    return resource;
  }

  texture(name: string): THREE.Texture {
    const resource = this.resources[name];
    if (!resource) throw new Error(`Texture ${name} is not loaded`);
    if (isModel(resource)) throw new Error(`Texture ${name} is not loaded`);
    return resource;
  }

  async #start(): Promise<void> {
    const rapier = loadRapier();
    const { drive } = await this.#startBoot();
    this.#startIntro();
    await this.#startDrive(drive, rapier);
  }

  async #startBoot(): Promise<{ drive: Promise<Resources> }> {
    const domElement = this.provide('domElement', requireElement(document, '.game', HTMLElement));
    this.provide('canvasElement', requireElement(domElement, '.js-canvas', HTMLCanvasElement));
    document.documentElement.classList.add('is-started');

    this.provide('scene', new THREE.Scene());
    const resourcesLoader = this.provide('resourcesLoader', new ResourcesLoader());
    const drive = this.#loadDrive(resourcesLoader);
    this.provide('quality', new Quality());
    this.provide('ticker', new Ticker());
    this.provide('time', new Time());
    this.ticker.events.on('tick', () => this.#watchFrameRate(), TICK_ORDER.quality);
    this.provide('dayCycles', new DayCycles());
    this.provide('yearCycles', new YearCycles());
    this.provide('inputs', new Inputs([], ['intro']));
    this.provide('audio', new Audio());
    this.provide('notifications', new Notifications());
    this.provide('hints', new Notifications('.js-hints'));
    this.provide('rayCursor', new RayCursor());
    this.provide('viewport', new Viewport(domElement, this.quality.level));
    this.quality.events.on('change', (level) => this.viewport.applyQuality(level));
    this.provide('modals', new Modals());
    this.provide('menu', new Menu());
    const rendering = this.provide('rendering', new Rendering());
    await rendering.setRenderer();

    this.provide('resources', await resourcesLoader.load(introResources()));
    return { drive };
  }

  async #loadDrive(loader: ResourcesLoader): Promise<Resources> {
    const fonts = FONT_FACES.map((face) => document.fonts.load(face, FONT_SAMPLE));
    const resources = loader.load(driveResources(), (remaining, total) => {
      this.#showLoadingProgress(1 - remaining / total);
    });
    const [loaded] = await Promise.all([resources, ...fonts]);
    return loaded;
  }

  #showLoadingProgress(ratio: number): void {
    this.#loadingProgress = ratio;
    if (this.#isIntroShown) this.world.updateLoadingProgress(ratio);
  }

  #startIntro(): void {
    this.provide('passport', new Passport());
    this.provide('options', new Options());
    this.provide('respawns', new Respawns(WORLD_CONFIG.playerSpawn));
    this.provide('view', new View());
    this.rendering.setPostprocessing();
    this.rendering.start();
    this.provide('reveal', new Reveal());
    this.provide('noises', new Noises());
    this.provide('weather', new Weather());
    this.provide('wind', new Wind());
    this.provide('tracks', new Tracks());
    this.provide('lighting', new Lighting());
    bindPaperTheme();
    this.provide('fog', new Fog());
    this.provide('water', new Water());
    this.provide('materials', new Materials());
    this.provide('objects', new Objects());
    this.provide('explosions', new Explosions());
    this.provide('world', new World());
    this.#isIntroShown = true;
    this.world.updateLoadingProgress(this.#loadingProgress);
  }

  async #startDrive(drive: Promise<Resources>, rapierLoad: Promise<GameSystems['RAPIER']>): Promise<void> {
    const [loadedResources, rapier] = await Promise.all([drive, rapierLoad]);

    setStartupStage(STARTUP.graphics);
    showPreparingCard();
    const resumeTicks = this.ticker.hold(() => this.rendering.render());
    await this.#buildWorld(loadedResources, rapier);
    resumeTicks();
    await new Promise<void>((resolve) => this.ticker.wait(SETTLE_FRAMES, resolve));
    const resumeRendering = this.ticker.hold(() => undefined);
    const compileStartedAt = performance.now();
    let markCacheWarm = (): void => undefined;
    const cacheWarm = new Promise<void>((resolve) => {
      markCacheWarm = resolve;
    });
    let isRevealCapReached = false;
    const revealCap = framesFor(REVEAL_COMPILE_CAP_MS).then(() => {
      isRevealCapReached = true;
    });
    const visible = this.rendering
      .precompileVisible(
        () => {
          const isCacheWarm = performance.now() - compileStartedAt < WARM_NEAREST_BAND_MS;
          if (isCacheWarm) markCacheWarm();
        },
        () => isRevealCapReached,
      )
      .catch(reportError);
    const sceneReady = Promise.race([visible, revealCap]);
    await Promise.race([sceneReady, cacheWarm]);
    resumeRendering();
    let isSpawnReady = false;
    const spawn = this.respawns.getDefault().position.clone();
    const compiled = visible
      .then(() =>
        this.rendering.compileRemaining(spawn, () => {
          isSpawnReady = true;
        }),
      )
      .catch(reportError);
    const landed = new Promise<void>((resolve) => {
      this.ticker.wait(REVEAL_DELAY_FRAMES, () => {
        this.respawns.clearArrivals(isArrivalClear);
        this.reveal.start({ sceneReady, isLandingReady: () => isSpawnReady, onLanded: resolve });
      });
    });
    void Promise.all([compiled, landed]).then(() => this.rendering.warmOtherQuality());
  }

  async #buildWorld(loadedResources: Resources, rapier: GameSystems['RAPIER']): Promise<void> {
    const steps = [
      (): void => {
        this.provide('RAPIER', rapier);
        this.provide('resources', { ...loadedResources, ...this.resources });
        this.provide('terrain', new Terrain());
      },
      (): void => {
        this.provide('physics', new Physics());
        this.provide('physicalVehicle', new PhysicsVehicle());
      },
      (): void => {
        this.provide('zones', new Zones());
        this.provide('player', new Player());
        this.provide('closingManager', new ClosingManager());
        this.provide('interactivePoints', new InteractivePoints());
        this.provide('konamiCode', new KonamiCode());
      },
      (): void => {
        this.provide('map', new WorldMap());
      },
    ];
    for (const step of steps) {
      step();
      await yieldToMain();
    }
    await this.world.populate();
    this.respawns.aimArrivals(this.interactivePoints.reachableSpots());
    this.provide('guide', new FirstVisitGuide());
    this.provide('overlay', new Overlay());
  }

  #watchFrameRate(): void {
    const isPaused = this.has('view') && this.view.overview.amount > 0;
    const { elapsed, deltaAverage } = this.ticker;
    this.quality.observeFrame({ elapsed, deltaAverage, isPaused });
  }

  reset(): void {
    this.inputs.clearInteractiveButtons();
    this.player.respawn(undefined, () => {
      this.objects.resetAll();
      this.world.refreshAfterReset();
    });
  }
}
