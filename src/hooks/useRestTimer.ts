import { useState, useEffect, useCallback, useRef } from 'react';

interface RestTimerState {
  isRunning: boolean;
  timeRemaining: number;
  totalTime: number;
}

export function useRestTimer() {
  const [state, setState] = useState<RestTimerState>({
    isRunning: false,
    timeRemaining: 0,
    totalTime: 0,
  });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback((seconds: number) => {
    setState({ isRunning: true, timeRemaining: seconds, totalTime: seconds });
  }, []);

  const stop = useCallback(() => {
    setState((s) => ({ ...s, isRunning: false, timeRemaining: 0 }));
  }, []);

  const addTime = useCallback((seconds: number) => {
    setState((s) => ({
      ...s,
      timeRemaining: s.timeRemaining + seconds,
      totalTime: s.totalTime + seconds,
    }));
  }, []);

  useEffect(() => {
    if (state.isRunning && state.timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setState((s) => {
          const next = s.timeRemaining - 1;
          if (next <= 0) {
            // Timer complete — try haptic feedback
            try {
              if (navigator.vibrate) navigator.vibrate(200);
            } catch {}
            return { ...s, isRunning: false, timeRemaining: 0 };
          }
          return { ...s, timeRemaining: next };
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.isRunning, state.timeRemaining > 0]);

  return { ...state, start, stop, addTime };
}
