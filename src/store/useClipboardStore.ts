import { create } from 'zustand';
import type { ClipboardRecord, Settings, FilterType } from '../types/clipboard';
import {
  getAllItems,
  addItem as dbAddItem,
  updateItem as dbUpdateItem,
  deleteItem as dbDeleteItem,
  clearAllItems as dbClearAllItems,
  getSettings,
  updateSettings as dbUpdateSettings,
  deleteOldItems,
} from '../utils/storage';
import { findDuplicate, generateId } from '../utils/deduplicator';
import { compressImage, base64ToBlob } from '../utils/imageCompressor';

interface ClipboardState {
  items: ClipboardRecord[];
  settings: Settings;
  filter: FilterType;
  searchQuery: string;
  copiedId: string | null;
  isLoading: boolean;
  isSettingsOpen: boolean;
  previewImage: string | null;

  loadItems: () => Promise<void>;
  loadSettings: () => Promise<void>;
  addTextItem: (text: string) => Promise<void>;
  addImageItem: (blob: Blob) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  copyToClipboard: (item: ClipboardRecord) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
  setFilter: (filter: FilterType) => void;
  setSearchQuery: (query: string) => void;
  updateSettings: (settings: Partial<Settings>) => Promise<void>;
  cleanupOldItems: () => Promise<number>;
  setCopiedId: (id: string | null) => void;
  setIsSettingsOpen: (open: boolean) => void;
  setPreviewImage: (image: string | null) => void;
  getFilteredItems: () => ClipboardRecord[];
}

export const useClipboardStore = create<ClipboardState>((set, get) => ({
  items: [],
  settings: {
    id: 'settings',
    maxItems: 500,
    cleanupDays: 7,
    autoCapture: true,
    imageQuality: 0.7,
  },
  filter: 'all',
  searchQuery: '',
  copiedId: null,
  isLoading: false,
  isSettingsOpen: false,
  previewImage: null,

  loadItems: async () => {
    set({ isLoading: true });
    try {
      const items = await getAllItems();
      set({ items });
    } finally {
      set({ isLoading: false });
    }
  },

  loadSettings: async () => {
    const settings = await getSettings();
    set({ settings });
  },

  addTextItem: async (text: string) => {
    if (!text.trim()) return;

    const { items } = get();
    const duplicate = findDuplicate(text, items);

    if (duplicate) {
      const updatedItem = { ...duplicate, timestamp: Date.now() };
      await dbUpdateItem(updatedItem);
      set((state) => ({
        items: state.items
          .map((i) => (i.id === duplicate.id ? updatedItem : i))
          .sort((a, b) => b.timestamp - a.timestamp),
      }));
      return;
    }

    const newItem: ClipboardRecord = {
      id: generateId(),
      type: 'text',
      content: text,
      isFavorite: false,
      timestamp: Date.now(),
      size: new Blob([text]).size,
      preview: text.slice(0, 100),
    };

    await dbAddItem(newItem);
    set((state) => ({
      items: [newItem, ...state.items],
    }));
  },

  addImageItem: async (blob: Blob) => {
    const { settings } = get();
    const compressed = await compressImage(blob, settings.imageQuality);

    const { items } = get();
    const duplicate = findDuplicate(compressed, items);

    if (duplicate) {
      const updatedItem = { ...duplicate, timestamp: Date.now() };
      await dbUpdateItem(updatedItem);
      set((state) => ({
        items: state.items
          .map((i) => (i.id === duplicate.id ? updatedItem : i))
          .sort((a, b) => b.timestamp - a.timestamp),
      }));
      return;
    }

    const newItem: ClipboardRecord = {
      id: generateId(),
      type: 'image',
      content: compressed,
      isFavorite: false,
      timestamp: Date.now(),
      size: blob.size,
      preview: '[图片]',
    };

    await dbAddItem(newItem);
    set((state) => ({
      items: [newItem, ...state.items],
    }));
  },

  toggleFavorite: async (id: string) => {
    const { items } = get();
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const updatedItem = { ...item, isFavorite: !item.isFavorite };
    await dbUpdateItem(updatedItem);
    set((state) => ({
      items: state.items.map((i) => (i.id === id ? updatedItem : i)),
    }));
  },

  copyToClipboard: async (item: ClipboardRecord) => {
    try {
      if (item.type === 'text') {
        await navigator.clipboard.writeText(item.content);
      } else {
        const blob = base64ToBlob(item.content);
        await navigator.clipboard.write([
          new (window as any).ClipboardItem({ [blob.type]: blob }),
        ]);
      }
      set({ copiedId: item.id });
      setTimeout(() => set({ copiedId: null }), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  },

  deleteItem: async (id: string) => {
    await dbDeleteItem(id);
    set((state) => ({
      items: state.items.filter((i) => i.id !== id),
    }));
  },

  clearAll: async () => {
    await dbClearAllItems();
    set({ items: [] });
  },

  setFilter: (filter) => set({ filter }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  updateSettings: async (newSettings) => {
    const { settings } = get();
    const updated = { ...settings, ...newSettings };
    await dbUpdateSettings(updated);
    set({ settings: updated });
  },

  cleanupOldItems: async () => {
    const { settings } = get();
    const deletedCount = await deleteOldItems(
      settings.cleanupDays,
      settings.maxItems
    );
    if (deletedCount > 0) {
      await get().loadItems();
    }
    return deletedCount;
  },

  setCopiedId: (id) => set({ copiedId: id }),

  setIsSettingsOpen: (open) => set({ isSettingsOpen: open }),

  setPreviewImage: (image) => set({ previewImage: image }),

  getFilteredItems: () => {
    const { items, filter, searchQuery } = get();
    let filtered = items;

    if (filter === 'text') {
      filtered = filtered.filter((i) => i.type === 'text');
    } else if (filter === 'image') {
      filtered = filtered.filter((i) => i.type === 'image');
    } else if (filter === 'favorite') {
      filtered = filtered.filter((i) => i.isFavorite);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.type === 'text' && i.content.toLowerCase().includes(query)
      );
    }

    return filtered;
  },
}));
