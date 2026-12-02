import { DEMO_STATE } from '../data.js';
import {
  getActiveFont,
  getActivePalette,
  getState,
  getStorageStatus,
  resetState,
  subscribe,
  updateState
} from '../state.js';

/**
 * Доступная отложенная валидация полей брифа (:user-invalid + ARIA-синхронизация).
 * Следует правилам validate-input-after-interaction и accessible-error-announcement.
 */
function setupFieldValidation(form) {
  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.append(announcer);

  let announceTimer = null;
  let announcedField = null;

  function linkError(input, shown) {
    const errorId = input.dataset.error;
    if (!errorId) return;
    const ids = (input.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) {
      input.setAttribute('aria-describedby', ids.join(' '));
    } else {
      input.removeAttribute('aria-describedby');
    }
  }

  function applyWhitespaceValidity(input) {
    if (!input.required) return;
    if (input.value.trim().length === 0) {
      input.setCustomValidity(input.dataset.emptyMsg || 'Поле не должно быть пустым.');
    } else {
      input.setCustomValidity('');
    }
  }

  function announceError(input) {
    const errorEl = document.getElementById(input.dataset.error || '');
    if (!errorEl) return;
    const labelText = input.labels?.[0]?.textContent?.replace(/\*/g, '').trim() || '';
    const msg = errorEl.textContent.replace(/\s+/g, ' ').trim();
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = input;
    announceTimer = setTimeout(() => {
      announcer.textContent = labelText ? `${labelText}: ${msg}` : msg;
    }, 400);
  }

  function syncField(input, announce = false) {
    if (!input.matches?.('input, textarea')) return;
    applyWhitespaceValidity(input);

    const isInvalid = supportsUserInvalid
      ? input.matches(':user-invalid')
      : Boolean(dirtyState.get(input)?.hasBlurred && !input.validity.valid);

    if (!supportsUserInvalid && dirtyState.get(input)?.hasBlurred) {
      input.classList.toggle('user-invalid-fallback', isInvalid);
      input.classList.toggle('user-valid-fallback', !isInvalid);
    }

    if (isInvalid) {
      if (announce && !announced.has(input)) {
        announceError(input);
        announced.add(input);
      }
      input.setAttribute('aria-invalid', 'true');
      linkError(input, true);
      flagged.add(input);
    } else if (flagged.has(input) || input.getAttribute('aria-invalid') !== 'true') {
      input.setAttribute('aria-invalid', 'false');
      linkError(input, false);
      flagged.delete(input);
      announced.delete(input);
      if (announcedField === input) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  }

  const inputs = [...form.querySelectorAll('input, textarea')];
  inputs.forEach((input) => {
    input.setAttribute('aria-invalid', 'false');
  });

  form.addEventListener(
    'blur',
    (event) => {
      const input = event.target;
      if (!input.matches?.('input, textarea')) return;
      const st = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
      st.hasInteracted = true;
      st.hasBlurred = true;
      dirtyState.set(input, st);
      syncField(input, true);
    },
    true
  );

  form.addEventListener('input', (event) => {
    const input = event.target;
    if (!input.matches?.('input, textarea')) return;
    const st = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
    st.hasInteracted = true;
    dirtyState.set(input, st);
    syncField(input, false);
  });

  form.addEventListener('reset', () => {
    inputs.forEach((input) => {
      dirtyState.delete(input);
      input.classList.remove('user-invalid-fallback', 'user-valid-fallback');
      input.setCustomValidity('');
      input.setAttribute('aria-invalid', 'false');
      linkError(input, false);
      flagged.delete(input);
      announced.delete(input);
    });
    clearTimeout(announceTimer);
    announcer.textContent = '';
  });

  return {
    resetValidationVisuals() {
      inputs.forEach((input) => {
        dirtyState.delete(input);
        input.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        input.setCustomValidity('');
        input.setAttribute('aria-invalid', 'false');
        linkError(input, false);
        flagged.delete(input);
        announced.delete(input);
      });
    }
  };
}

export function initBriefSection() {
  const heroRoot = document.getElementById('hero-root');
  const briefRoot = document.getElementById('brief-root');
  if (!heroRoot || !briefRoot) return;

  heroRoot.className = 'card hero-grid';
  heroRoot.innerHTML = `
    <div class="hero-copy">
      <span class="section-kicker">01 · Знакомство с брендом</span>
      <h1 id="hero-heading" class="hero-copy__title"></h1>
      <p id="hero-slogan" class="hero-copy__slogan"></p>
      <p class="hero-copy__desc">
        Сервис для тёплого общения и обмена настоящими бумажными открытками по всему миру:
        подбор собеседника по интересам и MBTI, диалог до согласия и трекер пути каждой карточки.
      </p>
      <div class="hero-copy__actions">
        <a href="#brief" class="btn btn--primary">Настроить бриф ↓</a>
        <a href="#color" class="btn btn--secondary">Подобрать палитру</a>
      </div>
    </div>

    <div class="hero-postcard" aria-label="Предпросмотр визитки бренда">
      <div class="hero-postcard__top">
        <div>
          <div class="hero-postcard__meta">Бренд-карточка · Демо</div>
          <div id="hero-card-name" class="hero-postcard__brand"></div>
        </div>
        <div class="hero-postcard__stamp" aria-hidden="true">
          <svg viewBox="0 0 36 36" width="30" height="30" fill="none">
            <rect x="4" y="8" width="28" height="20" rx="4" stroke="currentColor" stroke-width="2" />
            <path d="M6 11l12 9 12-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </div>
      </div>
      <div id="hero-card-slogan" class="hero-postcard__slogan"></div>
      <div class="hero-postcard__bottom">
        <ul id="hero-character-tags" class="pill-list" aria-label="Характер бренда"></ul>
        <div id="hero-swatch-dots" class="swatch-dots" aria-hidden="true"></div>
      </div>
    </div>
  `;

  briefRoot.className = 'brief-grid';
  briefRoot.innerHTML = `
    <div class="brief-stack">
      <div class="card">
        <div class="section-header">
          <span class="section-kicker">02 · Бриф и вводные</span>
          <h2 id="brief-heading">Бриф бренда «Открытково»</h2>
          <p class="section-lead">
            Отредактируйте название и слоган — изменения сразу отразятся в общем результате,
            примерах палитры и следующих разделах брендбука.
          </p>
        </div>

        <div class="brief-facts" aria-label="Постоянный контекст бренда">
          <div class="brief-facts__row">
            <span class="brief-facts__label">Целевая аудитория</span>
            <p id="brief-audience" class="brief-facts__value"></p>
          </div>
          <div class="brief-facts__row">
            <span class="brief-facts__label">Задача бренда</span>
            <p id="brief-goal" class="brief-facts__value"></p>
          </div>
          <div class="brief-facts__row">
            <span class="brief-facts__label">Характер</span>
            <ul id="brief-character-list" class="pill-list"></ul>
          </div>
        </div>
      </div>

      <div class="card">
        <form id="brief-form" class="brief-form" novalidate aria-labelledby="brief-form-title">
          <h3 id="brief-form-title">Редактирование названия и слогана</h3>

          <div class="field">
            <label class="field__label" for="brand-name-input">
              Название бренда <span class="field__required" aria-hidden="true">*</span>
            </label>
            <span id="brand-name-hint" class="field__hint">
              Например: «Открытково» или ваше рабочее название (до 60 символов).
            </span>
            <input
              id="brand-name-input"
              name="brandName"
              type="text"
              class="field__input"
              required
              maxlength="60"
              aria-describedby="brand-name-hint"
              data-error="brand-name-error"
              data-empty-msg="Введите название бренда, чтобы обновить общий результат."
            >
            <div id="brand-name-error" class="field__error">
              <span aria-hidden="true">✕</span>
              <span>Введите название бренда (нельзя оставлять поле пустым).</span>
            </div>
          </div>

          <div class="field">
            <label class="field__label" for="brand-slogan-input">
              Слоган бренда <span class="field__required" aria-hidden="true">*</span>
            </label>
            <span id="brand-slogan-hint" class="field__hint">
              Короткая фраза о пользе и настроении бренда (до 120 символов).
            </span>
            <input
              id="brand-slogan-input"
              name="brandSlogan"
              type="text"
              class="field__input"
              required
              maxlength="120"
              aria-describedby="brand-slogan-hint"
              data-error="brand-slogan-error"
              data-empty-msg="Введите слоган бренда, чтобы обновить примеры и брендбук."
            >
            <div id="brand-slogan-error" class="field__error">
              <span aria-hidden="true">✕</span>
              <span>Введите слоган бренда (нельзя оставлять поле пустым).</span>
            </div>
          </div>

          <div class="storage-note">
            <strong>Локальное сохранение:</strong> черновик сохраняется только в этом браузере
            (<code>localStorage</code>, ключ <code>brandbook-draft</code>). Сайт не отправляет
            данные на сервер, поэтому открытая по ссылке копия на другом устройстве покажет исходный бренд.
          </div>

          <div class="brief-form__actions">
            <div class="brief-form__buttons">
              <button id="brief-reset-btn" type="button" class="btn btn--secondary">
                Сбросить к демоданным
              </button>
              <a href="#color" class="btn btn--primary">Выбрать цвет →</a>
            </div>
            <span id="brief-save-status" class="save-status" role="status" aria-live="polite"></span>
          </div>
        </form>
      </div>
    </div>

    <article id="live-result" class="card live-result-card" tabindex="-1" aria-labelledby="live-result-heading">
      <div class="section-header" style="margin-bottom: 0;">
        <span class="section-kicker">03 · Обновление общего результата</span>
        <h3 id="live-result-heading">Живой результат настроек</h3>
        <p class="section-lead">
          Синхронное превью текущих данных из <code>state.js</code>, которое передаётся в цвет и в разделы второго участника.
        </p>
      </div>

      <div class="live-result-preview">
        <div class="live-result-preview__header">
          <span class="status-chip" id="live-result-palette-badge"></span>
          <span class="field__hint" id="live-result-font-badge"></span>
        </div>
        <p id="live-result-name" class="live-result-preview__name"></p>
        <p id="live-result-slogan" class="live-result-preview__slogan"></p>
        <ul id="live-result-tags" class="pill-list" aria-label="Теги характера в превью"></ul>
      </div>

      <dl class="live-result-meta">
        <div class="live-result-meta__box">
          <dt>Палитра (paletteId)</dt>
          <dd id="live-result-palette-id"></dd>
        </div>
        <div class="live-result-meta__box">
          <dt>Шрифт (fontId)</dt>
          <dd id="live-result-font-id"></dd>
        </div>
        <div class="live-result-meta__box">
          <dt>Длина текста</dt>
          <dd id="live-result-lengths"></dd>
        </div>
      </dl>
    </article>
  `;

  const form = document.getElementById('brief-form');
  const nameInput = document.getElementById('brand-name-input');
  const sloganInput = document.getElementById('brand-slogan-input');
  const resetBtn = document.getElementById('brief-reset-btn');
  const saveStatusEl = document.getElementById('brief-save-status');

  nameInput.defaultValue = DEMO_STATE.name;
  sloganInput.defaultValue = DEMO_STATE.slogan;
  nameInput.value = getState().name;
  sloganInput.value = getState().slogan;

  const validation = setupFieldValidation(form);

  function renderPills(container, items) {
    container.innerHTML = '';
    for (const label of items) {
      const li = document.createElement('li');
      li.className = 'pill-tag';
      li.textContent = label;
      container.append(li);
    }
  }

  function renderUpdates(state, storageStatus) {
    const status = storageStatus || getStorageStatus();
    const palette = getActivePalette(state);
    const font = getActiveFont(state);

    const trimmedName = state.name.trim();
    const trimmedSlogan = state.slogan.trim();
    const displayName = trimmedName || 'Укажите название бренда';
    const displaySlogan = trimmedSlogan || 'Добавьте слоган бренда в форме брифа';

    const heroHeading = document.getElementById('hero-heading');
    const heroSlogan = document.getElementById('hero-slogan');
    const heroCardName = document.getElementById('hero-card-name');
    const heroCardSlogan = document.getElementById('hero-card-slogan');
    const heroTags = document.getElementById('hero-character-tags');
    const heroDots = document.getElementById('hero-swatch-dots');

    if (heroHeading) heroHeading.textContent = displayName;
    if (heroSlogan) heroSlogan.textContent = displaySlogan;
    if (heroCardName) heroCardName.textContent = displayName;
    if (heroCardSlogan) heroCardSlogan.textContent = displaySlogan;
    if (heroTags) renderPills(heroTags, state.character);

    if (heroDots) {
      heroDots.innerHTML = '';
      for (const hex of [palette.colors.bgEnd, palette.colors.surface, palette.colors.accent]) {
        const dot = document.createElement('span');
        dot.className = 'swatch-dots__item';
        dot.style.backgroundColor = hex;
        heroDots.append(dot);
      }
    }

    const audienceEl = document.getElementById('brief-audience');
    const goalEl = document.getElementById('brief-goal');
    const charListEl = document.getElementById('brief-character-list');
    if (audienceEl) audienceEl.textContent = state.audience;
    if (goalEl) goalEl.textContent = state.goal;
    if (charListEl) renderPills(charListEl, state.character);

    if (status.status === 'reset') {
      form.reset();
      validation.resetValidationVisuals();
    }

    // Обновляем значения инпутов, только если пользователь сейчас в них не печатает
    if (nameInput && document.activeElement !== nameInput && nameInput.value !== state.name) {
      nameInput.value = state.name;
    }
    if (sloganInput && document.activeElement !== sloganInput && sloganInput.value !== state.slogan) {
      sloganInput.value = state.slogan;
    }

    const liveName = document.getElementById('live-result-name');
    const liveSlogan = document.getElementById('live-result-slogan');
    const liveTags = document.getElementById('live-result-tags');
    const livePaletteBadge = document.getElementById('live-result-palette-badge');
    const liveFontBadge = document.getElementById('live-result-font-badge');
    const livePaletteId = document.getElementById('live-result-palette-id');
    const liveFontId = document.getElementById('live-result-font-id');
    const liveLengths = document.getElementById('live-result-lengths');

    if (liveName) {
      liveName.textContent = displayName;
      liveName.classList.toggle('live-result-preview__is-empty', !trimmedName);
    }
    if (liveSlogan) {
      liveSlogan.textContent = displaySlogan;
      liveSlogan.classList.toggle('live-result-preview__is-empty', !trimmedSlogan);
    }
    if (liveTags) renderPills(liveTags, state.character);
    if (livePaletteBadge) livePaletteBadge.textContent = `Палитра: ${palette.name}`;
    if (liveFontBadge) liveFontBadge.textContent = font.name;
    if (livePaletteId) livePaletteId.textContent = `${palette.name} (${palette.id})`;
    if (liveFontId) liveFontId.textContent = `${font.name} (${font.id})`;
    if (liveLengths) {
      liveLengths.textContent = `${trimmedName.length} / ${trimmedSlogan.length} симв.`;
    }

    if (saveStatusEl) {
      if (!status.ok) {
        saveStatusEl.textContent = '⚠ Работа без localStorage';
        saveStatusEl.classList.add('save-status--warn');
      } else if (status.status === 'reset') {
        saveStatusEl.textContent = '✓ Сброшено к демоданным «Открытково»';
        saveStatusEl.classList.remove('save-status--warn');
      } else {
        saveStatusEl.textContent = '✓ Черновик сохранён в браузере';
        saveStatusEl.classList.remove('save-status--warn');
      }
    }
  }

  nameInput.addEventListener('input', (event) => {
    updateState({ name: event.target.value });
  });

  sloganInput.addEventListener('input', (event) => {
    updateState({ slogan: event.target.value });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
  });

  resetBtn.addEventListener('click', () => {
    resetState();
    validation.resetValidationVisuals();
    nameInput.focus();
  });

  renderUpdates(getState(), getStorageStatus());
  subscribe(renderUpdates);
}
