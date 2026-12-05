import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  icon?: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  activeId,
  onChange,
  ariaLabel = 'View options',
}) => {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex flex-wrap gap-2"
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={[
              'inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider nb-border-2 cursor-pointer transition-all duration-100',
              isActive
                ? 'bg-nb-yellow text-nb-ink nb-shadow-sm -translate-x-0.5 -translate-y-0.5'
                : 'bg-nb-surface text-nb-text hover:bg-nb-surface-muted',
            ].join(' ')}
          >
            {item.icon && <span className="shrink-0">{item.icon}</span>}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={[
                  'px-1.5 py-0.5 text-[10px] font-bold border border-current',
                  isActive ? 'bg-nb-ink text-nb-yellow' : 'bg-nb-surface-muted text-nb-text',
                ].join(' ')}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
