/**
 * Late-90s GeoCities time-machine Easter egg.
 * Loaded only after the homepage logo triple-click. Injects DOM client-side only.
 *
 * Fonts (self-hosted, loaded only when this module runs):
 *   Comic Neue — SIL OFL 1.1 (https://github.com/crozynski/comicneue)
 *   Archivo Black — SIL OFL 1.1 (https://github.com/Omnibus-Type/ArchivoBlack)
 * Clip art: original SVGs in /easter-egg/clipart/ (CC0) — see ATTRIBUTION.txt
 */

var ROOT_ID = 'xe-tm-root';
var STYLE_ID = 'xe-tm-styles';
var FONT_STYLE_ID = 'xe-tm-fonts';
var ASSET = '/easter-egg';
var FUN = '"Comic Sans MS","Comic Neue",sans-serif';
var CHUNKY = '"Archivo Black",Impact,"Arial Black",sans-serif';
var BODY = '"Times New Roman",Times,serif';
var activeCleanup = null;

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {
    return false;
  }
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function visitorCount() {
  var n = 48000 + Math.floor(Math.random() * 15000);
  return String(n).padStart(6, '0').split('').join(' ');
}

function clip(src, alt, cls, size) {
  var s = size || 64;
  return (
    '<img class="' +
    (cls || 'xe-tm-art') +
    '" src="' +
    ASSET +
    '/clipart/' +
    src +
    '" alt="' +
    escapeHtml(alt || '') +
    '" width="' +
    s +
    '" height="' +
    s +
    '" decoding="async" draggable="false" />'
  );
}

function ensureFonts() {
  if (!document.getElementById(FONT_STYLE_ID)) {
    var fs = document.createElement('style');
    fs.id = FONT_STYLE_ID;
    fs.textContent = [
      '@font-face{font-family:"Comic Neue";font-style:normal;font-weight:400;font-display:swap;',
      'src:url("' + ASSET + '/fonts/comic-neue-400.woff2") format("woff2");}',
      '@font-face{font-family:"Comic Neue";font-style:normal;font-weight:700;font-display:swap;',
      'src:url("' + ASSET + '/fonts/comic-neue-700.woff2") format("woff2");}',
      '@font-face{font-family:"Archivo Black";font-style:normal;font-weight:400;font-display:swap;',
      'src:url("' + ASSET + '/fonts/archivo-black-400.woff2") format("woff2");}',
    ].join('');
    document.head.appendChild(fs);
  }

  if (!(document.fonts && document.fonts.load)) return Promise.resolve();
  return Promise.all([
    document.fonts.load('400 16px "Comic Neue"'),
    document.fonts.load('700 16px "Comic Neue"'),
    document.fonts.load('400 32px "Archivo Black"'),
  ]).catch(function () {});
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  var style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = [
    '#xe-tm-root{position:fixed;inset:0;z-index:2147483000;overflow:auto;-webkit-overflow-scrolling:touch;}',
    '#xe-tm-root *{box-sizing:border-box;}',
    '.xe-tm-swirl{position:fixed;inset:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;pointer-events:none;background:#0a0620;}',
    '.xe-tm-swirl-vortex{position:absolute;inset:-20%;border-radius:50%;',
    'background:repeating-conic-gradient(from 0deg,#ff00aa 0deg 12deg,#00e5ff 12deg 24deg,#ffe600 24deg 36deg,#7cff00 36deg 48deg,#ff4d00 48deg 60deg,#6b5cff 60deg 72deg);',
    'filter:blur(8px) saturate(1.4);opacity:0.92;animation:xe-tm-spin 1.8s linear infinite,xe-tm-pulse 1.8s ease-in-out infinite;}',
    '.xe-tm-swirl-vortex::after{content:"";position:absolute;inset:18%;border-radius:50%;',
    'background:radial-gradient(circle,rgba(10,6,32,0.15) 0%,rgba(10,6,32,0.75) 55%,rgba(10,6,32,0.95) 100%);',
    'animation:xe-tm-spin 2.4s linear infinite reverse;}',
    '.xe-tm-swirl-caption{position:relative;z-index:1;font-family:' + FUN + ';font-size:clamp(1.1rem,4vw,1.75rem);font-weight:700;',
    'color:#fff;text-shadow:0 0 12px #ff00aa,2px 2px 0 #000;background:rgba(0,0,0,0.45);padding:12px 18px;border:2px solid #ffe600;border-radius:8px;}',
    '@keyframes xe-tm-spin{to{transform:rotate(360deg) scale(1.35);}}',
    '@keyframes xe-tm-pulse{0%,100%{filter:blur(8px) saturate(1.4);}50%{filter:blur(14px) saturate(1.8);}}',
    '@keyframes xe-tm-fade{from{opacity:0}to{opacity:1}}',
    '@keyframes xe-tm-blink{50%{opacity:0}}',
    '@keyframes xe-tm-spin-y{to{transform:rotate(360deg)}}',
    '@keyframes xe-tm-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}',
    '@keyframes xe-tm-wiggle{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(8deg)}}',
    '@keyframes xe-tm-spark{to{opacity:0;transform:translateY(-18px) scale(0.4)}}',
    '@keyframes xe-tm-flicker{0%,100%{opacity:1;filter:brightness(1)}40%{opacity:0.85;filter:brightness(1.3)}70%{opacity:1;filter:brightness(0.9)}}',
    '@keyframes xe-tm-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
    '.xe-tm-swirl.is-reduced .xe-tm-swirl-vortex{animation:none;opacity:0.35;transform:scale(1.1);}',
    '.xe-tm-swirl.is-reduced{animation:xe-tm-fade 0.6s ease;}',

    '.xe-tm-page{min-height:100%;position:relative;z-index:1;',
    'background-color:#c9d8f0;background-image:repeating-linear-gradient(-45deg,#c9d8f0 0 10px,#e6d8f5 10px 20px);',
    'color:#000;font-family:' + BODY + ';font-size:16px;line-height:1.45;padding-bottom:48px;}',
    /* Beat the site-wide DM Serif Display rule on h1–h4 (higher specificity + !important) */
    '#xe-tm-root .xe-tm-page h1,#xe-tm-root .xe-tm-page h2,#xe-tm-root .xe-tm-page h3,#xe-tm-root .xe-tm-page h4{font-family:' + FUN + '!important;font-weight:700!important;letter-spacing:0;line-height:1.2;}',
    '#xe-tm-root .xe-tm-page h1.xe-tm-biz{font-family:' + CHUNKY + '!important;font-weight:400!important;}',
    '#xe-tm-root .xe-tm-services h3{font-family:' + FUN + '!important;}',
    '.xe-tm-page a{color:#0000ee;}',
    '.xe-tm-page a:visited{color:#551a8b;}',

    '.xe-tm-welcome{background:#000080;color:#ffff00;text-align:center;padding:10px 8px;font-family:' + FUN + ';font-size:clamp(1rem,4.2vw,1.35rem);font-weight:700;letter-spacing:0.02em;}',
    '.xe-tm-wrap{max-width:720px;margin:0 auto;padding:12px 10px 24px;}',
    '.xe-tm-nav{background:#d4d4d4;border:3px inset #888;text-align:center;padding:8px 10px;margin:12px 0 16px;font-family:' + FUN + ';font-size:clamp(0.85rem,3.4vw,1.05rem);}',
    '.xe-tm-nav a{text-decoration:underline;margin:0 2px;}',

    '.xe-tm-title{text-align:center;margin:8px 0 4px;}',
    '.xe-tm-biz{font-family:' + CHUNKY + ';font-size:clamp(1.85rem,9vw,3.1rem);font-weight:400;margin:0;line-height:1.05;letter-spacing:0.01em;',
    'background-image:linear-gradient(180deg,#ff0066 0%,#ff9900 22%,#ffe600 42%,#33cc33 62%,#3399ff 80%,#cc33ff 100%);',
    '-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;',
    'filter:drop-shadow(3px 3px 0 #000080) drop-shadow(1px 1px 0 #ffffff);}',
    '.xe-tm-slogan-row{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin:8px 0 4px;}',
    '.xe-tm-slogan{font-family:' + FUN + ';font-size:clamp(0.95rem,3.8vw,1.2rem);font-weight:700;margin:0;}',
    '.xe-tm-area{margin:4px 0 0;font-family:' + FUN + ';font-weight:700;}',
    '.xe-tm-new-img{width:72px;height:72px;animation:xe-tm-blink 1s step-start infinite,xe-tm-wiggle 1.2s ease-in-out infinite;vertical-align:middle;}',
    '@media (prefers-reduced-motion:reduce){.xe-tm-new-img,.xe-tm-spin,.xe-tm-bounce,.xe-tm-notes-anim,.xe-tm-disco,.xe-tm-flame{animation:none!important}}',

    '.xe-tm-rainbow{height:8px;border:0;margin:16px 0;background:linear-gradient(90deg,red,orange,yellow,green,blue,indigo,violet);}',
    '.xe-tm-flame{display:block;width:100%;max-width:720px;height:28px;margin:10px auto;animation:xe-tm-flicker 0.6s step-end infinite;}',
    '.xe-tm-marquee{font-family:' + FUN + ';font-weight:700;font-size:0.95rem;background:#000;color:#0f0;',
    'margin:0 0 12px;border:2px solid #0f0;overflow:hidden;white-space:nowrap;line-height:28px;height:28px;padding:0;}',
    '.xe-tm-marquee-track{display:inline-flex;flex-wrap:nowrap;align-items:center;white-space:nowrap;width:max-content;',
    'animation:xe-tm-marquee 28s linear infinite;will-change:transform;}',
    '.xe-tm-marquee-track .xe-tm-mq{display:inline-flex;flex-wrap:nowrap;align-items:center;white-space:nowrap;flex-shrink:0;padding-right:2.5em;}',
    '.xe-tm-marquee img{display:inline-block;height:16px;width:16px;vertical-align:middle;margin:0 5px;object-fit:contain;flex-shrink:0;}',
    '@media (prefers-reduced-motion:reduce){.xe-tm-marquee-track{animation:none;transform:none;}}',

    '.xe-tm-thanks{background:#fff8dc;border:4px double #5c3317;padding:14px 16px;margin:14px 0;text-align:center;font-family:' + BODY + ';}',
    '.xe-tm-thanks-row{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:10px;}',
    '.xe-tm-call{background:#ffff00;border:4px solid #000;padding:16px 12px;margin:16px 0;text-align:center;}',
    '.xe-tm-call h2{font-family:' + FUN + ';color:#ff0000;font-size:clamp(1.4rem,6vw,2rem);margin:0 0 6px;font-weight:700;}',
    '.xe-tm-call a{font-family:' + FUN + ';color:#ff0000;font-size:clamp(1.05rem,4.5vw,1.35rem);font-weight:700;}',

    '.xe-tm-construct{text-align:center;font-family:' + FUN + ';font-weight:700;margin:18px 0 10px;font-size:1.05rem;}',
    '.xe-tm-construct-art{display:block;margin:0 auto 8px;width:min(240px,92%);height:auto;}',
    '.xe-tm-clips{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:12px 0 18px;}',
    '.xe-tm-clip{width:110px;background:#dcdcdc;border:2px solid #000;display:flex;flex-direction:column;align-items:center;justify-content:center;',
    'font-family:' + FUN + ';font-size:0.75rem;color:#333;text-align:center;padding:8px 6px;gap:4px;}',
    '.xe-tm-clip img{width:72px;height:auto;}',
    '.xe-tm-spin{animation:xe-tm-spin-y 4s linear infinite;}',
    '.xe-tm-bounce{animation:xe-tm-bounce 0.9s ease-in-out infinite;}',
    '.xe-tm-notes-anim{animation:xe-tm-bounce 0.7s ease-in-out infinite alternate;}',
    '.xe-tm-disco{animation:xe-tm-spin-y 3s linear infinite;}',

    '.xe-tm-services{background:#eef;border:2px solid #00f;padding:10px 12px;margin:12px 0;font-family:' + FUN + ';}',
    '.xe-tm-services h3{margin:0 0 8px;color:#000080;font-family:' + FUN + ';font-size:clamp(1rem,4.2vw,1.2rem);font-weight:700;',
    'display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;text-align:center;line-height:1.25;}',
    '.xe-tm-services h3 img{width:36px;height:36px;object-fit:contain;flex-shrink:0;}',
    '.xe-tm-services ul{margin:0;padding-left:1.2em;text-align:left;max-width:28em;margin-inline:auto;font-family:' + FUN + ';}',

    '.xe-tm-counter{text-align:center;margin:18px 0;font-family:' + FUN + ';}',
    '.xe-tm-counter span.label{color:#ff0000;font-weight:700;margin-right:8px;}',
    '.xe-tm-digits{display:inline-block;background:#000;color:#0f0;font-family:"Courier New",Courier,monospace;font-weight:700;',
    'letter-spacing:0.12em;padding:6px 10px;border:2px inset #333;text-shadow:0 0 6px #0f0;}',

    '.xe-tm-midi{background:#c0c0c0;border:3px outset #fff;padding:10px;margin:14px 0;font-family:Tahoma,Arial,sans-serif;font-size:13px;}',
    '.xe-tm-midi-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
    '.xe-tm-midi button{font-family:inherit;font-size:12px;padding:2px 8px;cursor:pointer;}',
    '.xe-tm-midi .track{color:#000080;font-weight:700;}',
    '.xe-tm-midi img{width:56px;height:auto;}',

    '.xe-tm-guestbook{display:block;width:100%;max-width:300px;margin:14px auto;padding:10px 14px;font-family:' + FUN + ';',
    'font-size:1.05rem;font-weight:700;background:#ff69b4;color:#fff;border:3px outset #fff;cursor:pointer;text-align:center;text-decoration:none;}',
    '.xe-tm-guestbook:visited{color:#fff;}',
    '.xe-tm-foot{text-align:center;margin-top:22px;font-size:0.95rem;font-family:' + BODY + ';}',
    '.xe-tm-back{position:sticky;top:8px;z-index:5;display:block;width:fit-content;max-width:calc(100% - 20px);margin:10px auto 0;padding:10px 16px;',
    'font-family:' + FUN + ';font-weight:800;font-size:1rem;color:#fff;background:linear-gradient(#2244aa,#112266);',
    'border:3px outset #88aaff;cursor:pointer;box-shadow:3px 3px 0 #000;text-align:center;}',
    '.xe-tm-back:focus-visible{outline:3px solid #ffe600;outline-offset:2px;}',
    '.xe-tm-sparkle{position:fixed;pointer-events:none;z-index:2147483646;width:18px;height:18px;animation:xe-tm-spark 0.7s ease-out forwards;}',
    '@media (prefers-reduced-motion:reduce){.xe-tm-sparkle{animation:none;opacity:0.8}}',
    '.xe-tm-art-row{display:flex;justify-content:center;align-items:center;gap:14px;flex-wrap:wrap;margin:10px 0;}',
  ].join('');
  document.head.appendChild(style);
}

function buildRetroHtml(cfg) {
  var name = escapeHtml(cfg.name || 'Xpress Entertainment');
  var slogan = escapeHtml(cfg.slogan || 'The Ultimate Wedding Experience');
  var phoneDisplay = escapeHtml(cfg.phoneDisplay || '954·833·1196');
  var phoneTel = escapeHtml(cfg.phoneTel || '9548331196');
  var email = escapeHtml(cfg.email || 'events@xpressdjs.com');
  var area = escapeHtml(cfg.serviceAreaShort || 'Miami · Fort Lauderdale · Palm Beach');
  var areaLong = escapeHtml(cfg.serviceAreaLong || 'Serving Miami-Dade, Broward & Palm Beach');
  var founded = escapeHtml(cfg.foundingYear || 2016);
  var award = escapeHtml(cfg.award || 'WeddingWire Best of Weddings');
  var links = cfg.links || {};
  var services = Array.isArray(cfg.services) ? cfg.services : [];
  var year = new Date().getFullYear();

  var serviceLis = services
    .map(function (s) {
      return (
        '<li><a href="' +
        escapeHtml(s.href) +
        '">' +
        escapeHtml(s.label) +
        '</a></li>'
      );
    })
    .join('');

  return (
    '<div class="xe-tm-page" role="dialog" aria-modal="true" aria-label="1998 time machine homepage">' +
    '<button type="button" class="xe-tm-back" data-xe-tm-exit>⏪ Back to ' +
    year +
    '</button>' +
    '<div class="xe-tm-welcome">★ Welcome to Our Website! ★</div>' +
    '<div class="xe-tm-wrap">' +
    '<div class="xe-tm-nav">' +
    '<a href="' +
    escapeHtml(links.home || '/') +
    '">Home</a> | ' +
    '<a href="' +
    escapeHtml(links.about || '/about-xpress-entertainment') +
    '">About Us</a> | ' +
    '<a href="' +
    escapeHtml(links.links || '/links') +
    '">Links</a> | ' +
    '<a href="' +
    escapeHtml(links.guestbook || '/reviews') +
    '">Guestbook</a> | ' +
    '<a href="' +
    escapeHtml(links.contact || '/check-availability') +
    '">Contact</a>' +
    '</div>' +
    (function () {
      var unit =
        '<span class="xe-tm-mq">' +
        clip('globe.svg', '', '', 16) +
        '&nbsp;★★★ ' +
        name +
        ' — ' +
        slogan +
        ' — ' +
        area +
        ' — ' +
        award +
        ' ★★★ Under construction since forever ★★★&nbsp;' +
        clip('notes.svg', '', '', 16) +
        '</span>';
      return (
        '<div class="xe-tm-marquee" aria-hidden="true"><div class="xe-tm-marquee-track">' +
        unit +
        unit +
        '</div></div>'
      );
    })() +
    '<div class="xe-tm-title">' +
    '<div class="xe-tm-art-row">' +
    clip('disco-ball.svg', 'Disco ball', 'xe-tm-disco') +
    clip('wedding-rings.svg', 'Wedding rings', 'xe-tm-bounce') +
    clip('notes.svg', 'Musical notes', 'xe-tm-notes-anim') +
    '</div>' +
    '<h1 class="xe-tm-biz">' +
    name +
    '</h1>' +
    '<div class="xe-tm-slogan-row"><p class="xe-tm-slogan">' +
    slogan +
    ' since ' +
    founded +
    '!!!</p>' +
    '<img class="xe-tm-new-img" src="' +
    ASSET +
    '/clipart/new-burst.svg" alt="NEW!" width="72" height="72" decoding="async" draggable="false" />' +
    '</div>' +
    '<p class="xe-tm-area">' +
    areaLong +
    '</p></div>' +
    '<hr class="xe-tm-rainbow" />' +
    '<img class="xe-tm-flame" src="' +
    ASSET +
    '/clipart/flame.svg" alt="" width="240" height="28" decoding="async" draggable="false" />' +
    '<div class="xe-tm-thanks"><p style="margin:0;">Thank you for visiting our website. We are glad you are here. Please sign our guestbook before you go!</p>' +
    '<div class="xe-tm-thanks-row">' +
    clip('email.svg', 'Email', 'xe-tm-bounce') +
    '<p style="margin:0;">Email us at <a href="mailto:' +
    email +
    '">' +
    email +
    '</a></p>' +
    clip('globe.svg', 'World Wide Web', 'xe-tm-spin') +
    '</div></div>' +
    '<div class="xe-tm-call"><h2>CALL US TODAY!</h2><a href="tel:' +
    phoneTel +
    '">' +
    phoneDisplay +
    '</a></div>' +
    '<hr class="xe-tm-rainbow" />' +
    '<div class="xe-tm-services"><h3>' +
    clip('wedding-rings.svg', '', '') +
    ' Our Totally Radical Services ' +
    clip('boombox.svg', '', '') +
    '</h3><ul>' +
    serviceLis +
    '</ul>' +
    '<p style="margin:10px 0 0;text-align:center;"><a href="' +
    escapeHtml(links.pricing || '/pricing') +
    '">View Prices &amp; Packages</a> · <a href="' +
    escapeHtml(links.experience || '/the-experience') +
    '">The Experience</a> · <a href="' +
    escapeHtml(links.services || '/services') +
    '">All Services</a></p></div>' +
    '<div class="xe-tm-construct">' +
    '<img class="xe-tm-construct-art" src="' +
    ASSET +
    '/clipart/under-construction.svg" alt="Under construction" width="220" height="120" decoding="async" draggable="false" />' +
    'This page is under construction — hard hats required!' +
    '</div>' +
    '<div class="xe-tm-clips" aria-hidden="true">' +
    '<div class="xe-tm-clip">' +
    clip('disco-ball.svg', '', 'xe-tm-disco') +
    '<span>disco ball</span></div>' +
    '<div class="xe-tm-clip">' +
    clip('boombox.svg', '', 'xe-tm-bounce') +
    '<span>boombox</span></div>' +
    '<div class="xe-tm-clip">' +
    clip('wedding-rings.svg', '', '') +
    '<span>wedding rings</span></div>' +
    '<div class="xe-tm-clip">' +
    clip('notes.svg', '', 'xe-tm-notes-anim') +
    '<span>MIDI vibes</span></div>' +
    '</div>' +
    '<div class="xe-tm-midi" data-xe-tm-midi>' +
    '<div class="xe-tm-midi-row">' +
    clip('boombox.svg', 'Boombox', '') +
    '<strong>♪ MIDI Player</strong> <span class="track">Now playing: UltimateWeddingExperience.mid</span></div>' +
    '<div class="xe-tm-midi-row" style="margin-top:6px;">' +
    '<button type="button" data-midi-play>▶ Play</button>' +
    '<button type="button" data-midi-stop>■ Stop</button>' +
    '<span data-midi-status style="color:#666;">Stopped</span></div></div>' +
    '<a class="xe-tm-guestbook" href="' +
    escapeHtml(links.guestbook || '/reviews') +
    '">📝 Sign my guestbook!!!</a>' +
    '<div class="xe-tm-counter"><span class="label">You are visitor #</span><span class="xe-tm-digits">' +
    visitorCount() +
    '</span></div>' +
    '<div class="xe-tm-foot"><p>Best viewed in Internet Explorer 6</p>' +
    '<p>© ' +
    founded +
    '–' +
    year +
    ' ' +
    escapeHtml(cfg.legalName || name) +
    '. Last updated: ' +
    founded +
    '</p>' +
    '<p style="font-size:0.85rem;color:#333;">(Press Esc or hit Back to ' +
    year +
    ' to return to the future.)</p></div>' +
    '</div></div>'
  );
}

function playSwirl(reduced) {
  return new Promise(function (resolve) {
    var swirl = document.createElement('div');
    swirl.className = 'xe-tm-swirl' + (reduced ? ' is-reduced' : '');
    swirl.setAttribute('aria-hidden', 'true');
    swirl.innerHTML =
      '<div class="xe-tm-swirl-vortex"></div><div class="xe-tm-swirl-caption">Traveling to 1998…</div>';
    document.body.appendChild(swirl);
    var ms = reduced ? 700 : 2000;
    setTimeout(function () {
      swirl.remove();
      resolve();
    }, ms);
  });
}

function attachSparkles(root) {
  if (prefersReducedMotion()) return function () {};
  var last = 0;
  function onMove(e) {
    var now = Date.now();
    if (now - last < 45) return;
    last = now;
    var star = document.createElement('img');
    star.className = 'xe-tm-sparkle';
    star.src = ASSET + '/clipart/star.svg';
    star.alt = '';
    star.width = 18;
    star.height = 18;
    star.style.left = e.clientX + 'px';
    star.style.top = e.clientY + 'px';
    document.body.appendChild(star);
    setTimeout(function () {
      star.remove();
    }, 700);
  }
  root.addEventListener('pointermove', onMove);
  return function () {
    root.removeEventListener('pointermove', onMove);
  };
}

function attachMidi(root) {
  var ctx = null;
  var nodes = [];
  var status = root.querySelector('[data-midi-status]');
  var playing = false;

  function stop() {
    playing = false;
    nodes.forEach(function (n) {
      try {
        n.stop();
      } catch (e) {}
    });
    nodes = [];
    if (status) status.textContent = 'Stopped';
  }

  function play() {
    stop();
    playing = true;
    if (status) status.textContent = 'Playing… (totally authentic MIDI vibes)';
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = ctx || new AC();
      var notes = [262, 330, 392, 523, 392, 330];
      notes.forEach(function (freq, i) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = freq;
        g.gain.value = 0.04;
        o.connect(g);
        g.connect(ctx.destination);
        var t = ctx.currentTime + i * 0.28;
        o.start(t);
        o.stop(t + 0.25);
        nodes.push(o);
      });
      setTimeout(function () {
        if (playing && status) status.textContent = 'Loop complete — hit Play again!';
        playing = false;
      }, notes.length * 280 + 100);
    } catch (e) {
      if (status) status.textContent = 'MIDI driver not found (classic)';
    }
  }

  var playBtn = root.querySelector('[data-midi-play]');
  var stopBtn = root.querySelector('[data-midi-stop]');
  if (playBtn) playBtn.addEventListener('click', play);
  if (stopBtn) stopBtn.addEventListener('click', stop);
  return stop;
}

export function launch(cfg) {
  if (document.documentElement.hasAttribute('data-xe-tm-active')) return Promise.resolve();
  if (typeof activeCleanup === 'function') {
    try {
      activeCleanup();
    } catch (e) {}
    activeCleanup = null;
  }

  ensureFonts();
  injectStyles();
  document.documentElement.setAttribute('data-xe-tm-active', '1');
  var prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  var reduced = prefersReducedMotion();

  return Promise.all([playSwirl(reduced), ensureFonts()]).then(function () {
    var root = document.createElement('div');
    root.id = ROOT_ID;
    root.innerHTML = buildRetroHtml(cfg || {});
    document.body.appendChild(root);

    var page = root.querySelector('.xe-tm-page');
    var exitBtn = root.querySelector('[data-xe-tm-exit]');
    if (exitBtn) exitBtn.focus();

    var detachSparkles = attachSparkles(root);
    var stopMidi = attachMidi(root);

    var inertTargets = [];
    document.querySelectorAll('body > :not(#' + ROOT_ID + ')').forEach(function (el) {
      if (el.id === STYLE_ID || el.id === FONT_STYLE_ID) return;
      if (el.classList && el.classList.contains('xe-tm-swirl')) return;
      try {
        el.setAttribute('inert', '');
        inertTargets.push(el);
      } catch (e) {}
    });

    function teardown() {
      stopMidi();
      detachSparkles();
      inertTargets.forEach(function (el) {
        el.removeAttribute('inert');
      });
      document.removeEventListener('keydown', onKey, true);
      if (root && root.parentNode) root.remove();
      var fontEl = document.getElementById(FONT_STYLE_ID);
      if (fontEl) fontEl.remove();
      var styleEl = document.getElementById(STYLE_ID);
      if (styleEl) styleEl.remove();
      document.documentElement.removeAttribute('data-xe-tm-active');
      document.body.style.overflow = prevOverflow;
      activeCleanup = null;
      var brand = document.querySelector('.nav a.brand');
      if (brand) brand.focus();
    }

    function onKey(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        teardown();
      }
    }

    document.addEventListener('keydown', onKey, true);
    if (exitBtn) {
      exitBtn.addEventListener('click', function (e) {
        e.preventDefault();
        teardown();
      });
    }

    activeCleanup = teardown;
    if (page) page.scrollTop = 0;
    root.scrollTop = 0;
  });
}
