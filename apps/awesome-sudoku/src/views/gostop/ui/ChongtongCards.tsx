import { cn } from '@shared/lib/cn';
import { CHONGTONG_CARD_SIZE, type ChongtongCardSize } from '@views/gostop/config/cardStyle';
import { CHONGTONG_COPY } from '@views/gostop/config/copy';
import styles from '@views/gostop/styles/choice.module.css';
import { HwatuCard } from '@views/gostop/ui/HwatuCard';

interface ChongtongCardsProps {
  cards: readonly number[];
  size: ChongtongCardSize;
}

export function ChongtongCards({ cards, size }: ChongtongCardsProps) {
  return (
    <ul aria-label={CHONGTONG_COPY.cards} className="flex flex-wrap justify-center gap-1.5">
      {cards.map((id) => (
        <li key={id} className={cn(CHONGTONG_CARD_SIZE[size], styles.askCard)}>
          <HwatuCard id={id} isMini={size === 'chip'} />
        </li>
      ))}
    </ul>
  );
}
