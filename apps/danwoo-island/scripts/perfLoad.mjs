import { pathToFileURL } from 'node:url';

import { MEGABYTE } from './perfBudget.mjs';

export const LOAD_LIMITS = {
  readyMs: 1_200,
  revealedMs: 9_200,
  longestTaskMs: 300,
  pipelinesAfterReveal: 0,
  readyMB: 4.2,
  landingMB: 8.1,
  minuteMB: 8.4,
};

const DEFAULTS = { url: 'http://localhost:3000/', cdp: 'http://localhost:9222', cpu: '4' };
const READY_TIMEOUT_MS = 120_000;
const LANDING_TIMEOUT_MS = 90_000;
const COMMAND_TIMEOUT_MS = 180_000;
const OVERVIEW_MS = 3_000;
const AFTER_LANDING_MS = 10_000;
const MINUTE_MS = 60_000;
const STEER_EVERY_MS = 2_500;
const STEER_MS = 400;
const POLL_MS = 100;
const ENTER = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 };
const ARROW_UP = { key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 };
const ARROW_LEFT = { key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 };

const INSTRUMENT = `(() => {
  const state = (window.__perfLoad = { pipelines: [], longTasks: [] });
  new PerformanceObserver((list) => { for (const entry of list.getEntries()) state.longTasks.push(entry.duration); }).observe({ type: 'longtask', buffered: true });
  if (typeof GPUDevice === 'undefined') return;
  for (const name of ['createRenderPipeline', 'createRenderPipelineAsync', 'createComputePipeline', 'createComputePipelineAsync']) {
    const create = GPUDevice.prototype[name];
    GPUDevice.prototype[name] = function (descriptor) { state.pipelines.push({ at: performance.now(), label: descriptor?.label ?? '' }); return create.call(this, descriptor); };
  }
})()`;

const SNAPSHOT = `(() => {
  const resources = performance.getEntriesByType('resource');
  const navigation = performance.getEntriesByType('navigation')[0];
  const bytes = resources.reduce((total, entry) => total + entry.encodedBodySize, navigation?.encodedBodySize ?? 0);
  const mark = (name) => performance.getEntriesByName('danwoo-island:' + name)[0]?.startTime ?? null;
  const state = window.__perfLoad;
  const revealedAt = mark('revealed');
  const lazy = state.pipelines.filter((pipeline) => revealedAt !== null && pipeline.at > revealedAt);
  return {
    bytes, readyMs: mark('graphics'), revealedMs: revealedAt, stage: document.documentElement.dataset.startup,
    longestTaskMs: Math.max(0, ...state.longTasks), pipelines: state.pipelines.length,
    pipelinesAfterReveal: lazy.length, lazyLabels: lazy.map((pipeline) => pipeline.label),
    landed: (() => { const intro = document.querySelector('.js-intro'); return !intro || intro.hidden || intro.inert; })(),
  };
})()`;

function option(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? DEFAULTS[name] : process.argv[index + 1];
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connect(cdp) {
  const response = await fetch(`${cdp}/json/new?about:blank`, { method: 'PUT' });
  if (!response.ok) throw new Error(`탭을 열지 못했어요: ${response.status}`);
  const tab = await response.json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  const pending = new Map();
  let lastId = 0;
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    const waiter = pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    if (message.error) waiter.reject(new Error(message.error.message));
    else waiter.resolve(message.result);
  });
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve);
    socket.addEventListener('error', () => reject(new Error('브라우저에 연결하지 못했어요')));
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      lastId += 1;
      pending.set(lastId, { resolve, reject });
      socket.send(JSON.stringify({ id: lastId, method, params }));
      setTimeout(() => reject(new Error(`${method} 응답이 없어요`)), COMMAND_TIMEOUT_MS).unref();
    });
  const close = async () => {
    socket.close();
    await fetch(`${cdp}/json/close/${tab.id}`).catch(() => undefined);
  };
  return { send, close };
}

async function measure(page) {
  const evaluate = async (expression) =>
    (await page.send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
  const snapshot = () => evaluate(SNAPSHOT);
  const until = async (isDone, timeout) => {
    const startedAt = Date.now();
    while (!isDone(await snapshot())) {
      if (Date.now() - startedAt > timeout) throw new Error('시간 안에 끝나지 않았어요');
      await wait(POLL_MS);
    }
    return snapshot();
  };
  const key = async (type, definition) => page.send('Input.dispatchKeyEvent', { type, ...definition });
  const press = async (definition) => {
    await key('keyDown', definition);
    await key('keyUp', definition);
  };

  await page.send('Page.enable');
  await page.send('Page.bringToFront');
  await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: INSTRUMENT });
  await page.send('Network.enable');
  await page.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.send('Emulation.setCPUThrottlingRate', { rate: Number(option('cpu')) });
  await page.send('Page.navigate', { url: option('url') });
  const ready = await until((state) => state?.readyMs !== null && state?.readyMs !== undefined, READY_TIMEOUT_MS);
  await wait(OVERVIEW_MS);
  await press(ENTER);
  await until((state) => state.landed, LANDING_TIMEOUT_MS);
  const landedAt = Date.now();
  await wait(AFTER_LANDING_MS);
  const landing = await snapshot();
  await key('keyDown', ARROW_UP);
  while (Date.now() - landedAt < MINUTE_MS) {
    await wait(STEER_EVERY_MS);
    await key('keyDown', ARROW_LEFT);
    await wait(STEER_MS);
    await key('keyUp', ARROW_LEFT);
  }
  await key('keyUp', ARROW_UP);
  const minute = await snapshot();
  return {
    readyMs: Math.round(ready.readyMs),
    revealedMs: Math.round(minute.revealedMs ?? -1),
    longestTaskMs: Math.round(minute.longestTaskMs),
    pipelinesAfterReveal: minute.pipelinesAfterReveal,
    lazyLabels: minute.lazyLabels,
    readyMB: ready.bytes / MEGABYTE,
    landingMB: landing.bytes / MEGABYTE,
    minuteMB: minute.bytes / MEGABYTE,
  };
}

export function findOverLimits(measured, limits = LOAD_LIMITS) {
  return Object.keys(limits)
    .filter((key) => measured[key] > limits[key])
    .map((key) => `${key}: ${measured[key]} > ${limits[key]}`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const page = await connect(option('cdp'));
  try {
    const measured = await measure(page);
    process.stdout.write(`${JSON.stringify({ measured, limits: LOAD_LIMITS }, null, 2)}\n`);
    const violations = findOverLimits(measured);
    if (violations.length) {
      process.stderr.write(`불러오기 한도를 넘었어요:\n${violations.join('\n')}\n`);
      process.exitCode = 1;
    }
  } finally {
    await page.close();
  }
}
