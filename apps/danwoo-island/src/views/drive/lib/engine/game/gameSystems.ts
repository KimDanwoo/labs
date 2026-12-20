import type { Audio } from '@views/drive/lib/engine/game/audio';
import type { ClosingManager } from '@views/drive/lib/engine/game/closingManager';
import type { DayCycles } from '@views/drive/lib/engine/game/cycles/dayCycles';
import type { YearCycles } from '@views/drive/lib/engine/game/cycles/yearCycles';
import type { Explosions } from '@views/drive/lib/engine/game/explosions';
import type { FirstVisitGuide } from '@views/drive/lib/engine/game/firstVisitGuide';
import type { Fog } from '@views/drive/lib/engine/game/fog';
import type { Inputs } from '@views/drive/lib/engine/game/inputs/inputs';
import type { InteractivePoints } from '@views/drive/lib/engine/game/interactivePoints';
import type { KonamiCode } from '@views/drive/lib/engine/game/konamiCode';
import type { Lighting } from '@views/drive/lib/engine/game/lighting';
import type { WorldMap } from '@views/drive/lib/engine/game/map';
import type { Materials } from '@views/drive/lib/engine/game/materials';
import type { Menu } from '@views/drive/lib/engine/game/menu';
import type { Modals } from '@views/drive/lib/engine/game/modals';
import type { Noises } from '@views/drive/lib/engine/game/noises';
import type { Notifications } from '@views/drive/lib/engine/game/notifications';
import type { Objects } from '@views/drive/lib/engine/game/objects';
import type { Options } from '@views/drive/lib/engine/game/options';
import type { Overlay } from '@views/drive/lib/engine/game/overlay';
import type { Passport } from '@views/drive/lib/engine/game/passport';
import type { Physics } from '@views/drive/lib/engine/game/physics/physics';
import type { PhysicsVehicle } from '@views/drive/lib/engine/game/physics/physicsVehicle';
import type { Player } from '@views/drive/lib/engine/game/player';
import type { Quality } from '@views/drive/lib/engine/game/quality';
import type { RayCursor } from '@views/drive/lib/engine/game/rayCursor';
import type { Rendering } from '@views/drive/lib/engine/game/rendering';
import type { Resources, ResourcesLoader } from '@views/drive/lib/engine/game/resourcesLoader';
import type { Respawns } from '@views/drive/lib/engine/game/respawns';
import type { Reveal } from '@views/drive/lib/engine/game/reveal';
import type { Terrain } from '@views/drive/lib/engine/game/terrain';
import type { Ticker } from '@views/drive/lib/engine/game/ticker';
import type { Time } from '@views/drive/lib/engine/game/time';
import type { Tracks } from '@views/drive/lib/engine/game/tracks';
import type { View } from '@views/drive/lib/engine/game/view';
import type { Viewport } from '@views/drive/lib/engine/game/viewport';
import type { Water } from '@views/drive/lib/engine/game/water';
import type { Weather } from '@views/drive/lib/engine/game/weather';
import type { Wind } from '@views/drive/lib/engine/game/wind';
import type { World } from '@views/drive/lib/engine/game/world/world';
import type { Zones } from '@views/drive/lib/engine/game/zones';
import type * as THREE from 'three/webgpu';

type Rapier = typeof import('@dimforge/rapier3d-compat');

export interface GameSystems {
  domElement: HTMLElement;
  canvasElement: HTMLCanvasElement;
  scene: THREE.Scene;
  resourcesLoader: ResourcesLoader;
  quality: Quality;
  ticker: Ticker;
  time: Time;
  dayCycles: DayCycles;
  yearCycles: YearCycles;
  inputs: Inputs;
  audio: Audio;
  notifications: Notifications;
  hints: Notifications;
  rayCursor: RayCursor;
  viewport: Viewport;
  modals: Modals;
  menu: Menu;
  rendering: Rendering;
  resources: Resources;
  passport: Passport;
  options: Options;
  respawns: Respawns;
  view: View;
  reveal: Reveal;
  noises: Noises;
  weather: Weather;
  wind: Wind;
  tracks: Tracks;
  lighting: Lighting;
  fog: Fog;
  water: Water;
  materials: Materials;
  objects: Objects;
  explosions: Explosions;
  world: World;
  RAPIER: Rapier;
  terrain: Terrain;
  physics: Physics;
  physicalVehicle: PhysicsVehicle;
  zones: Zones;
  player: Player;
  closingManager: ClosingManager;
  interactivePoints: InteractivePoints;
  konamiCode: KonamiCode;
  map: WorldMap;
  overlay: Overlay;
  guide: FirstVisitGuide;
}

let rapierLoading: Promise<Rapier> | null = null;

async function importRapier(): Promise<Rapier> {
  const rapier = await import('@dimforge/rapier3d-compat');
  await rapier.init();
  return rapier;
}

export function loadRapier(): Promise<Rapier> {
  rapierLoading ??= importRapier().catch((error: unknown) => {
    rapierLoading = null;
    throw error;
  });
  return rapierLoading;
}
