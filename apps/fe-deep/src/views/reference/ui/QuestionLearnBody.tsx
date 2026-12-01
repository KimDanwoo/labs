import { LearnStudy, useLearnContent } from '@features/learn-content';

interface QuestionLearnBodyProps {
  questionId: string;
}

export function QuestionLearnBody({ questionId }: QuestionLearnBodyProps) {
  const learn = useLearnContent(questionId, true);

  if (learn.isPending) return <p className="text-sm text-muted-foreground">배우기 내용을 불러오는 중이에요…</p>;
  if (learn.isError) return <p className="text-sm text-muted-foreground">배우기 내용을 불러오지 못했어요.</p>;
  return <LearnStudy content={learn.data} />;
}
