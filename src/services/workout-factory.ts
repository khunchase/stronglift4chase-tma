/**
 * Creates workout sessions and initializes exercise sets.
 * Ported from WorkoutSession init + ExerciseEntry.initializeSets().
 */

import {
  type WorkoutSession,
  type ExerciseEntry,
  type SetEntry,
  WorkoutType,
  SetType,
  LiftType,
  workoutLifts,
  liftConfig,
} from '../types/workout';
import type { AppSettings } from '../types/settings';
import { suggestWeight } from './progression-engine';
import { roundToNearest2_5, BARBELL_WEIGHT } from '../lib/weight-utils';

/** Create a new workout session with exercises and sets initialized */
export function createWorkoutSession(
  workoutType: WorkoutType,
  history: WorkoutSession[],
  settings: AppSettings
): WorkoutSession {
  const lifts = workoutLifts[workoutType];

  const exercises: ExerciseEntry[] = lifts.map((lift) => {
    const suggestion = suggestWeight(lift, history, settings);
    const exercise = createExercise(lift, suggestion.workingWeight);
    initializeSets(exercise, settings);
    return exercise;
  });

  return {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    workoutType,
    notes: '',
    isCompleted: false,
    updatedAt: new Date().toISOString(),
    exercises,
  };
}

function createExercise(
  lift: LiftType,
  workingWeight: number
): ExerciseEntry {
  const config = liftConfig[lift];
  return {
    id: crypto.randomUUID(),
    liftType: lift,
    workingWeight,
    targetSets: config.defaultSets,
    targetReps: config.defaultReps,
    isAccessory: false,
    accessoryName: '',
    sets: [],
  };
}

/** Initialize sets for an exercise including warmups — ported from ExerciseEntry.initializeSets() */
function initializeSets(exercise: ExerciseEntry, settings: AppSettings): void {
  if (exercise.sets.length > 0) return;

  const newSets: SetEntry[] = [];
  let currentIndex = 0;
  const barWeight = BARBELL_WEIGHT;

  // Warmup Logic
  if (settings.warmUpsEnabled && exercise.workingWeight > barWeight + 10) {
    // 1. Empty Bar: 2 sets of 5 reps
    newSets.push(createSet(currentIndex++, 0, 5, barWeight, SetType.Warmup));
    newSets.push(createSet(currentIndex++, 0, 5, barWeight, SetType.Warmup));

    const diff = exercise.workingWeight - barWeight;

    // 2. ~40% of difference (3 reps)
    if (diff >= 20) {
      const w40 = roundToNearest2_5(barWeight + diff * 0.4);
      newSets.push(createSet(currentIndex++, 0, 3, w40, SetType.Warmup));
    }

    // 3. ~60% of difference (3 reps)
    if (diff >= 30) {
      const w60 = roundToNearest2_5(barWeight + diff * 0.6);
      newSets.push(createSet(currentIndex++, 0, 3, w60, SetType.Warmup));
    }

    // 4. ~80% of difference (2 reps)
    if (diff >= 40) {
      const w80 = roundToNearest2_5(barWeight + diff * 0.8);
      newSets.push(createSet(currentIndex++, 0, 2, w80, SetType.Warmup));
    }
  }

  // Work Sets
  for (let i = 0; i < exercise.targetSets; i++) {
    newSets.push(
      createSet(
        currentIndex++,
        0,
        exercise.targetReps,
        exercise.workingWeight,
        SetType.Normal
      )
    );
  }

  exercise.sets = newSets;
}

function createSet(
  setIndex: number,
  reps: number,
  targetReps: number,
  weight: number,
  type: SetType
): SetEntry {
  return {
    id: crypto.randomUUID(),
    setIndex,
    reps,
    targetReps,
    isCompleted: false,
    completedAt: null,
    weight,
    type,
    restTimeAfter: null,
  };
}
