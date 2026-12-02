import { DEMO_STATE, FONTS, LAYOUTS, PALETTES } from './data.js';
import { clearDraft, loadDraft, saveDraft } from './storage.js';

const paletteIds = new Set(PALETTES.map((p) => p.id));
const fontIds = new Set(FONTS.map((f) => f.id));
const layoutIds = new Set(LAYOUTS.map((l) => l.id));

function cloneDemoState() {
  return {
    ...DEMO_STATE,
    character: [...DEMO_STATE.character]
  };
}

function sanitizeState(raw) {
  const base = cloneDemoState();
  if (!raw || typeof raw !== 'object') return base;

  return {
    name: typeof raw.name === 'string' ? raw.name : base.name,
    slogan: typeof raw.slogan === 'string' ? raw.slogan : base.slogan,
    audience: typeof raw.audience === 'string' && raw.audience.trim() ? raw.audience : base.audience,
    goal: typeof raw.goal === 'string' && raw.goal.trim() ? raw.goal : base.goal,
    character: Array.isArray(raw.character) && raw.character.length ? [...raw.character] : base.character,
    paletteId: paletteIds.has(raw.paletteId) ? raw.paletteId : base.paletteId,
    fontId: fontIds.has(raw.fontId) ? raw.fontId : base.fontId,
    fontSize:
      typeof raw.fontSize === 'number' && Number.isFinite(raw.fontSize) ? raw.fontSize : base.fontSize,
    fontWeight:
      typeof raw.fontWeight === 'number' && Number.isFinite(raw.fontWeight)
        ? raw.fontWeight
        : base.fontWeight,
    layoutId: layoutIds.has(raw.layoutId) ? raw.layoutId : base.layoutId,
    previewText: typeof raw.previewText === 'string' ? raw.previewText : base.previewText
  };
}

const initialRead = loadDraft();
let currentState = initialRead.ok && initialRead.data ? sanitizeState(initialRead.data) : cloneDemoState();

let storageStatus = {
  ok: initialRead.ok,
  status: initialRead.status,
  warningMessage: initialRead.ok ? '' : initialRead.message,
  dismissed: false
};

const listeners = new Set();

function applyThemeToDocument(state) {
  document.documentElement.setAttribute('data-palette', state.paletteId);
}

function notify() {
  const snapshot = getState();
  const statusSnapshot = getStorageStatus();
  for (const listener of listeners) {
    listener(snapshot, statusSnapshot);
  }
}

applyThemeToDocument(currentState);

export function getState() {
  return {
    ...currentState,
    character: [...currentState.character]
  };
}

export function getStorageStatus() {
  return { ...storageStatus };
}

export function getPaletteById(paletteId) {
  return PALETTES.find((item) => item.id === paletteId) || PALETTES[0];
}

export function getActivePalette(state = currentState) {
  return getPaletteById(state.paletteId);
}

export function getActiveFont(state = currentState) {
  return FONTS.find((item) => item.id === state.fontId) || FONTS[0];
}

export function updateState(patch, options = {}) {
  if (!patch || typeof patch !== 'object') return getState();
  currentState = sanitizeState({ ...currentState, ...patch });
  applyThemeToDocument(currentState);

  if (options.persist !== false) {
    const saveResult = saveDraft(currentState);
    if (!saveResult.ok) {
      storageStatus = {
        ok: false,
        status: saveResult.status,
        warningMessage: saveResult.message,
        dismissed: false
      };
    } else if (storageStatus.status === 'corrupted') {
      storageStatus = {
        ok: true,
        status: 'saved',
        warningMessage: '',
        dismissed: false
      };
    }
  }

  notify();
  return getState();
}

export function resetState() {
  currentState = cloneDemoState();
  applyThemeToDocument(currentState);

  clearDraft();
  const saveResult = saveDraft(currentState);
  if (saveResult.ok) {
    storageStatus = {
      ok: true,
      status: 'reset',
      warningMessage: '',
      dismissed: false
    };
  } else {
    storageStatus = {
      ok: false,
      status: saveResult.status,
      warningMessage: saveResult.message,
      dismissed: false
    };
  }

  notify();
  return getState();
}

export function dismissStorageWarning() {
  storageStatus = {
    ...storageStatus,
    dismissed: true
  };
  notify();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
