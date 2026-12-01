import { expect, test } from '@playwright/test';
import { BOARD_VIZ, CONTENT, LEARN_CONTENT, QUESTION } from './fixtures.mjs';

test('the message picture on the reference page steps through frames and auto-plays', async ({ page }) => {
  await page.goto('/reference/network');
  await page.getByRole('button', { name: /CORS Preflight 요청의 동작 원리/ }).click();
  await page.getByRole('button', { name: '처음 배우는 사람을 위한 설명' }).click();

  const picture = page.getByRole('figure');
  await expect(picture.getByText('1 / 5')).toBeVisible();
  await expect(picture.getByText('OPTIONS /api/users')).toHaveCount(0);

  await picture.getByRole('button', { name: '다음' }).click();
  await expect(picture.getByText('2 / 5')).toBeVisible();
  await expect(picture.getByText('OPTIONS /api/users')).toBeVisible();
  await expect(picture.locator('figcaption')).toContainText('preflight');

  const play = picture.getByRole('button', { name: '자동 재생' });
  await play.click();
  await expect(picture.getByRole('button', { name: '멈춤' })).toHaveAttribute('aria-pressed', 'true');
  await expect(picture.getByText('3 / 5')).toBeVisible({ timeout: 5_000 });
  await picture.getByRole('button', { name: '처음 단계' }).click();
  await expect(picture.getByText('1 / 5')).toBeVisible();
  await expect(picture.getByRole('button', { name: '자동 재생' })).toBeVisible();
});

test('the board picture highlights the running line and updates its columns', async ({ page }) => {
  const learn = { ...LEARN_CONTENT, viz: BOARD_VIZ };
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: CONTENT }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [QUESTION.id] } }));
  await page.route(`**/api/learn/${QUESTION.id}`, (route) => route.fulfill({ status: 200, json: learn }));

  await page.goto('/learn');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
  await page.getByRole('button', { name: '배우러 가기' }).click();

  const picture = page.getByRole('figure');
  await expect(picture.locator('[aria-current="true"]')).toHaveText('console.log("A");');
  await expect(picture.getByText('콜 스택')).toBeVisible();
  await picture.getByRole('button', { name: '다음' }).click();
  await expect(picture.locator('[aria-current="true"]')).toHaveText('setTimeout(() => console.log("B"), 0);');
  await expect(picture.getByText('setTimeout(...)')).toBeVisible();
});
