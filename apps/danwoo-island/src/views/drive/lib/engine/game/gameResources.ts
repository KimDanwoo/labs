import {
  builtResource,
  modelResource,
  type ResourceSpec,
  textureResource,
} from '@views/drive/lib/engine/game/resourcesLoader';
import { linear, nearest, repeat, srgb, unflipped, withSetups } from '@views/drive/lib/engine/game/textureSetups';
import { islandModelResources } from '@views/drive/lib/engine/game/world/islandModels';
import { islandTextureResources } from '@views/drive/lib/engine/game/world/islandTextures';
import { createVehicleBase } from '@views/drive/lib/engine/game/world/islandWheels';
import { WORLD_CONFIG } from '@views/drive/lib/engine/worldConfig';

const CACHE_BUSTER = '';
const COMPRESSED_MODEL_SUFFIX = '-compressed';

export function introResources(): ResourceSpec[] {
  const cb = CACHE_BUSTER;
  return [
    textureResource(
      'behindTheSceneStarsTexture',
      `behindTheScene/stars.webp${cb}`,
      withSetups(srgb, nearest, repeat, unflipped),
    ),
    textureResource('paletteTexture', `palette.png${cb}`, withSetups(nearest, srgb, unflipped)),
  ];
}

export function driveResources(): ResourceSpec[] {
  const modelSuffix = WORLD_CONFIG.compressedAssets ? COMPRESSED_MODEL_SUFFIX : '';
  const cb = CACHE_BUSTER;
  const texture = (name: string, path: string, ...setups: Parameters<typeof withSetups>): ResourceSpec =>
    textureResource(name, `${path}.png${cb}`, withSetups(...setups, unflipped));
  const model = (name: string, path: string): ResourceSpec => modelResource(name, `${path}${modelSuffix}.glb${cb}`);
  return [
    builtResource('vehicle', createVehicleBase),
    model('lanternsModel', 'lanterns/lanterns'),
    textureResource('terrainTexture', `terrain/terrain.png${cb}`, unflipped),
    modelResource('terrainModel', `terrain/terrain.glb${cb}`),
    model('areasModel', 'areas/areas'),
    model('poleLightsModel', 'poleLights/poleLights'),
    textureResource('islandMapTexture', `areas/island/islandMap.webp${cb}`, srgb),
    texture('jukeboxMusicNotes', 'jukebox/jukeboxMusicNotes', linear),
    ...islandTextureResources(cb),
    ...islandModelResources(cb),
  ];
}
