/**
 * Общие справочники и демонстрационные данные бренда «Открытково».
 * Контракт согласован для обеих частей команды.
 */

export const STORAGE_KEY = 'brandbook-draft';

export const DEMO_STATE = Object.freeze({
  name: 'Открытково',
  slogan: 'Тёплое общение через настоящие бумажные открытки',
  audience:
    'Ядро: творческие пользователи 18–25 лет (студенты и молодые специалисты, ценят живую эстетику и языковой обмен). Вторичная аудитория: 30–40 лет, увлечённые скрапбукингом и коллекционированием.',
  goal:
    'Вернуть культуру осмысленной переписки: помогать находить единомышленников по интересам и типу личности (MBTI) и безопасно обмениваться бумажными открытками по всему миру.',
  character: ['Тёплый', 'Искренний', 'Творческий'],
  paletteId: 'morning-postcard',
  fontId: 'inter',
  fontSize: 20,
  fontWeight: 400,
  layoutId: 'classic',
  previewText: 'Бумажные открытки от реальных людей со всего мира прямо в ваш почтовый ящик.'
});

export const PALETTES = Object.freeze([
  {
    id: 'morning-postcard',
    name: 'Утренняя открытка',
    badge: 'Светлая · UI Kit',
    description:
      'Фирменная светлая палитра из макетов «Открытково»: тёплый рассветный градиент, белые карточки и коралловый акцент.',
    contrastSummary: 'Текст 21:1 · Кнопка 10.1:1 (WCAG AAA)',
    colors: {
      bgStart: '#FFFEE9',
      bgEnd: '#FFE0F0',
      surface: '#FFFFFF',
      surfaceSoft: '#FFEAF2',
      text: '#000000',
      textSecondary: '#484852',
      accent: '#FEA7A7',
      accentSecondary: '#FECBA7',
      onAccent: '#121214',
      border: '#E57F85'
    },
    swatches: [
      { label: 'Фон 1', hex: '#FFFEE9' },
      { label: 'Фон 2', hex: '#FFE0F0' },
      { label: 'Карта', hex: '#FFFFFF' },
      { label: 'Текст', hex: '#000000' },
      { label: 'Акцент', hex: '#FEA7A7' }
    ]
  },
  {
    id: 'evening-lamp',
    name: 'Вечерняя лампа',
    badge: 'Тёмная · UI Kit',
    description:
      'Спокойный вечерний режим из 05 UI Kit для долгого чтения и переписки в чате: графитовые поверхности и мягкий коралл.',
    contrastSummary: 'Текст 13.0:1 · Кнопка 8.9:1 (WCAG AAA)',
    colors: {
      bgStart: '#121214',
      bgEnd: '#1A1A1E',
      surface: '#1A1A1E',
      surfaceSoft: '#35353A',
      text: '#DFDFDF',
      textSecondary: '#C4C4C4',
      accent: '#EE9D9D',
      accentSecondary: '#FEE9EE',
      onAccent: '#121214',
      border: '#EE9D9D'
    },
    swatches: [
      { label: 'Фон', hex: '#121214' },
      { label: 'Блок', hex: '#1A1A1E' },
      { label: 'Плашка', hex: '#35353A' },
      { label: 'Текст', hex: '#DFDFDF' },
      { label: 'Акцент', hex: '#EE9D9D' }
    ]
  },
  {
    id: 'postal-peach',
    name: 'Почтовый персик',
    badge: 'Тёплая · Акцент',
    description:
      'Выразительная вариация на основе второго акцента UI Kit (#FECBA7): оттенок тёплой крафт-бумаги и персиковых марок.',
    contrastSummary: 'Текст 18.7:1 · Кнопка 12.8:1 (WCAG AAA)',
    colors: {
      bgStart: '#FFF7EE',
      bgEnd: '#FFE4CE',
      surface: '#FFFFFF',
      surfaceSoft: '#FFEAD8',
      text: '#121214',
      textSecondary: '#524239',
      accent: '#FECBA7',
      accentSecondary: '#FEA7A7',
      onAccent: '#121214',
      border: '#D88A5E'
    },
    swatches: [
      { label: 'Фон 1', hex: '#FFF7EE' },
      { label: 'Фон 2', hex: '#FFE4CE' },
      { label: 'Карта', hex: '#FFFFFF' },
      { label: 'Текст', hex: '#121214' },
      { label: 'Акцент', hex: '#FECBA7' }
    ]
  }
]);

export const FONTS = Object.freeze([
  {
    id: 'inter',
    name: 'Inter',
    stack: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    note: 'Основной шрифт проекта из 05 UI Kit (полная поддержка кириллицы)',
    isPlaceholder: false
  },
  {
    id: 'literata',
    name: 'Literata',
    stack: "'Literata', Georgia, 'Times New Roman', serif",
    note: 'Книжная антиква: звучит как письмо от руки, подходит для слоганов и длинных текстов',
    isPlaceholder: false
  },
  {
    id: 'nunito',
    name: 'Nunito',
    stack: "'Nunito', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
    note: 'Округлый гротеск: мягкий и дружелюбный, в тон стикерам-цыплятам',
    isPlaceholder: false
  }
]);

export const LAYOUTS = Object.freeze([
  {
    id: 'classic',
    name: 'Классическая открытка',
    note: 'Иллюстрация сверху, текст по центру в почтовой рамке'
  },
  {
    id: 'editorial',
    name: 'Акцентный постер',
    note: 'Крупный заголовок слева на цветной плашке'
  }
]);
