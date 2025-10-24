# Fastify + TypeScript + Prisma + PostgreSQL

## Требования
- Node.js 18+

## Установка и запуск
1) Установка зависимостей
```bash
npm install
```

2) Создать файл окружения
```bash
cp .env.example .env
```
Отредактируйте `DATABASE_URL` при необходимости.

3) Запустить PostgreSQL (Docker)
```bash
docker compose up -d
```

4) Генерация Prisma Client и миграции
```bash
npx prisma generate
npx prisma migrate dev --name init
```

5) Запуск приложения (dev)
```bash
npm run dev
```
Сервер по умолчанию запустится на `http://localhost:3000`.

## Схема БД (Prisma)
Файл: `prisma/schema.prisma`
```prisma
model Task {
  id        String   @id @default(cuid())
  title     String   @unique
  description String?
  status    Status   @default(PENDING)
  priority  Priority @default(LOW)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum Status {
  PENDING
  IN_PROGRESS
  COMPLETED
}

enum Priority {
  LOW
  MEDIUM
  HIGH
}
```

## Валидация (Fastify + TypeBox)
- В `server.ts` включен провайдер `TypeBoxTypeProvider` и настроен AJV с `coerceTypes`, `allErrors`, `removeAdditional: 'failing'` и `ajv-formats`.
- Все роуты Tasks используют схемы из `src/modules/tasks/schemas.ts`.

## API: Tasks
Базовый префикс: `/tasks`

- `GET /tasks` — список задач с пагинацией, фильтрами и сортировкой
- `GET /tasks/:id` — получить задачу по `id`
- `POST /tasks`
- `PUT /tasks/:id`
- `DELETE /tasks/:id`
{
  "data": [ /* массив задач */ ],
  "meta": { "page": 2, "limit": 5, "total": 42, "pages": 9 }
}
