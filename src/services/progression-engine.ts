/**
 * ProgressionEngine — ported from ProgressionEngine.swift (577 lines)
 *
 * Core algorithm for weight progression, failure tracking, and deloading.
 *
 * ALGORITHM OVERVIEW:
 * 1. Find the last completed workout containing this lift
 * 2. If no history, return starting weight
 * 3. Analyze performance quality (not just binary success/fail):
 *    - Full success -> increase weight
 *    - Near success (88%+ reps) -> retry with encouragement
 *    - Moderate failure (68-88%) -> retry with caution
 *    - Hard failure (<68%) -> immediate deload
 * 4. Consider historical trends (improving/declining)
 * 5. Apply standard deload after N consecutive failures
 * 6. Round all weights to nearest 1.25 kg
 */

import {
  LiftType,
  WorkoutType,
  SetType,
  type ExerciseEntry,
  type WorkoutSession,
  isExerciseSuccess,
} from '../types/workout';
import type { AppSettings } from '../types/settings';
import { roundWeight, formatWeightCompact, BARBELL_WEIGHT } from '../lib/weight-utils';

// MARK: - Weight Adjustment Types

export const WeightAdjustmentType = {
  Progression: 'progression',
  RetryEncouraging: 'retryEncouraging',
  RetryTrendingUp: 'retryTrendingUp',
  RetryConcerned: 'retryConcerned',
  DeloadGradual: 'deloadGradual',
  DeloadStandard: 'deloadStandard',
  DeloadImmediate: 'deloadImmediate',
  FirstAttempt: 'firstAttempt',
  Incomplete: 'incomplete',
} as const;
export type WeightAdjustmentType = (typeof WeightAdjustmentType)[keyof typeof WeightAdjustmentType];

// MARK: - Performance Analysis

export interface PerformanceScore {
  totalTargetReps: number;
  totalActualReps: number;
  completionRatio: number;
  completedSets: number;
  targetSets: number;
  failedSets: number;
  repPattern: number[];
  targetRepsPerSet: number;
}

export function isFullSuccess(score: PerformanceScore): boolean {
  return score.completionRatio >= 1.0 && score.completedSets >= score.targetSets;
}

export function isNearSuccess(score: PerformanceScore): boolean {
  if (isFullSuccess(score)) return false;
  if (score.completedSets < score.targetSets) return false;
  if (score.targetSets === 1) {
    // Deadlift special: 4/5 counts as near success
    return (score.repPattern[0] ?? 0) >= score.targetRepsPerSet - 1;
  }
  return score.completionRatio >= 0.88;
}

export function isModerateFail(score: PerformanceScore): boolean {
  if (score.targetSets === 1) {
    const reps = score.repPattern[0] ?? 0;
    return reps >= score.targetRepsPerSet - 2 && reps < score.targetRepsPerSet - 1;
  }
  return score.completionRatio >= 0.68 && score.completionRatio < 0.88;
}

export function isHardFail(score: PerformanceScore): boolean {
  if (score.targetSets === 1) {
    return (score.repPattern[0] ?? 0) < score.targetRepsPerSet - 2;
  }
  return score.completionRatio < 0.68;
}

export function isIncomplete(score: PerformanceScore): boolean {
  return score.completedSets < score.targetSets;
}

export function isDecliningSets(score: PerformanceScore): boolean {
  if (score.repPattern.length < 3) return false;
  for (let i = 1; i < score.repPattern.length; i++) {
    if (score.repPattern[i] > score.repPattern[i - 1]) return false;
  }
  return score.repPattern[0] !== score.repPattern[score.repPattern.length - 1];
}

export function repSummary(score: PerformanceScore): string {
  return score.repPattern.join('/');
}

// MARK: - Performance Trend

export const PerformanceTrend = {
  Improving: 'improving',
  Stable: 'stable',
  Declining: 'declining',
  Insufficient: 'insufficient',
} as const;
export type PerformanceTrend = (typeof PerformanceTrend)[keyof typeof PerformanceTrend];

// MARK: - Weight Suggestion

export interface WarmUpSet {
  id: string;
  weight: number;
  reps: number;
  isBarOnly: boolean;
}

export interface WeightSuggestion {
  workingWeight: number;
  warmUpSets: WarmUpSet[];
  lastWeight: number | null;
  adjustmentType: WeightAdjustmentType;
  consecutiveFailures: number;
  reason: string;
  reasonDetail: string | null;
}

// Convenience getters
export function isProgression(suggestion: WeightSuggestion): boolean {
  return suggestion.adjustmentType === WeightAdjustmentType.Progression;
}

export function isDeload(suggestion: WeightSuggestion): boolean {
  const deloadTypes: WeightAdjustmentType[] = [
    WeightAdjustmentType.DeloadGradual,
    WeightAdjustmentType.DeloadStandard,
    WeightAdjustmentType.DeloadImmediate,
  ];
  return deloadTypes.includes(suggestion.adjustmentType);
}

// MARK: - Analyze Performance

export function analyzePerformance(exercise: ExerciseEntry): PerformanceScore {
  const workSets = exercise.sets
    .filter((s) => s.isCompleted && s.type !== SetType.Warmup)
    .sort((a, b) => a.setIndex - b.setIndex);

  const targetReps = exercise.targetReps;
  const targetSets = exercise.targetSets;
  const totalTarget = targetReps * targetSets;
  const actualReps = workSets.map((s) => s.reps);
  const totalActual = actualReps.reduce((sum, r) => sum + r, 0);
  const failedCount = workSets.filter((s) => s.reps < targetReps).length;

  return {
    totalTargetReps: totalTarget,
    totalActualReps: totalActual,
    completionRatio: totalTarget > 0 ? totalActual / totalTarget : 0,
    completedSets: workSets.length,
    targetSets,
    failedSets: failedCount,
    repPattern: actualReps,
    targetRepsPerSet: targetReps,
  };
}

// MARK: - Analyze Trend

export function analyzeTrend(
  _lift: LiftType,
  weight: number,
  history: { workout: WorkoutSession; exercise: ExerciseEntry }[],
  lookback = 3
): PerformanceTrend {
  const sessionsAtWeight = history
    .filter((h) => Math.abs(h.exercise.workingWeight - weight) < 0.01)
    .slice(0, lookback);

  if (sessionsAtWeight.length < 2) return PerformanceTrend.Insufficient;

  // Compute completion ratios oldest-to-newest
  const ratios = [...sessionsAtWeight]
    .reverse()
    .map((h) => analyzePerformance(h.exercise).completionRatio);

  const midpoint = Math.max(Math.floor(ratios.length / 2), 1);
  const firstHalf =
    ratios.slice(0, midpoint).reduce((a, b) => a + b, 0) / midpoint;
  const secondHalf =
    ratios.slice(midpoint).reduce((a, b) => a + b, 0) /
    (ratios.length - midpoint);

  const delta = secondHalf - firstHalf;
  if (delta > 0.05) return PerformanceTrend.Improving;
  if (delta < -0.05) return PerformanceTrend.Declining;
  return PerformanceTrend.Stable;
}

// MARK: - Suggest Weight

export function suggestWeight(
  lift: LiftType,
  history: WorkoutSession[],
  settings: AppSettings
): WeightSuggestion {
  const liftSettings = settings.lifts[lift];

  // Step 1: Filter and sort relevant history
  const relevantHistory = history
    .filter((w) => w.isCompleted)
    .map((w) => {
      const exercise = w.exercises.find((e) => e.liftType === lift);
      return exercise ? { workout: w, exercise } : null;
    })
    .filter((h): h is { workout: WorkoutSession; exercise: ExerciseEntry } => h !== null)
    .sort(
      (a, b) =>
        new Date(b.workout.date).getTime() - new Date(a.workout.date).getTime()
    );

  // Step 2: No history -> starting weight
  if (relevantHistory.length === 0) {
    const startWeight = roundWeight(liftSettings.startWeight);
    return {
      workingWeight: startWeight,
      warmUpSets: calculateWarmUps(startWeight, settings),
      lastWeight: null,
      adjustmentType: WeightAdjustmentType.FirstAttempt,
      consecutiveFailures: 0,
      reason: 'Starting weight',
      reasonDetail: null,
    };
  }

  const lastEntry = relevantHistory[0];
  const lastWeight = lastEntry.exercise.workingWeight;
  const performance = analyzePerformance(lastEntry.exercise);
  const increment = liftSettings.increment;
  const failureThreshold = liftSettings.failuresBeforeDeload;

  // Step 3: Full success -> progress
  if (isFullSuccess(performance)) {
    const newWeight = roundWeight(lastWeight + increment);
    return {
      workingWeight: newWeight,
      warmUpSets: calculateWarmUps(newWeight, settings),
      lastWeight,
      adjustmentType: WeightAdjustmentType.Progression,
      consecutiveFailures: 0,
      reason: `All sets complete! +${formatWeightCompact(increment)}kg`,
      reasonDetail: null,
    };
  }

  // Step 4: Incomplete workout
  if (isIncomplete(performance)) {
    const completedRatio = performance.completedSets / performance.targetSets;
    if (completedRatio < 0.5) {
      return {
        workingWeight: lastWeight,
        warmUpSets: calculateWarmUps(lastWeight, settings),
        lastWeight,
        adjustmentType: WeightAdjustmentType.Incomplete,
        consecutiveFailures: 0,
        reason: `${performance.completedSets}/${performance.targetSets} sets completed — retry`,
        reasonDetail: 'Not enough sets to judge performance',
      };
    }
  }

  // Step 5: Consecutive failures
  const consecutiveFailures = countConsecutiveFailures(
    lift,
    lastWeight,
    relevantHistory.map((h) => h.exercise)
  );

  // Step 6: Hard failure -> immediate deload
  if (isHardFail(performance)) {
    const deloadMultiplier = 1.0 - liftSettings.deloadPercentage / 100;
    const deloadedWeight = Math.max(
      roundWeight(lastWeight * deloadMultiplier),
      BARBELL_WEIGHT
    );
    return {
      workingWeight: deloadedWeight,
      warmUpSets: calculateWarmUps(deloadedWeight, settings),
      lastWeight,
      adjustmentType: WeightAdjustmentType.DeloadImmediate,
      consecutiveFailures,
      reason: `Weight too heavy (${repSummary(performance)})`,
      reasonDetail: `Deload: ${formatWeightCompact(deloadedWeight)}kg`,
    };
  }

  // Step 7: Historical trend
  const trend = analyzeTrend(lift, lastWeight, relevantHistory);

  // Step 8: Declining trend -> earlier deload
  if (
    trend === PerformanceTrend.Declining &&
    consecutiveFailures >= Math.max(failureThreshold - 1, 1)
  ) {
    const deloadMultiplier = 1.0 - liftSettings.deloadPercentage / 100;
    const deloadedWeight = Math.max(
      roundWeight(lastWeight * deloadMultiplier),
      BARBELL_WEIGHT
    );
    return {
      workingWeight: deloadedWeight,
      warmUpSets: calculateWarmUps(deloadedWeight, settings),
      lastWeight,
      adjustmentType: WeightAdjustmentType.DeloadGradual,
      consecutiveFailures,
      reason: 'Performance declining',
      reasonDetail: 'Deload and work back up',
    };
  }

  // Step 9: Standard deload threshold
  if (consecutiveFailures >= failureThreshold) {
    const deloadMultiplier = 1.0 - liftSettings.deloadPercentage / 100;
    const deloadedWeight = Math.max(
      roundWeight(lastWeight * deloadMultiplier),
      BARBELL_WEIGHT
    );
    return {
      workingWeight: deloadedWeight,
      warmUpSets: calculateWarmUps(deloadedWeight, settings),
      lastWeight,
      adjustmentType: WeightAdjustmentType.DeloadStandard,
      consecutiveFailures,
      reason: `${consecutiveFailures} consecutive failures — deload`,
      reasonDetail: `${Math.round(liftSettings.deloadPercentage)}% reduction`,
    };
  }

  // Step 10: Near success -> retry with encouragement
  if (isNearSuccess(performance)) {
    const reasonText =
      trend === PerformanceTrend.Improving
        ? `Almost! Getting better (${repSummary(performance)})`
        : `Almost! Try again (${repSummary(performance)})`;
    return {
      workingWeight: lastWeight,
      warmUpSets: calculateWarmUps(lastWeight, settings),
      lastWeight,
      adjustmentType:
        trend === PerformanceTrend.Improving
          ? WeightAdjustmentType.RetryTrendingUp
          : WeightAdjustmentType.RetryEncouraging,
      consecutiveFailures,
      reason: reasonText,
      reasonDetail:
        trend === PerformanceTrend.Improving ? 'Trend: improving' : null,
    };
  }

  // Step 11: Moderate failure -> retry with concern
  if (isModerateFail(performance)) {
    let reasonText: string;
    if (trend === PerformanceTrend.Improving) {
      reasonText = `Same weight (${repSummary(performance)}) — trend improving`;
    } else if (isDecliningSets(performance)) {
      reasonText = `Declining reps (${repSummary(performance)}) — fatigue pattern`;
    } else {
      reasonText = `Same weight (${repSummary(performance)})`;
    }
    return {
      workingWeight: lastWeight,
      warmUpSets: calculateWarmUps(lastWeight, settings),
      lastWeight,
      adjustmentType:
        trend === PerformanceTrend.Improving
          ? WeightAdjustmentType.RetryTrendingUp
          : WeightAdjustmentType.RetryConcerned,
      consecutiveFailures,
      reason: reasonText,
      reasonDetail:
        consecutiveFailures > 0
          ? `Failures ${consecutiveFailures}/${failureThreshold}`
          : null,
    };
  }

  // Step 12: Fallback
  return {
    workingWeight: lastWeight,
    warmUpSets: calculateWarmUps(lastWeight, settings),
    lastWeight,
    adjustmentType: WeightAdjustmentType.RetryConcerned,
    consecutiveFailures,
    reason: 'Retry same weight',
    reasonDetail: null,
  };
}

// MARK: - Consecutive Failures

export function countConsecutiveFailures(
  _lift: LiftType,
  weight: number,
  history: ExerciseEntry[]
): number {
  let count = 0;
  for (const entry of history) {
    if (Math.abs(entry.workingWeight - weight) > 0.01) break;
    if (!isExerciseSuccess(entry)) {
      count++;
    } else {
      break;
    }
  }
  return count;
}

// MARK: - Warm-Up Calculator

export function calculateWarmUps(
  workingWeight: number,
  settings: AppSettings
): WarmUpSet[] {
  if (!settings.warmUpsEnabled) return [];
  if (workingWeight <= BARBELL_WEIGHT) return [];

  const warmUps: WarmUpSet[] = [];

  // Set 1: Empty bar x 5
  warmUps.push({
    id: crypto.randomUUID(),
    weight: BARBELL_WEIGHT,
    reps: 5,
    isBarOnly: true,
  });

  const percentages = [0.4, 0.6, 0.8];
  const repsAt = [5, 3, 2];

  for (let i = 0; i < percentages.length; i++) {
    const warmUpWeight = roundWeight(workingWeight * percentages[i]);

    if (warmUpWeight <= BARBELL_WEIGHT) continue;

    // Skip duplicates
    const last = warmUps[warmUps.length - 1];
    if (last && !last.isBarOnly && Math.abs(last.weight - warmUpWeight) < 0.01)
      continue;

    warmUps.push({
      id: crypto.randomUUID(),
      weight: warmUpWeight,
      reps: repsAt[i],
      isBarOnly: false,
    });
  }

  return warmUps;
}

// MARK: - Workout Type

export function getNextWorkoutType(
  history: WorkoutSession[]
): WorkoutType {
  const lastCompleted = history
    .filter((w) => w.isCompleted)
    .sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    )[0];

  if (!lastCompleted) return WorkoutType.A;
  return lastCompleted.workoutType === WorkoutType.A
    ? WorkoutType.B
    : WorkoutType.A;
}

// MARK: - Personal Records

export function personalRecord(
  lift: LiftType,
  history: WorkoutSession[]
): number | null {
  const weights = history
    .filter((w) => w.isCompleted)
    .flatMap((w) => w.exercises)
    .filter((e) => e.liftType === lift && isExerciseSuccess(e))
    .map((e) => e.workingWeight);

  return weights.length > 0 ? Math.max(...weights) : null;
}

/** Estimated 1RM using Epley formula: 1RM = weight * (1 + reps/30) */
export function estimated1RM(weight: number, reps = 5): number {
  if (reps <= 1) return weight;
  return weight * (1 + reps / 30);
}
