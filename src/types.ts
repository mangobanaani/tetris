export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export type Rotation = 0 | 1 | 2 | 3;

export type CellValue = TetrominoType | null;

export interface Position {
  x: number;
  y: number;
}

export interface Tetromino {
  type: TetrominoType;
  x: number;
  y: number;
  rotation: Rotation;
}

export type Board = CellValue[][];

export interface GameState {
  board: Board;
  activePiece: Tetromino | null;
  nextPiece: TetrominoType;
  score: number;
  level: number;
  linesCleared: number;
  gameOver: boolean;
  paused: boolean;
}

export type GameAction =
  | { type: 'MOVE_LEFT' }
  | { type: 'MOVE_RIGHT' }
  | { type: 'MOVE_DOWN' }
  | { type: 'ROTATE' }
  | { type: 'HARD_DROP' }
  | { type: 'TICK' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESTART' };
