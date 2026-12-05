import React from 'react';
import { CheckCircle2, AlertTriangle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'fixed bottom-5 right-5 z-50 max-w-sm flex items-center gap-3 px-4 py-3 nb-border nb-shadow-md',
        isError ? 'bg-nb-coral text-nb-ink' : 'bg-nb-mint text-nb-ink',
      ].join(' ')}
    >
      {isError ? (
        <AlertTriangle className="w-5 h-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
      )}
      <p className="font-mono text-xs font-bold uppercase tracking-wide flex-1">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1 hover:bg-black/10 cursor-pointer"
      >
        <X className="w-4 h-4" strokeWidth={2.5} />
      </button>
    </div>
  );
};
