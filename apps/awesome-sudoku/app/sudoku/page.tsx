import { gameMetadata } from '@app/config/gameMetadata';
import { AccountGate } from '@features/account-sync';
import { GAME_SLOT } from '@shared/config/accountStorage';
import { SudokuPage } from '@views/sudoku';

export const metadata = gameMetadata('sudoku');

export default function Sudoku() {
  return (
    <AccountGate slot={GAME_SLOT.SUDOKU}>
      <SudokuPage />
    </AccountGate>
  );
}
