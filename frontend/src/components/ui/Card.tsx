import React from 'react';

type CardVariant = 'default' | 'muted' | 'yellow' | 'mint' | 'coral';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const VARIANT_BG: Record<CardVariant, string> = {
  default: 'bg-nb-surface text-nb-text',
  muted: 'bg-nb-surface-muted text-nb-text',
  yellow: 'bg-nb-yellow text-nb-ink',
  mint: 'bg-nb-mint text-nb-ink',
  coral: 'bg-nb-coral text-nb-ink',
};

const SHADOW_CLASS: Record<NonNullable<CardProps['shadow']>, string> = {
  none: '',
  sm: 'nb-shadow-sm',
  md: 'nb-shadow-md',
  lg: 'nb-shadow-lg',
};

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  shadow = 'md',
  interactive = false,
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={[
        'nb-border',
        VARIANT_BG[variant],
        SHADOW_CLASS[shadow],
        interactive ? 'nb-interactive' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  );
};
