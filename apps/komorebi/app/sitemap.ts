import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: 'https://walk.danwoo.dev', lastModified: new Date(), priority: 1.0 }];
}
