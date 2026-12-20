import { expect, test, type Page } from '@playwright/test';
import { CONTENT, TWO_QUESTION_CONTENT } from './fixtures.mjs';

const AI_REPLY = '쉽게 말하면 **브라우저 안에서** 돌아가는 언어예요.';

interface AskBody {
  mode: string;
  messages: { role: string; text: string }[];
}

async function useAskAi(page: Page, bodies: AskBody[] = []) {
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [] } }));
  await page.route('**/api/ask', (route) => {
    const request = route.request();
    if (request.method() === 'GET') return route.fulfill({ status: 200, json: { enabled: true } });
    bodies.push(request.postDataJSON() as AskBody);
    return route.fulfill({ status: 200, contentType: 'text/plain; charset=utf-8', body: AI_REPLY });
  });
}

async function startStudy(page: Page) {
  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
}

test('asking the AI opens a chat in place of the card and hints before the answer is shown', async ({ page }) => {
  const bodies: AskBody[] = [];
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: CONTENT }));
  await useAskAi(page, bodies);
  await startStudy(page);

  await page.getByRole('button', { name: 'AI에게 질문하기' }).click();
  const conversation = page.getByRole('region', { name: 'AI 질문 대화' });
  await expect(page.getByRole('button', { name: '건너뛰기' })).toHaveCount(0);
  await expect(page.getByLabel('AI에게 질문하기')).toBeFocused();

  await page.getByRole('button', { name: '더 쉽게 설명해 줘' }).click();
  await expect(conversation.getByText('브라우저 안에서')).toBeVisible();
  expect(bodies.at(-1)?.mode).toBe('hint');

  await page.getByRole('button', { name: '질문 마치기' }).click();
  await expect(page.getByRole('button', { name: '건너뛰기' })).toBeVisible();
  await page.getByRole('button', { name: '답변 확인' }).click();

  await page.getByRole('button', { name: 'AI에게 질문하기' }).click();
  await expect(conversation.getByText('브라우저 안에서')).toBeVisible();
  const composer = page.getByLabel('AI에게 질문하기');
  await composer.fill('그럼 서버에서는요?');
  await composer.press('Enter');
  await expect(conversation.getByText('그럼 서버에서는요?')).toBeVisible();
  expect(bodies.at(-1)?.mode).toBe('explain');
  expect(bodies.at(-1)?.messages.map((message) => message.role)).toEqual(['learner', 'partner', 'learner']);
});

test('moving to another card starts a fresh conversation', async ({ page }) => {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: TWO_QUESTION_CONTENT }));
  await useAskAi(page);
  await startStudy(page);

  await page.getByRole('button', { name: 'AI에게 질문하기' }).click();
  await page.getByRole('button', { name: '예시를 들어 줘' }).click();
  await expect(page.getByRole('region', { name: 'AI 질문 대화' }).getByText('브라우저 안에서')).toBeVisible();
  await page.getByRole('button', { name: '질문 마치기' }).click();
  await page.getByRole('button', { name: '건너뛰기' }).click();
  await expect(page.getByRole('button', { name: /2 \/ 2/ })).toBeVisible();

  await page.getByRole('button', { name: 'AI에게 질문하기' }).click();
  await expect(page.getByRole('button', { name: '예시를 들어 줘' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'AI 질문 대화' }).getByText('브라우저 안에서')).toHaveCount(0);
});

test('the ask button stays hidden when the local AI is off', async ({ page }) => {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: CONTENT }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [] } }));
  await page.route('**/api/ask', (route) => route.fulfill({ status: 404 }));
  await startStudy(page);

  await expect(page.getByRole('button', { name: '답변 확인' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'AI에게 질문하기' })).toHaveCount(0);
});
