import { useState, useEffect } from 'react';
import { X, Crown, Check, Zap, AlertCircle } from 'lucide-react';
import {
  getCurrentSubscription,
  upgradeToPremium,
  cancelSubscription,
  reactivateSubscription,
  getTrialInfo,
  PRICING_PLANS,
  type Subscription,
} from '../lib/subscription';

interface SubscriptionManagerProps {
  onClose: () => void;
}

export default function SubscriptionManager({ onClose }: SubscriptionManagerProps) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [trialInfo, setTrialInfo] = useState<{ isTrialing: boolean; daysRemaining: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    setLoading(true);
    const [sub, trial] = await Promise.all([
      getCurrentSubscription(),
      getTrialInfo(),
    ]);
    setSubscription(sub);
    setTrialInfo(trial);
    setLoading(false);
  };

  const handleUpgrade = async (tier: 'premium_monthly' | 'premium_yearly') => {
    setActionLoading(true);
    const result = await upgradeToPremium(tier);

    if (result.success) {
      await loadSubscription();
    } else {
      alert(result.error || 'Failed to upgrade');
    }

    setActionLoading(false);
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You\'ll lose access to premium features at the end of your billing period.')) {
      return;
    }

    setActionLoading(true);
    const result = await cancelSubscription();

    if (result.success) {
      await loadSubscription();
      alert('Subscription canceled. You\'ll have access until the end of your billing period.');
    } else {
      alert(result.error || 'Failed to cancel subscription');
    }

    setActionLoading(false);
  };

  const handleReactivate = async () => {
    setActionLoading(true);
    const result = await reactivateSubscription();

    if (result.success) {
      await loadSubscription();
      alert('Subscription reactivated!');
    } else {
      alert(result.error || 'Failed to reactivate subscription');
    }

    setActionLoading(false);
  };

  const isPremium = subscription?.tier.includes('premium');

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl max-w-5xl w-full border border-gray-700/50 shadow-2xl my-8">
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
          <div className="flex items-center gap-3">
            <Crown className="w-6 h-6 text-yellow-400" />
            <h2 className="text-2xl font-bold text-white">Subscription</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-cyan-400 transition-all duration-300 hover:scale-110 active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading subscription...</div>
          ) : (
            <>
              {subscription && (
                <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-1">
                        Current Plan: {subscription.tier === 'free' ? 'Free' : 'Premium'}
                      </h3>
                      <p className="text-gray-400 text-sm capitalize">
                        Status: {subscription.status}
                      </p>
                    </div>
                    {isPremium && (
                      <div className="flex items-center gap-2 px-3 py-1 bg-yellow-500/20 border border-yellow-500/30 rounded-full">
                        <Crown className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm font-medium text-yellow-400">Premium</span>
                      </div>
                    )}
                  </div>

                  {trialInfo?.isTrialing && (
                    <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2 text-blue-400 mb-2">
                        <Zap className="w-5 h-5" />
                        <span className="font-semibold">Trial Active</span>
                      </div>
                      <p className="text-sm text-gray-300">
                        {trialInfo.daysRemaining} days remaining in your free trial
                      </p>
                    </div>
                  )}

                  {subscription.cancel_at_period_end && (
                    <div className="bg-orange-900/20 border border-orange-500/30 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2 text-orange-400 mb-2">
                        <AlertCircle className="w-5 h-5" />
                        <span className="font-semibold">Cancellation Scheduled</span>
                      </div>
                      <p className="text-sm text-gray-300 mb-3">
                        Your subscription will end on{' '}
                        {new Date(subscription.current_period_end).toLocaleDateString()}
                      </p>
                      <button
                        onClick={handleReactivate}
                        disabled={actionLoading}
                        className="px-4 py-2 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                      >
                        Reactivate Subscription
                      </button>
                    </div>
                  )}

                  {isPremium && !subscription.cancel_at_period_end && (
                    <div className="flex justify-between items-center pt-4 border-t border-gray-700/50">
                      <div className="text-sm text-gray-400">
                        Next billing: {new Date(subscription.current_period_end).toLocaleDateString()}
                      </div>
                      <button
                        onClick={handleCancel}
                        disabled={actionLoading}
                        className="px-4 py-2 bg-red-900/20 text-red-400 border border-red-500/30 font-medium rounded-lg hover:bg-red-900/30 transition-colors disabled:opacity-50"
                      >
                        Cancel Subscription
                      </button>
                    </div>
                  )}
                </div>
              )}

              {!isPremium && (
                <div>
                  <h3 className="text-xl font-semibold text-white mb-4 text-center">
                    Upgrade to Premium
                  </h3>

                  <div className="grid md:grid-cols-2 gap-6">
                    {PRICING_PLANS.filter(p => p.tier !== 'free').map((plan) => (
                      <div
                        key={plan.tier}
                        className={`bg-gray-800/50 rounded-xl p-6 border transition-all duration-300 ${
                          plan.popular
                            ? 'border-yellow-500/50 ring-2 ring-yellow-500/20 scale-105'
                            : 'border-gray-700/50 hover:border-gray-600/50'
                        }`}
                      >
                        {plan.popular && (
                          <div className="flex justify-center mb-4">
                            <div className="px-3 py-1 bg-yellow-500/20 border border-yellow-500/30 rounded-full">
                              <span className="text-xs font-semibold text-yellow-400">MOST POPULAR</span>
                            </div>
                          </div>
                        )}

                        <div className="text-center mb-6">
                          <h4 className="text-2xl font-bold text-white mb-2">{plan.name}</h4>
                          <div className="flex items-baseline justify-center gap-1">
                            <span className="text-4xl font-bold text-white">${plan.price}</span>
                            <span className="text-gray-400">/{plan.interval}</span>
                          </div>
                          {plan.tier === 'premium_yearly' && (
                            <p className="text-sm text-green-400 mt-2">Save 17% vs monthly</p>
                          )}
                        </div>

                        <ul className="space-y-3 mb-6">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm text-gray-300">
                              <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>

                        <button
                          onClick={() => handleUpgrade(plan.tier as 'premium_monthly' | 'premium_yearly')}
                          disabled={actionLoading}
                          className={`w-full py-3 font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 ${
                            plan.popular
                              ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:shadow-lg hover:shadow-yellow-500/50'
                              : 'bg-gray-700/50 text-white hover:bg-gray-600/50'
                          }`}
                        >
                          {actionLoading ? 'Processing...' : 'Select Plan'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/50">
                <p className="text-xs text-gray-400 text-center">
                  All plans include a 7-day free trial. Cancel anytime during the trial at no charge.
                  Premium features will be available immediately upon subscription.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
