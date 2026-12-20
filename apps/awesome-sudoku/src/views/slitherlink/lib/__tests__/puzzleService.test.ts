import { WORKER_TIMEOUT_MS } from '@views/slitherlink/config/game';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

class SilentWorker {
  static created: SilentWorker[] = [];
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: (() => void) | null = null;
  isTerminated = false;
  constructor() {
    SilentWorker.created.push(this);
  }
  postMessage(): void {}
  terminate(): void {
    this.isTerminated = true;
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetModules();
  SilentWorker.created = [];
  vi.stubGlobal('Worker', SilentWorker);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('퍼즐 워커가 응답하지 않을 때', () => {
  it('시간 제한이 지나면 워커를 버리고 실패로 끝내며, 다음 요청은 새 워커를 쓴다', async () => {
    const { requestPuzzle } = await import('@views/slitherlink/lib/puzzleService');
    const request = requestPuzzle('easy');
    const outcome = expect(request).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(WORKER_TIMEOUT_MS);
    await outcome;
    expect(SilentWorker.created[0]?.isTerminated).toBe(true);

    void requestPuzzle('easy').catch(() => undefined);
    expect(SilentWorker.created).toHaveLength(2);
  });
});
