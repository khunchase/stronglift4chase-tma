type SetState = 'upcoming' | 'current' | 'completed' | 'failed' | 'warmup';

interface SetIndicatorProps {
  label: string;
  state: SetState;
  onTap: () => void;
}

export function SetIndicator({ label, state, onTap }: SetIndicatorProps) {
  const bgColor = {
    upcoming: 'bg-app-card-light',
    current: 'bg-app-card-light border-med border-accent',
    completed: 'bg-semantic-success',
    failed: 'bg-semantic-error',
    warmup: 'bg-set-warmup/20',
  }[state];

  const textColor = {
    upcoming: 'text-txt-tertiary',
    current: 'text-accent',
    completed: 'text-white',
    failed: 'text-white',
    warmup: 'text-set-warmup',
  }[state];

  return (
    <button
      onClick={onTap}
      className={`w-[48px] h-[48px] rounded-sharp flex items-center justify-center
        ${bgColor} active:scale-95 transition-transform`}
    >
      {state === 'completed' ? (
        <svg
          className="w-5 h-5 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      ) : (
        <span className={`font-mono text-body-lg font-bold ${textColor}`}>
          {label}
        </span>
      )}
    </button>
  );
}
