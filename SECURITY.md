# Security Overview - EasyBaby

## Executive Summary

EasyBaby implements enterprise-grade security measures to protect user data and ensure privacy. This document outlines our security architecture, compliance measures, and privacy controls.

## Security Architecture

### 1. Data Encryption

**In Transit:**
- All data transmitted between client and server uses TLS 1.3
- HTTPS enforced on all endpoints
- Certificate pinning for API communications

**At Rest:**
- Database encryption using AES-256
- Encrypted backups with key rotation
- No plaintext storage of sensitive data

### 2. Authentication & Authorization

**Authentication:**
- Supabase Auth with secure session management
- Email/password authentication with bcrypt hashing
- Password reset via secure email tokens
- Session timeout after inactivity

**Authorization:**
- Row Level Security (RLS) enforced at database level
- Every query automatically filtered by user_id
- No user can access another user's data
- Server-side validation on all operations

### 3. Row Level Security (RLS) Policies

**Babies Table:**
```sql
- Users can only SELECT their own babies (WHERE auth.uid() = user_id)
- Users can only INSERT with their own user_id
- Users can only UPDATE their own babies
- Users can only DELETE their own babies
```

**Feed Entries Table:**
```sql
- Users can only SELECT entries for their own babies
- Users can only INSERT entries for their own babies
- Users can only UPDATE entries for their own babies
- Users can only DELETE entries for their own babies
```

**User Settings Table:**
```sql
- Users can only access their own settings
- All operations restricted to auth.uid() = user_id
```

**Audit Logs Table:**
```sql
- Users can only view their own audit logs
- Append-only (no updates or deletes)
- Automatic anonymization of sensitive data
```

### 4. Data Privacy

**Minimal Data Collection:**
- Email address (for authentication only)
- Optional baby identifiers (user-controlled labels)
- Feeding timestamps and notes
- User preferences (themes, settings)

**We DO NOT Collect:**
- Full names or personally identifiable information about babies
- Precise geolocation data
- Health or medical information
- Device identifiers or fingerprints
- Third-party tracking data

**Data Isolation:**
- Complete isolation between user accounts
- No cross-user data access
- No data sharing without explicit consent
- All queries filtered by user_id automatically

### 5. Audit Logging

**Security Events Logged:**
- Authentication (login, logout, signup)
- Password resets
- Data exports
- Data deletions
- Privacy mode changes
- Failed authentication attempts

**Audit Log Protection:**
- No sensitive data in logs (no feeding details, baby names)
- IP addresses anonymized (last octet removed)
- User agents truncated to 200 characters
- Logs retained for 90 days only
- Automatic cleanup of old logs

### 6. Input Validation & Sanitization

**Client-Side:**
- Email format validation
- Password strength requirements (min 6 characters)
- Input length limits on all fields
- XSS prevention via React's default escaping

**Server-Side:**
- Database constraints on all fields
- Foreign key enforcement
- CHECK constraints on enum values
- Parameterized queries (no SQL injection possible)

### 7. Rate Limiting

**Database Level:**
- Supabase built-in rate limiting
- Connection pooling with limits
- Query timeout protections

**Application Level:**
- Offline queue with retry limits (max 3 retries)
- Exponential backoff on failures
- Client-side throttling on sync operations

## Privacy Features

### 1. Privacy Mode (Optional)

**PIN Lock:**
- 4-digit PIN protection
- SHA-256 hashed PIN storage
- 5 failed attempt lockout
- Requires re-authentication to reset

**Screenshot Protection:**
- CSS-based screenshot discouragement
- User-select disabled
- Visual watermark overlay
- Not foolproof but increases friction

### 2. Data Portability

**Export Options:**
- JSON export (full data structure)
- CSV export (spreadsheet compatible)
- Includes all babies and feed entries
- Timezone information preserved

**Import:**
- Restore from JSON backup
- ID remapping for conflict avoidance
- Validation before import

### 3. Right to Deletion

**Soft Deletes:**
- Deletions marked with `is_deleted` flag
- Allows proper sync propagation
- Permanent deletion after 30 days

**Hard Deletes:**
- User can delete all data via Settings
- Permanent removal within 30 days
- No recovery after deletion

## Compliance

### 1. GDPR Compliance

**User Rights:**
- ✅ Right to Access (export functionality)
- ✅ Right to Rectification (edit functionality)
- ✅ Right to Erasure (delete functionality)
- ✅ Right to Data Portability (export to JSON/CSV)
- ✅ Right to Object (can disable data processing)
- ✅ Right to Withdraw Consent (account deletion)

**Data Processing:**
- Minimal data collection
- Clear consent at signup
- Transparent Privacy Policy
- No automated decision-making
- No profiling

**Data Retention:**
- Active accounts: indefinite
- Deleted accounts: 30 days to permanent removal
- Audit logs: 90 days maximum
- Backups: encrypted, key-rotated

### 2. COPPA Compliance

**Not Directed at Children:**
- App is for parents/caregivers (18+)
- No accounts created for children
- No personal information collected about children
- Baby identifiers are optional and generic

**Parental Control:**
- Parents control all data entry
- Parents can review all data
- Parents can export all data
- Parents can delete all data

**Parental Consent:**
- Required at signup
- Clear explanation of data practices
- Right to refuse further processing
- Mechanism to delete child-related data

### 3. Data Transfer

**International Transfers:**
- Standard contractual clauses
- Adequate safeguards in place
- User notification of data location
- Compliance with local laws

## Security Best Practices

### For Users

1. **Strong Passwords:**
   - Use unique password for EasyBaby
   - Minimum 8 characters recommended
   - Mix of letters, numbers, symbols

2. **Enable Privacy Mode:**
   - Set a PIN lock for sensitive data
   - Enable screenshot protection
   - Log out when not in use

3. **Regular Backups:**
   - Export data monthly via Settings
   - Store backups securely offline
   - Test imports periodically

4. **Review Audit Logs:**
   - Check for suspicious activity
   - Monitor login times
   - Report anomalies

### For Developers

1. **Never Log Sensitive Data:**
   - No feeding details in logs
   - No baby names in logs
   - No passwords or tokens in logs

2. **Always Use RLS:**
   - Every query automatically filtered
   - Test with multiple user accounts
   - Verify isolation in production

3. **Validate Everything:**
   - Server-side validation always
   - Never trust client input
   - Use database constraints

4. **Monitor Security:**
   - Review audit logs regularly
   - Monitor failed authentication attempts
   - Track unusual patterns

## Incident Response

### Security Incident Protocol

1. **Detection:**
   - Audit log monitoring
   - User reports
   - Automated alerts

2. **Assessment:**
   - Determine scope and severity
   - Identify affected users
   - Document timeline

3. **Containment:**
   - Isolate affected systems
   - Revoke compromised credentials
   - Prevent further damage

4. **Notification:**
   - Notify affected users within 72 hours
   - Provide clear guidance
   - Offer support

5. **Recovery:**
   - Restore from backups if needed
   - Implement additional security measures
   - Verify system integrity

6. **Post-Incident:**
   - Document lessons learned
   - Update security measures
   - Improve detection systems

## Contact

**Security Issues:**
- Email: security@easybaby.app
- Response time: 24 hours for critical issues

**Privacy Questions:**
- Email: privacy@easybaby.app
- Response time: 30 days

**General Support:**
- Email: support@easybaby.app
- Response time: 5 business days

## Updates

This security documentation is reviewed quarterly and updated as needed. Last updated: October 2025.
