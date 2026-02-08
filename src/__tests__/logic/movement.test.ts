import { describe, it, expect } from 'vitest';
import { moveLeft, moveRight, moveDown, hardDrop } from '../../logic/movement';
import { createEmptyBoard } from '../../logic/board';
import type { Tetromino } from '../../types';

describe('moveLeft', () => {
  it('decreases x by 1 on empty board', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 5, y: 5, rotation: 0 };
    const moved = moveLeft(piece, board);
    expect(moved.x).toBe(4);
    expect(moved.y).toBe(5);
  });

  it('returns same piece when blocked by left wall', () => {
    const board = createEmptyBoard();
    // T rotation 0 has min x offset 0 — piece x=0 means left cell at x=0
    // Moving left would put it at x=-1 (offset 0 → board x=-1)
    const piece: Tetromino = { type: 'T', x: 0, y: 5, rotation: 0 };
    const moved = moveLeft(piece, board);
    expect(moved.x).toBe(0); // unchanged
  });

  it('returns same piece when blocked by filled cell on left', () => {
    const board = createEmptyBoard();
    // T rotation 0 at x=3,y=5: cells at (3,6),(4,5),(4,6),(5,6)
    // Fill (2,6) — moving left would put cell at (2,6) overlap
    board[6][2] = 'I';
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    const moved = moveLeft(piece, board);
    expect(moved.x).toBe(3); // unchanged
  });
});

describe('moveRight', () => {
  it('increases x by 1 on empty board', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 5, y: 5, rotation: 0 };
    const moved = moveRight(piece, board);
    expect(moved.x).toBe(6);
    expect(moved.y).toBe(5);
  });

  it('returns same piece when blocked by right wall', () => {
    const board = createEmptyBoard();
    // T rotation 0 has max x offset 2 — piece x=7 means right cell at x=9
    // Moving right would put it at x=8 (offset 2 → board x=10, out of bounds)
    const piece: Tetromino = { type: 'T', x: 7, y: 5, rotation: 0 };
    const moved = moveRight(piece, board);
    expect(moved.x).toBe(7); // unchanged
  });

  it('returns same piece when blocked by filled cell on right', () => {
    const board = createEmptyBoard();
    board[6][6] = 'I'; // block right side
    // T at x=3, y=5 has rightmost cell at (5,6)
    // Moving right would put cell at (6,6) overlap
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    const moved = moveRight(piece, board);
    expect(moved.x).toBe(3); // unchanged — wait, (5,6) moving to (6,6)
    // Actually let me recalculate: T at x=3: offsets (1,0),(0,1),(1,1),(2,1)
    // → (4,5),(3,6),(4,6),(5,6). Moving right → x=4: (5,5),(4,6),(5,6),(6,6).
    // (6,6) is filled, so blocked.
    expect(moved.x).toBe(3);
  });
});

describe('moveDown', () => {
  it('increases y by 1 on empty board', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    const result = moveDown(piece, board);
    expect(result).not.toBeNull();
    expect(result!.y).toBe(6);
    expect(result!.x).toBe(3);
  });

  it('returns null when piece hits bottom', () => {
    const board = createEmptyBoard();
    // T rotation 0 max y offset 1 — piece y=18 means bottom cell at y=19 (valid)
    // piece y=19 means bottom cell at y=20 (invalid)
    // So y=18 is the last valid row
    const piece: Tetromino = { type: 'T', x: 3, y: 18, rotation: 0 };
    const result = moveDown(piece, board);
    expect(result).toBeNull();
  });

  it('returns null when piece lands on filled cells', () => {
    const board = createEmptyBoard();
    board[7][4] = 'I'; // fill cell below T piece center
    // T at x=3,y=5: cells at (4,5),(3,6),(4,6),(5,6)
    // Moving down → y=6: cells at (4,6),(3,7),(4,7),(5,7)
    // (3,7) not filled, but let me put block at right place
    board[7][3] = 'I';
    board[7][4] = 'I';
    board[7][5] = 'I';
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    const result = moveDown(piece, board);
    expect(result).toBeNull();
  });
});

describe('hardDrop', () => {
  it('drops piece to the bottom on empty board', () => {
    const board = createEmptyBoard();
    // T rotation 0 max y offset 1 — lowest valid y is 18 (cell at y=19)
    const piece: Tetromino = { type: 'T', x: 3, y: 0, rotation: 0 };
    const result = hardDrop(piece, board);
    expect(result.piece.y).toBe(18);
    expect(result.piece.x).toBe(3);
    expect(result.distance).toBe(18);
  });

  it('drops piece onto filled cells', () => {
    const board = createEmptyBoard();
    // Fill row 15
    for (let x = 0; x < 10; x++) board[15][x] = 'I';
    // T at y=0: should land at y=13 (offset 1 → y=14, which is above row 15)
    const piece: Tetromino = { type: 'T', x: 3, y: 0, rotation: 0 };
    const result = hardDrop(piece, board);
    expect(result.piece.y).toBe(13);
    expect(result.distance).toBe(13);
  });

  it('returns distance 0 when piece cannot move down', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 18, rotation: 0 };
    const result = hardDrop(piece, board);
    expect(result.piece.y).toBe(18);
    expect(result.distance).toBe(0);
  });

  it('returns correct distance for I piece', () => {
    const board = createEmptyBoard();
    // I rotation 0 at y=-1: cells at y=0 — should land at y=18 (cells at y=19)
    const piece: Tetromino = { type: 'I', x: 3, y: -1, rotation: 0 };
    const result = hardDrop(piece, board);
    expect(result.piece.y).toBe(18);
    expect(result.distance).toBe(19);
  });

  it('hard drops O piece correctly', () => {
    const board = createEmptyBoard();
    // O: cells at offsets (0,0),(1,0),(0,1),(1,1). At y=0, max valid y=18
    const piece: Tetromino = { type: 'O', x: 4, y: 0, rotation: 0 };
    const result = hardDrop(piece, board);
    expect(result.piece.y).toBe(18);
    expect(result.distance).toBe(18);
  });

  it('hard drop preserves piece type and rotation', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'S', x: 3, y: 0, rotation: 1 };
    const result = hardDrop(piece, board);
    expect(result.piece.type).toBe('S');
    expect(result.piece.rotation).toBe(1);
    expect(result.piece.x).toBe(3);
  });
});

describe('moveDown with O piece', () => {
  it('moves O piece down on empty board', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'O', x: 4, y: 5, rotation: 0 };
    const result = moveDown(piece, board);
    expect(result).not.toBeNull();
    expect(result!.y).toBe(6);
  });

  it('returns null when O piece hits bottom', () => {
    const board = createEmptyBoard();
    // O has max y offset 1, so y=18 means cells at y=18,19 (valid), y=19 means cell at y=20 (invalid)
    const piece: Tetromino = { type: 'O', x: 4, y: 18, rotation: 0 };
    const result = moveDown(piece, board);
    expect(result).toBeNull();
  });
});

describe('moveLeft with I piece', () => {
  it('blocks I piece from going past left wall', () => {
    const board = createEmptyBoard();
    // I rotation 0: x offsets 0-3. At x=0, leftmost cell at x=0.
    // Moving left would put it at x=-1 (offset 0 -> board x=-1)
    const piece: Tetromino = { type: 'I', x: 0, y: 5, rotation: 0 };
    const moved = moveLeft(piece, board);
    expect(moved.x).toBe(0);
  });
});

describe('moveRight with I piece', () => {
  it('blocks I piece from going past right wall', () => {
    const board = createEmptyBoard();
    // I rotation 0: x offsets 0-3. At x=6, rightmost cell at x=9.
    // Moving right would put cell at x=10 (out of bounds)
    const piece: Tetromino = { type: 'I', x: 6, y: 5, rotation: 0 };
    const moved = moveRight(piece, board);
    expect(moved.x).toBe(6);
  });
});
