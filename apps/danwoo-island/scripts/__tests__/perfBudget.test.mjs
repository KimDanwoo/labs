import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { BUDGET, budgetFor, findOverBudget, hasWorldAssets, measureBoot } from '../perfBudget.mjs';

describe('성능 예산', () => {
  it(
    '시작에 필요한 에셋 바이트가 스크립트 몫을 뺀 예산 안에 있다',
    { skip: hasWorldAssets() ? false : 'world:sync 전이라 에셋이 없어요' },
    async () => {
      const measured = await measureBoot();
      assert.deepEqual(findOverBudget(measured), []);
    },
  );

  it('넘은 항목을 이름과 함께 알려 준다', () => {
    const measured = { hasBuild: true, ready: BUDGET.ready + 1, landing: 0, scriptsGzip: 0 };
    assert.equal(findOverBudget(measured).length, 1);
    assert.match(findOverBudget(measured)[0] ?? '', /^ready/);
  });

  it('테스트는 빌드 산출물을 읽지 않는다', async () => {
    if (!hasWorldAssets()) return;
    const measured = await measureBoot();
    assert.equal(measured.hasBuild, false);
    assert.equal(measured.scriptsGzip, null);
  });

  it('빌드가 없으면 스크립트 몫을 뺀 예산으로 본다', () => {
    const budget = budgetFor({ hasBuild: false });
    assert.equal(budget.ready, BUDGET.ready - BUDGET.scriptsGzip);
    assert.equal(budget.scriptsGzip, 0);
  });
});
