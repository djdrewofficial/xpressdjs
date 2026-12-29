import { createAttribution } from "./attribution.js";
import { publicPath } from "../../lib/lead/attribution.js";
import {
  HOLD_KEY,
  STORAGE_KEY,
  CHAT_STORAGE_PREFIXES,
  isMeasurementCookie,
  isReplayCookie,
  parseStored,
  serializeChoice,
  shouldLoadAnalytics,
  shouldLoadReplay,
  undecided,
  withdrawalPlan,
} from "../../lib/consent/state.js";

function readConfig() {
  const el = document.getElementById("xe-consent-config");
  if (!el) return null;
  try {
    return JSON.parse(el.textContent || "");
  } catch {
    return null;
  }
}

function storageGet(store, key) {
  try {
    return { ok: true, value: store.getItem(key) };
  } catch {
    return { ok: false, value: null };
  }
}

function storageSet(store, key, value) {
  try {
    store.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function storageDel(store, key) {
  try {
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function readLocalChoice() {
  const got = storageGet(localStorage, STORAGE_KEY);
  if (!got.ok) return null;
  return parseStored(got.value);
}

/** What the next load of this tab would apply. A same-tab hold beats a stale Allow. */
function readBootChoice() {
  const held = storageGet(sessionStorage, HOLD_KEY);
  if (held.ok && held.value) return parseStored(held.value);
  return readLocalChoice();
}

/**
 * Write the choice. If localStorage cannot be replaced, delete it.
 * If it still cannot be removed, keep a same-tab hold so reload does not
 * reapply a stale Allow. The hold does not reach other tabs.
 * Returns the choice the next boot of this tab would use, or null if that
 * record cannot be made to match `partial`.
 */
function forcePersist(partial) {
  const raw = serializeChoice(partial);
  const intended = parseStored(raw);
  if (storageSet(localStorage, STORAGE_KEY, raw)) {
    const back = storageGet(localStorage, STORAGE_KEY);
    if (back.ok && back.value === raw) {
      storageDel(sessionStorage, HOLD_KEY);
      return intended;
    }
  }
  if (storageDel(localStorage, STORAGE_KEY)) {
    const back = storageGet(localStorage, STORAGE_KEY);
    if (back.ok && (back.value == null || back.value === "")) {
      storageDel(sessionStorage, HOLD_KEY);
      return undecided();
    }
  }
  if (storageSet(sessionStorage, HOLD_KEY, raw)) return intended;
  return null;
}

function expireCookie(name) {
  const base = name + "=; Max-Age=0; path=/; SameSite=Lax";
  document.cookie = base;
  const host = location.hostname;
  document.cookie = base + "; domain=" + host;
  const parts = host.split(".");
  if (parts.length > 1) document.cookie = base + "; domain=." + parts.slice(-2).join(".");
}

/** JS-readable first-party cookies only. Not HttpOnly, third-party, or vendor-side records. */
function clearCookies(match) {
  document.cookie.split(";").forEach(function (part) {
    const name = part.split("=")[0].trim();
    if (name && match(name)) expireCookie(name);
  });
}

/** Clear leftover LeadConnector chat keys from older site versions. */
function clearChatStorage() {
  try {
    Object.keys(localStorage).forEach(function (key) {
      if (CHAT_STORAGE_PREFIXES.some(function (prefix) { return key.indexOf(prefix) === 0; })) {
        localStorage.removeItem(key);
      }
    });
    sessionStorage.removeItem("i18n.en-us");
  } catch { /* ignore */ }
}

function element(tag, attrs, text) {
  const node = document.createElement(tag);
  if (attrs) {
    Object.keys(attrs).forEach(function (key) {
      if (key === "class") node.className = attrs[key];
      else if (attrs[key] != null) node.setAttribute(key, String(attrs[key]));
    });
  }
  if (text) node.textContent = text;
  return node;
}

function focusWithoutScroll(node) {
  if (!node || typeof node.focus !== "function") return;
  try { node.focus({ preventScroll: true }); } catch { try { node.focus(); } catch { /* ignore */ } }
}

function scrollToY(y) {
  // CSS uses scroll-behavior: smooth. behavior:"auto" still follows that CSS
  // value in Chromium, so use "instant" for an immediate jump after reload.
  try {
    window.scrollTo({ top: y, left: 0, behavior: "instant" });
  } catch {
    window.scrollTo(0, y);
  }
}

function reloadKeepingPlace() {
  try { sessionStorage.setItem("xe-scroll", String(window.scrollY || 0)); } catch { /* ignore */ }
  location.reload();
}

function restoreScroll() {
  let raw = null;
  try { raw = sessionStorage.getItem("xe-scroll"); } catch { return; }
  if (raw == null) return;
  try { sessionStorage.removeItem("xe-scroll"); } catch { /* ignore */ }
  const y = Number(raw);
  if (!Number.isFinite(y) || y <= 0) return;
  const apply = () => scrollToY(y);
  apply();
  requestAnimationFrame(apply);
  window.addEventListener("load", apply, { once: true });
}

export function bootConsent() {
  if (window.__xeConsentBooted) return;
  const cfg = readConfig();
  if (!cfg || !cfg.strings) return;
  window.__xeConsentBooted = true;
  restoreScroll();
  clearChatStorage();

  const s = cfg.strings;
  let analyticsInjected = false;
  let replayInjected = false;
  let lastFocus = null;
  let memoryChoice = undecided();
  const visit = createAttribution(() => shouldLoadAnalytics(memoryChoice) && shouldLoadAnalytics(readBootChoice()));

  const region = element("div", { class: "consent-region", role: "region", "aria-label": s.bannerTitle });
  const copy = element("p", { class: "consent-copy" });
  copy.append(document.createTextNode(s.bannerBody + " "), element("a", { href: cfg.privacyHref }, s.privacy));
  const actions = element("div", { class: "consent-actions" });
  const acceptBtn = element("button", { type: "button", "data-consent-accept": "" }, s.accept);
  const customBtn = element("button", { type: "button", "data-consent-customize": "" }, s.customize);
  const rejectBtn = element("button", { type: "button", "data-consent-reject": "" }, s.reject);
  actions.append(acceptBtn, customBtn, rejectBtn);
  region.append(copy, actions);

  const dialog = element("div", {
    class: "consent-dialog",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "consent-dialog-title",
    hidden: "",
  });
  const card = element("div", { class: "consent-dialog-card" });
  card.append(
    element("h2", { id: "consent-dialog-title" }, s.dialogTitle),
    element("p", { class: "consent-copy" }, s.dialogBody),
  );
  const analyticsLabel = element("label", { class: "consent-check" });
  const analyticsBox = element("input", { type: "checkbox", "data-consent-analytics": "" });
  analyticsLabel.append(analyticsBox, element("span", null, s.analyticsLabel));
  const replayLabel = element("label", { class: "consent-check" });
  const replayBox = element("input", { type: "checkbox", "data-consent-replay": "" });
  replayLabel.append(replayBox, element("span", null, s.replayLabel));
  card.append(
    analyticsLabel,
    element("p", { class: "consent-hint" }, s.analyticsHint),
    replayLabel,
    element("p", { class: "consent-hint" }, s.replayHint),
  );
  const dialogActions = element("div", { class: "consent-actions" });
  const saveBtn = element("button", { type: "button", "data-consent-save": "" }, s.save);
  const closeBtn = element("button", { type: "button", "data-consent-close": "" }, s.close);
  dialogActions.append(saveBtn, closeBtn);
  card.append(dialogActions, element("a", { href: cfg.privacyHref }, s.privacy));
  dialog.append(card);

  function injectedState() {
    return { analytics: analyticsInjected, replay: replayInjected, chat: false };
  }

  function loadAnalytics() {
    if (analyticsInjected || !cfg.ga4 || window.__xeVendorsDisarmed) return;
    analyticsInjected = true;
    if (cfg.promptwatch) {
      const pw = document.createElement("script");
      pw.setAttribute("data-project-id", cfg.promptwatch);
      pw.src = "https://ingest.promptwatch.com/js/client.min.js";
      document.head.appendChild(pw);
    }
    const g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + cfg.ga4;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    const page = publicPath(location.pathname);
    const fields = window.xeDimensions();
    const campaign = {};
    // Limit GA campaign overrides to a tagged entry page. The sanitized
    // location below deliberately excludes the original query string.
    if (page && page === fields.landing_path && new URLSearchParams(location.search).has("utm_source")
        && !["direct", "referral"].includes(fields.entry_source)) {
      campaign.campaign_source = fields.entry_source;
      if (fields.entry_medium) campaign.campaign_medium = fields.entry_medium;
      if (fields.entry_campaign) campaign.campaign_name = fields.entry_campaign;
      if (fields.entry_content) campaign.campaign_content = fields.entry_content;
    }
    window.gtag("config", cfg.ga4, {
      send_page_view: !!page,
      page_location: location.origin + (page || "/"),
      page_referrer: window.xeInquiryContext().sourcePage || "",
      ...campaign,
      ...fields,
    });
  }

  function loadReplay() {
    if (replayInjected || !cfg.clarity || cfg.replay === false || window.__xeVendorsDisarmed) return;
    replayInjected = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r);
      t.async = 1;
      t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", cfg.clarity);
  }

  function applyLoads(choice) {
    memoryChoice = choice;
    if (shouldLoadAnalytics(choice)) {
      visit.start();
      loadAnalytics();
    } else visit.clear();
    if (shouldLoadReplay(choice, cfg.replay)) loadReplay();
  }

  function disarmVendors() {
    window.__xeVendorsDisarmed = true;
    window.track = function () {};
    window.gtag = function () {};
    try {
      if (typeof window.clarity === "function") {
        window.clarity("consent", false);
        window.clarity("stop");
      }
    } catch { /* ignore */ }
  }

  function showBanner() {
    region.hidden = false;
    document.body.classList.add("has-consent-banner");
  }

  function hideBanner() {
    region.hidden = true;
    document.body.classList.remove("has-consent-banner");
  }

  function setInert(on) {
    Array.prototype.forEach.call(document.body.children, function (node) {
      if (node === dialog) return;
      if (on) {
        if (!node.hasAttribute("inert")) node.setAttribute("data-consent-inert", "");
        node.setAttribute("inert", "");
      } else if (node.hasAttribute("data-consent-inert")) {
        node.removeAttribute("inert");
        node.removeAttribute("data-consent-inert");
      }
    });
  }

  function focusable(root) {
    return Array.prototype.filter.call(
      root.querySelectorAll("button, a[href], input, select, textarea"),
      function (node) { return !node.disabled && !node.closest("[hidden]"); },
    );
  }

  function restoreFocus() {
    const opener = lastFocus;
    const visible = opener && opener.isConnected && !opener.closest("[hidden]") && opener.hidden !== true;
    if (visible) {
      focusWithoutScroll(opener);
      return;
    }
    // The banner buttons live early in the document. Focusing the footer
    // preference control from here scrolls the visitor to the footer.
    const active = document.activeElement;
    const hiddenFocus = active && active !== document.body && active.closest && active.closest("[hidden]");
    if (hiddenFocus) focusWithoutScroll(document.getElementById("main") || document.body);
  }

  function openDialog(opener) {
    lastFocus = opener || document.activeElement;
    const stored = readBootChoice();
    const choice = stored && (stored.decided || stored.analytics || stored.replay)
      ? stored
      : undecided();
    analyticsBox.checked = choice.analytics === true;
    replayBox.checked = choice.replay === true;
    hideBanner();
    dialog.hidden = false;
    setInert(true);
    const nodes = focusable(card);
    if (nodes[0]) focusWithoutScroll(nodes[0]);
  }

  function closeDialog() {
    dialog.hidden = true;
    setInert(false);
    const choice = readBootChoice() || memoryChoice;
    if (!choice.decided && !choice.replay) showBanner();
    restoreFocus();
  }

  function commit(partial) {
    const next = {
      decided: partial.decided === true,
      analytics: partial.analytics === true,
      replay: partial.replay === true,
      chat: false,
    };
    const bootChoice = forcePersist(next);
    const plan = withdrawalPlan({
      injected: injectedState(),
      next: next,
      persisted: bootChoice,
      replayPageEnabled: cfg.replay !== false,
    });
    if (!next.analytics) { visit.clear(); clearCookies(isMeasurementCookie); }
    if (!next.replay) {
      clearCookies(isReplayCookie);
      try { sessionStorage.removeItem("_cltk"); } catch { /* ignore */ }
    }
    clearChatStorage();
    if (!dialog.hidden) {
      dialog.hidden = true;
      setInert(false);
    }
    if (next.decided || next.replay) hideBanner();
    else showBanner();
    if (plan.disarm) disarmVendors();
    if (plan.reload) {
      reloadKeepingPlace();
      return;
    }
    if (plan.disarm) {
      memoryChoice = next;
      restoreFocus();
      return;
    }
    if (window.__xeVendorsDisarmed) {
      reloadKeepingPlace();
      return;
    }
    applyLoads(parseStored(serializeChoice(next)));
    restoreFocus();
  }

  function reconcile() {
    const choice = readBootChoice() || undecided();
    const plan = withdrawalPlan({
      injected: injectedState(),
      next: choice,
      persisted: choice,
      replayPageEnabled: cfg.replay !== false,
    });
    if (!choice.analytics) { visit.clear(); clearCookies(isMeasurementCookie); }
    if (!choice.replay) {
      clearCookies(isReplayCookie);
      try { sessionStorage.removeItem("_cltk"); } catch { /* ignore */ }
    }
    if (plan.disarm) {
      disarmVendors();
      if (plan.reload) reloadKeepingPlace();
      return;
    }
    if (window.__xeVendorsDisarmed) {
      reloadKeepingPlace();
      return;
    }
    if (choice.decided || choice.replay) hideBanner();
    applyLoads(choice);
  }

  acceptBtn.addEventListener("click", function () {
    commit({ decided: true, analytics: true, replay: true, chat: false });
  });
  rejectBtn.addEventListener("click", function () {
    commit({ decided: true, analytics: false, replay: false, chat: false });
  });
  customBtn.addEventListener("click", function () { openDialog(customBtn); });
  saveBtn.addEventListener("click", function () {
    commit({
      decided: true,
      analytics: analyticsBox.checked,
      replay: replayBox.checked,
      chat: false,
    });
  });
  closeBtn.addEventListener("click", closeDialog);

  dialog.addEventListener("keydown", function (event) {
    if (dialog.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog();
      return;
    }
    if (event.key !== "Tab") return;
    const nodes = focusable(card);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      focusWithoutScroll(last);
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      focusWithoutScroll(first);
    }
  });

  document.addEventListener("click", function (event) {
    const opener = event.target && event.target.closest && event.target.closest("[data-consent-open]");
    if (!opener) return;
    event.preventDefault();
    openDialog(opener);
  });

  window.addEventListener("storage", function (event) {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    reconcile();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") reconcile();
  });
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) reconcile();
  });

  region.hidden = true;
  // Place the cookie bar right after the skip link so keyboard users reach it early.
  const skip = document.querySelector("a.skip-link");
  if (skip && skip.parentNode) {
    skip.insertAdjacentElement("afterend", region);
  } else {
    document.body.appendChild(region);
  }
  document.body.appendChild(dialog);

  const initial = readBootChoice() || undecided();
  memoryChoice = initial;
  if (!shouldLoadAnalytics(initial)) clearCookies(isMeasurementCookie);
  if (!shouldLoadReplay(initial, true)) {
    clearCookies(isReplayCookie);
    try { sessionStorage.removeItem("_cltk"); } catch { /* ignore */ }
  }
  applyLoads(initial);
  // Staging has no tracking IDs. Privacy choices remain available in the footer.
  if (!cfg.previewHome && !initial.decided && !initial.replay) showBanner();
}
