import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';
import { LearnStageView } from '@views/learn/ui/session/learn/LearnStageView';

export function StudySessionLearn() {
  const { currentQuestion, isLearning } = useStudySessionContext();
  const shouldShowLearn = isLearning && currentQuestion !== undefined;

  if (!shouldShowLearn) return null;
  return <LearnStageView questionId={currentQuestion.id} />;
}
