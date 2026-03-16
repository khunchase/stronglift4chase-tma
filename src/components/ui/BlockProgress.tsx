interface BlockProgressProps {
  current: number;
  total: number;
}

export function BlockProgress({ current, total }: BlockProgressProps) {
  return (
    <div className="flex gap-xs">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`flex-1 h-2 rounded-sm transition-colors duration-quick ${
            i < current ? 'bg-accent' : 'bg-app-card-light'
          }`}
        />
      ))}
    </div>
  );
}
