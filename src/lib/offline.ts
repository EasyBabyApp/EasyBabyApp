import { supabase } from './supabase';

const STORAGE_KEY = 'easybaby_offline_queue';
const CACHE_KEY = 'easybaby_cache';

interface QueuedAction {
  id: string;
  type: 'insert' | 'update' | 'delete';
  table: 'feed_entries' | 'babies';
  data: any;
  timestamp: number;
}

export function getOfflineQueue(): QueuedAction[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addToOfflineQueue(action: Omit<QueuedAction, 'id' | 'timestamp'>) {
  const queue = getOfflineQueue();
  const newAction: QueuedAction = {
    ...action,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };
  queue.push(newAction);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
}

export async function syncOfflineQueue(): Promise<boolean> {
  const queue = getOfflineQueue();
  if (queue.length === 0) return true;

  const failedActions: QueuedAction[] = [];

  for (const action of queue) {
    try {
      if (action.table === 'feed_entries') {
        if (action.type === 'insert') {
          await supabase.from('feed_entries').insert([action.data]);
        } else if (action.type === 'update') {
          await supabase.from('feed_entries').update(action.data).eq('entry_id', action.data.entry_id);
        } else if (action.type === 'delete') {
          await supabase.from('feed_entries').delete().eq('entry_id', action.data.entry_id);
        }
      }
    } catch (error) {
      console.error('Failed to sync action:', error);
      failedActions.push(action);
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(failedActions));
  return failedActions.length === 0;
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

export function isOnline(): boolean {
  return navigator.onLine;
}

window.addEventListener('online', () => {
  syncOfflineQueue();
});
