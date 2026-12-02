import type { LearnContent } from '@entities/question';
import { Button } from '@shared/ui/Button';

import { GUESS_INPUT_ID, RECALL_INPUT_ROWS } from '@views/learn/config/studyCard';
import { LEARN_STAGE } from '@views/learn/model/constants/study';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { LearnHavrutaEntry } from '@views/learn/ui/session/learn/LearnHavrutaEntry';

interface LearnGuessStageProps {
  content: LearnContent;
}

export function LearnGuessStage({ content }: LearnGuessStageProps) {
  const { goToLearnStage, handleFlip } = useStudySessionContext();
  const handleLearn = () => goToLearnStage(LEARN_STAGE.study);
  const handleRevealAnswer = () => {
    goToLearnStage(LEARN_STAGE.recall);
    handleFlip();
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">배우기 전에 먼저 추측해 보세요. 틀려도 괜찮아요.</p>
      <label htmlFor={GUESS_INPUT_ID} className="block text-base leading-relaxed">
        {content.guess}
      </label>
      <textarea
        id={GUESS_INPUT_ID}
        rows={RECALL_INPUT_ROWS}
        placeholder="떠오르는 대로 적어 보세요. 비워 둬도 돼요."
        className="w-full resize-y rounded-lg border border-border/60 bg-transparent px-3 py-2 text-sm leading-relaxed outline-none transition-colors placeholder:text-muted-foreground/60 focus-visible:border-primary/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleLearn}>배우러 가기</Button>
        <Button variant="ghost" onClick={handleRevealAnswer}>
          정답 바로 보기
        </Button>
        <LearnHavrutaEntry />
      </div>
    </div>
  );
}
