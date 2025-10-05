import { supabase } from './supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

type RealtimeCallback = (payload: any) => void;

let feedEntriesChannel: RealtimeChannel | null = null;
let babiesChannel: RealtimeChannel | null = null;

export function subscribeToFeedEntries(
  babyId: string,
  onInsert: RealtimeCallback,
  onUpdate: RealtimeCallback,
  onDelete: RealtimeCallback
): void {
  if (feedEntriesChannel) {
    supabase.removeChannel(feedEntriesChannel);
  }

  feedEntriesChannel = supabase
    .channel('feed_entries_changes')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'feed_entries',
        filter: `baby_id=eq.${babyId}`,
      },
      (payload) => {
        console.log('Feed entry inserted:', payload);
        onInsert(payload.new);
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'feed_entries',
        filter: `baby_id=eq.${babyId}`,
      },
      (payload) => {
        console.log('Feed entry updated:', payload);
        onUpdate(payload.new);
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: 'feed_entries',
        filter: `baby_id=eq.${babyId}`,
      },
      (payload) => {
        console.log('Feed entry deleted:', payload);
        onDelete(payload.old);
      }
    )
    .subscribe();
}

export function subscribeToBabies(
  userId: string,
  onInsert: RealtimeCallback,
  onUpdate: RealtimeCallback,
  onDelete: RealtimeCallback
): void {
  if (babiesChannel) {
    supabase.removeChannel(babiesChannel);
  }

  babiesChannel = supabase
    .channel('babies_changes')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'babies',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        console.log('Baby inserted:', payload);
        onInsert(payload.new);
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'babies',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        console.log('Baby updated:', payload);
        onUpdate(payload.new);
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'DELETE',
        schema: 'public',
        table: 'babies',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        console.log('Baby deleted:', payload);
        onDelete(payload.old);
      }
    )
    .subscribe();
}

export function unsubscribeFromFeedEntries(): void {
  if (feedEntriesChannel) {
    supabase.removeChannel(feedEntriesChannel);
    feedEntriesChannel = null;
  }
}

export function unsubscribeFromBabies(): void {
  if (babiesChannel) {
    supabase.removeChannel(babiesChannel);
    babiesChannel = null;
  }
}

export function unsubscribeAll(): void {
  unsubscribeFromFeedEntries();
  unsubscribeFromBabies();
}

export function triggerHapticFeedback(type: 'light' | 'medium' | 'heavy' = 'light'): void {
  if ('vibrate' in navigator) {
    const patterns = {
      light: 10,
      medium: 20,
      heavy: 30,
    };
    navigator.vibrate(patterns[type]);
  }
}

export function triggerSuccessFeedback(): void {
  triggerHapticFeedback('light');
}

export function triggerErrorFeedback(): void {
  if ('vibrate' in navigator) {
    navigator.vibrate([50, 50, 50]);
  }
}
