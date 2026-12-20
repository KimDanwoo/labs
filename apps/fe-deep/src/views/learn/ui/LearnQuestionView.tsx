'use client';

import type { Question } from '@entities/question';

import { useLearnQuestion } from '@views/learn/model/hooks/useLearnQuestion';
import { LearnAskRoot } from '@views/learn/ui/LearnAskRoot';
import { LearnExitButton } from '@views/learn/ui/LearnExitButton';
import { StudySession } from '@views/learn/ui/session/studySession';

interface LearnQuestionViewProps {
  question: Question;
}

export function LearnQuestionView({ question }: LearnQuestionViewProps) {
  const session = useLearnQuestion(question);

  return (
    <LearnAskRoot session={session}>
      <StudySession.Root session={session}>
        <StudySession.Header>
          <StudySession.HavrutaExit />
          <StudySession.AskExit />
          <LearnExitButton />
        </StudySession.Header>
        <StudySession.Card>
          <StudySession.Badges />
          <StudySession.Prompt />
          <StudySession.Study>
            <StudySession.Learn />
            <StudySession.Hints />
            <StudySession.Response />
          </StudySession.Study>
          <StudySession.Ask />
        </StudySession.Card>
        <StudySession.Study>
          <StudySession.KnownCheck />
          <StudySession.Actions />
        </StudySession.Study>
        <StudySession.AskEntry />
        <StudySession.SoloStart />
      </StudySession.Root>
    </LearnAskRoot>
  );
}
