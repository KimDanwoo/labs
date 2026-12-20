'use client';

import { SCENE_MODE } from '@views/gostop/config/scene';
import {
  advancePlayer,
  choosePlayer,
  openPlayer,
  pendingScenesOf,
  sceneViewOf,
  skipPlayer,
} from '@views/gostop/lib/scene';
import { replayScenesOf } from '@views/gostop/lib/sceneSeen';
import { readStory, saveSeenScene } from '@views/gostop/lib/storyStore';
import { readWallet } from '@views/gostop/lib/walletStore';
import type { EndingChoice, PlayerStep, SceneAfter, ScenePlayer, SceneView } from '@views/gostop/model/types/scene';
import type { StoryState } from '@views/gostop/model/types/story';
import { useCallback, useMemo, useState } from 'react';

export interface SceneControl {
  view: SceneView | null;
  isPlaying: boolean;
  canReplay: boolean;
  begin: () => boolean;
  replay: () => void;
  next: () => void;
  skip: () => void;
  close: () => void;
  choose: (choice: EndingChoice) => void;
}

export const useScenes = (story: StoryState, onComplete: (after: SceneAfter) => void): SceneControl => {
  const [player, setPlayer] = useState<ScenePlayer | null>(null);

  const settle = useCallback(
    (current: ScenePlayer, step: PlayerStep) => {
      const isStory = current.mode === SCENE_MODE.STORY;
      const seenScene = isStory ? step.finished : null;
      if (seenScene) saveSeenScene(seenScene);
      setPlayer(step.player);
      if (step.player === null) onComplete(current.after);
    },
    [onComplete],
  );

  const begin = useCallback(() => {
    const opened = openPlayer(pendingScenesOf(readStory(), readWallet()), SCENE_MODE.STORY);
    setPlayer(opened);
    return opened !== null;
  }, []);

  const replay = useCallback(() => setPlayer(openPlayer(replayScenesOf(readStory()), SCENE_MODE.REPLAY)), []);

  const next = useCallback(() => {
    if (player) settle(player, advancePlayer(player));
  }, [player, settle]);

  const skip = useCallback(() => {
    if (player) settle(player, skipPlayer(player));
  }, [player, settle]);

  const close = useCallback(() => {
    if (player) settle(player, { player: null, finished: null });
  }, [player, settle]);

  const choose = useCallback(
    (choice: EndingChoice) => {
      if (player) setPlayer(choosePlayer(player, choice));
    },
    [player],
  );

  const view = useMemo(() => sceneViewOf(player), [player]);

  return useMemo(
    () => ({
      view,
      isPlaying: player !== null,
      canReplay: story.seen.length > 0,
      begin,
      replay,
      next,
      skip,
      close,
      choose,
    }),
    [view, player, story.seen.length, begin, replay, next, skip, close, choose],
  );
};
