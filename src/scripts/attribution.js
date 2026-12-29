import { cleanAttribution, dimensions, publicPath, visit } from "../../lib/lead/attribution.js";

const KEY = "xe-visit";
const MAX_AGE = 30 * 60 * 1000;

// No cross-tab identifier. A visit begins on the first page where the
// visitor agrees to analytics. Staging can preview this locally without IDs.
export function createAttribution(hasPermission) {
  let current = null;
  let lastPageAt = 0;
  function clear() {
    current = null;
    lastPageAt = 0;
    try { sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  }
  function allowed() {
    try { return !window.__xeVendorsDisarmed && hasPermission(); } catch { return false; }
  }
  function snapshot() {
    if (!allowed() || Date.now() - lastPageAt >= MAX_AGE) clear();
    return current;
  }
  function start() {
    if (!allowed()) return clear();
    if (current) return;
    let first = null;
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY));
      const age = Date.now() - saved?.at;
      if (age >= 0 && age < MAX_AGE) first = cleanAttribution(saved?.data);
    } catch { /* missing or blocked storage */ }
    current = visit(new URL(location.href), document.referrer, first);
    if (!current) return clear();
    lastPageAt = Date.now();
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ at: lastPageAt, data: current }));
    } catch { /* in-memory only */ }
  }
  function formContext() {
    const attribution = snapshot();
    if (!attribution) return {};
    let sourcePage = "";
    try {
      const ref = new URL(document.referrer);
      const path = ref.origin === location.origin && publicPath(ref.pathname);
      if (path) sourcePage = "https://xpressdjs.com" + path;
    } catch { /* no referring page */ }
    return { attribution, sourcePage };
  }
  window.xeInquiryContext = formContext;
  window.xeDimensions = () => dimensions(snapshot());
  return { start, clear };
}
