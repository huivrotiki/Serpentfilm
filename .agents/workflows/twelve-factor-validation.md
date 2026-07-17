---
description: Twelve-Factor Validation Workflow
---
# Twelve-Factor Validation Workflow

Процедура проверки проекта на соответствие методологии 12-Factor App.

## 1. Codebase & Dependencies

// turbo-all

- Проверить наличие `package.json` или `requirements.txt`.
- Проверить, что нет скомпилированных артефактов в репозитории (только исходный код).

## 2. Config & Port Binding

- Убедиться, что проект использует конфигурацию из переменных окружения (`.env`, `process.env`), а не хардкодит порты и ключи.
- Проверить `PORT` binding (Express должен слушать `process.env.PORT`).

## 3. Backing Services

- Проверить, что статические данные перенесены за API (например, `/api/works`), и клиент не содержит встроенных объемных data-объектов.

## 4. Disposability & Logs

- Найти реализацию Graceful Shutdown в `server.js` (обработчики SIGTERM/SIGINT).
- Убедиться, что логи маршрутизируются в stdout/stderr (например, через `morgan`).
