import { categoryHref, findCategoryBySlug } from '@entities/question';
import { loadQuestionContent } from '@entities/question/index.server';
import { pageMetadata } from '@shared/config/seo';
import type { Metadata } from 'next';

export interface CategoryPageProps {
  params: Promise<{ categorySlug: string }>;
}

export async function generateStaticParams() {
  const { categories } = await loadQuestionContent();
  return categories.map((category) => ({ categorySlug: category.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const category = findCategoryBySlug(await loadQuestionContent(), categorySlug);
  if (!category) return {};

  const description = category.description
    ? `${category.description}. 프론트엔드 면접 질문과 답변을 보고 핵심 개념을 복습하세요.`
    : `${category.title} 관련 프론트엔드 면접 질문과 답변을 모았습니다.`;
  return pageMetadata(categoryHref(category.slug), `${category.title} 면접 질문과 핵심 개념`, description);
}
