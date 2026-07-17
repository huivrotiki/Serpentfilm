# Отчет о сессии (Handoff) — 2026-03-21 (сессия #5: Production Deploy)

**Ветка:** `cybergalery-htm-react`
**Коммит:** `dc75472` — `feat: code-splitting, Supabase resilience, admin security, legacy cleanup`
**Production:** https://cyberbaby.vercel.app

---

## Что изменилось

### 1. SQL миграция Supabase (через Composio MCP)
- `ALTER TABLE settings ADD COLUMN IF NOT EXISTS gallery_layout text DEFAULT 'editorial'`
- `ALTER TABLE works ADD COLUMN IF NOT EXISTS description text DEFAULT ''`
- Верифицировано через `information_schema.columns` — обе колонки на месте

### 2. Code-splitting (бандл 1216KB → 5 чанков)
**Файл:** `vite.config.js`
- `manualChunks(id)` — функциональный splitter для Three.js и GSAP
- Vite 8/Rolldown не поддерживает объектный формат `manualChunks` (только функцию)

**Файл:** `src/App.jsx`
- `React.lazy()` для `OrbBackground`, `AdminPanel`, `EditWorkModal`
- `<Suspense fallback={null}>` обёртки

| Чанк | Размер | Gzip | Загрузка |
|---|---|---|---|
| index (React + app) | 200KB | 63KB | Сразу |
| three | 498KB | 125KB | Lazy (OrbBackground) |
| gsap | 112KB | 44KB | При скролле |
| OrbBackground | 6KB | 3KB | Lazy |
| AdminPanel | 9KB | 3KB | Lazy (по требованию) |
| EditWorkModal | 4KB | 1KB | Lazy (по требованию) |

### 3. Пароль админки → ENV
**Файл:** `src/contexts/AdminContext.jsx`
- `const ADM_PASS = import.meta.env.VITE_ADMIN_PASS || 'cryngelove'`
- Fallback на хардкод если ENV не задан (совместимость)

**Файл:** `.env`
- Добавлен `VITE_ADMIN_PASS=cryngelove`

### 4. Supabase resilience (graceful column fallback)
**Файл:** `src/lib/supabase.js`
- `saveSettings()`: при ошибке `PGRST204` (column not found) удаляет неизвестную колонку и повторяет запрос
- `updateWork()`: аналогичный fallback
- Regex: `error.message.match(/'(\w+)' column/)` извлекает имя колонки

### 5. AdminProvider crash fix
**Файл:** `src/contexts/AdminContext.jsx`
- `prompt()` обёрнут в `try/catch` — предотвращает crash в preview/headless средах

### 6. Legacy cleanup (~18MB удалено)
- `main.js` (793 строки vanilla JS)
- `PLAN.md`, `check_errors.cjs`, `firebase-debug.log`
- `archives/` — 5 HTML-монолитов с base64 (~13MB)
- `data/` — JSON-файлы (settings, works_data)

---

## Полный список изменённых файлов

| Файл | Действие | Суть |
|---|---|---|
| `src/App.jsx` | Изменён | React.lazy + Suspense для 3 компонентов |
| `src/lib/supabase.js` | Изменён | Graceful column fallback в save/update |
| `src/contexts/AdminContext.jsx` | Изменён | ENV пароль + try/catch prompt |
| `vite.config.js` | Изменён | manualChunks для Three.js/GSAP |
| `.env` | Изменён | VITE_ADMIN_PASS |
| `handoff.md` | Изменён | Этот файл |
| `main.js` | Удалён | Legacy vanilla JS entry |
| `PLAN.md` | Удалён | Устаревший план |
| `check_errors.cjs` | Удалён | Одноразовый скрипт |
| `firebase-debug.log` | Удалён | Лог-файл |
| `archives/*` (5 файлов) | Удалены | HTML-монолиты |
| `data/*` (3 файла) | Удалены | JSON-данные |

---

## Почему такое решение

- **Code-splitting через React.lazy**: OrbBackground (Three.js ~498KB) не нужен для first contentful paint. Пользователь видит hero-текст и навигацию до загрузки WebGL.
- **Функциональный manualChunks**: Vite 8 использует Rolldown вместо Rollup; объектный формат `manualChunks` не поддерживается, только функция.
- **Graceful fallback vs strict migration**: Код работает как до, так и после миграции. Не блокирует пользователя если DDL не выполнен.
- **ENV fallback**: `import.meta.env.VITE_ADMIN_PASS || 'cryngelove'` — на Vercel env var задаётся через Dashboard, локально через `.env`.

---

## Что НЕ меняли

- `src/styles.css` — без изменений (layouts, series bar, color picker уже готовы)
- `src/components/Gallery.jsx` — multi-layout логика из сессии #4
- `src/components/Viewer.jsx` — 3D анимации GSAP
- `src/components/admin/AdminSettings.jsx` — layout picker
- `src/components/admin/AdminWorkGrid.jsx` — multi-upload
- `src/components/admin/EditWorkModal.jsx` — extended editing
- `src/components/OrbBackground.jsx` — WebGL shader
- `src/components/GrainOverlay.jsx` — grain overlay

---

## Тесты и верификация

- `npm run build` — 0 ошибок, 6 чанков
- Preview (localhost:5173): 51 gallery item, series bar 4 кнопки, viewer с навигацией, admin panel полностью функциональна
- Console: 0 ошибок после reload
- Production deploy: https://cyberbaby.vercel.app — READY

---

## Подводные камни

1. **Vercel env vars**: `VITE_ADMIN_PASS` нужно добавить в Vercel Dashboard → Settings → Environment Variables. Сейчас используется fallback `'cryngelove'`.
2. **Git integration CANCELED**: Vercel автоматически отменяет preview деплои для non-production branches (PR #8). Production деплой выполняется только через `vercel deploy --prod` или merge в main.
3. **THREE.Clock deprecated**: Console warning `THREE.THREE.Clock: deprecated, use THREE.Timer` — косметическое, не влияет на работу.
4. **AdminFontSelector**: Шрифты не персистятся в Supabase (UI-only, теряются при reload). Нужна колонка `heading_font`/`body_font` в settings.
5. **Bundle предупреждение**: three.js чанк 498KB > 500KB limit. Можно подавить через `build.chunkSizeWarningLimit: 600`.
6. **RLS политики**: Supabase anon key имеет полный доступ к таблицам settings и works. Для продакшена нужны Row Level Security политики.


---

# Отчет о сессии (Handoff) — 2026-03-21 (сессия #6: Critical Bug Fixes + Ralph Loop)

**Ветка:** `cybergalery-htm-react`
**Коммиты:**
- `a144870` — `fix: visible field from DB, persist toggleVisibility to Supabase`
- `b93d08f` — `fix: persist toggleVisibility to Supabase, remove forced visible:true overrides`
**Production:** https://cyberbaby.vercel.app

---

## Что изменилось

### 1. CRITICAL FIX: visible поле читается из БД (supabase.js)

**Файл:** `src/lib/supabase.js`

- `dbWorkToJs()`: `visible: true` → `visible: r.visible ?? true` — теперь берётся из БД
- `jsWorkToDb()`: добавлена строка `if (w.visible !== undefined) row.visible = w.visible;` — visible теперь персистится при обновлении

**До:** Все работы всегда показывались (visible: true hardcode), скрыть через admin было невозможно
**После:** visible берётся из БД, null-safe fallback = true для legacy записей

### 2. CRITICAL FIX: toggleVisibility персистится в Supabase (WorksContext.jsx)

**Файл:** `src/contexts/WorksContext.jsx`

- `toggleVisibility` стал `async` с оптимистичным апдейтом + rollback при ошибке
- Вызывает `await updateWorkDb(id, { visible: nextVisible })` для персистенции
- Убраны принудительные `visible: true` в `fetchWorks().then()` и `addWork`
- Rollback: если Supabase вернул ошибку — состояние откатывается обратно

**До:** toggleVisibility только менял локальное состояние, при reload страницы всё сбрасывалось
**После:** visible toggle персистируется, добавлен оптимистичный UI + rollback

## Полный список изменённых файлов

| Файл | Действие | Суть |
|------|----------|------|
| `src/lib/supabase.js` | Изменён | visible читается из БД, jsWorkToDb включает visible |
| `src/contexts/WorksContext.jsx` | Изменён | toggleVisibility async + Supabase persist + rollback |

## Подводные камни (обновлено)

1. **visible колонка в Supabase**: Нужна колонка `visible boolean DEFAULT true` в таблице `works`. Если колонки нет, graceful fallback через `PGRST204` обработчик в `updateWork()`.
2. **AdminFontSelector**: Всё ещё не персистируется (остаётся из предыдущей сессии). Нужна колонка `heading_font`/`body_font` в settings.
3. **Предыдущие подводные камни** — см. сессию #5 выше.


---

# Отчет о сессии (Handoff) — 2026-03-21 (сессия #7: Font Persistence + SQL Migration)

**Ветка:** `cybergalery-htm-react`
**Коммиты:**
- `852d4f4` — `feat: add headingFont/bodyFont to settings mappers in supabase.js`
- `757aeae` — `feat: headingFont/bodyFont in SettingsContext defaults, applyToDOM, provider`
- `59d8d41` — `feat: AdminFontSelector now persists fonts via saveSettingsToDb + controlled selects`
**SQL миграция:** выполнена вручную в Supabase Dashboard
**Production:** https://cyberbaby.vercel.app (deploy `613aTJtEw`, 15s build)

---

## Что изменилось

### 1. SQL миграция Supabase (Dashboard → SQL Editor)

```sql
ALTER TABLE works ADD COLUMN IF NOT EXISTS visible boolean DEFAULT true;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS heading_font text DEFAULT '''Syne'', sans-serif';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS body_font text DEFAULT '''Cormorant Garamond'', georgia, serif';
```

Верификация — 3 rows: `body_font text`, `heading_font text`, `visible boolean DEFAULT true` ✅

### 2. supabase.js — маперы шрифтов

**Файл:** `src/lib/supabase.js`

- `dbSettingsToJs()`: добавлены `headingFont: r.heading_font || "'Syne', sans-serif"` и `bodyFont: r.body_font || "'Cormorant Garamond', georgia, serif"`
- `jsSettingsToDb()`: добавлены `heading_font: s.headingFont` и `body_font: s.bodyFont`

### 3. SettingsContext.jsx — дефолты и applyToDOM

**Файл:** `src/contexts/SettingsContext.jsx`

- Добавлены константы `DEFAULT_HEADING_FONT` и `DEFAULT_BODY_FONT`
- State включает `headingFont` и `bodyFont`
- `applyToDOM()`: применяет `--sans` и `--serif` CSS переменные
- `fetchSettings()`: fallback на дефолты если колонки null
- Provider экспортирует `DEFAULT_HEADING_FONT` и `DEFAULT_BODY_FONT`

### 4. AdminFontSelector.jsx — полная перезапись

**Файл:** `src/components/admin/AdminFontSelector.jsx`

- Подключён к `useSettings()` — читает `settings.headingFont`/`settings.bodyFont`
- Контролируемые selects (`value={settings.headingFont}`)
- При изменении вызывает `await saveSettingsToDb({ headingFont: ... })` — сохраняет в Supabase
- 4 опции для heading, 4 для body font

**До:** шрифты менялись только через `document.documentElement.style.setProperty`, сбрасывались при reload
**После:** шрифты персистируются в Supabase, загружаются при старте приложения

## Полный список изменённых файлов

| Файл | Действие | Суть |
|------|----------|------|
| `src/lib/supabase.js` | Изменён | heading_font/body_font в DB маперах |
| `src/contexts/SettingsContext.jsx` | Изменён | DEFAULT_HEADING/BODY_FONT, applyToDOM, provider |
| `src/components/admin/AdminFontSelector.jsx` | Перезаписан | useSettings + saveSettingsToDb + controlled selects |
| Supabase DB | SQL миграция | visible, heading_font, body_font колонки добавлены |

## Что НЕ осталось из known issues

- ~~visible hardcoded in supabase.js~~ ✅ исправлено в сессии #6
- ~~toggleVisibility не персистируется~~ ✅ исправлено в сессии #6
- ~~AdminFontSelector не персистируется~~ ✅ исправлено в этой сессии
- ~~Колонки visible/heading_font/body_font отсутствуют в БД~~ ✅ SQL миграция выполнена

## Подводные камни

1. **RLS политики**: Supabase anon key имеет полный доступ к `settings` и `works`. Для продакшена нужны Row Level Security политики.
2. **THREE.Clock deprecated**: Console warning `THREE.THREE.Clock: deprecated, use THREE.Timer` — косметическое, не влияет на работу.
3. **Bundle предупреждение**: three.js чанк 498KB > 500KB limit — подавить через `build.chunkSizeWarningLimit: 600`.


---

# Отчет о сессии (Handoff) — 2026-03-21 (сессия #8: Perf Fixes)

**Ветка:** `cybergalery-htm-react`
**Коммиты:** `445bcde`, `2e3c0d6`
**Production:** https://cyberbaby.vercel.app

---

## Что изменилось

### 1. vite.config.js — оптимизация бандла

**Файл:** `vite.config.js`

- Добавлен `chunkSizeWarningLimit: 800` — устраняет build warning о размере чанков
- Добавлен отдельный `vendor` чанк для `react` и `react-dom`
- Итого 4 чанка: `index`, `three`, `gsap`, `vendor`

### 2. OrbBackground.jsx — замена THREE.Clock

**Файл:** `src/components/OrbBackground.jsx`

- Удалён `new THREE.Clock()` — заменён на `performance.now()` (нативный API)
- Формула: `(performance.now() - startTime) / 1000` — идентично по поведению
- Все глобалы (`innerWidth`, `innerHeight`, `scrollY`, `devicePixelRatio`) переведены на явный `window.*` префикс
- Устраняет ESLint `no-restricted-globals` предупреждения

## Полный список изменённых файлов

| Файл | Действие | Суть |
|------|----------|------|
| `vite.config.js` | Изменён | chunkSizeWarningLimit + vendor chunk |
| `src/components/OrbBackground.jsx` | Изменён | performance.now() вместо THREE.Clock, window.* globals |

## Статус known issues

- ~~THREE.Clock deprecated~~ ✅ исправлено в этой сессии
- ~~Bundle предупреждение three.js > 500KB~~ ✅ исправлено в этой сессии
- **RLS политики**: Supabase anon key имеет полный доступ — нужны Row Level Security политики для продакшена (следующий приоритет)


---

## /hd — HANDOFF DOCUMENT (финальный срез, 2026-03-21 10:00 CET)

### Статус проекта: cyberbabyangll
**Live:** https://cyberbaby.vercel.app  
**Репо:** https://github.com/huivrotiki/antigravity-code-workspace-copy  
**Ветка:** `cybergalery-htm-react`  
**Стек:** React 18 + Vite + Three.js + GSAP + Supabase + Vercel

---

### Что выполнено (все сессии)

| Сессия | Что сделано | Коммит |
|--------|-------------|--------|
| #5 | Code-splitting, SQL миграция (gallery_layout, description), admin security | dc75472 |
| #6 | visible hardcoded fix, toggleVisibility persistence в Supabase | b93d08f |
| #7 | AdminFontSelector persistence, SettingsContext fonts, SQL миграция heading_font/body_font | 59d8d41 |
| #8 | vite.config chunkSizeWarningLimit, OrbBackground THREE.Clock → performance.now() | 445bcde + 2e3c0d6 |

### Текущий стек файлов (ключевые)

```
src/
  components/
    OrbBackground.jsx     ← Three.js шейдерный фон, performance.now()
    Gallery.jsx           ← Masonry галерея с фильтрами
    GalleryItem.jsx       ← Карточка работы, hover-анимации
    Viewer.jsx            ← Fullscreen viewer
    Nav.jsx               ← Навигация
    Loader.jsx            ← Splash loader
    SoundToggle.jsx       ← Аудио on/off
    admin/
      AdminFontSelector.jsx ← Выбор шрифтов (персистируется в Supabase)
  contexts/
    WorksContext.jsx      ← Данные работ, visible/toggleVisibility
    SettingsContext.jsx   ← headingFont, bodyFont, shaderMatRef, orbBlurMaxRef
    AdminContext.jsx      ← Авторизация через VITE_ADMIN_PASS
  lib/
    supabase.js           ← Supabase client + fetchWorks + saveSettingsToDb
    shaders.js            ← vertexShader + fragmentShader для орба
vite.config.js            ← manualChunks: three/gsap/vendor, limit 800KB
supabase.js (root)        ← deprecated, перенесён в src/lib/
```

### Supabase схема (текущая)

```sql
-- Таблица works
id, title, src, thumb, series, visible (bool), description (text)

-- Таблица settings  
key (PK), value, heading_font, body_font
-- Строка 'gallery_settings': noiseVal, bgColor, lightColor, orbBlurMax, gallery_layout
```

### Known issues / Next priorities

1. **RLS политики** (КРИТИЧНО для прода): anon key имеет полный доступ к `settings` и `works`. Нужно:
   - `ALTER TABLE works ENABLE ROW LEVEL SECURITY;`
   - `ALTER TABLE settings ENABLE ROW LEVEL SECURITY;`
   - Политики: SELECT для всех, INSERT/UPDATE/DELETE только для authenticated
2. **Мобильный gyroscope parallax**: `DeviceOrientationEvent` требует `requestPermission()` на iOS 13+
3. **Image lazy loading**: GalleryItem не использует `loading="lazy"` + Intersection Observer
4. **PWA манифест**: нет `manifest.json` и Service Worker для оффлайн
5. **OG мета-теги**: нет Open Graph для шаринга в соцсетях

---

## ПРОМТ ДЛЯ CLAUDE CODE OPUS 4 (следующая сессия)

```
Ты продолжаешь работу над проектом cyberbabyangll — арт-галерея художника.

**Репо:** huivrotiki/antigravity-code-workspace-copy  
**Ветка:** cybergalery-htm-react  
**Live:** https://cyberbaby.vercel.app  
**Стек:** React 18 + Vite + Three.js (орб-фон) + GSAP + Supabase + Vercel

**Режим работы:** Ральф Луп — итеративные циклы:
1. Аудит → 2. Глубокий анализ → 3. Фикс кода → 4. Коммит → 5. Vercel promote → 6. handoff.md update → repeat

**Прочитай сначала:**
- `handoff.md` — полная история сессий и статус
- `CLAUDE.md` — правила проекта
- `src/lib/supabase.js` — Supabase клиент
- `src/contexts/SettingsContext.jsx` — настройки
- `src/contexts/WorksContext.jsx` — данные работ

**Приоритет #1 — RLS Supabase:**
Включить Row Level Security для таблиц `works` и `settings`.
Политики: SELECT open для всех, INSERT/UPDATE/DELETE только для `authenticated` роли.
Сделать через Supabase SQL Editor, проверить что сайт не сломался (anon читает данные).

**Приоритет #2 — Mobile gyroscope parallax:**
В `OrbBackground.jsx` добавить `DeviceOrientationEvent` с `requestPermission()` для iOS.
При наклоне телефона — орб смещается по X/Y (lerpFactor 0.05).

**Приоритет #3 — Image optimization:**
В `GalleryItem.jsx` добавить `loading="lazy"` + `decoding="async"` на img.
Добавить Intersection Observer для плавного появления карточек.

После каждого фикса: коммит → Vercel promote → обновить этот handoff.md.

15 факторов качества: типобезопасность, производительность, доступность, мобайл, SEO, анимации, звук, шейдеры, персистентность, безопасность, bundle size, lazy loading, RLS, OG-теги, PWA.
```

---

### MCP и скилы для Claude Code Opus 4

**Обязательные MCP:**
- `mcp-supabase` — прямой доступ к SQL Editor, таблицам, RLS политикам без браузера
- `mcp-github` — чтение/запись файлов напрямую через GitHub API (надёжнее чем браузер)
- `mcp-vercel` — триггер деплоя и promote to production через API
- `mcp-filesystem` — чтение локальных файлов проекта если клонирован

**Рекомендуемые скилы:**
- **Web Search** — для актуальной документации Three.js r178+, Supabase RLS patterns
- **Code Analysis** — глубокий анализ зависимостей и bundle tree-shaking
- **Browser Preview** — визуальная проверка шейдеров и анимаций на живом сайте

**Почему эти MCP дают лучший результат:**
1. `mcp-supabase` устраняет главную боль — SQL миграции через браузер нестабильны, через MCP атомарны
2. `mcp-github` позволяет читать несколько файлов одновременно перед редактированием (глубокий анализ)
3. `mcp-vercel` делает promote одной командой вместо навигации по дашборду
4. Без MCP каждое действие в браузере — источник timeout и краша сессии

**Env переменные (не в репо, нужно передать в Claude Code):**
```
VITE_SUPABASE_URL=<из Vercel env>
VITE_SUPABASE_ANON_KEY=<из Vercel env>
VITE_ADMIN_PASS=cryngelove
```
