import { cn } from '@shared/lib/cn';
import { Button } from '@shared/ui/button';
import { CHONGTONG_COPY } from '@views/gostop/config/copy';
import { SHEET_ACTIONS } from '@views/gostop/config/table';
import { chongtongPayLine } from '@views/gostop/lib/chongtongView';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';

export function ChongtongChoices() {
  const { chongtongOffer, wallet, claimChongtong, requestHandFocus } = useGostopContext();
  if (!chongtongOffer) return null;

  const handleClaim = () => claimChongtong(true);

  const handlePlay = () => {
    requestHandFocus();
    claimChongtong(false);
  };

  return (
    <div className={cn('grid gap-2', SHEET_ACTIONS)}>
      <Button size="xl" isFull onClick={handleClaim} className="h-auto min-h-14 flex-col gap-0.5 py-2.5">
        <span className="font-extrabold">{CHONGTONG_COPY.claim}</span>
        <span className="text-[13px] font-semibold whitespace-normal opacity-85 tabular-nums break-keep">
          {chongtongPayLine(chongtongOffer, wallet)}
        </span>
      </Button>
      <Button variant="weak" size="xl" isFull onClick={handlePlay} className="h-auto min-h-14 flex-col gap-0.5 py-2.5">
        <span className="font-extrabold">{CHONGTONG_COPY.play}</span>
        <span className="text-[13px] font-semibold opacity-75">{CHONGTONG_COPY.playNote}</span>
      </Button>
    </div>
  );
}
