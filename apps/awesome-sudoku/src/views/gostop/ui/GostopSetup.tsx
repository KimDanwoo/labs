import { Card } from '@shared/ui/card';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { GostopLevel } from '@views/gostop/ui/GostopLevel';
import { GostopRivalPick } from '@views/gostop/ui/GostopRivalPick';
import { GostopStake } from '@views/gostop/ui/GostopStake';

export function GostopSetup() {
  const { setup } = useGostopContext();
  if (setup.stage !== null) return null;

  return (
    <Card className="grid gap-2.5 px-5 py-3 lg:gap-1.5 lg:py-2">
      <GostopRivalPick />
      <GostopLevel />
      <GostopStake />
    </Card>
  );
}
