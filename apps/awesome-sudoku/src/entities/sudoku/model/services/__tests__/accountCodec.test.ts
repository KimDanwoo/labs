import { sudokuAccountCodec } from '@entities/sudoku/model/services/accountCodec';
import { describe, expect, it } from 'vitest';

const emptyCell = { value: null, isInitial: false, isSelected: false, isConflict: false, isHint: false, notes: [] };
const board = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => emptyCell));
const solution = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => 1));

describe('sudokuAccountCodec', () => {
  it('keeps the known keys and ignores unknown ones', () => {
    const values = sudokuAccountCodec.sanitize({
      'sudoku:board': board,
      'sudoku:solution': solution,
      'sudoku:unknown': 1,
    });

    expect(Object.keys(values ?? {}).sort()).toEqual(['sudoku:board', 'sudoku:solution']);
  });

  it('rejects the whole document when one key is broken', () => {
    expect(sudokuAccountCodec.sanitize({ 'sudoku:board': board, 'sudoku:currentTime': -5 })).toBeNull();
  });

  it('rejects a board with the wrong size', () => {
    expect(sudokuAccountCodec.sanitize({ 'sudoku:board': board.slice(1) })).toBeNull();
  });

  it('drops parked games for an unknown mode', () => {
    expect(sudokuAccountCodec.sanitize({ 'sudoku:parkedGames': { chess: {} } })).toBeNull();
  });

  it('prefers the side that was played more recently', () => {
    const older = { values: {}, editedAt: '2026-12-01T00:00:00Z' };
    const newer = { values: {}, editedAt: '2026-12-02T00:00:00Z' };

    expect(sudokuAccountCodec.prefer(newer, older)).toBe('local');
    expect(sudokuAccountCodec.prefer(older, newer)).toBe('server');
  });

  it('does not count the running timer as progress', () => {
    expect(sudokuAccountCodec.untimedKeys).toContain('sudoku:currentTime');
  });
});
