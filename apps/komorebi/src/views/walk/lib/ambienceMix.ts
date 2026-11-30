import { TIME, WEATHER, type TimeOfDay, type Weather } from '@views/walk/config/walk';
import { REGION, isIndoors, type Region } from '@views/walk/model/world/world';

export type AmbienceMix = {
  water: number;
  waves: number;
  cicadas: number;
  birds: number;
  crickets: number;
  rain: number;
};
type Layers = Pick<AmbienceMix, 'water' | 'waves' | 'cicadas'>;

const REGION_LAYERS = {
  home: { water: 0, waves: 0, cicadas: 0.035 },
  village: { water: 0, waves: 0, cicadas: 0.25 },
  river: { water: 1, waves: 0, cicadas: 0.15 },
  coast: { water: 0, waves: 1, cicadas: 0 },
  forest: { water: 0, waves: 0, cicadas: 1 },
  school: { water: 0, waves: 0, cicadas: 0.45 },
  shops: { water: 0, waves: 0, cicadas: 0.2 },
  hallway: { water: 0, waves: 0, cicadas: 0.2 },
  classroom: { water: 0, waves: 0, cicadas: 0.12 },
  'bus-stop': { water: 0.1, waves: 0, cicadas: 0.2 },
  platform: { water: 0, waves: 0, cicadas: 0.5 },
  shallows: { water: 1, waves: 0, cicadas: 0.08 },
  hill: { water: 0, waves: 0, cicadas: 0.25 },
  lighthouse: { water: 0, waves: 1, cicadas: 0 },
} satisfies Record<Region, Layers>;

const EVENING_CICADA_SHARE = 0.3;
const RAIN_INSECT_SHARE = 0.3;
const SWOLLEN_WATER_GAIN = 1.45;
const RETURNING_CICADA_GAIN = 1.45;
const WET_BIRDCALL_GAIN = 0.7;

export function ambienceMix(region: Region, time: TimeOfDay, weather: Weather = WEATHER.clear): AmbienceMix {
  const clear = timeMix(region, time);
  if (isIndoors(region))
    return {
      ...clear,
      birds: clear.birds * 0.12,
      crickets: clear.crickets * 0.15,
      rain: weather === WEATHER.rain ? 0.18 : 0,
    };
  if (weather === WEATHER.clear) return clear;
  if (weather === WEATHER.afterRain) {
    const isFlowingWater = region === REGION.river || region === REGION.shallows;
    return {
      ...clear,
      water: clear.water * (isFlowingWater ? SWOLLEN_WATER_GAIN : 1),
      cicadas: clear.cicadas * RETURNING_CICADA_GAIN,
      birds: clear.birds * WET_BIRDCALL_GAIN,
    };
  }
  return {
    ...clear,
    birds: 0,
    cicadas: clear.cicadas * RAIN_INSECT_SHARE,
    crickets: clear.crickets * RAIN_INSECT_SHARE,
    rain: 1,
  };
}

function timeMix(region: Region, time: TimeOfDay): AmbienceMix {
  const layers = REGION_LAYERS[region];
  if (time === TIME.day) return { ...layers, birds: 1, crickets: 0, rain: 0 };
  const cicadas = time === TIME.evening ? layers.cicadas * EVENING_CICADA_SHARE : 0;
  return { ...layers, cicadas, birds: 0, crickets: 1, rain: 0 };
}
