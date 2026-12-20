import { expect, test, type Page } from '@playwright/test';
import { CONTENT, QUESTION, TWO_QUESTION_CONTENT } from './fixtures.mjs';

const DAY = 24 * 60 * 60 * 1000;
const STUDY_START = new Date(2026, 11, 1, 9);

test.beforeEach(async ({ page }) => {
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [] } }));
});

async function useOneQuestion(page: Page) {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: CONTENT }));
}

async function startStudy(page: Page) {
  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
}

async function answerAsKnown(page: Page) {
  await startStudy(page);
  await expect(page.getByText(QUESTION.question)).toBeVisible();
  await page.getByRole('button', { name: '답변 확인' }).click();
  const known = page.getByRole('button', { name: '알았어요' });
  await known.click();
  await expect(known).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '다음', exact: true }).click();
  await expect(page.getByRole('heading', { name: '학습 완료!' })).toBeVisible();
}

async function answerFirstAsKnown(page: Page) {
  await startStudy(page);
  await page.getByRole('button', { name: '답변 확인' }).click();
  await page.getByRole('button', { name: '알았어요' }).click();
  await page.getByRole('button', { name: '다음', exact: true }).click();
  await expect(page.getByText('2 / 2')).toBeVisible();
}

test('a question checked as known leaves the default states but comes back with "알았어요" picked', async ({
  page,
}) => {
  await page.clock.setFixedTime(STUDY_START);
  await useOneQuestion(page);
  await answerAsKnown(page);

  await startStudy(page);
  await expect(page.getByText('조건에 맞는 문제가 없습니다.')).toBeVisible();

  await page.getByRole('group', { name: '상태' }).getByRole('button', { name: '알았어요', exact: true }).click();
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
  await expect(page.getByText(QUESTION.question)).toBeVisible();
});

test('picking only "알았어요" studies just the known questions', async ({ page }) => {
  await page.clock.setFixedTime(STUDY_START);
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: TWO_QUESTION_CONTENT }));
  await answerFirstAsKnown(page);

  await page.getByRole('button', { name: '종료' }).click();
  const states = page.getByRole('group', { name: '상태' });
  await expect(states.getByRole('button', { name: '알았어요', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await states.getByRole('button', { name: '알았어요', exact: true }).click();
  for (const name of ['새 문제', '모름', '재확인']) await states.getByRole('button', { name, exact: true }).click();
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();

  await expect(page.getByText('1 / 1')).toBeVisible();
  await expect(page.getByText(QUESTION.question)).toBeVisible();
});

test('a known question comes back for a recheck after 7 days', async ({ page }) => {
  await page.clock.setFixedTime(STUDY_START);
  await useOneQuestion(page);
  await answerAsKnown(page);

  await page.clock.setFixedTime(new Date(STUDY_START.getTime() + 7 * DAY));
  await startStudy(page);
  await expect(page.getByText(QUESTION.question)).toBeVisible();
  await expect(page.getByText('아직 기억나나요?')).toBeVisible();
});

test('legacy progress moves over as not yet known and the old key is kept', async ({ page }) => {
  const legacy = JSON.stringify({ [QUESTION.id]: { status: 'mastered', last_reviewed: '2026-10-01T03:00:00.000Z' } });
  await page.addInitScript((value) => {
    if (!localStorage.getItem('fe-interview-progress')) localStorage.setItem('fe-interview-progress', value);
  }, legacy);
  await useOneQuestion(page);
  await page.goto('/mypage/progress');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('fe-deep-known'))).not.toBeNull();

  const stored = await page.evaluate(() => ({
    known: localStorage.getItem('fe-deep-known'),
    legacy: localStorage.getItem('fe-interview-progress'),
  }));
  expect(stored.legacy).toBe(legacy);
  const migrated = JSON.parse(stored.known ?? '{}');
  expect(migrated.questions[QUESTION.id].is_known).toBe(false);
  expect(Object.values(migrated.activity).flat()).toContain(QUESTION.id);
});

test('going back to the previous question keeps its known check', async ({ page }) => {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: TWO_QUESTION_CONTENT }));
  await startStudy(page);

  const previous = page.getByRole('button', { name: '이전', exact: true });
  await expect(previous).toBeDisabled();
  await page.getByRole('button', { name: '답변 확인' }).click();
  await page.getByRole('button', { name: '알았어요' }).click();
  await page.getByRole('button', { name: '다음', exact: true }).click();

  await expect(page.getByText('2 / 2')).toBeVisible();
  await previous.click();
  await expect(page.getByText('1 / 2')).toBeVisible();
  await page.getByRole('button', { name: '답변 확인' }).click();
  await expect(page.getByRole('button', { name: '알았어요' })).toHaveAttribute('aria-pressed', 'true');
});

test('the header badge follows the known check right away and stays after coming back', async ({ page }) => {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: TWO_QUESTION_CONTENT }));
  await startStudy(page);
  const stateBadge = (label: string) => page.locator('[data-slot="badge"]', { hasText: new RegExp(`^${label}$`) });

  await expect(stateBadge('NEW')).toBeVisible();
  await page.getByRole('button', { name: '답변 확인' }).click();
  const known = page.getByRole('button', { name: '알았어요' });
  await known.click();
  await expect(stateBadge('알았어요')).toBeVisible();
  await known.click();
  await expect(stateBadge('모름')).toBeVisible();
  await known.click();
  await expect(stateBadge('알았어요')).toBeVisible();
  await page.getByRole('button', { name: '다음', exact: true }).click();
  await expect(page.getByText('2 / 2')).toBeVisible();

  await page.getByRole('button', { name: '이전', exact: true }).click();
  await expect(page.getByText('1 / 2')).toBeVisible();
  await expect(stateBadge('알았어요')).toBeVisible();
  await expect(stateBadge('NEW')).toHaveCount(0);
});
