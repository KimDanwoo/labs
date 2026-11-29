import { Card } from '@shared/ui/card';
import { GostopLevel } from '@views/gostop/ui/GostopLevel';
import { GostopStake } from '@views/gostop/ui/GostopStake';

export function GostopSetup() {
  return (
    <Card className="grid gap-2.5 px-5 py-3">
      <GostopLevel />
      <GostopStake />
    </Card>
  );
}
