import { LEVEL } from '@views/gostop/config/ai';
import { GAME_ACTION, PHASE, SIDE } from '@views/gostop/config/game';
import { RIVAL_ID } from '@views/gostop/config/story';
import { announce } from '@views/gostop/lib/announce';
import { purseLabelOf, purseNameOf } from '@views/gostop/lib/moneyView';
import { levelHintOf, pointsLabelOf, rivalCopy, rivalCopyOf, statusTextOf } from '@views/gostop/lib/rivalCopy';
import { INITIAL_STATE } from '@views/gostop/model/reducer/gameReducer';
import type { GameState } from '@views/gostop/model/types/gostop';
import { describe, expect, it } from 'vitest';

describe('상대 이름 문구', () => {
  it('호 사장 문구는 예전 문구와 같다', () => {
    expect(rivalCopy(RIVAL_ID.TIGER)).toEqual({
      name: '호 사장',
      subject: '호 사장이',
      turn: '호 사장 차례',
      turnLine: '호 사장 차례예요.',
      purse: '호 사장 머니',
      capturedLabel: '호 사장이 먹은 패',
      finalPoints: '호 사장 최종 점수',
      passes: '호 사장 폭탄패',
      cappedGain: '호 사장이 가진 만큼만 받았어요',
      stopCapped: '호 사장이 가진 만큼',
      allInLine: '호 사장 머니를 모두 땄어요.',
      refillNote: '호 사장은 다음 판에 100만 원을 다시 채워요.',
      normalHint: '호 사장의 평소 실력이에요.',
      clearTitle: '호 사장을 털었어요!',
      rematch: '호 사장과 다시 붙어요.',
      versus: '호 사장과 붙어요',
    });
  });

  it('받침 없는 이름과 영문으로 끝나는 이름에 맞는 조사를 붙인다', () => {
    const raccoon = rivalCopy(RIVAL_ID.RACCOON);
    expect(raccoon.subject).toBe('너구리 기획자가');
    expect(raccoon.clearTitle).toBe('너구리 기획자를 털었어요!');
    expect(raccoon.rematch).toBe('너구리 기획자와 다시 붙어요.');
    const fox = rivalCopy(RIVAL_ID.FOX);
    expect(fox.capturedLabel).toBe('여우 QA가 먹은 패');
    expect(fox.refillNote).toBe('여우 QA는 다음 판에 100만 원을 다시 채워요.');
    expect(rivalCopy(RIVAL_ID.BEAR).allInLine).toBe('곰 CTO 머니를 모두 땄어요.');
    expect(rivalCopyOf('AI 개발자').turnLine).toBe('AI 개발자 차례예요.');
  });

  it('상대 차례·최종 점수·보통 실력 설명만 이름을 쓴다', () => {
    const chick = rivalCopy(RIVAL_ID.CHICK);
    expect(statusTextOf('rivalTurn', chick)).toBe('병아리 인턴 차례');
    expect(statusTextOf('myTurn', chick)).toBe('내 차례예요');
    expect(pointsLabelOf('lose', chick)).toBe('병아리 인턴 최종 점수');
    expect(pointsLabelOf('win', chick)).toBe('내 최종 점수');
    expect(levelHintOf(LEVEL.NORMAL, chick)).toBe('병아리 인턴의 평소 실력이에요.');
    expect(levelHintOf(LEVEL.EASY, chick)).toBe('가끔 엉뚱한 패를 내고, 고를 잘 안 불러요.');
  });
});

describe('상대 이름이 들어가는 화면 문구', () => {
  it('머니 이름표는 나와 지금 상대를 구분한다', () => {
    const fox = rivalCopy(RIVAL_ID.FOX);
    expect(purseNameOf(SIDE.ME, fox)).toBe('나');
    expect(purseNameOf(SIDE.COMPUTER, fox)).toBe('여우 QA');
    expect(purseLabelOf(SIDE.ME, fox)).toBe('내 머니');
    expect(purseLabelOf(SIDE.COMPUTER, fox)).toBe('여우 QA 머니');
  });

  it('스크린리더 안내는 지금 상대 이름과 조사로 읽는다', () => {
    const deciding: GameState = { ...INITIAL_STATE, phase: PHASE.DECIDE, turn: SIDE.COMPUTER };
    const went: GameState = { ...deciding, phase: PHASE.PLAY, goCount: { [SIDE.ME]: 0, [SIDE.COMPUTER]: 1 } };
    const action = { type: GAME_ACTION.GO, side: SIDE.COMPUTER } as const;
    expect(announce(deciding, went, action, rivalCopy(RIVAL_ID.RACCOON))).toBe(
      '너구리 기획자가 1고 고를 불렀어요. 너구리 기획자 차례예요.',
    );
    expect(announce(deciding, went, action, rivalCopy(RIVAL_ID.BEAR))).toBe(
      '곰 CTO가 1고 고를 불렀어요. 곰 CTO 차례예요.',
    );
  });
});
