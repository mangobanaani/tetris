import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useGameLoop } from '../../hooks/useGameLoop';

describe('useGameLoop', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls onTick at the specified interval', () => {
    const onTick = vi.fn();
    renderHook(() => useGameLoop(onTick, 500, false, false));

    vi.advanceTimersByTime(500);
    expect(onTick).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(500);
    expect(onTick).toHaveBeenCalledTimes(2);
  });

  it('does not call onTick when paused', () => {
    const onTick = vi.fn();
    renderHook(() => useGameLoop(onTick, 500, true, false));

    vi.advanceTimersByTime(2000);
    expect(onTick).not.toHaveBeenCalled();
  });

  it('does not call onTick when game is over', () => {
    const onTick = vi.fn();
    renderHook(() => useGameLoop(onTick, 500, false, true));

    vi.advanceTimersByTime(2000);
    expect(onTick).not.toHaveBeenCalled();
  });

  it('adjusts interval when speed changes', () => {
    const onTick = vi.fn();
    const { rerender } = renderHook(
      ({ speed }) => useGameLoop(onTick, speed, false, false),
      { initialProps: { speed: 500 } }
    );

    vi.advanceTimersByTime(500);
    expect(onTick).toHaveBeenCalledTimes(1);

    rerender({ speed: 200 });
    onTick.mockClear();

    vi.advanceTimersByTime(200);
    expect(onTick).toHaveBeenCalledTimes(1);
  });

  it('cleans up interval on unmount', () => {
    const onTick = vi.fn();
    const { unmount } = renderHook(() => useGameLoop(onTick, 500, false, false));

    unmount();
    vi.advanceTimersByTime(2000);
    expect(onTick).not.toHaveBeenCalled();
  });
});
