import { gameMetadata } from '@app/config/gameMetadata';
import { AccountGate } from '@features/account-sync';
import { GAME_SLOT } from '@shared/config/accountStorage';
import { KillerSudokuPage } from '@views/killer-sudoku';

export const metadata = gameMetadata('killer');

export default function KillerPage() {
  return (
    <AccountGate slot={GAME_SLOT.SUDOKU}>
      <KillerSudokuPage />
    </AccountGate>
  );
}
