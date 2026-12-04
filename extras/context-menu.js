/**
 * Desktop Right-Click Context Menu
 * -------------------------------------------------------------------------
 * Appears when right-clicking empty desktop space (coexists with
 * file-actions.js which handles right-clicking file/folder desktop icons).
 */

import { t } from './i18n.js';
import { isSoundEnabled, playSound, toggleSound } from './sound.js';

export function initContextMenu({
  desk,
  openWindow,
  cascadeWindows,
  minimizeAll,
  setWallpaper,
  getWallpaper,
  setSafeMode,
}) {
  if (!desk) return;

  const menu = document.createElement('div');
  menu.id = 'ko-context-menu';
  menu.className = 'ko-ctx-menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', 'Desktop context menu');
  menu.hidden = true;
  document.body.append(menu);

  function close() {
    menu.hidden = true;
  }

  function addItem(label, onSelect, checked = null) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'menuitem');
    btn.textContent = label;
    if (checked !== null) btn.setAttribute('aria-pressed', String(checked));
    btn.addEventListener('click', () => {
      close();
      playSound('click');
      onSelect();
    });
    menu.append(btn);
  }

  function addHr() {
    menu.append(document.createElement('hr'));
  }

  function buildMenu() {
    menu.replaceChildren();
    const wp = getWallpaper();

    addItem(t('ctxOpenCmd'), () => openWindow('cmd'));
    addItem(t('ctxOpenResume'), () => openWindow('resume'));
    addItem(t('ctxSafeMode'), () => setSafeMode(true));
    addHr();
    addItem(t('ctxCascade'), () => cascadeWindows());
    addItem(t('ctxMinimizeAll'), () => minimizeAll());
    addItem(t('ctxRefresh'), () => {
      const icons = document.getElementById('icons');
      if (icons) {
        icons.classList.remove('ko-refresh-flash');
        void icons.offsetWidth;
        icons.classList.add('ko-refresh-flash');
      }
    });
    addHr();
    addItem(t('menuSound'), () => toggleSound(), isSoundEnabled());
    addHr();

    const lbl = document.createElement('div');
    lbl.className = 'menu-label';
    lbl.textContent = t('menuWallpaper');
    menu.append(lbl);

    addItem(t('wpTeal'), () => setWallpaper('teal'), wp === 'teal');
    addItem(t('wpSlate'), () => setWallpaper('slate'), wp === 'slate');
    addItem(t('wpPlum'), () => setWallpaper('plum'), wp === 'plum');
  }

  desk.addEventListener('contextmenu', event => {
    // Let windows, inputs, and file-actions desktop icons handle their own menus
    if (
      event.target.closest('.win') ||
      event.target.closest('[data-send-file], [data-custom-icon], [data-send-folder]') ||
      event.target.closest('button.icon')
    ) {
      return;
    }
    event.preventDefault();
    buildMenu();
    menu.hidden = false;
    const x = Math.max(4, Math.min(event.clientX, window.innerWidth - menu.offsetWidth - 4));
    const y = Math.max(4, Math.min(event.clientY, window.innerHeight - menu.offsetHeight - 44));
    menu.style.left = `${x}px`;
    menu.style.top = `${y}px`;
    menu.querySelector('button')?.focus({ preventScroll: true });
  });

  document.addEventListener('pointerdown', event => {
    if (!menu.hidden && !menu.contains(event.target)) close();
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      close();
    }
  });

  window.addEventListener('resize', close);
  return { close };
}
