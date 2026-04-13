# Silhouette

Премиальное веб-приложение для персонального стилиста: цветотип (4 сезона), типаж в духе Kibbe, матрица стиля и динамические ссылки поиска на Wildberries. Стек: React, Vite, TypeScript, Tailwind CSS v4, Framer Motion, Zustand, React Router, Supabase.

## Запуск

```bash
npm install
npm run dev
```

Откройте адрес из терминала (обычно `http://localhost:5173`).

## Сборка

```bash
npm run build
npm run preview
```

## Переменные окружения

Скопируйте `.env.example` в `.env` и укажите URL и anon key проекта Supabase. Без них приложение работает локально (анкета, матрица, ссылки WB), но регистрация и облачная история недоступны.

## Supabase

1. Создайте проект на [supabase.com](https://supabase.com).
2. В SQL Editor выполните скрипт из `supabase/schema.sql`.
3. Включите Email/Password в Authentication → Providers (по умолчанию включено).
4. Вставьте `Project URL` и `anon public` ключ в `.env`.

После этого регистрация сохраняет профиль и каждый завершённый анализ — в таблице `style_analyses`.

## Структура

- `src/pages` — экраны: лендинг, анкета, результаты, кабинет, авторизация.
- `src/lib/algorithm.ts` — логика сезона и баллов типажа.
- `src/lib/wildberries.ts` — генерация ссылок `catalog/0/search.aspx`.
- `src/store` — Zustand (анкета с persist, план гостя, Supabase auth).

## Тарифы

Интерфейс тарифов и лимиты ссылок Wildberries: Free (5), Pro (12), Premium (20). Без входа план пишется в `localStorage` (Zustand persist). После входа выбор в модалке тарифов обновляет колонку `profiles.plan` в Supabase (демо без оплаты; продакшен — Stripe / ЮKassa и серверная валидация).

## Auth

Подписка на `onAuthStateChange` снимается при размонтировании корня приложения, чтобы в Strict Mode не копились слушатели.
