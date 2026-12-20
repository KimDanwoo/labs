import { expect, test, type Page } from '@playwright/test';
import { CONTENT, LEARN_CONTENT, QUESTION } from './fixtures.mjs';

const PARTNER_QUESTION = '자바스크립트가 **어디서** 실행되는지 설명해 볼래요?';
const PARTNER_FOLLOW_UP = '그럼 `Node.js`에서는 무엇이 다른가요?';
const SUMMARY = '실행 환경을 **잘** 구분했어요.\n\n판정: 충분';

async function useLearnQuestion(page: Page) {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: CONTENT }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [QUESTION.id] } }));
  await page.route(`**/api/learn/${QUESTION.id}`, (route) => route.fulfill({ status: 200, json: LEARN_CONTENT }));
}

async function useHavrutaPartner(page: Page) {
  await page.route('**/api/havruta', async (route) => {
    const request = route.request();
    if (request.method() === 'GET') return route.fulfill({ status: 200, json: { enabled: true } });
    const body = request.postDataJSON() as { mode: string; messages: unknown[] };
    const isWrapUp = body.mode === 'wrap-up';
    const reply = body.messages.length === 0 ? PARTNER_QUESTION : PARTNER_FOLLOW_UP;
    return route.fulfill({ status: 200, contentType: 'text/plain; charset=utf-8', body: isWrapUp ? SUMMARY : reply });
  });
}

async function openGuessStage(page: Page) {
  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
  await expect(page.getByText(LEARN_CONTENT.guess)).toBeVisible();
}

test('havruta talks with the partner, wraps up and leads to the known check', async ({ page }) => {
  await useLearnQuestion(page);
  await useHavrutaPartner(page);
  await openGuessStage(page);

  await page.getByRole('button', { name: '하브루타로 학습하기' }).click();
  const conversation = page.getByRole('region', { name: '하브루타 대화' });
  await expect(conversation.getByText('어디서')).toBeVisible();
  const composer = page.getByLabel('짝에게 답하기');
  await expect(composer).toBeFocused();

  await composer.fill('브라우저 안에서');
  await composer.press('Shift+Enter');
  await composer.pressSequentially('실행돼요');
  await composer.press('Enter');
  await expect(conversation.getByText(/브라우저 안에서\s+실행돼요/)).toBeVisible();
  await expect(conversation.getByText('Node.js')).toBeVisible();
  await expect(composer).toHaveValue('');

  await page.getByRole('button', { name: '정리하기' }).click();
  const summary = page.getByRole('region', { name: '하브루타 정리' });
  await expect(summary.getByText('설명이 충분해요')).toBeVisible();
  await expect(summary.getByText('판정:')).toHaveCount(0);
  await expect(composer).toHaveCount(0);

  await summary.getByRole('button', { name: '알았어요 체크하고 답 보기' }).click();
  await expect(page.getByText('모범 답변')).toBeVisible();
  await expect(page.getByRole('button', { name: '알았어요' })).toHaveAttribute('aria-pressed', 'true');
});

test('havruta can leave for the learn card at any time', async ({ page }) => {
  await useLearnQuestion(page);
  await useHavrutaPartner(page);
  await openGuessStage(page);

  await page.getByRole('button', { name: '하브루타로 학습하기' }).click();
  await expect(page.getByRole('region', { name: '하브루타 대화' }).getByText('어디서')).toBeVisible();
  await page.getByRole('button', { name: '배우러 가기' }).click();
  await expect(page.getByText(LEARN_CONTENT.summary)).toBeVisible();
});

test('havruta can be started again from the learn card and the quick check', async ({ page }) => {
  await useLearnQuestion(page);
  await useHavrutaPartner(page);
  await openGuessStage(page);
  const entry = page.getByRole('button', { name: '하브루타로 학습하기' });
  const conversation = page.getByRole('region', { name: '하브루타 대화' });

  await page.getByRole('button', { name: '배우러 가기' }).click();
  await expect(page.getByText(LEARN_CONTENT.summary)).toBeVisible();
  await entry.click();
  await expect(conversation.getByText('어디서')).toBeVisible();

  await page.getByRole('button', { name: '배우러 가기' }).click();
  await page.getByRole('button', { name: '확인 문제 풀기' }).click();
  await entry.click();
  await expect(conversation.getByText('어디서')).toBeVisible();
});

test('havruta restarts from the first question after confirming mid-conversation and after wrap-up', async ({
  page,
}) => {
  await useLearnQuestion(page);
  await useHavrutaPartner(page);
  await openGuessStage(page);

  await page.getByRole('button', { name: '하브루타로 학습하기' }).click();
  const conversation = page.getByRole('region', { name: '하브루타 대화' });
  const composer = page.getByLabel('짝에게 답하기');
  await expect(composer).toBeFocused();
  await composer.fill('브라우저에서요');
  await composer.press('Enter');
  await expect(conversation.getByText('Node.js')).toBeVisible();

  await page.getByRole('button', { name: '다시 하기' }).click();
  await page.getByRole('button', { name: '취소' }).click();
  await expect(conversation.getByText('브라우저에서요')).toBeVisible();

  await page.getByRole('button', { name: '다시 하기' }).click();
  await page.getByRole('button', { name: '처음부터' }).click();
  await expect(conversation.getByText('브라우저에서요')).toHaveCount(0);
  await expect(conversation.getByText('어디서')).toBeVisible();

  await composer.fill('브라우저에서요');
  await composer.press('Enter');
  await expect(conversation.getByText('Node.js')).toBeVisible();
  await page.getByRole('button', { name: '정리하기' }).click();
  await expect(page.getByRole('region', { name: '하브루타 정리' })).toBeVisible();
  await page.getByRole('button', { name: '다시 하기' }).click();
  await expect(page.getByRole('region', { name: '하브루타 정리' })).toHaveCount(0);
  await expect(conversation.getByText('어디서')).toBeVisible();
  await expect(composer).toBeVisible();
});

async function expectOneScreen(page: Page) {
  const layout = await page.evaluate(() => ({
    scrollHeight: document.scrollingElement?.scrollHeight ?? Number.POSITIVE_INFINITY,
    innerHeight: window.innerHeight,
    scrollY: window.scrollY,
  }));
  expect(layout.scrollHeight).toBeLessThanOrEqual(layout.innerHeight);
  expect(layout.scrollY).toBe(0);
  await expect(page.locator('footer')).toBeHidden();
}

test('havruta fits one small phone screen while talking and after wrap-up', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 });
  await useLearnQuestion(page);
  await useHavrutaPartner(page);
  await openGuessStage(page);

  await page.getByRole('button', { name: '하브루타로 학습하기' }).click();
  const conversation = page.getByRole('region', { name: '하브루타 대화' });
  const composer = page.getByLabel('짝에게 답하기');
  await expect(composer).toBeFocused();
  for (const answer of ['브라우저에서요', '서버에서도요', '둘 다 엔진이 있어요']) {
    await composer.fill(answer);
    await composer.press('Enter');
    await expect(conversation.getByText(answer)).toBeVisible();
    await expect(page.getByRole('button', { name: '보내기' })).toBeVisible();
  }

  await expectOneScreen(page);
  await expect(composer).toBeInViewport({ ratio: 1 });
  for (const name of ['정리하기', '다시 하기', '배우러 가기']) {
    await expect(page.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
  }

  await page.getByRole('button', { name: '정리하기' }).click();
  const summary = page.getByRole('region', { name: '하브루타 정리' });
  await expect(summary.getByText('설명이 충분해요')).toBeVisible();
  await expectOneScreen(page);
  await expect(summary.getByRole('button', { name: '알았어요 체크하고 답 보기' })).toBeInViewport({ ratio: 1 });

  await page.getByRole('button', { name: '다시 하기' }).click();
  await expect(conversation.getByText('어디서')).toBeVisible();
  await page.getByRole('button', { name: '배우러 가기' }).click();
  await expect(page.locator('footer')).toBeVisible();
});

test('the havruta button stays hidden when the local partner is off', async ({ page }) => {
  await useLearnQuestion(page);
  await page.route('**/api/havruta', (route) => route.fulfill({ status: 404, body: '' }));
  const availability = page.waitForResponse('**/api/havruta');
  await openGuessStage(page);
  await availability;

  await expect(page.getByRole('button', { name: '배우러 가기' })).toBeVisible();
  await expect(page.getByRole('button', { name: '하브루타로 학습하기' })).toHaveCount(0);
});

test('a short question line in havruta is plain text without a toggle', async ({ page }) => {
  await useLearnQuestion(page);
  await useHavrutaPartner(page);
  await openGuessStage(page);

  await page.getByRole('button', { name: '하브루타로 학습하기' }).click();
  await expect(page.getByText(QUESTION.question)).toBeVisible();
  await expect(page.getByRole('button', { name: QUESTION.question })).toHaveCount(0);
});

test('a long question line in havruta can be expanded to read in full', async ({ page }) => {
  const longQuestion = `${QUESTION.question} 실행 환경, 이벤트 루프, 모듈 시스템, 비동기 처리까지 화면 폭을 넘도록 길게 설명해 주세요.`;
  const content = { ...CONTENT, questions: [{ ...QUESTION, question: longQuestion }] };
  await page.setViewportSize({ width: 390, height: 664 });
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: content }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [QUESTION.id] } }));
  await page.route(`**/api/learn/${QUESTION.id}`, (route) => route.fulfill({ status: 200, json: LEARN_CONTENT }));
  await useHavrutaPartner(page);
  await openGuessStage(page);

  await page.getByRole('button', { name: '하브루타로 학습하기' }).click();
  const toggle = page.getByRole('button', { name: longQuestion });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
});
