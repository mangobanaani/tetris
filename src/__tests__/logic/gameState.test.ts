import { describe, it, expect, vi, beforeEach } from 'vitest';
import { initializeGameState, gameReducer } from '../../logic/gameState';
import { createEmptyBoard } from '../../logic/board';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../../constants';
import type { GameState } from '../../types';

// Mock random tetromino so tests are deterministic
vi.mock('../../logic/tetromino', async () => {
  const actual = await vi.importActual('../../logic/tetromino');
  return {
    ...actual,
    getRandomTetrominoType: vi.fn(() => 'T'),
  };
});

describe('initializeGameState', () => {
  it('creates initial state with empty board', () => {
    const state = initializeGameState();
    expect(state.board).toHaveLength(BOARD_HEIGHT);
    state.board.forEach(row => {
      expect(row).toHaveLength(BOARD_WIDTH);
      row.forEach(cell => expect(cell).toBeNull());
    });
  });

  it('starts with an active piece', () => {
    const state = initializeGameState();
    expect(state.activePiece).not.toBeNull();
    expect(state.activePiece!.rotation).toBe(0);
  });

  it('has a next piece', () => {
    const state = initializeGameState();
    expect(state.nextPiece).toBeDefined();
  });

  it('starts with score 0, level 1, 0 lines cleared', () => {
    const state = initializeGameState();
    expect(state.score).toBe(0);
    expect(state.level).toBe(1);
    expect(state.linesCleared).toBe(0);
  });

  it('starts not game over and not paused', () => {
    const state = initializeGameState();
    expect(state.gameOver).toBe(false);
    expect(state.paused).toBe(false);
  });
});

describe('gameReducer', () => {
  let state: GameState;

  beforeEach(() => {
    state = initializeGameState();
  });

  describe('MOVE_LEFT', () => {
    it('moves active piece left', () => {
      const originalX = state.activePiece!.x;
      const newState = gameReducer(state, { type: 'MOVE_LEFT' });
      expect(newState.activePiece!.x).toBe(originalX - 1);
    });

    it('does nothing when game is over', () => {
      const overState = { ...state, gameOver: true };
      const newState = gameReducer(overState, { type: 'MOVE_LEFT' });
      expect(newState).toBe(overState);
    });

    it('does nothing when game is paused', () => {
      const pausedState = { ...state, paused: true };
      const newState = gameReducer(pausedState, { type: 'MOVE_LEFT' });
      expect(newState).toBe(pausedState);
    });
  });

  describe('MOVE_RIGHT', () => {
    it('moves active piece right', () => {
      const originalX = state.activePiece!.x;
      const newState = gameReducer(state, { type: 'MOVE_RIGHT' });
      expect(newState.activePiece!.x).toBe(originalX + 1);
    });
  });

  describe('MOVE_DOWN (soft drop)', () => {
    it('moves active piece down and adds soft drop score', () => {
      const originalY = state.activePiece!.y;
      const newState = gameReducer(state, { type: 'MOVE_DOWN' });
      expect(newState.activePiece!.y).toBe(originalY + 1);
      expect(newState.score).toBe(1); // soft drop = 1 point
    });
  });

  describe('ROTATE', () => {
    it('rotates active piece', () => {
      const newState = gameReducer(state, { type: 'ROTATE' });
      expect(newState.activePiece!.rotation).toBe(1);
    });
  });

  describe('HARD_DROP', () => {
    it('drops piece to bottom and locks it', () => {
      const newState = gameReducer(state, { type: 'HARD_DROP' });
      // Piece should be locked — new active piece spawned
      expect(newState.activePiece).not.toBeNull();
      // Score should include hard drop points
      expect(newState.score).toBeGreaterThan(0);
    });

    it('awards 2 points per cell dropped', () => {
      // Active piece at y=0 (T piece), drops to y=18 (distance = 18)
      // Score = 18 * 2 = 36
      const newState = gameReducer(state, { type: 'HARD_DROP' });
      expect(newState.score).toBeGreaterThanOrEqual(36);
    });
  });

  describe('TICK', () => {
    it('moves piece down by 1', () => {
      const originalY = state.activePiece!.y;
      const newState = gameReducer(state, { type: 'TICK' });
      expect(newState.activePiece!.y).toBe(originalY + 1);
    });

    it('locks piece when it cannot move down, spawns next', () => {
      // Place piece near bottom
      const nearBottom: GameState = {
        ...state,
        activePiece: { type: 'T', x: 3, y: 18, rotation: 0 },
      };
      const newState = gameReducer(nearBottom, { type: 'TICK' });
      // Piece should be locked on board, new piece spawned
      expect(newState.board[18][4]).toBe('T'); // T center at offset (1,0)
      expect(newState.activePiece).not.toBeNull();
      expect(newState.activePiece!.y).toBeLessThan(18);
    });
  });

  describe('PAUSE / RESUME', () => {
    it('pauses the game', () => {
      const newState = gameReducer(state, { type: 'PAUSE' });
      expect(newState.paused).toBe(true);
    });

    it('resumes the game', () => {
      const pausedState = { ...state, paused: true };
      const newState = gameReducer(pausedState, { type: 'RESUME' });
      expect(newState.paused).toBe(false);
    });
  });

  describe('RESTART', () => {
    it('resets the game state', () => {
      const modifiedState = { ...state, score: 1000, linesCleared: 50, gameOver: true };
      const newState = gameReducer(modifiedState, { type: 'RESTART' });
      expect(newState.score).toBe(0);
      expect(newState.linesCleared).toBe(0);
      expect(newState.gameOver).toBe(false);
    });
  });

  describe('line clearing', () => {
    it('clears complete lines and updates score', () => {
      // Create a state with a nearly complete bottom row
      const board = createEmptyBoard();
      // Fill row 19 except column 4 (where T piece center lands)
      for (let x = 0; x < BOARD_WIDTH; x++) {
        if (x !== 3 && x !== 4 && x !== 5) {
          board[19][x] = 'I';
        }
      }
      // Also fill what T rotation 0 at x=3,y=18 will complete
      // T at x=3,y=18, rotation 0: cells at (4,18),(3,19),(4,19),(5,19)
      // Row 19 needs columns 3,4,5 — T provides those!
      const stateWithLines: GameState = {
        ...state,
        board,
        activePiece: { type: 'T', x: 3, y: 18, rotation: 0 },
      };

      const newState = gameReducer(stateWithLines, { type: 'TICK' });
      expect(newState.linesCleared).toBeGreaterThanOrEqual(1);
      expect(newState.score).toBeGreaterThan(0);
    });
  });

  describe('game over', () => {
    it('sets game over when new piece cannot be placed', () => {
      // Fill top rows with gaps so lines don't get cleared, but next piece can't spawn
      const board = createEmptyBoard();
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < BOARD_WIDTH - 1; x++) {
          board[y][x] = 'I';
        }
        // column 9 left empty — lines are NOT complete, won't be cleared
      }
      const stateNearTop: GameState = {
        ...state,
        board,
        activePiece: { type: 'T', x: 3, y: 18, rotation: 0 },
      };

      // Tick will lock piece, then try to spawn next piece which overlaps
      const newState = gameReducer(stateNearTop, { type: 'TICK' });
      expect(newState.gameOver).toBe(true);
    });

    it('sets game over via HARD_DROP when next piece cannot be placed', () => {
      const board = createEmptyBoard();
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < BOARD_WIDTH - 1; x++) {
          board[y][x] = 'I';
        }
      }
      const stateNearTop: GameState = {
        ...state,
        board,
        activePiece: { type: 'T', x: 3, y: 10, rotation: 0 },
      };
      const newState = gameReducer(stateNearTop, { type: 'HARD_DROP' });
      expect(newState.gameOver).toBe(true);
    });

    it('sets activePiece to null on game over', () => {
      const board = createEmptyBoard();
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < BOARD_WIDTH - 1; x++) {
          board[y][x] = 'I';
        }
      }
      const stateNearTop: GameState = {
        ...state,
        board,
        activePiece: { type: 'T', x: 3, y: 18, rotation: 0 },
      };
      const newState = gameReducer(stateNearTop, { type: 'TICK' });
      expect(newState.activePiece).toBeNull();
    });

    it('ignores all actions except RESTART when game is over', () => {
      const overState: GameState = { ...state, gameOver: true };
      expect(gameReducer(overState, { type: 'MOVE_RIGHT' })).toBe(overState);
      expect(gameReducer(overState, { type: 'MOVE_DOWN' })).toBe(overState);
      expect(gameReducer(overState, { type: 'ROTATE' })).toBe(overState);
      expect(gameReducer(overState, { type: 'HARD_DROP' })).toBe(overState);
      expect(gameReducer(overState, { type: 'TICK' })).toBe(overState);
      expect(gameReducer(overState, { type: 'PAUSE' })).toBe(overState);
      expect(gameReducer(overState, { type: 'RESUME' })).toBe(overState);
    });
  });

  describe('MOVE_DOWN landing', () => {
    it('locks piece and spawns next when MOVE_DOWN lands', () => {
      const nearBottom: GameState = {
        ...state,
        activePiece: { type: 'T', x: 3, y: 18, rotation: 0 },
      };
      const newState = gameReducer(nearBottom, { type: 'MOVE_DOWN' });
      // Piece should be locked on board, new piece spawned
      expect(newState.board[18][4]).toBe('T');
      expect(newState.activePiece).not.toBeNull();
      expect(newState.activePiece!.y).toBeLessThan(18);
    });
  });

  describe('no activePiece', () => {
    it('returns state unchanged when activePiece is null', () => {
      const noActive: GameState = { ...state, activePiece: null };
      expect(gameReducer(noActive, { type: 'MOVE_LEFT' })).toBe(noActive);
      expect(gameReducer(noActive, { type: 'MOVE_RIGHT' })).toBe(noActive);
      expect(gameReducer(noActive, { type: 'MOVE_DOWN' })).toBe(noActive);
      expect(gameReducer(noActive, { type: 'ROTATE' })).toBe(noActive);
      expect(gameReducer(noActive, { type: 'HARD_DROP' })).toBe(noActive);
      expect(gameReducer(noActive, { type: 'TICK' })).toBe(noActive);
    });
  });

  describe('multi-line clears', () => {
    it('clears two lines simultaneously and awards correct score', () => {
      const board = createEmptyBoard();
      for (let x = 0; x < BOARD_WIDTH; x++) {
        if (x !== 3 && x !== 4 && x !== 5) {
          board[18][x] = 'I';
          board[19][x] = 'I';
        }
      }
      // T at x=3,y=17,rot=0: cells at (4,17),(3,18),(4,18),(5,18)
      // Row 18 gets filled: T fills 3,4,5 + existing fills rest
      // Row 19 still missing 3,4,5
      // Let's use a setup where T completes two rows
      // Fill rows 18-19 leaving only columns that T rotation 2 will fill
      // T rotation 2: (0,1),(1,1),(2,1),(1,2) at x=3 -> (3,y+1),(4,y+1),(5,y+1),(4,y+2)
      const board2 = createEmptyBoard();
      for (let x = 0; x < BOARD_WIDTH; x++) {
        if (x !== 3 && x !== 4 && x !== 5) {
          board2[18][x] = 'I';
        }
        if (x !== 4) {
          board2[19][x] = 'I';
        }
      }
      const stateWithLines: GameState = {
        ...state,
        board: board2,
        activePiece: { type: 'T', x: 3, y: 17, rotation: 2 },
      };
      const newState = gameReducer(stateWithLines, { type: 'TICK' });
      expect(newState.linesCleared).toBe(2);
      // Double line at level 1 = 300
      expect(newState.score).toBe(300);
    });

    it('clears four lines (tetris)', () => {
      const board = createEmptyBoard();
      // Fill rows 16-19, leaving column 5 empty in each
      for (let y = 16; y < 20; y++) {
        for (let x = 0; x < BOARD_WIDTH; x++) {
          if (x !== 5) {
            board[y][x] = 'I';
          }
        }
      }
      // I piece vertical (rotation 1): cells at (x+2,y),(x+2,y+1),(x+2,y+2),(x+2,y+3)
      // At x=3, y=16: cells at (5,16),(5,17),(5,18),(5,19) — fills column 5
      const stateWithLines: GameState = {
        ...state,
        board,
        activePiece: { type: 'I', x: 3, y: 16, rotation: 1 },
      };
      const newState = gameReducer(stateWithLines, { type: 'TICK' });
      expect(newState.linesCleared).toBe(4);
      // Tetris at level 1 = 800
      expect(newState.score).toBe(800);
    });
  });

  describe('level progression', () => {
    it('advances level after clearing enough lines', () => {
      const stateWith9Lines: GameState = { ...state, linesCleared: 9 };
      const board = createEmptyBoard();
      for (let x = 0; x < BOARD_WIDTH; x++) {
        if (x !== 3 && x !== 4 && x !== 5) {
          board[19][x] = 'I';
        }
      }
      // T at rotation 2: (0,1),(1,1),(2,1),(1,2) at x=3,y=18 -> (3,19),(4,19),(5,19),(4,20)
      // cell at y=20 is out of bounds, so this won't work...
      // Use T rotation 0: (1,0),(0,1),(1,1),(2,1) at x=3,y=18 -> (4,18),(3,19),(4,19),(5,19)
      const stateWithLines: GameState = {
        ...stateWith9Lines,
        board,
        activePiece: { type: 'T', x: 3, y: 18, rotation: 0 },
      };
      const newState = gameReducer(stateWithLines, { type: 'TICK' });
      expect(newState.linesCleared).toBe(10);
      expect(newState.level).toBe(2);
    });
  });
});
