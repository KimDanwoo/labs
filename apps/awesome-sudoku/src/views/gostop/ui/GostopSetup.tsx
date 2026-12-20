import { Card } from '@shared/ui/card';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import { GostopLevel } from '@views/gostop/ui/GostopLevel';
import { GostopRivalPick } from '@views/gostop/ui/GostopRivalPick';
import { GostopStake } from '@views/gostop/ui/GostopStake';
import { StoryReplay } from '@views/gostop/ui/StoryReplay';

export function GostopSetup() {
  const { setup } = useGostopContext();
  if (setup.stage !== null) return null;

  return (
    <Card className="grid gap-2.5 px-5 py-3 lg:gap-1.5 lg:py-2">
      <GostopRivalPick />
      <GostopLevel />
      <GostopStake />
      <StoryReplay className="-mb-1 justify-self-end" />
    </Card>
  );
}
