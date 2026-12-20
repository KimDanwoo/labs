import { PASSPORT_PAINT } from '@views/drive/config/menu';
import { SEAL_MARK } from '@views/drive/config/stampMarks';
import { stampCount } from '@views/drive/lib/passport/passportText';
import { usePassport } from '@views/drive/model/hooks/usePassport';
import { PassportFinale } from '@views/drive/ui/PassportFinale';
import { StampMark } from '@views/drive/ui/StampMark';

export function PassportSeal() {
  const { progress } = usePassport();
  if (!progress) return null;
  if (progress.isComplete) return <PassportFinale />;

  return (
    <div className="passport-seal">
      <StampMark name={SEAL_MARK} isStamped={false} isCore />
      <strong className="subhead">완주까지 {stampCount(progress)}</strong>
      <p className="passport-seal-text">
        도장을 전부 모으면 이 장이 채워지고 차량 도색 ‘{PASSPORT_PAINT.label}’가 열려요.
      </p>
    </div>
  );
}
