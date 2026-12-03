import { categoryHref, listQuestionGuides, questionGuideHref } from '@entities/question';
import { loadQuestionContent } from '@entities/question/index.server';
import { siteHref } from '@shared/config/site';
import type { MetadataRoute } from 'next';

const STATIC_PATHS = ['/', '/learn', '/reference', '/privacy', '/terms'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await loadQuestionContent();

  return [
    ...STATIC_PATHS.map((path) => ({ url: siteHref(path), priority: path === '/' ? 1.0 : 0.7 })),
    ...content.categories.map((category) => ({ url: siteHref(categoryHref(category.slug)), priority: 0.8 })),
    ...listQuestionGuides(content).map(({ guide }) => ({ url: siteHref(questionGuideHref(guide.slug)) })),
  ];
}
