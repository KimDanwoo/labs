import { WEATHER, type Weather } from '@views/walk/config/walk';
import { nextWeather, SHELTER_RAIN_LIMIT_MS, wakeFromSleep, weatherDelay } from '@views/walk/lib/dayCycle';
import { villageDayStore } from '@views/walk/model/store/villageDay';
import { useEffect, useRef, useSyncExternalStore } from 'react';

interface VillageDayOptions {
  isPaused: boolean;
  isSheltered: boolean;
}

export function useVillageDay({ isPaused, isSheltered }: VillageDayOptions) {
  const today = useSyncExternalStore(villageDayStore.subscribe, villageDayStore.get, villageDayStore.getServer);
  const countdown = useRef<{ weather: Weather; remaining: number } | null>(null);
  useEffect(() => {
    if (isPaused) return undefined;
    const current = villageDayStore.get();
    const pending = countdown.current;
    const remaining =
      pending?.weather === current.weather ? pending.remaining : weatherDelay(current.weather, Math.random());
    const scheduled = { weather: current.weather, remaining };
    const isWaitingOutRain = isSheltered && current.weather === WEATHER.rain;
    const delay = isWaitingOutRain ? Math.min(remaining, SHELTER_RAIN_LIMIT_MS) : remaining;
    const startedAt = Date.now();
    countdown.current = scheduled;
    const timer = setTimeout(() => {
      const latest = villageDayStore.get();
      if (latest.weather !== scheduled.weather) return;
      countdown.current = null;
      villageDayStore.set({ ...latest, weather: nextWeather(latest.weather) });
    }, delay);
    return () => {
      clearTimeout(timer);
      if (countdown.current === scheduled) scheduled.remaining = Math.max(0, remaining - (Date.now() - startedAt));
    };
  }, [isPaused, isSheltered, today.weather]);
  function wakeUp() {
    countdown.current = null;
    villageDayStore.set(wakeFromSleep(villageDayStore.get(), Math.random()));
  }
  return { ...today, wakeUp };
}
