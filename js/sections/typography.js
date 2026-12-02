import { getActiveFont, getState, subscribe } from '../state.js';

/**
 * Заглушка модуля участника 2: «Типографика».
 * Читает общий state.js и демонстрирует подключение в #typography-root.
 */
export function initTypographySection() {
  const root = document.getElementById('typography-root');
  if (!root) return;

  function render(state) {
    const activeFont = getActiveFont(state);

    root.innerHTML = '';

    const kicker = document.createElement('span');
    kicker.className = 'section-kicker';
    kicker.textContent = 'Раздел участника 2 · Заглушка';

    const title = document.createElement('h2');
    title.id = 'typography-heading';
    title.textContent = 'Типографика и проба шрифта';

    const desc = document.createElement('p');
    desc.className = 'section-lead';
    desc.textContent =
      'Этот блок подключён к общему состоянию state.js и зарезервирован для второго участника команды (выбор из двух кириллических шрифтов, размер или насыщенность и живая проба текста).';

    const meta = document.createElement('dl');
    meta.className = 'stub-card__meta';

    const items = [
      ['fontId (активный шрифт)', `${activeFont.name} (${activeFont.id})`],
      ['fontSize / fontWeight', `${state.fontSize}px / ${state.fontWeight}`],
      ['previewText из state.js', state.previewText]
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

    const preview = document.createElement('div');
    preview.className = 'typography-slot__preview';
    preview.textContent = `${state.name || 'Открытково'} — ${state.previewText}`;

    const footer = document.createElement('div');
    footer.className = 'stub-card__footer';
    footer.innerHTML = `
      <span>Файл для реализации: <code>js/sections/typography.js</code></span>
      <a href="#brief" class="btn btn--secondary btn--sm">Вернуться к брифу</a>
    `;

    root.append(kicker, title, desc, meta, preview, footer);
  }

  render(getState());
  subscribe(render);
}
