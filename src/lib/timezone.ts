export function getUserTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function formatDateTimeWithTimezone(date: Date | string, timezone?: string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const tz = timezone || getUserTimezone();

  return dateObj.toLocaleString('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatTimeWithTimezone(date: Date | string, timezone?: string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const tz = timezone || getUserTimezone();

  return dateObj.toLocaleTimeString('en-US', {
    timeZone: tz,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateWithTimezone(date: Date | string, timezone?: string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const tz = timezone || getUserTimezone();

  return dateObj.toLocaleDateString('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function convertToUTC(date: Date): string {
  return date.toISOString();
}

export function convertFromUTC(utcString: string, timezone?: string): Date {
  return new Date(utcString);
}

export function getTimezoneOffset(timezone?: string): number {
  const tz = timezone || getUserTimezone();
  const date = new Date();

  const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
  const tzDate = new Date(date.toLocaleString('en-US', { timeZone: tz }));

  return (tzDate.getTime() - utcDate.getTime()) / (1000 * 60);
}

export function detectTimezoneChange(): { changed: boolean; oldTz: string | null; newTz: string } {
  const TIMEZONE_KEY = 'user_timezone';
  const currentTz = getUserTimezone();
  const storedTz = localStorage.getItem(TIMEZONE_KEY);

  if (storedTz && storedTz !== currentTz) {
    localStorage.setItem(TIMEZONE_KEY, currentTz);
    return { changed: true, oldTz: storedTz, newTz: currentTz };
  }

  if (!storedTz) {
    localStorage.setItem(TIMEZONE_KEY, currentTz);
  }

  return { changed: false, oldTz: storedTz, newTz: currentTz };
}

export function formatDuration(startTime: Date | string, endTime?: Date | string | null): string {
  const start = typeof startTime === 'string' ? new Date(startTime) : startTime;
  const end = endTime ? (typeof endTime === 'string' ? new Date(endTime) : endTime) : new Date();

  const durationMs = end.getTime() - start.getTime();
  const minutes = Math.floor(durationMs / 60000);
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }

  return `${minutes}m`;
}

export function getRelativeTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - dateObj.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return formatDateWithTimezone(dateObj);
}
