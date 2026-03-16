import { useCallback } from 'react';

/** Simple haptic feedback wrapper — works on mobile browsers with vibrate API */
export function useHaptics() {
  const light = useCallback(() => {
    try {
      navigator.vibrate?.(10);
    } catch {}
  }, []);

  const medium = useCallback(() => {
    try {
      navigator.vibrate?.(30);
    } catch {}
  }, []);

  const heavy = useCallback(() => {
    try {
      navigator.vibrate?.(50);
    } catch {}
  }, []);

  const success = useCallback(() => {
    try {
      navigator.vibrate?.([30, 50, 30]);
    } catch {}
  }, []);

  const error = useCallback(() => {
    try {
      navigator.vibrate?.([50, 100, 50]);
    } catch {}
  }, []);

  return { light, medium, heavy, success, error };
}
