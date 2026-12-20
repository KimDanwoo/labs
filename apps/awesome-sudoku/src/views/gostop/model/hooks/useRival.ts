'use client';

import { BUBBLE_MS } from '@views/gostop/config/rival';
import { quietTalk, talkAfterCue } from '@views/gostop/lib/kibitz';
import { rivalReaction } from '@views/gostop/lib/rival';
import { bubbleCueOf, isNewCue } from '@views/gostop/lib/rivalView';
import type { GameState } from '@views/gostop/model/types/gostop';
import type { CompanionId, ShownKibitz, TableTalk } from '@views/gostop/model/types/kibitz';
import type { PlaybackStep } from '@views/gostop/model/types/playback';
import type { BubbleCue, Mood, RivalReaction, ShownBubble } from '@views/gostop/model/types/rival';
import type { RivalId } from '@views/gostop/model/types/story';
import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';

export interface RivalView {
  rival: RivalReaction;
  rivalMood: Mood;
  rivalBubble: ShownBubble | null;
  kibitz: ShownKibitz | null;
}

interface RivalTalk {
  game: GameState;
  step: PlaybackStep | null;
  rivalId: RivalId;
  gameId: string | null;
  companions: readonly CompanionId[];
}

type TalkVoice = 'bubble' | 'kibitz';

const useFading = (talk: TableTalk, voice: TalkVoice, setTalk: Dispatch<SetStateAction<TableTalk>>): void => {
  const shown = talk[voice];
  useEffect(() => {
    if (shown === null) return undefined;
    const timer = setTimeout(() => setTalk((current) => ({ ...current, [voice]: null })), BUBBLE_MS);
    return () => clearTimeout(timer);
  }, [shown, voice, setTalk]);
};

export const useRival = ({ game, step, rivalId, gameId, companions }: RivalTalk): RivalView => {
  const rival = useMemo(() => rivalReaction(game, step, rivalId), [game, step, rivalId]);
  const [lastCue, setLastCue] = useState<BubbleCue | null>(null);
  const [talk, setTalk] = useState<TableTalk>(() => quietTalk(gameId));
  const cue = bubbleCueOf(game, rival);
  const isStaleBubble = talk.bubble !== null && game.lastTurn === null && game.result === null;

  if (isStaleBubble) setTalk({ ...talk, bubble: null });

  if (isNewCue(cue, lastCue)) {
    setLastCue(cue);
    setTalk(talkAfterCue(talk, cue, { companions, deck: game.table.deck.length, gameId }));
  }

  useFading(talk, 'bubble', setTalk);
  useFading(talk, 'kibitz', setTalk);

  const { bubble, kibitz } = talk;
  return useMemo(
    () => ({ rival, rivalMood: bubble?.mood ?? rival.mood, rivalBubble: bubble, kibitz }),
    [rival, bubble, kibitz],
  );
};
