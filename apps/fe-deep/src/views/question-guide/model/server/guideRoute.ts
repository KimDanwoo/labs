import { findQuestionGuide, listQuestionGuides, questionGuideHref, relatedQuestionGuides } from '@entities/question';
import { loadQuestionContent } from '@entities/question/index.server';
import { pageMetadata } from '@shared/config/seo';
import { notFound } from 'next/navigation';

import { RELATED_GUIDE_LIMIT } from '@views/question-guide/config/guidePage';

export interface GuidePageProps {
  params: Promise<{ topic: string }>;
}

export async function generateStaticParams() {
  return listQuestionGuides(await loadQuestionContent()).map(({ guide }) => ({ topic: guide.slug }));
}

async function findGuideEntry(topic: string) {
  const content = await loadQuestionContent();
  const entry = findQuestionGuide(content, topic);
  if (!entry) notFound();
  return { content, entry };
}

export async function generateMetadata({ params }: GuidePageProps) {
  const { entry } = await findGuideEntry((await params).topic);
  return pageMetadata(questionGuideHref(entry.guide.slug), entry.guide.title, entry.guide.description);
}

export async function loadQuestionGuide(topic: string) {
  const { content, entry } = await findGuideEntry(topic);
  return { ...entry, related: relatedQuestionGuides(content, entry, RELATED_GUIDE_LIMIT) };
}
