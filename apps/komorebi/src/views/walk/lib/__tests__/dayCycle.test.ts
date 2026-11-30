import { TIME, WEATHER } from '@views/walk/config/walk';
import {
  FIRST_DAY,
  nextWeather,
  SHELTER_RAIN_LIMIT_MS,
  wakeFromSleep,
  weatherAfterRest,
  weatherDelay,
} from '@views/walk/lib/dayCycle';
import assert from 'node:assert/strict';
import test from 'node:test';

test('sleep advances the light, and only sleeping through the night starts a new day', () => {
  const dusk = wakeFromSleep(FIRST_DAY, 0.8);
  const night = wakeFromSleep(dusk, 0.1);
  const morning = wakeFromSleep(night, 0.8);
  assert.deepEqual([dusk.time, night.time, morning.time], [TIME.evening, TIME.night, TIME.day]);
  assert.deepEqual([dusk.day, night.day, morning.day], [1, 1, 2]);
  assert.equal(night.weather, WEATHER.rain);
  assert.equal(morning.weather, WEATHER.clear);
  assert.equal(FIRST_DAY.day, 1);
});

test('random weather has clear and rainy outcomes, with bounded shower duration', () => {
  assert.equal(weatherAfterRest(0), WEATHER.rain);
  assert.equal(weatherAfterRest(0.99), WEATHER.clear);
  assert.ok(weatherDelay(WEATHER.rain, 0.99) < weatherDelay(WEATHER.clear, 0));
  assert.ok(weatherDelay(WEATHER.rain, 0) >= 45_000);
});

test('a shower leaves time to walk to the stream on wet ground before it dries', () => {
  assert.equal(nextWeather(WEATHER.clear), WEATHER.rain);
  assert.equal(nextWeather(WEATHER.rain), WEATHER.afterRain);
  assert.equal(nextWeather(WEATHER.afterRain), WEATHER.clear);
  assert.ok(SHELTER_RAIN_LIMIT_MS < weatherDelay(WEATHER.rain, 0));
  assert.ok(weatherDelay(WEATHER.afterRain, 0) > weatherDelay(WEATHER.rain, 1));
});
