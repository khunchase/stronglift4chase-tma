// Types ported from Swift models: WorkoutSession, ExerciseEntry, SetEntry, LiftType, WorkoutType

export const LiftType = {
  Squat: 'Squat',
  BenchPress: 'Bench Press',
  BarbellRow: 'Barbell Row',
  OverheadPress: 'Overhead Press',
  Deadlift: 'Deadlift',
} as const;
export type LiftType = (typeof LiftType)[keyof typeof LiftType];

export const LIFT_TYPES = Object.values(LiftType);

export const liftConfig: Record<
  LiftType,
  {
    isUpperBody: boolean;
    defaultSets: number;
    defaultReps: number;
    defaultRestTime: number;
    defaultStartingWeight: number;
    defaultIncrement: number;
    shortName: string;
  }
> = {
  [LiftType.Squat]: {
    isUpperBody: false,
    defaultSets: 5,
    defaultReps: 5,
    defaultRestTime: 180,
    defaultStartingWeight: 20,
    defaultIncrement: 5,
    shortName: 'SQ',
  },
  [LiftType.BenchPress]: {
    isUpperBody: true,
    defaultSets: 5,
    defaultReps: 5,
    defaultRestTime: 90,
    defaultStartingWeight: 20,
    defaultIncrement: 2.5,
    shortName: 'BP',
  },
  [LiftType.BarbellRow]: {
    isUpperBody: true,
    defaultSets: 5,
    defaultReps: 5,
    defaultRestTime: 90,
    defaultStartingWeight: 30,
    defaultIncrement: 2.5,
    shortName: 'ROW',
  },
  [LiftType.OverheadPress]: {
    isUpperBody: true,
    defaultSets: 5,
    defaultReps: 5,
    defaultRestTime: 90,
    defaultStartingWeight: 20,
    defaultIncrement: 2.5,
    shortName: 'OHP',
  },
  [LiftType.Deadlift]: {
    isUpperBody: false,
    defaultSets: 1,
    defaultReps: 5,
    defaultRestTime: 180,
    defaultStartingWeight: 40,
    defaultIncrement: 5,
    shortName: 'DL',
  },
};

export const WorkoutType = {
  A: 'A',
  B: 'B',
  C: 'C',
} as const;
export type WorkoutType = (typeof WorkoutType)[keyof typeof WorkoutType];

export const workoutLifts: Record<WorkoutType, LiftType[]> = {
  [WorkoutType.A]: [LiftType.Squat, LiftType.BenchPress, LiftType.BarbellRow],
  [WorkoutType.B]: [
    LiftType.Squat,
    LiftType.OverheadPress,
    LiftType.Deadlift,
  ],
  [WorkoutType.C]: [],
};

export function nextWorkoutType(current: WorkoutType): WorkoutType {
  return current === WorkoutType.A ? WorkoutType.B : WorkoutType.A;
}

export const SetType = {
  Normal: 'normal',
  Warmup: 'warmup',
  Failure: 'failure',
  Drop: 'drop',
} as const;
export type SetType = (typeof SetType)[keyof typeof SetType];

export interface SetEntry {
  id: string;
  setIndex: number;
  reps: number;
  targetReps: number;
  isCompleted: boolean;
  completedAt: string | null;
  weight: number | null; // null = use exercise working weight
  type: SetType;
  restTimeAfter: number | null;
}

export interface ExerciseEntry {
  id: string;
  liftType: LiftType;
  workingWeight: number;
  targetSets: number;
  targetReps: number;
  isAccessory: boolean;
  accessoryName: string;
  sets: SetEntry[];
}

export interface WorkoutSession {
  id: string;
  date: string; // ISO string
  workoutType: WorkoutType;
  notes: string;
  isCompleted: boolean;
  updatedAt: string;
  exercises: ExerciseEntry[];
}

// Computed helpers

export function getDisplayName(exercise: ExerciseEntry): string {
  return exercise.accessoryName || exercise.liftType;
}

export function getCompletedSetsCount(exercise: ExerciseEntry): number {
  return exercise.sets.filter((s) => s.isCompleted && s.type !== SetType.Warmup)
    .length;
}

export function isExerciseComplete(exercise: ExerciseEntry): boolean {
  return getCompletedSetsCount(exercise) >= exercise.targetSets;
}

export function isExerciseSuccess(exercise: ExerciseEntry): boolean {
  const completedWorkSets = exercise.sets.filter(
    (s) => s.isCompleted && s.type !== SetType.Warmup
  );
  if (completedWorkSets.length < exercise.targetSets) return false;
  return completedWorkSets.every((s) => s.reps >= exercise.targetReps);
}

export function getCompletedVolume(exercise: ExerciseEntry): number {
  return exercise.sets
    .filter((s) => s.isCompleted)
    .reduce((total, set) => {
      const weight = set.weight ?? exercise.workingWeight;
      return total + weight * set.reps;
    }, 0);
}

export function getTotalVolume(session: WorkoutSession): number {
  return session.exercises.reduce(
    (total, ex) => total + getCompletedVolume(ex),
    0
  );
}

export function getCoreExercises(session: WorkoutSession): ExerciseEntry[] {
  return session.exercises.filter((e) => !e.isAccessory);
}

export function isWorkoutSuccess(session: WorkoutSession): boolean {
  return getCoreExercises(session).every(isExerciseSuccess);
}

export function getSessionCompletedSets(session: WorkoutSession): number {
  return session.exercises.reduce(
    (sum, ex) => sum + getCompletedSetsCount(ex),
    0
  );
}

export function getSessionTargetSets(session: WorkoutSession): number {
  return session.exercises.reduce((sum, ex) => sum + ex.targetSets, 0);
}
