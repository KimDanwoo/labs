import { readHavrutaVerdict, stripHavrutaVerdict } from '@features/havruta/lib/havrutaVerdict';
import assert from 'node:assert/strict';
import test from 'node:test';

const summary = ['잘 설명한 점: 순서를 정확히 짚었어요.', '보충할 개념: 없음', '**판정: 충분**'].join('\n');

test('reads the verdict on the last verdict line, even in bold', () => {
  assert.equal(readHavrutaVerdict(summary), '충분');
  assert.equal(readHavrutaVerdict('판정: 충분\n판정: 보충 필요'), '보충 필요');
});

test('returns null for a missing or unknown verdict', () => {
  assert.equal(readHavrutaVerdict('잘 설명했어요.'), null);
  assert.equal(readHavrutaVerdict('판정: 완벽'), null);
});

test('removes the verdict line from the visible summary', () => {
  assert.equal(stripHavrutaVerdict(summary), '잘 설명한 점: 순서를 정확히 짚었어요.\n보충할 개념: 없음');
});
