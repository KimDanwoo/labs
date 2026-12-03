import { findCategoryBySlug, QUESTION_GUIDES, questionGuideHref, questionsInCategory } from '@entities/question';
import { loadQuestionContent } from '@entities/question/index.server';
import { pageMetadata } from '@shared/config/seo';
import { notFound } from 'next/navigation';

export interface GuidePageProps {
  params: Promise<{ topic: string }>;
}

export function generateStaticParams() {
  return QUESTION_GUIDES.map(({ slug }) => ({ topic: slug }));
}

function findGuide(topic: string) {
  const guide = QUESTION_GUIDES.find(({ slug }) => slug === topic);
  if (!guide) notFound();
  return guide;
}

export async function generateMetadata({ params }: GuidePageProps) {
  const guide = findGuide((await params).topic);
  return pageMetadata(questionGuideHref(guide.slug), guide.title, guide.description);
}

export async function loadQuestionGuide(topic: string) {
  const guide = findGuide(topic);
  const content = await loadQuestionContent();
  const category = findCategoryBySlug(content, guide.categorySlug);
  const question = category && questionsInCategory(content, category.id).find(({ id }) => id === guide.questionId);
  const isSourceMissing = !category || !question;
  if (isSourceMissing) throw new Error(`가이드 ${topic}의 원본 질문을 찾을 수 없습니다.`);
  return { guide, category, question };
}
