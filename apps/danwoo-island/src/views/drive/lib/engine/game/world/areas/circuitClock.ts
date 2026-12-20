export class CircuitClock {
  elapsed = 0;
  previousElapsed = 0;
  isRunning = false;

  reset(): void {
    this.elapsed = 0;
    this.previousElapsed = 0;
    this.isRunning = false;
  }

  start(): void {
    this.reset();
    this.isRunning = true;
  }

  stop(): number {
    this.isRunning = false;
    return this.elapsed;
  }

  advance(deltaScaled: number, defaultScale: number): void {
    if (!this.isRunning) return;
    this.previousElapsed = this.elapsed;
    this.elapsed += deltaScaled / defaultScale;
  }

  at(ratio: number): number {
    return this.previousElapsed + (this.elapsed - this.previousElapsed) * ratio;
  }
}
