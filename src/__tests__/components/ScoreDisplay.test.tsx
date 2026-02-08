import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ScoreDisplay } from '../../components/ScoreDisplay';

describe('ScoreDisplay', () => {
  it('renders score', () => {
    render(<ScoreDisplay score={1500} level={3} linesCleared={25} />);
    expect(screen.getByText('1500')).toBeInTheDocument();
  });

  it('renders level', () => {
    render(<ScoreDisplay score={0} level={5} linesCleared={0} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('renders lines cleared', () => {
    render(<ScoreDisplay score={0} level={1} linesCleared={42} />);
    expect(screen.getByText('42')).toBeInTheDocument();
  });
});
