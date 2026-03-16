import { useMemo } from 'react';
import { ExerciseCard } from '../components/workout/ExerciseCard';
import { RestTimerBar } from '../components/ui/RestTimerBar';
import { AccentButton, SecondaryButton } from '../components/ui/Button';
import { BlockProgress } from '../components/ui/BlockProgress';
import { Divider } from '../components/ui/Divider';
import { useWorkoutStore } from '../stores/workout-store';
import { useSettingsStore } from '../stores/settings-store';
import { useNavigationStore } from '../stores/navigation-store';
import { useRestTimer } from '../hooks/useRestTimer';
import { useHaptics } from '../hooks/useHaptics';
import { SetType, getSessionCompletedSets, getSessionTargetSets } from '../types/workout';
import type { ExerciseEntry } from '../types/workout';
import { liftConfig } from '../types/workout';

export function ActiveWorkoutPage() {
  const { activeWorkout, completeSet, resetSet, finishWorkout, cancelWorkout } =
    useWorkoutStore();
  const { settings } = useSettingsStore();
  const { goBack } = useNavigationStore();
  const restTimer = useRestTimer();
  const haptics = useHaptics();

  const completedSets = activeWorkout
    ? getSessionCompletedSets(activeWorkout)
    : 0;
  const targetSets = activeWorkout ? getSessionTargetSets(activeWorkout) : 0;

  // Find the next uncompleted set for each exercise
  const currentSetIds = useMemo(() => {
    if (!activeWorkout) return new Map<string, string>();
    const map = new Map<string, string>();
    for (const ex of activeWorkout.exercises) {
      const nextSet = ex.sets.find((s) => !s.isCompleted);
      if (nextSet) map.set(ex.id, nextSet.id);
    }
    return map;
  }, [activeWorkout]);

  if (!activeWorkout) {
    goBack();
    return null;
  }

  const handleCompleteSet = (exercise: ExerciseEntry, setId: string, reps?: number) => {
    completeSet(exercise.id, setId, reps);
    haptics.success();

    // Start rest timer for work sets
    const set = exercise.sets.find((s) => s.id === setId);
    if (set && set.type !== SetType.Warmup) {
      const restTime =
        set.restTimeAfter ??
        settings.lifts[exercise.liftType]?.restTime ??
        liftConfig[exercise.liftType].defaultRestTime;
      restTimer.start(restTime);
    }
  };

  const handleResetSet = (exerciseId: string, setId: string) => {
    resetSet(exerciseId, setId);
    haptics.light();
  };

  const handleFinish = () => {
    finishWorkout();
    haptics.success();
    goBack();
  };

  const handleCancel = () => {
    cancelWorkout();
    goBack();
  };

  const allComplete = completedSets >= targetSets;

  return (
    <div className="flex flex-col h-full bg-app-bg">
      {/* Header */}
      <div className="px-md pt-md pb-sm">
        <div className="flex items-center justify-between">
          <button
            onClick={handleCancel}
            className="text-txt-tertiary text-caption font-semibold"
          >
            CANCEL
          </button>
          <div className="text-headline-md font-bold text-txt-primary">
            Workout {activeWorkout.workoutType}
          </div>
          <div className="w-16" /> {/* spacer */}
        </div>

        {/* Progress bar */}
        <div className="mt-sm">
          <BlockProgress current={completedSets} total={targetSets} />
          <div className="text-micro text-txt-tertiary mt-xs text-center">
            {completedSets}/{targetSets} sets
          </div>
        </div>
      </div>

      <Divider />

      {/* Rest timer */}
      {restTimer.isRunning && (
        <RestTimerBar
          timeRemaining={restTimer.timeRemaining}
          totalTime={restTimer.totalTime}
          onAddTime={() => restTimer.addTime(30)}
          onSkip={() => restTimer.stop()}
        />
      )}

      {/* Exercise list */}
      <div className="flex-1 overflow-y-auto p-md space-y-sm">
        {activeWorkout.exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            currentSetId={currentSetIds.get(exercise.id) ?? null}
            onCompleteSet={(setId, reps) =>
              handleCompleteSet(exercise, setId, reps)
            }
            onResetSet={(setId) => handleResetSet(exercise.id, setId)}
          />
        ))}
      </div>

      {/* Bottom actions */}
      <div className="p-md border-t border-divider">
        {allComplete ? (
          <AccentButton onClick={handleFinish}>
            Finish Workout
          </AccentButton>
        ) : (
          <SecondaryButton onClick={handleFinish} className="w-full">
            Finish Early
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}
