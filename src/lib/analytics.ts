import { supabase } from './supabase';

export interface FeedingStats {
  totalFeedings: number;
  averageDuration: number;
  totalDuration: number;
  shortestFeeding: number;
  longestFeeding: number;
  feedingsPerDay: number;
  averageInterval: number;
}

export interface DailyStats {
  date: string;
  count: number;
  totalDuration: number;
  averageDuration: number;
}

export interface WeeklyPattern {
  dayOfWeek: string;
  count: number;
  averageDuration: number;
}

export interface HourlyPattern {
  hour: number;
  count: number;
}

export async function getFeedingStats(
  babyId: string,
  startDate?: Date,
  endDate?: Date
): Promise<FeedingStats | null> {
  try {
    let query = supabase
      .from('feed_entries')
      .select('start_time, end_time')
      .eq('baby_id', babyId)
      .eq('is_deleted', false)
      .not('end_time', 'is', null);

    if (startDate) {
      query = query.gte('start_time', startDate.toISOString());
    }
    if (endDate) {
      query = query.lte('start_time', endDate.toISOString());
    }

    const { data, error } = await query;

    if (error) throw error;
    if (!data || data.length === 0) return null;

    const durations = data.map(entry => {
      const start = new Date(entry.start_time).getTime();
      const end = new Date(entry.end_time!).getTime();
      return (end - start) / 60000;
    });

    const intervals: number[] = [];
    const sortedData = [...data].sort((a, b) =>
      new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    );

    for (let i = 1; i < sortedData.length; i++) {
      const prev = new Date(sortedData[i - 1].start_time).getTime();
      const curr = new Date(sortedData[i].start_time).getTime();
      intervals.push((curr - prev) / 60000);
    }

    const totalDuration = durations.reduce((sum, d) => sum + d, 0);
    const averageDuration = totalDuration / durations.length;
    const averageInterval = intervals.length > 0
      ? intervals.reduce((sum, i) => sum + i, 0) / intervals.length
      : 0;

    const dateRange = endDate && startDate
      ? (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      : 30;

    return {
      totalFeedings: data.length,
      averageDuration: Math.round(averageDuration),
      totalDuration: Math.round(totalDuration),
      shortestFeeding: Math.round(Math.min(...durations)),
      longestFeeding: Math.round(Math.max(...durations)),
      feedingsPerDay: Math.round((data.length / dateRange) * 10) / 10,
      averageInterval: Math.round(averageInterval),
    };
  } catch (error) {
    console.error('Failed to get feeding stats:', error);
    return null;
  }
}

export async function getDailyStats(
  babyId: string,
  days: number = 30
): Promise<DailyStats[]> {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('feed_entries')
      .select('start_time, end_time')
      .eq('baby_id', babyId)
      .eq('is_deleted', false)
      .gte('start_time', startDate.toISOString())
      .not('end_time', 'is', null);

    if (error) throw error;
    if (!data) return [];

    const dailyMap = new Map<string, { count: number; totalDuration: number }>();

    data.forEach(entry => {
      const date = new Date(entry.start_time).toISOString().split('T')[0];
      const duration = (new Date(entry.end_time!).getTime() - new Date(entry.start_time).getTime()) / 60000;

      const existing = dailyMap.get(date) || { count: 0, totalDuration: 0 };
      dailyMap.set(date, {
        count: existing.count + 1,
        totalDuration: existing.totalDuration + duration,
      });
    });

    const result: DailyStats[] = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const stats = dailyMap.get(dateStr) || { count: 0, totalDuration: 0 };
      result.unshift({
        date: dateStr,
        count: stats.count,
        totalDuration: Math.round(stats.totalDuration),
        averageDuration: stats.count > 0 ? Math.round(stats.totalDuration / stats.count) : 0,
      });
    }

    return result;
  } catch (error) {
    console.error('Failed to get daily stats:', error);
    return [];
  }
}

export async function getWeeklyPattern(babyId: string): Promise<WeeklyPattern[]> {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 28);

    const { data, error } = await supabase
      .from('feed_entries')
      .select('start_time, end_time')
      .eq('baby_id', babyId)
      .eq('is_deleted', false)
      .gte('start_time', startDate.toISOString())
      .not('end_time', 'is', null);

    if (error) throw error;
    if (!data) return [];

    const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weeklyMap = new Map<number, { count: number; totalDuration: number }>();

    data.forEach(entry => {
      const dayOfWeek = new Date(entry.start_time).getDay();
      const duration = (new Date(entry.end_time!).getTime() - new Date(entry.start_time).getTime()) / 60000;

      const existing = weeklyMap.get(dayOfWeek) || { count: 0, totalDuration: 0 };
      weeklyMap.set(dayOfWeek, {
        count: existing.count + 1,
        totalDuration: existing.totalDuration + duration,
      });
    });

    return weekDays.map((day, index) => {
      const stats = weeklyMap.get(index) || { count: 0, totalDuration: 0 };
      return {
        dayOfWeek: day,
        count: stats.count,
        averageDuration: stats.count > 0 ? Math.round(stats.totalDuration / stats.count) : 0,
      };
    });
  } catch (error) {
    console.error('Failed to get weekly pattern:', error);
    return [];
  }
}

export async function getHourlyPattern(babyId: string): Promise<HourlyPattern[]> {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const { data, error } = await supabase
      .from('feed_entries')
      .select('start_time')
      .eq('baby_id', babyId)
      .eq('is_deleted', false)
      .gte('start_time', startDate.toISOString());

    if (error) throw error;
    if (!data) return [];

    const hourlyMap = new Map<number, number>();

    data.forEach(entry => {
      const hour = new Date(entry.start_time).getHours();
      hourlyMap.set(hour, (hourlyMap.get(hour) || 0) + 1);
    });

    return Array.from({ length: 24 }, (_, hour) => ({
      hour,
      count: hourlyMap.get(hour) || 0,
    }));
  } catch (error) {
    console.error('Failed to get hourly pattern:', error);
    return [];
  }
}

export function generatePDFContent(
  babyName: string,
  stats: FeedingStats,
  dailyStats: DailyStats[]
): string {
  const lines: string[] = [];

  lines.push('EASYBABY FEEDING REPORT');
  lines.push('='.repeat(50));
  lines.push('');
  lines.push(`Baby: ${babyName}`);
  lines.push(`Generated: ${new Date().toLocaleDateString()}`);
  lines.push('');
  lines.push('SUMMARY STATISTICS');
  lines.push('-'.repeat(50));
  lines.push(`Total Feedings: ${stats.totalFeedings}`);
  lines.push(`Average Duration: ${stats.averageDuration} minutes`);
  lines.push(`Total Duration: ${stats.totalDuration} minutes`);
  lines.push(`Shortest Feeding: ${stats.shortestFeeding} minutes`);
  lines.push(`Longest Feeding: ${stats.longestFeeding} minutes`);
  lines.push(`Feedings Per Day: ${stats.feedingsPerDay}`);
  lines.push(`Average Interval: ${stats.averageInterval} minutes`);
  lines.push('');
  lines.push('DAILY BREAKDOWN');
  lines.push('-'.repeat(50));

  dailyStats.forEach(day => {
    if (day.count > 0) {
      lines.push(
        `${day.date}: ${day.count} feedings, ` +
        `${day.totalDuration} min total, ` +
        `${day.averageDuration} min avg`
      );
    }
  });

  return lines.join('\n');
}
