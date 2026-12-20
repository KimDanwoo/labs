const SECONDS_PER_MINUTE = 60;
const MILLISECONDS_PER_SECOND = 1000;
const MILLISECONDS_PER_MINUTE = SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND;
const PAIR_DIGITS = 2;
const MILLISECONDS_DIGITS = 3;

const pad = (value: number, digits: number): string => String(value).padStart(digits, '0');

export function toMilliseconds(seconds: number): number {
  return Math.round(seconds * MILLISECONDS_PER_SECOND);
}

export function roundToMillisecond(seconds: number): number {
  return toMilliseconds(seconds) / MILLISECONDS_PER_SECOND;
}

export function formatRaceTime(seconds: number): string {
  const total = Math.max(0, toMilliseconds(seconds));
  const minutes = Math.floor(total / MILLISECONDS_PER_MINUTE);
  const wholeSeconds = Math.floor((total % MILLISECONDS_PER_MINUTE) / MILLISECONDS_PER_SECOND);
  const milliseconds = total % MILLISECONDS_PER_SECOND;
  return `${pad(minutes, PAIR_DIGITS)}:${pad(wholeSeconds, PAIR_DIGITS)}.${pad(milliseconds, MILLISECONDS_DIGITS)}`;
}

export function formatRaceDelta(seconds: number, reference: number): string {
  const difference = toMilliseconds(seconds) - toMilliseconds(reference);
  const sign = difference < 0 ? '−' : '+';
  const magnitude = Math.abs(difference);
  const whole = Math.floor(magnitude / MILLISECONDS_PER_SECOND);
  return `${sign}${whole}.${pad(magnitude % MILLISECONDS_PER_SECOND, MILLISECONDS_DIGITS)}`;
}
