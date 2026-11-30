import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { BONUS_CARDS, FULL_DECK_IDS, FULL_DECK_SIZE } from '@views/gostop/config/cards';
import { GAME_ACTION, PHASE, SIDE, TURN_EVENT } from '@views/gostop/config/game';
import { turnAction } from '@views/gostop/lib/ai';
import { cardArtOf, HWATU_ART_SOURCES } from '@views/gostop/lib/cardArt';
import { isBonus, isSameMonth } from '@views/gostop/lib/cards';
import { dealTable, hasFullMonth } from '@views/gostop/lib/deck';
import { countPi } from '@views/gostop/lib/score';
import { revealedTable } from '@views/gostop/lib/stage';
import { canShake, flipOf, stealPi } from '@views/gostop/lib/turn';
import { cardLabel } from '@views/gostop/lib/view';
import { gameReducer, INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameState, Table } from '@views/gostop/model/types/gostop';
import { describe, expect, it } from 'vitest';

const [SSANG_A, SSANG_B, THREE] = BONUS_CARDS.map((card) => card.id) as [number, number, number];

interface TableParts {
  me?: number[];
  computer?: number[];
  floor?: number[];
  deck?: number[];
  myCaptured?: number[];
  rivalCaptured?: number[];
}

const tableOf = (parts: TableParts): Table => ({
  hands: { [SIDE.ME]: parts.me ?? [], [SIDE.COMPUTER]: parts.computer ?? [] },
  floor: parts.floor ?? [],
  deck: parts.deck ?? [],
  captured: { [SIDE.ME]: parts.myCaptured ?? [], [SIDE.COMPUTER]: parts.rivalCaptured ?? [] },
});

const playing = (parts: TableParts): GameState => ({ ...INITIAL_STATE, phase: PHASE.PLAY, table: tableOf(parts) });
const play = (state: GameState, card: number): GameState =>
  gameReducer(state, { type: GAME_ACTION.PLAY, side: state.turn, card });
const allCards = (table: Table): number[] =>
  [...Object.values(table.hands), table.floor, table.deck, ...Object.values(table.captured)].flat();

describe('보너스패 구성', () => {
  it('쌍피 2장과 쓰리피 1장을 더해 모두 51장이다', () => {
    expect(BONUS_CARDS.map((card) => card.piValue)).toEqual([2, 2, 3]);
    expect(FULL_DECK_SIZE).toBe(51);
    expect(new Set(FULL_DECK_IDS).size).toBe(51);
    expect(countPi([SSANG_A, SSANG_B, THREE])).toBe(7);
  });

  it('달이 없어 짝 맞추기·흔들기·총통에 끼지 않는다', () => {
    expect(isBonus(THREE)).toBe(true);
    expect(isBonus(0)).toBe(false);
    expect(isSameMonth(SSANG_A, SSANG_B)).toBe(false);
    expect(canShake(tableOf({ me: [SSANG_A, SSANG_B, THREE] }), SIDE.ME, SSANG_A, [])).toBe(false);
    expect(hasFullMonth([SSANG_A, SSANG_B, THREE, 0, 1, 2])).toBe(false);
  });
});

describe('보너스패 그림과 이름', () => {
  it('세 장 모두 제 그림 파일이 있고 미리 불러오는 목록에 들어 있다', () => {
    const sources = [SSANG_A, SSANG_B, THREE].map((id) => cardArtOf(id).src);
    expect(new Set(sources).size).toBe(3);
    sources.forEach((src) => {
      expect(existsSync(join(process.cwd(), 'public', src))).toBe(true);
      expect(HWATU_ART_SOURCES).toContain(src);
    });
  });

  it('접근 이름은 보너스 쌍피·보너스 쓰리피다', () => {
    expect([SSANG_A, SSANG_B, THREE].map(cardLabel)).toEqual(['보너스 쌍피', '보너스 쌍피', '보너스 쓰리피']);
  });
});

describe('바닥에 깔린 보너스패', () => {
  const head = Array.from({ length: 20 }, (_, id) => id);

  it('선이 가져가고 그 자리는 더미에서 채운다', () => {
    const table = dealTable([...head, 20, 24, SSANG_A, 28, 32, 36, 40, 44, 21, 25, 29]);
    expect(table.captured[SIDE.ME]).toEqual([SSANG_A]);
    expect(table.floor).toEqual([20, 24, 28, 32, 36, 40, 44, 21]);
    expect(table.deck).toEqual([25, 29]);
  });

  it('채운 패가 또 보너스패면 그것도 가져가고 다시 채운다', () => {
    const table = dealTable([...head, 20, 24, SSANG_A, 28, 32, 36, 40, 44, THREE, 25, 29]);
    expect(table.captured[SIDE.ME]).toEqual([SSANG_A, THREE]);
    expect(table.floor).toEqual([20, 24, 28, 32, 36, 40, 44, 25]);
    expect(table.deck).toEqual([29]);
  });
});

describe('더미에서 뒤집힌 보너스패', () => {
  it('보너스패를 건너뛴 첫 패가 뒤집은 패다', () => {
    expect(flipOf([SSANG_A, THREE, 5, 6])).toEqual({ bonus: [SSANG_A, THREE], flipped: 5, deck: [6] });
    expect(flipOf([5, SSANG_A])).toEqual({ bonus: [], flipped: 5, deck: [SSANG_A] });
    expect(flipOf([SSANG_A])).toEqual({ bonus: [SSANG_A], flipped: null, deck: [] });
  });

  it('보너스패를 얻고 한 장 더 뒤집으며, 얻은 장수만큼 상대 피를 뺏는다', () => {
    const state = playing({
      me: [0, 40],
      computer: [36, 37],
      floor: [1],
      deck: [SSANG_A, 20, 24, 25, 26],
      rivalCaptured: [10, 11],
    });
    const next = play(state, 0);
    expect(next.lastTurn).toMatchObject({ flipped: 20, bonus: [SSANG_A], taken: [0, 1] });
    expect(next.lastTurn?.events).toContain(TURN_EVENT.BONUS);
    expect(next.lastTurn?.stolen).toHaveLength(1);
    expect(next.table.captured[SIDE.ME]).toEqual(expect.arrayContaining([0, 1, SSANG_A]));
    expect(next.table.deck).toEqual([24, 25, 26]);
    expect(next.table.floor).toEqual([20]);
    expect(next.turn).toBe(SIDE.COMPUTER);
  });

  it('아무것도 못 먹어도 보너스패는 얻는다', () => {
    const state = playing({ me: [0, 40], computer: [36, 37], floor: [8], deck: [SSANG_A, THREE, 20, 24, 25, 26] });
    const next = play(state, 0);
    expect(next.lastTurn).toMatchObject({ taken: [], bonus: [SSANG_A, THREE] });
    expect(next.table.captured[SIDE.ME]).toEqual([SSANG_A, THREE]);
    expect(next.table.floor).toEqual([8, 0, 20]);
  });

  it('재생용 뒤집은 판에서도 보너스패가 내 먹은 패로 가서 장수가 맞는다', () => {
    const table = tableOf({ me: [40], floor: [8], deck: [SSANG_A, 20, 24] });
    const revealed = revealedTable(table, SIDE.ME);
    expect(revealed.deck).toEqual([24]);
    expect(revealed.captured[SIDE.ME]).toEqual([SSANG_A]);
  });
});

describe('보너스패와 다른 규칙', () => {
  it('뻑이 나도 보너스패는 뒤집은 쪽이 가져간다', () => {
    const state = playing({ me: [0, 40], computer: [36, 37], floor: [1], deck: [SSANG_A, 2, 24, 25, 26] });
    const next = play(state, 0);
    expect(next.lastTurn?.events).toEqual(expect.arrayContaining([TURN_EVENT.PPUK, TURN_EVENT.BONUS]));
    expect(next.table.captured[SIDE.ME]).toEqual([SSANG_A]);
    expect(next.table.floor).toEqual([1, 0, 2]);
  });

  it('더미에 보너스패만 남은 마지막 차례에는 싹쓸이로 치지 않는다', () => {
    const last = playing({ me: [0], computer: [], floor: [1], deck: [20, SSANG_A], rivalCaptured: [10, 11] });
    const next = play({ ...last, table: { ...last.table, floor: [1, 21] } }, 0);
    expect(next.lastTurn?.events).not.toContain(TURN_EVENT.SWEEP);
    const earlier = playing({ me: [0, 40], computer: [36], floor: [1, 21], deck: [20, 24, 25], rivalCaptured: [10] });
    expect(play(earlier, 0).lastTurn?.events).toContain(TURN_EVENT.SWEEP);
  });

  it('값이 같으면 보통 쌍피부터 뺏고, 보너스패는 그다음이다', () => {
    expect(stealPi([SSANG_A, 41], 1)).toEqual([41]);
    expect(stealPi([THREE, SSANG_A, 2], 2)).toEqual([2, SSANG_A]);
    expect(stealPi([SSANG_A], 1)).toEqual([SSANG_A]);
  });

  it('폭탄패로 뒤집기만 하는 차례에도 보너스패를 얻는다', () => {
    const state = {
      ...playing({ me: [40], computer: [36], floor: [8], deck: [THREE, 20, 24, 25] }),
      passes: { me: 1, computer: 0 },
    };
    const next = gameReducer(state, { type: GAME_ACTION.PASS, side: SIDE.ME });
    expect(next.lastTurn).toMatchObject({ played: [], flipped: 20, bonus: [THREE] });
    expect(next.table.captured[SIDE.ME]).toEqual([THREE]);
  });
});

describe('손에 든 보너스패', () => {
  const HELD: TableParts = {
    me: [SSANG_A, 0, 40],
    computer: [36, 37, 38],
    floor: [8],
    deck: [20, 24, 25, 26, 27, 28, 29],
    rivalCaptured: [10, 11],
  };

  it('내면 바로 내 것이 되고 상대 피 1장을 뺏으며 더미에서 한 장을 손으로 가져온다', () => {
    const state = playing(HELD);
    const next = play(state, SSANG_A);
    expect(next.table.hands[SIDE.ME]).toEqual([0, 40, 20]);
    expect(next.table.captured[SIDE.ME]).toHaveLength(2);
    expect(next.table.captured[SIDE.ME]).toContain(SSANG_A);
    expect(next.table.captured[SIDE.COMPUTER]).toHaveLength(1);
    expect(next.table.deck).toEqual([24, 25, 26, 27, 28, 29]);
    expect(next.table.floor).toEqual([8]);
    expect(next.lastTurn?.events).toEqual([TURN_EVENT.BONUS]);
    expect(allCards(next.table)).toHaveLength(allCards(state.table).length);
  });

  it('내 차례는 그대로 이어지고 차례 수에 들어가지 않는다', () => {
    const next = play(playing(HELD), SSANG_A);
    expect(next.phase).toBe(PHASE.PLAY);
    expect(next.turn).toBe(SIDE.ME);
    expect(next.ppuk.turns[SIDE.ME]).toBe(0);
    const after = play(next, 0);
    expect(after.turn).toBe(SIDE.COMPUTER);
    expect(after.ppuk.turns[SIDE.ME]).toBe(1);
  });

  it('더미가 비었고 더 낼 패가 없으면 차례를 넘긴다', () => {
    const state = playing({ me: [SSANG_A], computer: [36], floor: [8], deck: [] });
    const next = play(state, SSANG_A);
    expect(next.table.hands[SIDE.ME]).toEqual([]);
    expect(next.turn).toBe(SIDE.COMPUTER);
  });

  it('컴퓨터는 보너스패부터 낸다', () => {
    const state = { ...playing({ ...HELD, me: [0], computer: [36, THREE, 37] }), turn: SIDE.COMPUTER };
    expect(turnAction(state, SIDE.COMPUTER, () => 0)).toMatchObject({ type: GAME_ACTION.PLAY, card: THREE });
  });
});
