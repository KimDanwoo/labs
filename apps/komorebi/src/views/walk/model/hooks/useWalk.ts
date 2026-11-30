'use client';

import { DIALOG, isScenicRest, SCENE_MOTION, WEATHER, type SceneMotion } from '@views/walk/config/walk';
import type { WalkEngine } from '@views/walk/lib/scene';
import { useActivities } from '@views/walk/model/hooks/useActivities';
import { useAmbience, useAmbienceScene } from '@views/walk/model/hooks/useAmbience';
import { useEngineCommands } from '@views/walk/model/hooks/useEngineCommands';
import { useIsFirstVisit } from '@views/walk/model/hooks/useIsFirstVisit';
import { useShortcuts } from '@views/walk/model/hooks/useShortcuts';
import { useToast } from '@views/walk/model/hooks/useToast';
import { useVillageDay } from '@views/walk/model/hooks/useVillageDay';
import { useWalkDialog } from '@views/walk/model/hooks/useWalkDialog';
import { useWalkEngine } from '@views/walk/model/hooks/useWalkEngine';
import { useWalkInteraction } from '@views/walk/model/hooks/useWalkInteraction';
import { SCHOOL_REGION } from '@views/walk/model/schoolmateRoster';
import { schoolRegion } from '@views/walk/model/schoolmates';
import { appearanceStore } from '@views/walk/model/store/appearance';
import { useRef, useState, useSyncExternalStore } from 'react';

export type WalkModel = ReturnType<typeof useWalk>;

function sceneMotion(isPaused: boolean, dialog: (typeof DIALOG)[keyof typeof DIALOG]): SceneMotion {
  if (isScenicRest(dialog)) return SCENE_MOTION.observing;
  return isPaused ? SCENE_MOTION.paused : SCENE_MOTION.walking;
}

export function useWalk() {
  const landscapeRef = useRef<HTMLDivElement>(null);
  const engine = useRef<WalkEngine | null>(null);
  const [isSprinting, setIsSprinting] = useState(false);
  const [hasGuided, setHasGuided] = useState(false);
  const [isSleeping, setIsSleeping] = useState(false);
  const appearance = useSyncExternalStore(appearanceStore.subscribe, appearanceStore.get, appearanceStore.getServer);
  const activities = useActivities(engine, focusScene);
  const isBusy = isSleeping || activities.isActive;
  const { dialog, setDialog, closeDialog, closeAtlas, openDialog } = useWalkDialog(isBusy, focusScene);
  const isPaused = dialog !== DIALOG.none || isBusy;
  const motion = sceneMotion(isPaused, dialog);
  const today = useVillageDay({ isPaused: motion === SCENE_MOTION.paused, isSheltered: dialog === DIALOG.shelter });
  const timeOfDay = today.time;
  const weather = today.weather;
  const isRaining = weather === WEATHER.rain;
  const toast = useToast();
  const isFirstVisit = useIsFirstVisit();
  const ambience = useAmbience(() => toast.notify('이 브라우저에서는 소리를 재생할 수 없어요.'));
  const { isReady, error, status, hasWalked } = useWalkEngine(
    landscapeRef,
    {
      appearance,
      timeOfDay,
      weather,
      isSprinting,
      motion,
      onNotice: toast.notify,
      onStep: ambience.step,
      onSleep: () => setIsSleeping(true),
    },
    engine,
  );
  useAmbienceScene(ambience.setScene, { region: status.region, time: timeOfDay, weather });
  const hasStarted = hasWalked || hasGuided;

  function focusScene() {
    landscapeRef.current?.querySelector('canvas')?.focus({ preventScroll: true });
  }

  const interaction = useWalkInteraction({
    engineRef: engine,
    status,
    isPaused,
    weather,
    onCue: ambience.cue,
    onNotice: toast.notify,
    onCompanion: activities.openCompanion,
    onFishing: activities.startFishing,
    onDialog: setDialog,
    onFriend: activities.startFriend,
  });

  const commands = useEngineCommands({
    engineRef: engine,
    onNotice: toast.notify,
    onGuided: () => setHasGuided(true),
    onCloseAtlas: closeAtlas,
  });
  useShortcuts({ isEnabled: !isPaused, onDiscover: interaction.interact, onOpenMap: () => setDialog(DIALOG.map) });

  return {
    landscapeRef,
    engine,
    appearance,
    activities,
    ambience,
    toast,
    today,
    timeOfDay,
    isRaining,
    isFirstVisit,
    isReady,
    error,
    status,
    hasStarted,
    isBusy,
    isPaused,
    isSprinting,
    isSleeping,
    dialog,
    closeDialog,
    closeAtlas,
    openDialog,
    friendRegion: schoolRegion(status.region),
    canMeetInYard: status.region === SCHOOL_REGION.yard && !isRaining,
    toggleSprint: () => setIsSprinting((value) => !value),
    finishSleep: () => {
      engine.current?.finishSleep();
      setIsSleeping(false);
      focusScene();
    },
    ...interaction,
    ...commands,
  };
}
