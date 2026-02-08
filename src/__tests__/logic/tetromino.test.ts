import { describe, it, expect } from 'vitest';
import { getTetrominoCells, spawnTetromino, getRandomTetrominoType } from '../../logic/tetromino';
import { SPAWN_POSITION } from '../../constants';
import type { TetrominoType, Rotation } from '../../types';

const ALL_TYPES: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

describe('getTetrominoCells', () => {
  it('returns exactly 4 cells for each tetromino type in each rotation', () => {
    ALL_TYPES.forEach(type => {
      ([0, 1, 2, 3] as Rotation[]).forEach(rotation => {
        const cells = getTetrominoCells(type, rotation);
        expect(cells).toHaveLength(4);
      });
    });
  });

  it('returns correct shape for T piece rotation 0', () => {
    const cells = getTetrominoCells('T', 0);
    // T rotation 0: (1,0), (0,1), (1,1), (2,1)
    expect(cells).toContainEqual({ x: 1, y: 0 });
    expect(cells).toContainEqual({ x: 0, y: 1 });
    expect(cells).toContainEqual({ x: 1, y: 1 });
    expect(cells).toContainEqual({ x: 2, y: 1 });
  });

  it('returns correct shape for I piece rotation 0 (horizontal)', () => {
    const cells = getTetrominoCells('I', 0);
    // I rotation 0: (0,1), (1,1), (2,1), (3,1)
    expect(cells).toContainEqual({ x: 0, y: 1 });
    expect(cells).toContainEqual({ x: 1, y: 1 });
    expect(cells).toContainEqual({ x: 2, y: 1 });
    expect(cells).toContainEqual({ x: 3, y: 1 });
  });

  it('returns correct shape for O piece (same in all rotations)', () => {
    const expected = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }];
    ([0, 1, 2, 3] as Rotation[]).forEach(rotation => {
      const cells = getTetrominoCells('O', rotation);
      expected.forEach(pos => {
        expect(cells).toContainEqual(pos);
      });
    });
  });

  it('returns correct shape for I piece rotation 1 (vertical)', () => {
    const cells = getTetrominoCells('I', 1);
    // I rotation 1: (2,0), (2,1), (2,2), (2,3)
    expect(cells).toContainEqual({ x: 2, y: 0 });
    expect(cells).toContainEqual({ x: 2, y: 1 });
    expect(cells).toContainEqual({ x: 2, y: 2 });
    expect(cells).toContainEqual({ x: 2, y: 3 });
  });
});

describe('spawnTetromino', () => {
  it('creates a tetromino at the correct spawn position for each type', () => {
    ALL_TYPES.forEach(type => {
      const piece = spawnTetromino(type);
      expect(piece.type).toBe(type);
      expect(piece.x).toBe(SPAWN_POSITION[type].x);
      expect(piece.y).toBe(SPAWN_POSITION[type].y);
      expect(piece.rotation).toBe(0);
    });
  });

  it('T piece spawns at x=3, y=0', () => {
    const piece = spawnTetromino('T');
    expect(piece.x).toBe(3);
    expect(piece.y).toBe(0);
  });

  it('I piece spawns at x=3, y=-1', () => {
    const piece = spawnTetromino('I');
    expect(piece.x).toBe(3);
    expect(piece.y).toBe(-1);
  });

  it('always spawns with rotation 0', () => {
    ALL_TYPES.forEach(type => {
      const piece = spawnTetromino(type);
      expect(piece.rotation).toBe(0);
    });
  });
});

describe('getRandomTetrominoType', () => {
  it('returns a valid tetromino type', () => {
    const type = getRandomTetrominoType();
    expect(ALL_TYPES).toContain(type);
  });

  it('returns only valid types over many calls', () => {
    for (let i = 0; i < 100; i++) {
      const type = getRandomTetrominoType();
      expect(ALL_TYPES).toContain(type);
    }
  });

  it('eventually returns all 7 types', () => {
    const seen = new Set<TetrominoType>();
    for (let i = 0; i < 1000; i++) {
      seen.add(getRandomTetrominoType());
      if (seen.size === 7) break;
    }
    expect(seen.size).toBe(7);
  });
});
