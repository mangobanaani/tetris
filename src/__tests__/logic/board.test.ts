import { describe, it, expect } from 'vitest';
import { createEmptyBoard, placePiece } from '../../logic/board';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../../constants';
import type { Tetromino } from '../../types';

describe('createEmptyBoard', () => {
  it('creates a board with correct dimensions', () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(BOARD_HEIGHT);
    board.forEach(row => {
      expect(row).toHaveLength(BOARD_WIDTH);
    });
  });

  it('creates a board with all null cells', () => {
    const board = createEmptyBoard();
    board.forEach(row => {
      row.forEach(cell => {
        expect(cell).toBeNull();
      });
    });
  });

  it('returns a new array each time (no reference sharing)', () => {
    const board1 = createEmptyBoard();
    const board2 = createEmptyBoard();
    expect(board1).not.toBe(board2);
    expect(board1[0]).not.toBe(board2[0]);
  });
});

describe('placePiece', () => {
  it('places a T piece onto the board at its position', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 18, rotation: 0 };
    const newBoard = placePiece(piece, board);

    // T shape rotation 0: (1,0), (0,1), (1,1), (2,1)
    // At x=3, y=18: cells at (4,18), (3,19), (4,19), (5,19)
    expect(newBoard[18][4]).toBe('T');
    expect(newBoard[19][3]).toBe('T');
    expect(newBoard[19][4]).toBe('T');
    expect(newBoard[19][5]).toBe('T');
  });

  it('does not mutate the original board', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 18, rotation: 0 };
    const newBoard = placePiece(piece, board);
    expect(newBoard).not.toBe(board);
    expect(board[18][4]).toBeNull();
  });

  it('places an I piece horizontally', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'I', x: 3, y: 18, rotation: 0 };
    const newBoard = placePiece(piece, board);

    // I shape rotation 0: (0,1), (1,1), (2,1), (3,1)
    // At x=3, y=18: cells at (3,19), (4,19), (5,19), (6,19)
    expect(newBoard[19][3]).toBe('I');
    expect(newBoard[19][4]).toBe('I');
    expect(newBoard[19][5]).toBe('I');
    expect(newBoard[19][6]).toBe('I');
  });

  it('places an O piece', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'O', x: 4, y: 0, rotation: 0 };
    const newBoard = placePiece(piece, board);

    // O shape: (0,0), (1,0), (0,1), (1,1)
    // At x=4, y=0: (4,0), (5,0), (4,1), (5,1)
    expect(newBoard[0][4]).toBe('O');
    expect(newBoard[0][5]).toBe('O');
    expect(newBoard[1][4]).toBe('O');
    expect(newBoard[1][5]).toBe('O');
  });

  it('ignores cells that are out of bounds (above board)', () => {
    const board = createEmptyBoard();
    // I piece at y=-1 rotation 0: cells at y=0 (row index 0)
    const piece: Tetromino = { type: 'I', x: 3, y: -1, rotation: 0 };
    const newBoard = placePiece(piece, board);

    // Only the cells at y=0 should be placed (offset y=1 → board y=0)
    expect(newBoard[0][3]).toBe('I');
    expect(newBoard[0][4]).toBe('I');
    expect(newBoard[0][5]).toBe('I');
    expect(newBoard[0][6]).toBe('I');
  });

  it('places piece with a non-zero rotation', () => {
    const board = createEmptyBoard();
    // T rotation 1: (1,0),(1,1),(2,1),(1,2) at x=4,y=10
    const piece: Tetromino = { type: 'T', x: 4, y: 10, rotation: 1 };
    const newBoard = placePiece(piece, board);

    expect(newBoard[10][5]).toBe('T'); // offset (1,0)
    expect(newBoard[11][5]).toBe('T'); // offset (1,1)
    expect(newBoard[11][6]).toBe('T'); // offset (2,1)
    expect(newBoard[12][5]).toBe('T'); // offset (1,2)
  });

  it('places all 7 piece types', () => {
    const types: Tetromino['type'][] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
    for (const type of types) {
      const board = createEmptyBoard();
      const piece: Tetromino = { type, x: 3, y: 10, rotation: 0 };
      const newBoard = placePiece(piece, board);
      // At least one cell should be filled with the piece type
      let found = false;
      for (let y = 0; y < BOARD_HEIGHT; y++) {
        for (let x = 0; x < BOARD_WIDTH; x++) {
          if (newBoard[y][x] === type) found = true;
        }
      }
      expect(found).toBe(true);
    }
  });
});
