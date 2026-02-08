import type { Board, Rotation, Tetromino } from '../types';
import { WALL_KICK_DATA, I_WALL_KICK_DATA } from '../constants';
import { canPlace } from './collision';

function nextRotation(current: Rotation): Rotation {
  return ((current + 1) % 4) as Rotation;
}

export function rotateClockwise(tetromino: Tetromino, board: Board): Tetromino {
  const newRotation = nextRotation(tetromino.rotation);
  const kickKey = `${tetromino.rotation}>${newRotation}`;
  const kickTable = tetromino.type === 'I' ? I_WALL_KICK_DATA : WALL_KICK_DATA;
  const kicks = kickTable[kickKey];

  if (!kicks) return tetromino;

  for (const kick of kicks) {
    const kicked: Tetromino = {
      ...tetromino,
      rotation: newRotation,
      x: tetromino.x + kick.x,
      y: tetromino.y - kick.y, // SRS y is inverted (positive = up)
    };

    if (canPlace(kicked, board)) {
      return kicked;
    }
  }

  return tetromino; // No valid kick found
}
