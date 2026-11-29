import { createCryptoRandom, type RandomInt } from '@shared/lib/random';
import { COMPUTER_DELAY_MS, GAME_ACTION, SIDE } from '@views/gostop/config/game';
import {
  GAME_ID_BOUND,
  GAME_ID_PARTS,
  GAME_ID_RADIX,
  MOTION,
  PASS_LEAVE_MS,
  PLAYBACK_ACTION,
  SHOWN_MS,
  SPEED_FACTOR,
} from '@views/gostop/config/playback';
import { boardView, type BoardView } from '@views/gostop/lib/board';
import { shuffleDealableDeck } from '@views/gostop/lib/deck';
import { flightPlanOf, type FlightPlan } from '@views/gostop/lib/flight';
import { withMoneyLine, type DailyBonus } from '@views/gostop/lib/moneyView';
import { shownLeadOf } from '@views/gostop/lib/shakeView';
import { useAudioContext } from '@views/gostop/model/hooks/useAudioContext';
import { useCapturedSheet, type CapturedSheetControl } from '@views/gostop/model/hooks/useCapturedSheet';
import { useCoinSound } from '@views/gostop/model/hooks/useCoinSound';
import { useComputerTurn } from '@views/gostop/model/hooks/useComputerTurn';
import { useCutIn, type ShownCutIn } from '@views/gostop/model/hooks/useCutIn';
import { useDecideSheet, type DecideSheetControl } from '@views/gostop/model/hooks/useDecideSheet';
import { useFlash, type Flash } from '@views/gostop/model/hooks/useFlash';
import { useGameRecord } from '@views/gostop/model/hooks/useGameRecord';
import { useGameSound } from '@views/gostop/model/hooks/useGameSound';
import { useGostopSettings, type GostopSettingsControl } from '@views/gostop/model/hooks/useGostopSettings';
import { useHandFocusRequest, type HandFocusControl } from '@views/gostop/model/hooks/useHandFocusRequest';
import { usePlaybackClock } from '@views/gostop/model/hooks/usePlaybackClock';
import { useReducedMotion } from '@views/gostop/model/hooks/useReducedMotion';
import { useRival, type RivalView } from '@views/gostop/model/hooks/useRival';
import { useWallet } from '@views/gostop/model/hooks/useWallet';
import { INITIAL_PLAYBACK, playbackReducer } from '@views/gostop/model/reducer/playbackReducer';
import type { GameAction, Side } from '@views/gostop/model/types/gostop';
import type { Settlement, Wallet } from '@views/gostop/model/types/money';
import type { PlaybackStep, ShownLead } from '@views/gostop/model/types/playback';
import type { GameRecord } from '@views/gostop/model/types/record';
import { useCallback, useMemo, useReducer, useState } from 'react';

export interface GostopGame
  extends BoardView, GostopSettingsControl, CapturedSheetControl, DecideSheetControl, HandFocusControl, RivalView {
  announcement: string;
  cutIn: ShownCutIn | null;
  shownLead: Flash<ShownLead> | null;
  spentPass: Flash<Side> | null;
  step: PlaybackStep | null;
  flight: FlightPlan | null;
  record: GameRecord;
  wallet: Wallet;
  settlement: Settlement | null;
  bonus: DailyBonus | null;
  dismissBonus: () => void;
  canSetStake: boolean;
  setStake: (stake: number) => void;
  isReducedMotion: boolean;
  deal: () => void;
  play: (card: number) => void;
  choose: (pick: number) => void;
  pass: () => void;
  go: () => void;
  stop: () => void;
}

const createGameId = (random: RandomInt): string =>
  Array.from({ length: GAME_ID_PARTS }, () => random(GAME_ID_BOUND).toString(GAME_ID_RADIX)).join('-');

export const useGostopGame = (): GostopGame => {
  const [playback, dispatch] = useReducer(playbackReducer, INITIAL_PLAYBACK);
  const [random] = useState(createCryptoRandom);
  const settings = useGostopSettings();
  const isReducedMotion = useReducedMotion();
  const speedFactor = SPEED_FACTOR[settings.speed];
  const motion = isReducedMotion ? MOTION.REDUCED : MOTION.FULL;
  const step = playback.steps[playback.cursor] ?? null;
  const isSettled = step === null;
  const board = useMemo(() => boardView(playback.game, step), [playback.game, step]);
  const isSheetBlocked = board.isDeciding || board.choice !== null || board.result !== null;
  const capturedSheet = useCapturedSheet(isSheetBlocked);
  const decideSheet = useDecideSheet(board.isDeciding);
  const handFocus = useHandFocusRequest();

  const act = useCallback(
    (action: GameAction, gameId?: string) => dispatch({ type: PLAYBACK_ACTION.APPLY, action, motion, gameId }),
    [motion],
  );

  usePlaybackClock(playback, dispatch, speedFactor);
  useComputerTurn(
    { state: playback.game, isSettled, random, delayMs: COMPUTER_DELAY_MS * speedFactor, level: settings.level },
    act,
  );
  const audioRef = useAudioContext();
  useGameSound(step, settings.isMuted, audioRef);
  const cutIn = useCutIn(step);
  const shownLead = useFlash(shownLeadOf(step), SHOWN_MS);
  const spentPass = useFlash(board.spendingPass, PASS_LEAVE_MS);
  const rivalView = useRival(playback.game, step);
  const record = useGameRecord(playback.game, playback.gameId, isSettled);
  const { wallet, settlement, settledGameId, bonus, dismissBonus, prepareWallet, canSetStake, setStake } = useWallet(
    playback.game,
    playback.gameId,
    isSettled,
  );
  const hasCoinFlow = Boolean(settlement?.amount);
  useCoinSound(hasCoinFlow ? settledGameId : null, settings.isMuted, audioRef);
  useCoinSound(bonus?.date ?? null, settings.isMuted, audioRef);

  const actions = useMemo(
    () => ({
      deal: () => {
        prepareWallet();
        act({ type: GAME_ACTION.DEAL, deck: shuffleDealableDeck(random) }, createGameId(random));
      },
      play: (card: number) => act({ type: GAME_ACTION.PLAY, side: SIDE.ME, card }),
      choose: (pick: number) => act({ type: GAME_ACTION.CHOOSE, side: SIDE.ME, pick }),
      pass: () => act({ type: GAME_ACTION.PASS, side: SIDE.ME }),
      go: () => act({ type: GAME_ACTION.GO, side: SIDE.ME }),
      stop: () => act({ type: GAME_ACTION.STOP, side: SIDE.ME }),
    }),
    [act, random, prepareWallet],
  );

  return useMemo(
    () => ({
      ...board,
      ...settings,
      ...capturedSheet,
      ...decideSheet,
      ...handFocus,
      ...actions,
      ...rivalView,
      announcement: isSettled ? withMoneyLine(playback.announcement, settlement, wallet.money) : '',
      cutIn,
      shownLead,
      spentPass,
      step,
      flight: flightPlanOf(step, speedFactor, isReducedMotion),
      record,
      wallet,
      settlement,
      bonus,
      dismissBonus,
      canSetStake,
      setStake,
      isReducedMotion,
    }),
    [
      board,
      playback.announcement,
      step,
      settings,
      capturedSheet,
      decideSheet,
      handFocus,
      actions,
      rivalView,
      isSettled,
      cutIn,
      shownLead,
      spentPass,
      speedFactor,
      isReducedMotion,
      record,
      wallet,
      settlement,
      bonus,
      dismissBonus,
      canSetStake,
      setStake,
    ],
  );
};
