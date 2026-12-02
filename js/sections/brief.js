import { DEMO_STATE } from '../data.js';
import { renderIcon } from '../icons.js';
import { getActiveFont, getActivePalette, getState, getStorageStatus, resetState, subscribe, updateState } from '../state.js';

/**
 * Автоматически подстраивает высоту многострочного слогана без полосы прокрутки.
 */
function resizeTextarea(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

/**
 * Инициализирует Первый экран и бриф брендбука (#hero-root):
 * - знакомство с брендом и карточки бренд-платформы (Аудитория, Цель, Характер);
 * - бесшовное inline-редактирование Названия и Слогана прямо в тексте (Вариант 1);
 * - подсказка при пустом обязательном поле, сохранение в localStorage и сброс к демоданным.
 */
export function initBriefSection() {
  const heroRoot = document.getElementById('hero-root');
  if (!heroRoot) return;

  heroRoot.innerHTML = `
    <div class="hero-top-row">
      <span class="section-kicker">Часть 1 · Первый экран и бриф бренда</span>
      <span id="brief-storage-badge" class="section-kicker">Сохранено локально</span>
    </div>

    <form id="brand-inline-form" novalidate>
      <h1 id="hero-section-label" class="visually-hidden">Брендбук «Открытково»</h1>

      <div class="hero-workspace">
        <div class="hero-workspace__copy">
          <p id="inline-edit-global-hint" class="inline-edit-hint">
            ${renderIcon('edit')}
            <span>Нажмите на название или слоган, чтобы примерить свой текст для всего брендбука</span>
          </p>

          <div class="inline-field">
            <label for="inline-brand-name" class="visually-hidden">Название бренда (обязательно)</label>
            <div class="inline-field__control-row">
              <input
                id="inline-brand-name"
                name="name"
                type="text"
                class="inline-title-input"
                required
                maxlength="40"
                placeholder="Введите название бренда"
                aria-describedby="inline-edit-global-hint"
              >
              <button
                type="button"
                class="inline-edit__pencil-btn"
                data-focus-target="inline-brand-name"
                aria-label="Редактировать название бренда"
                title="Редактировать название"
              >
                ${renderIcon('edit')}
              </button>
            </div>
            <p id="inline-name-error" class="inline-field__error" data-error-for="name"></p>
          </div>

          <div class="inline-field">
            <label for="inline-brand-slogan" class="visually-hidden">Слоган бренда (обязательно)</label>
            <div class="inline-field__control-row">
              <textarea
                id="inline-brand-slogan"
                name="slogan"
                rows="2"
                class="inline-slogan-input"
                required
                maxlength="100"
                placeholder="Введите слоган бренда"
                aria-describedby="inline-edit-global-hint"
              ></textarea>
              <button
                type="button"
                class="inline-edit__pencil-btn"
                data-focus-target="inline-brand-slogan"
                aria-label="Редактировать слоган бренда"
                title="Редактировать слоган"
              >
                ${renderIcon('edit')}
              </button>
            </div>
            <p id="inline-slogan-error" class="inline-field__error" data-error-for="slogan"></p>
          </div>

          <p class="hero-workspace__lead">
            Сервис тёплого глобального общения и обмена настоящими бумажными открытками:
            подбор собеседника по интересам и типу личности (MBTI), переписка 24–48 часов и обмен адресами по взаимному согласию.
          </p>

          <div class="hero-workspace__chips" data-hero="character-tags" aria-label="Характер бренда"></div>

          <div class="hero-workspace__actions">
            <a href="#color" class="btn btn--primary">Выбрать палитру</a>
            <button type="button" id="hero-reset-btn" class="btn btn--peach">Сбросить к «Открытково»</button>
          </div>

          <p id="brief-live-status" class="brief-live-status" role="status" aria-live="polite"></p>
        </div>

        <div class="hero-showcase">
          <div class="hero-showcase__art">
            <div class="hero-showcase__art-head">
              <span class="hero-showcase__art-label">Образ бренда</span>
              <span class="hero-showcase__badge" data-hero="palette-name">Утренняя открытка</span>
            </div>
            <div class="hero-showcase__img-wrap">
              <img
                src="./assets/brand/postcards/stack.png"
                alt="Фирменная иллюстрация стопки открыток бренда Открытково"
                class="hero-showcase__stack"
                width="210"
                height="148"
              >
            </div>
          </div>

          <div class="hero-showcase__summary" aria-live="polite">
            <span class="hero-showcase__summary-kicker">Общий результат сейчас</span>
            <strong data-live="name">Открытково</strong>
            <span data-live="slogan"></span>
            <span data-live="meta"></span>
          </div>
        </div>
      </div>
    </form>

    <div class="brand-platform-grid" aria-label="Платформа бренда (бриф)">
      <article class="brand-platform-card">
        <span class="brand-platform-card__label">Целевая аудитория</span>
        <h2 class="brand-platform-card__title">Кто общается в сервисе</h2>
        <p class="brand-platform-card__text" data-live="audience"></p>
      </article>

      <article class="brand-platform-card">
        <span class="brand-platform-card__label">Цель бренда</span>
        <h2 class="brand-platform-card__title">Зачем существует проект</h2>
        <p class="brand-platform-card__text" data-live="goal"></p>
      </article>

      <article class="brand-platform-card">
        <span class="brand-platform-card__label">Характер</span>
        <h2 class="brand-platform-card__title">Тон коммуникации</h2>
        <p class="brand-platform-card__text" data-live="character"></p>
      </article>
    </div>

    <div class="brief-footer-bar">
      <span>
        Настройки сохраняются локально в <code>localStorage</code> (ключ <code>brandbook-draft</code>) только в текущем браузере:
        сайт не отправляет данные на сервер, и ссылка не переносит правки другому человеку.
      </span>
    </div>
  `;

  const form = document.getElementById('brand-inline-form');
  const nameInput = document.getElementById('inline-brand-name');
  const sloganInput = document.getElementById('inline-brand-slogan');
  const resetBtn = document.getElementById('hero-reset-btn');
  const liveStatus = document.getElementById('brief-live-status');
  const storageBadge = document.getElementById('brief-storage-badge');

  nameInput.defaultValue = DEMO_STATE.name;
  sloganInput.defaultValue = DEMO_STATE.slogan;

  const interactedMap = new WeakMap();

  function setFieldValidity(input, fieldName, errorMessage) {
    const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    const interacted = interactedMap.get(input) === true;
    const showErr = interacted && Boolean(errorMessage);
    const errId = `inline-${fieldName}-error`;

    input.classList.toggle('user-invalid-fallback', showErr);
    if (showErr) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', `inline-edit-global-hint ${errId}`);
    } else {
      input.removeAttribute('aria-invalid');
      input.setAttribute('aria-describedby', 'inline-edit-global-hint');
    }

    if (errorEl) {
      errorEl.textContent = showErr ? errorMessage : '';
    }
  }

  function validateRequiredField(input) {
    if (!input.value.trim()) {
      return input.name === 'name'
        ? 'Название не должно быть пустым — введите название бренда или нажмите «Сбросить к Открытково».'
        : 'Слоган не должен быть пустым — введите фразу или сбросьте к демо-версии.';
    }
    return '';
  }

  function syncInputsFromState(state) {
    if (document.activeElement !== nameInput) {
      nameInput.value = state.name ?? '';
    }
    if (document.activeElement !== sloganInput) {
      sloganInput.value = state.slogan ?? '';
    }
    resizeTextarea(sloganInput);
  }

  function renderBoundOutputs(state, storageStatus) {
    const palette = getActivePalette(state);
    const font = getActiveFont(state);

    const safeName = state.name.trim() || 'Укажите название (пустое поле)';
    const safeSlogan = state.slogan.trim() || 'Укажите слоган бренда для отображения в примерах';
    const charList = Array.isArray(state.character) && state.character.length ? state.character : ['Дружелюбный'];

    heroRoot.querySelector('[data-hero="palette-name"]').textContent = palette.name;
    heroRoot.querySelector('[data-live="name"]').textContent = safeName;
    heroRoot.querySelector('[data-live="slogan"]').textContent = safeSlogan;
    heroRoot.querySelector('[data-live="meta"]').textContent = `Палитра: ${palette.name} · Шрифт: ${font.name}`;

    heroRoot.querySelector('[data-live="audience"]').textContent = state.audience || DEMO_STATE.audience;
    heroRoot.querySelector('[data-live="goal"]').textContent = state.goal || DEMO_STATE.goal;
    heroRoot.querySelector('[data-live="character"]').textContent = charList.join(' · ');

    const tagContainer = heroRoot.querySelector('[data-hero="character-tags"]');
    tagContainer.innerHTML = '';
    for (const trait of charList) {
      const chip = document.createElement('span');
      chip.className = 'brand-pill-tag';
      chip.textContent = trait;
      tagContainer.append(chip);
    }

    if (storageBadge) {
      storageBadge.textContent = storageStatus?.ok ? 'Сохранено локально' : 'Режим без сохранения';
    }
  }

  const initial = getState();
  syncInputsFromState(initial);
  renderBoundOutputs(initial, getStorageStatus());

  [nameInput, sloganInput].forEach((input) => {
    input.addEventListener('input', () => {
      if (input === sloganInput) resizeTextarea(sloganInput);
      updateState({ [input.name]: input.value });
      if (interactedMap.get(input)) {
        const err = validateRequiredField(input);
        setFieldValidity(input, input.name, err);
        if (!err && liveStatus.classList.contains('is-error')) {
          liveStatus.classList.remove('is-error');
          liveStatus.textContent = '';
        }
      }
    });

    input.addEventListener('blur', () => {
      interactedMap.set(input, true);
      const err = validateRequiredField(input);
      setFieldValidity(input, input.name, err);
      if (err) {
        liveStatus.classList.add('is-error');
        liveStatus.textContent = err;
      }
    });
  });

  // Enter в заголовке подтверждает ввод и переносит фокус к слогану (или снимает)
  nameInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      interactedMap.set(nameInput, true);
      const err = validateRequiredField(nameInput);
      setFieldValidity(nameInput, 'name', err);
      if (!err) {
        liveStatus.classList.remove('is-error');
        liveStatus.textContent = 'Название обновлено по всему брендбуку.';
        sloganInput.focus();
      } else {
        liveStatus.classList.add('is-error');
        liveStatus.textContent = err;
      }
    }
  });

  sloganInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sloganInput.blur();
      if (!validateRequiredField(sloganInput)) {
        liveStatus.classList.remove('is-error');
        liveStatus.textContent = 'Слоган обновлён по всему брендбуку.';
      }
    }
  });

  heroRoot.querySelectorAll('[data-focus-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-focus-target');
      const el = targetId ? document.getElementById(targetId) : null;
      if (el) {
        el.focus();
        el.setSelectionRange?.(el.value.length, el.value.length);
      }
    });
  });

  resetBtn?.addEventListener('click', () => {
    resetState();
    liveStatus.classList.remove('is-error');
    liveStatus.textContent = 'Восстановлены исходные демо-данные «Открытково».';
  });

  window.addEventListener('resize', () => resizeTextarea(sloganInput));
  document.fonts?.ready?.then(() => resizeTextarea(sloganInput));

  subscribe((state, status) => {
    if (status?.status === 'reset') {
      form.reset();
      interactedMap.delete(nameInput);
      interactedMap.delete(sloganInput);
      setFieldValidity(nameInput, 'name', '');
      setFieldValidity(sloganInput, 'slogan', '');
      liveStatus.classList.remove('is-error');
      syncInputsFromState(state);
    }
    renderBoundOutputs(state, status);
  });
}
