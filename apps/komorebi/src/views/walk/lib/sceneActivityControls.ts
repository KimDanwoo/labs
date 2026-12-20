import { WEATHER } from '@views/walk/config/walk';
import { type SceneContext, type WalkEngine } from '@views/walk/lib/sceneContext';
import { BALL_PHASE, type BallGame } from '@views/walk/model/ballGame';
import { SCHOOLMATE_ID } from '@views/walk/model/schoolmateRoster';
import { schoolmateGreetingPosition, schoolmatePlayPosition, schoolmateRestRoute } from '@views/walk/model/schoolmates';
import { isNearSpot } from '@views/walk/model/world/interactions';
import { findRoute } from '@views/walk/model/world/routing';
import { REGION } from '@views/walk/model/world/world';

export function createActivityControls({
  container,
  state,
  wake,
  parts,
}: SceneContext): Pick<
  WalkEngine,
  | 'reactToCompanion'
  | 'greetSchoolmate'
  | 'restWithSchoolmate'
  | 'endSchoolmateGreeting'
  | 'setBallGame'
  | 'setFishing'
  | 'finishSleep'
> {
  const { character, companions, bedRest, schoolmates, jump, keys } = parts;
  const canStayInYard = () => state.region === REGION.school && state.weather !== WEATHER.rain;
  const isBallBlocked = () => state.greetingId !== SCHOOLMATE_ID.boy || !canStayInYard();
  const greetedFriend = () => schoolmates.standing.find((friend) => friend.id === state.greetingId);
  const approachPlaySpot = () => {
    const friend = greetedFriend();
    const spot = friend ? schoolmatePlayPosition({ player: state.position, friend }) : null;
    if (!spot) return false;
    state.route = findRoute(state.position, spot, state.region);
    state.destination = null;
    jump.height = 0;
    jump.velocity = 0;
    return true;
  };
  const applyBallFrame = (frame: BallGame | null) => {
    const hasPhaseChanged = frame?.phase !== state.ballFrame?.phase;
    const isBallReturning = frame?.phase === BALL_PHASE.returning && state.ballFrame?.phase !== BALL_PHASE.returning;
    if (isBallReturning) state.companionAge = 0;
    state.ballFrame = frame;
    schoolmates.setBallGame(frame);
    if (hasPhaseChanged) wake();
  };
  return {
    reactToCompanion(reaction) {
      state.companionAge = 0;
      companions.react(reaction);
      wake();
    },
    greetSchoolmate(id) {
      const friend = schoolmates.greet(id, state.position);
      if (!friend) return false;
      const standing = schoolmateGreetingPosition({ player: state.position, friend, region: state.region });
      if (!standing) {
        schoolmates.endGreeting();
        return false;
      }
      state.greetingId = id;
      state.greetingAge = 0;
      state.route = standing === state.position ? [] : findRoute(state.position, standing, state.region);
      state.destination = null;
      keys.clear();
      jump.height = 0;
      jump.velocity = 0;
      jump.landing = 0;
      state.moveSpeed = 0;
      wake();
      return true;
    },
    restWithSchoolmate() {
      if (!canStayInYard()) return false;
      const friend = greetedFriend();
      if (!friend) return false;
      const route = schoolmateRestRoute({ player: state.position, friend });
      if (!route) return false;
      state.route = route;
      state.isRestingWithFriend = true;
      schoolmates.startRest();
      wake();
      return true;
    },
    endSchoolmateGreeting() {
      schoolmates.endGreeting();
      state.isRestingWithFriend = false;
      state.greetingAge = Infinity;
      state.greetingId = null;
      state.ballFrame = null;
      state.route = [];
      state.moveSpeed = 0;
      wake();
    },
    setBallGame(frame) {
      const isBlockedBall = frame && isBallBlocked();
      if (isBlockedBall) return false;
      const isAwayFromPlaySpot = frame && !state.ballFrame && !approachPlaySpot();
      if (isAwayFromPlaySpot) return false;
      if (frame === state.ballFrame) return state.route.length === 0;
      applyBallFrame(frame);
      return state.route.length === 0;
    },
    setFishing(frame) {
      const shouldStartFishing = frame && !state.fishingFrame;
      if (shouldStartFishing) {
        if (!isNearSpot('pier', state.position, state.region)) return;
        state.route = [];
        state.destination = null;
        keys.clear();
        state.heading = Math.PI / 2;
        state.moveSpeed = 0;
        jump.height = 0;
        jump.velocity = 0;
      }
      if (frame?.phase !== state.fishingFrame?.phase) state.fishingAge = 0;
      state.fishingFrame = frame;
      container.dataset.fishing = frame?.phase ?? 'none';
      wake();
    },
    finishSleep() {
      state.sleeping = false;
      bedRest.finish();
      character.setOpacity(1);
      wake();
    },
  };
}
