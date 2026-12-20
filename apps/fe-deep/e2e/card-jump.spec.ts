import { expect, test, type Page } from '@playwright/test';
import { CATEGORY, CONTENT, LEARN_CONTENT, QUESTION } from './fixtures.mjs';

const QUESTION_COUNT = 12;
const QUESTIONS = Array.from({ length: QUESTION_COUNT }, (_, index) => ({
  ...QUESTION,
  id: `q-${index + 1}`,
  question: `${index + 1}번째 질문은 무엇인가요?`,
  order_num: index + 1,
}));
const MANY_QUESTION_CONTENT = {
  categories: [{ ...CATEGORY, question_count: QUESTION_COUNT }],
  questions: QUESTIONS,
};

async function startStudy(page: Page) {
  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
}

test('a card can be picked straight from the question list', async ({ page }) => {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: MANY_QUESTION_CONTENT }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [] } }));
  await startStudy(page);

  await page.getByRole('button', { name: /문제 목록 열기/ }).click();
  const list = page.getByRole('dialog', { name: '문제로 이동' });
  await expect(list.getByRole('button', { name: /^1 1번째 질문/ })).toHaveAttribute('aria-current', 'step');
  await list.getByRole('button', { name: /12번째 질문/ }).click();

  await expect(list).toBeHidden();
  await expect(page.getByRole('button', { name: /12 \/ 12/ })).toBeVisible();
  await expect(page.getByText('12번째 질문은 무엇인가요?')).toBeVisible();
  await expect(page.getByRole('button', { name: '이전', exact: true })).toBeEnabled();
});

test('havruta can be left from the header, which brings the card list back', async ({ page }) => {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: CONTENT }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [QUESTION.id] } }));
  await page.route(`**/api/learn/${QUESTION.id}`, (route) => route.fulfill({ status: 200, json: LEARN_CONTENT }));
  await page.route('**/api/havruta', (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ status: 200, json: { enabled: true } });
    return route.fulfill({ status: 200, contentType: 'text/plain; charset=utf-8', body: '어디서 실행되나요?' });
  });
  await startStudy(page);

  await page.getByRole('button', { name: '하브루타로 학습하기' }).click();
  await expect(page.getByRole('region', { name: '하브루타 대화' }).getByText('어디서 실행되나요?')).toBeVisible();
  await expect(page.getByRole('button', { name: /문제 목록 열기/ })).toHaveCount(0);

  await page.getByRole('button', { name: '하브루타 나가기' }).click();

  await expect(page.getByText(LEARN_CONTENT.guess)).toBeVisible();
  await expect(page.getByRole('button', { name: '하브루타 나가기' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /문제 목록 열기/ })).toBeVisible();
});

test('a known check touched before jumping away is saved for that card', async ({ page }) => {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: MANY_QUESTION_CONTENT }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [] } }));
  await startStudy(page);
  const openList = () => page.getByRole('button', { name: /문제 목록 열기/ }).click();
  const list = page.getByRole('dialog', { name: '문제로 이동' });

  await page.getByRole('button', { name: '답변 확인' }).click();
  await page.getByRole('button', { name: '알았어요' }).click();
  await openList();
  await list.getByRole('button', { name: /^3 3번째 질문/ }).click();
  await expect(page.getByRole('button', { name: /3 \/ 12/ })).toBeVisible();

  await openList();
  await expect(list.getByRole('button', { name: /^1 1번째 질문/ })).toContainText('알았어요');
  await expect(list.getByRole('button', { name: /^2 2번째 질문/ })).toContainText('NEW');
});
