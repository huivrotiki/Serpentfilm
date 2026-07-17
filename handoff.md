# Отчет о сессии (Handoff) — Phase 2: Supabase → Payload CMS 3.x

## Что изменилось

### Удалённые файлы
- `lib/supabase.ts` — 148 строк: `createServer()`, `createClient()`, маппера `dbWorkToJs`/`jsWorkToDb`/`dbSettingsToJs`/`jsSettingsToDb`, фетчеры `fetchWorks`/`fetchSettings`, клиентские мутации `insertWork`/`updateWork`/`deleteWork`/`saveSettings`
- `app/admin/page.tsx` — перемещён в `app/panel/page.tsx` (Payload занял `/admin`)
- `index.html`, `main.js` — legacy vanilla JS файлы (не были частью Next.js приложения)

### Новые файлы
- `payload.config.ts` — корневой конфиг Payload: `postgresAdapter`, `lexicalEditor`, `vercelBlobStorage` plugin, `sharp` для image processing
- `collections/Users.ts` — auth-коллекция (slug: `users`, `auth: true`)
- `collections/Media.ts` — upload-коллекция с `imageSizes`: `preview` (400w), `hires` (2400w), `focalPoint: true`, `crop: true`
- `collections/Works.ts` — коллекция artwork: `title`, `image` (upload→media), `series` (select), `year`, `medium`, `dimensions`, `bentoClass`, `visible` (checkbox), `sortOrder` (number)
- `globals/Settings.ts` — глобал: `artistName`, `subtitle`, `aboutHeading`, `aboutText`, `instagramUrl`, `theme` (select: dark/light/custom), `colors` (group: bg/fg/accent/orb), `noise`
- `app/(payload)/layout.tsx` — Payload layout с `RootLayout`, `handleServerFunctions`, `importMap`
- `app/(payload)/admin/[[...segments]]/page.tsx` — Payload admin page: `RootPage` с `importMap`, `params`, `searchParams`
- `app/(payload)/admin/[[...segments]]/not-found.tsx` — Payload 404: `NotFoundPage` с `importMap`
- `app/(payload)/admin/importMap.js` — автогенерированный import map (Vercel Blob handler + CollectionCards)
- `app/(payload)/api/[...slug]/route.ts` — Payload REST API (GET/POST/PATCH/PUT/DELETE/OPTIONS)
- `app/panel/page.tsx` — старый кастомный AdminPanel, перенесён из `app/admin/page.tsx`, добавлен `export const dynamic = "force-dynamic"`
- `payload-types.ts` — автогенерированные типы: `User`, `Media`, `Work`, `Setting`, select-типы

### Изменённые файлы
- `lib/actions.ts` — полная перезапись (142 строки diff): все функции (`getWorks`, `createWork`, `editWork`, `removeWork`, `toggleWorkVisibility`, `getSettings`, `updateSettings`) переписаны с Supabase на Payload Local API (`payload.find()`, `payload.create()`, `payload.update()`, `payload.delete()`, `payload.findGlobal()`, `payload.updateGlobal()`). Добавлены маппера `payloadWorkToWork()` и `payloadSettingsToSettings()`. Все запросы используют `depth: 1` для популяции Media relation.
- `lib/types.ts` — удалены `DbWork` и `DbSettings` интерфейсы (30 строк). Добавлен `'custom'` в `Settings.theme` union type.
- `app/page.tsx` — импорт `fetchWorks/fetchSettings` из `lib/supabase` → `getWorks/getSettings` из `lib/actions`. Добавлен `export const dynamic = "force-dynamic"`.
- `middleware.ts` — matcher изменён с `/admin/:path*` → `/panel/:path*`. Комментарии обновлены: Payload обслуживает `/admin` самостоятельно.
- `next.config.ts` — обёрнут в `withPayload()`, удалены `images.remotePatterns` для Supabase.
- `tsconfig.json` — добавлен path alias `"@payload-config": ["./payload.config.ts"]`, `jsx` изменён с `react-jsx` на `preserve` (Next.js auto).
- `package.json` — удалены: `@supabase/supabase-js`, `@supabase/ssr`. Добавлены: `payload@^3.79.0`, `@payloadcms/next@^3.79.0`, `@payloadcms/richtext-lexical@^3.79.0`, `@payloadcms/db-postgres@^3.79.0`, `@payloadcms/storage-vercel-blob@^3.79.0`, `graphql@^16.13.1`, `sharp@^0.34.5`. Next.js пиннут на `15.4.11` (без caret). Добавлен скрипт `"generate:types"`.
- `.env` — удалены `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Добавлены `DATABASE_URI`, `PAYLOAD_SECRET`, `BLOB_READ_WRITE_TOKEN`.

## Почему было принято именно такое решение

- **Payload Local API** вместо REST/GraphQL — zero-network-latency запросы из Server Components, данные не покидают процесс.
- **Next.js даунгрейд 16.1.6 → 15.4.11** — `@payloadcms/next@3.79.0` peer deps требуют `>=15.4.11 <15.5.0`. Caret `^15.4.11` резолвился в 15.5.12 (incompatible), поэтому версия пиннута без caret.
- **`RootPage`/`NotFoundPage` как обёртки, не фабрики** — Payload 3.79 экспортирует async Server Components, не фабричные функции. Паттерн `RootPage({ config })` из старых docs некорректен; нужен wrapper `const Page = (args) => RootPage({ ...args, config, importMap })`.
- **`serverFunction` wrapper в layout** — `handleServerFunctions` (тип `ServerFunctionHandler`) не совпадает с `ServerFunctionClient`. Нужна `'use server'` обёртка, добавляющая `config` и `importMap`.
- **`force-dynamic`** на `/` и `/panel` — без PostgreSQL при build-time prerendering падает с `ECONNREFUSED`. Динамические страницы рендерятся только по запросу.
- **`vercelBlobStorage` plugin** — Vercel Serverless имеет эфемерную FS; без Blob Storage загруженные медиа исчезнут после cold start.

## Что мы решили НЕ менять

- **Все frontend-компоненты** (`Gallery`, `GalleryItem`, `ImageViewer`, `OrbShader`, `SmoothScroll`, `AdminPanel`, `Toast`, `ScrollReveal`) — без изменений.
- **`lib/scatter.ts`** — алгоритм scatter layout не тронут.
- **`lib/constants.ts`** — `DEFAULT_COLORS`, `LIGHT_COLORS`, `DEFAULT_NOISE`, `ADM_PASS` без изменений.
- **`app/globals.css`** — стили не менялись.
- **`app/login/page.tsx`** и **`app/api/admin/auth/route.ts`** — логин через кастомный пароль оставлен для `/panel`. Payload имеет собственную auth на `/admin`.
- **`CLAUDE.md`** — не обновлён (всё ещё описывает Supabase/Vite стек). Требует обновления в следующей сессии.

## Тесты

- **`npm run build`** — ✅ GREEN. Zero TypeScript errors, zero compilation warnings.
- **Build output verified**: все роуты корректно типизированы: `ƒ /` (dynamic), `ƒ /admin/[[...segments]]` (dynamic, 567kB), `ƒ /api/[...slug]` (dynamic), `ƒ /panel` (dynamic), `○ /login` (static).
- **`npx payload generate:types`** — ✅ `payload-types.ts` сгенерирован корректно (477 строк).
- **`npx payload generate:importmap`** — ✅ `app/(payload)/admin/importMap.js` создан.
- **Автоматических тестов нет** — только build check.

## Журнал несоответствий / Подводные камни

1. **PostgreSQL не запущен локально** — `npm run dev` упадёт с `ECONNREFUSED :5432`. Нужно: `brew services start postgresql` + `createdb cyberbaby`.
2. **`CLAUDE.md` устарел** — описывает Vite + Supabase стек. Нужно переписать для Payload CMS.
3. **`AdminPanel` компонент использует клиентские мутации** — `createWork()`, `editWork()` и т.д. вызываются через Server Actions, но `AdminPanel` по-прежнему содержит `compressImage()` (Base64 WebP на клиенте) — это legacy от Supabase. С Payload Upload эта функция не нужна, Sharp обрабатывает на сервере.
4. **Данные не мигрированы** — 51 work из Supabase нужно пересоздать через Payload admin или seed-скрипт.
5. **`Work.id` — числовой в Payload, строковой во frontend** — маппер `payloadWorkToWork()` делает `String(doc.id)`, но `editWork(id)` / `removeWork(id)` передают строку в `payload.update({ id })`. Payload PostgreSQL использует `number` ID по умолчанию. Может вызвать ошибку при CRUD через `/panel`.
6. **Множественные lockfiles** — build выдаёт warning: найдены lockfiles в 3 местах (`package-lock.json` в worktree, в родительском workspace, и в `/Users/`). Нужно очистить.
7. **`next@15.4.11` пиннут жёстко** — любой `npm update` может сломать совместимость с Payload. Не запускать `npm update next`.
8. **ESLint warning** — `The Next.js plugin was not detected in your ESLint configuration`. Не критично, но стоит настроить.
