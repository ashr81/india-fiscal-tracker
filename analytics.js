'use strict';

(() => {
  const measurementId = 'G-SZJ1G52P9X';
  const tracker = new URL('https://ashr81.github.io/india-fiscal-tracker/');
  if (location.origin !== tracker.origin || !location.pathname.startsWith(tracker.pathname)) return;

  const cookiePrefix = 'ift';
  const disabledKey = 'ga-disable-' + measurementId;
  const frameUrl = new URL('analytics-frame.html', tracker);

  if (location.pathname === frameUrl.pathname) {
    // The separate document gives the tag a stable URL and its own browser history.
    try {
      if (window.parent === window || window.parent[disabledKey] !== false) return;
    } catch {
      return;
    }
    installTag();
    return;
  }

  const preferenceKey = 'india-fiscal-tracker:analytics';
  const preferences = document.getElementById('analytics-preferences');
  const settings = document.getElementById('analytics-settings');
  const settingsLabel = document.getElementById('analytics-current');
  const allow = document.getElementById('analytics-allow');
  const decline = document.getElementById('analytics-decline');
  let choice;
  let frame;
  let pageMeasured = false;

  function installTag() {
    const denied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }

    gtag('consent', 'default', denied);
    gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', measurementId, {
      page_location: tracker.href,
      page_title: 'India Fiscal Tracker',
      page_referrer: '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: cookiePrefix,
      cookie_domain: tracker.hostname,
      cookie_path: tracker.pathname
    });

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
  }

  function startAnalytics() {
    pageMeasured = true;
    frame = document.createElement('iframe');
    frame.className = 'analytics-frame';
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.title = 'Visit measurement';
    frame.referrerPolicy = 'no-referrer';
    frame.src = frameUrl.href;
    document.body.append(frame);
  }

  function clearAnalyticsCookies() {
    document.cookie.split(';').forEach(entry => {
      const name = entry.trim().split('=')[0];
      if (name === cookiePrefix + '_ga' || name.startsWith(cookiePrefix + '_ga_')) {
        document.cookie = name + '=; Max-Age=0; Path=' + tracker.pathname + '; Domain=' + tracker.hostname + '; Secure';
      }
    });
  }

  function applyChoice(next) {
    const previous = choice;
    choice = next === 'allowed' || next === 'declined' ? next : null;
    window[disabledKey] = choice !== 'allowed';
    if (choice === 'allowed' && !pageMeasured) startAnalytics();
    if (choice !== 'allowed' && previous === 'allowed') {
      if (frame?.contentWindow) frame.contentWindow[disabledKey] = true;
      frame?.remove();
      frame = null;
      clearAnalyticsCookies();
    }
    settingsLabel.textContent = choice === 'allowed' ? 'Analytics is on.' :
      choice === 'declined' ? 'Analytics is off.' : '';
  }

  function showPreferences(show) {
    preferences.hidden = !show;
    settings.setAttribute('aria-expanded', String(show));
  }

  function saveChoice(next) {
    try {
      localStorage.setItem(preferenceKey, next);
    } catch {
      // A blocked storage preference still applies until this page is closed.
    }
    applyChoice(next);
    showPreferences(false);
    settings.focus({ preventScroll: true });
  }

  let savedChoice;
  try {
    savedChoice = localStorage.getItem(preferenceKey);
  } catch {
    savedChoice = null;
  }
  applyChoice(savedChoice);
  settings.hidden = false;
  showPreferences(choice === null);
  allow.addEventListener('click', () => saveChoice('allowed'));
  decline.addEventListener('click', () => saveChoice('declined'));
  settings.addEventListener('click', () => {
    const open = preferences.hidden;
    showPreferences(open);
    if (open) decline.focus({ preventScroll: true });
  });
  window.addEventListener('storage', event => {
    if (event.storageArea !== localStorage || (event.key !== preferenceKey && event.key !== null)) return;
    applyChoice(event.newValue);
    showPreferences(choice === null);
  });
})();
