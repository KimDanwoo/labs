import { createCryptoRandom } from '@shared/lib/random';
import { COMPUTER_DELAY_MS } from '@views/gostop/config/game';
import { MOTION, PASS_LEAVE_MS, PLAYBACK_ACTION, SHOWN_MS, SPEED_FACTOR } from '@views/gostop/config/playback';
import { ASK_TAP_GUARD_MS } from '@views/gostop/config/table';
import { boardView, type BoardView } from '@views/gostop/lib/board';
import { flightPlanOf, type FlightPlan } from '@views/gostop/lib/flight';
import { companionsOf } from '@views/gostop/lib/kibitz';
import { withMoneyLine } from '@views/gostop/lib/moneyView';
import { shownLeadOf } from '@views/gostop/lib/shakeView';
import { useAudioContext } from '@views/gostop/model/hooks/useAudioContext';
import { useCapturedSheet, type CapturedSheetControl } from '@views/gostop/model/hooks/useCapturedSheet';
import { useChongtongSheet, type ChongtongSheetControl } from '@views/gostop/model/hooks/useChongtongSheet';
import { useCoinSound } from '@views/gostop/model/hooks/useCoinSound';
import { useComputerTurn } from '@views/gostop/model/hooks/useComputerTurn';
import { useCutIn, type ShownCutIn } from '@views/gostop/model/hooks/useCutIn';
import { useDecideSheet, type DecideSheetControl } from '@views/gostop/model/hooks/useDecideSheet';
import { useFlash, type Flash } from '@views/gostop/model/hooks/useFlash';
import { useForfeit, type ForfeitControl } from '@views/gostop/model/hooks/useForfeit';
import { useGameActions, type GameActions } from '@views/gostop/model/hooks/useGameActions';
import { useGameRecord } from '@views/gostop/model/hooks/useGameRecord';
import { useGameSound } from '@views/gostop/model/hooks/useGameSound';
import { useGostopSettings, type GostopSettingsControl } from '@views/gostop/model/hooks/useGostopSettings';
import { useHandFocusRequest, type HandFocusControl } from '@views/gostop/model/hooks/useHandFocusRequest';
import { usePlaybackClock } from '@views/gostop/model/hooks/usePlaybackClock';
import { useReducedMotion } from '@views/gostop/model/hooks/useReducedMotion';
import { useRival, type RivalView } from '@views/gostop/model/hooks/useRival';
import { useSavedHand } from '@views/gostop/model/hooks/useSavedHand';
import type { SceneControl } from '@views/gostop/model/hooks/useScenes';
import { useShakeAsk, type ShakeAskControl } from '@views/gostop/model/hooks/useShakeAsk';
import { useStoryDeal, type ActOpening } from '@views/gostop/model/hooks/useStoryDeal';
import { useTable, type TableControl } from '@views/gostop/model/hooks/useTable';
import { useTapGuard } from '@views/gostop/model/hooks/useTapGuard';
import { INITIAL_PLAYBACK, playbackReducer } from '@views/gostop/model/reducer/playbackReducer';
import type { GameAction, Side } from '@views/gostop/model/types/gostop';
import type { CompanionId } from '@views/gostop/model/types/kibitz';
import type { PlaybackStep, ShownLead } from '@views/gostop/model/types/playback';
import type { GameRecord } from '@views/gostop/model/types/record';
import { useCallback, useMemo, useReducer, useState } from 'react';

export interface GostopGame
  extends
    BoardView,
    GostopSettingsControl,
    CapturedSheetControl,
    ChongtongSheetControl,
    DecideSheetControl,
    ForfeitControl,
    GameActions,
    ShakeAskControl,
    HandFocusControl,
    RivalView,
    TableControl {
  announcement: string;
  cutIn: ShownCutIn | null;
  shownLead: Flash<ShownLead> | null;
  spentPass: Flash<Side> | null;
  step: PlaybackStep | null;
  flight: FlightPlan | null;
  record: GameRecord;
  scene: SceneControl;
  companions: readonly CompanionId[];
  isReducedMotion: boolean;
}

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
  const isSheetBlocked = [board.isDeciding, board.isChongtongAsked, board.choice !== null, board.result !== null].some(
    Boolean,
  );
  const guard = useTapGuard(ASK_TAP_GUARD_MS);
  const capturedSheet = useCapturedSheet(isSheetBlocked, guard);
  const decideSheet = useDecideSheet(board.isDeciding);
  const handFocus = useHandFocusRequest();
  const shakeAsk = useShakeAsk(board.isMyTurn, board.myHand, guard);

  const table = useTable({ game: playback.game, gameId: playback.gameId, isSettled, freeLevel: settings.level });
  const { wallet, settlement, settledGameId, bonus, openTable, advanceStory, setup, rivalCopy, stageClear } = table;
  useSavedHand({ playback, dispatch, heldStake: table.heldStake, holdStake: table.holdStake });
  const act = useCallback(
    (action: GameAction, opening?: ActOpening) =>
      dispatch({ type: PLAYBACK_ACTION.APPLY, action, motion, rival: setup.rival, ...opening }),
    [motion, setup.rival],
  );

  const { scene, deal } = useStoryDeal({ story: table.story, random, act, openTable, advanceStory });
  const forfeit = useForfeit({ game: playback.game, gameId: playback.gameId, wallet, deal });
  const chongtongSheet = useChongtongSheet(board.isChongtongAsked && !scene.isPlaying && bonus === null);

  usePlaybackClock(playback, dispatch, speedFactor, scene.isPlaying);
  useComputerTurn(
    {
      state: playback.game,
      isSettled,
      random,
      delayMs: COMPUTER_DELAY_MS * speedFactor,
      level: table.setup.level,
      isPaused: scene.isPlaying,
    },
    act,
  );
  const audioRef = useAudioContext();
  useGameSound(step, settings.isMuted, audioRef);
  const cutIn = useCutIn(step);
  const shownLead = useFlash(shownLeadOf(step), SHOWN_MS);
  const spentPass = useFlash(board.spendingPass, PASS_LEAVE_MS);
  const companions = useMemo(() => companionsOf(setup.stage), [setup.stage]);
  const rivalView = useRival({ game: playback.game, step, rivalId: setup.rival, gameId: playback.gameId, companions });
  const record = useGameRecord(playback.game, playback.gameId, isSettled);
  const hasCoinFlow = Boolean(settlement?.amount);
  useCoinSound(hasCoinFlow ? settledGameId : null, settings.isMuted, audioRef);
  useCoinSound(bonus?.date ?? null, settings.isMuted, audioRef);

  const actions = useGameActions({ act, deal: forfeit.requestNewGame, shakable: board.shakable, shakeAsk, guard });

  return useMemo(
    () => ({
      ...board,
      ...settings,
      ...capturedSheet,
      ...decideSheet,
      ...chongtongSheet,
      ...forfeit,
      ...shakeAsk,
      ...handFocus,
      ...actions,
      ...rivalView,
      ...table,
      announcement: isSettled
        ? withMoneyLine(playback.announcement, settlement, wallet.money, { rival: rivalCopy, setup, stageClear })
        : '',
      cutIn,
      shownLead,
      spentPass,
      step,
      flight: flightPlanOf(step, speedFactor, isReducedMotion),
      record,
      scene,
      companions,
      isReducedMotion,
    }),
    [
      board,
      playback.announcement,
      step,
      settings,
      capturedSheet,
      decideSheet,
      chongtongSheet,
      forfeit,
      shakeAsk,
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
      scene,
      companions,
      table,
      wallet.money,
      settlement,
      rivalCopy,
      setup,
      stageClear,
    ],
  );
};
