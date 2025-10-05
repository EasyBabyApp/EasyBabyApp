/*
  # Add Growth and Marketing Infrastructure

  1. New Tables
    - `referral_codes`
      - `code_id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `code` (text, unique)
      - `uses_count` (integer)
      - `reward_claimed` (boolean)
      - `created_at` (timestamptz)
    
    - `referrals`
      - `referral_id` (uuid, primary key)
      - `referrer_user_id` (uuid, references auth.users)
      - `referred_user_id` (uuid, references auth.users)
      - `referral_code` (text)
      - `status` (text: 'pending', 'completed', 'rewarded')
      - `reward_type` (text: 'month_free', 'discount')
      - `created_at` (timestamptz)
      - `completed_at` (timestamptz)
    
    - `analytics_events`
      - `event_id` (uuid, primary key)
      - `user_id` (uuid, references auth.users, nullable)
      - `event_name` (text)
      - `event_category` (text)
      - `properties` (jsonb)
      - `session_id` (text)
      - `created_at` (timestamptz)
    
    - `social_shares`
      - `share_id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `share_type` (text: 'analytics', 'milestone', 'general')
      - `content_snapshot` (jsonb)
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on all tables
    - Users can only access their own referrals and analytics
    - Public can view referral codes for signup
  
  3. Important Notes
    - Referral system for growth marketing
    - Analytics events for tracking user behavior
    - Social sharing for organic growth
    - Privacy-compliant tracking
*/

-- Create referral_codes table
CREATE TABLE IF NOT EXISTS referral_codes (
  code_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  uses_count integer DEFAULT 0 NOT NULL,
  reward_claimed boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create referrals table
CREATE TABLE IF NOT EXISTS referrals (
  referral_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referred_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referral_code text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rewarded')),
  reward_type text NOT NULL DEFAULT 'month_free' CHECK (reward_type IN ('month_free', 'discount')),
  created_at timestamptz DEFAULT now() NOT NULL,
  completed_at timestamptz,
  UNIQUE(referrer_user_id, referred_user_id)
);

-- Create analytics_events table
CREATE TABLE IF NOT EXISTS analytics_events (
  event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  event_name text NOT NULL,
  event_category text NOT NULL,
  properties jsonb DEFAULT '{}'::jsonb,
  session_id text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create social_shares table
CREATE TABLE IF NOT EXISTS social_shares (
  share_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  share_type text NOT NULL CHECK (share_type IN ('analytics', 'milestone', 'general')),
  content_snapshot jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_shares ENABLE ROW LEVEL SECURITY;

-- Referral codes policies
CREATE POLICY "Anyone can view referral codes"
  ON referral_codes FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Users can create own referral codes"
  ON referral_codes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own referral codes"
  ON referral_codes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Referrals policies
CREATE POLICY "Users can view own referrals"
  ON referrals FOR SELECT
  TO authenticated
  USING (auth.uid() = referrer_user_id OR auth.uid() = referred_user_id);

CREATE POLICY "System can insert referrals"
  ON referrals FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "System can update referrals"
  ON referrals FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Analytics events policies (privacy-focused)
CREATE POLICY "Users can view own analytics events"
  ON analytics_events FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can insert analytics events"
  ON analytics_events FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

-- Social shares policies
CREATE POLICY "Users can view own social shares"
  ON social_shares FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own social shares"
  ON social_shares FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_referral_codes_user_id ON referral_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_referral_codes_code ON referral_codes(code);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referred ON referrals(referred_user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_status ON referrals(status);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON analytics_events(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_analytics_events_name ON analytics_events(event_name);
CREATE INDEX IF NOT EXISTS idx_analytics_events_category ON analytics_events(event_category);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_social_shares_user_id ON social_shares(user_id);

-- Function to generate unique referral code
CREATE OR REPLACE FUNCTION generate_referral_code(user_uuid uuid)
RETURNS text AS $$
DECLARE
  code text;
  exists boolean;
BEGIN
  LOOP
    code := upper(substring(md5(random()::text || user_uuid::text) from 1 for 8));
    
    SELECT EXISTS(SELECT 1 FROM referral_codes WHERE referral_codes.code = code) INTO exists;
    
    IF NOT exists THEN
      EXIT;
    END IF;
  END LOOP;
  
  INSERT INTO referral_codes (user_id, code)
  VALUES (user_uuid, code);
  
  RETURN code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to apply referral
CREATE OR REPLACE FUNCTION apply_referral(user_uuid uuid, ref_code text)
RETURNS boolean AS $$
DECLARE
  referrer_id uuid;
BEGIN
  SELECT user_id INTO referrer_id
  FROM referral_codes
  WHERE code = ref_code;
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  IF referrer_id = user_uuid THEN
    RETURN false;
  END IF;
  
  INSERT INTO referrals (referrer_user_id, referred_user_id, referral_code)
  VALUES (referrer_id, user_uuid, ref_code)
  ON CONFLICT (referrer_user_id, referred_user_id) DO NOTHING;
  
  UPDATE referral_codes
  SET uses_count = uses_count + 1
  WHERE code = ref_code;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to track analytics event
CREATE OR REPLACE FUNCTION track_event(
  user_uuid uuid,
  event_name text,
  event_category text,
  properties jsonb DEFAULT '{}'::jsonb,
  session_id text DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  INSERT INTO analytics_events (user_id, event_name, event_category, properties, session_id)
  VALUES (user_uuid, event_name, event_category, properties, session_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
