import { Havruta } from '@features/havruta';

import { LearnHavrutaLeave } from '@views/learn/ui/session/learn/LearnHavrutaLeave';
import { LearnHavrutaNext } from '@views/learn/ui/session/learn/LearnHavrutaNext';

export function LearnHavrutaStage() {
  return (
    <div className="space-y-4">
      <Havruta.Guide />
      <Havruta.Messages />
      <Havruta.Restart />
      <Havruta.Error />
      <Havruta.Composer />
      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        <Havruta.WrapUp />
        <Havruta.Again />
        <LearnHavrutaLeave />
      </div>
      <Havruta.Summary>
        <LearnHavrutaNext />
      </Havruta.Summary>
      <Havruta.Announcer />
    </div>
  );
}
