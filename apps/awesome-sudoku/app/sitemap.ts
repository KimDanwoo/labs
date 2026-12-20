import type { MetadataRoute } from 'next';

import { PRIVACY_PATH } from '@shared/config/privacy';

import { GAME_LIST, SITE_URL } from '@entities/game-catalog';

const SITEMAP_PATHS = ['/', ...GAME_LIST.map(([, game]) => game.href), PRIVACY_PATH];

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
