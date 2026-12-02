import { LAYOUTS } from '../data.js';
import { getActiveFont, getActivePalette, getState, subscribe } from '../state.js';

/**
 * Заглушка модуля участника 2: «Применение и итог» (постер, карточка соцсетей, печать PDF).
 * Читает общий state.js и обновляется при изменениях в брифе и цвете.
 */
export function initSummarySection() {
  const root = document.getElementById('summary-root');
  if (!root) return;

  function render(state) {
    const palette = getActivePalette(state);
    const font = getActiveFont(state);
    const layout = LAYOUTS.find((l) => l.id === state.layoutId) || LAYOUTS[0];

    root.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'section-header-row';

    const titleWrap = document.createElement('div');
    const title = document.createElement('h2');
    title.id = 'summary-heading';
    title.className = 'section-heading-upper';
    title.textContent = 'ПРИМЕНЕНИЕ, ИТОГ И ПЕЧАТЬ';

    const desc = document.createElement('p');
    desc.className = 'summary-slot__notice';
    desc.textContent =
      'Зона второго участника команды: постер и карточка соцсетей, переключатель композиций (layoutId), сводный брендбук и кнопка «Печать / PDF».';

    titleWrap.append(title, desc);

    const kicker = document.createElement('span');
    kicker.className = 'section-kicker';
    kicker.textContent = 'Участник 2 · Заглушка';

    header.append(titleWrap, kicker);

    const meta = document.createElement('dl');
    meta.className = 'stub-card__meta';

    const items = [
      ['Название и слоган', `${state.name || '—'} · ${state.slogan || '—'}`],
      ['Выбранная палитра', `${palette.name} (${palette.id})`],
      ['Шрифт и композиция', `${font.name} · ${layout.name}`]
    ];

    for (const [label, value] of items) {
      const box = document.createElement('div');
      box.className = 'stub-card__item';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      box.append(dt, dd);
      meta.append(box);
    }

    const footer = document.createElement('div');
    footer.className = 'stub-card__footer';
    footer.innerHTML = `
      <span>Файл для реализации: <code>js/sections/summary.js</code></span>
      <a href="#color" class="btn btn--secondary btn--sm">Настроить цвет</a>
    `;

    root.append(header, meta, footer);
  }

  render(getState());
  subscribe(render);
}
