import { LINE_SCORES, SOFT_DROP_SCORE, HARD_DROP_SCORE, LINES_PER_LEVEL, BASE_SPEED, SPEED_DECREASE_PER_LEVEL, MIN_SPEED } from '../constants';

export function calculateLineScore(lineCount: number, level: number): number {
  if (lineCount === 0) return 0;
  const base = LINE_SCORES[lineCount] || 0;
  return base * level;
}

export function calculateDropScore(distance: number, type: 'soft' | 'hard'): number {
  const multiplier = type === 'soft' ? SOFT_DROP_SCORE : HARD_DROP_SCORE;
  return distance * multiplier;
}

export function getLevel(linesCleared: number): number {
  return Math.floor(linesCleared / LINES_PER_LEVEL) + 1;
}

export function getSpeed(level: number): number {
  return Math.max(MIN_SPEED, BASE_SPEED - ((level - 1) * SPEED_DECREASE_PER_LEVEL));
}
