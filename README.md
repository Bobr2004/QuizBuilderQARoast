# Quiz Builder

Full-stack quiz builder test assignment.

## Stack

- Frontend: Next.js App Router, TypeScript, Tailwind CSS, Radix Themes, React Hook Form, Zod
- Backend: Node.js, Express, TypeScript, Prisma, Supabase Postgres

## Apps

- `frontend`: Next.js application
- `backend`: Express API

## Setup

```bash
npm install
```

Copy environment examples before running the apps:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

## Development

```bash
npm run dev
```

Or run apps separately:

```bash
npm run dev:backend
npm run dev:frontend
```

## Database

Prisma is configured for PostgreSQL. Use Supabase connection strings in `backend/.env`.

```bash
npm run prisma:generate
npm run prisma:migrate
```
