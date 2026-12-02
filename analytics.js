'use strict';

(() => {
  const measurementId = 'G-SZJ1G52P9X';
  const tracker = new URL('https://ashr81.github.io/india-fiscal-tracker/');
  if (location.origin !== tracker.origin || !location.pathname.startsWith(tracker.pathname)) return;

  const preferenceKey = 'india-fiscal-tracker:analytics';
  const cookiePrefix = 'ift';
  const disabledKey = 'ga-disable-' + measurementId;
  const preferences = document.getElementById('analytics-preferences');
  const settings = document.getElementById('analytics-settings');
  const settingsLabel = document.getElementById('analytics-current');
  const allow = document.getElementById('analytics-allow');
  const decline = document.getElementById('analytics-decline');
  const adConsent = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  let choice;
  let tagStarted = false;

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function consentState(analyticsStorage) {
    return { ...adConsent, analytics_storage: analyticsStorage };
  }

  function startAnalytics() {
    tagStarted = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', consentState('denied'));
    gtag('consent', 'update', consentState('granted'));
    gtag('js', new Date());
    gtag('set', {
      page_location: tracker.href,
      page_title: 'India Fiscal Tracker',
      page_referrer: ''
    });
    gtag('config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: cookiePrefix,
      cookie_domain: tracker.hostname,
      cookie_path: tracker.pathname
    });
    gtag('event', 'page_view', { send_to: measurementId });

    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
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
    if (choice === 'allowed') {
      if (!tagStarted) startAnalytics();
      else if (previous !== 'allowed') gtag('consent', 'update', consentState('granted'));
    } else if (previous === 'allowed') {
      gtag('consent', 'update', consentState('denied'));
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
