import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GameOver } from '../../components/GameOver';

describe('GameOver', () => {
  it('renders game over text', () => {
    render(<GameOver score={0} onRestart={() => {}} />);
    expect(screen.getByText('Game Over')).toBeInTheDocument();
  });

  it('displays the score', () => {
    render(<GameOver score={1500} onRestart={() => {}} />);
    expect(screen.getByText('Score: 1500')).toBeInTheDocument();
  });

  it('displays zero score', () => {
    render(<GameOver score={0} onRestart={() => {}} />);
    expect(screen.getByText('Score: 0')).toBeInTheDocument();
  });

  it('renders Play Again button', () => {
    render(<GameOver score={100} onRestart={() => {}} />);
    expect(screen.getByText('Play Again')).toBeInTheDocument();
  });

  it('calls onRestart when Play Again is clicked', () => {
    const onRestart = vi.fn();
    render(<GameOver score={100} onRestart={onRestart} />);
    fireEvent.click(screen.getByText('Play Again'));
    expect(onRestart).toHaveBeenCalledTimes(1);
  });

  it('displays large scores', () => {
    render(<GameOver score={999999} onRestart={() => {}} />);
    expect(screen.getByText('Score: 999999')).toBeInTheDocument();
  });
});
