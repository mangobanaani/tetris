import type { GameAction, GameState } from '../types';
import { createEmptyBoard, placePiece } from './board';
import { spawnTetromino, getRandomTetrominoType } from './tetromino';
import { moveLeft, moveRight, moveDown, hardDrop } from './movement';
import { rotateClockwise } from './rotation';
import { getCompleteLines, clearLines } from './lineClear';
import { calculateLineScore, calculateDropScore, getLevel } from './scoring';
import { canPlace } from './collision';

export function initializeGameState(): GameState {
  const firstType = getRandomTetrominoType();
  const nextType = getRandomTetrominoType();

  return {
    board: createEmptyBoard(),
    activePiece: spawnTetromino(firstType),
    nextPiece: nextType,
    score: 0,
    level: 1,
    linesCleared: 0,
    gameOver: false,
    paused: false,
  };
}

function lockPieceAndSpawnNext(state: GameState): GameState {
  if (!state.activePiece) return state;

  // Lock piece onto board
  let board = placePiece(state.activePiece, state.board);

  // Check for line clears
  const completeLines = getCompleteLines(board);
  let { score, linesCleared } = state;

  if (completeLines.length > 0) {
    board = clearLines(board, completeLines);
    linesCleared += completeLines.length;
    score += calculateLineScore(completeLines.length, state.level);
  }

  const level = getLevel(linesCleared);

  // Spawn next piece
  const nextPiece = spawnTetromino(state.nextPiece);
  const newNextType = getRandomTetrominoType();

  // Check game over: can the new piece be placed?
  if (!canPlace(nextPiece, board)) {
    return {
      ...state,
      board,
      activePiece: null,
      score,
      level,
      linesCleared,
      gameOver: true,
    };
  }

  return {
    ...state,
    board,
    activePiece: nextPiece,
    nextPiece: newNextType,
    score,
    level,
    linesCleared,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'RESTART') {
    return initializeGameState();
  }

  if (state.gameOver) return state;

  if (action.type === 'PAUSE') {
    return { ...state, paused: true };
  }

  if (action.type === 'RESUME') {
    return { ...state, paused: false };
  }

  if (state.paused) return state;

  if (!state.activePiece) return state;

  switch (action.type) {
    case 'MOVE_LEFT': {
      const moved = moveLeft(state.activePiece, state.board);
      return { ...state, activePiece: moved };
    }

    case 'MOVE_RIGHT': {
      const moved = moveRight(state.activePiece, state.board);
      return { ...state, activePiece: moved };
    }

    case 'MOVE_DOWN': {
      const moved = moveDown(state.activePiece, state.board);
      if (moved === null) {
        // Piece has landed
        return lockPieceAndSpawnNext(state);
      }
      return {
        ...state,
        activePiece: moved,
        score: state.score + calculateDropScore(1, 'soft'),
      };
    }

    case 'ROTATE': {
      const rotated = rotateClockwise(state.activePiece, state.board);
      return { ...state, activePiece: rotated };
    }

    case 'HARD_DROP': {
      const { piece, distance } = hardDrop(state.activePiece, state.board);
      const dropScore = calculateDropScore(distance, 'hard');
      const stateWithDrop: GameState = {
        ...state,
        activePiece: piece,
        score: state.score + dropScore,
      };
      return lockPieceAndSpawnNext(stateWithDrop);
    }

    case 'TICK': {
      const moved = moveDown(state.activePiece, state.board);
      if (moved === null) {
        return lockPieceAndSpawnNext(state);
      }
      return { ...state, activePiece: moved };
    }

    default:
      return state;
  }
}
