'use client';

import { PHASE } from '@views/learn/model/constants/study';
import { useLearnFlow } from '@views/learn/model/hooks/useLearnFlow';
import { LearnAskRoot } from '@views/learn/ui/LearnAskRoot';
import { LearnDone } from '@views/learn/ui/LearnDone';
import { LearnExitButton } from '@views/learn/ui/LearnExitButton';
import { StudySession } from '@views/learn/ui/session/studySession';
import { StudySetup } from '@views/learn/ui/setup/studySetup';

export function LearnPage() {
  const flow = useLearnFlow();

  const isPreparing = flow.phase === PHASE.setup || flow.phase === PHASE.loading;

  if (isPreparing) {
    return (
      <StudySetup.Root setup={flow.setup}>
        <StudySetup.Intro />
        <StudySetup.Resume />
        <StudySetup.Form>
          <StudySetup.Scope />
          <StudySetup.KnownState />
          <StudySetup.CustomSets />
          <StudySetup.Category />
          <StudySetup.Order />
          <StudySetup.Difficulty />
          <StudySetup.Start />
        </StudySetup.Form>
        <StudySetup.Tip />
      </StudySetup.Root>
    );
  }

  if (flow.phase === PHASE.done) {
    return <LearnDone questionCount={flow.questionCount} streak={flow.streak} onRestart={flow.backToSetup} />;
  }

  return (
    <LearnAskRoot session={flow.session}>
      <StudySession.Root session={flow.session}>
        <StudySession.Header>
          <StudySession.HavrutaExit />
          <StudySession.AskExit />
          <LearnExitButton onExit={flow.backToSetup} />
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
      </StudySession.Root>
    </LearnAskRoot>
  );
}
