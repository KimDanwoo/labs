import { expect, test, type Page } from '@playwright/test';
import { CATEGORY, QUESTION } from './fixtures.mjs';

const SECOND = { ...QUESTION, id: 'q-2', question: '클로저란 무엇인가요?', order_num: 2, tags: ['closure'] };
const CONTENT = { categories: [{ ...CATEGORY, question_count: 2 }], questions: [QUESTION, SECOND] };

async function useTwoQuestions(page: Page) {
  await page.route('**/api/questions', (route) => route.fulfill({ status: 200, json: CONTENT }));
  await page.route('**/api/learn', (route) => route.fulfill({ status: 200, json: { question_ids: [] } }));
}

async function createSet(page: Page, name: string) {
  await page.goto('/learn/custom');
  await page.getByLabel('세트 이름').fill(name);
  await page.getByLabel('질문 고르기').fill('클로저');
  await page.getByRole('button', { name: /클로저란 무엇인가요/ }).click();
  await expect(page.getByText('1개 선택')).toBeVisible();
  await page.getByRole('button', { name: '저장하고 학습하기' }).click();
  await expect(page).toHaveURL(/\/learn\?set=/);
}

test('a custom set keeps only the picked questions and opens the study with that set', async ({ page }) => {
  await useTwoQuestions(page);
  await createSet(page, '면접 준비');

  await expect(page.getByRole('group', { name: '범위' }).getByRole('button', { name: '직접 고르기' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: /면접 준비/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '학습 시작', exact: true }).click();
  await expect(page.getByText(SECOND.question)).toBeVisible();
  await expect(page.getByText('1 / 1')).toBeVisible();
});

test('a set can be edited from the study setup and deleted after a confirmation', async ({ page }) => {
  await useTwoQuestions(page);
  await createSet(page, '지울 세트');

  await page.getByRole('link', { name: '지울 세트 편집' }).click();
  await expect(page.getByRole('heading', { name: '세트 편집' })).toBeVisible();
  await expect(page.getByLabel('세트 이름')).toHaveValue('지울 세트');
  await page.getByRole('button', { name: '삭제', exact: true }).click();
  await page.getByRole('button', { name: '정말 삭제' }).click();

  await expect(page).toHaveURL(/\/learn$/);
  await page.getByRole('group', { name: '범위' }).getByRole('button', { name: '직접 고르기' }).click();
  await expect(page.getByText('아직 만든 세트가 없어요.', { exact: false })).toBeVisible();
});

test('a set cannot be saved without a name or a question', async ({ page }) => {
  await useTwoQuestions(page);
  await page.goto('/learn/custom');
  const save = page.getByRole('button', { name: '저장하고 학습하기' });
  await expect(save).toBeDisabled();
  await page.getByLabel('세트 이름').fill('이름만');
  await expect(save).toBeDisabled();
});

test('an unknown set link falls back to the latest set with a notice', async ({ page }) => {
  await useTwoQuestions(page);
  await createSet(page, '최근 세트');

  await page.goto('/learn?set=missing-set');
  await expect(page.getByText('찾는 세트가 없어 가장 최근 세트를 골라 뒀어요.')).toBeVisible();
  await expect(page.getByRole('button', { name: /최근 세트/ })).toHaveAttribute('aria-pressed', 'true');
});
