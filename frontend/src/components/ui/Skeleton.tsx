import React from 'react';

export const ReviewSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Analyzing Python files">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-nb-surface-muted nb-border nb-shadow-sm" />
        ))}
      </div>
      <div className="bg-nb-surface nb-border nb-shadow-md p-6 space-y-4">
        <div className="h-8 w-56 bg-nb-surface-muted nb-border-2" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-64 bg-nb-surface-muted nb-border-2" />
          <div className="h-64 bg-nb-surface-muted nb-border-2" />
        </div>
      </div>
    </div>
  );
};
