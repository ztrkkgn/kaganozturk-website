/**
 * Resume Viewer (resume.pdf), STAR Work Highlights, and Recruiter Safe Mode
 * -------------------------------------------------------------------------
 * Renders structured CV content from config/profile-config.js inside:
 *   1. The retro `resume.pdf` window (#resume)
 *   2. The STAR Operational Impact Highlights block inside C:\Work (#work)
 *   3. Full-screen accessible Plain CV (Safe Mode) with crisp print-to-PDF support
 */

import { PROFILE, RESUME_DATA } from '../config/profile-config.js';
import { getLang, pick, t, toggleLang } from './i18n.js';
import { playSound } from './sound.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

export function getResumePlainText(lang = getLang()) {
  const lines = [
    `${pick(PROFILE.displayName, lang)} — ${pick(PROFILE.role, lang)}`,
    `${pick(PROFILE.location, lang)} | ${PROFILE.email} | ${PROFILE.website}`,
    `LinkedIn: ${PROFILE.links.linkedin}`,
    `GitHub:   ${PROFILE.links.github}`,
    '',
    `== ${t('resSkillsHeading', lang).toUpperCase()} ==`,
    `OPS:   ${RESUME_DATA.skills.ops.join(', ')}`,
    `IAM:   ${RESUME_DATA.skills.iam.join(', ')}`,
    `CLOUD: ${RESUME_DATA.skills.cloud.join(', ')}`,
    '',
    `== ${t('resExpHeading', lang).toUpperCase()} ==`,
  ];
  for (const job of RESUME_DATA.experience) {
    lines.push(`${pick(job.role, lang)} (${pick(job.period, lang)})`);
    lines.push(`  ${pick(job.org, lang)}`);
    for (const h of pick(job.highlights, lang)) {
      lines.push(`  - ${h}`);
    }
    lines.push('');
  }
  lines.push(`== ${t('resCertsHeading', lang).toUpperCase()} ==`);
  for (const c of RESUME_DATA.certifications) {
    lines.push(`- ${pick(c.name, lang)} (${c.issuer} · ${pick(c.status, lang)})`);
  }
  return lines.join('\n');
}

export function initResumeAndSafeMode({ openWindow, printText }) {
  const resumeRoot = document.querySelector('[data-resume]');
  const workImpactRoot = document.querySelector('[data-work-impact]');
  const safeRoot = document.getElementById('safe-mode');

  function triggerPdfExport() {
    if (PROFILE.links.resumePdfUrl) {
      window.open(PROFILE.links.resumePdfUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    playSound('print');
    const wasSafe = document.body.classList.contains('ko-safe-mode');
    document.body.classList.add('ko-printing-cv');
    if (!wasSafe) {
      renderSafeMode();
      if (safeRoot) safeRoot.hidden = false;
    }
    const cleanup = () => {
      document.body.classList.remove('ko-printing-cv');
      if (!wasSafe && safeRoot) safeRoot.hidden = true;
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    try {
      window.print();
    } catch {
      cleanup();
    }
  }

  function renderWorkImpact() {
    if (!workImpactRoot) return;
    const lang = getLang();
    const wrap = el('div', 'star-grid');
    for (const item of RESUME_DATA.impactHighlights) {
      const card = el('article', 'star-card');
      const head = el('div', 'star-card-head');
      head.append(
        el('span', 'star-badge', item.badge),
        el('span', 'star-metric', pick(item.metric, lang))
      );
      const title = el('h4', '', pick(item.title, lang));
      const dl = el('dl', 'star-dl');
      const labels = lang === 'tr'
        ? [['Durum', item.situation], ['Aksiyon', item.action], ['Sonuç', item.result]]
        : [['Situation', item.situation], ['Action', item.action], ['Result', item.result]];
      for (const [k, v] of labels) {
        dl.append(el('dt', '', k), el('dd', '', pick(v, lang)));
      }
      card.append(head, title, dl);
      wrap.append(card);
    }
    workImpactRoot.replaceChildren(wrap);
  }

  function renderResumeWindow() {
    if (!resumeRoot) return;
    const lang = getLang();

    const toolbar = el('div', 'resume-toolbar');
    const pdfBtn = el('button', 'btn def', t('resDownloadPdf', lang));
    pdfBtn.type = 'button';
    pdfBtn.addEventListener('click', triggerPdfExport);

    const safeBtn = el('button', 'btn', t('resOpenSafe', lang));
    safeBtn.type = 'button';
    safeBtn.addEventListener('click', () => setSafeMode(true));

    const printBtn = el('button', 'btn', t('resSendPrinter', lang));
    printBtn.type = 'button';
    printBtn.addEventListener('click', () => {
      playSound('print');
      printText('resume.txt', getResumePlainText(lang));
      openWindow('printer');
    });

    const linkedinA = el('a', 'btn', 'LinkedIn ↗');
    linkedinA.href = PROFILE.links.linkedin;
    linkedinA.target = '_blank';
    linkedinA.rel = 'noopener noreferrer';

    const copyBtn = el('button', 'btn', t('mailCopyBtn', lang));
    copyBtn.type = 'button';
    copyBtn.dataset.globalCopyEmail = '1';

    toolbar.append(pdfBtn, safeBtn, printBtn, linkedinA, copyBtn);

    const sheet = el('article', 'resume-sheet');
    const header = el('header', 'resume-header');
    header.append(
      el('h2', '', pick(PROFILE.displayName, lang)),
      el('p', 'resume-role', pick(PROFILE.role, lang)),
      el('p', 'resume-meta', `${pick(PROFILE.location, lang)} · ${PROFILE.email} · ${pick(PROFILE.availability, lang)}`)
    );

    const summaryP = el('p', 'resume-summary', pick(RESUME_DATA.summary, lang));

    // Skills
    const skillsSec = el('section', 'resume-sec');
    skillsSec.append(el('h3', '', t('resSkillsHeading', lang)));
    const skillRows = [
      ['OPS', RESUME_DATA.skills.ops],
      ['IAM', RESUME_DATA.skills.iam],
      ['CLOUD', RESUME_DATA.skills.cloud],
    ];
    for (const [label, list] of skillRows) {
      const row = el('div', 'resume-skill-row');
      row.append(el('strong', '', `${label}: `));
      for (const s of list) row.append(el('span', 'chip', s));
      skillsSec.append(row);
    }

    // Experience
    const expSec = el('section', 'resume-sec');
    expSec.append(el('h3', '', t('resExpHeading', lang)));
    for (const job of RESUME_DATA.experience) {
      const block = el('div', 'resume-job');
      const top = el('div', 'resume-job-top');
      top.append(
        el('strong', '', pick(job.role, lang)),
        el('span', 'resume-period', pick(job.period, lang))
      );
      const org = el('div', 'resume-org', pick(job.org, lang));
      const ul = el('ul', 'resume-list');
      for (const h of pick(job.highlights, lang)) {
        ul.append(el('li', '', h));
      }
      block.append(top, org, ul);
      expSec.append(block);
    }

    // Certifications & Languages
    const certsSec = el('section', 'resume-sec');
    certsSec.append(el('h3', '', t('resCertsHeading', lang)));
    const certList = el('ul', 'resume-list');
    for (const c of RESUME_DATA.certifications) {
      certList.append(el('li', '', `${pick(c.name, lang)} — ${c.issuer} (${pick(c.status, lang)})`));
    }
    certsSec.append(certList);

    const langSec = el('section', 'resume-sec');
    langSec.append(
      el('h3', '', t('resLangHeading', lang)),
      el('p', '', pick(RESUME_DATA.languages, lang).join(' · '))
    );

    sheet.append(header, summaryP, skillsSec, expSec, certsSec, langSec);
    resumeRoot.replaceChildren(toolbar, sheet);
  }

  function renderSafeMode() {
    if (!safeRoot) return;
    const lang = getLang();

    const nav = el('header', 'safe-topbar');
    const banner = el('span', 'safe-badge', t('safeBanner', lang));
    const controls = el('div', 'safe-controls');

    const langToggle = el('button', 'safe-btn', lang === 'en' ? 'TR' : 'EN');
    langToggle.type = 'button';
    langToggle.addEventListener('click', () => {
      playSound('click');
      toggleLang();
    });

    const printBtn = el('button', 'safe-btn safe-btn--primary', t('safePrintBtn', lang));
    printBtn.type = 'button';
    printBtn.addEventListener('click', triggerPdfExport);

    const backBtn = el('button', 'safe-btn', t('safeBackBtn', lang));
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => setSafeMode(false));

    controls.append(langToggle, printBtn, backBtn);
    nav.append(banner, controls);

    const main = el('main', 'safe-container');

    // Hero card
    const hero = el('section', 'safe-hero');
    const heroTop = el('div', 'safe-hero-top');
    const titleWrap = el('div');
    titleWrap.append(
      el('h1', '', pick(PROFILE.displayName, lang)),
      el('p', 'safe-subtitle', pick(PROFILE.role, lang))
    );
    const statusPill = el('span', 'safe-status-pill', `● ${pick(PROFILE.availability, lang)}`);
    heroTop.append(titleWrap, statusPill);

    const quickLinks = el('div', 'safe-quick-links');
    const mailA = el('a', 'safe-link-pill', `✉ ${PROFILE.email}`);
    mailA.href = `mailto:${PROFILE.email}`;
    const copyA = el('button', 'safe-link-pill', t('mailCopyBtn', lang));
    copyA.type = 'button';
    copyA.dataset.globalCopyEmail = '1';
    const liA = el('a', 'safe-link-pill', 'LinkedIn ↗');
    liA.href = PROFILE.links.linkedin;
    liA.target = '_blank';
    liA.rel = 'noopener noreferrer';
    const ghA = el('a', 'safe-link-pill', 'GitHub ↗');
    ghA.href = PROFILE.links.github;
    ghA.target = '_blank';
    ghA.rel = 'noopener noreferrer';
    const locSpan = el('span', 'safe-link-pill safe-link-pill--muted', `⌖ ${pick(PROFILE.location, lang)}`);
    quickLinks.append(locSpan, mailA, copyA, liA, ghA);

    hero.append(heroTop, el('p', 'safe-summary', pick(RESUME_DATA.summary, lang)), quickLinks);

    // Core Expertise grid
    const expGridSec = el('section', 'safe-section');
    expGridSec.append(el('h2', '', t('resSkillsHeading', lang)));
    const skillGrid = el('div', 'safe-skill-grid');
    const groups = [
      [t('expOpsTitle', lang), t('expOpsDesc', lang), RESUME_DATA.skills.ops],
      [t('expIamTitle', lang), t('expIamDesc', lang), RESUME_DATA.skills.iam],
      [t('expCldTitle', lang), t('expCldDesc', lang), RESUME_DATA.skills.cloud],
    ];
    for (const [title, desc, tags] of groups) {
      const card = el('article', 'safe-card');
      card.append(el('h3', '', title), el('p', '', desc));
      const tagRow = el('div', 'safe-tags');
      for (const tag of tags) tagRow.append(el('span', 'safe-tag', tag));
      card.append(tagRow);
      skillGrid.append(card);
    }
    expGridSec.append(skillGrid);

    // Operational Impact (STAR)
    const impactSec = el('section', 'safe-section');
    impactSec.append(el('h2', '', t('safeImpactHeading', lang)));
    const impactGrid = el('div', 'safe-two-col');
    for (const item of RESUME_DATA.impactHighlights) {
      const card = el('article', 'safe-card');
      card.append(
        el('div', 'safe-eyebrow', `${item.badge} · ${pick(item.metric, lang)}`),
        el('h3', '', pick(item.title, lang)),
        el('p', '', `${lang === 'tr' ? 'Durum: ' : 'Situation: '}${pick(item.situation, lang)}`),
        el('p', '', `${lang === 'tr' ? 'Aksiyon: ' : 'Action: '}${pick(item.action, lang)}`),
        el('p', 'safe-result', `${lang === 'tr' ? 'Sonuç: ' : 'Result: '}${pick(item.result, lang)}`)
      );
      impactGrid.append(card);
    }
    impactSec.append(impactGrid);

    // Experience timeline
    const timelineSec = el('section', 'safe-section');
    timelineSec.append(el('h2', '', t('resExpHeading', lang)));
    for (const job of RESUME_DATA.experience) {
      const card = el('article', 'safe-card safe-job-card');
      const head = el('div', 'safe-job-head');
      head.append(el('h3', '', pick(job.role, lang)), el('span', 'safe-period', pick(job.period, lang)));
      const ul = el('ul', 'safe-list');
      for (const h of pick(job.highlights, lang)) ul.append(el('li', '', h));
      card.append(head, el('p', 'safe-org', pick(job.org, lang)), ul);
      timelineSec.append(card);
    }

    // Certifications & Languages
    const certSec = el('section', 'safe-section');
    certSec.append(el('h2', '', `${t('resCertsHeading', lang)} & ${t('resLangHeading', lang)}`));
    const certCard = el('article', 'safe-card');
    const ul = el('ul', 'safe-list');
    for (const c of RESUME_DATA.certifications) {
      ul.append(el('li', '', `${pick(c.name, lang)} — ${c.issuer} (${pick(c.status, lang)})`));
    }
    certCard.append(ul, el('p', 'safe-langs', `${t('resLangHeading', lang)}: ${pick(RESUME_DATA.languages, lang).join(' · ')}`));
    certSec.append(certCard);

    // Diagnostic cases compact overview
    const casesSec = el('section', 'safe-section');
    casesSec.append(el('h2', '', t('safeCasesHeading', lang)));
    const casesGrid = el('div', 'safe-two-col');
    const caseItems = [
      ['chromeos-policy.txt', t('caseEndpointsTitle', lang), t('caseEndpointsImpact', lang), t('caseEndpointsAction', lang)],
      ['entra-app-access.txt', t('caseIdentityTitle', lang), t('caseIdentityImpact', lang), t('caseIdentityAction', lang)],
      ['vdi-cloud-session.txt', t('caseCloudTitle', lang), t('caseCloudImpact', lang), t('caseCloudAction', lang)],
      ['vpn-dns-split.txt', t('caseNetworksTitle', lang), t('caseNetworksImpact', lang), t('caseNetworksAction', lang)],
    ];
    for (const [file, title, impact, action] of caseItems) {
      const card = el('article', 'safe-card');
      card.append(
        el('div', 'safe-eyebrow', file),
        el('h3', '', title),
        el('p', '', impact),
        el('p', 'safe-result', action)
      );
      casesGrid.append(card);
    }
    casesSec.append(casesGrid);

    main.append(hero, expGridSec, impactSec, timelineSec, certSec, casesSec);
    safeRoot.replaceChildren(nav, main);
  }

  function isSafeMode() {
    return document.body.classList.contains('ko-safe-mode');
  }

  function setSafeMode(enabled, updateHash = true) {
    const next = Boolean(enabled);
    document.body.classList.toggle('ko-safe-mode', next);
    if (safeRoot) {
      if (next) renderSafeMode();
      safeRoot.hidden = !next;
      if (next) safeRoot.scrollTop = 0;
    }
    document.querySelectorAll('[data-safe-mode-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(next));
    });
    if (updateHash && !window.location.hash.startsWith('#desktop=')) {
      if (next) history.replaceState(null, '', '#safe');
      else if (window.location.hash === '#safe') history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    playSound(next ? 'open' : 'close');
  }

  document.addEventListener('click', event => {
    if (event.target.closest('[data-safe-mode-toggle]')) {
      setSafeMode(!isSafeMode());
    }
  });

  document.addEventListener('ko:langchange', () => {
    renderWorkImpact();
    renderResumeWindow();
    if (isSafeMode()) renderSafeMode();
  });

  renderWorkImpact();
  renderResumeWindow();

  return {
    isSafeMode,
    setSafeMode,
    triggerPdfExport,
    getPlainText: getResumePlainText,
  };
}
