import { BOARD_SIZE } from '@entities/sudoku/config/board';
import { GAME_LEVEL, GAME_MODE } from '@entities/sudoku/config/game';
import { SUDOKU_ACCOUNT_KEYS, SUDOKU_KEY, SUDOKU_UNTIMED_KEYS } from '@entities/sudoku/config/storage';
import { isBoardPosition } from '@entities/sudoku/model/services/savedGame';
import { GAME_SLOT } from '@shared/config/accountStorage';
import { laterEdit, type SlotCodec, type SlotValues } from '@shared/lib/accountSlot';

type Check = (value: unknown) => boolean;

const MAX_DIGIT = BOARD_SIZE;
const LEVELS: readonly unknown[] = Object.values(GAME_LEVEL);
const MODES: readonly unknown[] = Object.values(GAME_MODE);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCount = (value: unknown): boolean => typeof value === 'number' && Number.isFinite(value) && value >= 0;

const isDigitOrBlank = (value: unknown): boolean =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_DIGIT;

const isCellValue = (value: unknown): boolean => value === null || isDigitOrBlank(value);

const isGrid = (value: unknown, isItem: Check): boolean =>
  Array.isArray(value) &&
  value.length === BOARD_SIZE &&
  value.every((row) => Array.isArray(row) && row.length === BOARD_SIZE && row.every(isItem));

const isCell = (value: unknown): boolean =>
  isRecord(value) &&
  isCellValue(value.value) &&
  typeof value.isInitial === 'boolean' &&
  Array.isArray(value.notes) &&
  value.notes.every(isDigitOrBlank);

const isCage = (value: unknown): boolean =>
  isRecord(value) && isCount(value.sum) && isCount(value.id) && Array.isArray(value.cells);

const isCages = (value: unknown): boolean => Array.isArray(value) && value.every(isCage);

const isSelection = (value: unknown): boolean => value === null || isBoardPosition(value);

const isCounts = (value: unknown): boolean => isRecord(value) && Object.values(value).every(isCount);

const isBoolean = (value: unknown): boolean => typeof value === 'boolean';

const isBoard = (value: unknown): boolean => isGrid(value, isCell);

const isSolution = (value: unknown): boolean => isGrid(value, isDigitOrBlank);

const isLevel = (value: unknown): boolean => LEVELS.includes(value);

const isMode = (value: unknown): boolean => MODES.includes(value);

const PARKED_CHECKS: Record<string, Check> = {
  board: isBoard,
  solution: isSolution,
  selectedCell: isSelection,
  isCompleted: isBoolean,
  isSuccess: isBoolean,
  currentTime: isCount,
  timerActive: isBoolean,
  difficulty: isLevel,
  hintsRemaining: isCount,
  mistakeCount: isCount,
  cages: isCages,
};

const isParkedGame = (value: unknown): boolean =>
  isRecord(value) && Object.entries(PARKED_CHECKS).every(([field, check]) => check(value[field]));

const isParkedGames = (value: unknown): boolean =>
  isRecord(value) && Object.entries(value).every(([mode, game]) => isMode(mode) && isParkedGame(game));

const KEY_CHECKS: Record<string, Check> = {
  [SUDOKU_KEY.BOARD]: isBoard,
  [SUDOKU_KEY.SOLUTION]: isSolution,
  [SUDOKU_KEY.SELECTED_CELL]: isSelection,
  [SUDOKU_KEY.IS_COMPLETED]: isBoolean,
  [SUDOKU_KEY.IS_SUCCESS]: isBoolean,
  [SUDOKU_KEY.CURRENT_TIME]: isCount,
  [SUDOKU_KEY.TIMER_ACTIVE]: isBoolean,
  [SUDOKU_KEY.DIFFICULTY]: isLevel,
  [SUDOKU_KEY.NUMBER_COUNTS]: isCounts,
  [SUDOKU_KEY.HINTS_REMAINING]: isCount,
  [SUDOKU_KEY.MISTAKE_COUNT]: isCount,
  [SUDOKU_KEY.GAME_MODE]: isMode,
  [SUDOKU_KEY.CAGES]: isCages,
  [SUDOKU_KEY.PARKED_GAMES]: isParkedGames,
};

function isValidEntry(key: string, values: SlotValues): boolean {
  const check = KEY_CHECKS[key];
  return Boolean(check?.(values[key]));
}

function sanitize(values: SlotValues): SlotValues | null {
  const presentKeys = SUDOKU_ACCOUNT_KEYS.filter((key) => key in values);
  const hasBrokenKey = presentKeys.some((key) => !isValidEntry(key, values));
  if (hasBrokenKey) return null;
  return presentKeys.length > 0 ? Object.fromEntries(presentKeys.map((key) => [key, values[key]])) : null;
}

export const sudokuAccountCodec: SlotCodec = {
  slot: GAME_SLOT.SUDOKU,
  keys: SUDOKU_ACCOUNT_KEYS,
  untimedKeys: SUDOKU_UNTIMED_KEYS,
  sanitize,
  prefer: laterEdit,
};
