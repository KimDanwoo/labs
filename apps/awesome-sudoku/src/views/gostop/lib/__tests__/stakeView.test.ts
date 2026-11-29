import { DEFAULT_STAKE, RELIEF_MONEY } from '@views/gostop/config/money';
import { INITIAL_WALLET } from '@views/gostop/lib/money';
import { shortMoney, stakeNote, stakeNotice, winSwing } from '@views/gostop/lib/stakeView';
import type { Wallet } from '@views/gostop/model/types/money';
import { describe, expect, it } from 'vitest';

const walletOf = (stake: number, mine: number): Wallet => ({
  ...INITIAL_WALLET,
  stake,
  money: { me: mine, computer: 1_000_000 },
});

describe('shortMoney', () => {
  it('만·천 단위로 나눠떨어지면 줄여 쓴다', () => {
    expect(shortMoney(10_000)).toBe('1만원');
    expect(shortMoney(5000)).toBe('5천원');
    expect(shortMoney(1000)).toBe('1천원');
  });

  it('천 원보다 작거나 나눠떨어지지 않으면 온전한 금액으로 쓴다', () => {
    expect(shortMoney(100)).toBe('100원');
    expect(shortMoney(500)).toBe('500원');
    expect(shortMoney(1500)).toBe('1,500원');
  });
});

describe('winSwing', () => {
  it('7점 × 점당 판돈', () => {
    expect(winSwing(DEFAULT_STAKE)).toBe(700);
    expect(winSwing(10_000)).toBe(70_000);
  });
});

describe('stakeNote', () => {
  it('바꿀 수 있으면 7점일 때 오가는 금액을 보여 준다', () => {
    expect(stakeNote(walletOf(1000, 100_000), true)).toBe('7점이면 7,000원이 오가요');
    expect(stakeNote(walletOf(10_000, 70_000), true)).toBe('7점이면 70,000원이 오가요');
  });

  it('내 머니가 그 금액보다 적으면 가진 만큼만 걸린다고 알린다', () => {
    expect(stakeNote(walletOf(10_000, 69_999), true)).toBe('내 머니가 적어서 가진 만큼만 걸려요');
  });

  it('머니가 0이면 다음 판에 채워질 금액으로 판단한다', () => {
    expect(RELIEF_MONEY).toBeGreaterThanOrEqual(winSwing(10_000));
    expect(stakeNote(walletOf(10_000, 0), true)).toBe('7점이면 70,000원이 오가요');
  });

  it('판이 진행 중이면 잠긴 이유를 보여 준다', () => {
    expect(stakeNote(walletOf(1000, 100_000), false)).toBe('판이 끝나면 바꿀 수 있어요');
  });
});

describe('stakeNotice', () => {
  it('바꾼 판돈을 온전한 금액으로 읽어 준다', () => {
    expect(stakeNotice(1000)).toBe('점당 판돈을 1,000원으로 바꿨어요.');
    expect(stakeNotice(10_000)).toBe('점당 판돈을 10,000원으로 바꿨어요.');
  });
});
