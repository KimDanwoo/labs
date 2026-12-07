import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  extendTapChain,
  isTapGesture,
  isTripleTap,
  TAP_CHAIN_MAX_DISTANCE_PX,
  TAP_CHAIN_MAX_GAP_MS,
  TAP_MAX_DURATION_MS,
  TAP_MAX_TRAVEL_PX,
  type TapPoint,
} from '@views/drive/lib/engine/game/inputs/tripleTap';

const tapAt = (time: number, x = 100, y = 200): TapPoint => ({ x, y, time });

const chainOf = (taps: readonly TapPoint[]): readonly TapPoint[] =>
  taps.reduce<readonly TapPoint[]>((chain, tap) => extendTapChain(chain, tap), []);

describe('isTapGesture', () => {
  it('짧고 거의 안 움직인 터치는 탭이다', () => {
    assert.equal(isTapGesture(tapAt(0), tapAt(TAP_MAX_DURATION_MS, 100 + TAP_MAX_TRAVEL_PX)), true);
  });

  it('오래 누르면 탭이 아니다', () => {
    assert.equal(isTapGesture(tapAt(0), tapAt(TAP_MAX_DURATION_MS + 1)), false);
  });

  it('드래그하면 탭이 아니다', () => {
    assert.equal(isTapGesture(tapAt(0), tapAt(100, 100 + TAP_MAX_TRAVEL_PX + 1)), false);
  });
});

describe('세 번 탭', () => {
  it('간격 안의 세 번 탭이면 성립한다', () => {
    const gap = TAP_CHAIN_MAX_GAP_MS;
    assert.equal(isTripleTap(chainOf([tapAt(0), tapAt(gap), tapAt(gap * 2)])), true);
  });

  it('두 번 탭은 성립하지 않는다', () => {
    assert.equal(isTripleTap(chainOf([tapAt(0), tapAt(200)])), false);
  });

  it('간격이 넘으면 연쇄가 새로 시작한다', () => {
    const chain = chainOf([tapAt(0), tapAt(200), tapAt(200 + TAP_CHAIN_MAX_GAP_MS + 1)]);
    assert.equal(isTripleTap(chain), false);
    assert.equal(chain.length, 1);
  });

  it('첫 탭에서 멀리 떨어진 탭은 연쇄를 끊는다', () => {
    const farX = 100 + TAP_CHAIN_MAX_DISTANCE_PX + 1;
    assert.equal(isTripleTap(chainOf([tapAt(0), tapAt(200), tapAt(400, farX)])), false);
  });

  it('위치 허용치 안에서 흔들린 탭은 이어진다', () => {
    const nearX = 100 + TAP_CHAIN_MAX_DISTANCE_PX;
    assert.equal(isTripleTap(chainOf([tapAt(0), tapAt(200, nearX), tapAt(400, 100, 200)])), true);
  });

  it('네 번째 탭도 성립 상태를 유지한다', () => {
    assert.equal(isTripleTap(chainOf([tapAt(0), tapAt(200), tapAt(400), tapAt(600)])), true);
  });
});
