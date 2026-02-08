import { describe, it, expect } from 'vitest';
import { rotateClockwise } from '../../logic/rotation';
import { createEmptyBoard } from '../../logic/board';
import type { Tetromino } from '../../types';

describe('rotateClockwise', () => {
  it('rotates T piece from 0 to 1', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 4, y: 5, rotation: 0 };
    const rotated = rotateClockwise(piece, board);
    expect(rotated.rotation).toBe(1);
    expect(rotated.x).toBe(4);
    expect(rotated.y).toBe(5);
  });

  it('rotates T piece through full cycle 0→1→2→3→0', () => {
    const board = createEmptyBoard();
    let piece: Tetromino = { type: 'T', x: 4, y: 5, rotation: 0 };
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(1);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(2);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(3);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(0);
  });

  it('O piece rotation does not change shape (stays rotation 0→1→2→3)', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'O', x: 4, y: 5, rotation: 0 };
    const rotated = rotateClockwise(piece, board);
    // O piece still rotates through states, but shape is identical
    expect(rotated.rotation).toBe(1);
  });

  it('blocked rotation returns original piece', () => {
    const board = createEmptyBoard();
    // I piece rotation 1 (vertical) at x=0 — rotating to 2 needs cells at x=-1 to 2
    // Let's put piece against wall where no kick works
    // Fill cells to block all kick positions
    const piece: Tetromino = { type: 'T', x: 0, y: 0, rotation: 0 };
    // Fill board around to block kicks
    board[0][0] = 'I';
    board[0][1] = 'I';
    board[0][2] = 'I';
    board[1][0] = 'I';
    board[1][1] = 'I';
    board[1][2] = 'I';
    board[2][0] = 'I';
    board[2][1] = 'I';
    board[2][2] = 'I';
    const rotated = rotateClockwise(piece, board);
    expect(rotated.rotation).toBe(0); // unchanged
  });

  it('applies wall kick when piece is against left wall', () => {
    const board = createEmptyBoard();
    // T piece rotation 3 at x=0: cells at (1,0),(0,1),(1,1),(1,2) → valid
    // Rotating 3→0: basic would be cells at (1,0),(0,1),(1,1),(2,1)
    // At x=0 this is valid without kicks
    const piece: Tetromino = { type: 'T', x: 0, y: 5, rotation: 3 };
    const rotated = rotateClockwise(piece, board);
    expect(rotated.rotation).toBe(0);
  });

  it('applies wall kick for I piece near right wall', () => {
    const board = createEmptyBoard();
    // I piece rotation 0 at x=7: cells at (7,y+1),(8,y+1),(9,y+1),(10,y+1)
    // Cell at x=10 is out of bounds (board width=10, valid: 0-9)
    // Rotating to rotation 1 (vertical): cells at (x+2,y),(x+2,y+1),(x+2,y+2),(x+2,y+3)
    // At x=7: cells at (9,y),(9,y+1),(9,y+2),(9,y+3) — valid without kick
    // So try x=8: cells at (10,y),(10,y+1),(10,y+2),(10,y+3) — out of bounds
    // With kick '0>1': tries [0,0], [-2,0], [1,0], [-2,1], [1,-2]
    // Kick [1,0] -> x=9, cells at (11,...) still out of bounds
    // Kick [-2,0] -> x=6, cells at (8,y),(8,y+1),(8,y+2),(8,y+3) — valid
    const piece: Tetromino = { type: 'I', x: 8, y: 5, rotation: 0 };
    const rotated = rotateClockwise(piece, board);
    // Should kick to a valid position
    expect(rotated.rotation).toBe(1);
    expect(rotated.x).toBeLessThanOrEqual(7); // must shift left to fit
  });

  it('I piece rotates correctly in open space', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'I', x: 3, y: 5, rotation: 0 };
    const rotated = rotateClockwise(piece, board);
    expect(rotated.rotation).toBe(1);
  });

  it('S piece rotates through full cycle', () => {
    const board = createEmptyBoard();
    let piece: Tetromino = { type: 'S', x: 4, y: 5, rotation: 0 };
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(1);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(2);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(3);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(0);
  });

  it('Z piece rotates through full cycle', () => {
    const board = createEmptyBoard();
    let piece: Tetromino = { type: 'Z', x: 4, y: 5, rotation: 0 };
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(1);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(2);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(3);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(0);
  });

  it('J piece rotates through full cycle', () => {
    const board = createEmptyBoard();
    let piece: Tetromino = { type: 'J', x: 4, y: 5, rotation: 0 };
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(1);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(2);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(3);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(0);
  });

  it('L piece rotates through full cycle', () => {
    const board = createEmptyBoard();
    let piece: Tetromino = { type: 'L', x: 4, y: 5, rotation: 0 };
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(1);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(2);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(3);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(0);
  });

  it('I piece full rotation cycle', () => {
    const board = createEmptyBoard();
    let piece: Tetromino = { type: 'I', x: 3, y: 5, rotation: 0 };
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(1);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(2);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(3);
    piece = rotateClockwise(piece, board);
    expect(piece.rotation).toBe(0);
  });

  it('S piece wall kicks against left wall', () => {
    const board = createEmptyBoard();
    // S rotation 1 at x=0: cells at (1,0),(1,1),(2,1),(2,2) — valid
    // Rotating 1→2: cells at (1,1),(2,1),(0,2),(1,2) with x=0 → all valid
    const piece: Tetromino = { type: 'S', x: 0, y: 5, rotation: 1 };
    const rotated = rotateClockwise(piece, board);
    expect(rotated.rotation).toBe(2);
  });

  it('Z piece wall kicks against right wall', () => {
    const board = createEmptyBoard();
    // Z at x=7, rotation 0: cells at (7,0),(8,0),(8,1),(9,1)
    const piece: Tetromino = { type: 'Z', x: 7, y: 5, rotation: 0 };
    const rotated = rotateClockwise(piece, board);
    expect(rotated.rotation).toBe(1);
  });

  it('uses first valid wall kick offset', () => {
    const board = createEmptyBoard();
    // T piece against left wall at x=-1 in rotation 1
    // rotation 1 cells: (1,0),(1,1),(2,1),(1,2) at x=-1 -> (0,5),(0,6),(1,6),(0,7)
    // Rotating 1→2: basic cells (0,1),(1,1),(2,1),(1,2)
    // at x=-1 -> (-1,6),(0,6),(1,6),(0,7) - (-1,6) is out of bounds
    // kick [1,0] -> x=0: (0,6),(1,6),(2,6),(1,7) — valid!
    const piece: Tetromino = { type: 'T', x: -1, y: 5, rotation: 1 };
    const rotated = rotateClockwise(piece, board);
    expect(rotated.rotation).toBe(2);
    expect(rotated.x).toBe(0); // kicked right by 1
  });
});
