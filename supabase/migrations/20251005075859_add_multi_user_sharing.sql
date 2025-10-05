/*
  # Add Multi-User Account Sharing

  1. New Tables
    - `shared_access`
      - `access_id` (uuid, primary key)
      - `owner_user_id` (uuid, references auth.users)
      - `shared_with_user_id` (uuid, references auth.users)
      - `access_level` (text: 'full', 'read_only')
      - `status` (text: 'pending', 'accepted', 'revoked')
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on shared_access table
    - Users can view shares they own or are part of
    - Only owners can create/update/delete shares
    - Shared users get read access to owner's babies and entries
  
  3. Important Notes
    - Enables multi-parent access (mom, dad, grandparents)
    - Read-only mode for caregivers
    - Full access allows editing and adding entries
    - Owner retains full control over sharing
*/

-- Create shared_access table
CREATE TABLE IF NOT EXISTS shared_access (
  access_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shared_with_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  access_level text NOT NULL DEFAULT 'read_only' CHECK (access_level IN ('full', 'read_only')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'revoked')),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(owner_user_id, shared_with_user_id)
);

-- Enable RLS
ALTER TABLE shared_access ENABLE ROW LEVEL SECURITY;

-- Shared access policies
CREATE POLICY "Users can view own shares"
  ON shared_access FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_user_id OR auth.uid() = shared_with_user_id);

CREATE POLICY "Users can create shares they own"
  ON shared_access FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_user_id);

CREATE POLICY "Owners can update their shares"
  ON shared_access FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_user_id)
  WITH CHECK (auth.uid() = owner_user_id);

CREATE POLICY "Owners can delete their shares"
  ON shared_access FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_shared_access_owner ON shared_access(owner_user_id);
CREATE INDEX IF NOT EXISTS idx_shared_access_shared_with ON shared_access(shared_with_user_id);
CREATE INDEX IF NOT EXISTS idx_shared_access_status ON shared_access(status);

-- Trigger to auto-update updated_at
CREATE TRIGGER update_shared_access_updated_at
  BEFORE UPDATE ON shared_access
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update babies policies to include shared access
DROP POLICY IF EXISTS "Users can view own babies" ON babies;
CREATE POLICY "Users can view own or shared babies"
  ON babies FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id 
    OR 
    EXISTS (
      SELECT 1 FROM shared_access
      WHERE shared_access.owner_user_id = babies.user_id
      AND shared_access.shared_with_user_id = auth.uid()
      AND shared_access.status = 'accepted'
    )
  );

-- Update feed entries policies to include shared access
DROP POLICY IF EXISTS "Users can view own feed entries" ON feed_entries;
CREATE POLICY "Users can view own or shared feed entries"
  ON feed_entries FOR SELECT
  TO authenticated
  USING (
    is_deleted = false AND
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND (
        babies.user_id = auth.uid()
        OR
        EXISTS (
          SELECT 1 FROM shared_access
          WHERE shared_access.owner_user_id = babies.user_id
          AND shared_access.shared_with_user_id = auth.uid()
          AND shared_access.status = 'accepted'
        )
      )
    )
  );

-- Allow shared users with full access to insert entries
DROP POLICY IF EXISTS "Users can insert own feed entries" ON feed_entries;
CREATE POLICY "Users can insert own or shared feed entries"
  ON feed_entries FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND (
        babies.user_id = auth.uid()
        OR
        EXISTS (
          SELECT 1 FROM shared_access
          WHERE shared_access.owner_user_id = babies.user_id
          AND shared_access.shared_with_user_id = auth.uid()
          AND shared_access.status = 'accepted'
          AND shared_access.access_level = 'full'
        )
      )
    )
  );

-- Allow shared users with full access to update entries
DROP POLICY IF EXISTS "Users can update own feed entries" ON feed_entries;
CREATE POLICY "Users can update own or shared feed entries"
  ON feed_entries FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND (
        babies.user_id = auth.uid()
        OR
        EXISTS (
          SELECT 1 FROM shared_access
          WHERE shared_access.owner_user_id = babies.user_id
          AND shared_access.shared_with_user_id = auth.uid()
          AND shared_access.status = 'accepted'
          AND shared_access.access_level = 'full'
        )
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM babies
      WHERE babies.baby_id = feed_entries.baby_id
      AND (
        babies.user_id = auth.uid()
        OR
        EXISTS (
          SELECT 1 FROM shared_access
          WHERE shared_access.owner_user_id = babies.user_id
          AND shared_access.shared_with_user_id = auth.uid()
          AND shared_access.status = 'accepted'
          AND shared_access.access_level = 'full'
        )
      )
    )
  );

-- Function to get accessible baby IDs for a user (including shared)
CREATE OR REPLACE FUNCTION get_accessible_baby_ids(user_uuid uuid)
RETURNS TABLE(baby_id uuid) AS $$
BEGIN
  RETURN QUERY
  SELECT b.baby_id
  FROM babies b
  WHERE b.user_id = user_uuid
  OR EXISTS (
    SELECT 1 FROM shared_access sa
    WHERE sa.owner_user_id = b.user_id
    AND sa.shared_with_user_id = user_uuid
    AND sa.status = 'accepted'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
