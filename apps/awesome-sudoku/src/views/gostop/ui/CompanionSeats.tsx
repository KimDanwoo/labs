import { MOOD } from '@views/gostop/config/rival';
import { seatsStyleOf, seatStyleOf } from '@views/gostop/lib/kibitz';
import { useGostopContext } from '@views/gostop/model/hooks/useGostopContext';
import styles from '@views/gostop/styles/kibitz.module.css';
import { RivalFace } from '@views/gostop/ui/RivalFace';

export function CompanionSeats() {
  const { companions, kibitz } = useGostopContext();

  return (
    <span aria-hidden="true" style={seatsStyleOf(companions.length)} className={styles.seats}>
      {companions.map((companion, seat) => {
        const isSpeaking = kibitz?.speaker === companion;
        return (
          <span
            key={companion}
            data-speaking={isSpeaking}
            style={seatStyleOf(seat, companions.length)}
            className={styles.seat}
          >
            <RivalFace rival={companion} mood={isSpeaking ? kibitz.mood : MOOD.IDLE} className="size-full" />
          </span>
        );
      })}
    </span>
  );
}
