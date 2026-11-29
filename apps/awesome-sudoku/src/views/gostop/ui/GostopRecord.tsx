import { LuTrophy } from 'react-icons/lu';

import { Card } from '@shared/ui/card';
import { RECORD_COPY } from '@views/gostop/config/copy';
import { RecordStats } from '@views/gostop/ui/RecordStats';

export function GostopRecord() {
  return (
    <Card className="grid gap-2 px-5 py-3">
      <p className="flex items-center gap-2 text-[15px] leading-5 font-bold text-text-primary [&_svg]:size-4 [&_svg]:text-text-tertiary">
        <LuTrophy aria-hidden="true" />
        {RECORD_COPY.title}
      </p>
      <RecordStats />
    </Card>
  );
}
