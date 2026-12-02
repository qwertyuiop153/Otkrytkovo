import { PALETTES } from '../data.js';
import { renderIcon } from '../icons.js';
import { getActivePalette, getState, subscribe, updateState } from '../state.js';

/**
 * Инициализирует секции Участника 1:
 * #color-root (выбор из 3 готовых палитр) и #color-examples-root (примеры применения к фону, тексту и кнопке).
 */
export function initColorSection() {
  const colorRoot = document.getElementById('color-root');
  const examplesRoot = document.getElementById('color-examples-root');
  if (!colorRoot || !examplesRoot) return;

  // --- 1. Выбор готовой палитры ---
  colorRoot.innerHTML = `
    <div class="section-header-row">
      <div>
        <span class="section-kicker">Часть 2 · Цвет</span>
        <h2 id="color-heading" class="section-heading-upper">ПАЛИТРЫ ЦВЕТА</h2>
        <p class="section-subcopy">
          Выберите одну из трёх готовых палитр бренда «Открытково» с проверенной читаемостью (WCAG AAA) и моментальным применением ко всему интерфейсу.
        </p>
      </div>
      <span class="section-kicker" id="color-selected-status" aria-live="polite">Выбрана: Утренняя открытка</span>
    </div>

    <fieldset class="palette-fieldset">
      <legend class="visually-hidden">Выбор цветовой палитры бренда «Открытково»</legend>
      <div class="palette-grid">
        ${PALETTES.map(
          (palette) => `
          <div class="palette-card" data-palette-card="${palette.id}">
            <input
              type="radio"
              id="palette-radio-${palette.id}"
              name="brandPalette"
              value="${palette.id}"
              class="palette-radio"
            >
            <label for="palette-radio-${palette.id}" class="palette-label">
              <div class="palette-card__topbar">
                <span class="palette-card__badge">${palette.badge}</span>
                <span class="palette-card__state-pill" data-palette-pill="${palette.id}">
                  ${renderIcon('tick-square')}
                  <span data-palette-pill-text="${palette.id}">Выбрать</span>
                </span>
              </div>

              <div>
                <h3 class="palette-card__title">${palette.name}</h3>
                <p class="palette-card__desc">${palette.description}</p>
              </div>

              <div class="palette-swatches" aria-label="Цвета и HEX-коды палитры ${palette.name}">
                ${palette.swatches
                  .map(
                    (sw) => `
                  <div class="palette-swatch">
                    <span class="palette-swatch__chip" style="background-color: ${sw.hex}" aria-hidden="true"></span>
                    <span class="palette-swatch__hex">${sw.hex}</span>
                    <span class="palette-swatch__name">${sw.label}</span>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <div class="palette-card__contrast">${palette.contrastSummary}</div>
            </label>
          </div>
        `
        ).join('')}
      </div>
    </fieldset>
  `;

  // --- 2. Примеры применения к Фону, Тексту и Кнопке ---
  examplesRoot.innerHTML = `
    <div class="section-header-row">
      <div>
        <span class="section-kicker">Применение палитры</span>
        <h2 id="color-examples-heading" class="section-heading-upper">ПРИМЕРЫ ДЛЯ ФОНА, ТЕКСТА И КНОПКИ</h2>
        <p class="section-subcopy">
          Показывает, как выбранная палитра работает на фоне, заголовке со слоганом из брифа и кнопках действия.
        </p>
      </div>
    </div>

    <div id="color-examples-stage" class="specimen-stage">
      <div class="specimen-grid">
        <article class="specimen-card">
          <span class="specimen-card__tag">1. Фон и карточки</span>
          <div class="specimen-card__surface-box">
            <strong data-spec="bg-name">Фон бренда</strong>
            <code data-spec="bg-hex"></code>
          </div>
          <p class="specimen-card__muted" data-spec="surface-hex"></p>
        </article>

        <article class="specimen-card">
          <span class="specimen-card__tag">2. Текст</span>
          <h3 class="specimen-card__title" data-spec="brand-name">Открытково</h3>
          <p class="specimen-card__body" data-spec="brand-slogan"></p>
          <p class="specimen-card__muted" data-spec="text-hex"></p>
        </article>

        <article class="specimen-card">
          <span class="specimen-card__tag">3. Кнопка</span>
          <div class="specimen-buttons-stack">
            <button type="button" class="specimen-btn-primary" data-spec="btn-primary"></button>
            <button type="button" class="specimen-btn-secondary" data-spec="btn-secondary"></button>
          </div>
          <p class="specimen-card__muted" data-spec="accent-hex"></p>
        </article>
      </div>
    </div>
  `;

  const stage = document.getElementById('color-examples-stage');
  const statusEl = document.getElementById('color-selected-status');

  function syncSpecimenAndCards(state) {
    const active = getActivePalette(state);

    if (statusEl) {
      statusEl.textContent = `Выбрана: ${active.name}`;
    }

    PALETTES.forEach((p) => {
      const card = colorRoot.querySelector(`[data-palette-card="${p.id}"]`);
      const radio = colorRoot.querySelector(`#palette-radio-${p.id}`);
      const pillText = colorRoot.querySelector(`[data-palette-pill-text="${p.id}"]`);
      const isSelected = p.id === active.id;

      card?.classList.toggle('is-selected', isSelected);
      if (radio) radio.checked = isSelected;
      if (pillText) pillText.textContent = isSelected ? 'Выбрана ✓' : 'Выбрать';
    });

    if (stage) {
      stage.style.setProperty('--spec-bg-start', active.colors.bgStart);
      stage.style.setProperty('--spec-bg-end', active.colors.bgEnd);
      stage.style.setProperty('--spec-surface', active.colors.surface);
      stage.style.setProperty('--spec-surface-soft', active.colors.surfaceSoft);
      stage.style.setProperty('--spec-text', active.colors.text);
      stage.style.setProperty('--spec-text-muted', active.colors.textSecondary);
      stage.style.setProperty('--spec-accent', active.colors.accent);
      stage.style.setProperty('--spec-accent-secondary', active.colors.accentSecondary);
      stage.style.setProperty('--spec-on-accent', active.colors.onAccent);
      stage.style.setProperty('--spec-border', active.colors.border);

      const safeName = state.name.trim() || 'Открытково';
      const safeSlogan = state.slogan.trim() || 'Укажите слоган в брифе для просмотра';

      stage.querySelector('[data-spec="bg-name"]').textContent = active.name;
      stage.querySelector('[data-spec="bg-hex"]').textContent = `${active.colors.bgStart} → ${active.colors.bgEnd}`;
      stage.querySelector('[data-spec="surface-hex"]').textContent = `Карточка: ${active.colors.surface} · Плашка: ${active.colors.surfaceSoft}`;

      stage.querySelector('[data-spec="brand-name"]').textContent = safeName;
      stage.querySelector('[data-spec="brand-slogan"]').textContent = safeSlogan;
      stage.querySelector('[data-spec="text-hex"]').textContent = `Основной: ${active.colors.text} · Подпись: ${active.colors.textSecondary}`;

      stage.querySelector('[data-spec="btn-primary"]').textContent = `Выбрать «${safeName}»`;
      stage.querySelector('[data-spec="btn-secondary"]').textContent = 'Перейти к макетам';
      stage.querySelector('[data-spec="accent-hex"]').textContent = `Акцент: ${active.colors.accent} · Текст: ${active.colors.onAccent}`;
    }
  }

  colorRoot.querySelectorAll('.palette-radio').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        updateState({ paletteId: radio.value });
      }
    });
  });

  syncSpecimenAndCards(getState());
  subscribe(syncSpecimenAndCards);
}
