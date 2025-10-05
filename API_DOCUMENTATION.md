# EasyBaby API Documentation

## Overview

The EasyBaby API provides programmatic access to feeding data and user information. This enables third-party integrations, data exports, and ecosystem partnerships.

**Base URL:** `https://easybaby.app/api/v1`

**Authentication:** Bearer token (JWT from Supabase Auth)

---

## Table of Contents

1. [Authentication](#authentication)
2. [Rate Limiting](#rate-limiting)
3. [Endpoints](#endpoints)
   - [Babies](#babies)
   - [Feed Entries](#feed-entries)
   - [Analytics](#analytics)
   - [Export](#export)
4. [Webhooks](#webhooks)
5. [FHIR Integration](#fhir-integration)
6. [Health API Integration](#health-api-integration)
7. [Error Codes](#error-codes)

---

## Authentication

### Get Access Token

All API requests require authentication using a JWT token from Supabase Auth.

**Method:** Use Supabase client library for authentication.

```javascript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password',
});

const accessToken = data.session.access_token;
```

**Include in requests:**
```
Authorization: Bearer <access_token>
```

### API Key (Partner Access)

For partner integrations, API keys are available upon request.

```
X-API-Key: your-api-key
```

Contact: partnerships@easybaby.app

---

## Rate Limiting

**Free Tier:**
- 100 requests per hour
- 1,000 requests per day

**Premium Users:**
- 1,000 requests per hour
- 10,000 requests per day

**Partners:**
- Custom limits negotiated

**Rate Limit Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

**Rate Limit Exceeded:**
```json
HTTP 429 Too Many Requests
{
  "error": "rate_limit_exceeded",
  "message": "Rate limit exceeded. Try again in 3600 seconds.",
  "retry_after": 3600
}
```

---

## Endpoints

### Babies

#### List Babies

Get all babies for the authenticated user.

```
GET /babies
```

**Response:**
```json
{
  "babies": [
    {
      "baby_id": "uuid",
      "identifier": "Emma",
      "color_index": 0,
      "created_at": "2025-01-15T10:00:00Z"
    }
  ]
}
```

#### Get Baby

Get a specific baby by ID.

```
GET /babies/:baby_id
```

**Response:**
```json
{
  "baby_id": "uuid",
  "identifier": "Emma",
  "color_index": 0,
  "created_at": "2025-01-15T10:00:00Z"
}
```

#### Create Baby

Create a new baby profile.

```
POST /babies
Content-Type: application/json

{
  "identifier": "Oliver",
  "color_index": 1
}
```

**Response:**
```json
{
  "baby_id": "uuid",
  "identifier": "Oliver",
  "color_index": 1,
  "created_at": "2025-01-20T14:30:00Z"
}
```

---

### Feed Entries

#### List Feed Entries

Get feed entries for a baby.

```
GET /babies/:baby_id/feeds
```

**Query Parameters:**
- `limit` (integer): Number of entries (default: 50, max: 100)
- `offset` (integer): Pagination offset
- `start_date` (ISO 8601): Filter by start date
- `end_date` (ISO 8601): Filter by end date
- `order` (string): 'asc' or 'desc' (default: 'desc')

**Example:**
```
GET /babies/uuid/feeds?limit=20&start_date=2025-01-01T00:00:00Z
```

**Response:**
```json
{
  "feeds": [
    {
      "entry_id": "uuid",
      "baby_id": "uuid",
      "start_time": "2025-01-20T10:00:00Z",
      "end_time": "2025-01-20T10:25:00Z",
      "notes": "Good feeding",
      "created_at": "2025-01-20T10:25:30Z"
    }
  ],
  "pagination": {
    "limit": 20,
    "offset": 0,
    "total": 150
  }
}
```

#### Get Feed Entry

Get a specific feed entry.

```
GET /feeds/:entry_id
```

**Response:**
```json
{
  "entry_id": "uuid",
  "baby_id": "uuid",
  "start_time": "2025-01-20T10:00:00Z",
  "end_time": "2025-01-20T10:25:00Z",
  "notes": "Good feeding",
  "created_at": "2025-01-20T10:25:30Z",
  "updated_at": "2025-01-20T10:25:30Z"
}
```

#### Create Feed Entry

Create a new feed entry.

```
POST /babies/:baby_id/feeds
Content-Type: application/json

{
  "start_time": "2025-01-20T10:00:00Z",
  "end_time": "2025-01-20T10:25:00Z",
  "notes": "Good feeding"
}
```

**Response:**
```json
{
  "entry_id": "uuid",
  "baby_id": "uuid",
  "start_time": "2025-01-20T10:00:00Z",
  "end_time": "2025-01-20T10:25:00Z",
  "notes": "Good feeding",
  "created_at": "2025-01-20T10:25:30Z"
}
```

#### Update Feed Entry

Update an existing feed entry.

```
PATCH /feeds/:entry_id
Content-Type: application/json

{
  "notes": "Updated notes",
  "end_time": "2025-01-20T10:30:00Z"
}
```

**Response:**
```json
{
  "entry_id": "uuid",
  "baby_id": "uuid",
  "start_time": "2025-01-20T10:00:00Z",
  "end_time": "2025-01-20T10:30:00Z",
  "notes": "Updated notes",
  "updated_at": "2025-01-20T11:00:00Z"
}
```

#### Delete Feed Entry

Delete a feed entry (soft delete).

```
DELETE /feeds/:entry_id
```

**Response:**
```json
{
  "message": "Feed entry deleted successfully"
}
```

---

### Analytics

#### Get Feeding Statistics

Get analytics for a baby.

**Premium Feature** - Requires premium subscription.

```
GET /babies/:baby_id/analytics
```

**Query Parameters:**
- `period` (string): '7d', '14d', '30d', '90d' (default: '30d')
- `timezone` (string): IANA timezone (default: UTC)

**Response:**
```json
{
  "period": "30d",
  "stats": {
    "total_feedings": 245,
    "average_duration": 23,
    "total_duration": 5635,
    "shortest_feeding": 8,
    "longest_feeding": 45,
    "feedings_per_day": 8.2,
    "average_interval": 175
  },
  "daily_breakdown": [
    {
      "date": "2025-01-20",
      "count": 9,
      "total_duration": 207,
      "average_duration": 23
    }
  ]
}
```

---

### Export

#### Export Data (JSON)

Export all user data in JSON format.

```
GET /export/json
```

**Response:**
```json
{
  "export_date": "2025-01-20T12:00:00Z",
  "user": {
    "email": "user@example.com"
  },
  "babies": [...],
  "feed_entries": [...]
}
```

#### Export Data (CSV)

Export feeding data in CSV format.

```
GET /export/csv
```

**Response:**
```
Content-Type: text/csv
Content-Disposition: attachment; filename="easybaby-export-2025-01-20.csv"

Baby,Start Time,End Time,Duration (min),Notes
Emma,2025-01-20T10:00:00Z,2025-01-20T10:25:00Z,25,Good feeding
...
```

#### Export Analytics (PDF)

Export analytics report as PDF.

**Premium Feature**

```
GET /babies/:baby_id/export/pdf
```

**Query Parameters:**
- `period` (string): '7d', '14d', '30d', '90d'

**Response:**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="feeding-report-2025-01-20.pdf"

[PDF binary data]
```

---

## Webhooks

Subscribe to events in EasyBaby to receive real-time notifications.

### Available Events

- `feed.created` - New feed entry created
- `feed.updated` - Feed entry updated
- `feed.deleted` - Feed entry deleted
- `baby.created` - New baby added
- `subscription.updated` - Subscription status changed

### Webhook Format

```json
POST https://your-endpoint.com/webhook
Content-Type: application/json
X-EasyBaby-Signature: sha256=...

{
  "event": "feed.created",
  "timestamp": "2025-01-20T10:25:00Z",
  "data": {
    "entry_id": "uuid",
    "baby_id": "uuid",
    "start_time": "2025-01-20T10:00:00Z",
    "end_time": "2025-01-20T10:25:00Z"
  }
}
```

### Signature Verification

```javascript
const crypto = require('crypto');

function verifyWebhook(payload, signature, secret) {
  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(digest)
  );
}
```

---

## FHIR Integration

EasyBaby supports FHIR R4 for healthcare interoperability.

### Export FHIR Bundle

```
GET /export/fhir
Accept: application/fhir+json
```

**Response:**
```json
{
  "resourceType": "Bundle",
  "type": "collection",
  "entry": [
    {
      "fullUrl": "urn:uuid:entry-id",
      "resource": {
        "resourceType": "Observation",
        "id": "entry-id",
        "status": "final",
        "category": [{
          "coding": [{
            "system": "http://terminology.hl7.org/CodeSystem/observation-category",
            "code": "vital-signs"
          }]
        }],
        "code": {
          "coding": [{
            "system": "http://loinc.org",
            "code": "69444-5",
            "display": "Infant feeding method"
          }]
        },
        "effectivePeriod": {
          "start": "2025-01-20T10:00:00Z",
          "end": "2025-01-20T10:25:00Z"
        }
      }
    }
  ]
}
```

### FHIR Observation Resource

Each feeding session is represented as an Observation resource following FHIR standards.

**LOINC Codes:**
- `69444-5` - Infant feeding method
- `9279-1` - Respiratory rate
- Custom extensions for app-specific data

---

## Health API Integration

### Apple HealthKit

EasyBaby can sync with Apple HealthKit (iOS only).

**Data Types:**
- Feeding sessions
- Duration
- Timestamps

**Permission Levels:**
- Read: View HealthKit data
- Write: Save feeding sessions to HealthKit

**Implementation:**
```javascript
// Native iOS implementation required
// See DEPLOYMENT_GUIDE.md for Capacitor setup
```

### Android Health Connect

Similar integration available for Android Health Connect.

**Data Types:**
- Nutrition (feeding)
- Timestamps

---

## Error Codes

### Standard HTTP Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

### Custom Error Codes

```json
{
  "error": "error_code",
  "message": "Human-readable message",
  "details": {}
}
```

**Error Codes:**
- `invalid_request` - Malformed request
- `authentication_required` - Missing or invalid auth token
- `permission_denied` - Insufficient permissions
- `resource_not_found` - Resource doesn't exist
- `rate_limit_exceeded` - Too many requests
- `validation_error` - Invalid input data
- `premium_required` - Feature requires premium subscription

---

## SDK & Libraries

### Official SDKs

**JavaScript/TypeScript:**
```bash
npm install @easybaby/sdk
```

```javascript
import { EasyBabyClient } from '@easybaby/sdk';

const client = new EasyBabyClient({
  accessToken: 'your-token',
});

const babies = await client.babies.list();
```

**Python:**
```bash
pip install easybaby-sdk
```

```python
from easybaby import Client

client = Client(access_token='your-token')
babies = client.babies.list()
```

---

## Partner Integrations

### White-Label API

Custom branding and endpoints available for partners.

**Features:**
- Custom domain
- Branded responses
- Dedicated infrastructure
- Priority support

**Contact:** partnerships@easybaby.app

### Healthcare Provider Integration

HIPAA-compliant API for healthcare providers.

**Features:**
- BAA (Business Associate Agreement)
- FHIR-compliant exports
- HL7 integration
- Secure data transmission

**Contact:** healthcare@easybaby.app

---

## API Changelog

### v1.0.0 (2025-01-20)
- Initial API release
- Babies endpoints
- Feed entries endpoints
- Analytics endpoints
- Export endpoints
- FHIR support

---

## Support

**Technical Support:**
- Email: api@easybaby.app
- Response time: 24 hours

**Documentation:**
- https://easybaby.app/docs/api
- https://github.com/easybaby/api-examples

**Status Page:**
- https://status.easybaby.app

---

## Terms of Use

By using the EasyBaby API, you agree to:
- Comply with rate limits
- Respect user privacy
- Follow GDPR/CCPA requirements
- Not abuse the service
- Attribute EasyBaby appropriately

Full API Terms: https://easybaby.app/api-terms
