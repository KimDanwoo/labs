const range = (length: number): number[] => Array.from({ length }, (_, index) => index);

export const rowCells = (row: number, size: number): number[] => range(size).map((col) => row * size + col);

export const colCells = (col: number, size: number): number[] => range(size).map((row) => row * size + col);

export const allRows = (size: number): number[][] => range(size).map((row) => rowCells(row, size));

export const allCols = (size: number): number[][] => range(size).map((col) => colCells(col, size));
