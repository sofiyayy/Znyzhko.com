# Znyzhko.com — Динамічний інтернет-магазин знижок

Вебплатформа для пошуку знижок, замовлення товарів онлайн і керування асортиментом із трьома ролями користувачів.

## Стек
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Leaflet
- **Backend:** Node.js, Express, SQLite (`better-sqlite3`), JWT (`jsonwebtoken`), `bcryptjs`, `multer`

---

## Тестові акаунти (Seed БД)

При першому запуску сервера база даних (`server/znyzhko.db`) автоматично заповнюється 8 товарами, тестовим замовленням та 3 обліковими записами:

| Роль | Email | Пароль | Кабінет |
| --- | --- | --- | --- |
| `admin` (Головний адмін) | `admin@znyzhko.com` | `Admin123!` | `/admin` |
| `shop_admin` (Адмін магазину) | `shop@znyzhko.com` | `Shop123!` | `/shop-admin` |
| `customer` (Покупець) | `customer@znyzhko.com` | `Customer123!` | `/profile` |

---

## Локальний запуск

1. Встановіть Node.js 18+ (рекомендовано Node.js 20 LTS).
2. Встановіть залежності:
   ```bash
   npm install
   ```
3. Скопіюйте `.env.example` у `.env` (за потреби змініть ключі):
   ```bash
   cp .env.example .env
   ```
4. Запустіть одночасно бекенд і фронтенд:
   ```bash
   npm run dev
   ```
   - Фронтенд: `http://localhost:5173`
   - Бекенд API: `http://localhost:3001/api`

---

## Змінні середовища (`.env`)

- `PORT` — порт Express-сервера (за замовчуванням `3001`)
- `JWT_SECRET` — секретний ключ для підпису JWT-токенів
- `DB_PATH` — шлях до SQLite-файлу (`./server/znyzhko.db`)
- `CORS_ORIGIN` — дозволені origin для CORS
- `VITE_API_BASE_URL` — базовий шлях до API (`/api`)
- `VITE_EXTERNAL_API_BASE_URL`, `VITE_EXTERNAL_API_KEY` — параметри зовнішнього партнерського API (`src/services/externalDealsService.ts`)

---

## Деплой на хостинг

### Варіант 1: Render (рекомендовано — фронтенд + бекенд + SQLite в одному сервісі)
1. Запуште репозиторій на GitHub.
2. На [Render](https://render.com) створіть **New Web Service** з вашого репозиторію (або використайте `render.yaml`).
3. Параметри:
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
4. Додайте змінні середовища `JWT_SECRET`, `DB_PATH=./server/znyzhko.db`, `VITE_API_BASE_URL=/api`, `VITE_BASE_PATH=/`.
5. У production Express автоматично роздає зібраний `dist/`, `/uploads/` та `/api/*`.

### Варіант 2: Vercel (фронтенд) + Render (бекенд)
1. Бекенд задеплойте на Render (`npm start`) і вкажіть у `CORS_ORIGIN` домен Vercel.
2. Фронтенд задеплойте на Vercel (`npm run build`, Output Directory: `dist`, у проєкті вже є `vercel.json` для SPA-роутів).
3. У налаштуваннях Vercel додайте `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`.
