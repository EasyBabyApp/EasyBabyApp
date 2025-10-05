import { useState, useEffect } from 'react';
import { supabase, type Baby, type FeedEntry } from '../lib/supabase';
import { useTheme } from '../contexts/ThemeContext';
import { Play, Square, Clock, CreditCard as Edit2, Trash2 } from 'lucide-react';

interface FeedingScreenProps {
  baby: Baby;
}

export default function FeedingScreen({ baby }: FeedingScreenProps) {
  const { getBabyColorByIndex, themeColors } = useTheme();
  const [activeEntry, setActiveEntry] = useState<FeedEntry | null>(null);
  const [entries, setEntries] = useState<FeedEntry[]>([]);
  const [notes, setNotes] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [editingEntry, setEditingEntry] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState('');

  const babyColor = getBabyColorByIndex(baby.color_index || 0);

  useEffect(() => {
    loadEntries();
    checkActiveEntry();
  }, [baby.baby_id]);

  useEffect(() => {
    if (activeEntry) {
      const interval = setInterval(() => {
        const start = new Date(activeEntry.start_time).getTime();
        const now = Date.now();
        setElapsedTime(Math.floor((now - start) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [activeEntry]);

  const checkActiveEntry = async () => {
    const { data, error } = await supabase
      .from('feed_entries')
      .select('*')
      .eq('baby_id', baby.baby_id)
      .is('end_time', null)
      .maybeSingle();

    if (!error && data) {
      setActiveEntry(data);
      setNotes(data.notes || '');
    } else {
      setActiveEntry(null);
    }
  };

  const loadEntries = async () => {
    const { data, error } = await supabase
      .from('feed_entries')
      .select('*')
      .eq('baby_id', baby.baby_id)
      .order('start_time', { ascending: false })
      .limit(20);

    if (!error && data) {
      setEntries(data);
    }
  };

  const handleStartFeed = async () => {
    const { data, error } = await supabase
      .from('feed_entries')
      .insert([{ baby_id: baby.baby_id, notes }])
      .select()
      .single();

    if (!error && data) {
      setActiveEntry(data);
      loadEntries();
    }
  };

  const handleEndFeed = async () => {
    if (!activeEntry) return;

    const { error } = await supabase
      .from('feed_entries')
      .update({ end_time: new Date().toISOString(), notes })
      .eq('entry_id', activeEntry.entry_id);

    if (!error) {
      setActiveEntry(null);
      setNotes('');
      setElapsedTime(0);
      loadEntries();
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!confirm('Delete this feed entry?')) return;

    const { error } = await supabase
      .from('feed_entries')
      .delete()
      .eq('entry_id', entryId);

    if (!error) {
      loadEntries();
    }
  };

  const handleUpdateEntry = async (entryId: string) => {
    const { error } = await supabase
      .from('feed_entries')
      .update({ notes: editNotes })
      .eq('entry_id', entryId);

    if (!error) {
      setEditingEntry(null);
      setEditNotes('');
      loadEntries();
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateDuration = (start: string, end: string | null) => {
    if (!end) return 'In progress';
    const duration = Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000);
    return formatDuration(duration);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-2" style={{ color: babyColor }}>
          {baby.identifier}
        </h1>
        {activeEntry && (
          <div
            className="flex items-center justify-center gap-2 animate-pulse"
            style={{ color: babyColor }}
          >
            <Clock className="w-5 h-5" />
            <span className="text-2xl font-mono">{formatDuration(elapsedTime)}</span>
          </div>
        )}
      </div>

      <div className="bg-gray-900/40 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-2xl hover:border-gray-600/50 transition-all duration-300">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add notes about this feeding session (optional)"
          className="w-full px-4 py-3 bg-black/50 backdrop-blur-sm border border-gray-700/50 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 mb-4 resize-none transition-all duration-300"
          rows={3}
        />

        {activeEntry ? (
          <button
            onClick={handleEndFeed}
            className="w-full py-6 bg-gradient-to-r from-red-500 to-red-600 text-white font-bold rounded-xl hover:shadow-2xl hover:shadow-red-500/50 transition-all duration-300 flex items-center justify-center gap-3 text-xl hover:scale-[1.02] active:scale-[0.98] transform"
          >
            <Square className="w-6 h-6" />
            End Feed
          </button>
        ) : (
          <button
            onClick={handleStartFeed}
            style={{
              background: `linear-gradient(135deg, ${themeColors.primary}, ${themeColors.secondary})`,
              boxShadow: `0 10px 25px ${themeColors.glow}`,
            }}
            className="w-full py-6 text-white font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 text-xl transform"
          >
            <Play className="w-6 h-6" />
            Start Feed
          </button>
        )}
      </div>

      <div className="bg-gray-900/40 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 shadow-2xl hover:border-gray-600/50 transition-all duration-300">
        <h2 className="text-lg font-semibold text-white mb-4">Recent Feeds</h2>
        {entries.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No feed entries yet</p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div
                key={entry.entry_id}
                style={{ borderLeftColor: babyColor, borderLeftWidth: '4px' }}
                className="bg-black/50 backdrop-blur-sm border border-gray-800/50 rounded-xl p-4 hover:border-gray-700/50 transition-all duration-300 hover:scale-[1.01] transform"
              >
                {editingEntry === entry.entry_id ? (
                  <div className="space-y-3">
                    <textarea
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded text-white text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-300"
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateEntry(entry.entry_id)}
                        style={{ backgroundColor: babyColor }}
                        className="flex-1 py-2 text-white text-sm font-bold rounded hover:opacity-90 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] transform"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingEntry(null)}
                        className="px-4 py-2 bg-gray-800/50 backdrop-blur-sm text-white text-sm font-medium rounded hover:bg-gray-700/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] transform"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="text-white font-medium">
                          {formatTime(entry.start_time)}
                        </div>
                        <div className="text-gray-400 text-sm">
                          Duration: {calculateDuration(entry.start_time, entry.end_time)}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingEntry(entry.entry_id);
                            setEditNotes(entry.notes || '');
                          }}
                          className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300 hover:scale-110 active:scale-95 transform"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEntry(entry.entry_id)}
                          className="p-2 text-gray-400 hover:text-red-400 transition-all duration-300 hover:scale-110 active:scale-95 transform"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {entry.notes && (
                      <p className="text-gray-300 text-sm">{entry.notes}</p>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
