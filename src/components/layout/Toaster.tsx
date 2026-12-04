import { useEffect, useState } from 'react';
import { useFlowStore } from '../../store/useFlowStore';

export function Toaster() {
  const toast = useFlowStore((s) => s.toast);
  const [dismissedId, setDismissedId] = useState<number | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setDismissedId(toast.id), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="toaster" role="status" aria-live="polite">
      {toast && toast.id !== dismissedId && (
        <p className="toast" key={toast.id}>
          {toast.text}
        </p>
      )}
    </div>
  );
}
