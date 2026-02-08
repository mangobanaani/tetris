import { describe, it, expect } from 'vitest';
import { calculateLineScore, calculateDropScore, getLevel, getSpeed } from '../../logic/scoring';
import { getGhostPosition } from '../../logic/movement';
import { createEmptyBoard } from '../../logic/board';
import type { Tetromino } from '../../types';

describe('calculateLineScore', () => {
  it('scores single line as 100 * level', () => {
    expect(calculateLineScore(1, 1)).toBe(100);
    expect(calculateLineScore(1, 2)).toBe(200);
    expect(calculateLineScore(1, 5)).toBe(500);
  });

  it('scores double line as 300 * level', () => {
    expect(calculateLineScore(2, 1)).toBe(300);
    expect(calculateLineScore(2, 3)).toBe(900);
  });

  it('scores triple line as 500 * level', () => {
    expect(calculateLineScore(3, 1)).toBe(500);
    expect(calculateLineScore(3, 2)).toBe(1000);
  });

  it('scores tetris (4 lines) as 800 * level', () => {
    expect(calculateLineScore(4, 1)).toBe(800);
    expect(calculateLineScore(4, 10)).toBe(8000);
  });

  it('returns 0 for 0 lines', () => {
    expect(calculateLineScore(0, 1)).toBe(0);
  });

  it('returns 0 for lineCount > 4', () => {
    expect(calculateLineScore(5, 1)).toBe(0);
    expect(calculateLineScore(10, 5)).toBe(0);
  });
});

describe('calculateDropScore', () => {
  it('scores soft drop as 1 point per cell', () => {
    expect(calculateDropScore(5, 'soft')).toBe(5);
    expect(calculateDropScore(1, 'soft')).toBe(1);
  });

  it('scores hard drop as 2 points per cell', () => {
    expect(calculateDropScore(5, 'hard')).toBe(10);
    expect(calculateDropScore(18, 'hard')).toBe(36);
  });

  it('returns 0 for distance 0', () => {
    expect(calculateDropScore(0, 'soft')).toBe(0);
    expect(calculateDropScore(0, 'hard')).toBe(0);
  });
});

describe('getLevel', () => {
  it('starts at level 1 with 0 lines', () => {
    expect(getLevel(0)).toBe(1);
  });

  it('stays at level 1 with 9 lines', () => {
    expect(getLevel(9)).toBe(1);
  });

  it('reaches level 2 at 10 lines', () => {
    expect(getLevel(10)).toBe(2);
  });

  it('reaches level 3 at 20 lines', () => {
    expect(getLevel(20)).toBe(3);
  });

  it('handles high line counts', () => {
    expect(getLevel(100)).toBe(11);
  });
});

describe('getSpeed', () => {
  it('returns 800ms at level 1', () => {
    expect(getSpeed(1)).toBe(800);
  });

  it('decreases speed with higher levels', () => {
    expect(getSpeed(2)).toBe(750);
    expect(getSpeed(3)).toBe(700);
  });

  it('caps at minimum speed (100ms)', () => {
    expect(getSpeed(20)).toBe(100);
    expect(getSpeed(100)).toBe(100);
  });
});

describe('getGhostPosition', () => {
  it('returns piece at bottom of empty board', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 0, rotation: 0 };
    const ghost = getGhostPosition(piece, board);
    // T max y offset 1 → lowest y = 18
    expect(ghost.y).toBe(18);
    expect(ghost.x).toBe(3);
    expect(ghost.rotation).toBe(0);
    expect(ghost.type).toBe('T');
  });

  it('returns piece above filled cells', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < 10; x++) board[15][x] = 'I';
    const piece: Tetromino = { type: 'T', x: 3, y: 0, rotation: 0 };
    const ghost = getGhostPosition(piece, board);
    // T max y offset 1 → cell at y=14, so piece y=13
    expect(ghost.y).toBe(13);
  });

  it('returns same position when piece cannot move down', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 18, rotation: 0 };
    const ghost = getGhostPosition(piece, board);
    expect(ghost.y).toBe(18);
  });

  it('returns correct ghost for I piece', () => {
    const board = createEmptyBoard();
    // I rotation 0: horizontal at y offset 1. At y=-1, cells at y=0. Max y=18 (cells at y=19).
    const piece: Tetromino = { type: 'I', x: 3, y: -1, rotation: 0 };
    const ghost = getGhostPosition(piece, board);
    expect(ghost.y).toBe(18);
    expect(ghost.type).toBe('I');
    expect(ghost.rotation).toBe(0);
  });

  it('returns correct ghost for O piece', () => {
    const board = createEmptyBoard();
    // O: cells at offsets (0,0),(1,0),(0,1),(1,1). Max y = 18 (cells at y=18,19)
    const piece: Tetromino = { type: 'O', x: 4, y: 0, rotation: 0 };
    const ghost = getGhostPosition(piece, board);
    expect(ghost.y).toBe(18);
    expect(ghost.type).toBe('O');
  });

  it('preserves rotation for ghost piece', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 0, rotation: 2 };
    const ghost = getGhostPosition(piece, board);
    expect(ghost.rotation).toBe(2);
  });
});
