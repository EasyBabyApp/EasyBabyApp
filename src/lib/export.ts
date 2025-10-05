import { supabase } from './supabase';

interface ExportData {
  version: string;
  exportedAt: string;
  timezone: string;
  babies: any[];
  feedEntries: any[];
}

export async function exportAllData(): Promise<string> {
  const { data: babies } = await supabase
    .from('babies')
    .select('*')
    .eq('is_deleted', false)
    .order('created_at', { ascending: true });

  const { data: feedEntries } = await supabase
    .from('feed_entries')
    .select('*')
    .eq('is_deleted', false)
    .order('start_time', { ascending: false });

  const exportData: ExportData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    babies: babies || [],
    feedEntries: feedEntries || [],
  };

  return JSON.stringify(exportData, null, 2);
}

export async function exportToCSV(): Promise<string> {
  const { data: babies } = await supabase
    .from('babies')
    .select('*')
    .eq('is_deleted', false);

  const { data: feedEntries } = await supabase
    .from('feed_entries')
    .select('*, babies(identifier)')
    .eq('is_deleted', false)
    .order('start_time', { ascending: false });

  if (!feedEntries) return '';

  const headers = ['Baby Name', 'Start Time', 'End Time', 'Duration (minutes)', 'Notes', 'Date'];
  const rows = feedEntries.map(entry => {
    const startTime = new Date(entry.start_time);
    const endTime = entry.end_time ? new Date(entry.end_time) : null;
    const duration = endTime
      ? Math.round((endTime.getTime() - startTime.getTime()) / 60000)
      : 'Ongoing';

    const babyName = (entry.babies as any)?.identifier || 'Unknown';

    return [
      escapeCsvValue(babyName),
      escapeCsvValue(startTime.toLocaleString()),
      escapeCsvValue(endTime?.toLocaleString() || 'Ongoing'),
      duration,
      escapeCsvValue(entry.notes || ''),
      escapeCsvValue(startTime.toLocaleDateString()),
    ];
  });

  const csv = [headers, ...rows]
    .map(row => row.join(','))
    .join('\n');

  return csv;
}

function escapeCsvValue(value: string | number): string {
  if (typeof value === 'number') return value.toString();
  if (!value) return '';

  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function importFromJSON(jsonString: string): Promise<{ success: boolean; error?: string }> {
  try {
    const data: ExportData = JSON.parse(jsonString);

    if (!data.version || !data.babies || !data.feedEntries) {
      return { success: false, error: 'Invalid export file format' };
    }

    const babyIdMap = new Map<string, string>();

    for (const baby of data.babies) {
      const oldId = baby.baby_id;
      const { baby_id, version, last_synced_at, is_deleted, ...babyData } = baby;

      const { data: newBaby, error } = await supabase
        .from('babies')
        .insert([babyData])
        .select()
        .single();

      if (error) {
        console.error('Error importing baby:', error);
        continue;
      }

      if (newBaby) {
        babyIdMap.set(oldId, newBaby.baby_id);
      }
    }

    for (const entry of data.feedEntries) {
      const { entry_id, version, last_synced_at, is_deleted, ...entryData } = entry;

      const newBabyId = babyIdMap.get(entry.baby_id);
      if (!newBabyId) {
        console.warn('Skipping entry with unknown baby_id:', entry.baby_id);
        continue;
      }

      const { error } = await supabase
        .from('feed_entries')
        .insert([{ ...entryData, baby_id: newBabyId }]);

      if (error) {
        console.error('Error importing feed entry:', error);
      }
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function deleteAllUserData(): Promise<{ success: boolean; error?: string }> {
  try {
    const { error: feedError } = await supabase
      .from('feed_entries')
      .update({ is_deleted: true })
      .neq('entry_id', '00000000-0000-0000-0000-000000000000');

    if (feedError) throw feedError;

    const { error: babyError } = await supabase
      .from('babies')
      .update({ is_deleted: true })
      .neq('baby_id', '00000000-0000-0000-0000-000000000000');

    if (babyError) throw babyError;

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
