import { supabase } from './supabase';

let sessionId: string | null = null;

function getSessionId(): string {
  if (!sessionId) {
    sessionId = `session-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  }
  return sessionId;
}

export async function trackEvent(
  eventName: string,
  category: string,
  properties?: Record<string, any>
): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    await supabase.rpc('track_event', {
      user_uuid: user?.id || null,
      event_name: eventName,
      event_category: category,
      properties: properties || {},
      session_id: getSessionId(),
    });
  } catch (error) {
    console.error('Failed to track event:', error);
  }
}

export async function trackPageView(page: string): Promise<void> {
  await trackEvent('page_view', 'navigation', { page });
}

export async function trackConversion(type: string, value?: number): Promise<void> {
  await trackEvent('conversion', 'business', { type, value });
}

export async function trackFeatureUsage(feature: string): Promise<void> {
  await trackEvent('feature_used', 'engagement', { feature });
}

export async function trackError(error: Error, context?: string): Promise<void> {
  await trackEvent('error', 'system', {
    message: error.message,
    stack: error.stack?.substring(0, 500),
    context,
  });
}

export async function trackPerformance(metric: string, value: number): Promise<void> {
  await trackEvent('performance', 'system', { metric, value });
}

export function startPerformanceTracking(): {
  end: (metric: string) => void;
} {
  const startTime = performance.now();

  return {
    end: (metric: string) => {
      const duration = performance.now() - startTime;
      trackPerformance(metric, duration);
    },
  };
}

export async function initializeTelemetry(): Promise<void> {
  trackPageView(window.location.pathname);

  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            trackPerformance('page_load', navEntry.loadEventEnd - navEntry.fetchStart);
          }
        }
      });

      observer.observe({ entryTypes: ['navigation'] });
    } catch (error) {
      console.error('Failed to initialize performance observer:', error);
    }
  }

  window.addEventListener('error', (event) => {
    trackError(event.error, 'global_error_handler');
  });

  window.addEventListener('unhandledrejection', (event) => {
    trackError(new Error(event.reason), 'unhandled_promise_rejection');
  });
}
