import { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { exportAllData, exportToCSV, downloadFile, importFromJSON, deleteAllUserData } from '../lib/export';
import { getLastSyncTime } from '../lib/sync';
import { Download, Trash2, LogOut, X, Palette, Upload, FileJson, FileSpreadsheet, RefreshCw, Crown, BarChart3, Share2 } from 'lucide-react';
import AnalyticsWrapper from './AnalyticsWrapper';
import SubscriptionManager from './SubscriptionManager';

interface SettingsProps {
  onClose: () => void;
}

export default function Settings({ onClose }: SettingsProps) {
  const { signOut, user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastSync = getLastSyncTime();

  const handleExportJSON = async () => {
    setExporting(true);
    try {
      const jsonData = await exportAllData();
      const filename = `easybaby-export-${new Date().toISOString().split('T')[0]}.json`;
      downloadFile(jsonData, filename, 'application/json');
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export data');
    }
    setExporting(false);
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const csvData = await exportToCSV();
      const filename = `easybaby-export-${new Date().toISOString().split('T')[0]}.csv`;
      downloadFile(csvData, filename, 'text/csv');
    } catch (error) {
      console.error('CSV export failed:', error);
      alert('Failed to export CSV');
    }
    setExporting(false);
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const result = await importFromJSON(text);

      if (result.success) {
        alert('Data imported successfully! Refreshing...');
        window.location.reload();
      } else {
        alert(`Import failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Import failed:', error);
      alert('Failed to import data');
    }
    setImporting(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDeleteAllData = async () => {
    if (!confirm('DELETE ALL DATA? This cannot be undone!')) return;
    if (!confirm('Are you absolutely sure? All your feeding data will be permanently deleted.')) return;

    setDeleting(true);
    try {
      const result = await deleteAllUserData();
      if (result.success) {
        alert('All data deleted successfully');
        window.location.reload();
      } else {
        alert(`Delete failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete data');
    }
    setDeleting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-gray-900/40 backdrop-blur-xl rounded-2xl max-w-md w-full border border-gray-700/50 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
          <h2 className="text-xl font-semibold text-white">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300 hover:scale-110 active:scale-95 hover:rotate-90 transform"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-medium">
              <Palette className="w-5 h-5" />
              <span>Color Theme</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setTheme('warm')}
                className={`py-4 px-4 rounded-xl font-semibold transition-all duration-300 hover:scale-105 active:scale-95 transform ${
                  theme === 'warm'
                    ? 'bg-gradient-to-br from-orange-400 via-pink-400 to-yellow-400 text-white shadow-lg shadow-orange-500/30 scale-105'
                    : 'bg-gray-800/50 backdrop-blur-sm text-gray-300 hover:bg-gray-700/50 border border-gray-700/50'
                }`}
              >
                Warm Colors
              </button>
              <button
                onClick={() => setTheme('cool')}
                className={`py-4 px-4 rounded-xl font-semibold transition-all duration-300 hover:scale-105 active:scale-95 transform ${
                  theme === 'cool'
                    ? 'bg-gradient-to-br from-blue-400 via-cyan-400 to-teal-400 text-white shadow-lg shadow-cyan-500/30 scale-105'
                    : 'bg-gray-800/50 backdrop-blur-sm text-gray-300 hover:bg-gray-700/50 border border-gray-700/50'
                }`}
              >
                Cool Colors
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-500/10 via-cyan-500/10 to-blue-500/10 backdrop-blur-sm border border-cyan-500/20 rounded-xl p-4 hover:border-cyan-500/40 transition-colors duration-300">
            <p className="text-xs text-gray-300 leading-relaxed mb-2">
              <strong className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">Your Privacy</strong>
            </p>
            <p className="text-xs text-gray-400">
              Your feeding data is encrypted and private. We cannot view your entries.
              You have complete control over your data through export and delete options below.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowAnalytics(true)}
              className="py-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transform"
            >
              <BarChart3 className="w-5 h-5" />
              Analytics
            </button>
            <button
              onClick={() => setShowSubscription(true)}
              className="py-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-yellow-500/50 transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transform"
            >
              <Crown className="w-5 h-5" />
              Premium
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-gray-400">Signed in as:</p>
            <p className="text-white font-medium">{user?.email}</p>
            {lastSync && (
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <RefreshCw className="w-3 h-3" />
                Last synced: {new Date(lastSync).toLocaleString()}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm text-gray-400 font-medium">Export Data</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleExportJSON}
                disabled={exporting}
                className="py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transform"
              >
                <FileJson className="w-4 h-4" />
                JSON
              </button>
              <button
                onClick={handleExportCSV}
                disabled={exporting}
                className="py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transform"
              >
                <FileSpreadsheet className="w-4 h-4" />
                CSV
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-gray-400 font-medium">Import Data</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transform"
            >
              <Upload className="w-4 h-4" />
              {importing ? 'Importing...' : 'Import from JSON'}
            </button>
          </div>

          <button
            onClick={handleDeleteAllData}
            disabled={deleting}
            className="w-full py-3 bg-red-900/20 backdrop-blur-sm text-red-400 border border-red-500/30 font-medium rounded-xl hover:bg-red-900/30 hover:border-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transform"
          >
            <Trash2 className="w-4 h-4" />
            {deleting ? 'Deleting...' : 'Delete All Data'}
          </button>

          <button
            onClick={signOut}
            className="w-full py-3 bg-gray-800/50 backdrop-blur-sm text-white font-medium rounded-xl hover:bg-gray-700/50 transition-all duration-300 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transform"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {showSubscription && <SubscriptionManager onClose={() => setShowSubscription(false)} />}
      {showAnalytics && <AnalyticsWrapper onClose={() => setShowAnalytics(false)} />}
    </div>
  );
}