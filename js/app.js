import { renderIcon } from './icons.js';
import { initScrollRail, refreshScrollRail } from './scroll-rail.js';
import { initBriefSection } from './sections/brief.js';
import { initColorSection } from './sections/color.js';
import { initSummarySection } from './sections/summary.js';
import { initTypographySection } from './sections/typography.js';
import {
  dismissStorageWarning,
  getState,
  getStorageStatus,
  resetState,
  subscribe,
  updateState
} from './state.js';

let lastLightPaletteId = 'morning-postcard';

function hydrateInlineIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((slot) => {
    const name = slot.getAttribute('data-icon');
    const markup = renderIcon(name);
    if (markup) {
      slot.innerHTML = markup;
    }
  });
}

function syncAlertsAndTheme(state, storageStatus) {
  if (state.paletteId && state.paletteId !== 'evening-lamp') {
    lastLightPaletteId = state.paletteId;
  }

  document.querySelectorAll('[data-bind="brand-name"]').forEach((node) => {
    node.textContent = state.name.trim() || 'Открытково';
  });

  const themeSwitch = document.getElementById('theme-switch-btn');
  if (themeSwitch) {
    themeSwitch.setAttribute('aria-checked', String(state.paletteId === 'evening-lamp'));
  }

  const alertBox = document.getElementById('storage-alert');
  const alertText = document.getElementById('storage-alert-text');
  if (alertBox && alertText) {
    const showWarning = !storageStatus.ok && !storageStatus.dismissed && Boolean(storageStatus.warningMessage);
    alertBox.hidden = !showWarning;
    alertText.textContent = showWarning ? storageStatus.warningMessage : '';
  }
}

function initSidebarControls() {
  const shell = document.getElementById('app-shell');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileCloseBtn = document.getElementById('mobile-drawer-close-btn');
  const backdrop = document.getElementById('mobile-backdrop');
  const themeSwitch = document.getElementById('theme-switch-btn');
  const resetBtn = document.getElementById('header-reset-btn');
  const dismissBtn = document.getElementById('storage-alert-dismiss');

  if (collapseBtn && shell) {
    collapseBtn.addEventListener('click', () => {
      const collapsed = shell.classList.toggle('is-sidebar-collapsed');
      collapseBtn.setAttribute('aria-expanded', String(!collapsed));
      collapseBtn.setAttribute(
        'aria-label',
        collapsed ? 'Развернуть боковую панель' : 'Свернуть боковую панель'
      );
      window.setTimeout(refreshScrollRail, 260);
    });
  }

  function closeMobileDrawer(restoreFocus = false) {
    if (!shell) return;
    shell.classList.remove('is-mobile-menu-open');
    if (mobileBtn) {
      mobileBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus) mobileBtn.focus();
    }
    if (backdrop) backdrop.hidden = true;
  }

  if (mobileBtn && shell) {
    mobileBtn.addEventListener('click', () => {
      const opening = !shell.classList.contains('is-mobile-menu-open');
      shell.classList.toggle('is-mobile-menu-open', opening);
      mobileBtn.setAttribute('aria-expanded', String(opening));
      if (backdrop) backdrop.hidden = !opening;
    });
  }

  backdrop?.addEventListener('click', () => closeMobileDrawer(true));
  mobileCloseBtn?.addEventListener('click', () => closeMobileDrawer(true));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && shell?.classList.contains('is-mobile-menu-open')) {
      closeMobileDrawer(true);
    }
  });

  document.addEventListener('click', (event) => {
    if (!shell?.classList.contains('is-mobile-menu-open')) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.closest('#app-sidebar') && !target.closest('#mobile-menu-btn')) {
      closeMobileDrawer(true);
    }
  });

  document.querySelectorAll('.sidebar__link').forEach((link) => {
    link.addEventListener('click', () => {
      if (shell?.classList.contains('is-mobile-menu-open')) {
        closeMobileDrawer(false);
      }
    });
  });

  themeSwitch?.addEventListener('click', () => {
    const current = getState();
    const nextPalette = current.paletteId === 'evening-lamp' ? lastLightPaletteId : 'evening-lamp';
    updateState({ paletteId: nextPalette });
  });

  resetBtn?.addEventListener('click', () => resetState());
  dismissBtn?.addEventListener('click', () => dismissStorageWarning());
}

function initApp() {
  hydrateInlineIcons(document);
  initSidebarControls();

  initBriefSection();
  initColorSection();
  initTypographySection();
  initSummarySection();

  syncAlertsAndTheme(getState(), getStorageStatus());
  subscribe(syncAlertsAndTheme);

  initScrollRail();
  refreshScrollRail();
  document.fonts?.ready?.then(() => refreshScrollRail());
}

initApp();
