import { supabase } from './supabase';

const STORAGE_KEY = 'easybaby_offline_queue';
const CACHE_KEY = 'easybaby_cache';
const LAST_SYNC_KEY = 'easybaby_last_sync';
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

interface QueuedAction {
  id: string;
  type: 'insert' | 'update' | 'delete';
  table: 'feed_entries' | 'babies';
  data: any;
  timestamp: number;
  retryCount?: number;
  version?: number;
}

interface SyncResult {
  success: boolean;
  syncedCount: number;
  failedCount: number;
  conflicts: ConflictInfo[];
}

interface ConflictInfo {
  id: string;
  table: string;
  localVersion: number;
  serverVersion: number;
  resolution: 'server_wins' | 'local_wins' | 'manual_required';
}

export function getOfflineQueue(): QueuedAction[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addToOfflineQueue(action: Omit<QueuedAction, 'id' | 'timestamp' | 'retryCount'>) {
  const queue = getOfflineQueue();
  const newAction: QueuedAction = {
    ...action,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    retryCount: 0,
  };
  queue.push(newAction);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
}

export function clearOfflineQueue() {
  localStorage.removeItem(STORAGE_KEY);
}

async function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function handleConflict(
  action: QueuedAction,
  serverData: any
): Promise<{ shouldRetry: boolean; resolution: ConflictInfo }> {
  const localVersion = action.version || 1;
  const serverVersion = serverData?.version || 1;

  if (serverVersion > localVersion) {
    return {
      shouldRetry: false,
      resolution: {
        id: action.id,
        table: action.table,
        localVersion,
        serverVersion,
        resolution: 'server_wins',
      },
    };
  }

  return {
    shouldRetry: true,
    resolution: {
      id: action.id,
      table: action.table,
      localVersion,
      serverVersion,
      resolution: 'local_wins',
    },
  };
}

export async function syncOfflineQueue(): Promise<SyncResult> {
  const queue = getOfflineQueue();
  if (queue.length === 0) {
    return { success: true, syncedCount: 0, failedCount: 0, conflicts: [] };
  }

  const failedActions: QueuedAction[] = [];
  const conflicts: ConflictInfo[] = [];
  let syncedCount = 0;

  for (const action of queue) {
    const retryCount = action.retryCount || 0;

    if (retryCount >= MAX_RETRIES) {
      console.error(`Max retries exceeded for action ${action.id}`);
      failedActions.push(action);
      continue;
    }

    try {
      if (action.table === 'feed_entries') {
        if (action.type === 'insert') {
          const { error } = await supabase.from('feed_entries').insert([{
            ...action.data,
            last_synced_at: new Date().toISOString(),
          }]);

          if (error) throw error;
        } else if (action.type === 'update') {
          const { data: serverData } = await supabase
            .from('feed_entries')
            .select('version, updated_at')
            .eq('entry_id', action.data.entry_id)
            .maybeSingle();

          if (serverData) {
            const conflict = await handleConflict(action, serverData);

            if (conflict.shouldRetry) {
              const { error } = await supabase
                .from('feed_entries')
                .update({
                  ...action.data,
                  last_synced_at: new Date().toISOString(),
                })
                .eq('entry_id', action.data.entry_id);

              if (error) throw error;
            } else {
              conflicts.push(conflict.resolution);
            }
          } else {
            const { error } = await supabase
              .from('feed_entries')
              .update({
                ...action.data,
                last_synced_at: new Date().toISOString(),
              })
              .eq('entry_id', action.data.entry_id);

            if (error) throw error;
          }
        } else if (action.type === 'delete') {
          const { error } = await supabase
            .from('feed_entries')
            .update({ is_deleted: true, last_synced_at: new Date().toISOString() })
            .eq('entry_id', action.data.entry_id);

          if (error) throw error;
        }
      } else if (action.table === 'babies') {
        if (action.type === 'insert') {
          const { error } = await supabase.from('babies').insert([{
            ...action.data,
            last_synced_at: new Date().toISOString(),
          }]);

          if (error) throw error;
        } else if (action.type === 'update') {
          const { error } = await supabase
            .from('babies')
            .update({
              ...action.data,
              last_synced_at: new Date().toISOString(),
            })
            .eq('baby_id', action.data.baby_id);

          if (error) throw error;
        } else if (action.type === 'delete') {
          const { error } = await supabase
            .from('babies')
            .update({ is_deleted: true, last_synced_at: new Date().toISOString() })
            .eq('baby_id', action.data.baby_id);

          if (error) throw error;
        }
      }

      syncedCount++;
    } catch (error) {
      console.error(`Failed to sync action ${action.id}, retry ${retryCount + 1}/${MAX_RETRIES}:`, error);

      failedActions.push({
        ...action,
        retryCount: retryCount + 1,
      });

      if (retryCount < MAX_RETRIES - 1) {
        await delay(RETRY_DELAY * (retryCount + 1));
      }
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(failedActions));

  if (syncedCount > 0) {
    localStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
  }

  return {
    success: failedActions.length === 0,
    syncedCount,
    failedCount: failedActions.length,
    conflicts,
  };
}

export async function pullServerChanges(lastSyncTime?: string): Promise<void> {
  const lastSync = lastSyncTime || localStorage.getItem(LAST_SYNC_KEY) || new Date(0).toISOString();

  try {
    const { data: babies } = await supabase
      .from('babies')
      .select('*')
      .gt('updated_at', lastSync)
      .eq('is_deleted', false);

    if (babies) {
      cacheData('babies', babies);
    }

    const { data: feedEntries } = await supabase
      .from('feed_entries')
      .select('*')
      .gt('updated_at', lastSync)
      .eq('is_deleted', false);

    if (feedEntries) {
      cacheData('feed_entries', feedEntries);
    }

    localStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
  } catch (error) {
    console.error('Failed to pull server changes:', error);
  }
}

export async function fullSync(): Promise<SyncResult> {
  const pushResult = await syncOfflineQueue();
  await pullServerChanges();
  return pushResult;
}

export function cacheData(key: string, data: any) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    cache[key] = {
      data,
      timestamp: Date.now(),
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.error('Failed to cache data:', error);
  }
}

export function getCachedData(key: string, maxAge: number = 5 * 60 * 1000): any | null {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    const cached = cache[key];
    if (cached && Date.now() - cached.timestamp < maxAge) {
      return cached.data;
    }
  } catch (error) {
    console.error('Failed to get cached data:', error);
  }
  return null;
}

export function clearCache() {
  localStorage.removeItem(CACHE_KEY);
  localStorage.removeItem(LAST_SYNC_KEY);
}

export function isOnline(): boolean {
  return navigator.onLine;
}

export function getLastSyncTime(): string | null {
  return localStorage.getItem(LAST_SYNC_KEY);
}

let syncInterval: NodeJS.Timeout | null = null;

export function startAutoSync(intervalMs: number = 60000) {
  if (syncInterval) {
    clearInterval(syncInterval);
  }

  syncInterval = setInterval(async () => {
    if (isOnline()) {
      await fullSync();
    }
  }, intervalMs);
}

export function stopAutoSync() {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
}

window.addEventListener('online', async () => {
  console.log('Connection restored, syncing...');
  await fullSync();
});

window.addEventListener('offline', () => {
  console.log('Connection lost, entering offline mode');
});
