import { expect, test, type Page } from '@playwright/test';
import { CONTENT, LEARN_CONTENT, QUESTION } from './fixtures.mjs';

async function useLearnQuestion(page: Page) {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: CONTENT }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [QUESTION.id] } }));
  await page.route(`**/api/learn/${QUESTION.id}`, (route) => route.fulfill({ status: 200, json: LEARN_CONTENT }));
}

test('a question with learn content walks through guess, learn and checks before the recall', async ({ page }) => {
  await useLearnQuestion(page);
  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();

  await expect(page.getByText(LEARN_CONTENT.guess)).toBeVisible();
  await expect(page.getByRole('button', { name: '답변 확인' })).toHaveCount(0);
  await page.getByRole('button', { name: '배우러 가기' }).click();

  await expect(page.getByText(LEARN_CONTENT.summary)).toBeVisible();
  await expect(page.getByRole('link', { name: /developer\.mozilla\.org/ })).toHaveAttribute(
    'rel',
    'noopener noreferrer',
  );
  await page.getByRole('button', { name: '확인 문제 풀기' }).click();

  for (const item of ['받기', '해석', '실행']) await page.getByRole('button', { name: item, exact: true }).click();
  await expect(page.getByText(/맞았어요/)).toBeVisible();
  await page.getByRole('button', { name: 'X', exact: true }).click();
  await expect(page.getByText(/Node\.js 같은 서버에서도/)).toBeVisible();

  await page.getByRole('button', { name: '이제 설명해 보기' }).click();
  await expect(page.getByLabel('답을 떠올려 적어보세요')).toBeVisible();
  await expect(page.getByRole('button', { name: '답변 확인' })).toBeVisible();
});

test('the answer can be revealed right away from the guess stage', async ({ page }) => {
  await useLearnQuestion(page);
  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();

  await page.getByRole('button', { name: '정답 바로 보기' }).click();
  await expect(page.getByText(LEARN_CONTENT.summary)).toHaveCount(0);
  await expect(page.getByRole('button', { name: '알았어요' })).toBeVisible();
  await expect(page.getByRole('button', { name: '다음', exact: true })).toBeVisible();
});

test('the learn content can be opened from the reference page', async ({ page }) => {
  await page.goto('/reference/network');
  await page.getByRole('button', { name: /CORS Preflight 요청의 동작 원리/ }).click();
  const toggle = page.getByRole('button', { name: '처음 배우는 사람을 위한 설명' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('흔한 오해')).toBeVisible();
});
