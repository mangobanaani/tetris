import type { TetrominoType } from '../types';
import { TETROMINO_SHAPES, TETROMINO_COLORS } from '../constants';
import { lighten, darken } from '../utils/color';

interface NextPreviewProps {
  piece: TetrominoType;
}

export function NextPreview({ piece }: NextPreviewProps) {
  const cells = TETROMINO_SHAPES[piece][0];
  const minX = Math.min(...cells.map(c => c.x));
  const maxX = Math.max(...cells.map(c => c.x));
  const minY = Math.min(...cells.map(c => c.y));
  const maxY = Math.max(...cells.map(c => c.y));
  const width = maxX - minX + 1;
  const height = maxY - minY + 1;

  const grid: boolean[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => false)
  );
  cells.forEach(c => {
    grid[c.y - minY][c.x - minX] = true;
  });

  const base = TETROMINO_COLORS[piece];
  const hi = lighten(base, 0.5);
  const lo = darken(base, 0.5);
  const face = lighten(base, 0.1);

  return (
    <div className="next-preview">
      <div className="score-label">Next</div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${width}, 24px)`,
          gap: '1px',
          justifyContent: 'center',
        }}
      >
        {grid.map((row, y) =>
          row.map((filled, x) => (
            <div
              key={`${y}-${x}`}
              data-testid={`preview-cell-${y}-${x}`}
              className={filled ? `piece-${piece}` : 'empty'}
              style={filled ? {
                width: '24px',
                height: '24px',
                background: `linear-gradient(145deg, ${face} 0%, ${base} 60%, ${lo} 100%)`,
                borderTop: `2px solid ${hi}`,
                borderLeft: `2px solid ${hi}`,
                borderBottom: `2px solid ${lo}`,
                borderRight: `2px solid ${lo}`,
                borderRadius: '2px',
                boxShadow: `inset 1px 1px 2px ${hi}66, inset -1px -1px 2px ${lo}88`,
              } : {
                width: '24px',
                height: '24px',
                backgroundColor: 'transparent',
                borderRadius: '2px',
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}
