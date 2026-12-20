import { isArrivalClear } from '@views/drive/lib/engine/game/arrivalClearance';
import type { Game } from '@views/drive/lib/engine/game/game';
import { ISLAND_PLACES } from '@views/drive/lib/engine/game/islandPlaces';
import { QUALITY } from '@views/drive/lib/engine/game/quality';

const PROBE_KEY = '__islandProbe';
const YEAR_PROGRESS = 0.5;
const IMMEDIATE = 0;
const COST_FRAMES = 4;
const TELEPORT_HEIGHT = 4;
const CLEAR_SKY = { rain: 0, snow: 0, clouds: 0, electricField: 0 } as const;

type Triple = [number, number, number];

interface ProbeSnapshot {
  elapsed: number;
  elapsedScaled: number;
  vehicle: { position: Triple; quaternion: [number, number, number, number]; velocity: Triple; speed: number };
  camera: Triple;
  area: { radius: number; near: number; far: number };
  quality: number;
  view: { radius: number; zoom: number; focus: [number, number]; areaFrame: [number, number, number] };
}

interface FrameCost {
  drawCalls: number;
  triangles: number;
  renderPasses: number;
  bufferWrites: number | null;
}

interface BufferQueue {
  writeBuffer: (...args: unknown[]) => unknown;
}

interface ProbePlace {
  place: string;
  arrival: [number, number];
  rotation: number;
  target: [number, number] | null;
  targetDistance: number | null;
  stampRadius: number | null;
  reach: number | null;
}

interface CircuitProbe {
  state: string;
  paused: boolean;
  time: number;
  reached: number;
  best: number | null;
  target: [number, number] | null;
}

interface IslandProbe {
  freezeDay: (progress: number) => void;
  freezeWeather: () => void;
  openMap: () => void;
  closeMap: () => void;
  moveTo: (place: string) => void;
  teleport: (x: number, z: number, rotation: number) => void;
  isClear: (x: number, z: number, rotation: number) => boolean;
  unreachablePoints: () => string[];
  places: () => ProbePlace[];
  areas: () => { x: number; z: number; radius: number }[];
  points: () => { text: string; x: number; z: number }[];
  activePoint: () => string | null;
  press: (key: string) => void;
  release: (key: string) => void;
  snapshot: () => ProbeSnapshot;
  circuit: () => CircuitProbe | null;
  circuitStart: () => void;
  frameCost: () => Promise<FrameCost>;
  setQuality: (level: keyof typeof QUALITY) => void;
}

const round = (value: number): number => Math.round(value * 1000) / 1000;
const triple = ({ x, y, z }: { x: number; y: number; z: number }): Triple => [round(x), round(y), round(z)];

const nextFrame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));

function isBufferQueue(value: unknown): value is BufferQueue {
  return value instanceof Object && typeof Reflect.get(value, 'writeBuffer') === 'function';
}

function bufferQueue(game: Game): BufferQueue | null {
  const device: unknown = Reflect.get(game.rendering.renderer.backend, 'device');
  const queue: unknown = device instanceof Object ? Reflect.get(device, 'queue') : null;
  return isBufferQueue(queue) ? queue : null;
}

function countBufferWrites(queue: BufferQueue): () => number {
  const write = queue.writeBuffer;
  let writes = 0;
  queue.writeBuffer = (...args) => {
    writes += 1;
    return write.apply(queue, args);
  };
  return () => {
    Reflect.deleteProperty(queue, 'writeBuffer');
    return writes;
  };
}

async function frameCost(game: Game): Promise<FrameCost> {
  const { info } = game.rendering.renderer;
  const queue = bufferQueue(game);
  const stopCounting = queue ? countBufferWrites(queue) : null;
  info.autoReset = false;
  info.reset();
  for (let frame = 0; frame < COST_FRAMES; frame += 1) await nextFrame();
  const { drawCalls, triangles, frameCalls } = info.render;
  info.autoReset = true;
  const perFrame = (total: number): number => Math.round(total / COST_FRAMES);
  return {
    drawCalls: perFrame(drawCalls),
    triangles: perFrame(triangles),
    renderPasses: perFrame(frameCalls),
    bufferWrites: stopCounting ? perFrame(stopCounting()) : null,
  };
}

function probePlaces(game: Game): ProbePlace[] {
  return ISLAND_PLACES.map(({ respawnName }) => {
    const { position, rotation } = game.respawns.getArrival(respawnName);
    const target = game.respawns.getTarget(respawnName);
    return {
      place: respawnName,
      arrival: [round(position.x), round(position.z)],
      rotation: round(rotation),
      target: target ? [round(target.x), round(target.z)] : null,
      targetDistance: target ? round(Math.hypot(target.x - position.x, target.z - position.z)) : null,
      stampRadius: target?.radius ?? null,
      reach: target?.reach ?? null,
    };
  });
}

function probeCircuit(game: Game): CircuitProbe | null {
  const circuit = game.world.areas?.circuit;
  if (!circuit) return null;
  const target = circuit.course.target?.position;
  return {
    state: circuit.state,
    paused: circuit.isPaused,
    time: circuit.run.clock.elapsed,
    reached: circuit.course.reachedCount,
    best: circuit.run.bestTime,
    target: target ? [target.x, target.z] : null,
  };
}

function createProbe(game: Game): IslandProbe {
  return {
    freezeDay: (progress) => {
      game.dayCycles.override.start({ progress }, IMMEDIATE);
      game.yearCycles.override.start({ progress: YEAR_PROGRESS }, IMMEDIATE);
    },
    freezeWeather: () => game.weather.override.start({ ...CLEAR_SKY }, IMMEDIATE),
    openMap: () => game.map.open(),
    closeMap: () => game.modals.close(),
    moveTo: (place) => {
      const respawn = game.respawns.getArrival(place);
      game.physicalVehicle.moveTo(respawn.position, respawn.rotation);
    },
    teleport: (x, z, rotation) => game.physicalVehicle.moveTo({ x, y: TELEPORT_HEIGHT, z }, rotation),
    isClear: (x, z, rotation) => isArrivalClear({ x, z, rotation }),
    unreachablePoints: () => game.respawns.unreachablePoints(isArrivalClear),
    places: () => probePlaces(game),
    areas: () => game.view.areas.map(({ x, z, radius }) => ({ x: round(x), z: round(z), radius: round(radius) })),
    points: () => game.interactivePoints.reachableSpots(),
    activePoint: () => game.interactivePoints.activeText,
    press: (key) => game.inputs.start(key),
    circuit: () => probeCircuit(game),
    circuitStart: () => game.world.areas?.circuit?.restart(),
    release: (key) => game.inputs.end(key),
    frameCost: () => frameCost(game),
    setQuality: (level) => game.quality.changeLevel(QUALITY[level]),
    snapshot: () => {
      const vehicle = game.physicalVehicle;
      const { x, y, z, w } = vehicle.quaternion;
      return {
        elapsed: round(game.ticker.elapsed),
        elapsedScaled: round(game.ticker.elapsedScaled),
        vehicle: {
          position: triple(vehicle.position),
          quaternion: [round(x), round(y), round(z), round(w)],
          velocity: triple(vehicle.velocity),
          speed: round(vehicle.speed),
        },
        camera: triple(game.view.camera.position),
        area: {
          radius: round(game.view.optimalArea.radius),
          near: round(game.view.optimalArea.nearDistance),
          far: round(game.view.optimalArea.farDistance),
        },
        quality: game.quality.level,
        view: {
          radius: round(game.view.spherical.radius.current),
          zoom: round(game.view.zoom.baseRatio),
          focus: [round(game.view.focusPoint.smoothedPosition.x), round(game.view.focusPoint.smoothedPosition.z)],
          areaFrame: [round(game.view.areaFrame.x), round(game.view.areaFrame.z), round(game.view.areaFrame.amount)],
        },
      };
    },
  };
}

export function exposeDevProbe(game: Game): void {
  if (process.env.NODE_ENV !== 'development') return;
  Reflect.set(window, PROBE_KEY, createProbe(game));
}
