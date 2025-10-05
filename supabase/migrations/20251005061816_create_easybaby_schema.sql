/*
  # EasyBaby Feeding Tracker - Initial Schema

  1. New Tables
    - `babies`
      - `baby_id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `identifier` (text, optional display name like "Baby 1" or "Emma")
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `feed_entries`
      - `entry_id` (uuid, primary key)
      - `baby_id` (uuid, references babies)
      - `start_time` (timestamptz, required)
      - `end_time` (timestamptz, nullable - null means feed in progress)
      - `notes` (text, optional)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on all tables
    - Users can only access their own babies
    - Users can only access feed entries for their own babies
    - All policies check authentication and ownership
  
  3. Important Notes
    - No sensitive metadata collected beyond what user inputs
    - Data encrypted at rest by Supabase
    - Client-side will handle additional privacy measures
*/

-- Create babies table
CREATE TABLE IF NOT EXISTS babies (
  baby_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  identifier text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create feed_entries table
CREATE TABLE IF NOT EXISTS feed_entries (
  entry_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  baby_id uuid NOT NULL REFERENCES babies(baby_id) ON DELETE CASCADE,
  start_time timestamptz NOT NULL DEFAULT now(),
  end_time timestamptz,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE babies ENABLE ROW LEVEL SECURITY;
ALTER TABLE feed_entries ENABLE ROW LEVEL SECURITY;

-- Babies policies: users can only access their own babies
CREATE POLICY "Users can view own babies"
  ON babies FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own babies"
  ON babies FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own babies"
  ON babies FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own babies"
  ON babies FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Feed entries policies: users can only access entries for their own babies
CREATE POLICY "Users can view own feed entries"
  ON feed_entries FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND babies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own feed entries"
  ON feed_entries FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND babies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own feed entries"
  ON feed_entries FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND babies.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND babies.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own feed entries"
  ON feed_entries FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND babies.user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_babies_user_id ON babies(user_id);
CREATE INDEX IF NOT EXISTS idx_feed_entries_baby_id ON feed_entries(baby_id);
CREATE INDEX IF NOT EXISTS idx_feed_entries_start_time ON feed_entries(start_time DESC);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to auto-update updated_at
CREATE TRIGGER update_babies_updated_at
  BEFORE UPDATE ON babies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feed_entries_updated_at
  BEFORE UPDATE ON feed_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();