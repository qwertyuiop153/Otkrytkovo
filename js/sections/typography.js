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

    const header = document.createElement('div');
    header.className = 'section-header-row';

    const titleWrap = document.createElement('div');
    const title = document.createElement('h2');
    title.id = 'typography-heading';
    title.className = 'section-heading-upper';
    title.textContent = 'ТИПОГРАФИКА И ПРОБА ШРИФТА';

    const desc = document.createElement('p');
    desc.className = 'section-subcopy';
    desc.textContent =
      'Зона второго участника команды: подключение к state.js (выбор 2-го кириллического шрифта, размера/насыщенности и живая проба текста).';

    titleWrap.append(title, desc);

    const kicker = document.createElement('span');
    kicker.className = 'section-kicker';
    kicker.textContent = 'Участник 2 · Заглушка';

    header.append(titleWrap, kicker);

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
    preview.style.fontSize = `${state.fontSize}px`;
    preview.style.fontWeight = String(state.fontWeight);
    preview.textContent = `${state.name || 'Открытково'} — ${state.previewText}`;

    const footer = document.createElement('div');
    footer.className = 'stub-card__footer';
    footer.innerHTML = `
      <span>Файл для реализации: <code>js/sections/typography.js</code></span>
      <a href="#hero" class="btn btn--secondary btn--sm">Вернуться к первому экрану</a>
    `;

    root.append(header, meta, preview, footer);
  }

  render(getState());
  subscribe(render);
}
