import type { Position, Rotation, Tetromino, TetrominoType } from '../types';
import { TETROMINO_SHAPES, SPAWN_POSITION } from '../constants';

export function getTetrominoCells(type: TetrominoType, rotation: Rotation): Position[] {
  return TETROMINO_SHAPES[type][rotation];
}

export function spawnTetromino(type: TetrominoType): Tetromino {
  const pos = SPAWN_POSITION[type];
  return {
    type,
    x: pos.x,
    y: pos.y,
    rotation: 0,
  };
}

const ALL_TYPES: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

export function getRandomTetrominoType(): TetrominoType {
  return ALL_TYPES[Math.floor(Math.random() * ALL_TYPES.length)];
}
