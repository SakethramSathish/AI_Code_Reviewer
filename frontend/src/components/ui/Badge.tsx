import React from 'react';

type BadgeVariant = 'default' | 'yellow' | 'mint' | 'coral' | 'ink' | 'muted';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-nb-surface text-nb-text',
  yellow: 'bg-nb-yellow text-nb-ink',
  mint: 'bg-nb-mint text-nb-ink',
  coral: 'bg-nb-coral text-nb-ink',
  ink: 'bg-nb-text text-nb-bg',
  muted: 'bg-nb-surface-muted text-nb-text',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  className = '',
  children,
  ...props
}) => {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono font-bold uppercase tracking-wider nb-border-2',
        BADGE_CLASSES[variant],
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </span>
  );
};
