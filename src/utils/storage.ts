import { openDB, IDBPDatabase } from 'idb';
import type { ClipboardRecord, Settings } from '../types/clipboard';
import { defaultSettings } from '../types/clipboard';

const DB_NAME = 'clipboard-history-db';
const DB_VERSION = 1;
const ITEMS_STORE = 'clipboardItems';
const SETTINGS_STORE = 'settings';

let db: IDBPDatabase | null = null;

async function initDB(): Promise<IDBPDatabase> {
  if (db) return db;

  db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(ITEMS_STORE)) {
        const itemsStore = db.createObjectStore(ITEMS_STORE, { keyPath: 'id' });
        itemsStore.createIndex('timestamp', 'timestamp', { unique: false });
        itemsStore.createIndex('isFavorite', 'isFavorite', { unique: false });
        itemsStore.createIndex('type', 'type', { unique: false });
      }

      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        db.createObjectStore(SETTINGS_STORE, { keyPath: 'id' });
      }
    },
  });

  return db;
}

export async function addItem(item: ClipboardRecord): Promise<string> {
  const db = await initDB();
  return db.put(ITEMS_STORE, item) as Promise<string>;
}

export async function getItem(id: string): Promise<ClipboardRecord | undefined> {
  const db = await initDB();
  return db.get(ITEMS_STORE, id);
}

export async function getAllItems(): Promise<ClipboardRecord[]> {
  const db = await initDB();
  const items = await db.getAll(ITEMS_STORE);
  return items.sort((a, b) => b.timestamp - a.timestamp);
}

export async function updateItem(item: ClipboardRecord): Promise<string> {
  const db = await initDB();
  return db.put(ITEMS_STORE, item) as Promise<string>;
}

export async function deleteItem(id: string): Promise<void> {
  const db = await initDB();
  return db.delete(ITEMS_STORE, id);
}

export async function clearAllItems(): Promise<void> {
  const db = await initDB();
  return db.clear(ITEMS_STORE);
}

export async function getSettings(): Promise<Settings> {
  const db = await initDB();
  const settings = await db.get(SETTINGS_STORE, 'settings');
  return settings || defaultSettings;
}

export async function updateSettings(settings: Settings): Promise<string> {
  const db = await initDB();
  return db.put(SETTINGS_STORE, settings) as Promise<string>;
}

export async function deleteOldItems(days: number, maxItems: number): Promise<number> {
  const db = await initDB();
  const items = await getAllItems();
  const cutoffTime = Date.now() - days * 24 * 60 * 60 * 1000;
  let deletedCount = 0;

  const nonFavoriteItems = items.filter(item => !item.isFavorite);

  for (const item of nonFavoriteItems) {
    if (item.timestamp < cutoffTime) {
      await db.delete(ITEMS_STORE, item.id);
      deletedCount++;
    }
  }

  const remainingNonFavorites = nonFavoriteItems.filter(
    item => item.timestamp >= cutoffTime
  );

  if (remainingNonFavorites.length > maxItems) {
    const toDelete = remainingNonFavorites.slice(maxItems);
    for (const item of toDelete) {
      await db.delete(ITEMS_STORE, item.id);
      deletedCount++;
    }
  }

  return deletedCount;
}

export async function exportData(): Promise<string> {
  const items = await getAllItems();
  const settings = await getSettings();
  return JSON.stringify({ items, settings }, null, 2);
}

export async function importData(jsonStr: string): Promise<void> {
  const { items, settings } = JSON.parse(jsonStr);
  const db = await initDB();

  const tx = db.transaction([ITEMS_STORE, SETTINGS_STORE], 'readwrite');
  const itemsStore = tx.objectStore(ITEMS_STORE);
  for (const item of items) {
    itemsStore.put(item);
  }
  if (settings) {
    tx.objectStore(SETTINGS_STORE).put(settings);
  }
  await tx.done;
}
