import { describe, it, expect } from 'vitest';
import { getCompleteLines, clearLines } from '../../logic/lineClear';
import { createEmptyBoard } from '../../logic/board';
import { BOARD_WIDTH } from '../../constants';

describe('getCompleteLines', () => {
  it('returns empty array for empty board', () => {
    const board = createEmptyBoard();
    expect(getCompleteLines(board)).toEqual([]);
  });

  it('detects a single complete line', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < BOARD_WIDTH; x++) {
      board[19][x] = 'I';
    }
    expect(getCompleteLines(board)).toEqual([19]);
  });

  it('does not detect an incomplete line', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < BOARD_WIDTH - 1; x++) {
      board[19][x] = 'I';
    }
    expect(getCompleteLines(board)).toEqual([]);
  });

  it('detects multiple complete lines', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < BOARD_WIDTH; x++) {
      board[18][x] = 'T';
      board[19][x] = 'I';
    }
    expect(getCompleteLines(board)).toEqual([18, 19]);
  });

  it('detects non-consecutive complete lines', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < BOARD_WIDTH; x++) {
      board[15][x] = 'T';
      board[19][x] = 'I';
    }
    const lines = getCompleteLines(board);
    expect(lines).toContain(15);
    expect(lines).toContain(19);
    expect(lines).toHaveLength(2);
  });

  it('detects tetris (4 complete lines)', () => {
    const board = createEmptyBoard();
    for (let y = 16; y < 20; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        board[y][x] = 'I';
      }
    }
    expect(getCompleteLines(board)).toEqual([16, 17, 18, 19]);
  });
});

describe('clearLines', () => {
  it('removes a single complete line and adds empty row at top', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < BOARD_WIDTH; x++) {
      board[19][x] = 'I';
    }
    board[18][5] = 'T'; // some content above
    const newBoard = clearLines(board, [19]);

    // Row 18's content should now be at row 19
    expect(newBoard[19][5]).toBe('T');
    // Top row should be empty
    expect(newBoard[0].every(cell => cell === null)).toBe(true);
  });

  it('removes multiple lines correctly', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < BOARD_WIDTH; x++) {
      board[18][x] = 'T';
      board[19][x] = 'I';
    }
    board[17][3] = 'S';
    const newBoard = clearLines(board, [18, 19]);

    // Row 17's content should now be at row 19
    expect(newBoard[19][3]).toBe('S');
    // Top 2 rows should be empty
    expect(newBoard[0].every(cell => cell === null)).toBe(true);
    expect(newBoard[1].every(cell => cell === null)).toBe(true);
  });

  it('does not mutate the original board', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < BOARD_WIDTH; x++) {
      board[19][x] = 'I';
    }
    const newBoard = clearLines(board, [19]);
    expect(newBoard).not.toBe(board);
    // Original board should still have filled row
    expect(board[19][0]).toBe('I');
  });

  it('returns unchanged board when no lines are cleared', () => {
    const board = createEmptyBoard();
    board[19][5] = 'T';
    const newBoard = clearLines(board, []);
    expect(newBoard).toHaveLength(20);
    expect(newBoard[19][5]).toBe('T');
  });

  it('clears a line at the top of the board', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < BOARD_WIDTH; x++) {
      board[0][x] = 'I';
    }
    board[1][3] = 'T';
    const newBoard = clearLines(board, [0]);
    // Row 0 should now be empty, row 1 content shifts down? No — row 0 is removed,
    // remaining rows keep order, new empty row added at top
    expect(newBoard[0].every(cell => cell === null)).toBe(true);
    expect(newBoard[1][3]).toBe('T');
  });

  it('clears all 4 bottom rows (tetris clear)', () => {
    const board = createEmptyBoard();
    for (let y = 16; y < 20; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        board[y][x] = 'I';
      }
    }
    board[15][2] = 'S';
    const newBoard = clearLines(board, [16, 17, 18, 19]);
    // 4 new empty rows at top, content from row 15 should be at row 19
    expect(newBoard[0].every(cell => cell === null)).toBe(true);
    expect(newBoard[1].every(cell => cell === null)).toBe(true);
    expect(newBoard[2].every(cell => cell === null)).toBe(true);
    expect(newBoard[3].every(cell => cell === null)).toBe(true);
    expect(newBoard[19][2]).toBe('S');
  });

  it('handles clearing non-consecutive lines', () => {
    const board = createEmptyBoard();
    for (let x = 0; x < BOARD_WIDTH; x++) {
      board[15][x] = 'T';
      board[19][x] = 'I';
    }
    board[17][4] = 'S'; // between the cleared lines
    const newBoard = clearLines(board, [15, 19]);

    // Row 17 had content, it should shift down by 1 (one line cleared below it: 19)
    // Wait — actually both 15 and 19 are cleared. Content at 17 is between them.
    // After removing rows 15 and 19, row 17 becomes row 19 (shifted down by 2 - but only 1 below)
    // Let me think: remove 15 and 19. Remaining rows keep relative order.
    // Rows above 15: 0-14 (shift down 2), rows 16-18: shift down 1
    // So row 17 → row 18
    expect(newBoard[18][4]).toBe('S');
  });
});
