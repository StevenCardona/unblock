import { useEffect, useState } from 'react';

type Countdown = { secondsLeft: number; restart: () => void };

/** Counts down from `seconds` to zero, from the first paint. */
export function useCountdown(seconds: number): Countdown {
  const [secondsLeft, setSecondsLeft] = useState(seconds);
  const isRunning = secondsLeft > 0;

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((current) => current - 1);
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isRunning]);

  return {
    secondsLeft,
    restart: () => {
      setSecondsLeft(seconds);
    },
  };
}
