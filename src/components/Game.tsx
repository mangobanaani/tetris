import { useEffect, useCallback } from 'react';
import { useGame } from '../hooks/useGame';
import { useGameLoop } from '../hooks/useGameLoop';
import { getSpeed } from '../logic/scoring';
import { Board } from './Board';
import { ScoreDisplay } from './ScoreDisplay';
import { NextPreview } from './NextPreview';
import { GameOver } from './GameOver';

export function Game() {
  const { gameState, dispatch, ghostPiece } = useGame();
  const speed = getSpeed(gameState.level);

  const handleTick = useCallback(() => {
    dispatch({ type: 'TICK' });
  }, [dispatch]);

  useGameLoop(handleTick, speed, gameState.paused, gameState.gameOver);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          dispatch({ type: 'MOVE_LEFT' });
          break;
        case 'ArrowRight':
          e.preventDefault();
          dispatch({ type: 'MOVE_RIGHT' });
          break;
        case 'ArrowDown':
          e.preventDefault();
          dispatch({ type: 'MOVE_DOWN' });
          break;
        case 'ArrowUp':
          e.preventDefault();
          dispatch({ type: 'ROTATE' });
          break;
        case ' ':
          e.preventDefault();
          dispatch({ type: 'HARD_DROP' });
          break;
        case 'p':
        case 'P':
          e.preventDefault();
          if (gameState.paused) {
            dispatch({ type: 'RESUME' });
          } else {
            dispatch({ type: 'PAUSE' });
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch, gameState.paused]);

  return (
    <div className="game-container">
      <div className="demo-header">
        <h1 className="demo-title">
          <span className="letter-t">T</span>
          <span className="letter-e">E</span>
          <span className="letter-t2">T</span>
          <span className="letter-r">R</span>
          <span className="letter-i">I</span>
          <span className="letter-s">S</span>
        </h1>
        <div className="demo-credit">by mangobanaani &middot; 2026</div>
      </div>
      <div className="game-layout">
        <div className="board-wrapper">
          <Board
            board={gameState.board}
            activePiece={gameState.activePiece}
            ghostPiece={ghostPiece}
          />
          {gameState.paused && !gameState.gameOver && (
            <div className="pause-overlay">
              <span>PAUSED</span>
            </div>
          )}
          {gameState.gameOver && (
            <GameOver
              score={gameState.score}
              onRestart={() => dispatch({ type: 'RESTART' })}
            />
          )}
        </div>
        <div className="side-panel">
          <NextPreview piece={gameState.nextPiece} />
          <ScoreDisplay
            score={gameState.score}
            level={gameState.level}
            linesCleared={gameState.linesCleared}
          />
          <div className="controls-help">
            <div className="score-label">Controls</div>
            <div className="control-item">
              <kbd>&larr;</kbd><kbd>&rarr;</kbd> Move
            </div>
            <div className="control-item">
              <kbd>&uarr;</kbd> Rotate
            </div>
            <div className="control-item">
              <kbd>&darr;</kbd> Soft Drop
            </div>
            <div className="control-item">
              <kbd>Space</kbd> Hard Drop
            </div>
            <div className="control-item">
              <kbd>P</kbd> Pause
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
