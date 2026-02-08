import type { Board as BoardType, Tetromino } from '../types';
import { BOARD_WIDTH, BOARD_HEIGHT, TETROMINO_SHAPES, TETROMINO_COLORS } from '../constants';
import { lighten, darken } from '../utils/color';

interface BoardProps {
  board: BoardType;
  activePiece: Tetromino | null;
  ghostPiece: Tetromino | null;
}

export function Board({ board, activePiece, ghostPiece }: BoardProps) {
  const displayGrid: BoardType = board.map(row => [...row]);
  const ghostCells = new Set<string>();
  const activeCells = new Set<string>();

  if (ghostPiece) {
    const cells = TETROMINO_SHAPES[ghostPiece.type][ghostPiece.rotation];
    for (const cell of cells) {
      const x = ghostPiece.x + cell.x;
      const y = ghostPiece.y + cell.y;
      if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
        ghostCells.add(`${y}-${x}`);
      }
    }
  }

  if (activePiece) {
    const cells = TETROMINO_SHAPES[activePiece.type][activePiece.rotation];
    for (const cell of cells) {
      const x = activePiece.x + cell.x;
      const y = activePiece.y + cell.y;
      if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
        activeCells.add(`${y}-${x}`);
        displayGrid[y][x] = activePiece.type;
      }
    }
  }

  return (
    <div
      className="board"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${BOARD_WIDTH}, 1fr)`,
        gap: '1px',
      }}
    >
      {displayGrid.map((row, y) =>
        row.map((cell, x) => {
          const key = `${y}-${x}`;
          const isActive = activeCells.has(key);
          const isGhost = ghostCells.has(key) && !isActive;
          const cellType = cell;

          let className = 'cell';
          if (cellType) className += ` piece-${cellType}`;
          if (isGhost) className += ' ghost';
          if (!cellType && !isGhost) className += ' empty';

          // 3D beveled block for filled cells
          if (cellType && !isGhost) {
            const base = TETROMINO_COLORS[cellType as keyof typeof TETROMINO_COLORS];
            const hi = lighten(base, 0.5);
            const lo = darken(base, 0.5);
            const face = lighten(base, 0.1);

            return (
              <div
                key={key}
                data-testid={`cell-${key}`}
                className={className}
                style={{
                  width: '100%',
                  aspectRatio: '1',
                  background: `linear-gradient(145deg, ${face} 0%, ${base} 60%, ${lo} 100%)`,
                  borderTop: `2px solid ${hi}`,
                  borderLeft: `2px solid ${hi}`,
                  borderBottom: `2px solid ${lo}`,
                  borderRight: `2px solid ${lo}`,
                  borderRadius: '2px',
                  boxShadow: `inset 1px 1px 2px ${hi}66, inset -1px -1px 2px ${lo}88`,
                }}
              />
            );
          }

          // Ghost piece — just an outline hint
          if (isGhost) {
            const ghostBase = TETROMINO_COLORS[ghostPiece!.type];
            return (
              <div
                key={key}
                data-testid={`cell-${key}`}
                className={className}
                style={{
                  width: '100%',
                  aspectRatio: '1',
                  backgroundColor: 'transparent',
                  border: `1px dashed ${ghostBase}55`,
                  borderRadius: '2px',
                }}
              />
            );
          }

          // Empty cell
          return (
            <div
              key={key}
              data-testid={`cell-${key}`}
              className={className}
              style={{
                width: '100%',
                aspectRatio: '1',
                backgroundColor: '#0d0d1a',
                border: '1px solid #161630',
                borderRadius: '1px',
              }}
            />
          );
        })
      )}
    </div>
  );
}
