import type { Board, Tetromino } from '../types';
import { canPlace } from './collision';

export function moveLeft(tetromino: Tetromino, board: Board): Tetromino {
  const moved = { ...tetromino, x: tetromino.x - 1 };
  return canPlace(moved, board) ? moved : tetromino;
}

export function moveRight(tetromino: Tetromino, board: Board): Tetromino {
  const moved = { ...tetromino, x: tetromino.x + 1 };
  return canPlace(moved, board) ? moved : tetromino;
}

/**
 * Moves piece down by 1. Returns the moved piece, or null if the piece
 * cannot move down (it has landed).
 */
export function moveDown(tetromino: Tetromino, board: Board): Tetromino | null {
  const moved = { ...tetromino, y: tetromino.y + 1 };
  return canPlace(moved, board) ? moved : null;
}

/**
 * Hard drops piece to the lowest valid position.
 * Returns the final piece position and the distance dropped.
 */
export function hardDrop(tetromino: Tetromino, board: Board): { piece: Tetromino; distance: number } {
  let current = tetromino;
  let distance = 0;

  while (true) {
    const next = { ...current, y: current.y + 1 };
    if (!canPlace(next, board)) break;
    current = next;
    distance++;
  }

  return { piece: current, distance };
}

export function getGhostPosition(tetromino: Tetromino, board: Board): Tetromino {
  const { piece } = hardDrop(tetromino, board);
  return piece;
}
