import { useState, useEffect } from 'react';
import { X, TrendingUp, Clock, BarChart3, Calendar, Download, Crown } from 'lucide-react';
import { type Baby } from '../lib/supabase';
import { getFeedingStats, getDailyStats, getWeeklyPattern, generatePDFContent, type FeedingStats, type DailyStats } from '../lib/analytics';
import { hasPremiumAccess, trackFeatureUsage } from '../lib/subscription';
import { downloadFile } from '../lib/export';

interface AnalyticsProps {
  baby: Baby;
  onClose: () => void;
  onUpgrade: () => void;
}

export default function Analytics({ baby, onClose, onUpgrade }: AnalyticsProps) {
  const [stats, setStats] = useState<FeedingStats | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [days, setDays] = useState(7);

  useEffect(() => {
    loadData();
  }, [baby.baby_id, days]);

  const loadData = async () => {
    setLoading(true);
    const premium = await hasPremiumAccess();
    setIsPremium(premium);

    if (!premium) {
      setLoading(false);
      return;
    }

    await trackFeatureUsage('analytics');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const [feedingStats, daily] = await Promise.all([
      getFeedingStats(baby.baby_id, startDate),
      getDailyStats(baby.baby_id, days),
    ]);

    setStats(feedingStats);
    setDailyStats(daily);
    setLoading(false);
  };

  const handleExportPDF = () => {
    if (!stats) return;

    const content = generatePDFContent(baby.identifier || 'Baby', stats, dailyStats);
    const filename = `feeding-report-${baby.identifier || 'baby'}-${new Date().toISOString().split('T')[0]}.txt`;
    downloadFile(content, filename, 'text/plain');
    trackFeatureUsage('pdf_export');
  };

  if (!isPremium) {
    return (
      <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-lg w-full border border-yellow-500/30 shadow-2xl">
          <div className="p-8 space-y-6 text-center">
            <div className="flex justify-center">
              <div className="p-4 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-full">
                <Crown className="w-16 h-16 text-yellow-400" />
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Premium Feature</h2>
              <p className="text-gray-300">
                Analytics and insights are available with EasyBaby Premium
              </p>
            </div>

            <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-xl p-4 text-left">
              <p className="text-sm text-gray-300 mb-3">
                <strong className="text-yellow-400">Unlock with Premium:</strong>
              </p>
              <ul className="text-sm text-gray-400 space-y-2">
                <li className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-yellow-400" />
                  Detailed feeding statistics
                </li>
                <li className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-yellow-400" />
                  Daily and weekly patterns
                </li>
                <li className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-yellow-400" />
                  PDF export reports
                </li>
                <li className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-yellow-400" />
                  Historical trends
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <button
                onClick={onUpgrade}
                className="w-full py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-yellow-500/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                Upgrade to Premium
              </button>
              <button
                onClick={onClose}
                className="w-full py-3 bg-gray-800/50 text-gray-300 font-medium rounded-xl hover:bg-gray-700/50 transition-all duration-300"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-4xl w-full border border-cyan-500/30 shadow-2xl my-8">
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            <h2 className="text-2xl font-bold text-white">
              Analytics - {baby.identifier || 'Baby'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300 hover:scale-110 active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex gap-2">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  days === d
                    ? 'bg-cyan-500 text-white'
                    : 'bg-gray-800/50 text-gray-400 hover:bg-gray-700/50'
                }`}
              >
                {d} Days
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading analytics...</div>
          ) : stats ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-cyan-400 mb-2">
                    <BarChart3 className="w-5 h-5" />
                    <p className="text-sm font-medium">Total Feedings</p>
                  </div>
                  <p className="text-3xl font-bold text-white">{stats.totalFeedings}</p>
                </div>

                <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-green-400 mb-2">
                    <Clock className="w-5 h-5" />
                    <p className="text-sm font-medium">Avg Duration</p>
                  </div>
                  <p className="text-3xl font-bold text-white">{stats.averageDuration}m</p>
                </div>

                <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-purple-400 mb-2">
                    <Calendar className="w-5 h-5" />
                    <p className="text-sm font-medium">Per Day</p>
                  </div>
                  <p className="text-3xl font-bold text-white">{stats.feedingsPerDay}</p>
                </div>

                <div className="bg-gradient-to-br from-orange-500/10 to-yellow-500/10 border border-orange-500/30 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-orange-400 mb-2">
                    <TrendingUp className="w-5 h-5" />
                    <p className="text-sm font-medium">Avg Interval</p>
                  </div>
                  <p className="text-3xl font-bold text-white">{stats.averageInterval}m</p>
                </div>
              </div>

              <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                <h3 className="text-lg font-semibold text-white mb-4">Daily Breakdown</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {dailyStats.map((day) => (
                    <div
                      key={day.date}
                      className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg"
                    >
                      <span className="text-gray-300 text-sm">
                        {new Date(day.date).toLocaleDateString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <div className="flex gap-4 text-sm">
                        <span className="text-cyan-400">{day.count} feeds</span>
                        <span className="text-gray-400">{day.averageDuration}m avg</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleExportPDF}
                className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Download className="w-5 h-5" />
                Export Report
              </button>
            </>
          ) : (
            <div className="text-center py-12 text-gray-400">
              No feeding data available for this period
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
