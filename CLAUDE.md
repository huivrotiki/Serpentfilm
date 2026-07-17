# CYBERBABYANGLL — Gallery Site

## Tech Stack
| Layer | Tool |
|-------|------|
| Bundler | Vite |
| Animation | GSAP + ScrollTrigger |
| 3D/Graphics | Three.js (simplex noise orb shader) |
| Backend/DB | Supabase (PostgreSQL) |
| Styling | Plain CSS (CSS variables) |
| Deploy | Vercel (`cyberbaby.vercel.app`) |

## Commands
```bash
npm run dev          # Vite dev server (localhost:5173)
npm run build        # Production build
npx vercel --prod    # Manual deploy (reliable on free tier)
git push origin main # Auto-deploy (may CANCEL on free tier)
```

## Environment Variables (.env)
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Supabase anonymous key

## Architecture
```
index.html       # Single page (hero → series bar → gallery → about → contact → footer)
main.js          # All client logic (~800 lines): gallery render, viewer, admin, scroll, shader
styles.css       # All styles (~900 lines): responsive, animations, admin panel
supabase.js      # Data layer: fetchWorks, insertWork, updateWork, deleteWork, fetchSettings, saveSettings
vite.config.js   # Vite config
```

### Key Functions (main.js)
- `loadWorks()` → `fetchWorks()` → `renderAll()` — load gallery from Supabase
- `renderAll()` → `initDiagonalScroll()` — render items + setup scroll physics
- `openV()` / `navV()` / `closeV()` — image viewer with GSAP 3D transitions
- `addW()` → `compressImage()` → `insertWork()` — admin: add artwork (WebP compressed)
- `applySettings()` — applies colors to CSS vars + Three.js shader uniforms
- `randomColors()` — generates complementary palette, applies via `applySettings`

### Admin Panel
- Entry: `#secret-admin` in URL OR triple-click on footer ©
- Password: stored in `ADM_PASS` constant
- Features: CRUD works, color pickers, noise slider, font selectors, B&W reset, random palette

## Принципы разработки (12-Factor App & Agent)
1. **Конфигурация:** Все настройки читаются ИСКЛЮЧИТЕЛЬНО из ENV.
2. **Stateless Reducer:** Каждая итерация = чистая функция. Вход: код + задача. Выход: исправленный код.
3. **Compact Errors:** Не выводи весь лог. Читай последние 50 строк, анализируй, исправляй.
4. **Delete more than you add:** Выводи только diff, не полные файлы.

## Ralph Loop (Автономный цикл)
1. Читай задачу. Если велика — декомпозируй.
2. Внеси изменения → запусти билд/линтер → если упало — исправь.
3. COMPLETE + атомарный коммит (`scope: english description`) только при зеленом статусе.
4. Обнови Context Memory.

## Anti-Patterns
- Хардкод секретов в коде
- Модификация Three.js шейдера без прямого приказа
- Полные листинги файлов в чат (только diff)

## Known Issues / Gotchas
- `THREE.Clock` deprecated в v0.183 — рекомендуется Timer
- Base64 в `image` колонке Supabase — при масштабировании мигрировать на Storage
- Deploy hooks на Free tier Vercel ненадёжны — использовать `npx vercel --prod`
- Font color admin применяет inline style к hero h1 — при сбросе настроек останется
- ScrollTrigger `toggleActions: 'play none none none'` не срабатывает для элементов уже в viewport — нужен fallback (исправлено в Block 1)

---

## Figma MCP Design System Rules

### Required Figma-to-Code Flow (do not skip)

1. Run `get_design_context` first to fetch the structured representation for the exact node(s)
2. If the response is too large or truncated, run `get_metadata` to get the high-level node map, then re-fetch only the required node(s) with `get_design_context`
3. Run `get_screenshot` for a visual reference of the node variant being implemented
4. Only after you have both `get_design_context` and `get_screenshot`, download any assets needed and start implementation
5. Translate Figma output into this project's CSS variable system, component conventions, and framework
6. Validate against Figma for 1:1 visual parity before marking complete

### Design Tokens (styles.css `:root`)

**IMPORTANT: Never hardcode colors — always use CSS custom properties.**

| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | `#060606` | Page background, loader, admin |
| `--fg` | `#e8e4df` | Primary text, headings |
| `--muted` | `#6b6560` | Secondary text, captions, labels |
| `--accent` | `#c4b5a4` | Highlights, buttons, selection, toast |

**Typography tokens:**
| Token | Value | Usage |
|-------|-------|-------|
| `--serif` | `'Cormorant Garamond', georgia, serif` | Body, gallery titles |
| `--sans` | `'Syne', sans-serif` | Hero, nav, UI elements |
| `--font-hero` | `var(--sans)` | Hero section heading |
| `--font-gallery` | `var(--serif)` | Gallery card titles |
| `--font-nav` | `var(--sans)` | Navigation links |
| `--font-body` | `var(--serif)` | Body text |

**Fluid type scale:**
| Token | Value |
|-------|-------|
| `--text-hero` | `clamp(3.5rem, 10vw, 12rem)` |
| `--text-h2` | `clamp(2rem, 5vw, 4.5rem)` |
| `--text-body` | `clamp(0.875rem, 1.1vw, 1.125rem)` |
| `--text-caption` | `0.75rem` |

**Z-Index architecture (strict layer order):**
```
--z-webgl:   0     (Three.js canvas)
--z-content: 1     (page sections)
--z-gallery: 10    (gallery grid)
--z-nav:     100   (navigation)
--z-viewer:  1000  (image viewer)
--z-toast:   2000  (notifications)
--z-grain:   5000  (film grain overlay)
--z-loader:  8000  (loading screen)
--z-admin:   9000  (admin panel)
```

### Colors Are Dynamic

- IMPORTANT: Colors (`--bg`, `--fg`, `--accent`, orb) are stored in Supabase `settings.colors` and applied at runtime via `applySettings()`
- `applySettings()` updates BOTH CSS variables AND Three.js shader uniforms
- When mapping Figma colors → always map to the closest CSS variable, not to raw hex
- Admin panel color pickers write to Supabase → `applySettings()` propagates everywhere

### Styling Approach

- **Plain CSS** with CSS custom properties — no Tailwind, no CSS-in-JS, no preprocessors
- Global styles in `styles.css` (~900 lines)
- Responsive via `@media` queries and `clamp()` fluid values
- Animations via GSAP (not CSS `@keyframes` for complex sequences)
- `will-change: transform` on scroll-animated elements for GPU compositing
- Abbreviated class names: `.v-x` (viewer close), `.sb-btn` (series bar button), `.awc` (admin work card)

### Component / File Structure

```
index.html       → Single-page layout (hero → series → gallery → about → contact → footer)
main.js          → All client logic (~800 lines)
styles.css       → All styles (~900 lines)
supabase.js      → Data layer (Supabase CRUD: fetchWorks, insertWork, updateWork, deleteWork, fetchSettings, saveSettings)
public/gallery/  → Static gallery images (WebP + AVIF)
assets/          → Legacy JPEG images
```

### Asset Handling

- IMPORTANT: If the Figma MCP server returns a localhost source for an image or SVG, use that source directly
- IMPORTANT: DO NOT import/add new icon packages — all assets should come from Figma payload or `public/gallery/`
- Gallery images: `public/gallery/` (WebP + AVIF dual format for `<picture>` element)
- Legacy images: `assets/` (JPEG, not used in production gallery)
- No CDN — all assets are self-hosted via Vercel static serving
- Image compression: WebP via `compressImage()` in `main.js` (admin upload)

### Icon System

- No icon library — icons are inline Unicode/emoji or SVG strings in JS
- Sound toggle: `♪ ON` / `♪ OFF`
- Viewer arrows: `←` / `→`
- Close button: text `Close`
- IMPORTANT: Do not install icon packages (no Lucide, no Heroicons, etc.)

### Implementation Rules for Figma Designs

1. **Map Figma colors** to `--bg`, `--fg`, `--accent`, `--muted` — never introduce new color tokens without explicit approval
2. **Map Figma fonts** to `--serif` or `--sans` — the project uses exactly 5 Google Fonts (Cormorant Garamond, Syne, Bebas Neue, Space Grotesk, Playfair Display)
3. **Map Figma spacing** to the existing pattern: `8px`, `16px`, `20px`, `28px`, `32px`, `48px`, `64px` — no arbitrary values
4. **Respect z-index layers** — never create a z-index outside the `--z-*` system
5. **Dark-first** — all designs assume dark background (`#060606`). Light mode does not exist.
6. **Aesthetic**: Dark Romanticism × Minimalist UI 2026 × Bento Grid. Soft, muted, editorial.
7. **GPU acceleration**: Add `will-change: transform` to scroll-animated elements; remove after animation completes

### Project-Specific Conventions

- **Single-page app** — all sections are in one `index.html`, no routing
- **Supabase as backend** — no Express, no REST API server. Direct Supabase client calls from `supabase.js`
- **camelCase JS ↔ snake_case DB** — mappers `dbWorkToJs()` / `jsWorkToDb()` in `supabase.js`
- **Admin panel is hidden** — entry via `#secret-admin` URL hash or triple-click on footer `©`
- **No TypeScript yet** — plain JavaScript with JSDoc comments where needed
- **Vercel deploy** — `npx vercel --prod` (not git push, unreliable on free tier)

---
# Context Memory
**Текущая фаза:** Блок 2 — Физика скролла и анимации
**Ключевые решения:**
- 2026-03-14: Block 1 fixed — `initDiagonalScroll` viewport fallback + `randomColors` immediate `applySettings`
- 2026-03-14: Supabase вместо Express (миграция завершена в предыдущих сессиях)
- 2026-03-14: GSAP ScrollTrigger для диагонального скролла (не CSS scroll-snap)
