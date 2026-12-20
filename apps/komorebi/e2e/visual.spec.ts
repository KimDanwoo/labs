import { test, type Page } from '@playwright/test';

const DIR = process.env.SHOT_DIR ?? '';
test.skip(!DIR, 'visual capture only runs with SHOT_DIR');
test.use({ reducedMotion: 'reduce' });

async function open(page: Page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('.loading').waitFor({ state: 'detached', timeout: 20_000 });
  await page.waitForTimeout(800);
}

test('desktop states', async ({ page }) => {
  await open(page);
  await page.screenshot({ path: `${DIR}/start.png` });
  await page.getByRole('button', { name: '산책 지도 열기' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${DIR}/map.png` });
  await page.getByRole('button', { name: '마을 어귀 버스정류장' }).click();
  await page.locator('.interact', { hasText: '마을 어귀 버스정류장' }).click({ timeout: 25_000 });
  await page.getByRole('dialog', { name: '마을 어귀 버스정류장' }).waitFor();
  await page.screenshot({ path: `${DIR}/observation.png` });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '산책 지도 열기' }).click();
  await page.getByRole('button', { name: /집에 돌아가 쉬어 가기/ }).click();
  await page.locator('.landscape[data-region=home]').waitFor({ timeout: 25_000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${DIR}/home.png` });
});

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('phone states', async ({ page }) => {
    await open(page);
    await page.screenshot({ path: `${DIR}/phone.png` });
    await page.getByRole('button', { name: '산책 지도 열기' }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${DIR}/phone-map.png` });
  });
});
