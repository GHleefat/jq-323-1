export interface ClipboardRecord {
  id: string;
  type: 'text' | 'image';
  content: string;
  isFavorite: boolean;
  timestamp: number;
  size: number;
  preview: string;
}

export interface Settings {
  id: string;
  maxItems: number;
  cleanupDays: number;
  autoCapture: boolean;
  imageQuality: number;
}

export type FilterType = 'all' | 'text' | 'image' | 'favorite';

export const defaultSettings: Settings = {
  id: 'settings',
  maxItems: 500,
  cleanupDays: 7,
  autoCapture: true,
  imageQuality: 0.7,
};
