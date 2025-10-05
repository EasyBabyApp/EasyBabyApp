# EasyBaby - Deployment & Scaling Guide

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Database Setup](#database-setup)
4. [Application Deployment](#application-deployment)
5. [Native App Deployment](#native-app-deployment)
6. [Performance & Scaling](#performance--scaling)
7. [Monitoring & Alerting](#monitoring--alerting)
8. [Security Checklist](#security-checklist)

---

## Prerequisites

### Required Services
- **Supabase Project** (Database, Auth, Realtime)
- **Stripe Account** (for payments)
- **Domain & SSL Certificate**
- **CDN** (Cloudflare, AWS CloudFront, or Fastly)

### Development Tools
- Node.js 18+ and npm
- Git
- Supabase CLI (optional)

---

## Environment Setup

### 1. Environment Variables

Create `.env.production` file:

```bash
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Stripe (Payment Processing)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# App Configuration
VITE_APP_URL=https://easybaby.app
VITE_ENVIRONMENT=production

# Optional: Analytics
VITE_GA_TRACKING_ID=G-XXXXXXXXXX
```

### 2. Build Configuration

Update `vite.config.ts` for production:

```typescript
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'supabase-vendor': ['@supabase/supabase-js'],
        },
      },
    },
  },
});
```

---

## Database Setup

### 1. Supabase Project Configuration

**Enable Required Extensions:**
```sql
-- Already enabled by migrations
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_cron";
```

**Configure Row Level Security:**
- All migrations include RLS policies
- Verify policies are active: `SELECT * FROM pg_policies;`

### 2. Database Backups

**Automated Backups (Supabase):**
- Supabase Pro: Daily automatic backups
- Point-in-time recovery available
- Manual backups via Dashboard > Database > Backups

**Manual Backup Script:**
```bash
pg_dump -h db.your-project.supabase.co \
  -U postgres \
  -d postgres \
  --clean \
  --if-exists \
  > backup-$(date +%Y%m%d).sql
```

### 3. Database Optimization

**Indexes (already created):**
- All foreign keys indexed
- Timestamp columns indexed for queries
- Composite indexes for common queries

**Vacuum & Analyze:**
```sql
-- Schedule weekly via pg_cron
SELECT cron.schedule(
  'weekly-vacuum',
  '0 2 * * 0',
  'VACUUM ANALYZE;'
);
```

---

## Application Deployment

### Option 1: Vercel (Recommended)

**1. Install Vercel CLI:**
```bash
npm install -g vercel
```

**2. Deploy:**
```bash
npm run build
vercel --prod
```

**3. Configure Environment Variables:**
- Go to Vercel Dashboard > Project Settings > Environment Variables
- Add all variables from `.env.production`

**4. Configure Domain:**
- Add custom domain in Vercel
- Configure DNS records
- SSL is automatic via Vercel

### Option 2: Netlify

**1. Build Command:**
```bash
npm run build
```

**2. Publish Directory:**
```
dist
```

**3. netlify.toml:**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

### Option 3: AWS S3 + CloudFront

**1. Build and Upload:**
```bash
npm run build
aws s3 sync dist/ s3://easybaby-app --delete
```

**2. CloudFront Configuration:**
- Origin: S3 bucket
- Viewer Protocol: Redirect HTTP to HTTPS
- Compress Objects: Yes
- Cache Policy: CachingOptimized
- Custom Error Response: 404 → /index.html (200)

**3. SSL Certificate:**
- Request via AWS Certificate Manager
- Add to CloudFront distribution

---

## Native App Deployment

### PWA (Progressive Web App)

**1. Manifest Configuration:**
- Already created: `public/manifest.json`
- Add app icons (192x192, 512x512)
- Configure start_url and theme colors

**2. Service Worker:**
Create `public/service-worker.js`:
```javascript
const CACHE_NAME = 'easybaby-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
```

**3. Register Service Worker:**
In `main.tsx`:
```typescript
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/service-worker.js');
}
```

### iOS App Store (via Capacitor)

**1. Install Capacitor:**
```bash
npm install @capacitor/core @capacitor/cli @capacitor/ios
npx cap init
```

**2. Add iOS Platform:**
```bash
npx cap add ios
npm run build
npx cap sync
```

**3. Configure iOS:**
- Open in Xcode: `npx cap open ios`
- Set app ID, version, icons
- Configure capabilities (HealthKit, Push Notifications)
- Add privacy usage descriptions in Info.plist

**4. Build & Submit:**
```bash
# Archive in Xcode
# Validate & Upload to App Store Connect
```

**App Store Requirements:**
- Privacy Policy URL
- Support URL
- Age rating: 4+
- Categories: Health & Fitness, Lifestyle
- Screenshots (6.5", 5.5" devices)

### Android Play Store (via Capacitor)

**1. Add Android Platform:**
```bash
npx cap add android
npm run build
npx cap sync
```

**2. Configure Android:**
- Open in Android Studio: `npx cap open android`
- Set app ID, version, icons
- Configure permissions in AndroidManifest.xml
- Add Health Connect permissions

**3. Build APK/Bundle:**
```bash
cd android
./gradlew bundleRelease
```

**4. Sign & Upload:**
- Generate signing key
- Sign bundle
- Upload to Play Console

**Play Store Requirements:**
- Privacy Policy URL
- Data safety form
- Content rating
- Store listing (screenshots, descriptions)

---

## Performance & Scaling

### 1. Caching Strategy

**Client-Side Caching:**
- Already implemented in `src/lib/cache.ts`
- 5-minute default TTL
- Automatic cleanup

**CDN Caching:**
```
Cache-Control headers:
- Static assets: max-age=31536000, immutable
- HTML: no-cache
- API responses: no-store
```

**Supabase Caching:**
- Use connection pooling (Supavisor)
- Enable PostgREST caching for read-heavy endpoints

### 2. Database Scaling

**Vertical Scaling:**
- Upgrade Supabase plan
- Monitor database metrics
- Scale when CPU > 70% sustained

**Horizontal Scaling:**
- Read replicas for analytics queries
- Connection pooling via Supavisor
- Partition large tables (feed_entries by date)

**Table Partitioning Example:**
```sql
-- Partition feed_entries by month
CREATE TABLE feed_entries_2025_01 PARTITION OF feed_entries
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
```

### 3. Application Scaling

**Load Balancing:**
- Vercel: Automatic scaling
- Custom: Use AWS ALB or Nginx

**Auto-Scaling Configuration:**
```yaml
# Example: AWS ECS Task Definition
autoScalingConfiguration:
  minCapacity: 2
  maxCapacity: 10
  targetCPUUtilization: 70
```

### 4. CDN Configuration

**Cloudflare (Recommended):**
- Enable auto minification
- Enable Brotli compression
- Configure caching rules
- Enable HTTPS rewrites
- Set up firewall rules

**Cache Rules:**
```
/*.js → Cache Everything, Edge TTL: 30 days
/*.css → Cache Everything, Edge TTL: 30 days
/*.png → Cache Everything, Edge TTL: 30 days
/api/* → Bypass cache
```

---

## Monitoring & Alerting

### 1. Application Monitoring

**Metrics to Track:**
- Response times (p50, p95, p99)
- Error rates
- Active users
- Database connections
- Memory usage

**Tools:**
- Supabase Dashboard (Database metrics)
- Vercel Analytics
- Sentry (Error tracking)
- Google Analytics (User behavior)

### 2. Database Monitoring

**Key Metrics:**
- Active connections
- Query performance
- Table sizes
- Index usage
- Slow queries

**Alerts:**
```sql
-- Find slow queries
SELECT
  query,
  calls,
  mean_exec_time,
  max_exec_time
FROM pg_stat_statements
WHERE mean_exec_time > 1000
ORDER BY mean_exec_time DESC
LIMIT 10;
```

### 3. Error Tracking (Sentry)

**Install:**
```bash
npm install @sentry/react
```

**Configure:**
```typescript
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: 'your-sentry-dsn',
  environment: 'production',
  tracesSampleRate: 0.1,
});
```

### 4. Uptime Monitoring

**Services:**
- UptimeRobot (free tier)
- Pingdom
- StatusCake

**Endpoints to Monitor:**
- https://easybaby.app (200 OK)
- https://easybaby.app/api/health (custom health check)
- Supabase API availability

---

## Security Checklist

### Pre-Deployment

- [ ] All environment variables secured
- [ ] Stripe keys in production mode
- [ ] RLS enabled on all tables
- [ ] SSL/TLS configured
- [ ] CSP headers configured
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation on all forms
- [ ] SQL injection prevention verified
- [ ] XSS protection verified
- [ ] Audit logs functional
- [ ] Error messages sanitized (no stack traces in prod)

### Post-Deployment

- [ ] Penetration testing completed
- [ ] Security headers verified
- [ ] Dependency audit: `npm audit`
- [ ] GDPR compliance verified
- [ ] Privacy policy live
- [ ] Terms of service live
- [ ] Backup system tested
- [ ] Disaster recovery plan documented
- [ ] Incident response plan ready

### Security Headers

```nginx
# Example Nginx configuration
add_header X-Frame-Options "DENY";
add_header X-Content-Type-Options "nosniff";
add_header X-XSS-Protection "1; mode=block";
add_header Referrer-Policy "strict-origin-when-cross-origin";
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()";
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';";
```

---

## Cost Estimation

### Monthly Costs (Estimated)

**Infrastructure:**
- Supabase Pro: $25/month
- Vercel Pro: $20/month
- Domain: $15/year
- CDN (Cloudflare Pro): $20/month
- **Total: ~$65/month**

**With Growth:**
- Database: $25-200/month (based on usage)
- Hosting: $20-100/month
- Stripe: 2.9% + 30¢ per transaction
- Email service: $10-50/month

**Break-Even Analysis:**
- Premium users needed: ~15-20
- With 100 premium users: $400-500 MRR
- With 1000 premium users: $4,000-5,000 MRR

---

## Rollback Plan

### Quick Rollback Steps

**Vercel:**
```bash
# Instant rollback via dashboard or:
vercel rollback
```

**Database Migration Rollback:**
```sql
-- Down migrations (create these for each migration)
-- Reverse changes in reverse order
```

**Feature Flags:**
- Implement feature flags for major releases
- Disable problematic features without deployment

---

## Launch Checklist

### Pre-Launch (1 week before)
- [ ] All features tested
- [ ] Performance testing completed
- [ ] Load testing completed
- [ ] Security audit completed
- [ ] Legal documents finalized
- [ ] Pricing finalized
- [ ] Support email configured
- [ ] Analytics configured
- [ ] Monitoring configured

### Launch Day
- [ ] Deploy to production
- [ ] Verify all features working
- [ ] Test payment flow
- [ ] Test signup flow
- [ ] Monitor error rates
- [ ] Monitor performance
- [ ] Announce launch
- [ ] Social media posts
- [ ] Email to beta users

### Post-Launch (Week 1)
- [ ] Daily monitoring
- [ ] User feedback collection
- [ ] Bug fixes
- [ ] Performance optimization
- [ ] Marketing push
- [ ] Support response
- [ ] Metrics review

---

## Support & Maintenance

### Daily Tasks
- Monitor error rates
- Review support tickets
- Check uptime

### Weekly Tasks
- Review analytics
- Database health check
- Security updates
- Dependency updates

### Monthly Tasks
- Performance review
- Cost review
- Feature planning
- A/B test results
- Backup verification

---

## Additional Resources

**Documentation:**
- Supabase Docs: https://supabase.com/docs
- Stripe Docs: https://stripe.com/docs
- React Docs: https://react.dev

**Community:**
- Discord Server (create one)
- GitHub Discussions
- Support Email: support@easybaby.app

---

## Conclusion

This deployment guide covers all aspects of launching and scaling EasyBaby. Follow the checklists carefully and monitor metrics closely during the first weeks of operation.

For questions or issues, contact: devops@easybaby.app
