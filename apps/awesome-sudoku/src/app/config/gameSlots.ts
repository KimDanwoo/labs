import { sudokuAccountCodec } from '@entities/sudoku';
import type { SlotCodec } from '@shared/lib/accountSlot';
import { gostopAccountCodec } from '@views/gostop';
import { guessWordAccountCodec } from '@views/guess-word';

export const GAME_SLOT_CODECS: readonly SlotCodec[] = [gostopAccountCodec, guessWordAccountCodec, sudokuAccountCodec];
