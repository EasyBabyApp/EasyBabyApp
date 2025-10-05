/*
  # Add Sync Tracking and Conflict Resolution Fields

  1. Changes to feed_entries table
    - Add `version` field for optimistic locking and conflict detection
    - Add `last_synced_at` field to track last successful sync
    - Add `is_deleted` field for soft deletes (helps with sync)
  
  2. Changes to babies table
    - Add `version` field for optimistic locking
    - Add `last_synced_at` field
    - Add `is_deleted` field for soft deletes
  
  3. Security
    - No RLS changes needed, existing policies cover new fields
  
  4. Important Notes
    - Version field increments on each update for conflict detection
    - Soft deletes allow sync to propagate deletions properly
    - last_synced_at helps identify what needs syncing
*/

-- Add sync tracking fields to feed_entries
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'feed_entries' AND column_name = 'version'
  ) THEN
    ALTER TABLE feed_entries ADD COLUMN version integer DEFAULT 1 NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'feed_entries' AND column_name = 'last_synced_at'
  ) THEN
    ALTER TABLE feed_entries ADD COLUMN last_synced_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'feed_entries' AND column_name = 'is_deleted'
  ) THEN
    ALTER TABLE feed_entries ADD COLUMN is_deleted boolean DEFAULT false NOT NULL;
  END IF;
END $$;

-- Add sync tracking fields to babies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'babies' AND column_name = 'version'
  ) THEN
    ALTER TABLE babies ADD COLUMN version integer DEFAULT 1 NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'babies' AND column_name = 'last_synced_at'
  ) THEN
    ALTER TABLE babies ADD COLUMN last_synced_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'babies' AND column_name = 'is_deleted'
  ) THEN
    ALTER TABLE babies ADD COLUMN is_deleted boolean DEFAULT false NOT NULL;
  END IF;
END $$;

-- Function to increment version on update
CREATE OR REPLACE FUNCTION increment_version()
RETURNS TRIGGER AS $$
BEGIN
  NEW.version = OLD.version + 1;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to auto-increment version
DROP TRIGGER IF EXISTS increment_feed_entries_version ON feed_entries;
CREATE TRIGGER increment_feed_entries_version
  BEFORE UPDATE ON feed_entries
  FOR EACH ROW
  EXECUTE FUNCTION increment_version();

DROP TRIGGER IF EXISTS increment_babies_version ON babies;
CREATE TRIGGER increment_babies_version
  BEFORE UPDATE ON babies
  FOR EACH ROW
  EXECUTE FUNCTION increment_version();

-- Create indexes for sync queries
CREATE INDEX IF NOT EXISTS idx_feed_entries_last_synced ON feed_entries(last_synced_at) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_feed_entries_updated ON feed_entries(updated_at DESC) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_babies_last_synced ON babies(last_synced_at) WHERE is_deleted = false;

-- Update RLS policies to exclude soft-deleted records from normal queries
DROP POLICY IF EXISTS "Users can view own babies" ON babies;
CREATE POLICY "Users can view own babies"
  ON babies FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id AND is_deleted = false);

DROP POLICY IF EXISTS "Users can view own feed entries" ON feed_entries;
CREATE POLICY "Users can view own feed entries"
  ON feed_entries FOR SELECT
  TO authenticated
  USING (
    is_deleted = false AND
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND babies.user_id = auth.uid()
      AND babies.is_deleted = false
    )
  );
