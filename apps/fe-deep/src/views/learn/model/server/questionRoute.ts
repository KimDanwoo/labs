import type { Metadata, ResolvingMetadata } from 'next';

import type { Question } from '@entities/question';
import { loadQuestionContent } from '@entities/question/index.server';

import { learnQuestionPath } from '@views/learn/lib/learnQuestionPath';

export interface LearnQuestionPageProps {
  params: Promise<{ questionId: string }>;
}

export async function generateStaticParams() {
  const { questions } = await loadQuestionContent();
  return questions.map((question) => ({ questionId: question.id }));
}

export async function findRouteQuestion({ params }: LearnQuestionPageProps): Promise<Question | undefined> {
  const { questionId } = await params;
  const { questions } = await loadQuestionContent();
  return questions.find((question) => question.id === questionId);
}

export async function generateMetadata(props: LearnQuestionPageProps, parent: ResolvingMetadata): Promise<Metadata> {
  const question = await findRouteQuestion(props);
  if (!question) return {};

  return {
    title: `${question.question} - 학습`,
    robots: { index: false, follow: true },
    alternates: { canonical: learnQuestionPath(question.id) },
    openGraph: { title: question.question, images: (await parent).openGraph?.images },
  };
}
