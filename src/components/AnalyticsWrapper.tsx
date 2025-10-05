import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase, type Baby } from '../lib/supabase';
import Analytics from './Analytics';
import SubscriptionManager from './SubscriptionManager';
import LoadingState from './LoadingState';

interface AnalyticsWrapperProps {
  onClose: () => void;
}

export default function AnalyticsWrapper({ onClose }: AnalyticsWrapperProps) {
  const [babies, setBabies] = useState<Baby[]>([]);
  const [selectedBaby, setSelectedBaby] = useState<Baby | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSubscription, setShowSubscription] = useState(false);

  useEffect(() => {
    loadBabies();
  }, []);

  const loadBabies = async () => {
    try {
      const { data, error } = await supabase
        .from('babies')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setBabies(data || []);
      if (data && data.length > 0) {
        setSelectedBaby(data[0]);
      }
    } catch (error) {
      console.error('Failed to load babies:', error);
    } finally {
      setLoading(false);
    }
  };

  if (showSubscription) {
    return <SubscriptionManager onClose={() => setShowSubscription(false)} />;
  }

  if (loading) {
    return <LoadingState fullScreen message="Loading analytics..." />;
  }

  if (babies.length === 0) {
    return (
      <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-md w-full border border-gray-700/50 shadow-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Analytics</h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-gray-300">
            Add a baby first to view analytics.
          </p>
        </div>
      </div>
    );
  }

  if (!selectedBaby) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-4xl w-full border border-gray-700/50 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-white">Analytics</h2>
            {babies.length > 1 && (
              <select
                value={selectedBaby.baby_id}
                onChange={(e) => {
                  const baby = babies.find((b) => b.baby_id === e.target.value);
                  if (baby) setSelectedBaby(baby);
                }}
                className="px-3 py-2 bg-gray-800/50 text-white rounded-lg border border-gray-700/50 focus:border-cyan-500/50 focus:outline-none"
              >
                {babies.map((baby) => (
                  <option key={baby.baby_id} value={baby.baby_id}>
                    {baby.identifier}
                  </option>
                ))}
              </select>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300 hover:scale-110 active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <Analytics
          baby={selectedBaby}
          onClose={onClose}
          onUpgrade={() => {
            setShowSubscription(true);
          }}
        />
      </div>
    </div>
  );
}
