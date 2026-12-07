import { DEMO_STATE, FONTS } from '../data.js';
import { getActiveFont, getState, subscribe, updateState } from '../state.js';

/** Границы размера шрифта образца, px. */
export const FONT_SIZE_MIN = 16;
export const FONT_SIZE_MAX = 32;

/** Доступные степени насыщенности: есть у всех трёх шрифтов. */
export const FONT_WEIGHTS = Object.freeze([
  { value: 400, name: 'Обычный' },
  { value: 500, name: 'Средний' },
  { value: 600, name: 'Полужирный' },
  { value: 700, name: 'Жирный' }
]);

const GLYPH_SAMPLE = 'АБВГДЕЁЖЗИЙ абвгдеёжзий 0123456789 «№ ! ? — ₽»';

/**
 * Приводит настройки типографики из state к допустимым значениям.
 * Нужен и разделу «Типографика», и макетам: в черновике может лежать любое число.
 */
export function getTypeSettings(state) {
  const font = getActiveFont(state);

  const rawSize = Number(state.fontSize);
  const size = Number.isFinite(rawSize)
    ? Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, Math.round(rawSize)))
    : DEMO_STATE.fontSize;

  const rawWeight = Number(state.fontWeight);
  const weightItem = FONT_WEIGHTS.reduce((best, item) =>
    Math.abs(item.value - rawWeight) < Math.abs(best.value - rawWeight) ? item : best
  );

  return {
    font,
    size,
    weight: weightItem.value,
    weightName: weightItem.name,
    // Заголовки на два шага плотнее основного текста, но не жирнее 800
    titleWeight: Math.min(800, weightItem.value + 200)
  };
}

/**
 * Раздел «Типографика» (#typography-root):
 * выбор шрифта, свой текст пробы, размер и насыщенность + живой образец.
 * Разметка создаётся один раз, дальше обновляются только значения —
 * поэтому фокус в полях не теряется во время ввода.
 */
export function initTypographySection() {
  const root = document.getElementById('typography-root');
  if (!root) return;

  root.innerHTML = `
    <div class="section-header-row">
      <div>
        <span class="section-kicker">Часть 3 · Типографика</span>
        <h2 id="typography-heading" class="section-heading-upper">ШРИФТ И ПРОБА ТЕКСТА</h2>
        <p class="section-subcopy">
          Выберите шрифт, размер и насыщенность и впишите свою фразу. Образец меняется сразу,
          а те же настройки переходят в постер и карточку для соцсетей.
        </p>
      </div>
      <span class="section-kicker" data-type="status" aria-live="polite"></span>
    </div>

    <div class="type-layout">
      <form class="type-controls" novalidate>
        <fieldset class="type-fieldset">
          <legend class="type-legend">Шрифт</legend>
          <div class="type-font-list">
            ${FONTS.map(
              (font) => `
              <div class="type-font" data-font-card="${font.id}">
                <input
                  type="radio"
                  class="type-radio"
                  name="brandFont"
                  id="font-radio-${font.id}"
                  value="${font.id}"
                >
                <label class="type-font__label" for="font-radio-${font.id}">
                  <span class="type-font__sample" style="font-family: ${font.stack}" aria-hidden="true">Аа</span>
                  <span class="type-font__text">
                    <span class="type-font__name" style="font-family: ${font.stack}">${font.name}</span>
                    <span class="type-font__note">${font.note}</span>
                  </span>
                  <span class="type-font__pill" data-font-pill="${font.id}">Выбрать</span>
                </label>
              </div>
            `
            ).join('')}
          </div>
        </fieldset>

        <div class="type-field">
          <label class="type-legend" for="type-preview-text">Текст пробы</label>
          <textarea
            id="type-preview-text"
            class="type-textarea"
            rows="3"
            maxlength="200"
            placeholder="Впишите свою фразу для пробы шрифта"
            aria-describedby="type-preview-hint"
          ></textarea>
          <p id="type-preview-hint" class="type-hint" data-type="text-hint"></p>
        </div>

        <div class="type-field">
          <div class="type-field__row">
            <label class="type-legend" for="type-size-range">Размер текста</label>
            <output class="type-output" for="type-size-range" data-type="size-output"></output>
          </div>
          <input
            type="range"
            id="type-size-range"
            class="type-range"
            min="${FONT_SIZE_MIN}"
            max="${FONT_SIZE_MAX}"
            step="1"
          >
          <div class="type-range__scale" aria-hidden="true">
            <span>${FONT_SIZE_MIN} px</span>
            <span>${FONT_SIZE_MAX} px</span>
          </div>
        </div>

        <fieldset class="type-fieldset">
          <legend class="type-legend">Насыщенность</legend>
          <div class="type-weights">
            ${FONT_WEIGHTS.map(
              (item) => `
              <div class="type-weight">
                <input
                  type="radio"
                  class="type-radio"
                  name="brandWeight"
                  id="weight-radio-${item.value}"
                  value="${item.value}"
                >
                <label class="type-weight__label" for="weight-radio-${item.value}">
                  <span class="type-weight__name" style="font-weight: ${item.value}">${item.name}</span>
                  <span class="type-weight__value">${item.value}</span>
                </label>
              </div>
            `
            ).join('')}
          </div>
        </fieldset>
      </form>

      <div class="type-stage" aria-live="polite" aria-label="Живой образец типографики">
        <div class="type-stage__head">
          <span class="type-stage__label">Живой образец</span>
          <span class="type-stage__badge" data-type="meta"></span>
        </div>
        <p class="type-stage__name" data-type="name"></p>
        <p class="type-stage__slogan" data-type="slogan"></p>
        <p class="type-stage__text" data-type="text"></p>
        <p class="type-stage__glyphs" aria-hidden="true">${GLYPH_SAMPLE}</p>
      </div>
    </div>
  `;

  const textInput = root.querySelector('#type-preview-text');
  const sizeInput = root.querySelector('#type-size-range');
  const stage = root.querySelector('.type-stage');
  const pick = (key) => root.querySelector(`[data-type="${key}"]`);

  function render(state, status) {
    const type = getTypeSettings(state);

    // Шрифт бренда применяется ко всему брендбуку, как и палитра
    document.documentElement.style.setProperty('--font-brand', type.font.stack);

    stage.style.setProperty('--type-size', `${type.size}px`);
    stage.style.setProperty('--type-weight', String(type.weight));
    stage.style.setProperty('--type-title-weight', String(type.titleWeight));

    FONTS.forEach((font) => {
      const selected = font.id === type.font.id;
      root.querySelector(`[data-font-card="${font.id}"]`).classList.toggle('is-selected', selected);
      root.querySelector(`#font-radio-${font.id}`).checked = selected;
      root.querySelector(`[data-font-pill="${font.id}"]`).textContent = selected ? 'Выбран ✓' : 'Выбрать';
    });

    FONT_WEIGHTS.forEach((item) => {
      root.querySelector(`#weight-radio-${item.value}`).checked = item.value === type.weight;
    });

    // Поля не перезаписываем, пока в них печатают; после сброса — всегда
    const isReset = status?.status === 'reset';
    if (isReset || document.activeElement !== textInput) {
      textInput.value = state.previewText;
    }
    if (isReset || document.activeElement !== sizeInput) {
      sizeInput.value = String(type.size);
    }
    sizeInput.setAttribute('aria-valuetext', `${type.size} пикселей`);

    const customText = state.previewText.trim();
    pick('size-output').textContent = `${type.size} px`;
    pick('status').textContent = `Выбран: ${type.font.name}`;
    pick('meta').textContent = `${type.font.name} · ${type.size} px · ${type.weightName} ${type.weight}`;
    pick('name').textContent = state.name.trim() || 'Открытково';
    pick('slogan').textContent = state.slogan.trim() || 'Укажите слоган в брифе для просмотра';
    pick('text').textContent = customText || DEMO_STATE.previewText;
    pick('text-hint').textContent = customText
      ? `Свой текст в образце · ${state.previewText.length} из 200 знаков`
      : 'Поле пустое — в образце показан демонстрационный текст.';
  }

  root.querySelectorAll('input[name="brandFont"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) updateState({ fontId: radio.value });
    });
  });

  root.querySelectorAll('input[name="brandWeight"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) updateState({ fontWeight: Number(radio.value) });
    });
  });

  textInput.addEventListener('input', () => updateState({ previewText: textInput.value }));
  sizeInput.addEventListener('input', () => updateState({ fontSize: Number(sizeInput.value) }));

  root.querySelector('.type-controls').addEventListener('submit', (event) => event.preventDefault());

  render(getState());
  subscribe(render);
}
