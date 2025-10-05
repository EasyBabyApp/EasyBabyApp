import { Crown, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getTrialInfo } from '../lib/subscription';

interface PremiumBannerProps {
  onUpgrade: () => void;
}

export default function PremiumBanner({ onUpgrade }: PremiumBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [trialInfo, setTrialInfo] = useState<{ daysRemaining: number } | null>(null);

  useEffect(() => {
    loadTrialInfo();
  }, []);

  const loadTrialInfo = async () => {
    const info = await getTrialInfo();
    setTrialInfo(info);
  };

  if (dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-yellow-500/10 via-orange-500/10 to-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-full blur-2xl" />

      <button
        onClick={() => setDismissed(true)}
        className="absolute top-2 right-2 p-1 text-gray-400 hover:text-yellow-400 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-3 relative">
        <div className="p-2 bg-yellow-500/20 rounded-lg">
          <Crown className="w-5 h-5 text-yellow-400" />
        </div>

        <div className="flex-1">
          <h3 className="text-white font-semibold mb-1">
            {trialInfo ? `${trialInfo.daysRemaining} Days Left in Your Trial!` : 'Unlock Premium Features'}
          </h3>
          <p className="text-sm text-gray-300 mb-3">
            Get analytics, PDF exports, feeding reminders, and more with EasyBaby Premium
          </p>
          <button
            onClick={onUpgrade}
            className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-sm font-semibold rounded-lg hover:shadow-lg hover:shadow-yellow-500/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
          >
            Upgrade Now
          </button>
        </div>
      </div>
    </div>
  );
}
