import { supabase } from './supabase';

export type AuditEventType = 'auth' | 'sync' | 'export' | 'delete' | 'privacy' | 'settings';

export type AuditEventAction =
  | 'login'
  | 'logout'
  | 'signup'
  | 'password_reset'
  | 'sync_success'
  | 'sync_failed'
  | 'data_exported_json'
  | 'data_exported_csv'
  | 'data_imported'
  | 'data_deleted'
  | 'baby_deleted'
  | 'privacy_mode_enabled'
  | 'privacy_mode_disabled'
  | 'pin_set'
  | 'pin_removed'
  | 'terms_accepted'
  | 'privacy_accepted'
  | 'parental_consent_verified';

interface AuditLogData {
  eventType: AuditEventType;
  eventAction: AuditEventAction;
  metadata?: Record<string, any>;
}

function anonymizeIP(ip: string): string {
  if (!ip) return 'unknown';

  const ipv4Regex = /^(\d{1,3}\.\d{1,3}\.\d{1,3}\.)\d{1,3}$/;
  if (ipv4Regex.test(ip)) {
    return ip.replace(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.)\d{1,3}$/, '$1xxx');
  }

  return 'anonymized';
}

export async function logAuditEvent(data: AuditLogData): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.warn('Cannot log audit event: no authenticated user');
      return;
    }

    const sanitizedMetadata = data.metadata || {};

    delete sanitizedMetadata.password;
    delete sanitizedMetadata.pin;
    delete sanitizedMetadata.token;
    delete sanitizedMetadata.secret;

    await supabase.from('audit_logs').insert([{
      user_id: user.id,
      event_type: data.eventType,
      event_action: data.eventAction,
      metadata: sanitizedMetadata,
      ip_address: null,
      user_agent: navigator.userAgent.slice(0, 200),
    }]);
  } catch (error) {
    console.error('Failed to log audit event:', error);
  }
}

export async function getUserAuditLogs(limit: number = 50): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Failed to fetch audit logs:', error);
    return [];
  }
}

export async function getRecentSecurityEvents(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .in('event_type', ['auth', 'privacy'])
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Failed to fetch security events:', error);
    return [];
  }
}
