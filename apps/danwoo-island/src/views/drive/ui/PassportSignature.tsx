import { SIGNATURE } from '@views/drive/config/passport';
import { completedOn } from '@views/drive/lib/passport/passportText';
import { usePassport } from '@views/drive/model/hooks/usePassport';

export function PassportSignature() {
  const { stamps } = usePassport();
  const date = completedOn(stamps);

  return (
    <div className="passport-signature">
      {date && <time className="passport-signature-date numeral">{date}</time>}
      <svg className="passport-signature-line" viewBox={SIGNATURE.viewBox} aria-hidden="true">
        <path d={SIGNATURE.path} pathLength={1} />
      </svg>
      <span className="label">섬지기 확인</span>
    </div>
  );
}
