import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGame } from '../../hooks/useGame';

vi.mock('../../logic/tetromino', async () => {
  const actual = await vi.importActual('../../logic/tetromino');
  return {
    ...actual,
    getRandomTetrominoType: vi.fn(() => 'T'),
  };
});

describe('useGame', () => {
  it('initializes with valid game state', () => {
    const { result } = renderHook(() => useGame());
    expect(result.current.gameState.score).toBe(0);
    expect(result.current.gameState.level).toBe(1);
    expect(result.current.gameState.gameOver).toBe(false);
    expect(result.current.gameState.activePiece).not.toBeNull();
  });

  it('provides dispatch function', () => {
    const { result } = renderHook(() => useGame());
    expect(typeof result.current.dispatch).toBe('function');
  });

  it('moves piece left', () => {
    const { result } = renderHook(() => useGame());
    const originalX = result.current.gameState.activePiece!.x;
    act(() => {
      result.current.dispatch({ type: 'MOVE_LEFT' });
    });
    expect(result.current.gameState.activePiece!.x).toBe(originalX - 1);
  });

  it('moves piece right', () => {
    const { result } = renderHook(() => useGame());
    const originalX = result.current.gameState.activePiece!.x;
    act(() => {
      result.current.dispatch({ type: 'MOVE_RIGHT' });
    });
    expect(result.current.gameState.activePiece!.x).toBe(originalX + 1);
  });

  it('rotates piece', () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      result.current.dispatch({ type: 'ROTATE' });
    });
    expect(result.current.gameState.activePiece!.rotation).toBe(1);
  });

  it('pauses and resumes', () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      result.current.dispatch({ type: 'PAUSE' });
    });
    expect(result.current.gameState.paused).toBe(true);
    act(() => {
      result.current.dispatch({ type: 'RESUME' });
    });
    expect(result.current.gameState.paused).toBe(false);
  });

  it('computes ghost piece position', () => {
    const { result } = renderHook(() => useGame());
    expect(result.current.ghostPiece).not.toBeNull();
    expect(result.current.ghostPiece!.y).toBeGreaterThan(result.current.gameState.activePiece!.y);
  });
});
