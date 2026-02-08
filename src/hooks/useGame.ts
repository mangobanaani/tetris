import { useReducer, useMemo } from 'react';
import type { Tetromino } from '../types';
import { initializeGameState, gameReducer } from '../logic/gameState';
import { getGhostPosition } from '../logic/movement';

export function useGame() {
  const [gameState, dispatch] = useReducer(gameReducer, undefined, initializeGameState);

  const ghostPiece: Tetromino | null = useMemo(() => {
    if (!gameState.activePiece) return null;
    return getGhostPosition(gameState.activePiece, gameState.board);
  }, [gameState.activePiece, gameState.board]);

  return { gameState, dispatch, ghostPiece };
}
