interface GameOverProps {
  score: number;
  onRestart: () => void;
}

export function GameOver({ score, onRestart }: GameOverProps) {
  return (
    <div className="game-over-overlay">
      <div className="game-over-content">
        <h2>Game Over</h2>
        <p>Score: {score}</p>
        <button onClick={onRestart}>Play Again</button>
      </div>
    </div>
  );
}
