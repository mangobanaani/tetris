import type { Board } from '../types';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../constants';

export function getCompleteLines(board: Board): number[] {
  const lines: number[] = [];
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    if (board[y].every(cell => cell !== null)) {
      lines.push(y);
    }
  }
  return lines;
}

export function clearLines(board: Board, lineIndices: number[]): Board {
  const lineSet = new Set(lineIndices);
  // Filter out the cleared lines, keeping the rest in order
  const remaining = board.filter((_, index) => !lineSet.has(index));
  // Add empty rows at the top
  const emptyRows = Array.from({ length: lineIndices.length }, () =>
    Array.from({ length: BOARD_WIDTH }, () => null)
  );
  return [...emptyRows, ...remaining.map(row => [...row])];
}
