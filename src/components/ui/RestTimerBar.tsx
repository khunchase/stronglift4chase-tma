import { formatTime } from '../../lib/weight-utils';

interface RestTimerBarProps {
  timeRemaining: number;
  totalTime: number;
  onAddTime: () => void;
  onSkip: () => void;
}

export function RestTimerBar({
  timeRemaining,
  totalTime,
  onAddTime,
  onSkip,
}: RestTimerBarProps) {
  const progress = totalTime > 0 ? (totalTime - timeRemaining) / totalTime : 0;
  const isAlmostDone = timeRemaining <= 10;

  return (
    <div className="flex items-center gap-md p-md bg-app-card">
      {/* Timer visual + time */}
      <div className="flex items-center gap-sm">
        <div className="relative w-11 h-11">
          <svg className="w-11 h-11 -rotate-90" viewBox="0 0 44 44">
            <rect
              x="2"
              y="2"
              width="40"
              height="40"
              rx="4"
              fill="none"
              stroke="#2A2A2D"
              strokeWidth="3"
            />
            <rect
              x="2"
              y="2"
              width="40"
              height="40"
              rx="4"
              fill="none"
              stroke="#00E676"
              strokeWidth="3"
              strokeDasharray={`${progress * 160} 160`}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-accent"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6l4 2M12 2a10 10 0 100 20 10 10 0 000-20z"
              />
            </svg>
          </div>
        </div>

        <div>
          <div className="text-micro label-style text-txt-secondary">
            RESTING
          </div>
          <div
            className={`font-mono text-headline-md font-bold ${
              isAlmostDone ? 'text-accent' : 'text-txt-primary'
            }`}
          >
            {formatTime(timeRemaining)}
          </div>
        </div>
      </div>

      <div className="flex-1" />

      {/* Controls */}
      <div className="flex gap-sm">
        <button
          onClick={onAddTime}
          className="px-md py-2.5 bg-app-card-light rounded-sharp text-caption font-semibold text-txt-primary active:scale-95 transition-transform"
        >
          +30s
        </button>
        <button
          onClick={onSkip}
          className="px-lg py-2.5 bg-accent rounded-sharp text-caption font-semibold text-white active:scale-95 transition-transform"
        >
          SKIP
        </button>
      </div>
    </div>
  );
}
