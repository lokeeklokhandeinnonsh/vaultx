import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface VaultDB extends DBSchema {
  vault_items: {
    key: string;
    value: {
      id: string;
      vault_id: string;
      type: string;
      payload: string;
      updated_at: string;
      sync_status: 'synced' | 'pending_insert' | 'pending_update' | 'pending_delete';
    };
    indexes: {
      'by-vault': string;
      'by-sync-status': string;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<VaultDB>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<VaultDB>('vaultx-offline-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('vault_items')) {
          const store = db.createObjectStore('vault_items', { keyPath: 'id' });
          store.createIndex('by-vault', 'vault_id');
          store.createIndex('by-sync-status', 'sync_status');
        }
      },
    });
  }
  return dbPromise;
}

export async function saveItemsLocally(items: any[]) {
  const db = await getDB();
  const tx = db.transaction('vault_items', 'readwrite');
  for (const item of items) {
    tx.store.put({
      ...item,
      sync_status: 'synced'
    });
  }
  await tx.done;
}

export async function getLocalItems(vault_id: string) {
  const db = await getDB();
  return db.getAllFromIndex('vault_items', 'by-vault', vault_id);
}

export async function queueLocalUpdate(item: any, isNew = false) {
  const db = await getDB();
  await db.put('vault_items', {
    ...item,
    sync_status: isNew ? 'pending_insert' : 'pending_update',
    updated_at: new Date().toISOString(),
  });
}

export async function queueLocalDelete(id: string, vault_id: string) {
  const db = await getDB();
  const item = await db.get('vault_items', id);
  if (item) {
    if (item.sync_status === 'pending_insert') {
      await db.delete('vault_items', id);
    } else {
      item.sync_status = 'pending_delete';
      item.updated_at = new Date().toISOString();
      await db.put('vault_items', item);
    }
  }
}

export async function getPendingSyncItems() {
  const db = await getDB();
  const tx = db.transaction('vault_items', 'readonly');
  const store = tx.objectStore('vault_items');
  const allItems = await store.getAll();
  return allItems.filter(item => item.sync_status !== 'synced');
}

export async function markAsSynced(id: string) {
  const db = await getDB();
  const item = await db.get('vault_items', id);
  if (item) {
    if (item.sync_status === 'pending_delete') {
      await db.delete('vault_items', id);
    } else {
      item.sync_status = 'synced';
      await db.put('vault_items', item);
    }
  }
}
