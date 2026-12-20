import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LIMITS = {
  overview: { drawCalls: 450, triangles: 1_200_000 },
  high: { drawCalls: 180, triangles: 600_000 },
  low: { drawCalls: 150, triangles: 400_000 },
};
const DEFAULTS = { url: 'http://localhost:3100/', cdp: 'http://localhost:9222' };
const BASELINE_FILE = fileURLToPath(new URL('./perfWalk.baseline.json', import.meta.url));
const BASELINE_TOLERANCE = 0.05;
const WRITE_BASELINE = '--write-baseline';
const READY_TIMEOUT_MS = 180_000;
const COMMAND_TIMEOUT_MS = 240_000;
const POLL_MS = 250;

function option(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? DEFAULTS[name] : process.argv[index + 1];
}

async function openTab(cdp, url) {
  const response = await fetch(`${cdp}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  if (!response.ok) throw new Error(`탭을 열지 못했어요: ${response.status}`);
  return response.json();
}

function connect(socketUrl) {
  const socket = new WebSocket(socketUrl);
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
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      lastId += 1;
      pending.set(lastId, { resolve, reject });
      socket.send(JSON.stringify({ id: lastId, method, params }));
      setTimeout(() => reject(new Error(`${method} 응답이 없어요`)), COMMAND_TIMEOUT_MS).unref();
    });
  return new Promise((resolve, reject) => {
    socket.addEventListener('open', () => resolve({ send, close: () => socket.close() }));
    socket.addEventListener('error', () => reject(new Error('브라우저에 연결하지 못했어요')));
  });
}

async function walkInPage(readyTimeout) {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const until = async (isDone, timeout) => {
    const startedAt = performance.now();
    while (!isDone()) {
      if (performance.now() - startedAt > timeout) throw new Error('timeout');
      await wait(100);
    }
  };
  const SETTLE_MS = 1500;
  const RACE_SETTLE_MS = 4000;
  const LANDING_TIMEOUT_MS = 60_000;
  const COST_FRAMES = 4;
  const TIMES = { noon: 0.25, night: 0.72 };
  const root = document.documentElement;
  await until(() => root.dataset.startup === 'ready' || root.dataset.startup === 'error', readyTimeout);
  if (root.dataset.startup === 'error') throw new Error('startup failed');
  const probe = window.__islandProbe;
  if (!probe) throw new Error('개발 서버가 아니에요(__islandProbe 없음)');
  const countPasses = () => {
    if (typeof GPUCommandEncoder === 'undefined') return () => null;
    const prototype = GPUCommandEncoder.prototype;
    const originals = { render: prototype.beginRenderPass, compute: prototype.beginComputePass };
    let passes = 0;
    prototype.beginRenderPass = function (...args) {
      passes += 1;
      return originals.render.apply(this, args);
    };
    prototype.beginComputePass = function (...args) {
      passes += 1;
      return originals.compute.apply(this, args);
    };
    return () => {
      prototype.beginRenderPass = originals.render;
      prototype.beginComputePass = originals.compute;
      return Math.round(passes / COST_FRAMES);
    };
  };
  const measure = async (row) => {
    const stopCounting = countPasses();
    const cost = await probe.frameCost();
    const passes = stopCounting();
    return { ...row, ...cost, renderPasses: passes ?? cost.renderPasses };
  };
  const freeze = (time) => {
    probe.freezeDay(TIMES[time]);
    probe.freezeWeather();
  };
  freeze('noon');
  await wait(SETTLE_MS);
  const rows = [await measure({ tier: 'overview', place: 'overview', time: 'noon' })];
  probe.press('Keyboard.Enter');
  probe.release('Keyboard.Enter');
  await wait(SETTLE_MS);
  probe.press('Keyboard.Enter');
  probe.release('Keyboard.Enter');
  const intro = document.querySelector('.js-intro');
  await until(() => !intro || intro.hidden || intro.inert, LANDING_TIMEOUT_MS);
  const places = [...new Set(['beachStart', ...probe.places().map(({ place }) => place)])];
  const tiers = ['high', 'low'];
  for (const tier of tiers) {
    probe.setQuality(tier);
    for (const time of Object.keys(TIMES)) {
      freeze(time);
      for (const place of places) {
        probe.moveTo(place);
        await wait(SETTLE_MS);
        rows.push(await measure({ tier, place, time }));
      }
    }
    freeze('noon');
    probe.moveTo('beachStart');
    probe.openMap();
    await wait(SETTLE_MS);
    rows.push(await measure({ tier, place: 'map', time: 'noon' }));
    probe.closeMap();
  }
  probe.moveTo('circuit');
  await wait(SETTLE_MS);
  probe.circuitStart();
  probe.press('Keyboard.ArrowUp');
  for (const tier of tiers) {
    probe.setQuality(tier);
    await wait(RACE_SETTLE_MS);
    rows.push(await measure({ tier, place: 'race', time: 'noon' }));
  }
  probe.release('Keyboard.ArrowUp');
  return JSON.stringify(rows);
}

const rowKey = (row) => `${row.tier}/${row.place}/${row.time}`;

function readBaseline() {
  if (!existsSync(BASELINE_FILE)) return {};
  return JSON.parse(readFileSync(BASELINE_FILE, 'utf8'));
}

function isOverLimit(row) {
  const limit = LIMITS[row.tier];
  return row.drawCalls > limit.drawCalls || row.triangles > limit.triangles;
}

function isRegression(row, baseline) {
  const allowed = baseline[rowKey(row)];
  if (!allowed) return true;
  const grows = (key) => row[key] > allowed[key] * (1 + BASELINE_TOLERANCE);
  return grows('drawCalls') || grows('triangles') || grows('renderPasses');
}

function rowMark({ isOver, isFailure }) {
  if (isFailure) return '초과';
  return isOver ? '기준선 안' : 'ok';
}

function report(rows, baseline) {
  const failures = [];
  for (const row of rows) {
    const limit = LIMITS[row.tier];
    const isOver = isOverLimit(row);
    const isFailure = isOver && isRegression(row, baseline);
    if (isFailure) failures.push(row);
    const mark = rowMark({ isOver, isFailure });
    process.stdout.write(
      `${rowKey(row).padEnd(26)}draw ${String(row.drawCalls).padStart(4)}/${limit.drawCalls}  tri ${String(row.triangles).padStart(8)}/${limit.triangles}  pass ${row.renderPasses}  writeBuffer ${row.bufferWrites ?? '-'}  ${mark}\n`,
    );
  }
  return failures;
}

function writeBaseline(rows) {
  const pick = ({ drawCalls, triangles, renderPasses }) => ({ drawCalls, triangles, renderPasses });
  const entries = rows.filter(isOverLimit).map((row) => [rowKey(row), pick(row)]);
  writeFileSync(BASELINE_FILE, `${JSON.stringify(Object.fromEntries(entries), null, 2)}\n`);
}

async function waitForDocument(page, url) {
  const expected = `${new URL(url).href} complete`;
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const state = await page
      .send('Runtime.evaluate', { expression: 'location.href + " " + document.readyState', returnByValue: true })
      .catch(() => null);
    if (state?.result?.value === expected) return;
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
  throw new Error('페이지가 열리지 않았어요');
}

const tab = await openTab(option('cdp'), 'about:blank');
const page = await connect(tab.webSocketDebuggerUrl);
try {
  await page.send('Page.enable');
  await page.send('Page.bringToFront');
  await page.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 1,
    maxWidth: 64,
    maxHeight: 36,
    everyNthFrame: 60,
  });
  await page.send('Page.navigate', { url: option('url') });
  await waitForDocument(page, option('url'));
  const { result, exceptionDetails } = await page.send('Runtime.evaluate', {
    expression: `(${walkInPage.toString()})(${READY_TIMEOUT_MS})`,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  const rows = JSON.parse(result.value);
  if (process.argv.includes(WRITE_BASELINE)) writeBaseline(rows);
  const failures = report(rows, readBaseline());
  if (failures.length) {
    process.stderr.write(`기준선보다 나빠진 곳 ${failures.length}개\n`);
    process.exitCode = 1;
  }
} finally {
  await fetch(`${option('cdp')}/json/close/${tab.id}`).catch(() => undefined);
  page.close();
}
