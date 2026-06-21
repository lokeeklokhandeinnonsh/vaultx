import { getPendingSyncItems, markAsSynced, saveItemsLocally } from './db';

/**
 * Background Sync Engine
 * Reconciles local IndexedDB changes with the Supabase backend.
 */
export async function syncVaultItems() {
  if (!navigator.onLine) {
    console.log('Offline: Sync deferred.');
    return;
  }

  const pendingItems = await getPendingSyncItems();
  
  if (pendingItems.length === 0) {
    console.log('Sync: No pending local changes.');
    return;
  }

  for (const item of pendingItems) {
    try {
      if (item.sync_status === 'pending_insert') {
        const res = await fetch('/api/v1/vault/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
        if (res.ok) await markAsSynced(item.id);
      } 
      else if (item.sync_status === 'pending_update') {
        const res = await fetch(`/api/v1/vault/items/${item.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
        if (res.ok) await markAsSynced(item.id);
      }
      else if (item.sync_status === 'pending_delete') {
        const res = await fetch(`/api/v1/vault/items/${item.id}`, {
          method: 'DELETE'
        });
        if (res.ok || res.status === 404) await markAsSynced(item.id);
      }
    } catch (err) {
      console.error(`Sync failed for item ${item.id}`, err);
    }
  }
}

/**
 * Fetch remote updates and save locally
 */
export async function fetchRemoteItems() {
  if (!navigator.onLine) return;
  
  try {
    const res = await fetch('/api/v1/vault/items');
    if (res.ok) {
      const { items } = await res.json();
      await saveItemsLocally(items);
    }
  } catch (err) {
    console.error('Failed to fetch remote items', err);
  }
}
