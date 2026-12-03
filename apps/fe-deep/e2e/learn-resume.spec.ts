import { expect, test, type Page } from '@playwright/test';
import { CATEGORY, CONTENT, QUESTION } from './fixtures.mjs';

const QUESTION_COUNT = 12;
const MANY_QUESTION_CONTENT = {
  categories: [{ ...CATEGORY, question_count: QUESTION_COUNT }],
  questions: Array.from({ length: QUESTION_COUNT }, (_, index) => ({
    ...QUESTION,
    id: `q-${index + 1}`,
    question: `${index + 1}번째 질문은 무엇인가요?`,
    order_num: index + 1,
  })),
};

async function useQuestions(page: Page, content: unknown) {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: content }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [] } }));
}

async function studyUntilThirdCard(page: Page) {
  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
  for (const nextCard of [2, 3]) {
    await page.getByRole('button', { name: '건너뛰기' }).click();
    await expect(page).toHaveURL(new RegExp(`/learn/q-${nextCard}$`));
  }
  await expect(page.getByRole('button', { name: /3 \/ 12/ })).toBeVisible();
}

const resumeCard = (page: Page) => page.getByRole('region', { name: '이어서 학습하기' });

test('refreshing in the middle of a study comes back to the same card', async ({ page }) => {
  await useQuestions(page, MANY_QUESTION_CONTENT);
  await studyUntilThirdCard(page);

  await page.reload();

  await expect(page.getByRole('button', { name: /3 \/ 12/ })).toBeVisible();
  await expect(page.getByText('3번째 질문은 무엇인가요?')).toBeVisible();
});

test('after leaving a study the setup offers to continue or start over', async ({ page }) => {
  await useQuestions(page, MANY_QUESTION_CONTENT);
  await studyUntilThirdCard(page);

  await page.getByRole('button', { name: '종료' }).click();
  await expect(resumeCard(page)).toContainText('3 / 12번째 카드');
  await resumeCard(page).getByRole('button', { name: '이어서 하기' }).click();
  await expect(page.getByText('3번째 질문은 무엇인가요?')).toBeVisible();

  await page.getByRole('button', { name: '종료' }).click();
  await resumeCard(page).getByRole('button', { name: '새로 시작' }).click();
  await expect(resumeCard(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('button', { name: '학습 시작', exact: true })).toBeVisible();
  await expect(resumeCard(page)).toHaveCount(0);
});

test('finishing a study leaves nothing to continue', async ({ page }) => {
  await useQuestions(page, CONTENT);
  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
  await page.getByRole('button', { name: '답변 확인' }).click();
  await page.getByRole('button', { name: '다음', exact: true }).click();
  await expect(page.getByRole('heading', { name: '학습 완료!' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: '학습 시작', exact: true })).toBeVisible();
  await expect(resumeCard(page)).toHaveCount(0);
});
