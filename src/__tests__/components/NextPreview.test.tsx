import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextPreview } from '../../components/NextPreview';

describe('NextPreview', () => {
  it('renders next piece preview', () => {
    render(<NextPreview piece="T" />);
    const cells = screen.getAllByTestId(/^preview-cell-/);
    expect(cells.length).toBeGreaterThan(0);
  });

  it('renders 4 filled cells for a piece', () => {
    render(<NextPreview piece="T" />);
    const filledCells = screen.getAllByTestId(/^preview-cell-/).filter(
      cell => cell.classList.contains('piece-T')
    );
    expect(filledCells).toHaveLength(4);
  });
});
