import { DEMO_STATE, FONTS, LAYOUTS, PALETTES } from '../data.js';
import { getActivePalette, getState, getStorageStatus, subscribe, updateState } from '../state.js';
import { getTypeSettings } from './typography.js';

/**
 * Кегль названия в каждом макете и композиции: base — размер в долях ширины макета (cqw),
 * avail — ширина строки, доступная названию, в тех же долях.
 */
const NAME_BOX = {
  poster: { classic: { base: 11, avail: 74 }, editorial: { base: 13, avail: 84 } },
  social: { classic: { base: 8.6, avail: 73 }, editorial: { base: 10, avail: 50 } }
};

const measureContext = document.createElement('canvas').getContext('2d');

/** Ширина самого длинного слова в em: по ней кегль подбирается так, чтобы слово не рвалось. */
function getLongestWordEm(text, fontStack, weight) {
  if (!measureContext) return text.length * 0.62;
  measureContext.font = `${weight} 100px ${fontStack}`;
  const widths = text.split(/\s+/).map((word) => measureContext.measureText(word).width);
  return Math.max(...widths) / 100;
}

/** Длинное название из нескольких слов дополнительно уменьшает кегль, чтобы строк было меньше. */
function getNameFit(length) {
  if (length <= 10) return 1;
  if (length <= 16) return 0.85;
  if (length <= 24) return 0.72;
  if (length <= 32) return 0.62;
  return 0.54;
}

function getSloganFit(length) {
  if (length <= 50) return 1;
  if (length <= 75) return 0.9;
  return 0.8;
}

/** Общая разметка макета: композицию меняет только CSS по атрибуту data-layout. */
function mockupMarkup({ kind, kicker, image, cta }) {
  return `
    <div class="mock mock--${kind}">
      <div class="mock__frame">
        <div class="mock__top">
          <span class="mock__kicker">${kicker}</span>
          <span class="mock__stamp" aria-hidden="true">♥</span>
        </div>
        <div class="mock__art">
          <span class="mock__art-tile"><img src="${image}" alt="" loading="lazy"></span>
        </div>
        <p class="mock__name" data-mock="name"></p>
        <p class="mock__slogan" data-mock="slogan"></p>
        <div class="mock__bottom">
          <span class="mock__cta">${cta}</span>
          <span class="mock__traits" data-mock="traits"></span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Раздел «Применение и итог» (#summary-root):
 * постер и карточка для соцсетей, выбор композиции (layoutId),
 * итоговый брендбук и кнопка «Печать / PDF».
 * Разметка создаётся один раз; при изменении state обновляются только значения.
 */
export function initSummarySection() {
  const root = document.getElementById('summary-root');
  if (!root) return;

  root.innerHTML = `
    <div class="section-header-row bb-screen-only">
      <div>
        <span class="section-kicker">Часть 4 · Применение и итог</span>
        <h2 id="summary-heading" class="section-heading-upper">МАКЕТЫ И ИТОГОВЫЙ БРЕНДБУК</h2>
        <p class="section-subcopy">
          Название, слоган, палитра и шрифт из предыдущих разделов собраны на постере и карточке
          для соцсетей. Выберите композицию и сохраните брендбук в PDF.
        </p>
      </div>
      <button type="button" class="btn btn--primary" data-sum="print">Печать / PDF</button>
    </div>

    <div class="bb-doc">
      <header class="bb-print-head">
        <span class="bb-print-head__kicker">Брендбук</span>
        <p class="bb-print-head__name" data-sum="print-name"></p>
        <p class="bb-print-head__slogan" data-sum="print-slogan"></p>
      </header>

      <section class="bb-sheet" aria-labelledby="bb-sheet-title">
        <div class="bb-block-head">
          <h3 id="bb-sheet-title" class="bb-block-title">Итоговый брендбук</h3>
          <span class="section-kicker bb-screen-only" data-sum="storage"></span>
        </div>

        <div class="bb-brief">
          <div class="bb-brief__lead bb-screen-only">
            <p class="bb-brief__name" data-sum="name"></p>
            <p class="bb-brief__slogan" data-sum="slogan"></p>
          </div>
          <dl class="bb-brief__grid">
            <div class="bb-brief__item">
              <dt>Аудитория</dt>
              <dd data-sum="audience"></dd>
            </div>
            <div class="bb-brief__item">
              <dt>Цель</dt>
              <dd data-sum="goal"></dd>
            </div>
            <div class="bb-brief__item">
              <dt>Характер</dt>
              <dd data-sum="character"></dd>
            </div>
          </dl>
        </div>

        <div class="bb-params">
          <article class="bb-param bb-param--palette">
            <span class="bb-param__label">Палитра</span>
            <strong class="bb-param__value" data-sum="palette-name"></strong>
            <div class="bb-swatches" data-sum="swatches"></div>
          </article>

          <article class="bb-param">
            <span class="bb-param__label">Шрифт</span>
            <span class="bb-param__sample" data-sum="font-sample" aria-hidden="true">Аа Бб Вв</span>
            <strong class="bb-param__value" data-sum="font-name"></strong>
            <span class="bb-param__note" data-sum="font-meta"></span>
          </article>

          <article class="bb-param">
            <span class="bb-param__label">Композиция</span>
            <strong class="bb-param__value" data-sum="layout-name"></strong>
            <span class="bb-param__note" data-sum="layout-note"></span>
          </article>
        </div>
      </section>

      <section class="bb-apply" aria-labelledby="bb-apply-title">
        <div class="bb-block-head">
          <h3 id="bb-apply-title" class="bb-block-title">Применение: постер и карточка</h3>
          <span class="section-kicker bb-screen-only" data-sum="layout-status" aria-live="polite"></span>
        </div>

        <fieldset class="bb-layouts bb-screen-only">
          <legend class="bb-layouts__legend">Композиция макетов</legend>
          <div class="bb-layouts__grid">
            ${LAYOUTS.map(
              (layout) => `
              <div class="bb-layout" data-layout-card="${layout.id}">
                <input
                  type="radio"
                  class="bb-layout__radio"
                  name="brandLayout"
                  id="layout-radio-${layout.id}"
                  value="${layout.id}"
                >
                <label class="bb-layout__label" for="layout-radio-${layout.id}">
                  <span class="bb-layout__thumb bb-layout__thumb--${layout.id}" aria-hidden="true">
                    <i></i><i></i><i></i>
                  </span>
                  <span class="bb-layout__text">
                    <span class="bb-layout__name">${layout.name}</span>
                    <span class="bb-layout__note">${layout.note}</span>
                  </span>
                  <span class="bb-layout__pill" data-layout-pill="${layout.id}">Выбрать</span>
                </label>
              </div>
            `
            ).join('')}
          </div>
        </fieldset>

        <div class="bb-quick bb-screen-only">
          <fieldset class="bb-quick__group">
            <legend class="bb-layouts__legend">Палитра макетов</legend>
            <div class="bb-chips">
              ${PALETTES.map(
                (palette) => `
                <div class="bb-chip">
                  <input
                    type="radio"
                    class="bb-chip__radio"
                    name="summaryPalette"
                    id="summary-palette-${palette.id}"
                    value="${palette.id}"
                  >
                  <label class="bb-chip__label" for="summary-palette-${palette.id}">
                    <span class="bb-chip__dots" aria-hidden="true">
                      <i style="background: ${palette.colors.bgEnd}"></i>
                      <i style="background: ${palette.colors.accent}"></i>
                      <i style="background: ${palette.colors.text}"></i>
                    </span>
                    <span>${palette.name}</span>
                  </label>
                </div>
              `
              ).join('')}
            </div>
          </fieldset>

          <fieldset class="bb-quick__group">
            <legend class="bb-layouts__legend">Шрифт макетов</legend>
            <div class="bb-chips">
              ${FONTS.map(
                (font) => `
                <div class="bb-chip">
                  <input
                    type="radio"
                    class="bb-chip__radio"
                    name="summaryFont"
                    id="summary-font-${font.id}"
                    value="${font.id}"
                  >
                  <label class="bb-chip__label" for="summary-font-${font.id}">
                    <span class="bb-chip__aa" style="font-family: ${font.stack}" aria-hidden="true">Аа</span>
                    <span style="font-family: ${font.stack}">${font.name}</span>
                  </label>
                </div>
              `
              ).join('')}
            </div>
          </fieldset>
        </div>

        <div class="bb-mockups" data-sum="mockups">
          <figure class="bb-figure bb-figure--poster">
            ${mockupMarkup({
              kind: 'poster',
              kicker: 'Почта для своих',
              image: './assets/brand/postcards/stack.png',
              cta: 'Напишите первую открытку'
            })}
            <figcaption>Постер · вертикальный, 3 : 4</figcaption>
          </figure>

          <figure class="bb-figure bb-figure--social">
            ${mockupMarkup({
              kind: 'social',
              kicker: 'Новая открытка',
              image: './assets/brand/stickers/chick-1.png',
              cta: 'Найти друга по переписке'
            })}
            <figcaption>Карточка для соцсетей · квадрат, 1 : 1</figcaption>
          </figure>
        </div>
      </section>
    </div>

    <div class="bb-footer bb-screen-only">
      <p class="bb-footer__note">
        Черновик хранится только в этом браузере: сайт ничего не отправляет на сервер, а ссылка не
        переносит ваши настройки другому человеку. Чтобы получить файл, нажмите «Печать / PDF»
        и выберите в диалоге печати «Сохранить как PDF».
      </p>
      <button type="button" class="btn btn--primary" data-sum="print">Печать / PDF</button>
    </div>
  `;

  const mockups = root.querySelector('[data-sum="mockups"]');
  const swatchBox = root.querySelector('[data-sum="swatches"]');
  const setText = (selector, value) => {
    root.querySelectorAll(selector).forEach((node) => {
      node.textContent = value;
    });
  };

  let renderedPaletteId = '';

  function renderSwatches(palette) {
    if (renderedPaletteId === palette.id) return;
    renderedPaletteId = palette.id;
    swatchBox.innerHTML = '';

    for (const swatch of palette.swatches) {
      const item = document.createElement('div');
      item.className = 'bb-swatch';

      const chip = document.createElement('span');
      chip.className = 'bb-swatch__chip';
      chip.style.backgroundColor = swatch.hex;

      const hex = document.createElement('span');
      hex.className = 'bb-swatch__hex';
      hex.textContent = swatch.hex;

      const label = document.createElement('span');
      label.className = 'bb-swatch__name';
      label.textContent = swatch.label;

      item.append(chip, hex, label);
      swatchBox.append(item);
    }
  }

  function render(state, status = getStorageStatus()) {
    const palette = getActivePalette(state);
    const type = getTypeSettings(state);
    const layout = LAYOUTS.find((item) => item.id === state.layoutId) || LAYOUTS[0];

    const name = state.name.trim() || 'Открытково';
    const slogan = state.slogan.trim() || 'Укажите слоган в брифе для просмотра';
    const traits = Array.isArray(state.character) && state.character.length ? state.character : DEMO_STATE.character;

    // Макеты: цвета палитры, шрифт и композиция передаются через CSS-переменные
    const { colors } = palette;
    const vars = {
      '--m-bg-start': colors.bgStart,
      '--m-bg-end': colors.bgEnd,
      '--m-surface': colors.surface,
      '--m-soft': colors.surfaceSoft,
      '--m-text': colors.text,
      '--m-muted': colors.textSecondary,
      '--m-accent': colors.accent,
      '--m-accent-2': colors.accentSecondary,
      '--m-on-accent': colors.onAccent,
      '--m-border': colors.border,
      '--m-font': type.font.stack,
      '--m-weight': String(type.weight),
      '--m-title-weight': String(type.titleWeight),
      // Размер из типографики меняет кегль макета мягко, чтобы текст не выпадал из формата
      '--m-scale': Math.pow(type.size / DEMO_STATE.fontSize, 0.6).toFixed(3),
      '--m-slogan-fit': String(getSloganFit(slogan.length))
    };
    for (const [key, value] of Object.entries(vars)) {
      mockups.style.setProperty(key, value);
    }
    mockups.dataset.layout = layout.id;

    // Кегль названия: базовый размер × настройка типографики, но не шире строки макета
    const titleScale = Math.pow(type.size / DEMO_STATE.fontSize, 0.3);
    const wordEm = getLongestWordEm(name, type.font.stack, type.titleWeight);
    mockups.querySelectorAll('.mock').forEach((mock) => {
      const kind = mock.classList.contains('mock--poster') ? 'poster' : 'social';
      const box = NAME_BOX[kind][layout.id] || NAME_BOX[kind].classic;
      const wanted = box.base * titleScale * getNameFit(name.length);
      const size = Math.min(wanted, box.avail / wordEm);
      mock.style.setProperty('--m-name-size', size.toFixed(2));
    });

    setText('[data-mock="name"]', name);
    setText('[data-mock="slogan"]', slogan);
    setText('[data-mock="traits"]', traits.join(' · '));

    // Выбор композиции
    LAYOUTS.forEach((item) => {
      const selected = item.id === layout.id;
      root.querySelector(`[data-layout-card="${item.id}"]`).classList.toggle('is-selected', selected);
      root.querySelector(`#layout-radio-${item.id}`).checked = selected;
      root.querySelector(`[data-layout-pill="${item.id}"]`).textContent = selected ? 'Выбрана ✓' : 'Выбрать';
    });
    PALETTES.forEach((item) => {
      root.querySelector(`#summary-palette-${item.id}`).checked = item.id === palette.id;
    });
    FONTS.forEach((item) => {
      root.querySelector(`#summary-font-${item.id}`).checked = item.id === type.font.id;
    });
    setText('[data-sum="layout-status"]', `Композиция: ${layout.name}`);

    // Итоговый брендбук
    setText('[data-sum="name"], [data-sum="print-name"]', name);
    setText('[data-sum="slogan"], [data-sum="print-slogan"]', slogan);
    setText('[data-sum="audience"]', state.audience || DEMO_STATE.audience);
    setText('[data-sum="goal"]', state.goal || DEMO_STATE.goal);
    setText('[data-sum="character"]', traits.join(' · '));
    setText('[data-sum="palette-name"]', palette.name);
    setText('[data-sum="font-name"]', type.font.name);
    setText('[data-sum="font-meta"]', `${type.size} px · ${type.weightName.toLowerCase()}, ${type.weight}`);
    setText('[data-sum="layout-name"]', layout.name);
    setText('[data-sum="layout-note"]', layout.note);
    setText('[data-sum="storage"]', status?.ok ? 'Черновик сохранён в этом браузере' : 'Режим без сохранения');

    const fontSample = root.querySelector('[data-sum="font-sample"]');
    fontSample.style.fontFamily = type.font.stack;
    fontSample.style.fontWeight = String(type.weight);

    renderSwatches(palette);
  }

  root.querySelectorAll('input[name="brandLayout"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) updateState({ layoutId: radio.value });
    });
  });

  root.querySelectorAll('input[name="summaryPalette"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) updateState({ paletteId: radio.value });
    });
  });

  root.querySelectorAll('input[name="summaryFont"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) updateState({ fontId: radio.value });
    });
  });

  root.querySelectorAll('[data-sum="print"]').forEach((button) => {
    button.addEventListener('click', () => window.print());
  });

  render(getState());
  subscribe(render);

  // Ширина слов измеряется по загруженному шрифту — после загрузки пересчитываем кегль
  const rerender = () => render(getState());
  document.fonts?.ready?.then(rerender);
  document.fonts?.addEventListener?.('loadingdone', rerender);
}
