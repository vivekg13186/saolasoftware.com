/*
 * Visit counting with Google Tag Manager, only after the visitor allows it.
 * The choice is kept in this browser (localStorage). Nothing is sent to Google before "Allow".
 * Keep privacy.html true: change it together with what this file loads.
 */
(function () {
  var GTM_ID = 'GTM-KF78TBGR';
  var KEY = 'saola-analytics';           // 'granted' | 'denied'

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  gtag('js', new Date());

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }

  // Remove Google Analytics cookies when someone withdraws permission.
  function clearCookies() {
    var host = location.hostname.split('.');
    var domains = ['', location.hostname];
    if (host.length > 1) domains.push('.' + host.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') === 0 || name.indexOf('_gid') === 0 || name.indexOf('_gat') === 0) {
        domains.forEach(function (d) {
          document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  var banner;
  function close() { if (banner) { banner.remove(); banner = null; } }
  function choose(value) {
    var before = read();
    write(value);
    close();
    if (value === 'granted') load();
    else if (before === 'granted' || loaded) { clearCookies(); location.reload(); }
  }

  function ask() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Counting visits');
    banner.innerHTML =
      '<p>May we count your visit with Google Analytics? It uses cookies and only loads if you allow it. ' +
      '<a href="privacy.html">Read more</a></p>' +
      '<div class="consent-actions">' +
      '<button type="button" data-v="granted">Allow</button>' +
      '<button type="button" data-v="denied">No thanks</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v');
      if (v) choose(v);
    });
    document.body.appendChild(banner);
  }

  window.saolaConsent = { ask: ask };

  var style = document.createElement('style');
  style.textContent =
    '.consent{position:fixed;left:1rem;bottom:1rem;z-index:50;max-width:24rem;background:#fff;color:#17211C;' +
    'border:1px solid #D3DDD5;border-radius:12px;padding:1.1rem 1.25rem;box-shadow:0 10px 30px rgba(23,33,28,.18);font-size:.95rem;line-height:1.5}' +
    '.consent p{margin:0}.consent a{color:#234536}' +
    '.consent-actions{display:flex;gap:.6rem;margin-top:.9rem}' +
    '.consent button{font:inherit;font-weight:600;border-radius:6px;padding:.55rem 1rem;cursor:pointer;border:1.5px solid #234536}' +
    '.consent button[data-v=granted]{background:#234536;color:#fff}' +
    '.consent button[data-v=denied]{background:#fff;color:#234536}' +
    '@media (max-width:480px){.consent{left:.75rem;right:.75rem;bottom:.75rem;max-width:none}}';
  document.head.appendChild(style);

  function start() {
    var choice = read();
    if (choice === 'granted') load();
    else if (choice !== 'denied') ask();
    document.querySelectorAll('[data-consent-open]').forEach(function (b) {
      b.addEventListener('click', ask);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
