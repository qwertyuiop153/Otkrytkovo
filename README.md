# Открытково — Интерактивный брендбук

Учебный командный проект: интерактивный брендбук для сервиса обмена бумажными открытками **«Открытково»** (HTML, CSS и ванильный JavaScript с ES-модулями).

## Локальный запуск

Поскольку проект использует ES-модули (`type="module"`), открывайте его через локальный HTTP-сервер (например, Live Server в VS Code или `npx live-server`):

```bash
npx live-server --port=5500
```

## Участники, зоны ответственности и ветки

| Участник | Зона ответственности | Основные файлы | Ветка |
| :--- | :--- | :--- | :--- |
| Участник 1 (Лид) | Каркас (`state.js`, `storage.js`, общие стили, скролл-навигация), **Бриф и первый экран**, **Цвет** | `js/state.js`, `js/storage.js`, `js/sections/brief.js`, `js/sections/color.js`, `css/sections/brief.css`, `css/sections/color.css` | `feat/brief-and-color` |
| Участник 2 | **Типографика**, **Применение и итог** (постер, карточка соцсетей, композиция, итоговый брендбук, печать PDF) | `js/sections/typography.js`, `js/sections/summary.js`, `css/sections/typography.css`, `css/sections/summary.css` | `feat/typography-and-summary` |

## Общий контракт данных (`js/state.js` и `localStorage`)

- Ключ хранения в `localStorage`: `brandbook-draft`
- Структура объекта состояния:

```json
{
  "name": "Открытково",
  "slogan": "Тёплое общение через настоящие бумажные открытки",
  "audience": "...",
  "goal": "...",
  "character": ["Тёплый", "Искренний", "Творческий"],
  "paletteId": "morning-postcard",
  "fontId": "inter",
  "fontSize": 20,
  "fontWeight": 400,
  "layoutId": "classic",
  "previewText": "Бумажные открытки от реальных людей со всего мира прямо в ваш почтовый ящик."
}
```

## Ограничения

- Данные сохраняются только локально в текущем браузере (`localStorage`); сайт не отправляет данные на сервер, а ссылка не переносит правки другому человеку.
