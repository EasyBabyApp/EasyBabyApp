/*
  # Add Color Theme Settings

  1. New Tables
    - `user_settings`
      - `user_id` (uuid, primary key, references auth.users)
      - `color_theme` (text, either 'warm' or 'cool', defaults to 'warm')
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Changes
    - Add `color_index` column to `babies` table to track which color from the palette each baby uses

  3. Security
    - Enable RLS on `user_settings` table
    - Add policy for users to read their own settings
    - Add policy for users to update their own settings
    - Add policy for users to insert their own settings

  4. Notes
    - The color_theme field stores the user's preference for warm or cool colors
    - The color_index on babies determines which color from the theme palette to use
    - Settings are automatically created for new users via insert policy
*/

-- Add color_index to babies table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'babies' AND column_name = 'color_index'
  ) THEN
    ALTER TABLE babies ADD COLUMN color_index integer DEFAULT 0 NOT NULL;
  END IF;
END $$;

-- Create user_settings table
CREATE TABLE IF NOT EXISTS user_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  color_theme text NOT NULL DEFAULT 'warm' CHECK (color_theme IN ('warm', 'cool')),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- Policies for user_settings
CREATE POLICY "Users can view own settings"
  ON user_settings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings"
  ON user_settings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own settings"
  ON user_settings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_user_settings_updated_at ON user_settings;
CREATE TRIGGER update_user_settings_updated_at
  BEFORE UPDATE ON user_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
