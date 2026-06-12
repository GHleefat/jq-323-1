import { useEffect } from 'react';
import { useClipboardStore } from '../store/useClipboardStore';

export function useAutoCleanup() {
  const { cleanupOldItems, settings } = useClipboardStore();

  useEffect(() => {
    const interval = setInterval(() => {
      cleanupOldItems();
    }, 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, [cleanupOldItems, settings.cleanupDays, settings.maxItems]);
}
