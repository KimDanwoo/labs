import { SCENE_MOTION } from '@views/walk/config/walk';
import { startJump } from '@views/walk/lib/motion';
import type { SceneContext, WalkEngine } from '@views/walk/lib/sceneContext';
import type { SceneTravel } from '@views/walk/lib/sceneTravel';
import { START_REGION } from '@views/walk/lib/walkState';
import { SCENIC_PLACES } from '@views/walk/model/world/scenicPlaces';
import { SPAWN } from '@views/walk/model/world/world';

const ACTION_LOCK_MS = 2_200;

export function createMovementControls(
  { state, wake, parts }: SceneContext,
  { plan, redirect, switchRegion }: SceneTravel,
): Pick<WalkEngine, 'setMotion' | 'setInput' | 'playAction' | 'travelTo' | 'reset'> {
  const { placeEffects, jump, keys, portalInput, startPlate } = parts;
  const jumpOnPress = (pressed: boolean) => {
    const shouldJump = pressed && !state.paused;
    if (shouldJump) startJump(jump);
  };
  return {
    setMotion(mode) {
      state.paused = mode !== SCENE_MOTION.walking;
      state.isObserving = mode === SCENE_MOTION.observing;
      if (state.isObserving) {
        const place = SCENIC_PLACES.find(({ region }) => region === state.region);
        if (place) state.heading = place.observe.heading;
        state.route = [];
        state.destination = null;
        jump.height = 0;
        jump.velocity = 0;
        jump.landing = 0;
      }
      keys.clear();
      if (state.paused) placeEffects.clear();
      wake();
    },
    setInput(key, pressed) {
      if (!pressed) portalInput.release(key);
      const isBlockedPortalKey = pressed && portalInput.isBlocked(key);
      if (isBlockedPortalKey) return;
      if (key === 'shift') {
        state.touchSprint = pressed;
        return;
      }
      if (key === ' ') {
        jumpOnPress(pressed);
        return;
      }
      const isPausedPress = pressed && state.paused;
      if (isPausedPress) return;
      if (!pressed) {
        keys.delete(key);
        return;
      }
      keys.add(key);
      state.route = [];
      state.destination = null;
    },
    playAction(kind, at) {
      const now = performance.now();
      if (now < state.actionEndsAt) return false;
      state.actionEndsAt = now + ACTION_LOCK_MS;
      if (!state.reducedMotion) placeEffects.play(kind, at);
      wake();
      return true;
    },
    travelTo(id) {
      state.destination = id;
      redirect(plan());
    },
    reset() {
      state.destination = null;
      switchRegion(START_REGION, SPAWN, startPlate);
      keys.clear();
    },
  };
}
