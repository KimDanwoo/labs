import { GUKJIN_ID, GUKJIN_PI_ID } from '@views/gostop/config/cards';
import { scoreOf } from '@views/gostop/lib/score';

const isGukjin = (id: number): boolean => id === GUKJIN_ID || id === GUKJIN_PI_ID;

export const hasGukjin = (captured: readonly number[]): boolean => captured.some(isGukjin);

export const isGukjinPi = (captured: readonly number[]): boolean => captured.includes(GUKJIN_PI_ID);

export function withGukjin(captured: readonly number[], asPi: boolean): readonly number[] {
  const shown = asPi ? GUKJIN_PI_ID : GUKJIN_ID;
  const isSettled = !hasGukjin(captured) || captured.includes(shown);
  return isSettled ? captured : captured.map((id) => (isGukjin(id) ? shown : id));
}

export function betterGukjin(captured: readonly number[], prefersPi: boolean): readonly number[] {
  if (!hasGukjin(captured)) return captured;
  const asYeol = withGukjin(captured, false);
  const asPi = withGukjin(captured, true);
  const gain = scoreOf(asPi).total - scoreOf(asYeol).total;
  if (gain === 0) return prefersPi ? asPi : captured;
  return gain > 0 ? asPi : asYeol;
}
