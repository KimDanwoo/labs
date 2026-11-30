import { TIME, TIME_ORDER, WEATHER, type TimeOfDay, type Weather } from '@views/walk/config/walk';

export type VillageDay = { day: number; time: TimeOfDay; weather: Weather };
export const FIRST_DAY: VillageDay = { day: 1, time: TIME.day, weather: WEATHER.clear };
export const SHELTER_RAIN_LIMIT_MS = 12_000;

const WEATHER_TIMING = {
  [WEATHER.clear]: { minimum: 100_000, range: 100_000 },
  [WEATHER.rain]: { minimum: 45_000, range: 45_000 },
  [WEATHER.afterRain]: { minimum: 135_000, range: 45_000 },
} satisfies Record<Weather, { minimum: number; range: number }>;

const NEXT_WEATHER = {
  [WEATHER.clear]: WEATHER.rain,
  [WEATHER.rain]: WEATHER.afterRain,
  [WEATHER.afterRain]: WEATHER.clear,
} satisfies Record<Weather, Weather>;

export function weatherAfterRest(random: number): Weather {
  return random < 0.28 ? WEATHER.rain : WEATHER.clear;
}

export function wakeFromSleep(current: VillageDay, random: number): VillageDay {
  const time = TIME_ORDER[(TIME_ORDER.indexOf(current.time) + 1) % TIME_ORDER.length]!;
  return { day: current.day + (current.time === TIME.night ? 1 : 0), time, weather: weatherAfterRest(random) };
}

export function nextWeather(weather: Weather): Weather {
  return NEXT_WEATHER[weather];
}

export function weatherDelay(weather: Weather, random: number): number {
  const { minimum, range } = WEATHER_TIMING[weather];
  return minimum + random * range;
}
