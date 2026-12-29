/**
 * Launch requirements shared by /api/lead and the scheduled alert Worker.
 * ALLOW_HTTP_ALERT_WEBHOOK exists only for local testing against a mock.
 */
export function validAlertRoute(env) {
  try {
    const target = new URL(env.LEAD_ALERT_WEBHOOK_URL);
    const mock = env.ALLOW_HTTP_ALERT_WEBHOOK && target.protocol === "http:" &&
      ["127.0.0.1", "localhost", "[::1]"].includes(target.hostname);
    if ((target.protocol !== "https:" && !mock) || target.username || target.password) return false;
    // An old S1 contact-write hook must never be used for completed alerts.
    // Ignore query parameters and trailing slashes when comparing destinations.
    const route = url => url.origin + url.pathname.replace(/\/+$/, "");
    if (env.GHL_WEBHOOK_URL && route(target) === route(new URL(env.GHL_WEBHOOK_URL))) return false;
    if (target.hostname === "services.leadconnectorhq.com" &&
        !target.pathname.startsWith("/hooks/" + env.GHL_LOCATION_ID + "/")) return false;
    return true;
  } catch {
    return false;
  }
}

export function configChecks(env) {
  const checks = {
    leadsDb: !!env.LEADS_DB,
    ghlApiToken: !!env.GHL_API_TOKEN,
    ghlLocationId: !!env.GHL_LOCATION_ID,
    alertWebhook: validAlertRoute(env),
  };
  const missing = Object.keys(checks).filter((k) => !checks[k]);
  return { ready: missing.length === 0, checks, missing };
}
