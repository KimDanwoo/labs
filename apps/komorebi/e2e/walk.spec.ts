import { expect, test, type Page } from '@playwright/test';
import { interactPrompt, WALK_TO_PROMPT } from './prompts';

const landscape = (page: Page) => page.locator('.landscape');

test.beforeEach(async ({ page }) => {
  await page.route('https://w.soundcloud.com/**', (route) => route.abort());
});

async function openWalk(page: Page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.loading')).toHaveCount(0, { timeout: 20_000 });
}

test('the walk loads and walks with the keyboard', async ({ page }) => {
  await openWalk(page);
  await page.locator('.landscape canvas').focus();
  const before = await page.locator('.village-map').getAttribute('aria-label');
  await page.keyboard.down('ArrowRight');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'running');
  await expect.poll(() => page.locator('.village-map').getAttribute('aria-label')).not.toBe(before);
  await page.keyboard.up('ArrowRight');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'idle');
});

test('Space on a focused button presses the button instead of jumping', async ({ page }) => {
  await openWalk(page);
  const mapButton = page.getByRole('button', { name: '산책 지도 열기' });
  await mapButton.focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('dialog', { name: '여름을 걷는 지도' })).toBeVisible();
  await expect(landscape(page)).not.toHaveAttribute('data-motion', 'jumping');
});

test('the map opens with M, closes with Escape and returns focus to the walk', async ({ page }) => {
  await openWalk(page);
  await page.locator('.landscape canvas').focus();
  await page.keyboard.press('KeyM');
  const map = page.getByRole('dialog', { name: '여름을 걷는 지도' });
  await expect(map).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(map).toBeHidden();
  await expect(page.locator('.landscape canvas')).toBeFocused();
  await page.keyboard.press('KeyM');
  await expect(map).toBeVisible();
});

test('browser shortcuts with ⌘ or Ctrl neither open the map nor leave the walker running', async ({ page }) => {
  await openWalk(page);
  const canvas = page.locator('.landscape canvas');
  await canvas.focus();
  await page.keyboard.press('Control+KeyM');
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(page.getByRole('dialog', { name: '여름을 걷는 지도' })).toBeHidden();

  await page.keyboard.down('ArrowRight');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'running');
  await page.keyboard.down('Meta');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'idle');
  await page.keyboard.up('Meta');
  await page.keyboard.up('ArrowRight');
});

test('the walk shows its Korean title and the map ignores old notebook records', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('komorebi-discoveries-v1', '["fields"]'));
  await openWalk(page);
  await expect(page).toHaveTitle('여름 산책');
  await expect(page.getByRole('button', { name: /그림일기/ })).toHaveCount(0);
  await page.getByRole('button', { name: '산책 지도 열기' }).click();
  const map = page.getByRole('dialog', { name: '여름을 걷는 지도' });
  await expect(map.getByRole('button', { name: '바람이 머무는 논' })).toBeEnabled();
  await expect(map.getByRole('button', { name: /추억 다시 읽기/ })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('komorebi-discoveries-v1'))).toBe('["fields"]');
});

async function guideTo(page: Page, landmark: string) {
  await page.getByRole('button', { name: '산책 지도 열기' }).click();
  await page
    .getByRole('dialog', { name: '여름을 걷는 지도' })
    .locator('.map-destination, .home-guide')
    .filter({ hasText: landmark })
    .click();
}

async function walkToBed(page: Page) {
  await guideTo(page, '파란 지붕 우리 집');
  await expect(landscape(page)).toHaveAttribute('data-region', 'home', { timeout: 25_000 });
  await expect(page.locator('.village-map')).toHaveAttribute('aria-label', /현재 좌표 36, 70/, { timeout: 10_000 });
  await expect(landscape(page)).toHaveAttribute('data-motion', 'idle', { timeout: 10_000 });
  await page.locator('.landscape canvas').focus();
  const coordinate = async (axis: number) => {
    const label = await page.locator('.village-map').getAttribute('aria-label');
    return Number(label!.match(/현재 좌표 (\d+), (\d+)/)![axis]);
  };
  await page.keyboard.down('ArrowDown');
  await expect.poll(() => coordinate(2), { intervals: [50] }).toBeGreaterThanOrEqual(73);
  await page.keyboard.up('ArrowDown');
  await page.keyboard.down('ArrowRight');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'sleeping', { timeout: 10_000 });
  await page.keyboard.up('ArrowRight');
  await expect(landscape(page)).toHaveAttribute('data-rest', 'tucked');
  await expect(page.locator('.interact', { hasText: '포근한 잠자리' })).toHaveCount(0);
}

async function sleepAtHome(page: Page, count = 1) {
  for (let i = 0; i < count; i++) {
    await walkToBed(page);
    await expect(page.locator('.sleep-transition')).toBeVisible();
    await expect(page.locator('.sleep-transition')).toHaveCount(0, { timeout: 5_000 });
  }
}

test('an open dialog pauses a guided walk, which resumes when it closes', async ({ page }) => {
  await openWalk(page);
  await guideTo(page, '물소리 다리');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'running');
  await page.keyboard.press('KeyM');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'idle');
  await page.keyboard.press('Escape');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'running');
});

test('the first view does not wait for the other paintings', async ({ page }) => {
  await page.route(/\/art\/(?!village|child|outfit)/, () => {});
  await openWalk(page);
  await expect(landscape(page)).toHaveAttribute('data-region', 'village');
});

test('a slow neighbouring painting holds the child at the exit, then crosses', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/art/river-game.webp', async (route) => {
    await held;
    await route.continue();
  });
  await openWalk(page);
  await guideTo(page, '물소리 다리');
  await expect(page.getByRole('status', { name: '산책 알림' })).toContainText('풍경을 펼치고 있어요', {
    timeout: 15_000,
  });
  await expect(landscape(page)).toHaveAttribute('data-region', 'village');
  release();
  await expect(landscape(page)).toHaveAttribute('data-region', 'river', { timeout: 15_000 });
});

test('a failed neighbouring painting keeps the child in the current region', async ({ page }) => {
  await page.route('**/art/river-game.webp', (route) => route.abort());
  await openWalk(page);
  await guideTo(page, '물소리 다리');
  await expect(page.getByRole('status', { name: '산책 알림' })).toContainText('불러오지 못했어요', { timeout: 15_000 });
  await expect(landscape(page)).toHaveAttribute('data-region', 'village');
});

test('choosing a new destination while an exit is loading cancels that crossing', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/art/river-game.webp', async (route) => {
    await held;
    await route.continue();
  });
  await openWalk(page);
  await guideTo(page, '물소리 다리');
  await expect(page.getByRole('status', { name: '산책 알림' })).toContainText('풍경을 펼치고 있어요', {
    timeout: 15_000,
  });
  await guideTo(page, '바람이 머무는 논');
  release();
  await expect(interactPrompt(page, '바람이 머무는 논')).toBeVisible(WALK_TO_PROMPT);
  await expect(landscape(page)).toHaveAttribute('data-region', 'village');
});

test('the fields action is available on the first visit at dusk', async ({ page }) => {
  await openWalk(page);
  await sleepAtHome(page);
  await expect(page.locator('main.walk')).toHaveClass(/is-evening/);
  await guideTo(page, '바람이 머무는 논');
  await interactPrompt(page, '바람 불어 보기').click(WALK_TO_PROMPT);
  await expect(page.getByRole('status', { name: '산책 알림' })).toContainText('바람이 논을 한 줄로 쓸고 지나간다');
  await expect(page.getByRole('dialog', { name: '바람이 머무는 논' })).toBeHidden();
});

test('choosing the cancelled exit again resumes the crossing once it loads', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/art/river-game.webp', async (route) => {
    await held;
    await route.continue();
  });
  await openWalk(page);
  await guideTo(page, '물소리 다리');
  await expect(page.getByRole('status', { name: '산책 알림' })).toContainText('풍경을 펼치고 있어요', {
    timeout: 15_000,
  });
  await guideTo(page, '바람이 머무는 논');
  await guideTo(page, '물소리 다리');
  release();
  await expect(landscape(page)).toHaveAttribute('data-region', 'river', { timeout: 15_000 });
});

test('footfalls follow the ground: dirt in the village, wood on the river bridge', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await openWalk(page);
  await page.getByRole('button', { name: '자연 소리 켜기' }).click();
  await page.locator('.landscape canvas').focus();
  await page.keyboard.down('ArrowUp');
  await expect(landscape(page)).toHaveAttribute('data-surface', 'dirt');
  await page.keyboard.up('ArrowUp');
  await guideTo(page, '물소리 다리');
  await expect(landscape(page)).toHaveAttribute('data-region', 'river', { timeout: 15_000 });
  await expect(landscape(page)).toHaveAttribute('data-surface', 'wood', { timeout: 15_000 });
  expect(errors).toEqual([]);
});

test('sleeping advances the day and a night visit still lets the player stop to rest', async ({ page }) => {
  test.setTimeout(120_000);
  await openWalk(page);
  await sleepAtHome(page, 2);
  await expect(page.locator('main.walk')).toHaveClass(/is-night/);
  await guideTo(page, '마을 어귀 버스정류장');
  await interactPrompt(page, '마을 어귀 버스정류장').click(WALK_TO_PROMPT);
  const view = page.getByRole('dialog', { name: '마을 어귀 버스정류장' });
  await expect(view).toBeVisible();
  await view.getByRole('button', { name: '산책 계속하기' }).click();
  await expect(page.locator('.landscape canvas')).toBeFocused();
  await sleepAtHome(page);
  await expect(page.locator('main.walk')).toHaveClass(/is-day/);
});

test('the rain clears while sitting at the bus stop and the walk continues to the shallows', async ({ page }) => {
  test.setTimeout(90_000);
  const shaderErrors: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('THREE.WebGLProgram: Shader Error')) shaderErrors.push(message.text());
  });
  await page.addInitScript(() => {
    localStorage.setItem('komorebi-village-day-v1', JSON.stringify({ day: 1, time: 'day', weather: 'rain' }));
  });
  await openWalk(page);
  await guideTo(page, '마을 어귀 버스정류장');
  await expect(landscape(page)).toHaveAttribute('data-region', 'shops', { timeout: 20_000 });
  await interactPrompt(page, '마을 어귀 버스정류장').click(WALK_TO_PROMPT);
  const shelter = page.getByRole('dialog', { name: '마을 어귀 버스정류장' });
  await expect(landscape(page)).toHaveAttribute('data-rest', 'seated');
  await expect(shelter).toContainText('처마 끝에 빗방울이 떨어져요');
  await expect(shelter).toContainText('비가 그쳤어요', { timeout: 16_000 });
  await shelter.getByRole('button', { name: '여울까지 걷기' }).click();
  await interactPrompt(page, '징검다리 아래 여울').click({ timeout: 35_000 });
  await expect(page.getByRole('dialog', { name: '징검다리 아래 여울' })).toContainText('여울 물소리가 한층 커졌어요');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.landscape canvas')).toBeFocused();
  await expect(landscape(page)).toHaveAttribute('data-rest', '');
  expect(shaderErrors).toEqual([]);
});

test('a river action works straight away and does not make a note', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await openWalk(page);
  await guideTo(page, '물소리 다리');
  await interactPrompt(page, '물수제비 뜨기').click(WALK_TO_PROMPT);
  await expect(page.getByRole('status', { name: '산책 알림' })).toContainText('돌이 세 번 튀었다');
  await expect(page.getByRole('dialog', { name: '물소리 다리' })).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('komorebi-day-pages-v1'))).toBeNull();
  expect(errors).toEqual([]);
});

test('showers arrive randomly and pass without weather controls', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.1;
  });
  await page.clock.install();
  await openWalk(page);
  await expect(page.getByRole('button', { name: '소나기 내리게 하기' })).toHaveCount(0);
  await page.clock.fastForward(111_000);
  await expect(page.locator('main.walk')).toHaveClass(/is-raining/);
  await page.clock.fastForward(91_000);
  await expect(page.locator('main.walk')).not.toHaveClass(/is-raining/);
});

test('a cat or a dog strolls through now and then, but stays home in the rain', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.1;
  });
  await page.clock.install();
  await openWalk(page);
  await expect(landscape(page)).toHaveAttribute('data-visitor', /^(cat|dog)$/, { timeout: 30_000 });
  await page.clock.fastForward(111_000);
  await expect(page.locator('main.walk')).toHaveClass(/is-raining/);
  await expect(landscape(page)).toHaveAttribute('data-visitor', '', { timeout: 5_000 });
});

test('home is a walkable map with a bed and a doorway back to the village', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openWalk(page);
  await walkToBed(page);
  await expect(page.locator('.landscape canvas')).toHaveCount(1);
  await expect(page.locator('.home-dialog')).toHaveCount(0);
  await expect(landscape(page)).toHaveAttribute('data-surface', 'wood');
  await page.screenshot({ path: '/tmp/komorebi-home-day.png' });
  if (process.env.SHOT_DIR) {
    for (let frame = 0; frame < 4; frame++) {
      await page.waitForTimeout(140);
      await page.screenshot({
        path: `${process.env.SHOT_DIR}/fan-${frame}.png`,
        clip: { x: 625, y: 340, width: 90, height: 120 },
      });
    }
  }

  for (const phase of ['evening', 'night', 'day']) {
    if (phase !== 'evening') await walkToBed(page);
    await expect(landscape(page)).toHaveAttribute('data-rest', 'tucked');
    await expect(page.getByRole('button', { name: '산책 지도 열기' })).toBeDisabled();
    if (phase === 'evening') await page.screenshot({ path: '/tmp/komorebi-tucked.png' });
    await expect(page.locator('main.walk')).toHaveClass(new RegExp(`is-${phase}`));
    await expect(page.locator('.sleep-transition')).toHaveCount(0);
  }
  await expect(page.locator('.game-header')).toContainText('2일째');
  const coordinate = async (axis: number) => {
    const label = await page.locator('.village-map').getAttribute('aria-label');
    return Number(label!.match(/현재 좌표 (\d+), (\d+)/)![axis]);
  };
  await page.locator('.landscape canvas').focus();
  await page.keyboard.down('ArrowLeft');
  await expect.poll(() => coordinate(1), { intervals: [50] }).toBeLessThanOrEqual(40);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.down('ArrowUp');
  await expect.poll(() => coordinate(2), { intervals: [50] }).toBeLessThanOrEqual(58);
  await page.keyboard.up('ArrowUp');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'idle');
  await page.screenshot({ path: '/tmp/komorebi-home-desk.png' });
  await expect(interactPrompt(page, '그림일기 펼치기')).toHaveCount(0);
  await page.keyboard.press('KeyE');
  await expect(page.getByRole('dialog', { name: /그림일기/ })).toHaveCount(0);
  await expect(landscape(page)).toHaveAttribute('data-region', 'home');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: '/tmp/komorebi-home-mobile.png' });
  await guideTo(page, '바람이 머무는 논');
  await expect(landscape(page)).toHaveAttribute('data-region', 'village', { timeout: 20_000 });
  await page.reload();
  await expect(page.locator('.loading')).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator('.game-header')).toContainText('2일째');
  await expect(page.locator('main.walk')).toHaveClass(/is-day/);
  expect(errors).toEqual([]);
});

test('the painted quilt brings the player to bed without an action at the desk', async ({ page }) => {
  await openWalk(page);
  await guideTo(page, '파란 지붕 우리 집');
  await expect(landscape(page)).toHaveAttribute('data-region', 'home', { timeout: 25_000 });
  await expect(landscape(page)).toHaveAttribute('data-motion', 'idle', { timeout: 10_000 });
  const canvas = page.locator('.landscape canvas');
  await canvas.hover({ position: { x: 975, y: 580 } });
  await expect(canvas).toHaveCSS('cursor', 'pointer');
  await canvas.click({ position: { x: 975, y: 580 } });
  await expect(landscape(page)).toHaveAttribute('data-rest', 'tucked', { timeout: 15_000 });
  await expect(page.locator('.sleep-transition')).toHaveCount(0, { timeout: 6_000 });
  await expect(landscape(page)).toHaveAttribute('data-rest', '');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'idle');
  await canvas.hover({ position: { x: 495, y: 395 } });
  await expect(canvas).not.toHaveCSS('cursor', 'pointer');
  await canvas.click({ position: { x: 495, y: 395 } });
  await page.keyboard.press('KeyE');
  await expect(page.getByRole('dialog', { name: /그림일기/ })).toHaveCount(0);
});

test('a rainy home stays sheltered and the mobile sleeper wakes with movement restored', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('komorebi-village-day-v1', JSON.stringify({ day: 3, time: 'day', weather: 'rain' }));
  });
  await openWalk(page);
  await walkToBed(page);
  await page.screenshot({ path: '/tmp/komorebi-home-rain.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(landscape(page)).toHaveAttribute('data-rest', 'tucked');
  await page.screenshot({ path: '/tmp/komorebi-tucked-mobile.png' });
  await expect(page.locator('.sleep-transition')).toHaveCount(0, { timeout: 6_000 });
  await expect(page.locator('main.walk')).toHaveClass(/is-evening/);
  await page.locator('.landscape canvas').focus();
  await page.keyboard.down('ArrowLeft');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'running');
  await page.keyboard.up('ArrowLeft');
});

test('the straw-hat child changes outfits and keeps the choice after sleep and reload', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  const bodyRequests: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (request.url().includes('/art/child-base-')) bodyRequests.push(request.url());
  });
  await openWalk(page);
  await expect(landscape(page)).toHaveAttribute('data-appearance', 'straw-hat-summer');
  await page.getByRole('button', { name: '산책 옷 고르기' }).click();
  const wardrobe = page.getByRole('dialog', { name: '나의 작은 옷장' });
  const bodiesBeforeChanging = bodyRequests.length;
  await expect(wardrobe.getByRole('group', { name: '머리 스타일' })).toHaveCount(0);
  await wardrobe.getByRole('button', { name: /풀잎 멜빵옷/ }).click();
  await expect(landscape(page)).toHaveAttribute('data-appearance', 'straw-hat-overalls');
  expect(bodyRequests.length).toBe(bodiesBeforeChanging);
  await expect(wardrobe.locator('.wardrobe-mirror .character-preview')).toHaveCSS(
    'background-image',
    /child-base-straw-hat-v2\.webp.*outfit-overalls\.webp/,
  );
  await page.screenshot({ path: '/tmp/komorebi-wardrobe.png' });
  await page.keyboard.press('Escape');
  await expect(wardrobe).toBeHidden();
  await expect(page.locator('.landscape canvas')).toBeFocused();
  await page.keyboard.down('ArrowUp');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'running');
  await page.keyboard.up('ArrowUp');
  await page.keyboard.press('Space');
  await expect(landscape(page)).toHaveAttribute('data-motion', 'jumping');
  await sleepAtHome(page);
  await expect(landscape(page)).toHaveAttribute('data-appearance', 'straw-hat-overalls');
  await page.reload();
  await expect(page.locator('.loading')).toHaveCount(0, { timeout: 20_000 });
  await expect(landscape(page)).toHaveAttribute('data-appearance', 'straw-hat-overalls');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: '산책 옷 고르기' }).click();
  await expect(wardrobe.getByRole('button', { name: /풀잎 멜빵옷/ })).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: '/tmp/komorebi-wardrobe-mobile.png' });
  expect(errors).toEqual([]);
});

test('a failed outfit load preserves the current clothes and can be retried', async ({ page }) => {
  await page.route('**/art/outfit-overalls.webp', (route) => route.abort());
  await openWalk(page);
  await page.getByRole('button', { name: '산책 옷 고르기' }).click();
  const wardrobe = page.getByRole('dialog', { name: '나의 작은 옷장' });
  await wardrobe.getByRole('button', { name: /풀잎 멜빵옷/ }).click();
  await expect(wardrobe.getByRole('status')).toContainText('다시 골라');
  await expect(landscape(page)).toHaveAttribute('data-appearance', 'straw-hat-summer');
  await page.unroute('**/art/outfit-overalls.webp');
  await wardrobe.getByRole('button', { name: /풀잎 멜빵옷/ }).click();
  await expect(landscape(page)).toHaveAttribute('data-appearance', 'straw-hat-overalls');
});

test('footsteps play recorded takes for the ground underfoot, never the same take twice running', async ({ page }) => {
  await page.addInitScript(() => {
    const played: string[] = [];
    Object.assign(window, { played });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const { buffer } = this;
      const isShortBuffer = buffer !== null && buffer.duration < 1.5;
      if (isShortBuffer) played.push(buffer.duration.toFixed(4));
      return start.apply(this, args);
    };
  });
  const fetched: string[] = [];
  page.on('response', (response) => {
    const isFetchedStep = response.url().includes('/sounds/steps/') && response.ok();
    if (isFetchedStep) fetched.push(response.url());
  });
  await openWalk(page);
  await page.getByRole('button', { name: '자연 소리 켜기' }).click();
  await expect.poll(() => fetched.length, { timeout: 15_000 }).toBeGreaterThanOrEqual(20);
  await page.locator('.landscape canvas').focus();
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(2500);
  await page.keyboard.up('ArrowUp');
  const played = await page.evaluate(() => (window as unknown as { played: string[] }).played);
  expect(played.length).toBeGreaterThanOrEqual(3);
  played.slice(1).forEach((take, i) => expect(take).not.toBe(played[i]));
});

test('saved evening and rain are restored on load', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('komorebi-village-day-v1', JSON.stringify({ day: 8, time: 'evening', weather: 'rain' })),
  );
  await openWalk(page);
  await expect(page.locator('.game-header')).toContainText('8일째');
  await expect(page.locator('main.walk')).toHaveClass(/is-evening/);
  await expect(page.locator('main.walk')).toHaveClass(/is-raining/);
});

test('opening the map pauses the shower countdown without restarting it', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.1;
  });
  await page.clock.install();
  await openWalk(page);
  await page.clock.fastForward(60_000);
  await page.getByRole('button', { name: '산책 지도 열기' }).click();
  await page.clock.fastForward(60_000);
  await expect(page.locator('main.walk')).not.toHaveClass(/is-raining/);
  await page.keyboard.press('Escape');
  await page.clock.fastForward(51_000);
  await expect(page.locator('main.walk')).toHaveClass(/is-raining/);
});
