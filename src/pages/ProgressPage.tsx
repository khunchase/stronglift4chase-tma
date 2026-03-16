import { Card } from '../components/ui/Card';
import { useWorkoutStore } from '../stores/workout-store';
import { useSettingsStore } from '../stores/settings-store';
import { LIFT_TYPES } from '../types/workout';
import { formatWeight } from '../types/settings';
import { personalRecord, estimated1RM } from '../services/progression-engine';

export function ProgressPage() {
  const { history } = useWorkoutStore();
  const { settings } = useSettingsStore();

  return (
    <div className="flex-1 overflow-y-auto p-md space-y-lg">
      <div>
        <div className="text-micro label-style text-txt-secondary">
          PROGRESS
        </div>
        <h1 className="text-headline-lg text-txt-primary mt-xs">Your Lifts</h1>
      </div>

      {/* PR Cards */}
      <div className="space-y-sm">
        {LIFT_TYPES.map((lift) => {
          const pr = personalRecord(lift, history);
          const e1rm = pr ? estimated1RM(pr) : null;
          const lastSession = history.find((w) =>
            w.exercises.some((e) => e.liftType === lift)
          );
          const lastWeight = lastSession?.exercises.find(
            (e) => e.liftType === lift
          )?.workingWeight;

          return (
            <Card key={lift} className="space-y-xs">
              <div className="flex items-center gap-sm">
                <div className="w-[3px] h-8 bg-lift rounded-full" />
                <div className="flex-1">
                  <div className="text-body-md text-txt-primary font-semibold">
                    {lift}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-sm">
                <div>
                  <div className="text-micro label-style text-txt-tertiary">
                    CURRENT
                  </div>
                  <div className="font-mono text-body-lg font-bold text-txt-primary">
                    {lastWeight
                      ? formatWeight(lastWeight, settings.weightUnit)
                      : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-micro label-style text-txt-tertiary">
                    PR
                  </div>
                  <div className="font-mono text-body-lg font-bold text-accent">
                    {pr
                      ? formatWeight(pr, settings.weightUnit)
                      : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-micro label-style text-txt-tertiary">
                    EST 1RM
                  </div>
                  <div className="font-mono text-body-lg font-bold text-txt-secondary">
                    {e1rm
                      ? formatWeight(Math.round(e1rm), settings.weightUnit)
                      : '—'}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Stats summary */}
      <Card className="space-y-xs">
        <div className="text-micro label-style text-txt-tertiary">
          TOTAL STATS
        </div>
        <div className="grid grid-cols-2 gap-sm">
          <div>
            <div className="font-mono text-display-sm text-accent font-bold">
              {history.filter((w) => w.isCompleted).length}
            </div>
            <div className="text-micro text-txt-secondary">
              Workouts completed
            </div>
          </div>
          <div>
            <div className="font-mono text-display-sm text-txt-primary font-bold">
              {history.length}
            </div>
            <div className="text-micro text-txt-secondary">Total sessions</div>
          </div>
        </div>
      </Card>
    </div>
  );
}
