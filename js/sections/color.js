import { PALETTES } from '../data.js';
import { getActivePalette, getState, subscribe, updateState } from '../state.js';

export function initColorSection() {
  const colorRoot = document.getElementById('color-root');
  if (!colorRoot) return;

  colorRoot.className = 'card color-section';
  colorRoot.innerHTML = `
    <div class="section-header" style="margin-bottom: 0;">
      <span class="section-kicker">04 · Цвет и палитры</span>
      <h2 id="color-heading">Цветовые палитры бренда</h2>
      <p class="section-lead">
        Выберите одну из трёх согласованных палитр «Открытково» (две из UI Kit + тёплый акцент).
        Переключение сразу меняет оформление сайта и живые примеры фона, текста и кнопки.
      </p>
    </div>

    <fieldset class="palette-fieldset">
      <legend class="visually-hidden">Выбор готовой цветовой палитры</legend>
      <div id="palette-grid" class="palette-grid"></div>
    </fieldset>

    <div id="color-examples" class="color-examples-wrap" tabindex="-1" aria-labelledby="color-examples-heading">
      <div class="section-header" style="margin-bottom: 0;">
        <span class="section-kicker">05 · Применение палитры</span>
        <h3 id="color-examples-heading">Примеры: фон, текст и кнопка</h3>
        <p class="section-lead">
          Образцы автоматически подхватывают ваши название и слоган из брифа и проверяют читаемость сочетаний.
        </p>
      </div>

      <div id="specimen-stage" class="color-examples-grid">
        <article class="specimen-card" aria-label="Пример применения палитры к фону">
          <span class="specimen-card__tag">1. Фон и поверхность</span>
          <div class="specimen-bg-stage">
            <div class="specimen-bg-inner">
              <strong id="spec-bg-name"></strong>
              <span id="spec-bg-desc"></span>
            </div>
          </div>
          <div id="spec-bg-codes" class="specimen-codes"></div>
        </article>

        <article class="specimen-card" aria-label="Пример применения палитры к тексту">
          <span class="specimen-card__tag">2. Текст и читаемость</span>
          <p id="spec-text-title" class="specimen-type-title"></p>
          <p id="spec-text-slogan" class="specimen-type-slogan"></p>
          <p id="spec-text-caption" class="specimen-type-caption"></p>
          <div id="spec-text-codes" class="specimen-codes"></div>
        </article>

        <article class="specimen-card" aria-label="Пример применения палитры к кнопке">
          <span class="specimen-card__tag">3. Кнопка и акценты</span>
          <div class="specimen-btn-group">
            <button id="spec-btn-primary" type="button" class="specimen-cta"></button>
            <button id="spec-btn-secondary" type="button" class="specimen-secondary-btn">
              Открыть анкету
            </button>
          </div>
          <p id="spec-btn-feedback" class="specimen-btn-feedback" role="status" aria-live="polite">
            Нажмите на кнопку или пройдите с клавиатуры (Tab + Enter/Пробел).
          </p>
          <div id="spec-btn-codes" class="specimen-codes"></div>
        </article>
      </div>
    </div>
  `;

  const paletteGrid = document.getElementById('palette-grid');
  const specimenStage = document.getElementById('specimen-stage');
  const radioRefs = new Map();

  for (const palette of PALETTES) {
    const wrapper = document.createElement('div');
    wrapper.className = 'palette-option';

    const radioId = `palette-radio-${palette.id}`;
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'brandPalette';
    radio.id = radioId;
    radio.value = palette.id;
    radio.className = 'palette-option__radio visually-hidden';

    const label = document.createElement('label');
    label.className = 'palette-option__label';
    label.setAttribute('for', radioId);

    const swatchesHtml = palette.swatches
      .map(
        (swatch) => `
          <div class="palette-swatch" title="${swatch.label}: ${swatch.hex}">
            <span class="palette-swatch__chip" style="background-color: ${swatch.hex};"></span>
            <span class="palette-swatch__hex">${swatch.hex}</span>
          </div>
        `
      )
      .join('');

    label.innerHTML = `
      <div class="palette-option__head">
        <div class="palette-option__title-wrap">
          <span class="palette-option__name">${palette.name}</span>
          <span class="palette-option__badge">${palette.badge}</span>
        </div>
        <span class="palette-option__state" data-state-badge>Выбрать</span>
      </div>
      <p class="palette-option__desc">${palette.description}</p>
      <div class="palette-swatches">${swatchesHtml}</div>
      <div class="palette-option__contrast">${palette.contrastSummary}</div>
    `;

    radio.addEventListener('change', () => {
      if (radio.checked) {
        updateState({ paletteId: palette.id });
      }
    });

    wrapper.append(radio, label);
    paletteGrid.append(wrapper);
    radioRefs.set(palette.id, {
      radio,
      stateBadge: label.querySelector('[data-state-badge]')
    });
  }

  const specPrimaryBtn = document.getElementById('spec-btn-primary');
  const specSecondaryBtn = document.getElementById('spec-btn-secondary');
  const specBtnFeedback = document.getElementById('spec-btn-feedback');

  let testClicks = 0;
  specPrimaryBtn.addEventListener('click', () => {
    testClicks += 1;
    const palette = getActivePalette(getState());
    specBtnFeedback.textContent = `✓ Основная кнопка в палитре «${palette.name}» сработала (${testClicks})`;
  });

  specSecondaryBtn.addEventListener('click', () => {
    const palette = getActivePalette(getState());
    specBtnFeedback.textContent = `✓ Вторичная кнопка с обводкой ${palette.colors.border} сработала`;
  });

  function renderUpdates(state) {
    const palette = getActivePalette(state);
    const c = palette.colors;

    const brandName = state.name.trim() || 'Открытково';
    const brandSlogan = state.slogan.trim() || 'Тёплое общение через настоящие бумажные открытки';

    for (const [id, refs] of radioRefs.entries()) {
      const isSelected = id === palette.id;
      refs.radio.checked = isSelected;
      refs.stateBadge.textContent = isSelected ? '✓ Выбрана' : 'Выбрать';
    }

    // Передаём точные CSS-переменные выбранной палитры прямо в блок примеров
    specimenStage.style.setProperty('--spec-bg-start', c.bgStart);
    specimenStage.style.setProperty('--spec-bg-end', c.bgEnd);
    specimenStage.style.setProperty('--spec-surface', c.surface);
    specimenStage.style.setProperty('--spec-surface-soft', c.surfaceSoft);
    specimenStage.style.setProperty('--spec-text', c.text);
    specimenStage.style.setProperty('--spec-text-muted', c.textSecondary);
    specimenStage.style.setProperty('--spec-accent', c.accent);
    specimenStage.style.setProperty('--spec-on-accent', c.onAccent);
    specimenStage.style.setProperty('--spec-border', c.border);

    document.getElementById('spec-bg-name').textContent = `Открытка «${brandName}»`;
    document.getElementById('spec-bg-desc').textContent =
      `Фоновый градиент ${c.bgStart} → ${c.bgEnd} и чистая карточка ${c.surface}.`;
    document.getElementById('spec-bg-codes').innerHTML =
      `<code>Фон: ${c.bgStart} → ${c.bgEnd}</code><code>Карточка: ${c.surface}</code>`;

    document.getElementById('spec-text-title').textContent = brandName;
    document.getElementById('spec-text-slogan').textContent = brandSlogan;
    document.getElementById('spec-text-caption').textContent =
      `Подпись и вспомогательный текст на поверхности карточки (${palette.contrastSummary}).`;
    document.getElementById('spec-text-codes').innerHTML =
      `<code>Текст: ${c.text}</code><code>Вторичный: ${c.textSecondary}</code>`;

    specPrimaryBtn.textContent = `Отправить открытку «${brandName}»`;
    document.getElementById('spec-btn-codes').innerHTML =
      `<code>Кнопка: ${c.accent}</code><code>Текст кнопки: ${c.onAccent}</code>`;
  }

  renderUpdates(getState());
  subscribe(renderUpdates);
}
