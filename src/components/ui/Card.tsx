import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  showBorder?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', showBorder, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-app-card rounded-sharp p-md ${
        showBorder ? 'border-thick border-border-accent' : ''
      } ${onClick ? 'cursor-pointer active:scale-[0.98] transition-transform' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
