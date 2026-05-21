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

## API

The backend runs on `http://localhost:4000` by default.

| Method | Route          | Description                                      |
| ------ | -------------- | ------------------------------------------------ |
| GET    | `/health`      | API health check                                 |
| POST   | `/quizzes`     | Create a quiz with questions and answer options  |
| GET    | `/quizzes`     | List quizzes with title and question count       |
| GET    | `/quizzes/:id` | Get full quiz details with questions and options |
| DELETE | `/quizzes/:id` | Delete a quiz                                    |

### Create Quiz Example

```bash
curl -X POST http://localhost:4000/quizzes \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Sample quiz",
    "questions": [
      {
        "type": "BOOLEAN",
        "prompt": "Is TypeScript typed?",
        "correctBoolean": true
      },
      {
        "type": "INPUT",
        "prompt": "What runtime is the backend using?",
        "answerText": "Node.js"
      },
      {
        "type": "CHECKBOX",
        "prompt": "Which are part of this stack?",
        "options": [
          { "text": "React", "isCorrect": true },
          { "text": "Express", "isCorrect": true },
          { "text": "PostgreSQL", "isCorrect": true },
          { "text": "jQuery", "isCorrect": false }
        ]
      }
    ]
  }'
```
