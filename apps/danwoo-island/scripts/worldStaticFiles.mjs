import { existsSync } from 'node:fs';
import path from 'node:path';

export const REQUIRED_STATIC_FILES = ['palette.png', 'draco/draco_decoder.js', 'favicons/favicon.svg'];

const UNUSED_STATIC_DIRECTORIES = [
  'basis',
  'projects',
  'lab',
  'christmas',
  'easter',
  'whispers',
  'blackFriday',
  'sounds/jingleBells',
  'respawns',
  'ui/previews',
  'draco/gltf',
  'career',
  'timeMachine',
  'achievements',
  'floor',
  'foliage',
  'bushes',
  'flowers',
  'sounds/hits/pins',
  'sounds/rolling',
  'sounds/anvil',
  'sounds/bell',
  'sounds/vehicle/paint',
  'ui/flags',
  'ui/achievements',
  'ui/whispers',
  'overlay',
  'vehicle',
  'explosiveCrates',
  'benches',
  'fences',
  'oakTrees',
  'birchTrees',
  'cherryTrees',
  'playground',
  'scenery',
  'tornado',
  'bricks',
  'interactivePoints',
  'ui/actions',
  'ui/audio',
  'ui/controls',
  'ui/map',
  'sounds/ding',
  'sounds/tv',
  'sounds/vehicle/honk',
  'sounds/stoneSlides',
];

const UNUSED_STATIC_FILES = new Set([
  'sounds/musics/Boy.mp3',
  'sounds/musics/Baguira.mp3',
  'sounds/musics/Sudo.mp3',
  'sounds/fire/Cloth_Movement_Hung_Clothes_Blowing_in_Wind_ODY-1520-031.mp3',
  'sounds/fire/ignite-1.mp3',
  'sounds/hits/defaults/25707 stone hit on ground 5-full.mp3',
  'sounds/hits/defaults/Short Stone Hit 01.mp3',
  'sounds/hits/defaults/Short Stone Hit 02.mp3',
  'sounds/hits/defaults/Short Stone Hit 03.mp3',
  'sounds/hits/defaults/Short Stone Hit 05.mp3',
  'sounds/hits/defaults/Stone_Hit_Crash_071.mp3',
  'sounds/hits/defaults/Stone_Hit_Crash_106.mp3',
  'sounds/magic/Ghostly Whisper Background Loop 9.mp3',
  'sounds/mecanism/05947 light wooden cart riding on cobblestone - looping.mp3',
  'draco/draco_encoder.js',
  'draco/gltf/draco_encoder.js',
  'social/share-image.png',
]);

const UNUSED_FONT_FORMATS = /^fonts\/Pally-/;
const UNUSED_UI_ICONS = /^ui\/[^/]+\.svg$/;
const BASIS_TEXTURE = /\.ktx$/;

export const STATIC_FILTER_KEY = JSON.stringify([
  UNUSED_STATIC_DIRECTORIES,
  [...UNUSED_STATIC_FILES],
  UNUSED_FONT_FORMATS.source,
  UNUSED_UI_ICONS.source,
  BASIS_TEXTURE.source,
]);

const UNCOMPRESSED_MODEL = /\.glb$/;
const COMPRESSED_MODEL_SUFFIX = '-compressed.glb';

export function isUnusedStatic(source, staticDirectory) {
  const relative = path.relative(staticDirectory, source).split(path.sep).join('/');
  if (UNUSED_STATIC_DIRECTORIES.includes(relative)) return true;
  const isUnusedFile =
    UNUSED_STATIC_FILES.has(relative) ||
    UNUSED_FONT_FORMATS.test(relative) ||
    UNUSED_UI_ICONS.test(relative) ||
    BASIS_TEXTURE.test(relative);
  if (isUnusedFile) return true;
  if (relative.endsWith('.wav')) return true;
  if (relative.endsWith(COMPRESSED_MODEL_SUFFIX)) return false;
  return UNCOMPRESSED_MODEL.test(relative) && existsSync(source.replace(UNCOMPRESSED_MODEL, COMPRESSED_MODEL_SUFFIX));
}
