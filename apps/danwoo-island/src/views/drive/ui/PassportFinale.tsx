import { PASSPORT_FINALE_ID } from '@views/drive/config/passport';
import { stampCount } from '@views/drive/lib/passport/passportText';
import { usePassport } from '@views/drive/model/hooks/usePassport';
import { PassportFinaleStamps } from '@views/drive/ui/PassportFinaleStamps';
import { PassportPaint } from '@views/drive/ui/PassportPaint';
import { PassportSignature } from '@views/drive/ui/PassportSignature';

export function PassportFinale() {
  const { progress } = usePassport();
  if (!progress) return null;

  return (
    <article className="passport-finale" aria-labelledby={PASSPORT_FINALE_ID}>
      <header className="passport-finale-head">
        <p className="label">섬 여권 · 도장 {stampCount(progress)}</p>
        <h3 id={PASSPORT_FINALE_ID} className="panel-title">
          섬을 한 바퀴 다 돌았어요
        </h3>
      </header>
      <PassportFinaleStamps />
      <footer className="passport-finale-foot">
        <PassportSignature />
        <PassportPaint />
      </footer>
    </article>
  );
}
