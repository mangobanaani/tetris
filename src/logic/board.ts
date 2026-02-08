import type { Board, Tetromino } from '../types';
import { BOARD_WIDTH, BOARD_HEIGHT, TETROMINO_SHAPES } from '../constants';

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array.from({ length: BOARD_WIDTH }, () => null)
  );
}

export function placePiece(tetromino: Tetromino, board: Board): Board {
  const newBoard = board.map(row => [...row]);
  const cells = TETROMINO_SHAPES[tetromino.type][tetromino.rotation];

  for (const cell of cells) {
    const boardX = tetromino.x + cell.x;
    const boardY = tetromino.y + cell.y;

    if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
      newBoard[boardY][boardX] = tetromino.type;
    }
  }

  return newBoard;
}
