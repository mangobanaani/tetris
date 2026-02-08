import type { Board, Tetromino } from '../types';
import { BOARD_WIDTH, BOARD_HEIGHT, TETROMINO_SHAPES } from '../constants';

export function canPlace(tetromino: Tetromino, board: Board): boolean {
  const cells = TETROMINO_SHAPES[tetromino.type][tetromino.rotation];

  for (const cell of cells) {
    const boardX = tetromino.x + cell.x;
    const boardY = tetromino.y + cell.y;

    // Allow cells above the board (negative y)
    if (boardY < 0) continue;

    // Check bounds
    if (boardX < 0 || boardX >= BOARD_WIDTH || boardY >= BOARD_HEIGHT) {
      return false;
    }

    // Check overlap with existing cells
    if (board[boardY][boardX] !== null) {
      return false;
    }
  }

  return true;
}
