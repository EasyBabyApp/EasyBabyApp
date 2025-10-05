/*
  # Add Subscription and Premium Features System

  1. New Tables
    - `subscriptions`
      - `subscription_id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `tier` (text: 'free', 'premium_monthly', 'premium_yearly')
      - `status` (text: 'active', 'trialing', 'past_due', 'canceled', 'expired')
      - `stripe_customer_id` (text, nullable)
      - `stripe_subscription_id` (text, nullable)
      - `trial_ends_at` (timestamptz, nullable)
      - `current_period_start` (timestamptz)
      - `current_period_end` (timestamptz)
      - `cancel_at_period_end` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `feature_usage`
      - `usage_id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `feature_name` (text)
      - `usage_count` (integer)
      - `last_used_at` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `reminders`
      - `reminder_id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `baby_id` (uuid, references babies, nullable)
      - `reminder_type` (text: 'feeding_interval', 'custom')
      - `interval_minutes` (integer)
      - `enabled` (boolean)
      - `last_triggered_at` (timestamptz, nullable)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on all tables
    - Users can only access their own subscriptions, usage, and reminders
    - All policies check authentication and ownership
  
  3. Important Notes
    - Free tier is default for all users
    - Trial period is 7 days
    - Stripe IDs are nullable (for testing without Stripe)
    - Feature usage tracking for analytics and limits
*/

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  subscription_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tier text NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'premium_monthly', 'premium_yearly')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'trialing', 'past_due', 'canceled', 'expired')),
  stripe_customer_id text,
  stripe_subscription_id text,
  trial_ends_at timestamptz,
  current_period_start timestamptz DEFAULT now() NOT NULL,
  current_period_end timestamptz DEFAULT (now() + interval '30 days') NOT NULL,
  cancel_at_period_end boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id)
);

-- Create feature_usage table
CREATE TABLE IF NOT EXISTS feature_usage (
  usage_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feature_name text NOT NULL,
  usage_count integer DEFAULT 1 NOT NULL,
  last_used_at timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id, feature_name)
);

-- Create reminders table
CREATE TABLE IF NOT EXISTS reminders (
  reminder_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  baby_id uuid REFERENCES babies(baby_id) ON DELETE CASCADE,
  reminder_type text NOT NULL DEFAULT 'feeding_interval' CHECK (reminder_type IN ('feeding_interval', 'custom')),
  interval_minutes integer NOT NULL DEFAULT 180,
  enabled boolean DEFAULT true NOT NULL,
  last_triggered_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

-- Subscriptions policies
CREATE POLICY "Users can view own subscription"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscription"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscription"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Feature usage policies
CREATE POLICY "Users can view own feature usage"
  ON feature_usage FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own feature usage"
  ON feature_usage FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own feature usage"
  ON feature_usage FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Reminders policies
CREATE POLICY "Users can view own reminders"
  ON reminders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reminders"
  ON reminders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reminders"
  ON reminders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reminders"
  ON reminders FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_tier ON subscriptions(tier);
CREATE INDEX IF NOT EXISTS idx_feature_usage_user_id ON feature_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_feature_usage_feature_name ON feature_usage(feature_name);
CREATE INDEX IF NOT EXISTS idx_reminders_user_id ON reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_baby_id ON reminders(baby_id) WHERE baby_id IS NOT NULL;

-- Triggers to auto-update updated_at
CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feature_usage_updated_at
  BEFORE UPDATE ON feature_usage
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reminders_updated_at
  BEFORE UPDATE ON reminders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to initialize free subscription for new users
CREATE OR REPLACE FUNCTION initialize_user_subscription()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO subscriptions (user_id, tier, status, trial_ends_at)
  VALUES (
    NEW.id,
    'free',
    'trialing',
    now() + interval '7 days'
  )
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create subscription when user signs up
DROP TRIGGER IF EXISTS on_user_created ON auth.users;
CREATE TRIGGER on_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION initialize_user_subscription();

-- Function to check if user has premium access
CREATE OR REPLACE FUNCTION has_premium_access(user_uuid uuid)
RETURNS boolean AS $$
DECLARE
  subscription_record RECORD;
BEGIN
  SELECT tier, status, current_period_end, trial_ends_at
  INTO subscription_record
  FROM subscriptions
  WHERE user_id = user_uuid
  LIMIT 1;
  
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  
  -- Premium tiers with active status
  IF subscription_record.tier IN ('premium_monthly', 'premium_yearly') 
     AND subscription_record.status = 'active' 
     AND subscription_record.current_period_end > now() THEN
    RETURN true;
  END IF;
  
  -- Active trial
  IF subscription_record.status = 'trialing' 
     AND subscription_record.trial_ends_at > now() THEN
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to track feature usage
CREATE OR REPLACE FUNCTION track_feature_usage(user_uuid uuid, feature text)
RETURNS void AS $$
BEGIN
  INSERT INTO feature_usage (user_id, feature_name, usage_count, last_used_at)
  VALUES (user_uuid, feature, 1, now())
  ON CONFLICT (user_id, feature_name)
  DO UPDATE SET
    usage_count = feature_usage.usage_count + 1,
    last_used_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
