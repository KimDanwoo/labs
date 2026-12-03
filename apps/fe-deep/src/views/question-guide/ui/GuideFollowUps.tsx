import type { FollowUp } from '@entities/question';
import { MarkdownRenderer } from '@shared/ui/markdown-renderer';

interface GuideFollowUpsProps {
  followUps: FollowUp[];
}

export function GuideFollowUps({ followUps }: GuideFollowUpsProps) {
  const isEmpty = followUps.length === 0;
  if (isEmpty) return null;

  return (
    <section aria-labelledby="guide-follow-ups-title" className="space-y-5 border-t pt-6">
      <h2 id="guide-follow-ups-title" className="text-lg font-semibold">
        이어서 나오는 질문
      </h2>
      {followUps.map(({ question, answer }) => (
        <div key={question} className="space-y-2">
          <h3 className="font-semibold">{question}</h3>
          <MarkdownRenderer content={answer} />
        </div>
      ))}
    </section>
  );
}
