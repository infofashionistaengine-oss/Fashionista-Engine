import { env } from "./env.js";

// Loaded only when it is used, so development and tests never talk to Sentry
const Sentry = env.SENTRY_DSN ? await import("@sentry/node") : null;

Sentry?.init({
  dsn: env.SENTRY_DSN,
  environment: env.NODE_ENV,
  // By default Sentry also collects cookies, request bodies and local variables. Those hold codes and
  // session IDs here, so nothing is collected on its own: only what alert() and error() send.
  defaultIntegrations: false,
  dataCollection: {
    userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false,
    databaseQueryData: false, stackFrameVariables: false, hostName: false,
  },
});

export const monitor = {
  alert: (message) => { Sentry?.captureMessage(message, "warning"); },
  error: (err) => { Sentry?.captureException(err); },
  /** Sends what is still waiting, before the server stops. */
  close: () => Sentry?.close(2000),
};
