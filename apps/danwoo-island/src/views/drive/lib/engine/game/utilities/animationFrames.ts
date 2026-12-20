export const nextFrame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));

export function framesFor(ms: number): Promise<void> {
  const startedAt = performance.now();
  return new Promise((resolve) => {
    const check = (now: number): void => {
      if (now - startedAt >= ms) resolve();
      else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
}
