import { type SceneContext } from '@views/walk/lib/sceneContext';
import { type BedRestFrame, type Stride } from '@views/walk/lib/scenePlayer';
import { type SchoolmateId } from '@views/walk/model/schoolmateRoster';
import { nearestSchoolmate } from '@views/walk/model/schoolmates';
import { closestLandmark, type Landmark } from '@views/walk/model/world/landmarks';
import { scenicSeat } from '@views/walk/model/world/scenicPlaces';
import { type Point, type Region } from '@views/walk/model/world/world';

export type SceneStatus = Point & {
  region: Region;
  walking: boolean;
  nearby: Landmark | null;
  schoolmateId: SchoolmateId | null;
};

export function motionLabel(isAirborne: boolean, isMoving: boolean, isSprinting: boolean) {
  if (isAirborne) return 'jumping';
  if (!isMoving) return 'idle';
  return isSprinting ? 'sprinting' : 'running';
}

const STATUS_KEYS = ['x', 'z', 'region', 'walking', 'nearby', 'schoolmateId'] as const satisfies (keyof SceneStatus)[];
export const hasStatusChanged = (previous: SceneStatus, next: SceneStatus) =>
  STATUS_KEYS.some((key) => previous[key] !== next[key]);

function restLabel(state: SceneContext['state'], rest: BedRestFrame | null): string {
  const isTucked = rest !== null && rest.tucked > 0.99;
  if (state.sleeping) return isTucked ? 'tucked' : 'settling';
  const isSeated = state.isObserving && scenicSeat(state.region) !== undefined;
  return isSeated ? 'seated' : '';
}

export function createStatusReporter({ container, state, parts, options: { onStatus } }: SceneContext) {
  const { schoolmates, jump } = parts;
  function reportStatus({ walking, sprinting }: Stride, rest: BedRestFrame | null) {
    container.dataset.position = `${state.position.x.toFixed(2)},${state.position.z.toFixed(2)}`;
    const ballFriend = state.ballFrame ? schoolmates.standing.find((friend) => friend.id === state.greetingId) : null;
    container.dataset.ballDistance = ballFriend
      ? Math.hypot(ballFriend.x - state.position.x, ballFriend.z - state.position.z).toFixed(2)
      : '';
    container.dataset.schoolmatePositions = schoolmates.standing
      .map(({ x, z }) => `${x.toFixed(2)},${z.toFixed(2)}`)
      .join(' ');
    container.dataset.motion = state.sleeping ? 'sleeping' : motionLabel(jump.height > 0, walking, sprinting);
    container.dataset.rest = restLabel(state, rest);
    const nextStatus: SceneStatus = {
      ...state.position,
      region: state.region,
      walking,
      nearby: closestLandmark(state.position.x, state.position.z, state.region),
      schoolmateId: nearestSchoolmate(schoolmates.standing, state.position),
    };
    const isUnchangedStatus = state.previousStatus && !hasStatusChanged(state.previousStatus, nextStatus);
    if (isUnchangedStatus) return;
    state.previousStatus = nextStatus;
    onStatus(nextStatus);
  }
  return reportStatus;
}
