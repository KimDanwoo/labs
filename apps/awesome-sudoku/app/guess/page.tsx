import { gameMetadata } from '@app/config/gameMetadata';
import { AccountGate } from '@features/account-sync';
import { GAME_SLOT } from '@shared/config/accountStorage';
import { GuessWordPage } from '@views/guess-word';

export const metadata = gameMetadata('guess');

export default function Guess() {
  return (
    <AccountGate slot={GAME_SLOT.GUESS_WORD}>
      <GuessWordPage />
    </AccountGate>
  );
}
