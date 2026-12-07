/**
 * Homepage-only Easter egg boot (tiny).
 * Triple-click / tap the header logo within ~1.5s → lazy-load the time machine.
 * Single clicks still act as the home link (delayed slightly while a sequence may continue).
 */
(function () {
  'use strict';

  var WINDOW_MS = 1500;
  var NAV_DELAY_MS = 320;
  var brand = document.querySelector('.nav a.brand');
  if (!brand) return;

  var clicks = 0;
  var resetTimer = null;
  var navTimer = null;
  var launching = false;

  function clearTimers() {
    if (resetTimer) clearTimeout(resetTimer);
    if (navTimer) clearTimeout(navTimer);
    resetTimer = null;
    navTimer = null;
  }

  function goHomeNormally() {
    clicks = 0;
    clearTimers();
    var href = brand.getAttribute('href') || '/';
    try {
      var here = location.pathname.replace(/\/$/, '') || '/';
      var there = new URL(href, location.origin).pathname.replace(/\/$/, '') || '/';
      if (here === there) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    } catch (err) {}
    location.assign(href);
  }

  function launch() {
    if (launching) return;
    launching = true;
    clearTimers();
    clicks = 0;

    var cfgEl = document.getElementById('xe-tm-config');
    var cfg = {};
    try {
      cfg = cfgEl ? JSON.parse(cfgEl.textContent || '{}') : {};
    } catch (err) {
      cfg = {};
    }

    import('/js/xe-time-machine.js')
      .then(function (mod) {
        if (mod && typeof mod.launch === 'function') return mod.launch(cfg);
      })
      .catch(function () {
        launching = false;
      })
      .then(function () {
        // Allow re-entry after returning to 2026 (module handles teardown).
        launching = false;
      });
  }

  brand.addEventListener(
    'click',
    function (e) {
      if (launching) {
        e.preventDefault();
        return;
      }
      if (document.documentElement.hasAttribute('data-xe-tm-active')) {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      clicks += 1;
      clearTimers();

      if (clicks >= 3) {
        launch();
        return;
      }

      resetTimer = setTimeout(function () {
        clicks = 0;
      }, WINDOW_MS);

      // Only the first click in a potential sequence schedules home navigation.
      // A second click cancels it and waits for a third (or sequence timeout).
      if (clicks === 1) {
        navTimer = setTimeout(goHomeNormally, NAV_DELAY_MS);
      }
    },
    true
  );
})();
