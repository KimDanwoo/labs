import type { RandomInt } from '@shared/lib/random';
import { AI_PROFILE, LEVEL } from '@views/gostop/config/ai';
import { GAME_ACTION, PHASE, SIDE } from '@views/gostop/config/game';
import { chooseCard, shouldGo, turnAction } from '@views/gostop/lib/ai';
import { searchGo } from '@views/gostop/lib/aiSearch';
import { levelGo } from '@views/gostop/lib/computer';
import { shuffleDealableDeck } from '@views/gostop/lib/deck';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { Level } from '@views/gostop/model/types/ai';
import type { GameResult, GameState, Side, Table } from '@views/gostop/model/types/gostop';
import { describe, expect, it } from 'vitest';

const MODULUS = 2_147_483_648;

const seeded = (seed: number): RandomInt => {
  let state = seed;
  return (bound) => {
    state = (state * 1_103_515_245 + 12_345) % MODULUS;
    return Math.floor((state / MODULUS) * bound);
  };
};

const allCards = (table: Table): number[] =>
  [...Object.values(table.hands), table.floor, table.deck, ...Object.values(table.captured)].flat();

function playGame(seed: number, levels: Record<Side, Level>): GameState {
  const random = seeded(seed);
  let state = gameReducer(INITIAL_STATE, { type: GAME_ACTION.DEAL, deck: shuffleDealableDeck(random) });
  while (state.phase !== PHASE.OVER) {
    const side = state.turn;
    const level = levels[side];
    if (state.phase === PHASE.CHONGTONG) {
      state = gameReducer(state, { type: GAME_ACTION.CHONGTONG, side, claim: false });
      continue;
    }
    state =
      state.phase === PHASE.DECIDE
        ? gameReducer(state, { type: levelGo(state, side, random, level) ? GAME_ACTION.GO : GAME_ACTION.STOP, side })
        : gameReducer(state, turnAction(state, side, random, level));
  }
  return state;
}

const signedPoints = (result: GameResult | null, side: Side): number => {
  if (!result?.winner) return 0;
  return result.winner === side ? result.points : -result.points;
};

function netPoints(mine: Level, rivals: Level, games: number): number {
  return Array.from({ length: games }, (_, index) => {
    const mySide = index % 2 === 0 ? SIDE.ME : SIDE.COMPUTER;
    const levels = mySide === SIDE.ME ? { me: mine, computer: rivals } : { me: rivals, computer: mine };
    return signedPoints(playGame((index + 1) * 7919, levels).result, mySide);
  }).reduce((sum, points) => sum + points, 0);
}

function netWins(mine: Level, rivals: Level, games: number): number {
  return Array.from({ length: games }, (_, index) => {
    const mySide = index % 2 === 0 ? SIDE.ME : SIDE.COMPUTER;
    const levels = mySide === SIDE.ME ? { me: mine, computer: rivals } : { me: rivals, computer: mine };
    return Math.sign(signedPoints(playGame((index + 1) * 7919, levels).result, mySide));
  }).reduce((sum, won) => sum + won, 0);
}

const HEURISTIC_GAMES = 2000;
const HARD_WIN_MARGIN = 0.03;
const SEARCH_GAMES = 300;
const SEARCH_TIMEOUT_MS = 60_000;
const EASY_LOSS_PER_GAME = 8;

describe('난이도별 실력', () => {
  it('같은 단계끼리는 거의 비긴다', () => {
    expect(Math.abs(netPoints(LEVEL.NORMAL, LEVEL.NORMAL, HEURISTIC_GAMES)) / HEURISTIC_GAMES).toBeLessThan(1);
  });

  it('쉬움은 보통에게 판마다 평균 8점 넘게 잃는다', () => {
    expect(netPoints(LEVEL.EASY, LEVEL.NORMAL, HEURISTIC_GAMES)).toBeLessThan(-HEURISTIC_GAMES * EASY_LOSS_PER_GAME);
  });

  it('어려움은 보통보다 더 많은 판을 이긴다', () => {
    expect(netWins(LEVEL.HARD, LEVEL.NORMAL, HEURISTIC_GAMES)).toBeGreaterThan(HEURISTIC_GAMES * HARD_WIN_MARGIN);
  });

  it(
    '최고는 어려움과 보통 모두에게서 점수를 딴다',
    () => {
      expect(netPoints(LEVEL.EXPERT, LEVEL.HARD, SEARCH_GAMES)).toBeGreaterThan(SEARCH_GAMES);
      expect(netPoints(LEVEL.EXPERT, LEVEL.NORMAL, SEARCH_GAMES)).toBeGreaterThan(SEARCH_GAMES);
    },
    SEARCH_TIMEOUT_MS,
  );

  it('어느 단계끼리 붙어도 카드를 잃지 않고 판이 끝난다', () => {
    const levels = Object.values(LEVEL);
    const games = levels.flatMap((me) => levels.map((computer, index) => playGame(index + 11, { me, computer })));
    expect(
      games.every((game) => game.result !== null && new Set(allCards(game.table)).size === allCards(game.table).length),
    ).toBe(true);
  });
});

describe('난이도별 판단', () => {
  const table: Table = {
    hands: { [SIDE.ME]: [], [SIDE.COMPUTER]: [4, 16, 20] },
    floor: [5, 40],
    deck: [41, 42, 43, 44],
    captured: { [SIDE.ME]: [], [SIDE.COMPUTER]: [] },
  };

  it('보통은 늘 가장 값진 패를 낸다', () => {
    const picks = Array.from({ length: 20 }, (_, seed) => chooseCard(table, SIDE.COMPUTER, seeded(seed + 1)));
    expect(new Set(picks)).toEqual(new Set([4]));
  });

  it('쉬움은 가끔 엉뚱한 패를 낸다', () => {
    const picks = Array.from({ length: 200 }, (_, seed) =>
      chooseCard(table, SIDE.COMPUTER, seeded(seed + 1), LEVEL.EASY),
    );
    const wrong = picks.filter((card) => card !== 4).length;
    expect(wrong).toBeGreaterThan(0);
    expect(wrong).toBeLessThan(picks.length * (AI_PROFILE[LEVEL.EASY].blunderPercent / 100));
  });

  it('어려움은 상대가 족보에 한 장 남았으면 고를 부르지 않는다', () => {
    const deciding: GameState = {
      ...INITIAL_STATE,
      phase: PHASE.DECIDE,
      turn: SIDE.COMPUTER,
      table: {
        hands: { [SIDE.ME]: [30, 31, 32], [SIDE.COMPUTER]: [33, 34, 35] },
        floor: [],
        deck: [41, 42, 43, 44, 45, 46],
        captured: { [SIDE.ME]: [4, 12], [SIDE.COMPUTER]: [0, 8, 28, 40, 44] },
      },
    };
    expect(shouldGo(deciding, SIDE.COMPUTER, LEVEL.NORMAL)).toBe(true);
    expect(shouldGo(deciding, SIDE.COMPUTER, LEVEL.HARD)).toBe(false);
  });

  it('최고는 남은 차례가 없으면 고를 부르지 않는다', () => {
    const lastTurn: GameState = {
      ...INITIAL_STATE,
      phase: PHASE.DECIDE,
      turn: SIDE.COMPUTER,
      table: {
        hands: { [SIDE.ME]: [30], [SIDE.COMPUTER]: [] },
        floor: [16],
        deck: [41],
        captured: { [SIDE.ME]: [], [SIDE.COMPUTER]: [0, 8, 28, 40, 44] },
      },
    };
    expect(searchGo(lastTurn, SIDE.COMPUTER, seeded(3))).toBe(false);
  });
});
