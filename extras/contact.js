/**
 * Enhanced Mail Window (#contact)
 * -------------------------------------------------------------------------
 * Adds 1-click Copy Email, LinkedIn/GitHub/Resume quick links, and an inline
 * message composer that submits to a configured endpoint (Formspree/Web3Forms)
 * or seamlessly falls back to mailto + 1-click formatted message copy.
 */

import { PROFILE } from '../config/profile-config.js';
import { getLang, t } from './i18n.js';
import { playSound } from './sound.js';

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export function initContact() {
  const root = document.querySelector('#contact');
  if (!root) return;

  const copyEmailBtn = root.querySelector('[data-copy-email]');
  const statusEl = root.querySelector('[data-mail-status]');
  const form = root.querySelector('[data-mail-form]');
  const nameInput = root.querySelector('#m-name');
  const emailInput = root.querySelector('#m-from');
  const subjectInput = root.querySelector('#m-subject');
  const msgInput = root.querySelector('#m-body');
  const copyDraftBtn = root.querySelector('[data-copy-draft]');
  const directMailto = root.querySelector('[data-direct-mailto]');
  const linkedinLink = root.querySelector('[data-profile-linkedin]');
  const githubLink = root.querySelector('[data-profile-github]');

  // Wire profile links dynamically from config
  document.querySelectorAll('[data-profile-linkedin]').forEach(a => {
    a.href = PROFILE.links.linkedin;
  });
  document.querySelectorAll('[data-profile-github]').forEach(a => {
    a.href = PROFILE.links.github;
  });
  document.querySelectorAll('[data-profile-repo]').forEach(a => {
    a.href = PROFILE.links.repo;
  });

  if (linkedinLink) linkedinLink.href = PROFILE.links.linkedin;
  if (githubLink) githubLink.href = PROFILE.links.github;

  function setStatus(message, isError = false) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle('mail-feedback--err', isError);
    statusEl.hidden = !message;
  }

  function syncSubjectDefault() {
    if (!subjectInput) return;
    const prevEn = 'Hello from kaganozturk.com';
    const prevTr = 'kaganozturk.com üzerinden merhaba';
    if (!subjectInput.value.trim() || subjectInput.value === prevEn || subjectInput.value === prevTr) {
      subjectInput.value = t('mailSubjectDefault');
    }
    if (directMailto) {
      const sub = encodeURIComponent(subjectInput.value.trim() || t('mailSubjectDefault'));
      directMailto.href = `mailto:${PROFILE.email}?subject=${sub}`;
    }
  }

  function formatDraft() {
    const name = nameInput?.value.trim() || '-';
    const reply = emailInput?.value.trim() || '-';
    const sub = subjectInput?.value.trim() || t('mailSubjectDefault');
    const body = msgInput?.value.trim() || '';
    return `To: ${PROFILE.email}\nSubject: ${sub}\nFrom: ${name} (${reply})\n\n${body}`;
  }

  copyEmailBtn?.addEventListener('click', async () => {
    const ok = await copyText(PROFILE.email);
    playSound(ok ? 'success' : 'error');
    setStatus(ok ? t('mailCopied') : PROFILE.email, !ok);
  });

  copyDraftBtn?.addEventListener('click', async () => {
    const ok = await copyText(formatDraft());
    playSound(ok ? 'success' : 'error');
    setStatus(ok ? t('mailDraftCopied') : PROFILE.email, !ok);
  });

  subjectInput?.addEventListener('input', () => {
    if (!directMailto) return;
    const sub = encodeURIComponent(subjectInput.value.trim() || t('mailSubjectDefault'));
    directMailto.href = `mailto:${PROFILE.email}?subject=${sub}`;
  });

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const name = nameInput?.value.trim() || '';
    const replyEmail = emailInput?.value.trim() || '';
    const subject = subjectInput?.value.trim() || t('mailSubjectDefault');
    const message = msgInput?.value.trim() || '';

    if (!name || !message) {
      playSound('error');
      setStatus(t('mailErrRequired'), true);
      (!name ? nameInput : msgInput)?.focus();
      return;
    }

    const endpoint = PROFILE.contactForm?.endpoint?.trim();
    if (endpoint) {
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      try {
        const payload = PROFILE.contactForm.provider === 'web3forms'
          ? {
              access_key: PROFILE.contactForm.web3formsAccessKey,
              name,
              email: replyEmail,
              subject,
              message,
            }
          : { name, email: replyEmail, subject, message };

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Request failed');
        playSound('success');
        setStatus(t('mailSentOk'), false);
        form.reset();
        syncSubjectDefault();
      } catch {
        playSound('error');
        const mailtoBody = encodeURIComponent(`From: ${name} (${replyEmail || 'not provided'})\n\n${message}`);
        window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${mailtoBody}`;
        setStatus(t('mailPrepared'), false);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
      return;
    }

    // No external endpoint configured: launch mailto with pre-filled subject/body + offer copy
    playSound('open');
    const mailtoBody = encodeURIComponent(
      `${message}\n\n— ${name}${replyEmail ? ` (${replyEmail})` : ''}`
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${mailtoBody}`;
    setStatus(t('mailPrepared'), false);
  });

  syncSubjectDefault();
  document.addEventListener('ko:langchange', syncSubjectDefault);

  // Also wire any standalone copy-email buttons across the page (Safe Mode / Resume)
  document.addEventListener('click', async event => {
    const btn = event.target.closest('[data-global-copy-email]');
    if (!btn) return;
    const ok = await copyText(PROFILE.email);
    playSound(ok ? 'success' : 'error');
    const original = btn.dataset.originalLabel || btn.textContent;
    btn.dataset.originalLabel = original;
    btn.textContent = getLang() === 'tr' ? 'Kopyalandı ✓' : 'Copied ✓';
    setTimeout(() => {
      btn.textContent = btn.dataset.originalLabel;
    }, 2000);
  });
}
