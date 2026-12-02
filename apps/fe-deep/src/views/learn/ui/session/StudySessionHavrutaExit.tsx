import { MessageSquareX } from 'lucide-react';

import { Button } from '@shared/ui/Button';

import { SESSION_HEADER_ACTION_CLASS } from '@views/learn/config/sessionLayout';
import { LEARN_STAGE } from '@views/learn/model/constants/study';
import { useStudySessionContext } from '@views/learn/model/hooks/useStudySessionContext';

export function StudySessionHavrutaExit() {
  const { isHavrutaStage, goToLearnStage } = useStudySessionContext();

  if (!isHavrutaStage) return null;

  const handleExit = () => goToLearnStage(LEARN_STAGE.guess);

  return (
    <Button variant="ghost" size="sm" onClick={handleExit} className={SESSION_HEADER_ACTION_CLASS}>
      <MessageSquareX className="h-3.5 w-3.5" />
      하브루타 나가기
    </Button>
  );
}
