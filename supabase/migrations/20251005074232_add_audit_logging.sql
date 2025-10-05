/*
  # Add Audit Logging System

  1. New Table
    - `audit_logs`
      - `log_id` (uuid, primary key)
      - `user_id` (uuid, references auth.users, nullable for system events)
      - `event_type` (text, e.g., 'auth', 'sync', 'export', 'delete')
      - `event_action` (text, e.g., 'login', 'logout', 'sync_failed', 'data_exported')
      - `metadata` (jsonb, for additional context)
      - `ip_address` (text, anonymized to first 3 octets)
      - `user_agent` (text, browser info)
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS on audit_logs
    - Only users can view their own logs
    - System can insert logs for any user
    - No updates or deletes allowed (append-only)
  
  3. Important Notes
    - NEVER store sensitive data in logs (no feed details, baby names, etc.)
    - IP addresses are anonymized (e.g., 192.168.1.xxx)
    - Logs are for security auditing and troubleshooting only
    - Automatic cleanup of logs older than 90 days
*/

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  log_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  event_action text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Users can only view their own audit logs
CREATE POLICY "Users can view own audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- System (authenticated users) can insert audit logs
CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- No updates or deletes allowed (append-only)

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_event_type ON audit_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Function to anonymize IP addresses
CREATE OR REPLACE FUNCTION anonymize_ip(ip text)
RETURNS text AS $$
BEGIN
  IF ip IS NULL THEN
    RETURN NULL;
  END IF;
  
  -- IPv4: keep first 3 octets, replace last with xxx
  IF ip ~ '^(\d{1,3}\.){3}\d{1,3}$' THEN
    RETURN regexp_replace(ip, '(\d{1,3}\.\d{1,3}\.\d{1,3}\.)\d{1,3}', '\1xxx');
  END IF;
  
  -- IPv6: keep first 4 groups, replace rest with xxxx
  IF ip ~ '^([0-9a-fA-F:]+)$' THEN
    RETURN regexp_replace(ip, '^(([0-9a-fA-F]{1,4}:){3})[0-9a-fA-F:]+$', '\1xxxx');
  END IF;
  
  RETURN 'anonymized';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to clean up old audit logs (older than 90 days)
CREATE OR REPLACE FUNCTION cleanup_old_audit_logs()
RETURNS void AS $$
BEGIN
  DELETE FROM audit_logs
  WHERE created_at < now() - interval '90 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create table for user privacy settings
CREATE TABLE IF NOT EXISTS user_privacy_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  privacy_mode_enabled boolean DEFAULT false NOT NULL,
  pin_code_hash text,
  screenshot_protection boolean DEFAULT false NOT NULL,
  accepted_terms_at timestamptz,
  accepted_privacy_at timestamptz,
  parental_consent_verified boolean DEFAULT false NOT NULL,
  parental_consent_verified_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE user_privacy_settings ENABLE ROW LEVEL SECURITY;

-- Privacy settings policies
CREATE POLICY "Users can view own privacy settings"
  ON user_privacy_settings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own privacy settings"
  ON user_privacy_settings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own privacy settings"
  ON user_privacy_settings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Trigger to auto-update updated_at
CREATE TRIGGER update_user_privacy_settings_updated_at
  BEFORE UPDATE ON user_privacy_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create index
CREATE INDEX IF NOT EXISTS idx_user_privacy_settings_user_id ON user_privacy_settings(user_id);
