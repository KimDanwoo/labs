import { Havruta, useHavrutaConversation } from '@features/havruta';

import { LearnHavrutaLeave } from '@views/learn/ui/session/learn/LearnHavrutaLeave';
import { LearnHavrutaNext } from '@views/learn/ui/session/learn/LearnHavrutaNext';

export function LearnHavrutaStage() {
  useHavrutaConversation();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <Havruta.Guide />
      <Havruta.Messages />
      <Havruta.Summary>
        <LearnHavrutaNext />
      </Havruta.Summary>
      <Havruta.Restart />
      <Havruta.Error />
      <Havruta.Composer />
      <div className="flex shrink-0 flex-wrap items-center gap-1 empty:hidden">
        <Havruta.WrapUp />
        <Havruta.Again />
        <LearnHavrutaLeave />
      </div>
      <Havruta.Announcer />
    </div>
  );
}
