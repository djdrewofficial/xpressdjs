/* Two-step "Check Availability" inquiry → consultation calendar.
   Page provides window.__leadCfg:
     { locale, consentText, turnstileKey, bookingUrl, i18n: { next, submit, sending, summary, errors{}, codes{} } }

   Flow:
   - Back / Next move between steps; nothing is sent until the visitor submits
     the COMPLETE inquiry on step 2 (no partial / exit / idle captures).
   - Each inquiry carries a submission ID (kept in sessionStorage until it is
     saved) so a retry can never create a second inquiry — the server keeps
     the durable record of which IDs were already saved.
   - Answers are kept in sessionStorage while the visitor is working, so a
     failed submit or an accidental reload doesn't lose them. SMS consent is
     never restored — the box must be ticked by the visitor every time.
   - Only after the server confirms the contact is saved in HighLevel does the
     next step appear. A wedding is offered the consultation calendar. Every
     other event type gets the thank-you confirmation and no calendar, embed,
     or booking link. Showing the calendar books nothing: a booking exists
     only once HighLevel's own widget confirms it.
   - The server sends bookConsult. The page also checks the event type against
     the wedding aliases in __leadCfg (case and Spanish labels). Both have to
     agree before the calendar is loaded. */
(function () {
  var cfg = window.__leadCfg || {};
  var t = cfg.i18n || {};
  var E = t.errors || {};
  var C = t.codes || {};
  var form = document.getElementById("lead-form");
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };

  var steps = [].slice.call(form.querySelectorAll(".form-step"));
  var stepper = $("lead-stepper");
  var dots = [].slice.call(document.querySelectorAll("#lead-stepper .step-dot"));
  var backBtn = form.querySelector('[data-nav="back"]');
  var nextBtn = form.querySelector('[data-nav="next"]');
  var nextLabel = nextBtn.querySelector(".btn-label");
  var errEl = $("form-error");
  var lastIndex = steps.length - 1;
  var current = 0;
  var inFlight = false;

  // Only a local test runner can open a connected rehearsal. The public
  // preview (including any link opened directly) remains entirely local.
  var rehearsalOrigin = "http://127.0.0.1:39173";
  var rehearsal = location.origin === "https://staging.xpress.pages.dev" &&
    $("staging-result") && window.opener && location.hash === "#inquiry-rehearsal" &&
    document.referrer === rehearsalOrigin + "/";
  if (rehearsal) {
    form.querySelector(".q-note").textContent =
      "Private HighLevel test. Use only sample details. No messages or bookings.";
  }

  // ---- Session storage (best-effort; private mode may throw) ----------------
  var SID_KEY = "xe-lead-sid", DRAFT_KEY = "xe-lead-draft";
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  // Restore-time TTL, kept in sync with lib/lead/draft.js. There is no timer.
  // Editing stamps savedAt again. The submission id below is removed only
  // after a successful save, not when this window elapses. SMS consent is
  // never written into the draft.
  var DRAFT_MAX_AGE = 12 * 60 * 60 * 1000;
  function motionOK() {
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = [].map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  var submissionId = ssGet(SID_KEY);
  if (!submissionId) { submissionId = uuid(); ssSet(SID_KEY, submissionId); }

  // ---- Steps -----------------------------------------------------------------
  function show(i, opts) {
    current = i;
    updateRecap();
    steps.forEach(function (s, idx) { s.hidden = idx !== i; });
    dots.forEach(function (d, idx) {
      d.classList.toggle("active", idx === i);
      d.classList.toggle("done", idx < i);
      if (idx === i) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
    });
    if (backBtn) backBtn.hidden = i === 0;
    if (nextLabel) nextLabel.textContent = i === lastIndex ? (t.submit || "Submit") : (t.next || "Next");
    if (opts && opts.scroll && stepper) {
      // On phones the Next button sits far below the step's first field; bring
      // the top of the form back into view instead of leaving the visitor mid-page.
      var top = stepper.getBoundingClientRect().top;
      if (top < 94 || top > window.innerHeight * 0.5) stepper.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto", block: "start" });
    }
    if (!opts || !opts.noFocus) {
      var f = Array.from(steps[i].querySelectorAll("input,select,textarea")).find(function (field) {
        return !field.disabled && !field.closest("[hidden]") && field.type !== "hidden";
      });
      if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    }
    saveDraft();
  }

  // ---- Field rules (mirror lib/lead/validate.js; the server re-checks) ------
  function todayEastern() {
    return new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(new Date());
  }
  function phoneOk(v) {
    var s = String(v || "").trim(), digits = s.replace(/\D/g, "");
    if (s.charAt(0) === "+" && s.indexOf("+1") !== 0) return digits.length >= 8 && digits.length <= 15;
    if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.slice(1);
    return digits.length === 10 && !/^[01]/.test(digits) && !/^[01]/.test(digits.slice(3));
  }
  var EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[A-Za-z]{2,}$/;

  function wantsSms() {
    var m = form.querySelector('input[name="preferredMethod"]:checked');
    return !!m && m.value === "SMS";
  }

  /** Error code for one field, or "" when it's fine. */
  function fieldCode(el) {
    if (el.disabled) return "";
    var v = (el.value || "").trim();
    if (el.id === "notes" && v.length > el.maxLength) return "notes_too_long";
    if (el.id === "smsConsent") return wantsSms() && !el.checked ? "consent_required_for_sms" : "";
    if (el.type === "radio") {
      if (!el.required || radioVal(el.name)) return "";
      return el.name === "relation" ? "role_required" : "required";
    }
    if (el.required && !v) return "required";
    if (!v) return "";
    switch (el.id) {
      case "email": return EMAIL_RE.test(v) ? "" : "invalid_email";
      case "phone": return phoneOk(v) ? "" : "invalid_phone";
      case "eventDate":
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return "invalid_date";
        return v < todayEastern() ? "past_date" : (v > el.max ? "date_too_far" : "");
      case "guests": return /^\d+$/.test(v) && +v >= 1 && +v <= 5000 ? "" : "invalid_guests";
    }
    if (el.maxLength > 0 && v.length > el.maxLength) return "too_long";
    return "";
  }

  function flag(el, code) {
    el.setCustomValidity(code ? (E[code] || E.invalid || "Please check this field.") : "");
    if (code) {
      el.setAttribute("aria-invalid", "true");
      if (errEl) el.setAttribute("aria-describedby", "form-error");
    } else {
      el.removeAttribute("aria-invalid");
      if (el.getAttribute("aria-describedby") === "form-error") el.removeAttribute("aria-describedby");
    }
  }

  function validStep(i) {
    var fields = steps[i].querySelectorAll("input, select, textarea");
    for (var k = 0; k < fields.length; k++) {
      var el = fields[k];
      if (el.disabled || el.id === "formWebsite") continue;
      var code = fieldCode(el);
      flag(el, code);
      if (code) {
        showError(E[code] || E.invalid, { keepFocus: true });
        el.reportValidity();
        return false;
      }
    }
    return true;
  }

  // Clear a field's custom error as soon as the visitor edits it.
  function clearFlag(e) {
    var el = e.target;
    if (!el || !el.setCustomValidity) return;
    if (el.hasAttribute("aria-invalid")) hideError();
    if (el.type === "radio") {
      form.querySelectorAll('input[name="' + el.name + '"]').forEach(function (r) {
        if (r.hasAttribute("aria-invalid")) hideError();
        flag(r, "");
      });
    } else {
      el.setCustomValidity("");
      el.removeAttribute("aria-invalid");
      if (el.getAttribute("aria-describedby") === "form-error") el.removeAttribute("aria-describedby");
    }
    if (el.name === "preferredMethod" && $("smsConsent")) {
      if ($("smsConsent").hasAttribute("aria-invalid")) hideError();
      flag($("smsConsent"), "");
    }
  }

  // ---- Event-specific fields -------------------------------
  var eventType = $("eventType"), grpOther = $("grp-other"), grpRelation = $("grp-relation"),
      otherSelect = $("eventTypeOther");
  var relationRadios = form.querySelectorAll('input[name="relation"]');

  function setGroup(group, fields, on) {
    if (group) group.hidden = !on;
    fields.forEach(function (el) {
      if (!el) return;
      el.disabled = !on;
      if (on) el.required = true;
      else {
        if (el.hasAttribute("aria-invalid")) hideError();
        flag(el, "");
        el.removeAttribute("required");
        if (el.type !== "radio") el.value = "";
        el.checked = false;
      }
    });
  }
  // Same fold as lib/lead/event-type.js: case, accents, punctuation.
  function fold(value) {
    return String(value || "").trim().toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
  }
  function aliasMatch(value, aliases) {
    return aliases.indexOf(fold(value)) !== -1;
  }
  function isWeddingValue(value) {
    return aliasMatch(value, cfg.weddingAliases || ["wedding"]);
  }
  function isOtherValue(value) {
    return aliasMatch(value, cfg.otherAliases || ["other"]);
  }
  // Server flag and the submitted event type both have to say wedding.
  function offerConsult(j, payload) {
    return !!(j && j.bookConsult === true && payload && isWeddingValue(payload.eventType));
  }

  function syncPending() {
    var wedding = isWeddingValue(eventType.value);
    $("consult-info").hidden = !wedding;
    var venue = $("venuePending").checked;
    var guests = $("guestsPending").checked;
    $("venueName").disabled = venue;
    $("venueName").required = $("venueCity").required = !venue;
    $("city-optional").hidden = !venue;
    $("guests").disabled = guests;
    $("guests").required = !guests;
    ["venueName","venueCity","guests"].forEach(function (id) {
      var input = $(id);
      if (!input.required && input.hasAttribute("aria-invalid")) { flag(input, ""); hideError(); }
    });
  }
  ["venuePending", "guestsPending"].forEach(function (id) { $(id).addEventListener("change", syncPending); });
  function syncEventType() {
    syncPending();
    var v = eventType.value;
    $("organization-field").hidden = $("organization").disabled = v !== "Corporate Event";
    setGroup(grpOther, [otherSelect], isOtherValue(v));
    setGroup(grpRelation, relationRadios, isWeddingValue(v));
  }
  eventType.addEventListener("change", syncEventType);

  // Event date: today .. +5 years (server enforces the same in Eastern time).
  var dateEl = $("eventDate");
  if (dateEl) {
    var today = todayEastern();
    dateEl.min = today;
    dateEl.max = (+today.slice(0, 4) + 5) + today.slice(4);
  }

  // ---- Draft persistence -----------------------------------------------------
  var booth = $("booth"), service = $("service");
  var DRAFT_FIELDS = ["artist", "firstName", "lastName", "phone", "email", "eventType", "eventTypeOther", "eventDate",
    "guests", "venueName", "venueCity", "notes", "organization", "booth", "service"];
  var DRAFT_RADIOS = ["commLanguage", "preferredMethod", "relation"];

  function radioVal(name) { return (form.querySelector('input[name="' + name + '"]:checked') || {}).value || ""; }
  function setRadio(name, v) {
    form.querySelectorAll('input[name="' + name + '"]').forEach(function (r) { r.checked = !!v && r.value === v; });
  }

  function saveDraft() {
    if (inFlight) return;
    var d = { step: current, inquiryVersion: 2, ceremony: ceremony.checked && !ceremony.disabled };
    DRAFT_FIELDS.forEach(function (id) { var el = $(id); if (el && !el.disabled && el.value) d[id] = el.value; });
    DRAFT_RADIOS.forEach(function (n) { var v = radioVal(n); if (v) d[n] = v; });
    // An unanswered event type on a booth inquiry must stay unanswered on reload.
    d.eventType = eventType.value;
    d.venuePending = $("venueName").disabled;
    d.guestsPending = $("guests").disabled;
    d.savedAt = Date.now();
    delete d.smsConsent;
    delete d.consentText;
    ssSet(DRAFT_KEY, JSON.stringify(d));
  }
  function restoreDraft() {
    var raw = ssGet(DRAFT_KEY); if (!raw) return 0;
    var d; try { d = JSON.parse(raw); } catch (e) { ssDel(DRAFT_KEY); return 0; }
    if (!d || typeof d.savedAt !== "number" || Date.now() - d.savedAt > DRAFT_MAX_AGE || d.savedAt > Date.now() + 60000) {
      ssDel(DRAFT_KEY);
      return 0;
    }
    delete d.smsConsent;
    delete d.consentText;
    var setVal = function (id) { var el = $(id); if (el && !el.disabled && d[id] != null) el.value = d[id]; };
    ["artist", "firstName", "lastName", "phone", "email", "eventType", "booth", "service"].forEach(setVal);
    if (booth.selectedIndex < 0) booth.value = "";
    if (service.selectedIndex < 0) service.value = "";
    if (artist.selectedIndex < 0) artist.value = "";
    if (eventType.selectedIndex < 0) eventType.value = "Wedding";
    // Remove only the exact, unedited auto-fill from drafts saved by the old form.
    if (d.boothLine && typeof d.notes === "string" && d.notes.split("\n")[0] === d.boothLine) {
      var oldLabel = d.boothLine.replace(/^(Interested in|Me interesa): /, "");
      var prior = cfg.legacyBoothNames && cfg.legacyBoothNames[oldLabel];
      if (typeof prior === "string") {
        booth.value = prior;
        d.notes = d.notes.split("\n").slice(1).join("\n");
      }
    }
    ceremony.checked = d.ceremony === true;
    $("venuePending").checked = d.venuePending === true;
    $("guestsPending").checked = d.guestsPending === true;
    if (["English", "Spanish"].includes(d.commLanguage)) setRadio("commLanguage", d.commLanguage);
    if (["SMS", "Email"].includes(d.preferredMethod)) setRadio("preferredMethod", d.preferredMethod);
    setRadio("relation", d.relation);
    syncEventType();
    ["eventTypeOther", "eventDate", "guests", "venueName", "venueCity", "notes", "organization"].forEach(setVal);
    // Draft fields survive a redesign. A step number from the old order cannot.
    var target = d.inquiryVersion === 2 && d.step === 1 ? 1 : 0;
    for (var i = 0; i < target; i++) {
      var ok = [].every.call(steps[i].querySelectorAll("input, select, textarea"), function (el) {
        return el.disabled || el.id === "formWebsite" || !fieldCode(el);
      });
      if (!ok) return i;
    }
    return target;
  }

  // ---- Analytics -------------------------------------------------------------
  var started = false, reachedContact = false;
  function markStart() {
    if (started) return;
    started = true;
    try { if (window.track) window.track("form_start", { form: "check_availability" }); } catch (e) {}
  }

  form.addEventListener("input", function (e) { clearFlag(e); markStart(); saveDraft(); });
  form.addEventListener("change", function (e) { clearFlag(e); markStart(); saveDraft(); });

  // ---- Errors ----------------------------------------------------------------
  function showError(msg, opts) {
    if (!errEl) return;
    errEl.setAttribute("role", "alert");
    errEl.setAttribute("aria-live", "polite");
    errEl.setAttribute("aria-atomic", "true");
    errEl.textContent = msg;
    errEl.classList.add("is-on");
    if (!opts || !opts.keepFocus) {
      errEl.tabIndex = -1;
      try { errEl.focus(); } catch (e) {}
    }
  }
  function hideError() {
    if (!errEl) return;
    errEl.classList.remove("is-on");
    errEl.textContent = "";
    errEl.removeAttribute("role");
  }

  function fieldEl(name) {
    return $(name) || form.querySelector('input[name="' + name + '"]:not([disabled])');
  }

  /** Server validation errors → jump to the first bad field and explain it. */
  function showFieldErrors(errors) {
    var first = null;
    errors.forEach(function (er) {
      var el = fieldEl(er.field);
      if (!el || el.disabled) return;
      flag(el, er.code);
      if (!first) first = { el: el, code: er.code };
    });
    if (!first) { showError(C.generic); return; }
    var stepIdx = steps.findIndex(function (s) { return s.contains(first.el); });
    if (stepIdx > -1 && stepIdx !== current) show(stepIdx, { scroll: true, noFocus: true });
    showError((t.summary ? t.summary + " " : "") + (E[first.code] || E.invalid), { keepFocus: true });
    first.el.reportValidity();
  }

  // ---- Submit ----------------------------------------------------------------
  function interests() {
    return [booth, service].filter(function (el) { return el.value; })
      .map(function (el) { return el.selectedOptions[0].text; });
  }
  // Keep the visitor's own words separate from structured quote details.
  function buildPayload() {
    var tsEl = cfg.turnstileKey ? form.querySelector('[name="cf-turnstile-response"]') : null;
    var val = function (id) { var el = $(id); return el && !el.disabled ? el.value : ""; };
    var consent = !!($("smsConsent") && $("smsConsent").checked);
    return {
      inquiryVersion: 2,
      submissionId: submissionId,
      locale: cfg.locale || "en",
      firstName: val("firstName").trim(),
      lastName: val("lastName").trim(),
      phone: val("phone").trim(),
      email: val("email").trim(),
      commLanguage: radioVal("commLanguage"),
      preferredMethod: radioVal("preferredMethod"),
      smsConsent: consent,
      consentText: consent ? cfg.consentText : "",
      eventType: eventType ? eventType.value : "",
      eventTypeOther: val("eventTypeOther"),
      eventDate: val("eventDate"),
      venuePending: $("venueName").disabled,
      guestsPending: $("guests").disabled,
      guests: $("guests").disabled ? "" : val("guests"),
      relation: radioVal("relation"),
      artist: val("artist"),
      service: val("service"),
      booth: val("booth"),
      organization: val("organization").trim(),
      ceremony: !ceremony.disabled && ceremony.checked,
      venueName: $("venueName").disabled ? "" : val("venueName").trim(),
      venueCity: val("venueCity").trim(),
      notes: val("notes").trim(),
      turnstileToken: tsEl ? tsEl.value : "",
      // Attribution: the page the visitor came from before the form.
      sourcePage: document.referrer || "",
    };
  }

  function setBusy(on) {
    inFlight = on;
    nextBtn.disabled = on;
    if (backBtn) backBtn.disabled = on;
    nextBtn.setAttribute("aria-busy", on ? "true" : "false");
    if (nextLabel) nextLabel.textContent = on ? (t.sending || "Sending…") : (t.submit || "Submit");
  }

  function submitComplete() {
    if (inFlight) return; // double click / double Enter
    hideError();
    if ($("formWebsite") && $("formWebsite").value) return; // honeypot tripped
    for (var i = 0; i <= lastIndex; i++) {
      var ok = [].every.call(steps[i].querySelectorAll("input, select, textarea"), function (el) {
        return el.disabled || el.id === "formWebsite" || !fieldCode(el);
      });
      if (!ok) { if (i !== current) show(i, { scroll: true, noFocus: true }); validStep(i); return; }
    }
    // Exercise the complete form locally without transmitting any contact details.
    updateRecap();
    var testResult = $("staging-result");
    if (testResult) {
      inFlight = true;
      var payload = buildPayload();
      if (rehearsal) {
        // Only the local runner can receive this fixed sample. It verifies
        // the test name and supplies the matching ID. Never pass a referrer.
        if (payload.smsConsent || payload.preferredMethod !== "Email" ||
            payload.email !== "sample@example.com" || payload.phone !== "3055550199" ||
            payload.venueName !== "Sample Ballroom" || payload.venueCity !== "Coral Gables" ||
            payload.notes !== "STAGING TEST - no outreach or booking.") {
          inFlight = false;
          showError("Use the private runner’s sample details with email preference and no SMS permission.");
          return;
        }
        var sample = {};
        ["submissionId", "inquiryVersion", "locale", "firstName", "lastName", "phone", "email",
          "venueName", "venueCity", "notes", "eventType", "relation",
          "artist", "ceremony", "booth", "service", "commLanguage", "preferredMethod",
          "smsConsent", "eventDate", "guests", "venuePending", "guestsPending"].forEach(function (key) {
          sample[key] = payload[key];
        });
        window.opener.postMessage({ type: "xpress-inquiry-rehearsal", sample: sample }, rehearsalOrigin);
        testResult.querySelector(".test-receipt").textContent =
          "Test form complete. Check the private runner for HighLevel receipt. No booking was made.";
      }
      $("preview-dj").textContent = payload.artist === "none" ? "No DJ needed" : cfg.previewDjNames[payload.artist];
      var details = [cfg.previewOptions.booths[payload.booth], cfg.previewOptions.services[payload.service],
        payload.organization].filter(Boolean).join("\n");
      $("preview-details").textContent = details;
      $("preview-details").parentElement.hidden = !details;
      $("preview-relation").textContent = payload.relation;
      $("preview-relation").parentElement.hidden = !payload.relation;
      $("preview-notes").textContent = payload.notes;
      $("preview-notes").parentElement.hidden = !payload.notes;
      testResult.querySelector(".consult-next").hidden = !isWeddingValue(eventType.value);
      clearEnteredFields();
      ssDel(DRAFT_KEY); ssDel(SID_KEY);
      form.hidden = true;
      if (stepper) stepper.hidden = true;
      reveal(testResult);
      return;
    }
    if (cfg.turnstileKey) {
      var tsEl = form.querySelector('[name="cf-turnstile-response"]');
      if (!tsEl || !tsEl.value) { showError(C.antispam); return; }
    }
    setBusy(true);
    attempt(0);
  }

  // Keep the outgoing request in memory until the server confirms the save.
  var sentPayload = null;

  function attempt(n) {
    sentPayload = buildPayload();
    fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sentPayload),
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j || {} }; });
      })
      .then(function (res) {
        if (res.j.ok === true) return onSaved(res.j);
        // Same submission already being saved by an earlier request: wait, ask again.
        if (res.j.code === "in_progress" && n < 5) {
          return setTimeout(function () { attempt(n + 1); }, 2500);
        }
        fail(res.j);
      })
      .catch(function () { fail({ code: "network" }); });
  }

  function fail(j) {
    setBusy(false);
    saveDraft();
    if (j.code === "validation" && j.errors && j.errors.length) { showFieldErrors(j.errors); return; }
    showError(C[j.code] || C.generic);
    // Turnstile tokens are single-use; get a fresh one for the retry.
    if (window.turnstile) { try { window.turnstile.reset(); } catch (e) {} }
  }

  // Set only when this saved inquiry is a wedding. loadCalendar refuses to
  // run otherwise, including if something else calls it later.
  var consultAllowed = false;

  function reveal(panel) {
    panel.hidden = false;
    panel.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto", block: "start" });
    try { panel.focus({ preventScroll: true }); } catch (e) {}
  }

  function showThanks() {
    consultAllowed = false;
    var booking = $("form-success");
    if (booking) {
      booking.hidden = true;
      // Drop the calendar mount point and any consult links so this
      // confirmation has nowhere to go for a booking.
      booking.querySelectorAll("#booking-embed, #booking-slow, .booking-fallback, .booking-tip, .is-next, a").forEach(function (n) {
        n.remove();
      });
    }
    var panel = $("form-thanks");
    if (panel) reveal(panel);
  }

  function clearEnteredFields() {
    form.querySelectorAll("input, textarea, select").forEach(function (el) {
      if (el.type === "checkbox" || el.type === "radio") el.checked = false;
      else if (el.tagName === "SELECT") el.selectedIndex = 0;
      else el.value = "";
    });
  }

  // Analytics gets fixed categories only. Never serialize the inquiry or any contact fields.
  function trackSavedInquiry(payload) {
    if (!window.track || !payload) return;
    var choice = payload.artist;
    var group = choice === "drew" || choice === "atomic" || choice === "recommend"
      ? choice : choice === "none" ? "none" : choice ? "additional" : "unspecified";
    window.track("generate_lead", {
      form: "check_availability",
      language: cfg.locale === "es" ? "es" : "en",
      event_group: isWeddingValue(payload.eventType) ? "wedding" : "other",
      artist_choice: group,
    });
  }

  function onSaved(j) {
    inFlight = true; // stays locked — this inquiry is done
    var book = offerConsult(j, sentPayload);
    try { trackSavedInquiry(sentPayload); } catch (e) {}
    sentPayload = null;
    clearEnteredFields();
    ssDel(DRAFT_KEY); ssDel(SID_KEY);
    form.hidden = true;
    if (stepper) stepper.hidden = true;
    var thanks = $("form-thanks");
    var ok = $("form-success");
    if (book && ok) {
      consultAllowed = true;
      if (thanks) thanks.hidden = true;
      ok.hidden = false;
      loadCalendar();
      reveal(ok);
      return;
    }
    showThanks();
  }

  // ---- Consultation calendar (HighLevel booking widget) ----------------------
  // The visitor books inside HighLevel's own widget, which shows its own
  // confirmation. Nothing here treats loading the frame as a booking.
  //
  // Name, email, and phone are not copied into the widget URL. Query strings
  // are stored in browser history and server logs, and the embed script forwards
  // the frame address. The visitor enters those details on the calendar itself.
  // Keep bookingFrameSrc in sync with lib/lead/booking-url.js.
  function bookingFrameSrc(bookingUrl) {
    var blocked = /^(first_name|last_name|email|phone|name|full_name|firstname|lastname)$/i;
    var u = new URL(bookingUrl);
    var kept = new URLSearchParams();
    u.searchParams.forEach(function (v, k) { if (!blocked.test(k)) kept.append(k, v); });
    u.search = kept.toString();
    return u.toString();
  }

  function loadCalendar() {
    if (!consultAllowed) return;
    var box = $("booking-embed"), slow = $("booking-slow");
    if (!box || !cfg.bookingUrl) { if (slow) slow.hidden = false; return; }
    var widgetId = cfg.bookingUrl.split("/").pop();
    // Stop session replay before the calendar step if it was allowed on this view.
    try {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity("stop");
    } catch (e) {}
    var frame = document.createElement("iframe");
    frame.src = bookingFrameSrc(cfg.bookingUrl);
    frame.id = widgetId + "_" + Date.now();
    frame.title = t.calendarTitle || "Book a consultation";
    frame.setAttribute("scrolling", "no");
    frame.style.cssText = "width:100%;border:none;overflow:hidden;min-height:780px;";
    var loaded = false;
    frame.addEventListener("load", function () { loaded = true; if (slow) slow.hidden = true; });
    box.appendChild(frame);
    // Cross-origin iframes don't report HTTP errors, so the fallback link is
    // always visible; this extra notice covers a calendar that never loads.
    setTimeout(function () { if (!loaded && slow) slow.hidden = false; }, 15000);
    var s = document.createElement("script");
    s.src = "https://link.msgsndr.com/js/form_embed.js";
    s.async = true;
    document.body.appendChild(s);
  }

  // ---- Navigation (handles click + Enter via form submit) -------------------
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (inFlight) return;
    hideError();
    if (!validStep(current)) return;
    if (current < lastIndex) {
      show(current + 1, { scroll: true });
      if (!reachedContact) {
        reachedContact = true;
        try { if (window.track) window.track("form_step_two", { form: "check_availability" }); } catch (e) {}
      }
    }
    else submitComplete();
  });
  if (backBtn) backBtn.addEventListener("click", function () {
    if (current > 0 && !inFlight) { hideError(); show(current - 1, { scroll: true }); }
  });

  // Artist and ceremony are separate from the visitor's booking comments.
  var artist = $("artist");
  var ceremony = $("ceremony");
  var es = cfg.locale === "es";
  var intro = $("inquiry-intro").textContent;
  var noteLabel = $("notes-label").textContent;
  var notePlaceholder = $("notes").placeholder;
  function selectedRate() {
    if (!isWeddingValue(eventType.value)) return "";
    var option = artist.selectedOptions[0];
    return (option.dataset.coverage === "optional" && ceremony.checked ? option.dataset.total : option.dataset.rate) || "";
  }

  function updateRecap() {
    var rate = selectedRate();
    var date = dateEl.value && new Date(dateEl.value + "T12:00:00").toLocaleDateString(es ? "es-US" : "en-US", {
      year: "numeric", month: "short", day: "numeric"
    });
    var eventLabel = isOtherValue(eventType.value) && otherSelect.value ? otherSelect.selectedOptions[0].text : eventType.selectedOptions[0].text;
    var caption = [eventLabel, artist.value && artist.selectedOptions[0].text].concat(interests(), [
      $("organization").disabled ? "" : $("organization").value.trim(), date, $("venueName").disabled ? "" : $("venueName").value.trim(), rate && (es ? "Desde " : "From ") + rate]);
    if (rate && artist.selectedOptions[0].dataset.coverage === "included") caption.push(es ? "Ceremonia en el lugar incluida" : "On-site ceremony included");
    if (rate && artist.selectedOptions[0].dataset.coverage === "optional" && ceremony.checked) caption.push(es ? "Con ceremonia en el lugar" : "With on-site ceremony");
    document.querySelectorAll("[data-recap]").forEach(function (el) {
      el.textContent = caption.filter(Boolean).join(" · ");
    });
    var choice = artist.value;
    document.querySelectorAll("[data-listen]").forEach(function (link) {
      var featured = choice === "drew" || choice === "atomic";
      var destination = choice === "drew" ? "/dj-drew-segura/" : choice === "atomic" ? "/djatomic/" : "/djs/";
      link.href = (es ? "/es" : "") + destination + "#live";
      link.querySelector("span").textContent = featured
        ? (es ? "Ver a " : "Watch ") + artist.selectedOptions[0].text + (es ? " en vivo" : " live")
        : (es ? "Escucha a nuestros DJs" : "Listen to our DJs");
    });
  }

  function syncPreference() {
    var wedding = isWeddingValue(eventType.value);
    var business = eventType.value === "Corporate Event";
    var av = service.value === "av";
    var boothRequest = !!booth.value;
    var noDJ = artist.querySelector('[value="none"]');
    noDJ.hidden = wedding && !boothRequest && !service.value;
    if (noDJ.hidden && artist.value === "none") artist.value = "";
    var option = artist.selectedOptions[0];
    var choice = artist.value;
    if (boothRequest) $("booth-field").hidden = false;
    if (service.value || business) $("service-field").hidden = false;
    var mode = av ? "av" : boothRequest ? "booth" : business ? "corporate" : "";
    var featured = !!option.dataset.coverage;
    var match = choice === "recommend";
    var canAdd = wedding && option.dataset.coverage === "optional";
    ceremony.disabled = !canAdd;
    if (!canAdd) ceremony.checked = false;
    $("add-ceremony").hidden = !canAdd;
    var rate = selectedRate();
    $("choice-panel").hidden = !choice || choice === "none";
    $("artist-rate").textContent = match ? (es ? "Te recomendamos un DJ" : "We’ll match you with a DJ")
      : rate ? (es ? "Desde " : "From ") + rate : (es ? "Cotización personalizada" : "Custom event quote");
    $("choice-detail").textContent = match
      ? (es ? "Cuéntanos qué música reúne a todos y en qué idiomas quieres los anuncios." : "Tell us what gets your guests dancing and which languages you’d like on the mic.")
      : !wedding ? (es ? "Confirmamos la tarifa según el horario y el lugar." : "We’ll confirm the rate based on your venue and hours.")
      : option.dataset.coverage === "included" ? (es ? "Incluye 1 hora de ceremonia en el lugar de la recepción." : "Includes a 1-hour ceremony at your reception venue.")
      : choice === "naqeeb" ? (es ? "Solo DJ. MC por separado." : "DJ only. MC available separately.") : "";
    $("help-choose").setAttribute("aria-pressed", String(match));
    $("notes-label").textContent = match ? (es ? "¿Qué música les gusta?" : "What do your guests love dancing to?") : noteLabel;
    $("notes").placeholder = match ? (es ? "Artistas, géneros, idiomas, tradiciones…" : "Artists, genres, languages or family traditions…") : notePlaceholder;
    if (!match && (mode || service.value || !wedding)) {
      $("notes-label").textContent = es ? "¿Qué más debemos saber?" : "Anything else we should know?";
      $("notes").placeholder = business || av
        ? (es ? "Agenda, salones, micrófonos, equipo del lugar…" : "Agenda, rooms, microphones, equipment on site…")
        : boothRequest ? (es ? "Horario, diseño, cantidad de fotos…" : "Hours, print design, quantities…")
        : (es ? "Qué tienes en mente para tu evento…" : "What you have in mind for your event…");
    }
    var scene = featured ? choice : mode === "booth" ? "booth" : business || av ? "production" : "";
    document.querySelectorAll("[data-scene]").forEach(function (el) {
      el.hidden = el.dataset.scene !== scene;
    });
    document.querySelectorAll("[data-title]").forEach(function (el) {
      el.hidden = el.dataset.title !== (featured || match ? choice : mode);
    });
    $("inquiry-intro").textContent = match
      ? (es ? "Comparte tus gustos. Te recomendaremos un artista disponible para tu fecha." : "Tell us about your crowd. We’ll recommend an artist who fits your music and is available on your date.")
      : choice && choice !== "none" ? (es ? "Consultaremos la agenda de " + option.text + " y te contactaremos para confirmar disponibilidad y precios." : "We’ll check " + option.text + "’s calendar and get back to you with availability and pricing.") : intro;
    if ((!choice || choice === "none") && mode) {
      $("inquiry-intro").textContent = mode === "booth"
        ? (es ? "Elige tu cabina y cuéntanos qué celebras. Puedes pedir una cotización sin DJ." : "Choose your booth and tell us what you’re celebrating. You can request a quote without a DJ.")
        : (es ? "Comparte la fecha y la agenda. Te enviaremos una cotización detallada." : "Share the date and your program. We’ll follow up with an itemized quote.");
    }
    document.querySelectorAll("[data-portrait]").forEach(function (el) { el.hidden = el.dataset.portrait !== choice; });
  }

  function syncSms() {
    var sms = wantsSms();
    $("sms-permission").hidden = !sms;
    $("smsConsent").disabled = !sms;
    $("smsConsent").required = sms;
    if (!sms) $("smsConsent").checked = false;
  }
  $("help-choose").addEventListener("click", function () {
    artist.value = artist.value === "recommend" ? "" : "recommend";
    artist.dispatchEvent(new Event("change", { bubbles:true }));
  });
  [artist, eventType, ceremony, booth, service].forEach(function (el) { el.addEventListener("change", syncPreference); });
  form.querySelectorAll('[name="preferredMethod"]').forEach(function (el) { el.addEventListener("change", syncSms); });
  var startStep = restoreDraft();
  var url = new URL(window.location.href);
  function requestedOption(select, key) {
    var value = url.searchParams.get(key);
    return value && Array.from(select.options).some(function (o) { return o.value === value; }) ? value : "";
  }
  var requested = requestedOption(artist, "artist");
  if (requested === "none") requested = "";
  var requestedBooth = requestedOption(booth, "booth");
  var requestedService = requestedOption(service, "service");
  var corporate = url.searchParams.get("event") === "corporate" || requestedService === "av";
  var starter = ssGet("xe-wedding-start"), entry = null;
  ssDel("xe-wedding-start");
  try {
    var parsed = JSON.parse(starter);
    if (parsed && parsed.eventDate && Date.now() - parsed.at >= 0 && Date.now() - parsed.at < 120000) entry = parsed;
  } catch { /* Expired or unreadable handoff. */ }

  // Resolve conflicts before changing the stored event, its ID or its answers.
  // A booth can accompany any event. An artist or wedding extra comes from a
  // wedding page. Changing artists for the same wedding keeps the other fields.
  var targetEvent = corporate ? "Corporate Event" : (entry || requested || requestedService) ? "Wedding" : "";
  var priorVenue = $("venueName").value.trim();
  var conflict = targetEvent && targetEvent !== eventType.value && hasAnswers();
  var differentWedding = entry && ((dateEl.value && dateEl.value !== entry.eventDate) ||
    (entry.venueName && priorVenue && fold(entry.venueName) !== fold(priorVenue)));

  function hasAnswers() {
    return DRAFT_FIELDS.some(function (id) { return id !== "eventType" && $(id).value; }) ||
      radioVal("relation") || $("venuePending").checked || $("guestsPending").checked;
  }
  function finishStart(resume) {
    if (!resume) {
      if (requested || requestedService || requestedBooth || corporate || entry) startStep = 0;
      if (requestedBooth && !targetEvent && !hasAnswers() && eventType.value === "Wedding") {
        eventType.value = "";
      }
      if (targetEvent) eventType.value = targetEvent;
      if (requested && !corporate) {
        artist.value = requested;
        ceremony.checked = requested === "atomic" && url.searchParams.get("ceremony") === "1";
      }
      if (requestedBooth && (requestedBooth !== "any" || !booth.value)) booth.value = requestedBooth;
      if (requestedService && !(requestedService === "live-musicians" && ["sax","violin"].includes(service.value))) {
        service.value = requestedService;
      }
      if (requestedService === "av" && !artist.value) artist.value = "none";
      if (entry) {
        ["eventDate", "venueName", "firstName", "email"].forEach(function (key) {
          if (typeof entry[key] === "string" && entry[key]) $(key).value = entry[key];
        });
        if (entry.venueName) $("venuePending").checked = false;
      }
    }
    // Drop routing hints only after the visitor has chosen a draft.
    ["artist","ceremony","event","booth","service"].forEach(function (key) { url.searchParams.delete(key); });
    if (url.href !== window.location.href) history.replaceState(history.state, "", url.href);
    syncEventType();
    syncPreference();
    $("smsConsent").checked = false;
    syncSms();
    show(startStep, { noFocus: true });
    nextBtn.disabled = false;
  }
  if (conflict || differentWedding) {
    var dialog = $("draft-choice");
    dialog.addEventListener("close", function () {
      var resume = dialog.returnValue !== "new";
      startStep = 0;
      if (!resume) {
        form.reset();
        submissionId = uuid();
        ssSet(SID_KEY, submissionId);
      }
      finishStart(resume);
      dateEl.focus();
    }, { once: true });
    dialog.showModal();
  } else finishStart(false);
})();
