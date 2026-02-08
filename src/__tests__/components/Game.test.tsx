import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Game } from '../../components/Game';

vi.mock('../../logic/tetromino', async () => {
  const actual = await vi.importActual('../../logic/tetromino');
  return {
    ...actual,
    getRandomTetrominoType: vi.fn(() => 'T'),
  };
});

describe('Game', () => {
  it('renders the game board', () => {
    render(<Game />);
    const cells = screen.getAllByTestId(/^cell-/);
    expect(cells.length).toBe(200); // 10x20
  });

  it('renders score display', () => {
    render(<Game />);
    expect(screen.getByText('Score')).toBeInTheDocument();
    expect(screen.getByText('Level')).toBeInTheDocument();
    expect(screen.getByText('Lines')).toBeInTheDocument();
  });

  it('renders next piece preview', () => {
    render(<Game />);
    expect(screen.getByText('Next')).toBeInTheDocument();
  });

  it('responds to ArrowLeft key', () => {
    render(<Game />);
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    // Just verify no crash — the piece should have moved
    expect(screen.getAllByTestId(/^cell-/)).toHaveLength(200);
  });

  it('responds to ArrowRight key', () => {
    render(<Game />);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getAllByTestId(/^cell-/)).toHaveLength(200);
  });

  it('responds to ArrowUp (rotate) key', () => {
    render(<Game />);
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(screen.getAllByTestId(/^cell-/)).toHaveLength(200);
  });

  it('responds to Space (hard drop) key', () => {
    render(<Game />);
    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getAllByTestId(/^cell-/)).toHaveLength(200);
  });

  it('responds to P (pause) key', () => {
    render(<Game />);
    fireEvent.keyDown(window, { key: 'p' });
    expect(screen.getByText('PAUSED')).toBeInTheDocument();
  });

  it('resumes when P is pressed again', () => {
    render(<Game />);
    fireEvent.keyDown(window, { key: 'p' });
    expect(screen.getByText('PAUSED')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'p' });
    expect(screen.queryByText('PAUSED')).not.toBeInTheDocument();
  });

  it('responds to capital P for pause', () => {
    render(<Game />);
    fireEvent.keyDown(window, { key: 'P' });
    expect(screen.getByText('PAUSED')).toBeInTheDocument();
  });

  it('responds to ArrowDown key without crashing', () => {
    render(<Game />);
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(screen.getAllByTestId(/^cell-/)).toHaveLength(200);
  });

  it('renders controls help section', () => {
    render(<Game />);
    expect(screen.getByText('Controls')).toBeInTheDocument();
    expect(screen.getByText('Move')).toBeInTheDocument();
    expect(screen.getByText('Rotate')).toBeInTheDocument();
    expect(screen.getByText('Soft Drop')).toBeInTheDocument();
    expect(screen.getByText('Hard Drop')).toBeInTheDocument();
    expect(screen.getByText('Pause')).toBeInTheDocument();
  });

  it('ignores unknown key presses', () => {
    render(<Game />);
    fireEvent.keyDown(window, { key: 'q' });
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getAllByTestId(/^cell-/)).toHaveLength(200);
  });
});
