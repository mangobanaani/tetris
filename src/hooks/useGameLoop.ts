import { useEffect, useRef } from 'react';

export function useGameLoop(
  onTick: () => void,
  speed: number,
  paused: boolean,
  gameOver: boolean
) {
  const callbackRef = useRef(onTick);

  useEffect(() => {
    callbackRef.current = onTick;
  });

  useEffect(() => {
    if (paused || gameOver) return;

    const id = setInterval(() => {
      callbackRef.current();
    }, speed);

    return () => clearInterval(id);
  }, [speed, paused, gameOver]);
}
