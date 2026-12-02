import { gameMetadata } from '@app/config/gameMetadata';
import { AccountGate } from '@features/account-sync';
import { GAME_SLOT } from '@shared/config/accountStorage';
import { GostopPage } from '@views/gostop';

export const metadata = gameMetadata('gostop');

export default function Gostop() {
  return (
    <AccountGate slot={GAME_SLOT.GOSTOP}>
      <GostopPage />
    </AccountGate>
  );
}
