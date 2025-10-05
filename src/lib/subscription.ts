import { supabase } from './supabase';

export type SubscriptionTier = 'free' | 'premium_monthly' | 'premium_yearly';
export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'expired';

export interface Subscription {
  subscription_id: string;
  user_id: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  trial_ends_at?: string;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

export interface PricingPlan {
  tier: SubscriptionTier;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  popular?: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    tier: 'free',
    name: 'Free',
    price: 0,
    interval: 'month',
    features: [
      'Track unlimited feedings',
      'Multiple babies',
      'Basic export (JSON)',
      'Offline mode',
      'Data encryption',
    ],
  },
  {
    tier: 'premium_monthly',
    name: 'Premium',
    price: 4.99,
    interval: 'month',
    popular: true,
    features: [
      'Everything in Free',
      'Advanced analytics & charts',
      'CSV & PDF exports',
      'Feeding reminders',
      'Enhanced privacy mode',
      'Priority support',
      '7-day free trial',
    ],
  },
  {
    tier: 'premium_yearly',
    name: 'Premium Annual',
    price: 49.99,
    interval: 'year',
    features: [
      'Everything in Premium',
      'Save 17% vs monthly',
      'Extended analytics history',
      'Advanced export options',
      'Priority feature requests',
      '7-day free trial',
    ],
  },
];

export async function getCurrentSubscription(): Promise<Subscription | null> {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Failed to get subscription:', error);
    return null;
  }
}

export async function hasPremiumAccess(): Promise<boolean> {
  try {
    const subscription = await getCurrentSubscription();

    if (!subscription) return false;

    if (subscription.tier === 'free') {
      if (subscription.status === 'trialing' && subscription.trial_ends_at) {
        return new Date(subscription.trial_ends_at) > new Date();
      }
      return false;
    }

    if (subscription.tier.includes('premium')) {
      if (subscription.status === 'active') {
        return new Date(subscription.current_period_end) > new Date();
      }
      if (subscription.status === 'trialing' && subscription.trial_ends_at) {
        return new Date(subscription.trial_ends_at) > new Date();
      }
    }

    return false;
  } catch (error) {
    console.error('Failed to check premium access:', error);
    return false;
  }
}

export async function isFeatureAvailable(feature: string): Promise<boolean> {
  const premiumFeatures = [
    'analytics',
    'pdf_export',
    'csv_export',
    'reminders',
    'enhanced_privacy',
  ];

  if (!premiumFeatures.includes(feature)) {
    return true;
  }

  return await hasPremiumAccess();
}

export async function trackFeatureUsage(feature: string): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.rpc('track_feature_usage', {
      user_uuid: user.id,
      feature,
    });
  } catch (error) {
    console.error('Failed to track feature usage:', error);
  }
}

export async function getFeatureUsageStats(): Promise<Record<string, number>> {
  try {
    const { data, error } = await supabase
      .from('feature_usage')
      .select('feature_name, usage_count');

    if (error) throw error;

    const stats: Record<string, number> = {};
    data?.forEach(item => {
      stats[item.feature_name] = item.usage_count;
    });

    return stats;
  } catch (error) {
    console.error('Failed to get feature usage stats:', error);
    return {};
  }
}

export async function getTrialInfo(): Promise<{
  isTrialing: boolean;
  daysRemaining: number;
  trialEndsAt?: Date;
} | null> {
  try {
    const subscription = await getCurrentSubscription();

    if (!subscription || subscription.status !== 'trialing' || !subscription.trial_ends_at) {
      return null;
    }

    const trialEndsAt = new Date(subscription.trial_ends_at);
    const now = new Date();
    const daysRemaining = Math.max(0, Math.ceil((trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

    return {
      isTrialing: true,
      daysRemaining,
      trialEndsAt,
    };
  } catch (error) {
    console.error('Failed to get trial info:', error);
    return null;
  }
}

export async function upgradeToPremium(tier: 'premium_monthly' | 'premium_yearly'): Promise<{
  success: boolean;
  error?: string;
  checkoutUrl?: string;
}> {
  try {
    const plan = PRICING_PLANS.find(p => p.tier === tier);
    if (!plan) {
      return { success: false, error: 'Invalid plan selected' };
    }

    return {
      success: false,
      error: 'Stripe integration required. Please visit https://bolt.new/setup/stripe to configure payments.',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function cancelSubscription(): Promise<{ success: boolean; error?: string }> {
  try {
    const subscription = await getCurrentSubscription();

    if (!subscription) {
      return { success: false, error: 'No subscription found' };
    }

    const { error } = await supabase
      .from('subscriptions')
      .update({
        cancel_at_period_end: true,
        status: 'canceled',
      })
      .eq('user_id', subscription.user_id);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to cancel subscription',
    };
  }
}

export async function reactivateSubscription(): Promise<{ success: boolean; error?: string }> {
  try {
    const subscription = await getCurrentSubscription();

    if (!subscription) {
      return { success: false, error: 'No subscription found' };
    }

    const { error } = await supabase
      .from('subscriptions')
      .update({
        cancel_at_period_end: false,
        status: 'active',
      })
      .eq('user_id', subscription.user_id);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to reactivate subscription',
    };
  }
}
