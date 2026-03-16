import { Card } from '../components/ui/Card';
import { useSettingsStore } from '../stores/settings-store';
import { LIFT_TYPES, liftConfig } from '../types/workout';
import type { WeightUnit } from '../types/settings';

export function SettingsPage() {
  const { settings, updateSettings } = useSettingsStore();

  const toggleUnit = () => {
    const newUnit: WeightUnit = settings.weightUnit === 'kg' ? 'lb' : 'kg';
    updateSettings({ weightUnit: newUnit });
  };

  return (
    <div className="flex-1 overflow-y-auto p-md space-y-lg">
      <div>
        <div className="text-micro label-style text-txt-secondary">
          SETTINGS
        </div>
        <h1 className="text-headline-lg text-txt-primary mt-xs">Profile</h1>
      </div>

      {/* Name */}
      <Card className="space-y-sm">
        <div className="text-micro label-style text-txt-tertiary">NAME</div>
        <input
          type="text"
          value={settings.userName}
          onChange={(e) => updateSettings({ userName: e.target.value })}
          placeholder="Your name"
          className="w-full bg-app-card-light text-txt-primary text-body-md px-sm py-sm rounded-sharp outline-none focus:ring-1 focus:ring-accent"
        />
      </Card>

      {/* Weight Unit */}
      <Card className="space-y-sm">
        <div className="text-micro label-style text-txt-tertiary">
          WEIGHT UNIT
        </div>
        <button
          onClick={toggleUnit}
          className="flex items-center justify-between w-full py-xs"
        >
          <span className="text-body-md text-txt-primary">
            {settings.weightUnit === 'kg' ? 'Kilograms (kg)' : 'Pounds (lb)'}
          </span>
          <span className="text-caption text-accent font-semibold">TAP TO SWITCH</span>
        </button>
      </Card>

      {/* Warmups */}
      <Card className="space-y-sm">
        <div className="flex items-center justify-between">
          <div className="text-body-md text-txt-primary">Warmup Sets</div>
          <button
            onClick={() =>
              updateSettings({
                ...settings,
                warmUpsEnabled: !settings.warmUpsEnabled,
              })
            }
            className={`w-12 h-7 rounded-full transition-colors ${
              settings.warmUpsEnabled ? 'bg-accent' : 'bg-app-card-light'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform mx-1 ${
                settings.warmUpsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </Card>

      {/* Per-lift rest times */}
      <Card className="space-y-sm">
        <div className="text-micro label-style text-txt-tertiary">
          REST TIMES (SECONDS)
        </div>
        {LIFT_TYPES.map((lift) => (
          <div key={lift} className="flex items-center justify-between py-xs">
            <span className="text-body-md text-txt-primary">
              {liftConfig[lift].shortName}
            </span>
            <span className="font-mono text-body-md text-txt-secondary">
              {settings.lifts[lift].restTime}s
            </span>
          </div>
        ))}
      </Card>

      <div className="text-center text-micro text-txt-tertiary py-md">
        StrongLift4Chase TMA v0.1
      </div>
    </div>
  );
}
