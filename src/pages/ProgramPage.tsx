import { Card } from '../components/ui/Card';
import { useWorkoutStore } from '../stores/workout-store';
import { formatWorkoutDate } from '../lib/date-utils';

export function ProgramPage() {
  const { history } = useWorkoutStore();
  const completed = history.filter((w) => w.isCompleted);

  return (
    <div className="flex-1 overflow-y-auto p-md space-y-lg">
      <div>
        <div className="text-micro label-style text-txt-secondary">
          HISTORY
        </div>
        <h1 className="text-headline-lg text-txt-primary mt-xs">
          Workout Log
        </h1>
      </div>

      {completed.length === 0 ? (
        <Card>
          <div className="text-center text-txt-tertiary py-xl">
            No workouts yet. Start your first workout!
          </div>
        </Card>
      ) : (
        <div className="space-y-sm">
          {completed.map((workout) => (
            <Card key={workout.id} className="space-y-xs">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-body-md text-txt-primary font-semibold">
                    Workout {workout.workoutType}
                  </div>
                  <div className="text-micro text-txt-secondary">
                    {formatWorkoutDate(workout.date)}
                  </div>
                </div>
                <div className="text-caption text-semantic-success font-semibold">
                  DONE
                </div>
              </div>
              <div className="flex gap-sm flex-wrap">
                {workout.exercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="text-micro text-txt-tertiary bg-app-card-light px-sm py-xs rounded-sharp"
                  >
                    {ex.liftType.split(' ')[0]}
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
