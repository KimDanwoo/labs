import { gameMetadata } from '@app/config/gameMetadata';
import { NonogramPage } from '@views/nonogram';

export const metadata = gameMetadata('nonogram');

export default function Nonogram() {
  return <NonogramPage />;
}
