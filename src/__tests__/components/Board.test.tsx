import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Board } from '../../components/Board';
import { createEmptyBoard } from '../../logic/board';
import type { Tetromino } from '../../types';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../../constants';

describe('Board', () => {
  it('renders correct number of cells', () => {
    const board = createEmptyBoard();
    render(<Board board={board} activePiece={null} ghostPiece={null} />);
    const cells = screen.getAllByTestId(/^cell-/);
    expect(cells).toHaveLength(BOARD_WIDTH * BOARD_HEIGHT);
  });

  it('renders active piece cells', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    render(<Board board={board} activePiece={piece} ghostPiece={null} />);
    // T rotation 0: offsets (1,0),(0,1),(1,1),(2,1) → (4,5),(3,6),(4,6),(5,6)
    const activeCell = screen.getByTestId('cell-5-4');
    expect(activeCell).toHaveClass('piece-T');
  });

  it('renders ghost piece cells', () => {
    const board = createEmptyBoard();
    const piece: Tetromino = { type: 'T', x: 3, y: 5, rotation: 0 };
    const ghost: Tetromino = { type: 'T', x: 3, y: 18, rotation: 0 };
    render(<Board board={board} activePiece={piece} ghostPiece={ghost} />);
    const ghostCell = screen.getByTestId('cell-18-4');
    expect(ghostCell).toHaveClass('ghost');
  });

  it('renders filled cells from board', () => {
    const board = createEmptyBoard();
    board[19][5] = 'I';
    render(<Board board={board} activePiece={null} ghostPiece={null} />);
    const filledCell = screen.getByTestId('cell-19-5');
    expect(filledCell).toHaveClass('piece-I');
  });
});
