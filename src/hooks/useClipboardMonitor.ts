import { useEffect, useCallback } from 'react';
import { useClipboardStore } from '../store/useClipboardStore';

export function useClipboardMonitor() {
  const { addTextItem, addImageItem, settings, loadItems, loadSettings, cleanupOldItems } =
    useClipboardStore();

  const handleCopy = useCallback(async () => {
    if (!settings.autoCapture) return;

    try {
      const clipboardItems = await navigator.clipboard.read();

      for (const item of clipboardItems) {
        if (item.types.includes('text/plain')) {
          const blob = await item.getType('text/plain');
          const text = await blob.text();
          if (text.trim()) {
            await addTextItem(text);
          }
        } else if (item.types.some((t) => t.startsWith('image/'))) {
          const imageType = item.types.find((t) => t.startsWith('image/'));
          if (imageType) {
            const blob = await item.getType(imageType);
            await addImageItem(blob);
          }
        }
      }
    } catch (error) {
      console.debug('Clipboard read failed:', error);
    }
  }, [settings.autoCapture, addTextItem, addImageItem]);

  const manualCapture = useCallback(async () => {
    try {
      const clipboardItems = await navigator.clipboard.read();

      for (const item of clipboardItems) {
        if (item.types.includes('text/plain')) {
          const blob = await item.getType('text/plain');
          const text = await blob.text();
          if (text.trim()) {
            await addTextItem(text);
            return;
          }
        }
      }

      for (const item of clipboardItems) {
        const imageType = item.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          await addImageItem(blob);
          return;
        }
      }
    } catch (error) {
      console.error('Manual capture failed:', error);
    }
  }, [addTextItem, addImageItem]);

  useEffect(() => {
    loadItems();
    loadSettings().then(() => {
      cleanupOldItems();
    });

    document.addEventListener('copy', handleCopy);
    document.addEventListener('cut', handleCopy);

    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('cut', handleCopy);
    };
  }, [loadItems, loadSettings, cleanupOldItems, handleCopy]);

  return { manualCapture };
}
