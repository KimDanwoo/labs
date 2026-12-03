import { notFound } from 'next/navigation';

import { findRouteQuestion, type LearnQuestionPageProps } from '@views/learn/model/server/questionRoute';
import { LearnQuestionView } from '@views/learn/ui/LearnQuestionView';

export async function LearnQuestionPage(props: LearnQuestionPageProps) {
  const question = await findRouteQuestion(props);
  if (!question) notFound();

  return <LearnQuestionView key={question.id} question={question} />;
}
