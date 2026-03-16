import { SetIndicator } from '../ui/SetIndicator';
import { Card } from '../ui/Card';
import { Divider } from '../ui/Divider';
import type { ExerciseEntry } from '../../types/workout';
import { SetType, getDisplayName, getCompletedSetsCount } from '../../types/workout';
import { formatWeightCompact } from '../../lib/weight-utils';
import { useSettingsStore } from '../../stores/settings-store';
import { formatWeight } from '../../types/settings';

interface ExerciseCardProps {
  exercise: ExerciseEntry;
  onCompleteSet: (setId: string, reps?: number) => void;
  onResetSet: (setId: string) => void;
  currentSetId: string | null;
}

export function ExerciseCard({
  exercise,
  onCompleteSet,
  onResetSet,
  currentSetId,
}: ExerciseCardProps) {
  const { settings } = useSettingsStore();
  const workSets = exercise.sets.filter((s) => s.type !== SetType.Warmup);
  const warmupSets = exercise.sets.filter((s) => s.type === SetType.Warmup);
  const completedCount = getCompletedSetsCount(exercise);
  const displayName = getDisplayName(exercise);

  return (
    <Card className="space-y-sm">
      {/* Header */}
      <div className="flex items-center gap-sm">
        <div className="w-[3px] h-8 bg-lift rounded-full" />
        <div className="flex-1">
          <div className="text-caption label-style text-txt-primary">
            {displayName.toUpperCase()}
          </div>
          <div className="text-micro text-txt-secondary">
            {exercise.targetSets} x {exercise.targetReps} @{' '}
            {formatWeight(exercise.workingWeight, settings.weightUnit)}
          </div>
        </div>
        <div className="text-right">
          <span className="font-mono text-body-lg font-bold text-txt-primary">
            {formatWeight(exercise.workingWeight, settings.weightUnit)}
          </span>
        </div>
      </div>

      {/* Warmup sets (if any) */}
      {warmupSets.length > 0 && (
        <>
          <div className="text-micro label-style text-txt-tertiary">WARMUP</div>
          <div className="flex gap-xs flex-wrap">
            {warmupSets.map((set) => {
              const state = set.isCompleted
                ? 'completed'
                : set.id === currentSetId
                  ? 'current'
                  : 'warmup';
              return (
                <SetIndicator
                  key={set.id}
                  label={`${formatWeightCompact(set.weight ?? 20)}`}
                  state={state}
                  onTap={() =>
                    set.isCompleted
                      ? onResetSet(set.id)
                      : onCompleteSet(set.id)
                  }
                />
              );
            })}
          </div>
          <Divider />
        </>
      )}

      {/* Work sets */}
      <div className="text-micro label-style text-txt-tertiary">
        WORK — {completedCount}/{exercise.targetSets}
      </div>
      <div className="flex gap-xs flex-wrap">
        {workSets.map((set) => {
          let state: 'upcoming' | 'current' | 'completed' | 'failed';
          if (set.isCompleted) {
            state = set.reps >= set.targetReps ? 'completed' : 'failed';
          } else if (set.id === currentSetId) {
            state = 'current';
          } else {
            state = 'upcoming';
          }

          return (
            <SetIndicator
              key={set.id}
              label={set.isCompleted ? `${set.reps}` : `${set.targetReps}`}
              state={state}
              onTap={() =>
                set.isCompleted
                  ? onResetSet(set.id)
                  : onCompleteSet(set.id)
              }
            />
          );
        })}
      </div>
    </Card>
  );
}
