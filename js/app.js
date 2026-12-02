import { initScrollRail, refreshScrollRail } from './scroll-rail.js';
import { initBriefSection } from './sections/brief.js';
import { initColorSection } from './sections/color.js';
import { initSummarySection } from './sections/summary.js';
import { initTypographySection } from './sections/typography.js';
import {
  dismissStorageWarning,
  getActivePalette,
  getState,
  getStorageStatus,
  resetState,
  subscribe
} from './state.js';

function syncHeaderAndAlerts(state, storageStatus) {
  const brandBind = document.querySelector('[data-bind="brand-name"]');
  const paletteChip = document.getElementById('header-palette-chip');
  const alertBox = document.getElementById('storage-alert');
  const alertText = document.getElementById('storage-alert-text');

  if (brandBind) {
    brandBind.textContent = state.name.trim() || 'Открытково';
  }

  if (paletteChip) {
    paletteChip.textContent = getActivePalette(state).name;
  }

  if (alertBox && alertText) {
    const showWarning = !storageStatus.ok && !storageStatus.dismissed && Boolean(storageStatus.warningMessage);
    alertBox.hidden = !showWarning;
    alertText.textContent = showWarning ? storageStatus.warningMessage : '';
  }
}

function initApp() {
  const headerResetBtn = document.getElementById('header-reset-btn');
  const dismissBtn = document.getElementById('storage-alert-dismiss');

  if (headerResetBtn) {
    headerResetBtn.addEventListener('click', () => {
      resetState();
    });
  }

  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      dismissStorageWarning();
    });
  }

  initBriefSection();
  initColorSection();
  initTypographySection();
  initSummarySection();

  syncHeaderAndAlerts(getState(), getStorageStatus());
  subscribe(syncHeaderAndAlerts);

  initScrollRail();
  refreshScrollRail();
  document.fonts?.ready?.then(() => refreshScrollRail());
}

initApp();
