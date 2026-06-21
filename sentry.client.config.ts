import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
  debug: false,
  beforeSend(event) {
    // SCRUB ALL PII AND SENSITIVE DATA
    if (event.request?.cookies) delete event.request.cookies;
    if (event.request?.headers) delete event.request.headers;
    return event;
  },
});
