import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import Auth from './components/Auth';
import BabySelector from './components/BabySelector';
import FeedingScreen from './components/FeedingScreen';
import Settings from './components/Settings';
import Onboarding from './components/Onboarding';
import Help from './components/Help';
import LoadingState from './components/LoadingState';
import { type Baby } from './lib/supabase';
import { Settings as SettingsIcon, HelpCircle } from 'lucide-react';
import { initializeI18n } from './lib/i18n';
import { initializeTelemetry } from './lib/telemetry';

function MainApp() {
  const { user, loading } = useAuth();
  const { themeColors } = useTheme();
  const [selectedBaby, setSelectedBaby] = useState<Baby | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    initializeI18n();
    initializeTelemetry();

    const hasCompletedOnboarding = localStorage.getItem('onboarding_completed');
    if (!hasCompletedOnboarding && user) {
      setShowOnboarding(true);
    }
  }, [user]);

  if (loading) {
    return <LoadingState fullScreen message="Loading EasyBaby..." />;
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <img
            src="/Cropped.png"
            alt="EasyBaby"
            className="h-16 w-auto object-contain drop-shadow-lg hover:scale-105 transition-transform duration-300"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHelp(true)}
              className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300 hover:scale-110 active:scale-95"
              style={{
                filter: 'drop-shadow(0 0 8px rgba(6, 182, 212, 0.3))'
              }}
              aria-label="Help"
            >
              <HelpCircle className="w-6 h-6" />
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-gray-400 hover:text-white transition-all duration-300 hover:scale-110 active:scale-95 hover:rotate-90 transform"
              style={{
                filter: 'drop-shadow(0 0 8px rgba(6, 182, 212, 0.3))'
              }}
              aria-label="Settings"
            >
              <SettingsIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <BabySelector
            selectedBaby={selectedBaby}
            onSelectBaby={setSelectedBaby}
          />

          {selectedBaby && <FeedingScreen baby={selectedBaby} />}
        </div>
      </div>

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      {showHelp && <Help onClose={() => setShowHelp(false)} />}
      {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <MainApp />
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
