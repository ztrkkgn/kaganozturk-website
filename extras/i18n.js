/**
 * KO/OS Internationalization (EN / TR) Manager
 * -------------------------------------------------------------------------
 * Syncs static [data-i18n*] attributes, <html lang>, document.title,
 * and notifies dynamic app modules via the `ko:langchange` event.
 */

import { I18N, PROFILE } from '../config/profile-config.js';

const STORAGE_KEY = 'ko-os.lang';
let currentLang = 'en';

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'en' || saved === 'tr') currentLang = saved;
} catch {
  // Default to English when storage is unavailable.
}

export function getLang() {
  return currentLang;
}

export function pick(value, lang = currentLang) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value[lang] ?? value.en ?? '';
  }
  return value ?? '';
}

export function t(key, lang = currentLang) {
  return I18N[lang]?.[key] ?? I18N.en[key] ?? key;
}

export function applyTranslations(doc = document) {
  const lang = currentLang;
  doc.documentElement.lang = lang;
  doc.title = t('pageTitle', lang);

  doc.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const val = t(key, lang);
    if (typeof val === 'string') el.textContent = val;
  });

  doc.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const val = t(el.dataset.i18nPlaceholder, lang);
    if (typeof val === 'string') el.placeholder = val;
  });

  doc.querySelectorAll('[data-i18n-title]').forEach(el => {
    const val = t(el.dataset.i18nTitle, lang);
    if (typeof val === 'string') el.title = val;
  });

  doc.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const val = t(el.dataset.i18nAria, lang);
    if (typeof val === 'string') el.setAttribute('aria-label', val);
  });

  // Sync profile-driven dynamic labels (location, availability, copyright)
  doc.querySelectorAll('[data-profile-field]').forEach(el => {
    const field = el.dataset.profileField;
    if (field === 'location') el.textContent = pick(PROFILE.location, lang);
    else if (field === 'availability') el.textContent = pick(PROFILE.availability, lang);
    else if (field === 'email') el.textContent = PROFILE.email;
    else if (field === 'copyright') el.textContent = `© ${pick(PROFILE.displayName, lang)}`;
  });

  const langBtn = doc.getElementById('langbtn');
  if (langBtn) {
    langBtn.textContent = lang.toUpperCase();
    langBtn.title = t('langTitle', lang);
    langBtn.setAttribute('aria-label', t('langTitle', lang));
  }
}

export function setLang(next) {
  const normalized = next === 'tr' ? 'tr' : 'en';
  if (normalized === currentLang) {
    applyTranslations();
    return currentLang;
  }
  currentLang = normalized;
  try {
    localStorage.setItem(STORAGE_KEY, currentLang);
  } catch {
    // Ignore storage errors.
  }
  applyTranslations();
  document.dispatchEvent(new CustomEvent('ko:langchange', { detail: { lang: currentLang } }));
  return currentLang;
}

export function toggleLang() {
  return setLang(currentLang === 'en' ? 'tr' : 'en');
}
