import { expect, test } from '@playwright/test';
import { CATEGORY, QUESTION } from './fixtures.mjs';

const REAL_FIRST_QUESTION = 'DOCTYPE이란 무엇이며 왜 필요한가요?';
const QUESTION_COUNT = 3;
const CONTENT = {
  categories: [{ ...CATEGORY, question_count: QUESTION_COUNT }],
  questions: Array.from({ length: QUESTION_COUNT }, (_, index) => ({
    ...QUESTION,
    id: `q-${index + 1}`,
    question: `${index + 1}번째 질문은 무엇인가요?`,
    order_num: index + 1,
  })),
};

test('each question page is built with its question already in the HTML', async ({ request }) => {
  const response = await request.get('/learn/q-1');
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html).toContain(REAL_FIRST_QUESTION);
  expect(html).toContain('noindex');
});

test('opening a question link without a study shows that card and offers its category', async ({ page }) => {
  await page.goto('/learn/q-1');

  await expect(page.getByText(REAL_FIRST_QUESTION)).toBeVisible();
  const solo = page.getByRole('region', { name: 'HTML 이어서 학습하기' });
  await expect(solo).toBeVisible();
  await expect(solo.getByRole('button', { name: '학습 시작' })).toBeEnabled();
  expect(await page.evaluate(() => localStorage.getItem('fe-deep-learn-progress'))).toBeNull();
});

test('moving through a study changes the address and the browser back button returns to the card', async ({ page }) => {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: CONTENT }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [] } }));
  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/q-1$/);

  await page.getByRole('button', { name: '건너뛰기' }).click();
  await expect(page).toHaveURL(/\/learn\/q-2$/);
  await expect(page.getByText('2번째 질문은 무엇인가요?')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/learn\/q-1$/);
  await expect(page.getByRole('button', { name: /1 \/ 3/ })).toBeVisible();
  await expect(page.getByText('1번째 질문은 무엇인가요?')).toBeVisible();
});

test('the back button walks back through the steps inside a card before leaving it', async ({ page }) => {
  await page.goto('/learn');
  await page.goto('/learn/q-246');

  await page.getByRole('button', { name: '배우러 가기' }).click();
  await expect(page).toHaveURL(/\/learn\/q-246\?stage=study$/);
  await page.getByRole('button', { name: '확인 문제 풀기' }).click();
  await expect(page).toHaveURL(/\/learn\/q-246\?stage=check$/);

  await page.goBack();
  await expect(page.getByRole('button', { name: '확인 문제 풀기' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('button', { name: '배우러 가기' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/learn$/);
});

test('revealing the answer and following up each take one step of history', async ({ page }) => {
  await page.goto('/learn/q-207');

  await page.getByRole('button', { name: '정답 바로 보기' }).click();
  await expect(page).toHaveURL(/\/learn\/q-207\?stage=recall&flip=1$/);
  await page.getByRole('button', { name: '꼬꼬무' }).click();
  await expect(page).toHaveURL(/\/learn\/q-207\?step=1$/);
  await expect(page.getByText('CSR, SSR, SSG는 각각 HTML을 언제 어디서 만드나요?')).toBeVisible();

  await page.goBack();
  await expect(page.getByRole('button', { name: '다시 풀기' })).toBeEnabled();
  await page.goBack();
  await expect(page.getByRole('button', { name: '정답 바로 보기' })).toBeVisible();
});
