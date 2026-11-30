import { DIALOG, FRIEND_ACTIVITY, WEATHER, type Dialog, type Weather } from '@views/walk/config/walk';
import { COMPANION_PANEL, type CompanionPanelKind } from '@views/walk/lib/companions';
import type { SceneStatus, WalkEngine } from '@views/walk/lib/scene';
import { SCHOOLMATES } from '@views/walk/model/schoolmateRoster';
import type { FriendActivity } from '@views/walk/model/types/friendActivity';
import { isNearSpot } from '@views/walk/model/world/interactions';
import type { Landmark } from '@views/walk/model/world/landmarks';
import type { PlaceAction } from '@views/walk/model/world/world';
import type { RefObject } from 'react';

interface WalkInteractionOptions {
  engineRef: RefObject<WalkEngine | null>;
  status: SceneStatus;
  isPaused: boolean;
  weather: Weather;
  onCue: (kind: PlaceAction) => void;
  onNotice: (message: string) => void;
  onCompanion: (panel: CompanionPanelKind) => void;
  onFishing: () => void;
  onDialog: (dialog: Dialog) => void;
  onFriend: (activity: FriendActivity) => void;
}

export function nearbySpots(status: SceneStatus) {
  return {
    isNearAquarium: isNearSpot('aquarium', status, status.region),
    isNearCat: isNearSpot('cat', status, status.region),
    isAtPier: isNearSpot('pier', status, status.region),
    isNearWardrobe: isNearSpot('wardrobe', status, status.region),
    isNearBoard: isNearSpot('board', status, status.region),
  };
}

export type NearbySpots = ReturnType<typeof nearbySpots>;

export function useWalkInteraction(options: WalkInteractionOptions) {
  const { engineRef, status, isPaused, weather, onCue, onNotice } = options;
  const { onCompanion, onFishing, onDialog, onFriend } = options;
  const spots = nearbySpots(status);
  const nearbyFriend = SCHOOLMATES.find((friend) => friend.id === status.schoolmateId);

  function playAction(landmark: Extract<Landmark, { action: object }>) {
    if (!engineRef.current?.playAction(landmark.action.kind, landmark)) return;
    onCue(landmark.action.kind);
    onNotice(landmark.action.caption);
  }

  const spotActions: { isNear: boolean; run: () => void }[] = [
    {
      isNear: spots.isNearAquarium || spots.isNearCat,
      run: () => onCompanion(spots.isNearAquarium ? COMPANION_PANEL.aquarium : COMPANION_PANEL.cat),
    },
    { isNear: spots.isAtPier, run: () => onFishing() },
    { isNear: spots.isNearWardrobe, run: () => onDialog(DIALOG.wardrobe) },
    { isNear: spots.isNearBoard, run: () => onDialog(DIALOG.chalkboard) },
  ];

  function interactWithLandmark(landmark: Landmark) {
    if ('observe' in landmark) {
      onDialog('rainLabel' in landmark.observe ? DIALOG.shelter : DIALOG.observe);
      return;
    }
    playAction(landmark);
  }

  function interact() {
    if (isPaused) return;
    const spotAction = spotActions.find((action) => action.isNear);
    if (spotAction) {
      spotAction.run();
      return;
    }
    const hasGreeted = nearbyFriend && engineRef.current?.greetSchoolmate(nearbyFriend.id);
    if (hasGreeted) {
      onFriend({ kind: FRIEND_ACTIVITY.greeting, id: nearbyFriend.id });
      return;
    }
    if (status.nearby) interactWithLandmark(status.nearby);
  }

  function promptHint(landmark: Landmark) {
    if ('observe' in landmark) {
      const isShelter = weather === WEATHER.rain && 'rainLabel' in landmark.observe;
      return isShelter ? landmark.observe.rainLabel : landmark.observe.label;
    }
    return landmark.action.label;
  }

  return { spots, nearbyFriend, interact, promptHint };
}
