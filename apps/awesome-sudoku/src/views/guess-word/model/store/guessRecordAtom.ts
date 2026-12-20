import { createAccountStorage } from '@shared/lib/accountStorage';
import { GUESS_STORAGE_KEY } from '@views/guess-word/config/game';
import { atomWithStorage } from 'jotai/utils';

export const guessRecordAtom = atomWithStorage<unknown>(GUESS_STORAGE_KEY, null, createAccountStorage<unknown>());
