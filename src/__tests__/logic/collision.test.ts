import { describe, it, expect } from 'vitest';
import { canPlace } from '../../logic/collision';
import { createEmptyBoard } from '../../logic/board';
import type { Tetromino } from '../../types';

describe('canPlace', () => {
  it('returns true for a piece in a valid position on empty board', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    expect(canPlace(piece, board)).toBe(true);
  });

  it('returns false when piece goes past left wall', () => {
    const board = createEmptyBoard();
    // T rotation 0 has cells at x offsets 0,1,2 — piece x=-1 means cell at x=-1
    const piece: Tetromino = { type: 'T', x: -1, y: 5, rotation: 0 };
    expect(canPlace(piece, board)).toBe(false);
  });

  it('returns false when piece goes past right wall', () => {
    const board = createEmptyBoard();
    // T rotation 0 has max x offset 2 — piece x=8 means cell at x=10 (out of bounds)
    const piece: Tetromino = { type: 'T', x: 8, y: 5, rotation: 0 };
    expect(canPlace(piece, board)).toBe(false);
  });

  it('returns false when piece goes past bottom wall', () => {
    const board = createEmptyBoard();
    // T rotation 0 has max y offset 1 — piece y=19 means cell at y=20 (out of bounds)
    const piece: Tetromino = { type: 'T', x: 3, y: 19, rotation: 0 };
    expect(canPlace(piece, board)).toBe(false);
  });

  it('returns false when piece overlaps a filled cell', () => {
    const board = createEmptyBoard();
    board[6][4] = 'I'; // fill a cell
    // T rotation 0 at x=3, y=5: cell at (4,6) overlaps
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    expect(canPlace(piece, board)).toBe(false);
  });

  it('returns true when piece is near but not overlapping filled cells', () => {
    const board = createEmptyBoard();
    board[7][4] = 'I'; // fill cell below piece
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    expect(canPlace(piece, board)).toBe(true);
  });

  it('allows piece cells above the board (negative y)', () => {
    const board = createEmptyBoard();
    // I piece at spawn position y=-1: some cells at y=-1+0=-1 (above board)
    // But visible cells at y=0 are valid
    const piece: Tetromino = { type: 'I', x: 3, y: -1, rotation: 0 };
    expect(canPlace(piece, board)).toBe(true);
  });

  it('returns false for I piece going past right wall', () => {
    const board = createEmptyBoard();
    // I rotation 0 has x offsets 0-3 — piece x=7 means cell at x=10
    const piece: Tetromino = { type: 'I', x: 7, y: 5, rotation: 0 };
    expect(canPlace(piece, board)).toBe(false);
  });

  it('allows I piece at the right edge', () => {
    const board = createEmptyBoard();
    // I rotation 0 x offsets 0-3: piece x=6 means cells at 6,7,8,9 (all valid)
    const piece: Tetromino = { type: 'I', x: 6, y: 5, rotation: 0 };
    expect(canPlace(piece, board)).toBe(true);
  });

  it('allows piece entirely above the board', () => {
    const board = createEmptyBoard();
    // T at y=-2: cells at offsets (1,0),(0,1),(1,1),(2,1) -> (4,-2),(3,-1),(4,-1),(5,-1)
    // All cells have negative y, so all should be skipped → returns true
    const piece: Tetromino = { type: 'T', x: 3, y: -2, rotation: 0 };
    expect(canPlace(piece, board)).toBe(true);
  });

  it('returns false when multiple cells overlap filled cells', () => {
    const board = createEmptyBoard();
    board[6][3] = 'I';
    board[6][4] = 'I';
    board[6][5] = 'I';
    // T at x=3, y=5, rotation 0: cells at (4,5),(3,6),(4,6),(5,6)
    // Cells (3,6),(4,6),(5,6) all overlap
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    expect(canPlace(piece, board)).toBe(false);
  });

  it('handles O piece at all four corners', () => {
    const board = createEmptyBoard();
    // O: (0,0),(1,0),(0,1),(1,1)
    // Top-left corner
    expect(canPlace({ type: 'O', x: 0, y: 0, rotation: 0 }, board)).toBe(true);
    // Top-right corner: x=8 -> cells at 8,9 -> valid
    expect(canPlace({ type: 'O', x: 8, y: 0, rotation: 0 }, board)).toBe(true);
    // Bottom-left corner: y=18 -> cells at y=18,19 -> valid
    expect(canPlace({ type: 'O', x: 0, y: 18, rotation: 0 }, board)).toBe(true);
    // Bottom-right corner
    expect(canPlace({ type: 'O', x: 8, y: 18, rotation: 0 }, board)).toBe(true);
    // Out of bounds right: x=9 -> cells at x=9,10 -> invalid
    expect(canPlace({ type: 'O', x: 9, y: 0, rotation: 0 }, board)).toBe(false);
    // Out of bounds bottom: y=19 -> cells at y=19,20 -> invalid
    expect(canPlace({ type: 'O', x: 0, y: 19, rotation: 0 }, board)).toBe(false);
  });

  it('returns false for I piece vertical going past bottom', () => {
    const board = createEmptyBoard();
    // I rotation 1 (vertical): cells at (2,0),(2,1),(2,2),(2,3)
    // At y=17: cells at y=17,18,19,20 -> y=20 is out of bounds
    const piece: Tetromino = { type: 'I', x: 3, y: 17, rotation: 1 };
    expect(canPlace(piece, board)).toBe(false);
  });

  it('allows I piece vertical at bottom edge', () => {
    const board = createEmptyBoard();
    // I rotation 1: cells at (2,0),(2,1),(2,2),(2,3)
    // At y=16: cells at y=16,17,18,19 -> all valid
    const piece: Tetromino = { type: 'I', x: 3, y: 16, rotation: 1 };
    expect(canPlace(piece, board)).toBe(true);
  });
});
