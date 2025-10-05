import { supabase } from './supabase';

export interface Reminder {
  reminder_id: string;
  user_id: string;
  baby_id?: string;
  reminder_type: 'feeding_interval' | 'custom';
  interval_minutes: number;
  enabled: boolean;
  last_triggered_at?: string;
  created_at: string;
  updated_at: string;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('Notifications not supported');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

export async function createReminder(
  babyId: string,
  intervalMinutes: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('reminders')
      .insert([{
        baby_id: babyId,
        reminder_type: 'feeding_interval',
        interval_minutes: intervalMinutes,
        enabled: true,
      }]);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create reminder',
    };
  }
}

export async function getReminders(babyId?: string): Promise<Reminder[]> {
  try {
    let query = supabase
      .from('reminders')
      .select('*')
      .order('created_at', { ascending: false });

    if (babyId) {
      query = query.eq('baby_id', babyId);
    }

    const { data, error } = await query;

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Failed to get reminders:', error);
    return [];
  }
}

export async function updateReminder(
  reminderId: string,
  updates: Partial<Reminder>
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('reminders')
      .update(updates)
      .eq('reminder_id', reminderId);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update reminder',
    };
  }
}

export async function deleteReminder(reminderId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('reminders')
      .delete()
      .eq('reminder_id', reminderId);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete reminder',
    };
  }
}

export function scheduleReminder(
  intervalMinutes: number,
  callback: () => void
): number {
  return window.setTimeout(callback, intervalMinutes * 60 * 1000);
}

export function showNotification(title: string, body: string, icon?: string): void {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: icon || '/Cropped.png',
      badge: '/Cropped.png',
      tag: 'feeding-reminder',
      requireInteraction: false,
    });
  }
}

export async function checkAndTriggerReminders(): Promise<void> {
  try {
    const reminders = await getReminders();
    const now = new Date();

    for (const reminder of reminders) {
      if (!reminder.enabled) continue;

      const lastTriggered = reminder.last_triggered_at
        ? new Date(reminder.last_triggered_at)
        : new Date(reminder.created_at);

      const minutesSinceLastTrigger =
        (now.getTime() - lastTriggered.getTime()) / (1000 * 60);

      if (minutesSinceLastTrigger >= reminder.interval_minutes) {
        const { data: baby } = await supabase
          .from('babies')
          .select('identifier')
          .eq('baby_id', reminder.baby_id)
          .maybeSingle();

        const babyName = baby?.identifier || 'Your baby';

        showNotification(
          'Feeding Reminder',
          `It's time to feed ${babyName}!`
        );

        await supabase
          .from('reminders')
          .update({ last_triggered_at: now.toISOString() })
          .eq('reminder_id', reminder.reminder_id);
      }
    }
  } catch (error) {
    console.error('Failed to check reminders:', error);
  }
}

let reminderInterval: NodeJS.Timeout | null = null;

export function startReminderService(): void {
  if (reminderInterval) return;

  checkAndTriggerReminders();

  reminderInterval = setInterval(() => {
    checkAndTriggerReminders();
  }, 60000);
}

export function stopReminderService(): void {
  if (reminderInterval) {
    clearInterval(reminderInterval);
    reminderInterval = null;
  }
}
