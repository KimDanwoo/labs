import { MOOD } from '@views/gostop/config/rival';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/kibitz.module.css';
import { KibitzBubble } from '@views/gostop/ui/KibitzBubble';
import { RivalFace } from '@views/gostop/ui/RivalFace';

export function CompanionSeats() {
  const { companions, kibitz } = useGostopContext();

  return (
    <span aria-hidden="true" className={styles.seats}>
      {companions.map((companion) => {
        const isSpeaking = kibitz?.speaker === companion;
        return (
          <span key={companion} data-speaking={isSpeaking} className={styles.seat}>
            <RivalFace rival={companion} mood={isSpeaking ? kibitz.mood : MOOD.IDLE} className={styles.face} />
            {isSpeaking && <KibitzBubble />}
          </span>
        );
      })}
    </span>
  );
}
