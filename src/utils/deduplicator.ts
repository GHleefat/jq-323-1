import type { ClipboardRecord } from '../types/clipboard';

export function generateContentHash(content: string): string {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

export function findDuplicate(
  newContent: string,
  items: ClipboardRecord[],
  checkRecent: number = 10
): ClipboardRecord | null {
  const recentItems = items.slice(0, checkRecent);
  const newHash = generateContentHash(newContent);

  for (const item of recentItems) {
    const existingHash = generateContentHash(item.content);
    if (existingHash === newHash) {
      return item;
    }
  }

  return null;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
