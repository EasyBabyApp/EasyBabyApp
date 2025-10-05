import { supabase } from './supabase';

export interface ReferralCode {
  code_id: string;
  user_id: string;
  code: string;
  uses_count: number;
  reward_claimed: boolean;
  created_at: string;
}

export interface Referral {
  referral_id: string;
  referrer_user_id: string;
  referred_user_id: string;
  referral_code: string;
  status: 'pending' | 'completed' | 'rewarded';
  reward_type: 'month_free' | 'discount';
  created_at: string;
  completed_at?: string;
}

export async function generateReferralCode(): Promise<string | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase.rpc('generate_referral_code', {
      user_uuid: user.id,
    });

    if (error) throw error;

    return data;
  } catch (error) {
    console.error('Failed to generate referral code:', error);
    return null;
  }
}

export async function getUserReferralCode(): Promise<ReferralCode | null> {
  try {
    const { data, error } = await supabase
      .from('referral_codes')
      .select('*')
      .maybeSingle();

    if (error) throw error;

    return data;
  } catch (error) {
    console.error('Failed to get referral code:', error);
    return null;
  }
}

export async function applyReferralCode(code: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase.rpc('apply_referral', {
      user_uuid: user.id,
      ref_code: code,
    });

    if (error) throw error;

    return data || false;
  } catch (error) {
    console.error('Failed to apply referral code:', error);
    return false;
  }
}

export async function getReferralStats(): Promise<{
  totalReferred: number;
  completedReferrals: number;
  pendingRewards: number;
}> {
  try {
    const { data, error } = await supabase
      .from('referrals')
      .select('status');

    if (error) throw error;

    const totalReferred = data?.length || 0;
    const completedReferrals = data?.filter(r => r.status === 'completed').length || 0;
    const pendingRewards = data?.filter(r => r.status === 'pending').length || 0;

    return {
      totalReferred,
      completedReferrals,
      pendingRewards,
    };
  } catch (error) {
    console.error('Failed to get referral stats:', error);
    return {
      totalReferred: 0,
      completedReferrals: 0,
      pendingRewards: 0,
    };
  }
}

export function getReferralShareText(code: string): string {
  return `Join me on EasyBaby! Track your baby's feeding sessions with ease. Use my code ${code} for 1 month free premium! 🍼`;
}

export function getReferralShareUrl(code: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/?ref=${code}`;
}

export async function shareReferral(code: string): Promise<void> {
  const shareText = getReferralShareText(code);
  const shareUrl = getReferralShareUrl(code);

  if (navigator.share) {
    try {
      await navigator.share({
        title: 'EasyBaby Referral',
        text: shareText,
        url: shareUrl,
      });
    } catch (error) {
      console.log('Share canceled or failed:', error);
    }
  } else {
    await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
    alert('Referral link copied to clipboard!');
  }
}
