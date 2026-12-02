export const SUDOKU_KEY = {
  BOARD: 'sudoku:board',
  SOLUTION: 'sudoku:solution',
  SELECTED_CELL: 'sudoku:selectedCell',
  IS_COMPLETED: 'sudoku:isCompleted',
  IS_SUCCESS: 'sudoku:isSuccess',
  CURRENT_TIME: 'sudoku:currentTime',
  TIMER_ACTIVE: 'sudoku:timerActive',
  DIFFICULTY: 'sudoku:difficulty',
  NUMBER_COUNTS: 'sudoku:numberCounts',
  HINTS_REMAINING: 'sudoku:hintsRemaining',
  MISTAKE_COUNT: 'sudoku:mistakeCount',
  GAME_MODE: 'sudoku:gameMode',
  CAGES: 'sudoku:cages',
  PARKED_GAMES: 'sudoku:parkedGames',
} as const;

export const SUDOKU_ACCOUNT_KEYS: readonly string[] = Object.values(SUDOKU_KEY);

export const SUDOKU_UNTIMED_KEYS: readonly string[] = [
  SUDOKU_KEY.CURRENT_TIME,
  SUDOKU_KEY.TIMER_ACTIVE,
  SUDOKU_KEY.SELECTED_CELL,
];
