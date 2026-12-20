export interface GhostPose {
  readonly position: { x: number; y: number; z: number };
  readonly quaternion: { x: number; y: number; z: number; w: number };
}

export const GHOST = { rate: 10, maxSeconds: 180, positionScale: 100, rotationScale: 1000, stride: 7 } as const;
export const GHOST_MAX_VALUES = GHOST.rate * GHOST.maxSeconds * GHOST.stride;
const POSITION_VALUES = 3;

type Frame = Float64Array;

const createFrame = (): Frame => new Float64Array(GHOST.stride);
const scaleAt = (offset: number): number => (offset < POSITION_VALUES ? GHOST.positionScale : GHOST.rotationScale);

export function createGhostPose(): GhostPose {
  return { position: { x: 0, y: 0, z: 0 }, quaternion: { x: 0, y: 0, z: 0, w: 1 } };
}

function writeFrame(frame: Frame, { position, quaternion }: GhostPose): void {
  frame[0] = position.x;
  frame[1] = position.y;
  frame[2] = position.z;
  frame[3] = quaternion.x;
  frame[4] = quaternion.y;
  frame[5] = quaternion.z;
  frame[6] = quaternion.w;
}

function writePose({ position, quaternion }: GhostPose, frame: Frame): void {
  const qx = frame[3] ?? 0;
  const qy = frame[4] ?? 0;
  const qz = frame[5] ?? 0;
  const qw = frame[6] ?? 1;
  const length = Math.hypot(qx, qy, qz, qw) || 1;
  position.x = frame[0] ?? 0;
  position.y = frame[1] ?? 0;
  position.z = frame[2] ?? 0;
  quaternion.x = qx / length;
  quaternion.y = qy / length;
  quaternion.z = qz / length;
  quaternion.w = qw / length;
}

function rotationSign(from: Frame, to: Frame): number {
  let dot = 0;
  for (let index = POSITION_VALUES; index < GHOST.stride; index += 1) dot += (from[index] ?? 0) * (to[index] ?? 0);
  return dot < 0 ? -1 : 1;
}

function mixAt(from: Frame, to: Frame, index: number, ratio: number, sign: number): number {
  const start = from[index] ?? 0;
  const target = (to[index] ?? start) * (index < POSITION_VALUES ? 1 : sign);
  return start + (target - start) * ratio;
}

export class GhostRecorder {
  #values: number[] = [];
  #previousTime = 0;
  #hasPrevious = false;
  readonly #previous = createFrame();
  readonly #current = createFrame();

  reset(): void {
    this.#values = [];
    this.#hasPrevious = false;
  }

  record(time: number, pose: GhostPose): void {
    writeFrame(this.#current, pose);
    if (!this.#hasPrevious) {
      this.#previous.set(this.#current);
      this.#previousTime = time;
      this.#hasPrevious = true;
    }
    const span = time - this.#previousTime;
    const sign = rotationSign(this.#previous, this.#current);
    for (;;) {
      const sampleTime = this.#values.length / GHOST.stride / GHOST.rate;
      const isDone = sampleTime > time || this.#values.length > GHOST_MAX_VALUES;
      if (isDone) break;
      const ratio = span > 0 ? (sampleTime - this.#previousTime) / span : 1;
      for (let index = 0; index < GHOST.stride; index += 1) {
        this.#values.push(Math.round(mixAt(this.#previous, this.#current, index, ratio, sign) * scaleAt(index)));
      }
    }
    this.#previous.set(this.#current);
    this.#previousTime = time;
  }

  finish(): number[] | null {
    const isUsable = this.#values.length >= GHOST.stride * 2 && this.#values.length <= GHOST_MAX_VALUES;
    return isUsable ? this.#values : null;
  }
}

const sampleFrom = createFrame();
const sampleTo = createFrame();
const sampleMixed = createFrame();

function readFrame(frame: Frame, data: readonly number[], index: number): void {
  for (let offset = 0; offset < GHOST.stride; offset += 1) {
    frame[offset] = (data[index * GHOST.stride + offset] ?? 0) / scaleAt(offset);
  }
}

export function sampleGhost(data: readonly number[], time: number, out = createGhostPose()): GhostPose | null {
  const lastIndex = Math.floor(data.length / GHOST.stride) - 1;
  const cursor = time * GHOST.rate;
  const isOutOfRange = lastIndex < 1 || cursor < 0 || cursor > lastIndex;
  if (isOutOfRange) return null;
  const index = Math.min(Math.floor(cursor), lastIndex - 1);
  readFrame(sampleFrom, data, index);
  readFrame(sampleTo, data, index + 1);
  const sign = rotationSign(sampleFrom, sampleTo);
  for (let offset = 0; offset < GHOST.stride; offset += 1) {
    sampleMixed[offset] = mixAt(sampleFrom, sampleTo, offset, cursor - index, sign);
  }
  writePose(out, sampleMixed);
  return out;
}
