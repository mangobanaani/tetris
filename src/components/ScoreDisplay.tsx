interface ScoreDisplayProps {
  score: number;
  level: number;
  linesCleared: number;
}

export function ScoreDisplay({ score, level, linesCleared }: ScoreDisplayProps) {
  return (
    <div className="score-display">
      <div className="score-item">
        <div className="score-label">Score</div>
        <div className="score-value">{score}</div>
      </div>
      <div className="score-item">
        <div className="score-label">Level</div>
        <div className="score-value">{level}</div>
      </div>
      <div className="score-item">
        <div className="score-label">Lines</div>
        <div className="score-value">{linesCleared}</div>
      </div>
    </div>
  );
}
