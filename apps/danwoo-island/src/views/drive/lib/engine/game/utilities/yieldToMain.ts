interface YieldingScheduler {
  yield: () => Promise<void>;
}

function isYieldingScheduler(value: unknown): value is YieldingScheduler {
  return value instanceof Object && typeof Reflect.get(value, 'yield') === 'function';
}

function nextTask(): Promise<void> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      channel.port1.close();
      resolve();
    };
    channel.port2.postMessage(null);
  });
}

export function yieldToMain(): Promise<void> {
  const scheduler: unknown = Reflect.get(globalThis, 'scheduler');
  if (isYieldingScheduler(scheduler)) return scheduler.yield();
  return nextTask();
}
