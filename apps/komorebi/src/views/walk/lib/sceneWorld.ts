import { TIME, WEATHER, type TimeOfDay } from '@views/walk/config/walk';
import { lampGlowAt } from '@views/walk/lib/nightLights';
import { sceneX, sceneY } from '@views/walk/lib/perspective';
import { settle } from '@views/walk/lib/renderBudget';
import type { SceneContext } from '@views/walk/lib/sceneContext';
import { CHILD_ORDER } from '@views/walk/lib/sceneSetup';
import type { WalkState } from '@views/walk/lib/walkState';
import { foregroundOrder } from '@views/walk/model/world/foregroundOrder';
import { DESTINATIONS } from '@views/walk/model/world/landmarks';
import { isIndoors } from '@views/walk/model/world/world';
import * as THREE from 'three';

const WARMTH_EPSILON = 0.002;
const ROAD_DRYING_RATE = 0.55;
const WARMTH_BY_TIME = { day: 0, evening: 1, night: 0.35 } satisfies Record<TimeOfDay, number>;

const easeLight = (current: number, target: number, lambda: number, dt: number) =>
  settle(THREE.MathUtils.damp(current, target, lambda, dt), target, WARMTH_EPSILON);

function easeAtmosphere(state: WalkState, dt: number): boolean {
  const targetWarmth = WARMTH_BY_TIME[state.timeOfDay];
  const targetDarkness = state.timeOfDay === TIME.night ? 1 : 0;
  const targetWetness = state.weather === WEATHER.rain ? 1 : 0;
  const targetMoisture = state.weather === WEATHER.afterRain ? 1 : 0;
  state.warmth = easeLight(state.warmth, targetWarmth, 2, dt);
  state.darkness = easeLight(state.darkness, targetDarkness, 2, dt);
  state.wetness = easeLight(state.wetness, targetWetness, 1.5, dt);
  state.roadMoisture = easeLight(state.roadMoisture, targetMoisture, ROAD_DRYING_RATE, dt);
  const isLightChanging = state.warmth !== targetWarmth || state.darkness !== targetDarkness;
  return isLightChanging || state.wetness !== targetWetness || state.roadMoisture !== targetMoisture;
}

function updateForegrounds(
  state: WalkState,
  container: HTMLElement,
  { foregrounds, roamers, schoolmates }: SceneContext['parts'],
  isResting: boolean,
) {
  const walkers = [
    isResting ? null : { ...state.position, order: CHILD_ORDER },
    roamers.standing,
    ...schoolmates.standing,
  ].filter((walker) => walker !== null);
  foregrounds.forEach((layer) => {
    const order = foregroundOrder(layer, walkers, state.region);
    layer.mesh.visible = order !== null;
    layer.mesh.renderOrder = order ?? 0;
  });
  container.dataset.playerOccluders = String(
    foregrounds.filter((layer) => layer.mesh.visible && layer.mesh.renderOrder > CHILD_ORDER).length,
  );
}

export function createWorldMotion({ container, state, parts }: SceneContext) {
  const {
    character,
    camera,
    background,
    child,
    markers,
    portalVisuals,
    fireflies,
    placeEffects,
    nightLights,
    life,
    roamers,
    schoolmates,
    waves,
    boats,
    countryside,
    leaves,
    rain,
    targetMarker,
  } = parts;
  function placeMarkers() {
    const shouldShowLandmarks = !state.isObserving && !state.sleeping;
    markers.forEach((marker, i) => {
      const point = DESTINATIONS[i]!;
      marker.visible = point.region === state.region && shouldShowLandmarks;
      marker.position.y =
        sceneY(point.z) + 2 + (state.reducedMotion ? 0 : Math.sin(state.sceneryTime * 1.5 + i) * 0.17);
    });
    portalVisuals.update(state.isObserving ? null : state.region);
    targetMarker.visible = state.route.length > 0 && state.greetingId === null;
    if (targetMarker.visible) {
      const target = state.route[state.route.length - 1]!;
      targetMarker.position.set(sceneX(target.x), sceneY(target.z) + 0.5, 1);
    }
  }
  function paintBackground(dt: number, size: number) {
    state.transition = Math.min(1, state.transition + dt * 1.8);
    background.uniforms.night!.value = state.darkness;
    background.uniforms.walker!.value.set((child.position.x + 60) / 120, (child.position.y + 40 + 1.8 * size) / 80);
    background.uniforms.rain!.value = isIndoors(state.region) ? 0 : state.wetness;
    background.uniforms.outdoorRain!.value = state.wetness;
    background.uniforms.afterRain!.value = state.roadMoisture;
    background.uniforms.time!.value = state.reducedMotion ? 0 : state.sceneryTime;
    background.uniforms.evening!.value = state.warmth;
    background.uniforms.fade!.value = state.transition;
  }
  function animateLife({ worldDt, actorDt, isResting }: { worldDt: number; actorDt: number; isResting: boolean }) {
    const isRaining = state.wetness > 0.5;
    fireflies.update(state.sceneryTime, isIndoors(state.region) ? 0 : state.darkness, state.reducedMotion);
    nightLights.update(state.region, state.darkness, state.sceneryTime, state.reducedMotion);
    placeEffects.update(worldDt);
    rain.update({
      dt: worldDt,
      level: isIndoors(state.region) ? 0 : state.wetness,
      camera: camera.position,
      isStill: state.reducedMotion,
      darkness: state.darkness,
      region: state.region,
    });
    life.update({
      region: state.region,
      dt: worldDt,
      elapsed: state.sceneryTime,
      darkness: state.darkness,
      isStill: state.reducedMotion,
      isRaining,
    });
    waves.update({
      region: state.region,
      dt: worldDt,
      darkness: state.darkness,
      isStill: state.reducedMotion,
      rain: state.wetness,
    });
    boats.update({ region: state.region, dt: worldDt, darkness: state.darkness, isStill: state.reducedMotion });
    leaves.update(state.region, worldDt, state.darkness, state.wetness, state.reducedMotion);
    countryside.update({
      region: state.region,
      dt: worldDt,
      darkness: state.darkness,
      isStill: state.reducedMotion,
      isRaining,
      player: state.position,
    });
    roamers.update({
      region: state.region,
      dt: worldDt,
      darkness: state.darkness,
      isStill: state.reducedMotion,
      isRaining,
      childZ: state.position.z,
    });
    container.dataset.visitor = roamers.visitor;
    schoolmates.update({
      region: state.region,
      dt: state.paused ? 0 : worldDt,
      actorDt,
      darkness: state.darkness,
      isStill: state.reducedMotion,
      isRaining,
      player: state.position,
    });
    container.dataset.schoolmates = String(schoolmates.standing.length);
    updateForegrounds(state, container, parts, isResting);
    character.setLight(state.darkness, lampGlowAt(state.region, state.position));
  }
  return { placeMarkers, easeAtmosphere: (dt: number) => easeAtmosphere(state, dt), paintBackground, animateLife };
}
