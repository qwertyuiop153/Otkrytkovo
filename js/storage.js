import { STORAGE_KEY } from './data.js';

/**
 * Безопасное чтение черновика из localStorage.
 * Перехватывает недоступность хранилища и повреждённый JSON.
 */
export function loadDraft() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { ok: true, status: 'empty', data: null, message: '' };
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        ok: false,
        status: 'corrupted',
        data: null,
        message:
          'Сохранённый черновик в браузере повреждён. Загружены демонстрационные настройки «Открытково».'
      };
    }

    return { ok: true, status: 'loaded', data: parsed, message: '' };
  } catch (error) {
    const isSyntax = error instanceof SyntaxError;
    return {
      ok: false,
      status: isSyntax ? 'corrupted' : 'unavailable',
      data: null,
      message: isSyntax
        ? 'Данные черновика в localStorage повреждены (некорректный JSON). Сайт работает на демоданных.'
        : 'Хранилище браузера (localStorage) недоступно. Вы можете работать дальше, но после перезагрузки правки не сохранятся.'
    };
  }
}

/**
 * Безопасное сохранение черновика в localStorage.
 */
export function saveDraft(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true, status: 'saved', message: '' };
  } catch {
    return {
      ok: false,
      status: 'unavailable',
      message:
        'Не удалось сохранить черновик в localStorage (хранилище отключено или переполнено). Работа продолжается без сохранения.'
    };
  }
}

/**
 * Безопасное удаление черновика из localStorage.
 */
export function clearDraft() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
