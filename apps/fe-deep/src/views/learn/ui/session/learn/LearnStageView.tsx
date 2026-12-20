import { motion } from 'framer-motion';

import { Havruta } from '@features/havruta';
import { useLearnContent } from '@features/learn-content';
import { Button } from '@shared/ui/Button';

import { ANSWER_REVEAL_MOTION } from '@views/learn/config/motion';
import { LEARN_STAGE_FRAME_CLASS } from '@views/learn/config/sessionLayout';
import { LEARN_STAGE } from '@views/learn/model/constants/study';
import { useSessionLayout } from '@views/learn/model/hooks/useSessionLayout';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { LearnStageContent } from '@views/learn/ui/session/learn/LearnStageContent';

interface LearnStageViewProps {
  questionId: string;
}

export function LearnStageView({ questionId }: LearnStageViewProps) {
  const { learnStage, goToLearnStage } = useStudySessionContext();
  const learn = useLearnContent(questionId, true);
  const layout = useSessionLayout();

  if (learn.isPending) return <p className="text-sm text-muted-foreground">배우기 내용을 불러오는 중이에요…</p>;
  if (learn.isError) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          배우기 내용을 불러오지 못했어요. 바로 설명하는 단계로 넘어갈 수 있어요.
        </p>
        <Button variant="outline" onClick={() => goToLearnStage(LEARN_STAGE.recall)}>
          바로 설명하기
        </Button>
      </div>
    );
  }

  return (
    <Havruta.Root questionId={questionId}>
      <motion.div key={learnStage} className={LEARN_STAGE_FRAME_CLASS[layout]} {...ANSWER_REVEAL_MOTION}>
        <LearnStageContent stage={learnStage} content={learn.data} />
      </motion.div>
    </Havruta.Root>
  );
}
