/**
 * System Properties / Device Manager / Event Viewer (sysinfo.cpl)
 * -------------------------------------------------------------------------
 * Authentic Win95 tabbed dialog showcasing:
 *   1. General: KO/OS system summary, Istanbul clock, live uptime & core health
 *   2. Device Manager: Interactive collapsible skills & infrastructure tree
 *   3. Event Viewer: Career timeline & certifications log table
 */

import { DEVICE_MANAGER_TREE, PROFILE, RESUME_DATA } from '../config/profile-config.js';
import { getLang, pick, t } from './i18n.js';
import { playSound } from './sound.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

export function initSysInfo(root, { openWindow }) {
  if (!root) return;
  const bootTime = Date.now();
  let activeTab = 'devices'; // Start directly on Device Manager for immediate wow-factor!
  let selectedDevice = DEVICE_MANAGER_TREE[0].items[0];
  let selectedEvent = RESUME_DATA.experience[0];

  function render() {
    const lang = getLang();
    const wrap = el('div', 'sysinfo-app');

    // Classic Win95 tab strip
    const tablist = el('div', 'sysinfo-tabs');
    tablist.setAttribute('role', 'tablist');
    const tabs = [
      ['general', t('sysTabGeneral', lang)],
      ['devices', t('sysTabDevices', lang)],
      ['events', t('sysTabEvents', lang)],
    ];

    for (const [id, label] of tabs) {
      const btn = el('button', 'sysinfo-tab' + (activeTab === id ? ' active' : ''), label);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(activeTab === id));
      btn.addEventListener('click', () => {
        activeTab = id;
        playSound('click');
        render();
      });
      tablist.append(btn);
    }

    const panel = el('div', 'sysinfo-panel');
    panel.setAttribute('role', 'tabpanel');

    if (activeTab === 'general') {
      renderGeneral(panel, lang);
    } else if (activeTab === 'devices') {
      renderDeviceManager(panel, lang);
    } else {
      renderEventViewer(panel, lang);
    }

    wrap.append(tablist, panel);
    root.replaceChildren(wrap);
  }

  function renderGeneral(panel, lang) {
    const sec = Math.max(1, Math.floor((Date.now() - bootTime) / 1000));
    const uptime = sec >= 60 ? `${Math.floor(sec / 60)}m ${sec % 60}s` : `${sec}s`;

    const grid = el('div', 'sysgen-grid');
    const badge = el('div', 'sysgen-badge');
    badge.innerHTML = `<div class="sysgen-logo">KO/OS</div><div class="sysgen-ver">IT Ops Ed. v1.4</div>`;

    const info = el('div', 'sysgen-info');
    info.append(
      el('p', 'sysgen-head', lang === 'tr' ? 'Sistem:' : 'System:'),
      el('p', '', `KO/OS 95 · ${pick(PROFILE.shortRole, lang)}`),
      el('p', 'sysgen-head', lang === 'tr' ? 'Kayıtlı Kullanıcı:' : 'Registered to:'),
      el('p', '', `${pick(PROFILE.displayName, lang)} (${pick(PROFILE.location, lang)})`),
      el('p', '', `${PROFILE.email}`),
      el('p', 'sysgen-head', lang === 'tr' ? 'Çalışma Durumu:' : 'Operational Status:'),
      el('p', '', `${pick(PROFILE.availability, lang)} · Uptime ${uptime}`)
    );
    grid.append(badge, info);

    const meters = el('div', 'sysgen-meters');
    const domains = [
      ['IDENTITY (Entra ID / AD)', '100% OK'],
      ['ENDPOINTS (ChromeOS / VDI)', '100% OK'],
      ['L2 OPERATIONS & RUNBOOKS', '100% OK'],
      ['NETWORKS & ZERO-TRUST', '100% OK'],
    ];
    for (const [label, status] of domains) {
      const row = el('div', 'sysgen-meter-row');
      row.append(
        el('span', '', label),
        el('span', 'sysgen-ok', status)
      );
      meters.append(row);
    }

    const actions = el('div', 'row');
    const resBtn = el('button', 'btn def', t('ctaResume', lang));
    resBtn.type = 'button';
    resBtn.addEventListener('click', () => openWindow('resume'));
    const cmdBtn = el('button', 'btn', t('appCtaCmd', lang));
    cmdBtn.type = 'button';
    cmdBtn.addEventListener('click', () => openWindow('cmd'));
    actions.append(resBtn, cmdBtn);

    panel.append(grid, meters, actions);
  }

  function renderDeviceManager(panel, lang) {
    const tree = el('div', 'devtree');
    tree.setAttribute('role', 'tree');

    const rootLabel = el('div', 'devtree-root', '▣ KO-WORKSTATION (Istanbul)');
    tree.append(rootLabel);

    for (const group of DEVICE_MANAGER_TREE) {
      const details = el('details', 'devtree-group');
      details.open = true;
      const summary = el('summary', '', pick(group.label, lang));
      details.append(summary);

      const ul = el('ul', 'devtree-list');
      for (const item of group.items) {
        const li = el('li');
        const btn = el('button', 'devtree-item' + (selectedDevice?.name === item.name ? ' selected' : ''));
        btn.type = 'button';
        btn.innerHTML = `<span class="devtree-dot" aria-hidden="true">●</span><span>${item.name}</span><span class="devtree-drv">${item.driver}</span>`;
        btn.addEventListener('click', () => {
          selectedDevice = item;
          playSound('click');
          render();
        });
        li.append(btn);
        ul.append(li);
      }
      details.append(ul);
      tree.append(details);
    }

    const inspector = el('div', 'sysinfo-inspector');
    if (selectedDevice) {
      inspector.append(
        el('div', 'sysinfo-inspector-head', `${selectedDevice.name}  [${selectedDevice.status} · ${selectedDevice.driver}]`),
        el('p', '', pick(selectedDevice.detail, lang))
      );
    } else {
      inspector.append(el('p', '', t('sysPropsSelect', lang)));
    }

    panel.append(tree, inspector);
  }

  function renderEventViewer(panel, lang) {
    const tableWrap = el('div', 'evt-table-wrap');
    const table = el('table', 'evt-table');
    table.innerHTML = `<thead><tr><th>${lang === 'tr' ? 'Tür' : 'Type'}</th><th>ID</th><th>${lang === 'tr' ? 'Dönem' : 'Period'}</th><th>${lang === 'tr' ? 'Rol / Sertifika' : 'Role / Track'}</th></tr></thead>`;
    const tbody = el('tbody');

    const rows = [
      ...RESUME_DATA.experience.map(job => ({
        kind: 'job',
        id: job.id,
        level: job.level,
        period: pick(job.period, lang),
        title: pick(job.role, lang),
        org: pick(job.org, lang),
        highlights: pick(job.highlights, lang),
        raw: job,
      })),
      ...RESUME_DATA.certifications.map(cert => ({
        kind: 'cert',
        id: cert.id,
        level: 'CERT',
        period: pick(cert.status, lang),
        title: pick(cert.name, lang),
        org: cert.issuer,
        highlights: [`${cert.issuer} — ${pick(cert.status, lang)}`],
        raw: cert,
      })),
    ];

    if (!selectedEvent || !rows.some(r => r.id === selectedEvent.id)) {
      selectedEvent = rows[0];
    } else {
      selectedEvent = rows.find(r => r.id === selectedEvent.id) || rows[0];
    }

    for (const row of rows) {
      const tr = el('tr', selectedEvent?.id === row.id ? 'selected' : '');
      tr.tabIndex = 0;
      tr.innerHTML = `<td><span class="evt-lvl evt-lvl--${row.level.toLowerCase()}">${row.level}</span></td><td>${row.id}</td><td>${row.period}</td><td>${row.title}</td>`;
      const select = () => {
        selectedEvent = row;
        playSound('click');
        render();
      };
      tr.addEventListener('click', select);
      tr.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });
      tbody.append(tr);
    }
    table.append(tbody);
    tableWrap.append(table);

    const inspector = el('div', 'sysinfo-inspector');
    if (selectedEvent) {
      inspector.append(
        el('div', 'sysinfo-inspector-head', `${selectedEvent.id} · ${selectedEvent.title}`),
        el('p', 'evt-org', selectedEvent.org)
      );
      const ul = el('ul', 'evt-bullets');
      for (const h of selectedEvent.highlights) ul.append(el('li', '', h));
      inspector.append(ul);
    } else {
      inspector.append(el('p', '', t('sysEventSelect', lang)));
    }

    panel.append(tableWrap, inspector);
  }

  document.addEventListener('ko:langchange', render);
  render();
}
