'use client';

import { useLearnFlowContext } from '@views/learn/model/hooks/useLearnFlowContext';
import { LearnDone } from '@views/learn/ui/LearnDone';
import { StudySetup } from '@views/learn/ui/setup/studySetup';

export function LearnPage() {
  const { result, restart } = useLearnFlowContext();

  if (result) return <LearnDone questionCount={result.questionCount} streak={result.streak} onRestart={restart} />;

  return (
    <StudySetup.Root>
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
