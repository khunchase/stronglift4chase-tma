import { AccentButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useWorkoutStore } from '../stores/workout-store';
import { useSettingsStore } from '../stores/settings-store';
import { useNavigationStore } from '../stores/navigation-store';
import { getNextWorkoutType, suggestWeight } from '../services/progression-engine';
import { createWorkoutSession } from '../services/workout-factory';
import { workoutLifts, liftConfig } from '../types/workout';
import { formatWeight } from '../types/settings';
import { formatWorkoutDate } from '../lib/date-utils';

export function WorkoutPage() {
  const { history, activeWorkout, startWorkout } = useWorkoutStore();
  const { settings } = useSettingsStore();
  const { pushPage } = useNavigationStore();

  const nextType = getNextWorkoutType(history);
  const lifts = workoutLifts[nextType];

  const handleStartWorkout = () => {
    const session = createWorkoutSession(nextType, history, settings);
    startWorkout(session);
    pushPage('active-workout');
  };

  const handleResumeWorkout = () => {
    pushPage('active-workout');
  };

  // Last workout info
  const lastWorkout = history[0];

  return (
    <div className="flex-1 overflow-y-auto p-md space-y-lg">
      {/* Header */}
      <div>
        <div className="text-micro label-style text-txt-secondary">
          STRONGLIFTS 5x5
        </div>
        <h1 className="text-headline-lg text-txt-primary mt-xs">
          {settings.userName ? `Hey, ${settings.userName}` : 'Ready to lift'}
        </h1>
      </div>

      {/* Resume active workout */}
      {activeWorkout && (
        <Card showBorder className="space-y-sm">
          <div className="text-micro label-style text-accent">
            WORKOUT IN PROGRESS
          </div>
          <div className="text-body-lg text-txt-primary font-semibold">
            Workout {activeWorkout.workoutType}
          </div>
          <AccentButton onClick={handleResumeWorkout}>
            Resume Workout
          </AccentButton>
        </Card>
      )}

      {/* Next workout preview */}
      {!activeWorkout && (
        <>
          <Card className="space-y-sm">
            <div className="text-micro label-style text-txt-tertiary">
              NEXT WORKOUT
            </div>
            <div className="text-headline-md text-txt-primary font-bold">
              Workout {nextType}
            </div>

            {/* Exercise preview */}
            <div className="space-y-xs">
              {lifts.map((lift) => {
                const suggestion = suggestWeight(lift, history, settings);
                const config = liftConfig[lift];
                return (
                  <div
                    key={lift}
                    className="flex items-center gap-sm py-xs"
                  >
                    <div className="w-[3px] h-6 bg-lift rounded-full" />
                    <div className="flex-1">
                      <div className="text-body-md text-txt-primary font-medium">
                        {lift}
                      </div>
                      <div className="text-micro text-txt-secondary">
                        {config.defaultSets} x {config.defaultReps} &middot;{' '}
                        {suggestion.reason}
                      </div>
                    </div>
                    <div className="font-mono text-body-lg font-bold text-txt-primary">
                      {formatWeight(suggestion.workingWeight, settings.weightUnit)}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <AccentButton onClick={handleStartWorkout}>
            Start Workout {nextType}
          </AccentButton>
        </>
      )}

      {/* Last workout summary */}
      {lastWorkout && (
        <Card className="space-y-xs">
          <div className="text-micro label-style text-txt-tertiary">
            LAST WORKOUT
          </div>
          <div className="flex justify-between items-center">
            <div>
              <div className="text-body-md text-txt-primary font-semibold">
                Workout {lastWorkout.workoutType}
              </div>
              <div className="text-micro text-txt-secondary">
                {formatWorkoutDate(lastWorkout.date)}
              </div>
            </div>
            <div
              className={`text-caption font-semibold ${
                lastWorkout.isCompleted ? 'text-semantic-success' : 'text-txt-tertiary'
              }`}
            >
              {lastWorkout.isCompleted ? 'COMPLETED' : 'INCOMPLETE'}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
