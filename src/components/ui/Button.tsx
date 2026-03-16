import type { ReactNode, ButtonHTMLAttributes } from 'react';

interface AccentButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  size?: 'large' | 'medium' | 'small';
}

export function AccentButton({
  children,
  size = 'large',
  className = '',
  ...props
}: AccentButtonProps) {
  const heights = {
    large: 'h-btn-lg text-body-lg',
    medium: 'h-btn-md text-body-md',
    small: 'h-btn-sm text-caption',
  };

  return (
    <button
      className={`w-full ${heights[size]} rounded-sharp font-semibold uppercase tracking-wide
        bg-gradient-to-b from-accent-light to-accent text-app-bg
        active:scale-[0.98] transition-transform duration-quick
        disabled:opacity-50 disabled:pointer-events-none ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface SecondaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function SecondaryButton({
  children,
  className = '',
  ...props
}: SecondaryButtonProps) {
  return (
    <button
      className={`px-md py-sm rounded-sharp font-semibold uppercase tracking-wide text-caption
        text-accent bg-accent/15
        active:scale-[0.98] transition-transform duration-quick ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
