// Weight utility functions ported from AppSettings.swift + ProgressionEngine.swift

export const MINIMUM_INCREMENT = 1.25; // kg
export const BARBELL_WEIGHT = 20.0; // kg

/** Round weight to the nearest minimum increment (1.25 kg) */
export function roundWeight(weight: number): number {
  return Math.round(weight / MINIMUM_INCREMENT) * MINIMUM_INCREMENT;
}

/** Round to nearest 2.5 kg (for warmup weights) */
export function roundToNearest2_5(weight: number): number {
  return Math.round(weight / 2.5) * 2.5;
}

/** Format weight compactly (no trailing zeros) */
export function formatWeightCompact(weight: number): string {
  if (weight % 1 === 0) return `${Math.round(weight)}`;
  return weight.toFixed(1);
}

/** Format time from seconds to MM:SS */
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
