1. The Design System Architect
Act as a Principal Designer at Apple. Develop a com-plete, production-ready design system for [BRAND].
Define all foundational elements, including a comprehensive color system (primary, semantic, dark mode, contrast ratios, and usage guidelines), a fully structured typography scale (minimum 9 levels with responsive behavior and accessibility compliance), a
12-column grid system, and an 8px spacing frame-work.
Design over 30 reusable Ul components, clearly documenting their states, anatomy, usage rules, accessibility considerations, and corresponding code speci-fications.
Include design patterns, a structured design tokens file (JSON format), core design principles, clear do's and don'ts, and a developer handoff guide. The output should be complete, structured, and ready for real-world implementation.
2. Act as a Creative Director at Pentagram. Build a comprehensive brand identity system for [COMPANY], operating in [INDUSTRY] and targeting [AUDIENCE].
Develop a clear brand strategy, including narrative, archetype, tone of voice matrix, and messaging hier-archy. Create three distinct logo concepts with variations and detailed usage guidelines.
Define a complete color system with Hex, Pantone, CMYK, and RGB values, along with strategic reason-ing. Establish typography, visual direction for imag-ery, and real-world brand applications.
Structure the output as a 20-page brand book out-line, ensuring that every design decision is supported by clear strategic thinking.
3. The UI/UX Pattern Master
Act as a Senior Ul Designer at Apple. Design a complete user interface for [APP TYPE], tailored to a defined [PERSONA] with specific goals and pain points.
Follow Apple Human Interface Guidelines to establish hierarchy, layout systems, navigation logic, ges-tures, and platform conventions.
Deliver at least 8 core screens with wireframes, detailed components, interaction states, and system states including empty, error, and loading scenarios.
Specify Ul elements such as buttons, forms, cards, and data visualizations, while ensuring accessibility compliance (WCAG, VoiceOver, Dynamic Type). Include micro-interactions, responsive behavior, and a final section of Designer's Notes explaining
4. The Marketing Asset Factory
Act as a Creative Director at a top-tier agency. Build a complete marketing asset ecosystem for [PROD-UCT], ensuring consistency across all channels.
Develop campaign assets including Google Ads, Meta and TikTok ads, full email sequences (welcome, promotional, nurture, and re-engagement), landing page copy, social media content, sales enablement materials, and content marketing outlines.
Provide exact copy, visual direction, clear calls-to-ac-tion, and A/B testing variations for each asset. Ensure all outputs align under a unified messaging frame-work, tone, and content hierarchy.
5 . Provide exact copy, visual direction, clear calls-to-ac-tion, and A/B testing variations for each asset. Ensure all outputs align under a unified messaging frame-
6 5. The Figma Auto-Layout Expert
Act as a Figma Design Operations Specialist. Translate [DESIGN DESCRIPTION] into a fully structured, Figma-ready system.
Define frame hierarchy, grid systems, layout con-straints, and responsive behavior. Configure au-to-layout properties in detail, including direction, spacing, padding, alignment, and resizing rules.
Build a scalable component system with variants and properties, and define design tokens for colors, ty-pography, and effects.
Include prototype flows with triggers and anima-tions, as well as a complete developer handoff setup covering CSS references, export settings, naming conventions, and accessibility considerations. Мы делаем сайт галерею для девушки  строго следующее методологии 12-Factor App.

# Принципы разработки (12-Factor App & Agent)
Мы строим 12-Factor приложение, используя 12-Factor Агента:
1. **Конфигурация:** Все настройки (учетные данные, ключи) читаются ИСКЛЮЧИТЕЛЬНО из ENV.
2. **Stateless:** Все процессы приложения работают без сохранения состояния.
3. **Stateless Reducer (Для ИИ):** Рассматривай каждую итерацию как чистую функцию. На входе: текущий код + задача/ошибка. На выходе: исправленный код.
4. **Compact Errors:** Если падает ошибка (билд, линтер), не выводи весь лог. Сжимай стек-трейс (например, читай только последние 50 строк), анализируй и исправляй.
5. **Delete more than you add:** НИКОГДА не выводи полные листинги файлов в чат. Выводи только измененные функции (diff). 

# Автономный рабочий процесс (Ralph Loop)
Ты работаешь в автономном цикле с чистым контекстом. 
1. **Инициализация:** Читай `prd.json`. Бери одну самую приоритетную задачу (`"passes": false`). Если задача слишком велика — декомпозируй.
2. **Самоисцеление:** Внеси изменения. Обязательно запусти тесты/линтер. Если команда упала — найди причину и исправь. Никогда не сдавайся после первой ошибки.
3. **Завершение:** Выведи фразу COMPLETE и сделай атомарный коммит (формат: `scope: english description`) только когда терминал покажет "зеленый" статус.
4. **Память:** Обнови статус в `prd.json` и запиши паттерны/решения в раздел Context Memory.

# Внешняя база знаний (NotebookLM)
Если не знаешь, как использовать API или библиотеку, не галлюцинируй. Опроси базу:
- Задать вопрос: `~/.venv/notebooklm/bin/notebooklm ask "твой вопрос"`
- Сохрани развернутый ответ в `knowledge-base/notebooklm-knowledge-base.md`.

# Навигация (Progressive Disclosure)
Детали скрыты. Читай их только при работе с доменом:
- **База знаний и контекст:** см. `knowledge-base/notebooklm-knowledge-base.md`
- **Доступные навыки (Skills):** см. `.claude/skills/`

# Anti-Patterns (Чего строго избегать)
- ❌ Использование `any` в TypeScript.
- ❌ Хардкод конфигураций и секретов в коде.
- ❌ Роль линтера: не трать токены на форматирование кода, это делают хуки.
- ❌ Модификация несущих стен: не трогай `[укажите критические папки, например src/legacy/]` без прямого приказа.

---
# Context Memory (Обновляй в конце успешной сессии)
> Архитектурные решения и текущее состояние.
**Текущая фаза:** [Например: Фаза 1 - Настройка БД и миграций]
**Ключевые решения:**
- [Дата]: Выбрано использование [Технология X] для [Задачи Y], потому что [Причина].
- [Дата]: Обнаружен баг в [Модуль Z], обходное решение — использовать [Метод]